import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export type SealedMessage = { v: number; iv: string; body: string; mac: string };
export type WeddingSession = { proof: string; expires: number };
export const WEDDING_SESSION_COOKIE = "__Host-inus-wedding";
export const WEDDING_SESSION_SECONDS = 20 * 60;

export function weddingKey(): Buffer {
  const secret = process.env.WEDDING_PORTAL_SECRET || "";
  const key = Buffer.from(secret, "base64");
  if (!/^[A-Za-z0-9+/]{43}=$/.test(secret) || key.length !== 32) throw new Error("WEDDING_CONFIG");
  return key;
}
function derive(key: Buffer, label: string): Buffer {
  return createHmac("sha256", key).update(label).digest();
}
export function clientFingerprint(ip: string, key: Buffer): string {
  return createHmac("sha256", derive(key, "client-key")).update(ip).digest("hex");
}
export function sealMessage(value: object, key: Buffer, direction: "request" | "response"): SealedMessage {
  const iv = randomBytes(16);
  const cipher = createCipheriv("aes-256-cbc", derive(key, `${direction}-enc`), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]).toString("base64");
  const ivText = iv.toString("base64");
  const mac = createHmac("sha256", derive(key, `${direction}-mac`)).update(`v1|${direction}|${ivText}|${body}`).digest("hex");
  return { v: 1, iv: ivText, body, mac };
}
export function openMessage(value: unknown, key: Buffer, direction: "request" | "response"): Record<string, unknown> {
  const data = value as SealedMessage;
  if (data?.v !== 1 || typeof data.iv !== "string" || typeof data.body !== "string" || typeof data.mac !== "string"
    || !/^[a-f0-9]{64}$/.test(data.mac) || data.body.length > 100000 || !/^[A-Za-z0-9+/=]+$/.test(data.body)) throw new Error("WEDDING_MESSAGE");
  const expected = createHmac("sha256", derive(key, `${direction}-mac`)).update(`v1|${direction}|${data.iv}|${data.body}`).digest();
  const actual = Buffer.from(data.mac, "hex");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new Error("WEDDING_MESSAGE");
  const iv = Buffer.from(data.iv, "base64");
  if (iv.length !== 16) throw new Error("WEDDING_MESSAGE");
  const decipher = createDecipheriv("aes-256-cbc", derive(key, `${direction}-enc`), iv);
  return JSON.parse(Buffer.concat([decipher.update(Buffer.from(data.body, "base64")), decipher.final()]).toString("utf8"));
}
export function createSession(value: WeddingSession, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", derive(key, "session-key"), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}
export function readSession(token: string, key: Buffer, now = Date.now()): WeddingSession | null {
  try {
    if (!token || token.length > 6000 || !/^[A-Za-z0-9_-]+$/.test(token)) return null;
    const data = Buffer.from(token, "base64url");
    if (data.length < 29) return null;
    const decipher = createDecipheriv("aes-256-gcm", derive(key, "session-key"), data.subarray(0, 12));
    decipher.setAuthTag(data.subarray(12, 28));
    const result = JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8"));
    if (typeof result.proof !== "string" || typeof result.expires !== "number"
      || result.expires <= now || result.expires > now + WEDDING_SESSION_SECONDS * 1000 + 5000) return null;
    return result;
  } catch { return null; }
}
export function sessionCookie(token: string, maxAge = WEDDING_SESSION_SECONDS): string {
  return `${WEDDING_SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
