/**
 * LiveBookingSection - 가격표 직전 한 줄 띠
 * (기존 입금 현황 마퀴 2줄은 제거 — 전체 예약 현황은 외부 링크로 연결)
 */
import { ExternalLink } from "lucide-react";

const GOLD = "#C9A96E";
const BOOKING_STATUS_URL = "https://www.inusmc.co.kr/weekend-performance";

export default function LiveBookingSection() {
  return (
    <div
      className="bg-[#16171C]"
      style={{ borderTop: "1px solid rgba(240,239,233,0.10)" }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-2 text-center">
        <p className="t6 break-keep" style={{ color: "rgba(255,255,255,0.8)" }}>
          주말 예식 · 인기 사회자는{" "}
          <span className="whitespace-nowrap font-semibold" style={{ color: GOLD }}>평균 6개월~1년 전 마감</span>
        </p>
        <a
          href={BOOKING_STATUS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="tx-y b2 inline-flex items-center gap-1.5 text-[#5BBCB4] hover:text-[#5BBCB4] transition-colors"
        >
          예식 일정 보기
          <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
}
