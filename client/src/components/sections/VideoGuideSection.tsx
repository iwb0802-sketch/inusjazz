/**
 * VideoGuideSection - 실제 본식 사회 영상 안내 (컴팩트)
 * 등급 클릭 → 해당 등급 사회자 명단 모달 → 하단 "영상 보기"로 블로그 이동
 * Design: Premium dark + gold accent
 */
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Crown, Star, Mic, Play, X, Instagram, Youtube, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

const TIERS = [
  {
    name: "시그니처",
    sub: "SIGNATURE",
    icon: Crown,
    criteria: "결혼식 사회자 경력 8년+ 인지도",
    link: "https://blog.naver.com/PostList.naver?blogId=inusmusics&from=postList&categoryNo=146",
    signature: true,
    members: [
      { name: "김민수", image: "/images/mc-profile-1_33531819.jpg" },
      { name: "석재선", image: "/images/mc-profile-3_33ff7a32.jpg" },
      { name: "이우영", image: "/images/mc-lee-wooyoung-new_fa27e84d.webp" },
      { name: "최윤아", image: "/images/mc-yuna.jpg" },
    ],
  },
  {
    name: "프리미엄",
    sub: "PREMIUM",
    icon: Crown,
    criteria: "결혼식 사회자 경력 8년+",
    link: "https://blog.naver.com/PostList.naver?blogId=inusmusics&from=postList&categoryNo=59",
    members: [
      { name: "이도영", image: "/images/mc-profile-2-v2.jpg" },
      { name: "장윤태", image: "/images/mc-yuntae2.jpg" },
      { name: "고명준", image: "/images/mc-myeongjun.jpg" },
      { name: "민준호", image: "/images/mc-minjunho.jpg" },
    ],
  },
  {
    name: "베스트",
    sub: "BEST",
    icon: Star,
    criteria: "결혼식 사회자 경력 5년+",
    link: "https://blog.naver.com/PostList.naver?blogId=inusmusics&from=postList&categoryNo=69",
    members: [
      { name: "고승범", image: "/images/mc-profile-4_a9e52880.jpg" },
      { name: "김선혁", image: "/images/host_sunhyuk_1ed704ab.jpg" },
      { name: "길상우", image: "https://storage.googleapis.com/runable-templates/cli-uploads%2FeblzJGDjOG2vKrak7NizAO4MJKnCG921%2FPcvLRqLzT-JnfPrulzmCo%2Fmc-gilsangwoo.jpg" },
      { name: "이상운", image: "/images/mc-sangwoon.jpg" },
      { name: "손진욱", image: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/szGhyZuWuLcNjQKb.webp" },
      { name: "김태우", image: "/images/mc-kimtaewoo.jpg" },
    ],
  },
  {
    name: "스탠다드",
    sub: "STANDARD",
    icon: Mic,
    criteria: "결혼식 사회자 경력 3년 이상",
    link: "https://blog.naver.com/PostList.naver?blogId=inusmusics&from=postList&categoryNo=62",
    members: [
      { name: "심비성", image: "/images/mc-simbiseong.jpg" },
      { name: "이도건", image: "/images/mc-idogeon.jpg" },
      { name: "김범태", image: "/images/mc-kimbeomtae.jpg" },
      { name: "김한솔", image: "/images/mc-kimhansol.jpg" },
    ],
  },
];

type Tier = typeof TIERS[0];

// 등급별 명단 모달
function TierRosterModal({ tier, onClose }: { tier: Tier; onClose: () => void }) {
  const Icon = tier.icon;

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[250] flex items-center justify-center p-4 sm:p-6"
      style={{ background: "rgba(0,0,0,0.86)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden shadow-2xl rounded-xl"
        style={{
          animation: "fadeInUpTier 0.3s cubic-bezier(0.23,1,0.32,1)",
          maxHeight: "88vh",
          background: "linear-gradient(160deg, #161616 0%, #0b0b0b 100%)",
          border: tier.signature ? "1px solid rgba(201,169,97,0.4)" : "1px solid rgba(255,255,255,0.08)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-full text-white hover:scale-110 transition-all duration-200"
          style={{ background: "rgba(0,0,0,0.7)", border: "1.5px solid rgba(255,255,255,0.3)" }}
        >
          <X size={15} strokeWidth={2.5} />
        </button>

        <div className="overflow-y-auto" style={{ maxHeight: "88vh" }}>
          {/* 헤더 */}
          <div className="px-6 pt-7 pb-5 text-center" style={{ borderBottom: "1px solid rgba(214,177,107,0.15)" }}>
            <div
              className="w-11 h-11 mx-auto mb-3 rounded-full flex items-center justify-center"
              style={{
                background: tier.signature ? "rgba(201,169,97,0.12)" : "rgba(214,177,107,0.1)",
                border: tier.signature ? "1px solid rgba(201,169,97,0.5)" : "1px solid rgba(214,177,107,0.35)",
              }}
            >
              <Icon size={18} className={tier.signature ? "text-[#c9a961]" : "text-[#d4b896]"} />
            </div>
            <p
              className="text-[10px] tracking-[0.28em] uppercase mb-1"
              style={{ fontFamily: "'Cormorant Garamond', serif", color: tier.signature ? "rgba(201,169,97,0.75)" : "rgba(214,177,107,0.6)" }}
            >
              {tier.sub}
            </p>
            <h3 className="text-white text-xl font-bold" style={{ fontFamily: "'Noto Serif KR', serif" }}>
              {tier.name} 등급 사회자
            </h3>
            <p className="text-white/40 text-xs mt-1.5">아래 {tier.members.length}명이 {tier.name} 등급으로 진행합니다</p>
            <p
              className="text-[11px] mt-2 inline-block px-2.5 py-1 rounded-full"
              style={{
                color: tier.signature ? "rgba(201,169,97,0.85)" : "rgba(214,177,107,0.75)",
                background: tier.signature ? "rgba(201,169,97,0.08)" : "rgba(214,177,107,0.06)",
                border: tier.signature ? "1px solid rgba(201,169,97,0.25)" : "1px solid rgba(214,177,107,0.18)",
              }}
            >
              선정 기준 · {tier.criteria}
            </p>
          </div>

          {/* 명단 그리드 */}
          <div className="px-5 py-5 grid grid-cols-3 sm:grid-cols-4 gap-3">
            {tier.members.map((m) => (
              <div key={m.name} className="flex flex-col items-center gap-1.5">
                <div
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden flex-shrink-0"
                  style={{ border: tier.signature ? "1.5px solid rgba(201,169,97,0.45)" : "1.5px solid rgba(214,177,107,0.3)" }}
                >
                  <img src={m.image} alt={`${m.name} 사회자`} className="w-full h-full object-cover object-top" loading="lazy" />
                </div>
                <span className="text-white/85 text-[12px] sm:text-[13px] font-medium whitespace-nowrap">{m.name}</span>
              </div>
            ))}
          </div>

          {/* 영상 보기 (블로그 이동) */}
          <div className="px-5 pb-5">
            <a
              href={tier.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-lg text-sm font-semibold transition-all duration-300 hover:opacity-90"
              style={{
                background: tier.signature ? "#c9a961" : "#d4b896",
                color: "#0b0b0b",
                fontFamily: "'Noto Sans KR', sans-serif",
              }}
            >
              <Play size={14} className="fill-[#0b0b0b]" />
              <span>등급별 자세한 영상보기</span>
            </a>
          </div>
        </div>
      </div>

      <style>{`@keyframes fadeInUpTier { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}

const MORE_VIDEO_LINKS = [
  { sub: "INSTAGRAM", label: "인스타그램 영상", href: "https://www.instagram.com/inusmusic/", icon: Instagram },
  { sub: "YOUTUBE", label: "유튜브 영상", href: "https://www.youtube.com/playlist?list=PL1QdKg932DWIfvrxgoPMGyZLfU8IuCA5N", icon: Youtube },
];

export default function VideoGuideSection() {
  const anim = useScrollAnimation();
  const [activeTier, setActiveTier] = useState<Tier | null>(null);

  return (
    <section id="video-guide" className="relative bg-[#0a0a0a] py-14 sm:py-20 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#d4b896]/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#d4b896]/30 to-transparent" />
      </div>

      <div
        ref={anim.ref}
        className={`relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 fade-up ${anim.isVisible ? "visible" : ""}`}
      >
        {/* Header */}
        <div className="text-center mb-7 sm:mb-9">
          <span
            className="text-[#d4b896] text-[11px] sm:text-xs tracking-[0.28em] uppercase font-semibold"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            REAL WEDDING FILM
          </span>

          <h2
            className="mt-2.5 text-white text-[19px] min-[375px]:text-[21px] sm:text-[26px] leading-snug break-keep"
            style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 700 }}
          >
            <span className="whitespace-nowrap">
              연출 없는 <span className="text-[#5BB5A2]">실제 본식 영상</span>
            </span>{" "}
            <span className="whitespace-nowrap">등급별로 보기</span>
          </h2>
          <p className="mt-2 text-white/40 text-[11.5px] sm:text-xs">등급을 누르면 해당 사회자 명단부터 확인할 수 있어요</p>
        </div>

        {/* Tier Rows */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 sm:gap-4">
          {TIERS.map((tier) => {
            const Icon = tier.icon;
            return (
              <button
                key={tier.name}
                type="button"
                onClick={() => setActiveTier(tier)}
                className={`group flex items-center gap-3 sm:flex-col sm:gap-2 sm:text-center rounded-lg px-4 py-3.5 sm:py-5 transition-all duration-300 active:scale-[0.99] text-left ${
                  tier.signature
                    ? "bg-black border border-[#c9a961]/50 hover:border-[#c9a961]"
                    : "bg-[#141414] border border-[#d4b896]/20 hover:border-[#d4b896]/50"
                }`}
                style={tier.signature ? { boxShadow: "0 0 20px rgba(201,169,97,0.08)" } : undefined}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-300 ${
                    tier.signature
                      ? "bg-[#0a0a0a] border border-[#c9a961]/60 group-hover:border-[#c9a961]"
                      : "bg-[#0d0d0d] border border-[#d4b896]/30 group-hover:border-[#d4b896]/60"
                  }`}
                >
                  <Icon size={16} className={tier.signature ? "text-[#c9a961]" : "text-[#d4b896]"} />
                </div>

                <div className="min-w-0 flex-1 sm:flex-none text-left sm:text-center">
                  <p
                    className={`text-[9px] tracking-[0.24em] uppercase ${tier.signature ? "text-[#c9a961]/70" : "text-[#d4b896]/55"}`}
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  >
                    {tier.sub}
                  </p>
                  <h3
                    className="text-white text-[15px] sm:text-lg font-bold"
                    style={{ fontFamily: "'Noto Serif KR', serif" }}
                  >
                    {tier.name}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 text-[#5BB5A2] text-xs font-medium flex-shrink-0 sm:mt-1">
                  <Play size={11} className="fill-[#5BB5A2]" />
                  <span className="whitespace-nowrap">명단·영상 보기</span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-center text-white/70 text-[13px] sm:text-[15px] font-medium leading-relaxed break-keep">
          <span className="whitespace-nowrap">등급은 진행 실력이 아닌,</span>{" "}
          <span className="text-[#d4b896] whitespace-nowrap">경력 연차를 기준</span>으로{" "}
          <span className="whitespace-nowrap">나눴습니다.</span>
          <br />
          <span className="whitespace-nowrap">오래 진행할수록, 더 다양한 예식을</span>{" "}
          <span className="whitespace-nowrap">겪어본 경험이 쌓이니까요.</span>
          <br />
          <span className="mt-2 inline-block text-white/50 text-[11.5px] sm:text-[13px] font-normal">
            <span className="whitespace-nowrap">단, 시그니처 등급은 경력과 함께</span>{" "}
            <span className="text-[#5BB5A2] whitespace-nowrap">대중적 인지도</span>까지{" "}
            <span className="whitespace-nowrap">갖춘 사회자만 해당됩니다.</span>
          </span>
        </p>

        {/* 더 많은 영상 - 인스타/유튜브 */}
        <div className="mt-10 pt-9 sm:pt-10 relative text-center">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#d4b896]/30 to-transparent" />
          <p className="text-white/60 text-[13px] sm:text-sm break-keep">
            더 다양한 예식 영상은 <span className="text-[#d4b896]">인스타그램·유튜브</span>에서 볼 수 있어요
          </p>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4 max-w-md sm:max-w-xl mx-auto">
            {MORE_VIDEO_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.sub}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.label} - 새 창에서 열기`}
                  className="group relative overflow-hidden flex items-center gap-3.5 rounded-lg px-4 py-3 sm:py-3.5 text-left border border-[#d4b896]/35 bg-gradient-to-b from-[#1a1713] to-[#121212] shadow-[0_0_22px_rgba(201,169,97,0.07)] transition-all duration-300 hover:border-[#c9a961]/70 hover:shadow-[0_6px_26px_rgba(201,169,97,0.16)] motion-safe:hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c9a961]/80"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.07] to-transparent skew-x-[-18deg] transition-transform duration-[900ms] ease-out group-hover:translate-x-[320%] motion-reduce:hidden"
                  />
                  <div className="relative w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-[#0a0a0a] border border-[#c9a961]/50 transition-colors duration-300 group-hover:border-[#c9a961] group-hover:bg-[#c9a961]/10">
                    <Icon size={16} className="text-[#d4b896] group-hover:text-[#e6cfa4] transition-colors duration-300" />
                  </div>
                  <div className="relative min-w-0 flex-1">
                    <p
                      className="text-[9px] tracking-[0.24em] uppercase text-[#d4b896]/60"
                      style={{ fontFamily: "'Cormorant Garamond', serif" }}
                    >
                      {item.sub}
                    </p>
                    <p
                      className="text-white text-[15px] font-bold whitespace-nowrap"
                      style={{ fontFamily: "'Noto Serif KR', serif" }}
                    >
                      {item.label}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="relative flex-shrink-0 text-[#d4b896]/60 transition-all duration-300 group-hover:text-[#c9a961] motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                  />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {activeTier && (
        <TierRosterModal tier={activeTier} onClose={() => setActiveTier(null)} />
      )}
    </section>
  );
}
