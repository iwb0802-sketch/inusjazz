import { createHmac } from "node:crypto";
import { createSession, readSession, type WeddingSession } from "./_weddingSecurity.js";

export type WeddingTool = "audio" | "video";
type ToolSession = WeddingSession & { tool: WeddingTool; audience: string };
const AUDIENCE = "https://www.inusmusic.com";
function toolKey(key: Buffer) {
  return createHmac("sha256", key).update("wedding-tool-access-v1").digest();
}
/** 원본 이름·전화번호·PIN 없이, 예약 증명과 도구 범위를 암호화합니다. */
export function createToolTicket(session: WeddingSession, tool: WeddingTool, key: Buffer): string {
  const value: ToolSession = { ...session, tool, audience: AUDIENCE };
  return createSession(value, toolKey(key));
}
export function readToolTicket(token: string, tool: unknown, key: Buffer, now = Date.now()): ToolSession | null {
  if (tool !== "audio" && tool !== "video") return null;
  const value = readSession(token, toolKey(key), now) as ToolSession | null;
  if (!value || value.tool !== tool || value.audience !== AUDIENCE || !value.proof || value.proof.length > 3000) return null;
  return value;
}
