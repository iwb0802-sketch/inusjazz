/**
 * 고객 예식 조회(/mywedding) 로그인 실패 제한.
 * - 같은 기기(IP 해시) 또는 같은 이름(해시) 기준으로 10분 안에 실패 5회가 되면 10분간 제한합니다.
 * - 시도마다 먼저 한 칸을 선점(원자적)하고 업스트림 응답이 AUTH 실패가 아니면 반납합니다.
 *   동시에 여러 요청을 보내도 한도를 넘겨 통과할 수 없습니다.
 * - DB 장애 시에는 조회를 막지 않고(fail-open) 상위 PHP의 자체 제한이 계속 작동합니다.
 */
import type pg from "pg";
import { getPool } from "./_contestDb.js";

export const MAX_FAILS = 5;
export const WINDOW_MINUTES = 10;
export const LOCK_MINUTES = 10;
export const LIMIT_MESSAGE = "조회 시도가 많아 잠시 후 다시 시도해 주세요.";

export type Reservation = { keys: string[]; retryAfter: number };
type Pooled = { connect(): Promise<pg.PoolClient> };

let schemaReady = false;
const DB_TIMEOUT_MS = 3500;
function withTimeout<T>(p: Promise<T>): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error("RATE_DB_TIMEOUT")), DB_TIMEOUT_MS))]);
}

async function ensureSchema(pool: Pooled) {
  if (schemaReady) return;
  const c = await pool.connect();
  try {
    await c.query(`CREATE TABLE IF NOT EXISTS wedding_login_attempts (
      key TEXT PRIMARY KEY, fails INT NOT NULL DEFAULT 0,
      window_start TIMESTAMPTZ NOT NULL DEFAULT now(), locked_until TIMESTAMPTZ)`);
    schemaReady = true;
  } finally { c.release(); }
}

/** 키 하나에 시도 1칸을 선점합니다. 잠겨 있으면 선점하지 않고 남은 초를 돌려줍니다. */
async function reserveOne(pool: Pooled, key: string): Promise<{ ok: boolean; retryAfter: number }> {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query("INSERT INTO wedding_login_attempts(key,fails,window_start) VALUES($1,0,now()) ON CONFLICT (key) DO NOTHING", [key]);
    const { rows } = await c.query(
      `SELECT fails, (locked_until IS NOT NULL AND locked_until > now()) AS locked,
              COALESCE(CEIL(EXTRACT(EPOCH FROM (locked_until - now()))),0)::int AS wait,
              (locked_until IS NOT NULL AND locked_until <= now())
                OR (locked_until IS NULL AND window_start < now() - make_interval(mins => $2)) AS expired
         FROM wedding_login_attempts WHERE key=$1 FOR UPDATE`, [key, WINDOW_MINUTES]);
    const r = rows[0];
    if (r.locked) { await c.query("COMMIT"); return { ok: false, retryAfter: Math.max(1, r.wait) }; }
    const fails = r.expired ? 0 : r.fails;
    if (fails >= MAX_FAILS) {
      // 이미 한도에 도달했거나(동시 요청) 잠금이 기록되지 않은 경우 즉시 잠급니다.
      await c.query("UPDATE wedding_login_attempts SET fails=$2, window_start=CASE WHEN $3 THEN now() ELSE window_start END, locked_until=now()+make_interval(mins => $4) WHERE key=$1",
        [key, fails, r.expired, LOCK_MINUTES]);
      await c.query("COMMIT");
      return { ok: false, retryAfter: LOCK_MINUTES * 60 };
    }
    await c.query("UPDATE wedding_login_attempts SET fails=$2, window_start=CASE WHEN $3 THEN now() ELSE window_start END, locked_until=NULL WHERE key=$1",
      [key, fails + 1, r.expired]);
    await c.query("COMMIT");
    return { ok: true, retryAfter: 0 };
  } catch (e) {
    try { await c.query("ROLLBACK"); } catch { /* 연결 이상 */ }
    throw e;
  } finally { c.release(); }
}

async function refundOne(pool: Pooled, key: string) {
  await pool.connect().then(async c => {
    try { await c.query("UPDATE wedding_login_attempts SET fails=GREATEST(fails-1,0) WHERE key=$1 AND (locked_until IS NULL OR locked_until <= now())", [key]); }
    finally { c.release(); }
  });
}

async function confirmFailOne(pool: Pooled, key: string) {
  const c = await pool.connect();
  try {
    await c.query(`UPDATE wedding_login_attempts SET locked_until = CASE WHEN fails >= $2 AND (locked_until IS NULL OR locked_until <= now())
      THEN now() + make_interval(mins => $3) ELSE locked_until END WHERE key=$1`, [key, MAX_FAILS, LOCK_MINUTES]);
  } finally { c.release(); }
}

/** 업스트림 호출 전에 호출합니다. blocked면 429로 응답하세요. DB 장애면 null(제한 미적용). */
export async function reserveAttempt(keys: string[], injected?: Pooled): Promise<{ blocked: boolean; retryAfter: number; reservation: Reservation } | null> {
  try {
    const pool = injected ?? getPool();
    await withTimeout(ensureSchema(pool));
    const taken: string[] = [];
    let blocked = false, retryAfter = 0;
    for (const key of keys) {
      const r = await withTimeout(reserveOne(pool, key));
      if (r.ok) taken.push(key); else { blocked = true; retryAfter = Math.max(retryAfter, r.retryAfter); }
    }
    if (blocked) { await Promise.all(taken.map(k => withTimeout(refundOne(pool, k)).catch(() => {}))); taken.length = 0; }
    return { blocked, retryAfter, reservation: { keys: taken, retryAfter } };
  } catch { return null; }
}

/** 업스트림 결과 반영. authFailed=true면 실패로 확정(5회째에 잠금), 아니면 선점한 칸을 반납합니다. */
export async function settleAttempt(reservation: Reservation | undefined, authFailed: boolean, injected?: Pooled): Promise<void> {
  if (!reservation || !reservation.keys.length) return;
  try {
    const pool = injected ?? getPool();
    await Promise.all(reservation.keys.map(k => withTimeout(authFailed ? confirmFailOne(pool, k) : refundOne(pool, k))));
  } catch { /* 제한 기록 실패가 조회 응답을 바꾸지 않도록 무시 */ }
}
