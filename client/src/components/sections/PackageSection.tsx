import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Music, Mic, Theater, MicVocal, Smartphone, AudioWaveform, Clapperboard, Crown, Sparkles, Music4, Gem, ExternalLink, ArrowRight } from "lucide-react";
import { VatNotice } from "@/components/brand/VatNotice";
import { NB } from "@/components/NB";
import { PACKAGE, pick, won } from "@/data/priceTable";
import { PriceDelta } from "@/components/brand/PriceUpdate";
import { usePhase } from "@/lib/pricePhase";

type PackageKey = keyof typeof PACKAGE;

const KAKAO_LINK = "https://pf.kakao.com/_wxovaM/chat";
const PACKAGE_LINK = "https://www.inusmusic.com/package";

// 완성형 웨딩 패키지 (허브 /package 상품명 기준 · 등급 라벨 없음)
// 주의: "SIGNATURE"는 사회자 최상위 등급명(McSection)으로 별도 사용 중이므로 패키지 쪽엔 쓰지 않음
const PACKAGE_TIERS: { key: string; icon: any; name?: string; title?: string; rows: { n: string; p: PackageKey }[]; color: string; featured: boolean }[] = [
  {
    key: "GRAND",
    icon: Crown,
    name: "프리미엄 풀캐스트",
    rows: [{ n: "뮤지컬 4인(5곡) + 피아노 독주 + 주례 없는 사회", p: "musical-full" }],
    color: "#8A6F3E",
    featured: true,
  },
  {
    key: "PRESTIGE",
    icon: Sparkles,
    title: "뮤지컬 4인",
    rows: [{ n: "뮤지컬 4인 실속형(3곡) + 주례 없는 사회", p: "musical-4-basic" }],
    color: "#8A6F3E",
    featured: false,
  },
  {
    key: "CLASSIC",
    icon: Music4,
    title: "뮤지컬 2인 · 연주",
    rows: [
      { n: "뮤지컬 2인 실속형(3곡) + 주례 없는 사회", p: "musical-2-basic" },
      { n: "피아노 3중주 + 축가 + 주례 없는 사회", p: "classic-without" },
      { n: "재즈 3중주 + 축가 + 주례 없는 사회", p: "jazz-without" },
    ],
    color: "#8A6F3E",
    featured: false,
  },
  {
    key: "ESSENTIAL",
    icon: Gem,
    title: "축가",
    rows: [{ n: "축가 + 주례 없는 사회", p: "voice-without" }],
    color: "#5E5D59",
    featured: false,
  },
];


const EXTRAS: { icon: any; label: string; href: string; isNew?: boolean }[] = [
  { icon: Music, label: "클래식 연주", href: "https://inusclassic.kr/" },
  { icon: Mic, label: "재즈 연주", href: "https://inusjazz.kr/" },
  { icon: MicVocal, label: "축가", href: "https://inusmusic.kr/" },
  { icon: Theater, label: "뮤지컬 웨딩", href: "https://inusmw.kr/" },
  { icon: Smartphone, label: "모바일 청첩장", href: "https://inuscard.com" },
  { icon: AudioWaveform, label: "음원편집", href: "/audio", isNew: true },
  { icon: Clapperboard, label: "식전영상제작", href: "https://www.inusmusic.com/prewedding-video", isNew: true },
];

export default function PackageSection() {
  const phase = usePhase();
  const anim1 = useScrollAnimation();
  const anim2 = useScrollAnimation();
  const anim3 = useScrollAnimation();

  return (
    <section id="package" className="relative bg-[#F7F5F0] py-16 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div ref={anim1.ref} className={`text-center mb-10 sm:mb-12 fade-up ${anim1.isVisible ? "visible" : ""}`}>
          <span
            className="lbl text-[#8A6F3E] uppercase"
          >
            MORE SERVICES
          </span>
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
            <h2
              className="t2 text-[#1C1B19]"
            >
              함께 준비하면 좋은 서비스
            </h2>
          </div>
          <p className="t6 mt-4 text-[#5E5D59] max-w-xl mx-auto px-4 sm:px-0 break-keep">
            <span className="whitespace-nowrap">사회 · 축가 · 연주 · 뮤지컬웨딩을</span>
            <br />
            <span className="whitespace-nowrap">두 분의 예식에 어울리는</span>{" "}
            <br className="sm:hidden" />
            <span className="whitespace-nowrap">하나의 구성으로 완성합니다.</span>
          </p>
        </div>

        {/* 완성형 웨딩 패키지 */}
        <div ref={anim2.ref} className={`fade-up ${anim2.isVisible ? "visible" : ""} max-w-5xl mx-auto mb-12 sm:mb-16`}>
          <div className="text-center mb-6 sm:mb-8">
            <h3
              className="t3 text-[#1C1B19] break-keep"
            >
              완성형 <span className="text-[#8A6F3E]">웨딩 패키지</span>
            </h3>
            <p className="t6 mt-2.5 text-[#5E5D59] break-keep">
              등급 상관없이 원하는 사회자 또는 아티스트 지정 가능 · 같은 팀이 사전에 호흡을 맞춰 예식이 매끄럽습니다
            </p>
            <p className="t7 mt-1.5 text-[#8A6F3E] break-keep">
              ※ 시그니처 등급 사회자 지정 시 추가 비용이 발생합니다
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {PACKAGE_TIERS.map((tier) => (
              <div
                key={tier.key}
                className={`relative rounded-xl overflow-hidden ${tier.featured ? "md:col-span-3" : ""}`}
                style={
                  tier.featured
                    ? { background: "#16171C", border: "1px solid rgba(201,169,110,0.40)", boxShadow: "none" }
                    : { background: "#fff", border: "1px solid #DED9CE", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }
                }
              >
                <div className={`p-5 sm:p-7 ${tier.featured ? "sm:flex sm:items-center sm:gap-8" : ""}`}>
                  <div className={tier.featured ? "sm:flex-1 min-w-0" : ""}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: tier.featured ? "#F7F5F0" : `${tier.color}1f` }}
                      >
                        <tier.icon size={16} style={{ color: tier.featured ? "#2F6E68" : tier.color }} />
                      </div>
                      {!tier.featured && tier.title && (
                        <h4 className="pk-title break-keep">{tier.title}</h4>
                      )}
                    </div>
                    {tier.name && (
                      <h4 className="pk-name break-keep">
                        {tier.name}
                      </h4>
                    )}
                  </div>

                  <div className={`mt-3.5 rounded-lg overflow-hidden ${tier.featured ? "sm:mt-0 sm:flex-1" : ""}`} style={{ border: tier.featured ? "1px solid rgba(240,239,233,0.10)" : "1px solid rgba(240,239,233,0.10)" }}>
                    {tier.rows.map((r, i) => (
                      <div
                        key={r.n}
                        style={{
                          background: tier.featured
                            ? i % 2 === 0 ? "rgba(255,255,255,0.04)" : "transparent"
                            : i % 2 === 0 ? "#F7F5F0" : "#fff",
                          borderTop: i === 0 ? "none" : tier.featured ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(240,239,233,0.10)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4">
                        <span
                          className={`pk-desc ${tier.featured ? "pk-desc-dk" : "text-[#3a3a3a]"} break-keep`}
                        >
                          <NB>{r.n}</NB>
                        </span>
                        <span
                          className="t4 pk-price"
                          style={{ color: tier.featured ? "#C9A96E" : "#8A6F3E" }}
                        >
                          {won(pick(PACKAGE[r.p].sale, phase))}원
                        </span>
                        </div>
                        <div className="-mt-1.5 px-3 pb-2.5 sm:px-4">
                          <PriceDelta
                            variant="right"
                            unit="won"
                            now={PACKAGE[r.p].sale[0]}
                            next={PACKAGE[r.p].sale[1]}
                            accent={tier.featured ? "#C9A96E" : "#8A6F3E"}
                            text={tier.featured ? "#F0EFE9" : "#1C1B19"}
                            sub={tier.featured ? "rgba(240,239,233,0.80)" : "#5E5D59"}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <VatNotice className="mt-6" />

          <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={PACKAGE_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="b1 group flex items-center justify-center gap-1.5 w-full sm:w-auto rounded-lg px-5 py-3.5 text-[#5E5D59] transition-all duration-300 hover:-translate-y-[2px]"
              style={{ background: "#fff", border: "1px solid #ddd" }}
            >
              <span className="whitespace-nowrap">더 자세한 패키지 보기</span>
              <ExternalLink size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
            </a>
            <a
              href={KAKAO_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="b1 group flex items-center justify-center gap-1.5 w-full sm:w-auto rounded-lg px-5 py-3.5 transition-all duration-300 hover:-translate-y-[2px]"
              style={{
                background: "none",
                color: "#1C1B19",
                boxShadow: "none",
              }}
            >
              <span className="whitespace-nowrap">패키지 문의하기</span>
              <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>
        </div>

        {/* 추가 옵션 서비스 (구 ServiceSection 흡수) */}
        <div ref={anim3.ref} className={`fade-up ${anim3.isVisible ? "visible" : ""}`}>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
            {EXTRAS.map((item, i) => {
              const Icon = item.icon;
              return (
                <a
                  key={i}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative overflow-hidden bg-white rounded-sm p-5 text-center transition-all duration-400 hover:-translate-y-0.5"
                  style={
                    item.isNew
                      ? { border: "1px solid #DED9CE", boxShadow: "none" }
                      : { border: "1px solid #DED9CE", boxShadow: "none" }
                  }
                >
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-400"
                    style={{ background: "rgba(240,239,233,0.10)" }}
                  />
                  {item.isNew && (
                    <span
                      className="t8 absolute top-2 right-2 px-1.5 py-[3px] rounded-full"
                      style={{ background: "#5BBCB4", color: "#0D0E12", boxShadow: "none" }}
                    >
                      NEW
                    </span>
                  )}
                  <div
                    className="w-10 h-10 mx-auto mb-3 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                    style={{
                      background: item.isNew
                        ? "rgba(91,188,180,0.12)"
                        : "#F7F5F0",
                      border: item.isNew ? "1px solid rgba(91,188,180,0.3)" : "1px solid rgb(222,217,206)",
                    }}
                  >
                    <Icon size={18} style={{ color: item.isNew ? "#8A6F3E" : "#8A6F3E" }} />
                  </div>
                  <p className="t7 text-[#333] break-keep">{item.label}</p>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
