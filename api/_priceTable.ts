// 자동 생성 파일 — client/src/data/priceTable.ts 와 동일. 직접 수정하지 말고 `node scripts/sync-price-table.mjs` 로 맞춘다.
/**
 * 가격 단일 소스 (순수 데이터 · import 없음)
 * 기준: 2027_가격인상안_확정본.xlsx · "최종 가격표" 시트 (12/23 확정안 · 2027.01.01 계약분부터 적용)
 *
 * - 모든 가격은 [2026 현행가, 2027 확정가] 쌍이다. 원 단위.
 * - 동결 상품은 두 값이 같다.
 * - 표시 시점은 pricePhase.ts 의 phase(pre/post)가 결정한다. 컴포넌트는 값을 직접 쓰지 않고 pick()/usePrice()로 읽는다.
 * - 이 파일은 6개 사이트(허브 + 개별 5개)에 동일하게 두며, api/_priceTable.ts 에도 같은 내용이 복사된다(챗봇용).
 *   → 수정은 scripts/sync-price-table.mjs 로 복사본을 맞춘다.
 */

/** 전환 시각: 2027-01-01 00:00 KST (= 2026-12-31 15:00 UTC) */
export const SWITCH_AT_ISO = "2027-01-01T00:00:00+09:00";
export const SWITCH_AT = Date.parse(SWITCH_AT_ISO);

export type Phase = "pre" | "post";
export const phaseAt = (ms: number): Phase => (ms >= SWITCH_AT ? "post" : "pre");

/** [2026 현행가, 2027 확정가] */
export type Pair = readonly [number, number];

export const pick = (p: Pair, phase: Phase): number => (phase === "post" ? p[1] : p[0]);

/* ───────── 클래식 · 재즈 ───────── */

export const CLASSIC: Record<string, Pair> = {
  solo: [100000, 120000],
  duo: [180000, 210000],
  trio: [230000, 270000],
  quartet: [300000, 350000],
  quintet: [370000, 420000],
  sextet: [450000, 500000],
  septet: [520000, 600000],
  /** 8중주는 확정표에 없으나 사용자 지시로 기존 안내(현재 600,000 · 2027 예정 700,000)를 그대로 유지(확인 중 상품). */
  octet: [600000, 700000],
  /** 동결 옵션 */
  trumpet: [300000, 300000],
  trumpetPart2: [100000, 100000],
  reception: [50000, 50000],
  extend: [30000, 30000],
};

export const JAZZ: Record<string, Pair> = {
  solo: [100000, 120000],
  duo: [180000, 210000],
  trio: [260000, 300000],
  quartet: [340000, 400000],
  quintet: [420000, 480000],
  /** 재즈 싱어(본식 5곡) */
  vocal: [200000, 300000],
  /** 피로연 재즈 보컬 */
  receptionVocal: [100000, 150000],
  /** 동결 옵션 */
  foreign: [50000, 50000],
  trumpet: [300000, 300000],
  trumpetPart2: [100000, 100000],
  vibraphone: [400000, 400000],
  vibraphonePart2: [150000, 150000],
  reception: [50000, 50000],
  extend: [30000, 30000],
};

/* ───────── 뮤지컬웨딩 · 키: `${인원}-${곡수}` ───────── */

/** 확정표의 "2인·1곡"(280,000→300,000)은 사이트에 판매 구성이 없어 반영하지 않는다(보고 항목). */
export const MUSICAL: Record<string, Pair> = {
  "2-3": [320000, 350000],
  "2-4": [360000, 400000],
  "3-3": [450000, 500000],
  "3-4": [500000, 550000],
  "4-3": [550000, 600000],
  "4-4": [650000, 720000],
  "4-5": [750000, 830000],
};

/* ───────── 축가 ───────── */

export const SINGER: Record<string, Pair> = {
  premium: [180000, 250000],
  best: [150000, 220000],
  standard: [120000, 180000],
  random: [100000, 150000],
};

/* ───────── 사회 정가(이벤트가는 data/pricing.ts 가 정가에서 자동 계산) ───────── */

export const MC: Record<string, Pair> = {
  signature: [250000, 300000],
  premium: [220000, 250000],
  best: [180000, 220000],
  standard: [160000, 200000],
  random: [140000, 180000],
};

/* ───────── 완성형 패키지 · list=정가(단품 합산), sale=할인가 ───────── */

export type PackageRow = { label: string; list: Pair; sale: Pair };

export const PACKAGE: Record<string, PackageRow> = {
  "classic-with": { label: "클래식 3중주 + 축가 + 주례 있는 사회", list: [490000, 630000], sale: [460000, 600000] },
  "classic-without": { label: "클래식 3중주 + 축가 + 주례 없는 사회", list: [510000, 650000], sale: [480000, 620000] },
  "jazz-with": { label: "재즈 3중주 + 축가 + 주례 있는 사회", list: [520000, 660000], sale: [500000, 640000] },
  "jazz-without": { label: "재즈 3중주 + 축가 + 주례 없는 사회", list: [540000, 680000], sale: [520000, 660000] },
  "voice-with": { label: "축가 + 주례 있는 사회", list: [260000, 360000], sale: [240000, 340000] },
  "voice-without": { label: "축가 + 주례 없는 사회", list: [280000, 380000], sale: [260000, 360000] },
  "musical-2-basic": { label: "실속형 뮤지컬 2인 + 사회", list: [480000, 550000], sale: [450000, 520000] },
  "musical-2-normal": { label: "일반형 뮤지컬 2인 + 사회", list: [520000, 600000], sale: [500000, 580000] },
  "musical-4-basic": { label: "실속형 뮤지컬 4인 + 사회", list: [710000, 800000], sale: [680000, 770000] },
  "musical-4-normal": { label: "일반형 뮤지컬 4인 + 사회", list: [810000, 920000], sale: [780000, 890000] },
  "musical-4-premium": { label: "고급형 뮤지컬 4인 + 사회", list: [910000, 1030000], sale: [880000, 1000000] },
  "musical-full": { label: "프리미엄 풀캐스트", list: [1010000, 1150000], sale: [950000, 1090000] },
};

/* ───────── 호텔 웨딩 프리미엄 패키지(본식 클래식 N중주 + 피로연 재즈 인당 단가 × N) ───────── */

/** 피로연 재즈 인당 단가(기준) */
export const HOTEL_PER_PERSON: Pair = [100000, 120000];

export const HOTEL: Record<string, Pair> = {
  trio: [530000, 630000],
  quartet: [700000, 830000],
  quintet: [870000, 1020000],
  /** 피로연 재즈 싱어 추가 — 재즈 싱어와 같은 금액으로 연동(확정표 비고: 확인 필요) */
  option: [200000, 300000],
};

/* ───────── 헬퍼 ───────── */

export const won = (n: number) => n.toLocaleString("ko-KR");
/** 만원 단위(정수) 표기: 48만원 */
export const manwon = (n: number) => `${n / 10000}만원`;
