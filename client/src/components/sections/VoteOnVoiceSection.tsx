/**
 * VoteOnVoiceSection - "VOTE ON VOICE" 사회자 투표 콘테스트 프로모션 섹션
 * Design: Dark background, gold/mint 브랜드 컬러, 콘테스트 페이지(/contest)로 연결
 */
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Crown, ChevronRight } from "lucide-react";
import { currentMonthLabel } from "@/components/contest/contestData";

const GOLD = "#C9A96E";
const MINT = "#5BBCB4";

export default function VoteOnVoiceSection() {
  const anim1 = useScrollAnimation();
  const monthLabel = currentMonthLabel();

  return (
    <section id="vote-on-voice" className="relative overflow-hidden pt-20 pb-12 sm:pt-28 sm:pb-20" style={{ background: "#0D0E12" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "none" }} />

      <div
        ref={anim1.ref}
        className={`relative max-w-3xl mx-auto px-4 sm:px-6 text-center fade-up ${anim1.isVisible ? "visible" : ""}`}
      >
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
          style={{ background: "rgba(240,239,233,0.06)", border: "1px solid rgba(240,239,233,0.10)" }}
        >
          <Crown size={14} style={{ color: GOLD }} />
          <span className="lbl uppercase" style={{ color: GOLD }}>
            {monthLabel} VOTE ON VOICE
          </span>
        </div>

        {/* 프리미엄 골드 크라운 - 은은한 글로우 + 미세한 플로팅 */}
        <div className="relative flex items-center justify-center mb-4 sm:mb-5" aria-hidden="true">
          <span
            className="absolute rounded-full pointer-events-none"
            style={{
              width: 130,
              height: 130,
              background: "none",
              animation: "crownAura 3.6s ease-in-out infinite",
            }}
          />
          <Crown
            size={46}
            strokeWidth={1.4}
            className="relative"
            style={{
              color: GOLD,
              filter: "none",
              animation: "crownFloat 4.2s ease-in-out infinite",
            }}
          />
        </div>

        <h2
          className="t2 text-[#F0EFE9] mb-5 break-keep"
        >
          이달의 목소리는,
          <br />
          <span style={{ color: MINT }}>당신의 투표</span>로 결정됩니다
        </h2>

        <p className="t6 text-[#F0EFE9] mb-3 max-w-xl mx-auto break-keep">
          INUS MUSIC 사회자들의 매력 대결, <span className="whitespace-nowrap">VOTE ON VOICE.</span>
          <br />
          마음에 드는 사회자에게 하트를 투표하고,
          <br className="sm:hidden" />
          {" "}이달의 챔피언을 직접 만들어 보세요.
        </p>

        <p className="t6 mb-10 max-w-xl mx-auto break-keep" style={{ color: MINT }}>
          투표로 뽑힌 지난달의 챔피언,
          <br className="sm:hidden" />
          {" "}예약하면 1만원 할인 혜택도 받을 수 있어요.
        </p>

        <a
          href="/contest"
          className="b1 relative inline-flex items-center gap-1.5 sm:gap-2 px-6 sm:px-9 py-4 sm:py-[18px] rounded-full whitespace-nowrap transition-transform hover:scale-105"
          style={{
            background: "#5BBCB4",
            color: "#0D0E12",
          }}
        >
          <span>VOTE ON VOICE 투표하러 가기</span>
          <ChevronRight size={18} className="shrink-0" />
        </a>

        <p className="t7 text-[rgba(240,239,233,0.80)] mt-3">
          소요시간 2~3분
        </p>
      </div>

      <style>{`
        @keyframes voteGlowPulse {
          0%, 100% { box-shadow: none; }
          50% { box-shadow: none; }
        }
        @keyframes crownAura {
          0%, 100% { opacity: 0.55; transform: scale(0.92); }
          50% { opacity: 1; transform: scale(1.08); }
        }
        @keyframes crownFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="crownAura"], [style*="crownFloat"] { animation: none !important; }
        }
      `}</style>
    </section>
  );
}
