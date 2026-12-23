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
      { name: "최윤아", image: "/images/mc-yuna-v2.jpg" },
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
        className="relative w-full max-w-lg overflow-hidden  rounded-xl"
        style={{
          animation: "fadeInUpTier 0.3s cubic-bezier(0.23,1,0.32,1)",
          maxHeight: "88vh",
          background: "#16171C",
          border: tier.signature ? "1px solid rgba(240,239,233,0.10)" : "1px solid rgba(255,255,255,0.08)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-full text-[#F0EFE9] hover:scale-110 transition-all duration-200"
          style={{ background: "rgba(0,0,0,0.7)", border: "1.5px solid rgba(255,255,255,0.3)" }}
        >
          <X size={15} strokeWidth={2.5} />
        </button>

        <div className="overflow-y-auto" style={{ maxHeight: "88vh" }}>
          {/* 헤더 */}
          <div className="px-6 pt-7 pb-5 text-center" style={{ borderBottom: "1px solid rgba(240,239,233,0.10)" }}>
            <div
              className="w-11 h-11 mx-auto mb-3 rounded-full flex items-center justify-center"
              style={{
                background: tier.signature ? "rgba(240,239,233,0.06)" : "rgba(240,239,233,0.06)",
                border: tier.signature ? "1px solid rgba(240,239,233,0.10)" : "1px solid rgba(240,239,233,0.10)",
              }}
            >
              <Icon size={18} className={tier.signature ? "text-[#5BBCB4]" : "text-[#5BBCB4]"} />
            </div>
            <p
              className="lbl lbl-mb uppercase mb-1"
              style={{ color: tier.signature ? "#8A8B93" : "#8A8B93" }}
            >
              {tier.sub}
            </p>
            <h3 className="t3 text-[#F0EFE9]">
              {tier.name} 등급 사회자
            </h3>
            <p className="t7 text-[rgba(240,239,233,0.70)] mt-1.5">아래 {tier.members.length}명이 {tier.name} 등급으로 진행합니다</p>
            <p
              className="t8 mt-2 inline-block px-2.5 py-1 rounded-full"
              style={{
                color: tier.signature ? "#8A8B93" : "#8A8B93",
                background: tier.signature ? "rgba(240,239,233,0.06)" : "rgba(240,239,233,0.06)",
                border: tier.signature ? "1px solid rgba(240,239,233,0.10)" : "1px solid rgba(240,239,233,0.10)",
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
                  style={{ border: tier.signature ? "1.5px solid rgba(240,239,233,0.10)" : "1.5px solid rgba(240,239,233,0.10)" }}
                >
                  <img src={m.image} alt={`${m.name} 사회자`} className="w-full h-full object-cover object-top" loading="lazy" />
                </div>
                <span className="t7 text-[#F0EFE9] whitespace-nowrap">{m.name}</span>
              </div>
            ))}
          </div>

          {/* 영상 보기 (블로그 이동) */}
          <div className="px-5 pb-5">
            <a
              href={tier.link}
              target="_blank"
              rel="noopener noreferrer"
              className="b1 flex items-center justify-center gap-2 w-full py-3.5 rounded-lg transition-all duration-300 hover:opacity-90"
              style={{
                background: tier.signature ? "#C9A96E" : "#C9A96E", color: "#0D0E12",
              }}
            >
              <Play size={14} className="fill-[#0D0E12]" />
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
    <section id="video-guide" className="relative bg-[#0D0E12] py-14 sm:py-20 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px     bg-[rgba(240,239,233,0.10)]" />
        <div className="absolute bottom-0 left-0 right-0 h-px     bg-[rgba(240,239,233,0.10)]" />
      </div>

      <div
        ref={anim.ref}
        className={`relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 fade-up ${anim.isVisible ? "visible" : ""}`}
      >
        {/* Header */}
        <div className="text-center mb-7 sm:mb-9">
          <span
            className="lbl text-[#C9A96E] uppercase"
          >
            REAL WEDDING FILM
          </span>

          <h2
            className="t3 mt-2.5 text-[#F0EFE9] min-[375px]:text-[21px] break-keep"
          >
            <span className="whitespace-nowrap">
              연출 없는 <span className="text-[#5BBCB4]">실제 본식 영상</span>
            </span>{" "}
            <span className="whitespace-nowrap">등급별로 보기</span>
          </h2>
          <p className="t7 mt-2 text-[rgba(240,239,233,0.70)]">등급을 누르면 해당 사회자 명단부터 확인할 수 있어요</p>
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
                    ? "bg-black border border-[rgba(201,169,110,0.40)] hover:border-[#5BBCB4]"
                    : "bg-[#16171C] border border-[rgba(240,239,233,0.10)] hover:border-[#5BBCB4]/50"
                }`}
                              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-300 ${
                    tier.signature
                      ? "bg-[#0D0E12] border border-[rgba(240,239,233,0.10)] group-hover:border-[#5BBCB4]"
                      : "bg-[#0D0E12] border border-[rgba(240,239,233,0.10)] group-hover:border-[#5BBCB4]/60"
                  }`}
                >
                  <Icon size={16} className={tier.signature ? "text-[#5BBCB4]" : "text-[#5BBCB4]"} />
                </div>

                <div className="min-w-0 flex-1 sm:flex-none text-left sm:text-center">
                  <p
                    className={`lbl uppercase ${tier.signature ? "text-[#5BBCB4]/70" : "text-[#5BBCB4]/55"}`}
                  >
                    {tier.sub}
                  </p>
                  <h3
                    className="t3 en text-[#F0EFE9]"
                  >
                    {tier.name}
                  </h3>
                </div>

                <div className="t8 flex items-center gap-1.5 text-[#5BBCB4] flex-shrink-0 sm:mt-1">
                  <Play size={11} className="fill-[#5BBCB4]" />
                  <span className="whitespace-nowrap">명단·영상 보기</span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="t6 mt-6 text-center text-[#F0EFE9] break-keep">
          <span className="whitespace-nowrap">등급은 진행 실력이 아닌,</span>{" "}
          <span className="text-[#C9A96E] whitespace-nowrap">경력 연차를 기준</span>으로{" "}
          <span className="whitespace-nowrap">나눴습니다.</span>
          <br />
          <span className="whitespace-nowrap">오래 진행할수록, 더 다양한 예식을</span>{" "}
          <span className="whitespace-nowrap">겪어본 경험이 쌓이니까요.</span>
          <br />
          <span className="t7 mt-2 inline-block text-[rgba(240,239,233,0.70)]">
            <span className="whitespace-nowrap">단, 시그니처 등급은 경력과 함께</span>{" "}
            <span className="text-[#5BBCB4] whitespace-nowrap">대중적 인지도</span>까지{" "}
            <span className="whitespace-nowrap">갖춘 사회자만 해당됩니다.</span>
          </span>
        </p>

        {/* 더 많은 영상 - 인스타/유튜브 */}
        <div className="mt-10 pt-9 sm:pt-10 relative text-center">
          <div className="absolute top-0 left-0 right-0 h-px     bg-[rgba(240,239,233,0.10)]" />
          <p className="t7 text-[rgba(240,239,233,0.70)] break-keep">
            더 다양한 예식 영상은 <span className="text-[#C9A96E]">인스타그램·유튜브</span>에서 볼 수 있어요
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
                  className="group relative overflow-hidden flex items-center gap-3.5 rounded-lg px-4 py-3 sm:py-3.5 text-left border border-[rgba(240,239,233,0.10)]     transition-all duration-300 hover:border-[#5BBCB4]/70  motion-safe:hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[rgba(240,239,233,0.10)] bg-[#1a1713]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.07] to-transparent skew-x-[-18deg] transition-transform duration-[900ms] ease-out group-hover:translate-x-[320%] motion-reduce:hidden"
                  />
                  <div className="relative w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-[#0D0E12] border border-[rgba(240,239,233,0.10)] transition-colors duration-300 group-hover:border-[#5BBCB4] group-hover:bg-[#5BBCB4]/10">
                    <Icon size={16} className="text-[#5BBCB4] group-hover:text-[#5BBCB4] transition-colors duration-300" />
                  </div>
                  <div className="relative min-w-0 flex-1">
                    <p
                      className="lbl uppercase text-[#5BBCB4]/60"
                    >
                      {item.sub}
                    </p>
                    <p
                      className="t7 text-[#F0EFE9] whitespace-nowrap"
                    >
                      {item.label}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="relative flex-shrink-0 text-[#5BBCB4]/60 transition-all duration-300 group-hover:text-[#5BBCB4] motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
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
