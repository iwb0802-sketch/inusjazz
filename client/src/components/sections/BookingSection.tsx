import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Clock, CalendarDays, AlertTriangle } from "lucide-react";

const AISLE_IMG = "/images/hero-v2-option2.webp";

export default function BookingSection() {
  const anim1 = useScrollAnimation();

  return (
    <section className="relative overflow-hidden">
      {/* Background image section */}
      <div className="relative py-24 sm:py-32">
        <div className="absolute inset-0">
          <img src={AISLE_IMG} alt="웨딩 아일" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/70" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">
          <div ref={anim1.ref} className={`fade-up ${anim1.isVisible ? "visible" : ""}`}>
            <div className="text-center mb-14">
              <span
                className="lbl text-[#C9A96E] uppercase"
              >
                BOOKING STATUS
              </span>
              <h2
                className="t2 mt-4 text-[#F0EFE9]"
              >
                현재 예약 진행 상황
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-white/5  border border-[rgba(240,239,233,0.10)] rounded-sm p-6">
                <div className="flex items-center gap-3 mb-3">
                  <CalendarDays size={18} className="text-[#5BBCB4]" />
                  <span className="t7 text-[#F0EFE9]">주말 예식 / 인기 사회자</span>
                </div>
                <p className="t7 text-[rgba(240,239,233,0.80)]">평균 6개월~1년 전 마감</p>
              </div>
              <div className="bg-white/5  border border-[rgba(240,239,233,0.10)] rounded-sm p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Clock size={18} className="text-[#5BBCB4]" />
                  <span className="t7 text-[#F0EFE9]">11시~2시 주요 시간대</span>
                </div>
                <p className="t7 text-[rgba(240,239,233,0.80)]">조기 마감 빈도 높음</p>
              </div>
            </div>

            <div className="mt-8 bg-[#5BBCB4]/10 border border-[rgba(240,239,233,0.10)] rounded-sm p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <AlertTriangle size={18} className="text-[#5BBCB4] flex-shrink-0 mt-0.5" />
                <div className="t6 text-[#F0EFE9]">
                  <p>특히 성수기 시즌에는 상담 이후 일정이 빠르게 마감되는 경우가 많습니다.</p>
                  <p className="mt-2">여러 업체를 비교 중이시라면 원하시는 시간대 확보를 위해 미리 일정 확인을 권장드립니다.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
