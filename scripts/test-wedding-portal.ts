import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { buildWeddingTimeline, koreanToday, parseWeddingDate, type WeddingReservation } from "../shared/weddingTimeline.ts";
import { sealMessage, openMessage, createSession, readSession, sessionCookie, WEDDING_SESSION_SECONDS } from "../api/_weddingSecurity.ts";
import handler from "../api/my-wedding.ts";

const r: WeddingReservation = { date: "2027-05-22", contractDate: "2027-05-09", time: "12:00", venue: "예시 웨딩홀", arrangement: "재즈 3중주 + 사회", groomName: "이준호", brideName: "김예린", hasEmcee: true, companyEmceeChecked: true, companyFinalCallDone: false };
const timeline = buildWeddingTimeline(r, "2027-05-12");
assert.equal(timeline.find(s => s.id === "company-emcee")?.status, "done");
assert.equal(timeline.find(s => s.id === "company-emcee")?.title, "사회자료 발송");
assert.equal(timeline.find(s => s.id === "company-emcee")?.dateLabel, "05.12 (수) · 계약 후 3일");
assert.equal(timeline.find(s => s.id === "company-emcee")?.description, "");
assert.equal(timeline.find(s => s.id === "company-emcee")?.note, "혹시 자료를 못받으셨다면 연락주세요.");
for (const today of ["2027-05-09", "2027-05-10", "2027-05-11"]) {
 const materials = buildWeddingTimeline(r, today).find(s => s.id === "company-emcee")!;
 assert.equal(materials.status, "scheduled");
 assert.equal(materials.title, "사회자료 발송예정");
 assert.equal(materials.note, undefined);
}
assert.equal(buildWeddingTimeline({ ...r, companyEmceeChecked: false }, "2027-05-12").find(s => s.id === "company-emcee")?.status, "done");
for (const contractDate of [undefined, "", "0000-00-00", "2027-02-30"]) {
 const materials = buildWeddingTimeline({ ...r, contractDate }, "2027-05-12").find(s => s.id === "company-emcee")!;
 assert.equal(materials.status, "pending");
 assert.equal(materials.title, "사회자료 발송예정");
 assert.equal(materials.dateLabel, "계약 등록일 확인 후 안내");
}
assert.equal(buildWeddingTimeline({ ...r, contractDate: "2026-12-31" }, "2027-01-03").find(s => s.id === "company-emcee")?.title, "사회자료 발송");
assert.equal(buildWeddingTimeline({ ...r, hasEmcee: false }, "2027-05-12").some(s => s.id === "company-emcee"), false);
assert.equal(timeline.find(s => s.id === "company-call")?.dateLabel, "05.18 (화) · 예식주 화요일");
assert.match(timeline.find(s => s.id === "company-call")!.description, /예식주 화요일/);
assert.equal(timeline.find(s => s.id === "emcee-call")?.dateLabel, "05.19 (수) ~ 05.20 (목)");
assert.equal(timeline.find(s => s.id === "emcee-call")?.status, "scheduled");
assert.equal(timeline.find(s => s.id === "company-call")?.next, true);
assert.equal(buildWeddingTimeline(r, "2027-05-17").find(s => s.id === "company-call")?.status, "scheduled");
assert.equal(buildWeddingTimeline(r, "2027-05-18").find(s => s.id === "company-call")?.status, "scheduled");
assert.equal(buildWeddingTimeline(r, "2027-05-19").find(s => s.id === "company-call")?.status, "needs-check");
for (const date of ["2027-05-18", "2027-05-19", "2027-05-20", "2027-05-21", "2027-05-22", "2027-05-23"]) {
 assert.equal(buildWeddingTimeline({ ...r, date }, "2027-05-12").find(s => s.id === "company-call")?.dateLabel, "05.18 (화) · 예식주 화요일");
}
const mondayCall = buildWeddingTimeline({ ...r, date: "2027-05-17" }, "2027-05-12").find(s => s.id === "company-call")!;
assert.equal(mondayCall.status, "pending");
assert.equal(mondayCall.dateLabel, "월요일 예식 · 연락 일정 별도 안내");
assert.equal(buildWeddingTimeline({ ...r, date: "2027-01-01" }, "2026-12-25").find(s => s.id === "company-call")?.dateLabel, "12.29 (화) · 예식주 화요일");
assert.equal(buildWeddingTimeline({ ...r, date: "2027-08-01" }, "2027-07-20").find(s => s.id === "company-call")?.dateLabel, "07.27 (화) · 예식주 화요일");
const overdue = buildWeddingTimeline(r, "2027-05-21");
assert.equal(overdue.find(s => s.id === "company-call")?.status, "needs-check");
assert.equal(overdue.find(s => s.id === "emcee-call")?.status, "done");
assert.equal(overdue.find(s => s.id === "emcee-call")?.title, "사회자 통화 완료");
assert.equal(overdue.find(s => s.id === "emcee-call")?.description, "");
assert.equal(overdue.find(s => s.id === "emcee-call")?.note, "혹시 아직 연락이 없었다면 회사에 문의해주세요.");
for (const today of ["2027-05-19", "2027-05-20"]) {
 const call = buildWeddingTimeline(r, today).find(s => s.id === "emcee-call")!;
 assert.equal(call.status, "scheduled");
 assert.equal(call.title, "사회자가 연락드려요");
 assert.equal(call.note, undefined);
}
for (const date of ["2027-05-21", "2027-05-22", "2027-05-23"]) {
 assert.equal(buildWeddingTimeline({ ...r, date }, "2027-05-21").find(s => s.id === "emcee-call")?.status, "done");
}
const fridayComplete = buildWeddingTimeline({ ...r, companyFinalCallDone: true }, "2027-05-21");
assert.equal(fridayComplete.find(s => s.id === "emcee-call")?.next, undefined);
assert.equal(fridayComplete.find(s => s.id === "wedding")?.next, true);
assert.equal(buildWeddingTimeline({ ...r, hasEmcee: false }, "2027-05-21").some(s => s.id === "emcee-call"), false);
assert.equal(buildWeddingTimeline(r, "2027-05-23").find(s => s.id === "emcee-call")?.status, "done");
assert.equal(koreanToday(new Date("2027-05-20T14:59:59Z")), "2027-05-20");
assert.equal(koreanToday(new Date("2027-05-20T15:00:00Z")), "2027-05-21");
assert.equal(buildWeddingTimeline({ ...r, companyFinalCallDone: true }, "2027-05-21").find(s => s.id === "company-call")?.status, "done");
assert.equal(buildWeddingTimeline({ ...r, companyFinalCallDone: true }, "2027-05-21").find(s => s.id === "company-call")?.dateLabel, undefined);
assert.equal(buildWeddingTimeline({ ...r, hasEmcee: false }, "2027-05-12").find(s => s.id === "company-call")?.dateLabel, "05.18 (화) · 예식주 화요일");
assert.equal(buildWeddingTimeline({ ...r, hasEmcee: false }, "2027-05-12").length, 3);
for (const date of ["2027-05-17", "2027-05-18", "2027-05-19", "2027-05-20"]) {
 assert.equal(buildWeddingTimeline({ ...r, date }, "2027-05-12").find(s => s.id === "emcee-call")?.status, "pending");
}
assert.equal(buildWeddingTimeline({ ...r, date: "2027-05-23" }, "2027-05-12").find(s => s.id === "emcee-call")?.dateLabel, "05.19 (수) ~ 05.20 (목)");
assert.equal(buildWeddingTimeline(r, "2027-05-23").find(s => s.id === "wedding")?.status, "elapsed");
assert.equal(buildWeddingTimeline(r, "2027-05-23").some(s => s.next), false);
assert.equal(parseWeddingDate("2027-02-30"), null);
assert.equal(koreanToday(new Date("2027-05-21T15:00:00Z")), "2027-05-22");

const key = randomBytes(32);
const message = sealMessage({ name: "예시신부", pin: "1234" }, key, "request");
assert.deepEqual(openMessage(message, key, "request"), { name: "예시신부", pin: "1234" });
assert.ok(!JSON.stringify(message).includes("예시신부"));
assert.throws(() => openMessage({ ...message, body: message.body.replace(/^./, message.body[0] === "A" ? "B" : "A") }, key, "request"));
assert.throws(() => openMessage(message, key, "response"));
assert.throws(() => openMessage(message, randomBytes(32), "request"));
const now = Date.now();
const token = createSession({ proof: "proof-test", expires: now + 60000 }, key);
assert.equal(readSession(token, key, now)?.proof, "proof-test");
assert.equal(readSession(token, key, now + 60001), null);
assert.equal(readSession(token + "bad", key, now), null);
assert.equal(readSession(token, randomBytes(32), now), null);
assert.equal(readSession(createSession({ proof: "test", expires: now + 9999999 }, key), key, now), null);
assert.match(sessionCookie("test"), /HttpOnly; Secure; SameSite=Strict/);
assert.ok(!token.includes("proof-test"));

process.env.WEDDING_PORTAL_SECRET = key.toString("base64");
process.env.VERCEL = "1";
const realFetch = globalThis.fetch;
let calls = 0;
let upstreamRequest: any;
globalThis.fetch = async (_url, init) => {
 calls++;
 upstreamRequest = openMessage(JSON.parse(String(init?.body)), key, "request");
 return new Response(JSON.stringify(sealMessage({ code: "OK", requestNonce: upstreamRequest.nonce, reservation: { ...r, groom_tel: "DO_NOT_RETURN", supply_price: "DO_NOT_RETURN", remark_contents: "DO_NOT_RETURN" }, proof: "proof-test" }, key, "response")), { headers: { "Content-Type": "application/json" } });
};
async function invoke(body: any, extra: any = {}) {
 let status = 200;
 let data: any;
 const headers: Record<string, unknown> = {};
 const res: any = { setHeader: (n: string, v: any) => { headers[n] = v; }, status: (s: number) => { status = s; return res; }, json: (d: any) => { data = d; return res; } };
 const req: any = { method: "POST", headers: { origin: "https://www.inusmc.co.kr", "content-type": "application/json", "x-vercel-forwarded-for": "203.0.113.1" }, socket: {}, body, ...extra };
 await handler(req, res);
 return { status, data, headers };
}
const good = await invoke({ action: "login", name: "예시신부", pin: "1234" });
assert.equal(good.data.code, "OK");
assert.equal(good.data.timeline.find((s: any) => s.id === "company-call")?.dateLabel, "05.18 (화) · 예식주 화요일");
assert.equal(good.data.reservation.contractDate, r.contractDate);
assert.equal(good.data.timeline.find((s: any) => s.id === "company-emcee")?.title, "사회자료 발송예정");
assert.ok(!JSON.stringify(good.data).includes("DO_NOT_RETURN"));
assert.ok(!("proof" in good.data));
assert.match(String(good.headers["Set-Cookie"]), /HttpOnly/);
assert.equal(upstreamRequest.pin, "1234");
assert.equal(upstreamRequest.clientKey.length, 64);
const atLogin = calls;
assert.equal((await invoke({ action: "login", name: "예시", pin: "3425" }, { headers: { origin: "https://evil.test", "content-type": "application/json" } })).status, 403);
assert.equal((await invoke({ action: "read" })).status, 401);
assert.equal((await invoke({ action: "login", name: "예시", pin: "12345" })).status, 400);
assert.equal((await invoke({ action: "login", name: "예시", pin: "1234" }, { method: "GET" })).status, 405);
assert.equal(calls, atLogin);
const cookie = String(good.headers["Set-Cookie"]).split(";")[0];
assert.equal((await invoke({ action: "read" }, { headers: { origin: "https://www.inusmc.co.kr", "content-type": "application/json", cookie } })).data.code, "OK");
assert.equal(upstreamRequest.proof, "proof-test");
assert.equal(upstreamRequest.pin, undefined);
assert.match(String((await invoke({ action: "logout" })).headers["Set-Cookie"]), /Max-Age=0/);
assert.equal(WEDDING_SESSION_SECONDS, 1200);
globalThis.fetch = async () => new Response(JSON.stringify(sealMessage({ code: "OK", requestNonce: "different-request", reservation: r, proof: "old-proof" }, key, "response")));
assert.equal((await invoke({ action: "login", name: "예시신부", pin: "1234" })).status, 502);
globalThis.fetch = realFetch;
console.log("고객 타임라인·암호화·세션·API 개인정보 제한 테스트 통과");
