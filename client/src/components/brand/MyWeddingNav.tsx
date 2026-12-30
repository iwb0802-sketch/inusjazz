import { CalendarCheck } from "lucide-react";
import "./mywedding.css";
import { useMyWeddingClick } from "./MyWeddingModal";
import { useNewBadge } from "@/lib/newBadge";

/** 신규 기능 안내용 한시 NEW 배지 (노출 종료: 2027-02-01 00:00 KST, 서버 시간 기준 자동 숨김 — lib/newBadge.ts) */
function NewBadge() {
  const show = useNewBadge();
  if (!show) return null;
  return <span className="mw-new" data-mw-new="" aria-hidden="true">NEW</span>;
}

/** 예약 고객 전용 "나의 예식 준비 현황" 연결 (모달 팝업, 수정키 클릭 시 새 탭). 6개 사이트 공통. */
export const MYWEDDING_URL = "https://www.inusmc.co.kr/mywedding";
const LABEL = "나의 예식 준비 현황 (예약 고객 전용, 팝업)";

type Variant = "dark" | "light";

/** PC 헤더 아웃라인 pill (≥1024px 에서만 노출) */
export function MyWeddingButton({ variant = "dark", className = "" }: { variant?: Variant; className?: string }) {
  const onClick = useMyWeddingClick();
  return (
    <a
      href={MYWEDDING_URL}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={LABEL}
      data-mw="btn"
      className={`mw-btn${variant === "light" ? " mw-btn--light" : ""}${className ? " " + className : ""}`}
    >
      <CalendarCheck size={14} strokeWidth={2} aria-hidden="true" />
      <span>나의 예식 준비</span>
      <NewBadge />
    </a>
  );
}

/** 모바일(≤1023px) 메뉴 최상단 카드 */
export function MyWeddingCard({ variant = "dark", className = "" }: { variant?: Variant; className?: string }) {
  const onClick = useMyWeddingClick();
  return (
    <a
      href={MYWEDDING_URL}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={LABEL}
      data-mw="card"
      className={`mw-card${variant === "light" ? " mw-card--light" : ""}${className ? " " + className : ""}`}
    >
      <span className="mw-card__body">
        <span className="mw-card__eyebrow">MY WEDDING<NewBadge /></span>
        <span className="mw-card__title">나의 예식 준비 현황</span>
        <span className="mw-card__sub">
          <span className="mw-nb">예약 고객 전용</span> · <span className="mw-nb">이름과 휴대폰 번호로 조회</span>
        </span>
      </span>
      <span className="mw-card__arrow" aria-hidden="true">→</span>
    </a>
  );
}
