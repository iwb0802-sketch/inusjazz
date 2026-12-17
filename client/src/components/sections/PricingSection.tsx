/**
 * PricingSection - 사회자 가격표
 * Design: Light background, two-column pricing cards + service icons grid
 * 지정 배정 vs 랜덤 배정 (포함 서비스 항목은 EventSection으로 통합)
 */
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import {
  Diamond,
  Check,
  Shuffle,
  UserCheck,
  MapPin,
  Crown,
} from "lucide-react";
import { PRICE_TIERS, TRAVEL_AREAS, won } from "@/data/pricing";
import { PROMISES } from "@/data/assurance";

const RANDOM_TIER = PRICE_TIERS.find((t) => !t.designated)!;


export default function PricingSection() {
  const anim1 = useScrollAnimation();
  const anim2 = useScrollAnimation();
  const anim3 = useScrollAnimation();
  const anim4 = useScrollAnimation();

  return (
    <section id="pricing" className="relative bg-[#f8f6f3] pt-20 sm:pt-24 pb-10 sm:pb-12">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16" style={{ background: "linear-gradient(180deg, #1a1a1a 0%, #f8f6f3 100%)" }} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div ref={anim1.ref} className={`text-center mb-10 sm:mb-12 fade-up ${anim1.isVisible ? "visible" : ""}`}>
          <span
            className="text-[#a8814f] text-[11px] sm:text-[13px] font-semibold tracking-[0.22em] uppercase"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            WEDDING MC PRICING
          </span>
          <h2
            className="mt-4 text-[#1a1a1a] text-2xl sm:text-3xl md:text-4xl"
            style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 700 }}
          >
            사회자 <span className="text-[#a8814f]">가격 안내</span>
          </h2>
          <p
            className="mt-3 text-[#6b6358] text-[13px] sm:text-[15px] break-keep"
            style={{ fontFamily: "'Noto Sans KR', sans-serif" }}
          >
            구성과 금액을 투명하게 안내드립니다.
          </p>
        </div>

        {/* Pricing Cards */}
        <div ref={anim2.ref} className={`fade-up ${anim2.isVisible ? "visible" : ""}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">

            {/* 지정 배정 */}
            <div className="relative bg-white border-2 border-[#d4b896]/40 rounded-sm overflow-hidden">
              {/* Badge */}
              <div className="bg-[#1a1a1a] py-4 px-6 flex items-center justify-center gap-3">
                <UserCheck size={20} className="text-[#d4b896]" />
                <span
                  className="text-white text-lg sm:text-xl tracking-wider"
                  style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 700 }}
                >
                  사회자 지정 배정
                </span>
              </div>

              <div className="p-6 sm:p-8">
                {/* Price Range */}
                <div className="text-center mb-6">
                  <p className="text-[#1a1a1a] text-2xl sm:text-3xl font-bold tracking-tight break-keep">
                    <span className="whitespace-nowrap">160,000<span className="text-base font-normal text-[#666]">원</span></span>
                    <span className="text-[#ccc] font-normal mx-1.5">~</span>
                    <span className="whitespace-nowrap">250,000<span className="text-base font-normal text-[#666]">원</span></span>
                  </p>
                </div>

                {/* Tier List */}
                <div className="flex items-center justify-between px-1 mb-1.5">
                  <span className="text-[#999] text-[11.5px] font-semibold tracking-wide">등급</span>
                  <span className="text-[#999] text-[11.5px] font-semibold tracking-wide">금액</span>
                </div>
                <div className="space-y-3 mb-8">
                  {PRICE_TIERS.filter((t) => t.designated).map((t) => (
                    <div key={t.id} className="flex items-center justify-between py-3 border-b border-[#f0ece7]">
                      <div className="flex items-center gap-2">
                        {t.id === "signature" ? (
                          <Crown size={14} className="text-[#c9a961]" />
                        ) : (
                          <Diamond size={14} className="text-[#d4b896]" />
                        )}
                        <span className="text-[#333] text-base font-semibold">{t.name}</span>
                      </div>
                      <span className="flex items-baseline gap-1.5">
                        <span className="text-[#1a1a1a] text-base font-bold">{won(t.list)}</span>
                      </span>
                    </div>
                  ))}
                </div>

                {/* Features */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Check size={16} className="text-[#a8814f] flex-shrink-0 mt-0.5" />
                    <span className="text-[#555] text-sm">원하는 사회자 직접 선택</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check size={16} className="text-[#a8814f] flex-shrink-0 mt-0.5" />
                    <span className="text-[#555] text-sm">진행 스타일 & 영상 사전 확인</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check size={16} className="text-[#a8814f] flex-shrink-0 mt-0.5" />
                    <span className="text-[#555] text-sm">예식에 최적화된 맞춤형 설계</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 랜덤 배정 */}
            <div className="relative bg-white border border-[#e8e4df] rounded-sm overflow-hidden">
              {/* Badge */}
              <div className="bg-[#efe8dd] py-4 px-6 flex items-center justify-center gap-3">
                <Shuffle size={20} className="text-[#a8814f]" />
                <span
                  className="text-[#1a1a1a] text-lg sm:text-xl tracking-wider"
                  style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 700 }}
                >
                  사회자 랜덤 배정
                </span>
              </div>

              <div className="p-6 sm:p-8">
                {/* Price */}
                <div className="text-center mb-6">
                  <p className="text-[#1a1a1a] text-3xl sm:text-4xl font-bold tracking-tight whitespace-nowrap">
                    {RANDOM_TIER.list.toLocaleString("ko-KR")}<span className="text-base font-normal text-[#666]">원</span>
                  </p>
                </div>

                {/* Features */}
                <div className="space-y-4 mb-8">
                  <div className="flex items-start gap-3 py-3 border-b border-[#f0ece7]">
                    <Check size={16} className="text-[#a8814f] flex-shrink-0 mt-0.5" />
                    <span className="text-[#555] text-sm">3가지 등급의 사회자 중 1인 자동 배정</span>
                  </div>
                  <div className="flex items-start gap-3 py-3 border-b border-[#f0ece7]">
                    <Check size={16} className="text-[#a8814f] flex-shrink-0 mt-0.5" />
                    <span className="text-[#555] text-sm">예식 전주 금요일 배정</span>
                  </div>
                  <div className="flex items-start gap-3 py-3 border-b border-[#f0ece7]">
                    <Check size={16} className="text-[#a8814f] flex-shrink-0 mt-0.5" />
                    <span className="text-[#555] text-sm">안정적인 진행</span>
                  </div>
                  <div className="flex items-start gap-3 py-3 border-b border-[#f0ece7]">
                    <Check size={16} className="text-[#d4b896] flex-shrink-0 mt-0.5" />
                    <span className="text-[#888] text-xs italic">사전 질문지·정보체크지 및 맞춤형 대본제작은 지정 사회자 선택시 제공</span>
                  </div>
                </div>


              </div>
            </div>
          </div>

          <p className="mt-6 sm:mt-7 text-center text-[#888] text-[12px] sm:text-[13px] break-keep leading-relaxed">
            후기 작성·지인 코드 등 추가 혜택은 아래 '우리 예식 예상 금액 계산'에서 확인하실 수 있습니다.
          </p>

          {/* 가격 근거 — '이 가격에 담긴 약속' (계약금 환불 · 대체 사회자 · 2배 환불 · 예비 사회자/대표 대기) */}
          <div
            id="promise"
            ref={anim4.ref}
            className={`mt-10 sm:mt-14 scroll-mt-20 rounded-sm px-6 sm:px-10 lg:px-14 py-10 sm:py-16 fade-up ${anim4.isVisible ? "visible" : ""}`}
            style={{
              background: "linear-gradient(160deg,#181512,#0f0f0f)",
              border: "1px solid rgba(212,184,150,0.45)",
              boxShadow: "0 14px 40px rgba(0,0,0,0.14)",
            }}
          >
            <div className="text-center">
              <span
                className="block text-[#d4b896] text-[10.5px] sm:text-[11.5px] tracking-[0.3em]"
                style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 600 }}
              >
                INUS ASSURANCE
              </span>
              <p
                className="mt-3 text-white text-[21px] sm:text-[26px] break-keep"
                style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 700 }}
              >
                이 가격에 담긴 <span className="text-[#d4b896]">약속</span>
              </p>
              <p className="mt-3 text-white/55 text-[12.5px] sm:text-[13.5px] leading-relaxed break-keep">
                계약부터 예식 당일까지, 이너스뮤직이 책임으로 약속드립니다
              </p>
              <div className="mx-auto mt-5 h-px w-10 bg-[#d4b896]/70" />
            </div>

            <div className="mt-9 sm:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 md:gap-y-12 lg:gap-y-0">
              {PROMISES.map((p, i) => (
                <div
                  key={p.t}
                  className={`flex items-start gap-5 md:block md:text-center py-6 md:py-0 md:px-8 lg:px-6 border-t border-[#d4b896]/20 first:border-t-0 first:pt-0 last:pb-0 md:border-t-0 ${i % 2 === 1 ? "md:border-l md:border-[#d4b896]/20" : ""} lg:border-l lg:border-[#d4b896]/20 lg:first:border-l-0`}
                >
                  <div className="w-[92px] md:w-auto flex-shrink-0">
                    <p
                      className={`text-[#e6cfa6] leading-none whitespace-nowrap ${/[가-힣]/.test(p.fig) ? "text-[32px] md:text-[48px] md:pt-[10px]" : "text-[42px] md:text-[64px]"}`}
                      style={{ fontFamily: /[가-힣]/.test(p.fig) ? "'Noto Serif KR', serif" : "'Cormorant Garamond', serif", fontWeight: 600 }}
                    >
                      {p.fig}
                      {p.unit && (
                        <span
                          className="ml-0.5 text-[0.42em] align-baseline"
                          style={{ fontFamily: p.unit === "%" ? "'Cormorant Garamond', serif" : "'Noto Serif KR', serif" }}
                        >
                          {p.unit}
                        </span>
                      )}
                    </p>
                    <p className="mt-2.5 text-white/45 text-[11px] tracking-[0.12em] break-keep">{p.cap}</p>
                  </div>
                  <div className="min-w-0 flex-1 md:mt-7">
                    <p className="text-white text-[15px] sm:text-[16px] font-bold break-keep leading-snug">{p.t}</p>
                    <p className="mt-2 text-white/60 text-[12.5px] sm:text-[13px] leading-[1.8] break-keep">{p.d}</p>
                    {p.note && <p className="mt-2.5 text-[#d4b896]/85 text-[11.5px] sm:text-[12px] break-keep">{p.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-center text-[#999] text-xs mt-8">
            ※ 모든 가격은 부가세 포함 금액입니다. 자세한 내용은 카카오톡 상담을 통해 확인해주세요.
          </p>
        </div>

        {/* 안내 문구 (Included Service 항목은 이벤트 섹션 '사회자 예약 시 혜택'으로 통합) */}
        <div ref={anim3.ref} className={`mt-12 sm:mt-16 fade-up ${anim3.isVisible ? "visible" : ""}`}>
          {/* Notes */}
          <div className="space-y-3 max-w-3xl mx-auto">
            <p className="text-center text-[#777] text-xs sm:text-sm break-keep">
              ※ 랜덤 배정 / 지정 배정 모두 명시된 사항을 제외한 모든 혜택은 동일하게 제공됩니다.
            </p>
          </div>

          {/* 출장비 안내 */}
          <div className="mt-10 sm:mt-12 mx-auto max-w-md">
            <div className="flex items-center justify-center gap-2 text-[#1a1a1a] text-sm sm:text-[15px] font-bold">
              <MapPin size={15} className="text-[#a8814f] flex-shrink-0" />
              출장비 안내
            </div>
            <p className="mt-1.5 text-center text-[#999] text-[11.5px] sm:text-xs">사회자 1인 기준 · 부가세 포함</p>
            <ul className="mt-4 rounded-lg bg-white border border-[#ece7e0] divide-y divide-[#f0ece7]">
              {TRAVEL_AREAS.filter((a) => a.fee !== null).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3 text-[13px] sm:text-sm">
                  <span className="text-[#555] break-keep">{a.label}</span>
                  <span className="text-[#1a1a1a] font-semibold whitespace-nowrap">
                    {a.fee === 0 ? "추가 비용 없음" : won(a.fee as number)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-center text-[#888] text-[11.5px] sm:text-xs break-keep leading-relaxed">
              서울·경기·인천 외 지역은 진행하지 않습니다.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
