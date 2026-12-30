/**
 * 부가세 · 결제 기준 표기 (2026-12-30 이후 계약분부터 적용)
 * 가격표 하단 공통 안내와 예상 금액 계산기가 같은 문구·같은 계산식을 쓰도록 한 곳에 둔다.
 * 허브와 개별 사이트에서 같은 파일을 사용한다.
 */
export const VAT_RATE = 0.1;

/** 부가세(10%, 원 단위 반올림) */
export const vatOf = (amount: number) => Math.round(amount * VAT_RATE);

export const VAT_NOTICE_LINES = [
  "※ 표기 금액은 부가세(10%) 별도이며, 스마트스토어 결제 기준입니다.",
  "※ 결제 방법은 상담 시 안내해 드립니다.",
  "※ 2026년 12월 30일 이후 계약분부터 적용됩니다.",
] as const;

export const VAT_ALL_PRICE_LINE = "※ 모든 가격은 부가세(10%) 별도 금액입니다. (스마트스토어 결제 기준)";
export const VAT_CALC_NOTE = "※ 스마트스토어 결제 기준이며, 최종 결제 금액은 부가세(10%)와 출장비가 포함된 금액입니다.";
