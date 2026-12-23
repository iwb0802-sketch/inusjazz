import type { VercelRequest, VercelResponse } from "@vercel/node";
import { SWITCH_AT, SWITCH_AT_ISO, phaseAt } from "./_priceTable.js";

export const config = {
  runtime: "nodejs",
};

/**
 * 서버 시간 · 가격 phase 확인용 엔드포인트
 * - 고객 기기 시계가 아니라 서버 시간(UTC epoch)으로 2027-01-01 00:00 KST 전환 여부를 판단한다.
 * - 어떤 캐시(브라우저·CDN·프록시)에도 저장되지 않도록 no-store 로 내려준다.
 */
export default function handler(_req: VercelRequest, res: VercelResponse) {
  const now = Date.now();
  res.setHeader("Cache-Control", "no-store, no-cache, max-age=0, must-revalidate");
  res.setHeader("CDN-Cache-Control", "no-store");
  res.setHeader("Vercel-CDN-Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  res.status(200).json({ now, switchAt: SWITCH_AT, switchAtIso: SWITCH_AT_ISO, phase: phaseAt(now) });
}
