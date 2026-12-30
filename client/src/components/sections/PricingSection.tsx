/**
 * PricingSection - 사회자 가격표
 * Design: Light background, two-column pricing cards + service icons grid
 * 지정 배정 vs 랜덤 배정 (포함 서비스 항목은 EventSection으로 통합)
 */
import { VatNotice } from "@/components/brand/VatNotice";
import { VAT_ALL_PRICE_LINE } from "@/data/vat";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import {
  Diamond,
  Check,
  Shuffle,
  UserCheck,
  MapPin,
  Crown,
} from "lucide-react";
import { TRAVEL_AREAS, usePriceTiers, won } from "@/data/pricing";
import { PriceNotice, PriceDelta, PriceRangeDelta } from "@/components/brand/PriceUpdate";
import { MC_UPDATE } from "@/data/priceUpdate";
import { PROMISES } from "@/data/assurance";
import { NB } from "@/components/NB";

const PU = { accent: "#8A6F3E", text: "#1C1B19", sub: "#5E5D59" } as const;


export default function PricingSection() {
  const PRICE_TIERS = usePriceTiers();
  const RANDOM_TIER = PRICE_TIERS.find((t) => !t.designated)!;
  const designated = PRICE_TIERS.filter((t) => t.designated);
  const minList = Math.min(...designated.map((t) => t.list));
  const maxList = Math.max(...designated.map((t) => t.list));
  const anim1 = useScrollAnimation();
  const anim2 = useScrollAnimation();
  const anim3 = useScrollAnimation();
  const anim4 = useScrollAnimation();

  return (
    <section id="pricing" className="relative bg-[#F7F5F0] pt-20 sm:pt-24 pb-10 sm:pb-12">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16" style={{ background: "transparent" }} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div ref={anim1.ref} className={`text-center mb-10 sm:mb-12 fade-up ${anim1.isVisible ? "visible" : ""}`}>
          <span
            className="lbl text-[#8A6F3E] uppercase"
          >
            WEDDING MC PRICING
          </span>
          <h2
            className="t2 mt-4 text-[#1C1B19]"
          >
            사회자 <span className="text-[#8A6F3E]">가격 안내</span>
          </h2>
          <p
            className="t6 mt-3 text-[#5E5D59] break-keep"
          >
            구성과 금액을 투명하게 안내드립니다.
          </p>
        </div>

        {/* 2027 가격 조정 사전 안내 (2027-01-01 00:00 KST 이후 자동 종료) */}
        <div className="mb-10 sm:mb-12">
          <PriceNotice accent="#C9A96E" noteColor="rgba(26,26,26,0.62)" />
        </div>

        {/* Pricing Cards */}
        <div ref={anim2.ref} className={`fade-up ${anim2.isVisible ? "visible" : ""}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">

            {/* 지정 배정 */}
            <div className="relative bg-white border-2 border-[#DED9CE] rounded-sm overflow-hidden">
              {/* Badge */}
              <div className="bg-[#16171C] py-4 px-6 flex items-center justify-center gap-3">
                <UserCheck size={20} className="text-[#5BBCB4]" />
                <span
                  className="t3 text-[#F0EFE9]"
                >
                  사회자 지정 배정
                </span>
              </div>

              <div className="p-6 sm:p-8">
                {/* Price Range */}
                <div className="text-center mb-6">
                  <p className="n2 text-[#1C1B19] break-keep">
                    <span className="whitespace-nowrap">{won(minList).replace("원", "")}<span className="text-[#5E5D59]"><span className="won">원</span></span></span>
                    <span className="text-[#8A8B93] mx-1.5">~</span>
                    <span className="whitespace-nowrap">{won(maxList).replace("원", "")}<span className="text-[#5E5D59]"><span className="won">원</span></span></span>
                  </p>
                  <PriceRangeDelta {...PU} min={MC_UPDATE.standard.next} max={MC_UPDATE.signature.next} className="mt-2" />
                </div>

                {/* Tier List */}
                <div className="flex items-center justify-between px-1 mb-1.5">
                  <span className="t8 text-[#5E5D59]">등급</span>
                  <span className="t8 text-[#5E5D59]">금액</span>
                </div>
                <div className="space-y-3 mb-8">
                  {PRICE_TIERS.filter((t) => t.designated).map((t) => (
                    <div key={t.id} className="flex items-center justify-between py-3 border-b border-[#DED9CE]">
                      <div className="flex items-center gap-2">
                        {t.id === "signature" ? (
                          <Crown size={14} className="text-[#8A6F3E]" />
                        ) : (
                          <Diamond size={14} className="text-[#8A6F3E]" />
                        )}
                        <span className="t4 text-[#333]">{t.name}</span>
                      </div>
                      <span className="flex flex-col items-end gap-1">
                        <span className="n3 text-[#1C1B19]">{won(t.list)}</span>
                        <PriceDelta {...PU} variant="right" now={MC_UPDATE[t.id].now} next={MC_UPDATE[t.id].next} />
                      </span>
                    </div>
                  ))}
                </div>

                {/* Features */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Check size={16} className="text-[#8A6F3E] flex-shrink-0 mt-0.5" />
                    <span className="t7 text-[#5E5D59]">원하는 사회자 직접 선택</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check size={16} className="text-[#8A6F3E] flex-shrink-0 mt-0.5" />
                    <span className="t7 text-[#5E5D59]">진행 스타일 & 영상 사전 확인</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check size={16} className="text-[#8A6F3E] flex-shrink-0 mt-0.5" />
                    <span className="t7 text-[#5E5D59]">예식에 최적화된 맞춤형 설계</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 랜덤 배정 */}
            <div className="relative bg-white border border-[#DED9CE] rounded-sm overflow-hidden">
              {/* Badge */}
              <div className="bg-[#F7F5F0] py-4 px-6 flex items-center justify-center gap-3">
                <Shuffle size={20} className="text-[#8A6F3E]" />
                <span
                  className="t3 text-[#1C1B19]"
                >
                  사회자 랜덤 배정
                </span>
              </div>

              <div className="p-6 sm:p-8">
                {/* Price */}
                <div className="text-center mb-6">
                  <p className="n2 text-[#1C1B19] whitespace-nowrap">
                    {RANDOM_TIER.list.toLocaleString("ko-KR")}<span className="text-[#5E5D59]"><span className="won">원</span></span>
                  </p>
                  <PriceDelta {...PU} variant="line" className="mt-2" now={MC_UPDATE.random.now} next={MC_UPDATE.random.next} />
                </div>

                {/* Features */}
                <div className="space-y-4 mb-8">
                  <div className="flex items-start gap-3 py-3 border-b border-[#DED9CE]">
                    <Check size={16} className="text-[#8A6F3E] flex-shrink-0 mt-0.5" />
                    <span className="t7 text-[#5E5D59]">3가지 등급의 사회자 중 1인 자동 배정</span>
                  </div>
                  <div className="flex items-start gap-3 py-3 border-b border-[#DED9CE]">
                    <Check size={16} className="text-[#8A6F3E] flex-shrink-0 mt-0.5" />
                    <span className="t7 text-[#5E5D59]">예식 전주 금요일 배정</span>
                  </div>
                  <div className="flex items-start gap-3 py-3 border-b border-[#DED9CE]">
                    <Check size={16} className="text-[#8A6F3E] flex-shrink-0 mt-0.5" />
                    <span className="t7 text-[#5E5D59]">안정적인 진행</span>
                  </div>
                  <div className="flex items-start gap-3 py-3 border-b border-[#DED9CE]">
                    <Check size={16} className="text-[#8A6F3E] flex-shrink-0 mt-0.5" />
                    <span className="t7 text-[#5E5D59] italic">사전 질문지·정보체크지 및 맞춤형 대본제작은 지정 사회자 선택시 제공</span>
                  </div>
                </div>


              </div>
            </div>
          </div>

          <p className="t7 mt-6 sm:mt-7 text-center text-[#5E5D59] break-keep">
            후기 작성·지인 코드 등 추가 혜택은 아래 '우리 예식 예상 금액 계산'에서 확인하실 수 있습니다.
          </p>

          {/* 가격 근거 — '이 가격에 담긴 약속' (계약금 환불 · 대체 사회자 · 2배 환불 · 예비 사회자/대표 대기) */}
          <div
            id="promise"
            ref={anim4.ref}
            className={`mt-10 sm:mt-14 scroll-mt-20 rounded-sm px-6 sm:px-10 lg:px-14 py-10 sm:py-16 fade-up ${anim4.isVisible ? "visible" : ""}`}
            style={{
              background: "#16171C",
              border: "1px solid rgb(222,217,206)",
              boxShadow: "none",
            }}
          >
            <div className="text-center">
              <span
                className="t8 block text-[#C9A96E]"
              >
                INUS ASSURANCE
              </span>
              <p
                className="t3 mt-3 text-white break-keep"
              >
                이 가격에 담긴 <span className="text-[#5BBCB4]">약속</span>
              </p>
              <p className="t7 mt-3 text-white/80 break-keep">
                계약부터 예식 당일까지, 이너스뮤직이 책임으로 약속드립니다
              </p>
              <div className="mx-auto mt-5 h-px w-10 bg-[rgba(240,239,233,0.10)]" />
            </div>

            <div className="mt-9 sm:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 md:gap-y-12 lg:gap-y-0">
              {PROMISES.map((p, i) => (
                <div
                  key={p.t}
                  className={`flex items-start gap-5 md:block md:text-center py-6 md:py-0 md:px-8 lg:px-6 border-t border-[#DED9CE] first:border-t-0 first:pt-0 last:pb-0 md:border-t-0 ${i % 2 === 1 ? "md:border-l md:border-[#DED9CE]" : ""} lg:border-l lg:border-[#DED9CE] lg:first:border-l-0`}
                >
                  <div className="w-[92px] md:w-auto flex-shrink-0">
                    <p
                      className={`n1 text-[#e6cfa6] whitespace-nowrap ${/[가-힣]/.test(p.fig) ? "md:pt-[10px]" : ""}`}
                    >
                      {p.fig}
                      {p.unit && (
                        <span
                          className="t7 ml-0.5 align-baseline"
                        >
                          {p.unit}
                        </span>
                      )}
                    </p>
                    <p className="t7 mt-2.5 text-white/80 break-keep">{p.cap}</p>
                  </div>
                  <div className="min-w-0 flex-1 md:mt-7">
                    <p className="t4 text-white break-keep">{p.t}</p>
                    <p className="t7 mt-2 text-white/80 break-keep"><NB>{p.d}</NB></p>
                    {p.note && <p className="t7 mt-2.5 text-[#C9A96E]/85 break-keep">{p.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="t7 text-center text-[#5E5D59] mt-8 break-keep">
            {VAT_ALL_PRICE_LINE} 자세한 내용은 카카오톡 상담을 통해 확인해주세요.
          </p>
          <VatNotice className="mt-3" />
        </div>

        {/* 안내 문구 (Included Service 항목은 이벤트 섹션 '사회자 예약 시 혜택'으로 통합) */}
        <div ref={anim3.ref} className={`mt-12 sm:mt-16 fade-up ${anim3.isVisible ? "visible" : ""}`}>
          {/* Notes */}
          <div className="space-y-3 max-w-3xl mx-auto">
            <p className="t7 text-center text-[#5E5D59] break-keep">
              ※ 랜덤 배정 / 지정 배정 모두 명시된 사항을 제외한 모든 혜택은 동일하게 제공됩니다.
            </p>
          </div>

          {/* 출장비 안내 */}
          <div className="mt-10 sm:mt-12 mx-auto max-w-md">
            <div className="t4 flex items-center justify-center gap-2 text-[#1C1B19]">
              <MapPin size={15} className="text-[#8A6F3E] flex-shrink-0" />
              출장비 안내
            </div>
            <p className="t7 mt-1.5 text-center text-[#5E5D59]">사회자 1인 기준 · 부가세 별도</p>
            <ul className="mt-4 rounded-lg bg-white border border-[#DED9CE] divide-y divide-[#DED9CE]">
              {TRAVEL_AREAS.filter((a) => a.fee !== null).map((a) => (
                <li key={a.id} className="n3 flex items-center justify-between gap-4 px-4 sm:px-5 py-3">
                  <span className="text-[#5E5D59] break-keep">{a.label}</span>
                  <span className="text-[#1C1B19] font-semibold whitespace-nowrap">
                    {a.fee === 0 ? "추가 비용 없음" : won(a.fee as number)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="t7 mt-3 text-center text-[#5E5D59] break-keep">
              서울·경기·인천 외 지역은 진행하지 않습니다.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
