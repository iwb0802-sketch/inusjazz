/**
 * "나의 예식 준비" NEW 배지 노출 스토어 (한시 노출)
 *
 * 노출 종료: 2027-02-01 00:00 KST (= 2027-01-31 23:59:59까지 노출). 기준은 서버 시간이며 고객 기기 시계는 사용하지 않는다.
 *  1) 초기값: 프리렌더 HTML에 배지가 들어 있으면 true(하이드레이션 일치). 프리렌더가 아닌 경우 true.
 *     프리렌더(SSR) 시점에는 빌드 서버 시계로 판단한다(종료 후 재빌드하면 배지 없이 만들어짐).
 *  2) 보정: 마운트 후 /api/server-time(no-store)으로 서버 시간을 받아 확정한다.
 *  3) 전환: 서버 시간 기준 남은 시간만큼 타이머를 걸고, 도달하면 다시 서버에 확인해 숨긴다(탭을 열어 둔 채로도 자동 숨김).
 *  4) 서버 호출이 실패하면 현재 상태를 유지한다(기기 시계로 바꾸지 않음).
 */
import { useSyncExternalStore } from "react";

export const NEW_BADGE_END_ISO = "2027-02-01T00:00:00+09:00";
const END_AT = Date.parse(NEW_BADGE_END_ISO);

function readInitial(): boolean {
  if (typeof document === "undefined") return Date.now() < END_AT; // SSR(프리렌더)
  const root = document.getElementById("root");
  if (root && root.getAttribute("data-prerender") && root.querySelector("[data-mw]")) {
    return !!root.querySelector("[data-mw-new]");
  }
  return true;
}

const INITIAL = readInitial();
let current = INITIAL;
const listeners = new Set<() => void>();

function set(next: boolean) {
  if (next === current) return;
  current = next;
  listeners.forEach((l) => l());
}

let anchor: { server: number; perf: number } | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let inflight = false;

const serverNow = () => (anchor ? anchor.server + (performance.now() - anchor.perf) : NaN);

function schedule() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (!anchor || !current) return;
  const left = END_AT - serverNow();
  // 종료 시각까지 남은 시간(최대 10분 단위로 재확인, 최소 1초)
  timer = setTimeout(sync, Math.min(Math.max(left + 300, 1000), 10 * 60 * 1000));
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
    set(anchor.server < END_AT);
  } catch {
    /* 실패 시 현재 상태 유지 */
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

export function useNewBadge(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => INITIAL,
  );
}
