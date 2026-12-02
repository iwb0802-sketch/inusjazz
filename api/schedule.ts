import type { Request, Response } from "express";
import { buildPublicDay } from "./_scheduleCalc.js";

// 응답에는 공개 프로필 정보와 건수, 그리고 사회자별 '앞뒤로 걸친 예식 시각'(예: 11시)만 담는다. 예식장·장소는 서버 안에서만 쓰고 내보내지 않는다.
const MAX_MONTHS_AHEAD = 18;

function isRealDate(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}
// 오늘(한국 시간)과 오늘부터 18개월 뒤(YYYY-MM-DD)
function allowedRange() {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear(), m = kst.getUTCMonth(), d = kst.getUTCDate();
  const pad = (n: number) => String(n).padStart(2, "0");
  const min = `${y}-${pad(m + 1)}-${pad(d)}`;
  const end = new Date(Date.UTC(y, m + MAX_MONTHS_AHEAD, 1));
  const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
  const max = `${end.getUTCFullYear()}-${pad(end.getUTCMonth() + 1)}-${pad(Math.min(d, lastDay))}`;
  return { min, max };
}

export default async function handler(req: Request, res: Response) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");

  const raw = req.query.date;
  const date = typeof raw === "string" ? raw : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isRealDate(date)) {
    return res.status(400).json({ code: 0, message: "invalid date" });
  }
  const { min, max } = allowedRange();
  if (date < min || date > max) {
    return res.status(400).json({ code: 0, message: "out of range" });
  }

  try {
    const apiUrl = `http://bnsmusics.godohosting.com/bns/admin/schedule_api.php?date=${encodeURIComponent(date)}`;
    const response = await fetch(apiUrl, { signal: AbortSignal.timeout(10000) });
    const data = await response.json();
    if (data?.code !== 1) return res.status(502).json({ code: 0, message: "upstream error" });
    const rawTime = req.query.time;
    const time = typeof rawTime === "string" && /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : undefined;
    return res.json(buildPublicDay(date, data, time));
  } catch {
    return res.status(502).json({ code: 0, message: "upstream error" });
  }
}
