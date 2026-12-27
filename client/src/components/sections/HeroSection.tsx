import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck, MessageCircle } from "lucide-react";
import { Link } from "wouter";
import { VENUE_NAMES } from "@/data/venues";
import { PROOF_TOTAL, PROOF_AS_OF } from "@/data/reviewStats";

const PROOFS = [
  { value: PROOF_TOTAL.toLocaleString(), unit: "건", label: "누적 후기", sub: "6개 채널", href: "#review" },
  { value: "18", unit: "인", label: "사회자 전원", sub: "영상 공개", href: "#mc" },
  { value: "100", unit: "%", label: "계약금 환불", sub: "예식 전주까지", href: "#promise" },
  { value: "4만", unit: "쌍+", label: "누적 진행 예식", sub: "2015년부터", href: "#intro" },
];

const HERO_BG = "/images/hero-v2-option2.webp";
const HERO_BG_MOBILE = "/images/hero-mobile-v3.webp";

export default function HeroSection() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section id="hero" className="relative min-h-[100svh] w-full overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        {/* 화면 크기에 맞는 이미지 한 장만 내려받는다 (sm = 640px) */}
        <picture className="block w-full h-full">
          <source media="(min-width: 640px)" srcSet={HERO_BG} />
          <img
            src={HERO_BG_MOBILE}
            alt="웨딩홀"
            fetchPriority="high"
            decoding="async"
            className="block w-full h-full object-cover"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-[100svh] flex flex-col items-center justify-center text-center px-4 pt-16 pb-24 sm:pb-24">
        <div
          className={`transition-all duration-1000 delay-300 ${
            loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p
            className="lbl uppercase text-[#C9A96E] mb-4 sm:mb-6"
          >
            PREMIUM WEDDING HOST
          </p>
        </div>

        <h1
          className={`transition-all duration-1000 delay-500 ${
            loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <span
            className="t1 block text-[#F0EFE9] max-[767px]:!text-[32px]"
          >
            사회자 18인 중,
          </span>
          <span
            className="t1 block mt-2 max-[767px]:!text-[32px]"
          >
            <span className="text-[#F0EFE9]" style={{ whiteSpace: "nowrap" }}>당신의 예식에 맞는</span>{" "}
            <br className="md:hidden" />
            <span className="text-[#5BBCB4] whitespace-nowrap">한 사람.</span>
          </span>
        </h1>

        <p
          className={`t6 mt-5 sm:mt-8 text-[#F0EFE9] max-w-lg transition-all duration-1000 delay-700 ${
            loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
          style={{ textShadow: "0 1px 12px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.6)" }}
        >
          하우스웨딩·호텔·웨딩홀·스몰웨딩,
          <br />
          목소리와 진행 영상 확인부터 예식 당일까지
          <br />
          이너스뮤직의 체계로 빈틈없이 완성합니다.
        </p>

        {/* 증거띠 — 4칸, 각 칸은 해당 구간으로 이동 */}
        <div
          className={`mt-7 sm:mt-9 w-full max-w-[360px] sm:max-w-3xl transition-all duration-1000 delay-[800ms] ${
            loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div
            className="grid grid-cols-4"
            style={{ borderTop: "1px solid rgba(240,239,233,0.10)", borderBottom: "1px solid rgba(240,239,233,0.10)" }}
          >
            {PROOFS.map((p, i) => (
              <a
                key={p.label}
                href={p.href}
                className="group flex flex-col items-center justify-start py-3 sm:py-4 px-0.5 hover:bg-white/5 transition-colors"
                style={i > 0 ? { borderLeft: "1px solid rgba(240,239,233,0.10)" } : undefined}
              >
                <span className="flex items-baseline whitespace-nowrap" style={{ fontFamily: "var(--font-display-en)", color: "#5BBCB4", lineHeight: 1 }}>
                  <span className="t2 en">{p.value}</span>
                  <span className="t6 ml-0.5">{p.unit}</span>
                </span>
                <span className="t7 mt-1.5 text-[#F0EFE9] whitespace-nowrap">{p.label}</span>
                <span className="t7 mt-0.5 text-[rgba(240,239,233,0.80)] break-keep text-center whitespace-pre-line sm:whitespace-normal">{p.sub}</span>
              </a>
            ))}
          </div>
          <p className="t7 mt-2 text-[rgba(240,239,233,0.80)]">
            후기 {PROOF_AS_OF} 기준 6개 채널 합산
          </p>
          <p className="stat-basis mt-0.5">2015년부터 이너스뮤직이 진행한 예식 기준</p>
        </div>

        <div
          className={`mt-6 sm:mt-8 w-full max-w-[360px] sm:max-w-none flex flex-col sm:flex-row sm:items-stretch sm:justify-center gap-2.5 sm:gap-4 transition-all duration-1000 delay-900 ${
            loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* 주 CTA — 단독 강조 */}
          <button
            onClick={() => {
              const el = document.getElementById('mc');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="b1 group w-full sm:w-auto flex items-center justify-center gap-2 px-8 sm:px-10 py-3.5 sm:py-5 bg-[#5BBCB4]  hover:bg-[#4da393] transition-all duration-300 rounded-sm text-[#0D0E12]"
            style={{ boxShadow: "none" }}
          >
            사회자 선택하기
            <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
          </button>
          <div className="grid grid-cols-2 sm:flex gap-2.5 sm:gap-4">
            <Link
              href="/schedule"
              className="b1 flex items-center justify-center gap-1.5 text-center px-3 sm:px-8 py-3 sm:py-0 border border-[rgba(240,239,233,0.10)] text-[#F0EFE9] hover:bg-white/10 transition-all duration-300 rounded-sm"
            >
              <CalendarCheck size={16} className="shrink-0" />
              날짜로 확인
            </Link>
            <a
              href="https://pf.kakao.com/_wxovaM/chat"
              target="_blank"
              rel="noopener noreferrer"
              className="b1 flex items-center justify-center gap-1.5 text-center px-3 sm:px-8 py-3 sm:py-0 border border-[rgba(240,239,233,0.10)] text-[#F0EFE9] hover:bg-white/10 transition-all duration-300 rounded-sm"
            >
              <MessageCircle size={16} className="shrink-0" />
              카카오톡 상담
            </a>
          </div>
        </div>
      </div>

      {/* 진행 웨딩홀 실적 — Performed Venues 흡수 */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-10 overflow-hidden transition-all duration-1000 delay-1000 ${
          loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
        style={{
          background: "linear-gradient(to top, rgba(8,8,8,0.92), rgba(8,8,8,0.55))",
          borderTop: "1px solid rgba(240,239,233,0.10)",
          backdropFilter: "none",
        }}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-3 pb-2 px-4 break-keep">
          <span className="lbl uppercase" style={{ color: "#C9A96E" }}>
            Performed Venues
          </span>
          <span className="hidden sm:inline w-8 h-px" style={{ background: "rgba(240,239,233,0.06)" }} />
          <span className="flex items-baseline gap-1">
            <span className="t3 en" style={{ color: "#C9A96E" }}>223</span>
            <span className="t4" style={{ color: "#5BBCB4" }}>+</span>
            <span className="t7 ml-1 whitespace-nowrap" style={{ color: "rgba(255,255,255, 0.8)" }}>
              진행 웨딩홀 · 호텔
            </span>
          </span>
        </div>

        {/* 웨딩홀 이름 마퀴 */}
        <div className="relative pb-2.5">
          <div className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none" style={{ background: "linear-gradient(to right, rgba(8,8,8,0.95), transparent)" }} />
          <div className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none" style={{ background: "linear-gradient(to left, rgba(8,8,8,0.95), transparent)" }} />
          <style>{`
            @keyframes hero-venue-marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
            .hero-venue-track { display: flex; width: max-content; animation: hero-venue-marquee 420s linear infinite; }
            .hero-venue-track:hover { animation-play-state: paused; }
            @media (prefers-reduced-motion: reduce) { .hero-venue-track { animation: none; } }
          `}</style>
          <div className="hero-venue-track">
            {[...VENUE_NAMES, ...VENUE_NAMES].map((v, i) => (
              <span key={i} className="t7 flex items-center gap-3 px-4 whitespace-nowrap" style={{ color: "rgba(255,255,255, 0.8)" }}>
                {v}
                <span style={{ color: i % 2 === 0 ? "#C9A96E" : "#5BBCB4", opacity: 0.4 }}>✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
