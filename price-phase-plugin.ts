/**
 * 빌드 시점의 가격 phase 를 <html data-price-phase="pre|post"> 로 심는다.
 * - 전환 기준(SWITCH_AT)은 client/src/data/priceTable.ts 한 곳에서만 정의한다.
 * - 빌드 서버 시계를 쓰며, 테스트 시에는 PRICE_NOW(ISO 문자열)로 덮어쓸 수 있다.
 * - 프리렌더(scripts/prerender.mjs)가 이 속성을 읽어 같은 phase 로 HTML 본문을 만든다.
 */
import type { Plugin } from "vite";
import { SWITCH_AT } from "./client/src/data/priceTable";

export function buildPhase(): "pre" | "post" {
  const raw = process.env.PRICE_NOW;
  const now = raw ? Date.parse(raw) : Date.now();
  return (Number.isFinite(now) ? now : Date.now()) >= SWITCH_AT ? "post" : "pre";
}

export function pricePhasePlugin(): Plugin {
  return {
    name: "price-phase",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const phase = buildPhase();
        const cleaned = html.replace(/(<html[^>]*?)\sdata-price-phase="[^"]*"/i, "$1");
        return cleaned.replace(/<html([^>]*)>/i, `<html$1 data-price-phase="${phase}">`);
      },
    },
  };
}
