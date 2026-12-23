/**
 * 가격 phase 스토어 — "pre"(2026 현행가 + 2027 예정가 안내) / "post"(2027 가격이 현재가)
 *
 * 전환 기준은 서버 시간(2027-01-01 00:00 KST)이다. 고객 기기 시계는 사용하지 않는다.
 *  1) 초기값: 빌드가 <html data-price-phase="pre|post"> 로 넣어 둔 값(프리렌더 HTML과 동일 → 하이드레이션 일치).
 *  2) 보정: 마운트 후 /api/server-time(no-store)으로 서버 시간을 받아 phase를 확정한다.
 *  3) 전환: 서버 시간 기준 남은 시간만큼 타이머를 걸고, 도달하면 다시 서버에 확인해 전환한다(탭을 열어 둔 채로도 전환).
 *  4) 서버 호출이 실패하면 빌드 시점 phase를 유지한다(기기 시계로 바꾸지 않음).
 */
import { useSyncExternalStore } from "react";
import { SWITCH_AT, phaseAt, pick, type Pair, type Phase } from "@/data/priceTable";

export type { Phase };

function readInitial(): Phase {
  const g = globalThis as { __PRICE_PHASE__?: string };
  if (typeof document === "undefined") return g.__PRICE_PHASE__ === "post" ? "post" : "pre"; // SSR(프리렌더)
  const a = document.documentElement.getAttribute("data-price-phase");
  return a === "post" ? "post" : "pre";
}

const INITIAL: Phase = readInitial();
let current: Phase = INITIAL;
const listeners = new Set<() => void>();

function set(next: Phase) {
  if (next === current) return;
  current = next;
  if (typeof document !== "undefined") document.documentElement.setAttribute("data-price-phase", next);
  listeners.forEach((l) => l());
}

let anchor: { server: number; perf: number } | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let inflight = false;

const serverNow = () => (anchor ? anchor.server + (performance.now() - anchor.perf) : NaN);

function schedule() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (!anchor || current === "post") return;
  const left = SWITCH_AT - serverNow();
  // 전환 시각까지 남은 시간(최대 10분 단위로 재확인, 최소 1초)
  const wait = Math.min(Math.max(left + 300, 1000), 10 * 60 * 1000);
  timer = setTimeout(sync, wait);
}

async function sync() {
  if (inflight || typeof window === "undefined") return;
  inflight = true;
  try {
    const p0 = performance.now();
    const res = await fetch(`/api/server-time?_=${Math.floor(p0)}-${Math.random().toString(36).slice(2, 8)}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { now?: number };
    const p1 = performance.now();
    if (typeof j.now !== "number" || !isFinite(j.now)) throw new Error("bad");
    anchor = { server: j.now + (p1 - p0) / 2, perf: p1 };
    set(phaseAt(anchor.server));
  } catch {
    /* 실패 시 현재(빌드 시점) phase 유지 */
  } finally {
    inflight = false;
    schedule();
  }
}

if (typeof window !== "undefined") {
  setTimeout(sync, 0);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") sync();
  });
  window.addEventListener("pageshow", (e) => {
    if ((e as PageTransitionEvent).persisted) sync();
  });
  window.addEventListener("online", () => sync());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function usePhase(): Phase {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => INITIAL,
  );
}

/** [2026, 2027] 쌍에서 현재 phase의 값 */
export function usePrice(p: Pair): number {
  return pick(p, usePhase());
}

export { pick };
