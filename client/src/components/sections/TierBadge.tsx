/**
 * TierBadge - 사회자 등급 배지 (SIGNATURE / PREMIUM / BEST / STANDARD)
 * 높이 26px · 좌우 10px · 12px / 600 · 자간 1px · radius 4px
 * 위치(absolute)는 사용하는 쪽에서 지정한다.
 */
import { Crown } from "lucide-react";

export type McTier = "SIGNATURE" | "PREMIUM" | "BEST" | "STANDARD" | string;

export const TIER_STYLE: Record<string, { background: string; border: string; color: string }> = {
  SIGNATURE: { background: "#C9A96E", border: "none", color: "#0D0E12" },
  PREMIUM: { background: "rgba(13,14,18,0.75)", border: "1px solid #C9A96E", color: "#C9A96E" },
  BEST: { background: "rgba(13,14,18,0.75)", border: "1px solid rgba(240,239,233,0.6)", color: "#F0EFE9" },
  STANDARD: { background: "rgba(13,14,18,0.75)", border: "none", color: "rgba(240,239,233, 0.8)" },
};

export default function TierBadge({ tier, className = "" }: { tier: McTier; className?: string }) {
  const s = TIER_STYLE[tier] || TIER_STYLE.STANDARD;
  return (
    <span
      className={`mc-tier inline-flex items-center whitespace-nowrap uppercase ${className}`}
      style={{
        height: 26,
        borderRadius: 4,
        fontFamily: "var(--font-sans)",
        fontSize: 13,
        fontWeight: 600,
        lineHeight: 1,
        letterSpacing: "1px",
        boxSizing: "border-box",
        background: s.background,
        border: s.border,
        color: s.color,
      }}
    >
      {tier === "SIGNATURE" && <Crown size={12} className="mc-tier-crown shrink-0" style={{ color: "#0D0E12" }} />}
      {tier}
    </span>
  );
}
