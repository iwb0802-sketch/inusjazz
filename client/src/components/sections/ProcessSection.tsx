/**
 * ProcessSection - 준비 과정 (4단계 + 신뢰 포인트) · 환불·보장 정책은 가격 섹션 '이 가격에 담긴 약속'
 * Design: Dark background, 4 steps → trust cards
 */
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useState } from "react";
import {
  CalendarCheck,
  PenTool,
  Headphones,
  MapPin,
  Sparkles,
  ShieldCheck,
  FileEdit,
} from "lucide-react";
import ScriptPreviewModal from "./ScriptPreviewModal";

const GOLD = "#d4b896";

const TRUST_POINTS = [
  {
    num: "01",
    icon: ShieldCheck,
    label: "검증된 사회자",
    title: "18인 전원, 예약 전에 직접 확인",
    desc: "목소리와 진행 영상을 예약 전 미리 확인하고 지정합니다. 현장에서 처음 만나는 사회자는 없습니다.",
  },
  {
    num: "02",
    icon: FileEdit,
    label: "맞춤 대본",
    title: "두 분의 이야기로 만든 대본",
    desc: "10년+ 경력 대표가 두 분의 스토리를 담아 직접 제작하고, 마음에 드실 때까지 무제한 수정해드립니다.",
  },
];

const STEPS = [
  {
    num: "01",
    icon: CalendarCheck,
    title: "예약 · 사회자 지정",
    desc: "목소리와 진행 영상을 확인하고 원하는 사회자를 직접 지정합니다. 지정 후 사회자가 인사 연락을 드립니다.",
  },
  {
    num: "02",
    icon: PenTool,
    title: "질문지 → 대표 맞춤 대본",
    badge: "무제한 수정",
    desc: "질문지와 정보체크지를 바탕으로 10년+ 경력 대표가 대본을 직접 제작합니다. 제작기간 3~5일.",
  },
  {
    num: "03",
    icon: Headphones,
    title: "예식주 점검",
    desc: "화요일 본사가 일정과 진행사항을 체크하고, 수요일엔 사회자가 신랑신부님께 다시 연락해 대본을 다듬습니다.",
  },
  {
    num: "04",
    icon: MapPin,
    title: "예식 당일",
    desc: "2시간 전·1시간 전 두 번 확인하고, 사회자는 예식 40~50분 전에 도착합니다.",
  },
];

export default function ProcessSection() {
  const anim1 = useScrollAnimation();
  const anim3 = useScrollAnimation();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  return (
    <section id="process" className="relative bg-[#0d0d0d] pt-20 sm:pt-24 pb-16 sm:pb-20">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16" style={{ background: "linear-gradient(180deg, #f8f6f3 0%, #0d0d0d 100%)" }} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div ref={anim1.ref} className={`text-center mb-10 sm:mb-12 fade-up ${anim1.isVisible ? "visible" : ""}`}>
          <span
            className="lbl text-[#d4b896] uppercase"
          >
            OUR PROMISE
          </span>
          <h2
            className="t2 mt-4 text-white"
          >
            예식 당일까지 <span style={{ color: GOLD }}>체계적으로</span> 준비합니다
          </h2>
          <p className="t6 mt-4 text-white/85 break-keep">
            계약부터 예식까지, 4단계로 빈틈없이 준비합니다
          </p>
        </div>

        {/* 4 Steps */}
        <div ref={anim3.ref} className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 fade-up ${anim3.isVisible ? "visible" : ""}`}>
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="bg-[#141414] rounded-sm p-5"
                style={{ border: "1px solid rgba(212,184,150,0.18)" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="t3 en" style={{ color: GOLD }}>
                    {step.num}
                  </span>
                  <Icon size={18} style={{ color: GOLD }} />
                </div>
                <p className="t7 text-white break-keep flex items-center gap-1.5 flex-wrap">
                  {step.title}
                </p>
                {"badge" in step && step.badge && (
                  <span
                    className="t8 inline-block mt-2 px-1.5 py-0.5 rounded-sm"
                    style={{ color: GOLD, backgroundColor: "rgba(212,184,150,0.15)", border: "1px solid rgba(212,184,150,0.4)" }}
                  >
                    {step.badge}
                  </span>
                )}
                <p className="t7 mt-2.5 text-white/65 break-keep">{step.desc}</p>
              </div>
            );
          })}
        </div>

        {/* 대본 제작 과정 맛보기 버튼 */}
        <div className="mt-8 sm:mt-10 flex justify-center">
          <button
            onClick={() => setIsPreviewOpen(true)}
            className="b1 group inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-full transition-all duration-300"
            style={{
              background: "rgba(212,184,150,0.08)",
              border: "1px solid rgba(212,184,150,0.35)",
              color: GOLD,
              animation: "scriptGlowPulse 2.6s ease-in-out infinite",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(212,184,150,0.15)";
              (e.currentTarget as HTMLButtonElement).style.border = "1px solid rgba(212,184,150,0.6)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(212,184,150,0.08)";
              (e.currentTarget as HTMLButtonElement).style.border = "1px solid rgba(212,184,150,0.35)";
            }}
          >
            <Sparkles size={15} />
            대본 제작 과정 맛보기
          </button>
        </div>

        {/* 신뢰 포인트 */}
        <div className="mt-14 sm:mt-16 pt-10 sm:pt-12 border-t" style={{ borderColor: "rgba(212,184,150,0.15)" }}>
          <h3
            className="t3 text-center mb-8 text-white break-keep"
          >
            예약 <span style={{ color: GOLD }}>결정</span> 전, 꼭 확인하시면 좋은 것
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {TRUST_POINTS.map((point, ti) => {
              const PointIcon = point.icon;
              return (
                <div
                  key={ti}
                  className="flex items-start gap-4 px-6 py-6 rounded-sm bg-[#141414] transition-all duration-500"
                  style={{ border: "1px solid rgba(212,184,150,0.18)" }}
                >
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: "rgba(212,184,150,0.12)",
                      border: "1px solid rgba(212,184,150,0.35)",
                    }}
                  >
                    <PointIcon size={19} style={{ color: GOLD }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="t7" style={{ color: GOLD }}>
                      <span style={{ fontFamily: "var(--font-serif-kr)" }}>{point.num}</span>
                      {" · "}
                      {point.label}
                    </span>
                    <p
                      className="t3 en mt-1.5 text-white break-keep"
                    >
                      {point.title}
                    </p>
                    <p className="t7 mt-1.5 text-white/65 break-keep">
                      {point.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scriptGlowPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(212,184,150,0.25), 0 0 8px rgba(212,184,150,0.15); }
          50% { box-shadow: 0 0 0 5px rgba(212,184,150,0), 0 0 18px rgba(212,184,150,0.4); }
        }
      `}</style>

      <ScriptPreviewModal isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} />
    </section>
  );
}
