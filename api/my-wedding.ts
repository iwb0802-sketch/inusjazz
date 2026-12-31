import type { Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { buildWeddingTimeline, koreanToday, parseWeddingDate, type WeddingReservation } from "../shared/weddingTimeline.js";
import {
  weddingKey, sealMessage, openMessage, clientFingerprint, createSession, readSession,
  sessionCookie, WEDDING_SESSION_COOKIE, WEDDING_SESSION_SECONDS, nameFingerprint, maskName, maskPhone,
} from "./_weddingSecurity.js";
import { reserveAttempt, settleAttempt, LIMIT_MESSAGE, type Reservation } from "./_weddingRateLimit.js";
import { createToolTicket, readToolTicket } from "./_weddingTools.js";

const ORIGINS = new Set(["https://www.inusmc.co.kr", "https://inusmc.co.kr"]);
const UPSTREAM = "http://bnsmusics.godohosting.com/bns/admin/customer_wedding_api.php";

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}
function safeReservation(value: unknown): WeddingReservation {
  const r = value as WeddingReservation;
  if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.date) || typeof r.hasEmcee !== "boolean"
    || typeof r.companyEmceeChecked !== "boolean" || typeof r.companyFinalCallDone !== "boolean") throw new Error("WEDDING_RESPONSE");
  // 허용 항목만 반환하며 PHP 응답의 추가 항목도 그대로 공개하지 않습니다.
  // 이름은 김○수 형식, 본문 속 전화번호는 010-****-5678 형식으로 서버에서 가린 뒤에만 응답합니다(원본은 응답에 나가지 않음).
  return {
    date: r.date,
    contractDate: typeof r.contractDate === "string" && parseWeddingDate(r.contractDate) ? r.contractDate : "",
    time: maskPhone(cleanText(r.time, 40)), venue: maskPhone(cleanText(r.venue, 200)),
    arrangement: maskPhone(cleanText(r.arrangement, 300)), groomName: maskName(cleanText(r.groomName, 80)),
    brideName: maskName(cleanText(r.brideName, 80)), hasEmcee: r.hasEmcee,
    companyEmceeChecked: r.companyEmceeChecked, companyFinalCallDone: r.companyFinalCallDone,
  };
}

export default async function handler(req: Request, res: Response) {
  res.setHeader("Cache-Control", "private, no-store, no-cache, max-age=0");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Vary", "Cookie, Origin");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  if (req.method !== "POST") return res.status(405).json({ code: "METHOD", message: "POST 요청만 가능합니다." });
  const origin = typeof req.headers.origin === "string" ? req.headers.origin : "";
  const isDevelopment = !process.env.VERCEL && process.env.NODE_ENV !== "production";
  const localOrigin = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
  const toolVerification = req.body?.action === "verify-tool";
  const toolOrigin = toolVerification && origin === "https://www.inusmusic.com";
  if (!ORIGINS.has(origin) && !toolOrigin && !(isDevelopment && localOrigin)) return res.status(403).json({ code: "ORIGIN", message: "홈페이지에서 다시 접속해주세요." });
  if (!(req.headers["content-type"] || "").startsWith("application/json")) return res.status(415).json({ code: "FORMAT", message: "올바르지 않은 요청입니다." });
  if (Number(req.headers["content-length"] || 0) > 16000) return res.status(413).json({ code: "FORMAT", message: "올바르지 않은 요청입니다." });
  const action = req.body?.action;
  if (!["login", "read", "logout", "verify-tool"].includes(action)) return res.status(400).json({ code: "FORMAT", message: "올바르지 않은 요청입니다." });
  if (action === "logout") {
    res.setHeader("Set-Cookie", sessionCookie("", 0));
    return res.json({ code: "OK" });
  }
  let key: Buffer;
  try { key = weddingKey(); } catch {
    return res.status(503).json({ code: "SETUP", message: "고객 조회 페이지를 준비하고 있습니다. 예약 확인은 회사에 문의해주세요." });
  }
  const request: Record<string, unknown> = { action: toolVerification ? "read" : action, timestamp: Math.floor(Date.now() / 1000), nonce: randomBytes(16).toString("hex") };
  let expiresAt = 0;
  let sessionProof = "";
  let attempt: Reservation | undefined;
  if (action === "login") {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const pin = typeof req.body?.pin === "string" ? req.body.pin : "";
    const date = typeof req.body?.date === "string" ? req.body.date : "";
    if (!name || name.length > 50 || /[\x00-\x1f\x7f]/.test(name) || !/^\d{4}$/.test(pin)
      || (date && !/^\d{4}-\d{2}-\d{2}$/.test(date))) return res.status(400).json({ code: "INPUT", message: "본인 이름과 휴대폰 뒷자리 4자리를 확인해주세요." });
    // Vercel이 덮어쓰는 신뢰 헤더만 사용합니다. 클라이언트가 보낸 X-Forwarded-For는 신뢰하지 않습니다.
    const ipHeader = req.headers["x-vercel-forwarded-for"];
    const ip = typeof ipHeader === "string" ? ipHeader.split(",")[0].trim() : req.socket?.remoteAddress || "unknown";
    Object.assign(request, { name, pin, date, clientKey: clientFingerprint(ip, key) });
    // 같은 기기 또는 같은 이름 기준 실패 5회 초과 시 10분 제한(서버 측). 업스트림 호출 전에 한 칸을 선점합니다.
    const guard = await reserveAttempt([`d:${clientFingerprint(ip, key)}`, `n:${nameFingerprint(name, key)}`]);
    if (guard?.blocked) {
      res.setHeader("Retry-After", String(guard.retryAfter));
      return res.status(429).json({ code: "LIMIT", message: LIMIT_MESSAGE });
    }
    attempt = guard?.reservation;
  } else {
    const cookie = (req.headers.cookie || "").split(";").map(v => v.trim()).find(v => v.startsWith(`${WEDDING_SESSION_COOKIE}=`));
    // 타 사이트 모달은 Strict 쿠키 대신 이 프레임 메모리의 암호화 세션을 사용합니다.
    // 외부 도구는 별도 키·대상 범위의 인증표만 검증하며 예약 응답을 받지 않습니다.
    const memoryToken = typeof req.body?.sessionToken === "string" ? req.body.sessionToken : "";
    const session = toolVerification
      ? readToolTicket(typeof req.body?.ticket === "string" ? req.body.ticket : "", req.body?.tool, key)
      : readSession(memoryToken || cookie?.slice(WEDDING_SESSION_COOKIE.length + 1) || "", key);
    if (!session) {
      if (!toolVerification) res.setHeader("Set-Cookie", sessionCookie("", 0));
      return res.status(401).json({ code: "LOGIN", message: "본인 확인 후 조회해주세요." });
    }
    request.proof = session.proof;
    sessionProof = session.proof;
    expiresAt = session.expires;
  }
  try {
    // HTTP 레거시 구간에도 개인정보를 평문으로 보내지 않습니다. 응답 역시 인증된 암호문만 허용합니다.
    const upstream = await fetch(UPSTREAM, {
      method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(sealMessage(request, key, "request")), redirect: "error", cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const data = openMessage(await upstream.json(), key, "response");
    if (data.requestNonce !== request.nonce) throw new Error("WEDDING_RESPONSE");
    // 이름·PIN 불일치(AUTH)만 실패로 세고, 성공·날짜 요구·동명이인 확인·서버 오류는 선점한 칸을 반납합니다.
    await settleAttempt(attempt, data.code === "AUTH");
    attempt = undefined;
    if (data.code !== "OK") {
      const code = typeof data.code === "string" ? data.code : "SERVER";
      const errors: Record<string, [number, string]> = {
        AUTH: [401, "이름 또는 휴대폰 번호 뒷자리가 일치하지 않습니다."],
        DATE_REQUIRED: [409, "추가 본인 확인을 위해 예식 날짜를 입력해주세요."],
        COLLISION: [409, "동일한 조회 정보가 있어 회사의 확인이 필요합니다. 회사에 문의해주세요."],
        LIMIT: [429, LIMIT_MESSAGE],
        LOGIN: [401, "로그인 시간이 만료되었거나 예약정보가 변경되었습니다. 다시 로그인해주세요."],
      };
      const [status, message] = errors[code] || [503, "예약 조회 서버를 준비 중입니다. 잠시 후 다시 확인해주세요."];
      if (action === "read" && status === 401) res.setHeader("Set-Cookie", sessionCookie("", 0));
      return res.status(status).json({ code, message });
    }
    if (toolVerification) return res.json({ code: "OK", tool: req.body.tool, expiresAt });
    const reservation = safeReservation(data.reservation);
    const today = koreanToday();
    const timeline = buildWeddingTimeline(reservation, today);
    if (action === "login") {
      if (typeof data.proof !== "string" || data.proof.length > 3000) throw new Error("WEDDING_RESPONSE");
      sessionProof = data.proof;
      expiresAt = Date.now() + WEDDING_SESSION_SECONDS * 1000;
      res.setHeader("Set-Cookie", sessionCookie(createSession({ proof: data.proof, expires: expiresAt }, key)));
    }
    const session = { proof: sessionProof, expires: expiresAt };
    return res.json({ code: "OK", reservation, timeline, today, expiresAt,
      ...(req.body?.embedded === true ? { sessionToken: createSession(session, key) } : {}),
      tools: { audio: createToolTicket(session, "audio", key) },
      audioPassword: "3425",
      videoPassword: "3425",
    });
  } catch {
    await settleAttempt(attempt, false);
    // 이름, PIN, 계약정보, 상위 서버 응답을 로그에 남기지 않습니다.
    return res.status(502).json({ code: "SERVER", message: "예약 조회 서버 연결에 실패했습니다. 잠시 후 다시 확인해주세요." });
  }
}
