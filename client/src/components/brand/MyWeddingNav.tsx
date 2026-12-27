import { CalendarCheck } from "lucide-react";
import "./mywedding.css";

/** 예약 고객 전용 "나의 예식 준비 현황" 연결 (새 탭). 6개 사이트 공통. */
export const MYWEDDING_URL = "https://www.inusmc.co.kr/mywedding";
const LABEL = "나의 예식 준비 현황 (예약 고객 전용, 새 창)";

type Variant = "dark" | "light";

/** PC 헤더 아웃라인 pill (≥1024px 에서만 노출) */
export function MyWeddingButton({ variant = "dark", className = "" }: { variant?: Variant; className?: string }) {
  return (
    <a
      href={MYWEDDING_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={LABEL}
      data-mw="btn"
      className={`mw-btn${variant === "light" ? " mw-btn--light" : ""}${className ? " " + className : ""}`}
    >
      <CalendarCheck size={14} strokeWidth={2} aria-hidden="true" />
      <span>나의 예식 준비</span>
    </a>
  );
}

/** 모바일(≤1023px) 메뉴 최상단 카드 */
export function MyWeddingCard({ variant = "dark", className = "" }: { variant?: Variant; className?: string }) {
  return (
    <a
      href={MYWEDDING_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={LABEL}
      data-mw="card"
      className={`mw-card${variant === "light" ? " mw-card--light" : ""}${className ? " " + className : ""}`}
    >
      <span className="mw-card__body">
        <span className="mw-card__eyebrow">MY WEDDING</span>
        <span className="mw-card__title">나의 예식 준비 현황</span>
        <span className="mw-card__sub">
          <span className="mw-nb">예약 고객 전용</span> · <span className="mw-nb">이름과 휴대폰 번호로 조회</span>
        </span>
      </span>
      <span className="mw-card__arrow" aria-hidden="true">→</span>
    </a>
  );
}
