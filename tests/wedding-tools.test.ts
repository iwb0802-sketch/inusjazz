import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { randomBytes } from "node:crypto";
vi.mock("../api/_weddingRateLimit.js", () => ({ reserveAttempt: vi.fn(async () => null), settleAttempt: vi.fn(async () => {}), LIMIT_MESSAGE: "제한" }));
import handler from "../api/my-wedding.js";
import { createSession, readSession, openMessage, sealMessage, WEDDING_SESSION_COOKIE } from "../api/_weddingSecurity.js";
import { createToolTicket, readToolTicket } from "../api/_weddingTools.js";
const key = Buffer.alloc(32, 7);
const reservation = { date: "2027-05-22", time: "12:00", venue: "예시홀 010-1234-5678", arrangement: "재즈 3중주 + 사회", groomName: "테스트", brideName: "가상고객", hasEmcee: true, companyEmceeChecked: false, companyFinalCallDone: false };
function response() {
  const result: any = { statusCode: 200, headers: {}, payload: null };
  result.setHeader = (name: string, value: unknown) => { result.headers[name] = value; };
  result.status = (code: number) => { result.statusCode = code; return result; };
  result.json = (value: unknown) => { result.payload = value; return result; };
  return result;
}
async function call(body: object, origin = "https://www.inusmc.co.kr", cookie = "") {
  const res = response();
  await handler({ method: "POST", body, headers: { origin, cookie, "content-type": "application/json" }, socket: { remoteAddress: "127.0.0.1" } } as any, res);
  return res;
}
function upstream(code = "OK") {
  vi.stubGlobal("fetch", vi.fn(async (_url, options) => {
    const request = openMessage(JSON.parse(options.body), key, "request");
    return { json: async () => sealMessage({ code, requestNonce: request.nonce, proof: "synthetic-reservation-proof", reservation }, key, "response") };
  }));
}
beforeEach(() => { process.env.WEDDING_PORTAL_SECRET = key.toString("base64"); upstream(); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); delete process.env.WEDDING_PORTAL_SECRET; });
describe("도구 인증표", () => {
  const session = () => ({ proof: "synthetic-proof", expires: Date.now() + 600000 });
  it("유효한 음원 인증표", () => { const s = session(); expect(readToolTicket(createToolTicket(s, "audio", key), "audio", key)?.proof).toBe(s.proof); });
  it("다른 도구 범위 거부", () => { expect(readToolTicket(createToolTicket(session(), "audio", key), "video", key)).toBeNull(); });
  it("잘못된 도구 거부", () => { expect(readToolTicket(createToolTicket(session(), "audio", key), "anything", key)).toBeNull(); });
  it("일반 로그인 세션을 인증표로 사용 불가", () => { expect(readToolTicket(createSession(session(), key), "audio", key)).toBeNull(); });
  it("인증표를 로그인 세션으로 사용 불가", () => { expect(readSession(createToolTicket(session(), "audio", key), key)).toBeNull(); });
  it("변조 거부", () => { const t = createToolTicket(session(), "audio", key); expect(readToolTicket((t[0] === "A" ? "B" : "A") + t.slice(1), "audio", key)).toBeNull(); });
  it("만료 거부", () => { const s = session(); expect(readToolTicket(createToolTicket(s, "audio", key), "audio", key, s.expires)).toBeNull(); });
  it("20분 초과 거부", () => { expect(readToolTicket(createToolTicket({ proof: "test", expires: Date.now() + 1800000 }, "audio", key), "audio", key)).toBeNull(); });
  it("다른 서버 키 거부", () => { expect(readToolTicket(createToolTicket(session(), "audio", key), "audio", randomBytes(32))).toBeNull(); });
  it.each(["", "not-a-token", "a".repeat(6001)])("잘못된 입력 거부 %s", t => expect(readToolTicket(t, "audio", key)).toBeNull());
});
describe("예약 고객 API", () => {
  it("로그인 성공에만 도구 인증과 영상 안내 포함", async () => { const r = await call({ action: "login", name: "가상", pin: "1234", embedded: true }); expect(r.payload.code).toBe("OK"); expect(r.payload.videoPassword).toBe("3425"); expect(readToolTicket(r.payload.tools.audio, "audio", key)).not.toBeNull(); expect(readSession(r.payload.sessionToken, key)).not.toBeNull(); expect(r.payload.reservation.venue).toBe("예시홀 010-****-5678"); expect(r.payload.reservation.brideName).toBe("가○○객"); expect(r.headers["Set-Cookie"]).toContain("HttpOnly; Secure; SameSite=Strict"); });
  it("기본 접속은 본문 세션 토큰 미반환", async () => { const r = await call({ action: "login", name: "가상", pin: "1234" }); expect(r.payload.sessionToken).toBeUndefined(); });
  it("쿠키 없이 메모리 세션 재조회", async () => { const t = createSession({ proof: "test", expires: Date.now() + 600000 }, key); expect((await call({ action: "read", sessionToken: t, embedded: true })).payload.code).toBe("OK"); });
  it("기존 쿠키 재조회 유지", async () => { const t = createSession({ proof: "test", expires: Date.now() + 600000 }, key); expect((await call({ action: "read" }, undefined, `${WEDDING_SESSION_COOKIE}=${t}`)).payload.code).toBe("OK"); });
  it("비로그인에게 영상 비밀번호나 인증표 없음", async () => { const r = await call({ action: "read" }); expect(r.statusCode).toBe(401); expect(r.payload.videoPassword).toBeUndefined(); expect(r.payload.tools).toBeUndefined(); });
  it("실패 로그인은 도구 인증 없음", async () => { upstream("AUTH"); const r = await call({ action: "login", name: "가상", pin: "1234" }); expect(r.statusCode).toBe(401); expect(r.payload.tools).toBeUndefined(); });
  it("메인사이트 서버 검증은 예약정보 미노출", async () => { const t = createToolTicket({ proof: "test", expires: Date.now() + 600000 }, "audio", key); const r = await call({ action: "verify-tool", ticket: t, tool: "audio" }, "https://www.inusmusic.com"); expect(r.payload.code).toBe("OK"); expect(r.payload.reservation).toBeUndefined(); expect(r.payload.videoPassword).toBeUndefined(); });
  it("메인사이트에서 고객 로그인 직접 요청 거부", async () => { expect((await call({ action: "login", name: "가상", pin: "1234" }, "https://www.inusmusic.com")).statusCode).toBe(403); });
  it("잘못된 Origin 거부", async () => { expect((await call({ action: "read" }, "https://example.com")).statusCode).toBe(403); });
  it("만료된 인증표 서버 거부", async () => { const t = createToolTicket({ proof: "test", expires: Date.now() - 1 }, "audio", key); expect((await call({ action: "verify-tool", ticket: t, tool: "audio" }, "https://www.inusmusic.com")).statusCode).toBe(401); expect(fetch).not.toHaveBeenCalled(); });
  it("예약 증명이 상위 서버에서 변경되면 차단", async () => { upstream("LOGIN"); const t = createToolTicket({ proof: "test", expires: Date.now() + 600000 }, "audio", key); expect((await call({ action: "verify-tool", ticket: t, tool: "audio" }, "https://www.inusmusic.com")).statusCode).toBe(401); });
  it("로그아웃은 쿠키 제거", async () => { const r = await call({ action: "logout" }); expect(r.payload.code).toBe("OK"); expect(r.headers["Set-Cookie"]).toContain("Max-Age=0"); });
  it("연결 장애는 안전하게 차단", async () => { vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); })); const t = createToolTicket({ proof: "test", expires: Date.now() + 600000 }, "audio", key); expect((await call({ action: "verify-tool", ticket: t, tool: "audio" }, "https://www.inusmusic.com")).statusCode).toBe(502); });
  it("음원 비밀번호는 로그인 성공 고객에게만 안내", async () => { const success = await call({ action: "login", name: "가상", pin: "1234" }); expect(success.payload.audioPassword).toBe("3425"); expect((await call({ action: "read" })).payload.audioPassword).toBeUndefined(); upstream("AUTH"); expect((await call({ action: "login", name: "가상", pin: "1234" })).payload.audioPassword).toBeUndefined(); });
  it("인증된 고객 재조회에도 음원 안내 유지", async () => { const t = createSession({ proof: "test", expires: Date.now() + 600000 }, key); for (const r of [await call({ action: "read", sessionToken: t, embedded: true }), await call({ action: "read" }, undefined, `${WEDDING_SESSION_COOKIE}=${t}`)]) { expect(r.payload.code).toBe("OK"); expect(r.payload.audioPassword).toBe("3425"); } });
  it("도구 검증 응답에는 음원 비밀번호 미노출", async () => { const t = createToolTicket({ proof: "test", expires: Date.now() + 600000 }, "audio", key); const r = await call({ action: "verify-tool", ticket: t, tool: "audio" }, "https://www.inusmusic.com"); expect(r.payload.code).toBe("OK"); expect(r.payload.audioPassword).toBeUndefined(); });
});
