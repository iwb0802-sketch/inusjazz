/**
 * QuoteCalculator - 내 조건 견적
 * 등급 선택 + 혜택 체크 → 최종 예상 금액을 계산 과정과 함께 보여주고 카톡으로 전달
 * 가격 데이터는 data/pricing.ts (가격표와 공용)
 */
import { useMemo, useState } from "react";
import { Check, Copy, MessageCircle, CalendarCheck } from "lucide-react";
import { VAT_CALC_NOTE, vatOf } from "@/data/vat";
import { BENEFIT_OPTIONS, TRAVEL_AREAS, amountFor, usePriceTiers, won, type BenefitOption, type TierId } from "@/data/pricing";

const KAKAO_LINK = "https://pf.kakao.com/_wxovaM/chat";

export default function QuoteCalculator() {
  const PRICE_TIERS = usePriceTiers();
  const [tierId, setTierId] = useState<TierId>("premium");
  const [checked, setChecked] = useState<Record<string, boolean>>({ review: true, sns: false, friend: false, vov: false });
  const [areaId, setAreaId] = useState("seoul");
  const [notice, setNotice] = useState("");

  const tier = PRICE_TIERS.find((t) => t.id === tierId)!;
  const isApplicable = (b: BenefitOption) => !b.excludeTiers?.includes(tierId);

  const applied = useMemo(
    () => BENEFIT_OPTIONS.filter((b) => checked[b.id] && !b.excludeTiers?.includes(tierId)),
    [checked, tierId],
  );
  const discount = applied.reduce((n, b) => n + amountFor(b, tier), 0);
  const area = TRAVEL_AREAS.find((a) => a.id === areaId)!;
  const travelFee = area.fee ?? 0;
  // 서비스 금액 = 정가 - 혜택 + 출장비 (출장비는 여기에 한 번만 포함, 부가세는 이 금액에 한 번만 계산)
  const total = tier.list - discount + travelFee;
  const vat = vatOf(total);
  const finalPay = total + vat;

  const summary = [
    "[이너스뮤직 사회자 견적 문의]",
    `등급: ${tier.name} (정가 ${won(tier.list)})`,
    ...applied.map((b) => `- ${b.label} -${won(amountFor(b, tier))}`),
    area.fee === null
      ? "예식 지역: 그 외 지역 (출장비 상담 후 안내)"
      : area.fee === 0
        ? `예식 지역: ${area.label}`
        : `예식 지역: ${area.label} (출장비 +${won(area.fee)})`,
    area.fee === null ? `서비스 금액: ${won(total)} (출장비 별도)` : `서비스 금액: ${won(total)}`,
    `부가세(10%): ${won(vat)}`,
    area.fee === null ? `최종 결제 금액: ${won(finalPay)} (출장비 별도)` : `최종 결제 금액: ${won(finalPay)}`,
    "※ 스마트스토어 결제 기준",
    "예식일 / 예식장: ",
  ].join("\n");

  const sendToKakao = async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(summary);
      copied = true;
    } catch {
      copied = false;
    }
    setNotice(
      copied
        ? "견적 내용이 복사되었습니다. 카톡 창에 붙여넣기 해주세요."
        : "카톡 창이 열립니다. 선택하신 등급과 혜택을 말씀해 주세요.",
    );
    window.open(KAKAO_LINK, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="mt-14 sm:mt-20">
      <div className="text-center mb-6 sm:mb-8">
        <span
          className="lbl text-[#8A6F3E] uppercase"
        >
          MY QUOTE
        </span>
        <h3
          className="t3 mt-3 text-[#1C1B19] break-keep"
        >
          우리 예식 <span className="text-[#8A6F3E]">예상 금액</span> 계산
        </h3>
        <p className="t7 mt-2 text-[#5E5D59] break-keep">
          등급과 혜택을 고르면 최종 금액을 바로 보여드립니다
        </p>
      </div>

      <div
        className="mx-auto max-w-2xl rounded-xl bg-white p-4 sm:p-7"
        style={{ border: "1px solid rgb(222,217,206)", boxShadow: "none" }}
      >
        {/* 1. 등급 */}
        <p className="t7 text-[#1C1B19] mb-2.5">
          <span className="text-[#8A6F3E] mr-1.5" style={{ fontFamily: "var(--font-display-en)" }}>1</span>
          사회자 등급
        </p>
        <div role="radiogroup" aria-label="사회자 등급" className="grid grid-cols-2 gap-2 sm:gap-2.5">
          {PRICE_TIERS.map((t, i) => {
            const on = t.id === tierId;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setTierId(t.id)}
                className={`flex min-h-[60px] flex-col items-start justify-center rounded-lg px-3.5 py-2.5 text-left transition-all duration-200 active:scale-[0.98] ${
                  i === PRICE_TIERS.length - 1 ? "col-span-2" : ""
                }`}
                style={
                  on
                    ? { background: "#181512", border: "1px solid #181512" }
                    : { background: "#fff", border: "1px solid #e4dfd8" }
                }
              >
                <span className={`t7 ${on ? "text-[#F0EFE9]" : "text-[#333]"}`}>
                  {t.name}
                </span>
                <span
                  className={`n3 mt-0.5 ${on ? "text-[#5BBCB4]" : "text-[#8A6F3E]"}`}
                >
                  {won(t.list)}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2. 예식 지역 */}
        <p className="t7 text-[#1C1B19] mt-6 mb-2.5">
          <span className="text-[#8A6F3E] mr-1.5" style={{ fontFamily: "var(--font-display-en)" }}>2</span>
          예식 지역
          <span className="t7 ml-1.5 text-[#5E5D59]">출장비 · 사회자 1인 기준</span>
        </p>
        <div role="radiogroup" aria-label="예식 지역" className="grid grid-cols-2 gap-2 sm:gap-2.5">
          {TRAVEL_AREAS.map((a) => {
            const on = a.id === areaId;
            return (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setAreaId(a.id)}
                className={`flex min-h-[60px] flex-col items-start justify-center rounded-lg px-3.5 py-2.5 text-left transition-all duration-200 active:scale-[0.98] ${a.label.length > 8 || a.fee === null ? "col-span-2" : ""}`}
                style={
                  on
                    ? { background: "#181512", border: "1px solid #181512" }
                    : { background: "#fff", border: "1px solid #e4dfd8" }
                }
              >
                <span className={`t7 break-keep ${on ? "text-[#F0EFE9]" : "text-[#333]"}`}>
                  {a.label}
                </span>
                <span className={`n3 mt-0.5 ${on ? "text-[#5BBCB4]" : "text-[#8A6F3E]"}`}>
                  {a.fee === null ? "상담 후 안내" : won(a.fee)}
                </span>
              </button>
            );
          })}
        </div>

        {/* 3. 혜택 */}
        <p className="t7 text-[#1C1B19] mt-6 mb-2.5">
          <span className="text-[#8A6F3E] mr-1.5" style={{ fontFamily: "var(--font-display-en)" }}>3</span>
          적용할 혜택
        </p>
        <div className="rounded-lg overflow-hidden" style={{ border: "1px solid #DED9CE" }}>
          {BENEFIT_OPTIONS.map((b, i) => {
            const ok = isApplicable(b);
            const on = ok && !!checked[b.id];
            return (
              <button
                key={b.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                aria-disabled={!ok}
                disabled={!ok}
                onClick={() => setChecked((c) => ({ ...c, [b.id]: !c[b.id] }))}
                className={`flex w-full min-h-[60px] items-center gap-3 px-3.5 py-3 text-left transition-colors ${
                  ok ? "hover:bg-[#F7F5F0] active:bg-[#F7F5F0]" : "bg-[#F7F5F0] cursor-not-allowed"
                }`}
                style={i > 0 ? { borderTop: "1px solid #f0ece7" } : undefined}
              >
                <span
                  className="flex h-[22px] w-[22px] flex-shrink-0 items-center justify-center rounded-[5px]"
                  style={
                    on
                      ? { background: "#8A6F3E", border: "1px solid #8A6F3E" }
                      : { background: "#fff", border: `1px solid ${ok ? "#cfc7bc" : "#e3ded7"}` }
                  }
                >
                  {on && <Check size={14} className="text-[#F0EFE9]" strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`t7 block break-keep ${ok ? "text-[#1C1B19]" : "text-[#aaa]"}`}>
                    {b.label}
                  </span>
                  <span className={`t7 block mt-0.5 break-keep ${ok ? "text-[#5E5D59]" : "text-[#b5b0a8]"}`}>
                    {ok ? b.desc : "선택하신 등급에는 적용되지 않습니다"}
                  </span>
                </span>
                <span
                  className={`n3 flex-shrink-0 whitespace-nowrap ${ok ? "text-[#8A6F3E]" : "text-[#c5c0b8]"}`}
                >
                  -{amountFor(b, tier) / 10000}만원
                </span>
              </button>
            );
          })}
        </div>

        {/* 결과 */}
        <div className="mt-6 rounded-lg px-4 py-5 sm:px-6" style={{ background: "#181512" }} aria-live="polite">
          <div className="t7 space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-[rgba(240,239,233,0.80)]">
              <span>{tier.name} 정가</span>
              <span className="whitespace-nowrap">{won(tier.list)}</span>
            </div>
            {applied.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 text-[rgba(240,239,233,0.80)]">
                <span className="break-keep">{b.label}</span>
                <span className="whitespace-nowrap text-[#C9A96E]">-{won(amountFor(b, tier))}</span>
              </div>
            ))}
            {applied.length === 0 && (
              <div className="t7 text-[rgba(240,239,233,0.80)]">적용된 혜택이 없습니다</div>
            )}
            {travelFee > 0 && (
              <div className="flex items-center justify-between gap-3 text-[rgba(240,239,233,0.80)]">
                <span className="break-keep">출장비 ({area.label})</span>
                <span className="whitespace-nowrap">+{won(travelFee)}</span>
              </div>
            )}
          </div>
          <div className="my-3.5 h-px bg-white/10" />
          <div className="t7 space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-[rgba(240,239,233,0.80)]">
              <span>서비스 금액</span>
              <span className="whitespace-nowrap" data-calc="service">{won(total)}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-[rgba(240,239,233,0.80)]">
              <span>부가세 (10%)</span>
              <span className="whitespace-nowrap" data-calc="vat">+{won(vat)}</span>
            </div>
          </div>
          <div className="my-3.5 h-px bg-white/10" />
          <div className="flex items-end justify-between gap-3">
            <span className="b1 pb-1 font-semibold text-[#F0EFE9] break-keep">최종 결제 금액</span>
            <span
              className="n2 text-[#5BBCB4] whitespace-nowrap font-bold"
              data-calc="final"
            >
              {finalPay.toLocaleString("ko-KR")}
              <span className="ml-0.5 text-[#F0EFE9]"><span className="won">원</span></span>
            </span>
          </div>
          {discount > 0 && (
            <p className="t7 mt-2 text-right text-[rgba(240,239,233,0.80)]">총 {won(discount)} 절약</p>
          )}
          {area.fee === null && (
            <p className="t7 mt-2 text-right text-[rgba(240,239,233,0.80)]">출장비는 상담 시 안내</p>
          )}
        </div>

        <p className="t7 mt-3 text-center text-[#5E5D59] break-keep">
          {VAT_CALC_NOTE}
        </p>

        {/* 행동 */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={sendToKakao}
            className="b1 inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-sm bg-[#5BBCB4] px-5  transition-colors hover:bg-[#4da393] text-[#0D0E12]"
          >
            <Copy size={16} />
            견적 복사하고 카카오톡 상담
          </button>
          <a
            href="/schedule"
            className="b1 inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-sm border border-[#1a1a1a]/20 px-5 text-[#333] transition-colors hover:bg-[#F7F5F0]"
          >
            <CalendarCheck size={16} className="text-[#8A6F3E]" />
            예식일 가능한 사회자 확인
          </a>
        </div>
        {notice && (
          <p className="t8 mt-3 flex items-start justify-center gap-1.5 text-center text-[#2F6E68] break-keep">
            <MessageCircle size={14} className="mt-[2px] flex-shrink-0" />
            {notice}
          </p>
        )}
      </div>
    </div>
  );
}
