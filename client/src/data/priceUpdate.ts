
/**
 * 2027년 가격 조정 안내 — 표시용 데이터 (값은 priceTable.ts 단일 소스에서 파생)
 * 기준: 2027_가격인상안_확정본.xlsx · "최종 가격표" 시트
 *
 * - now  = 2026 현행 예약가
 * - next = 2027.01 적용 확정가
 * - 인상되는 상품만 담습니다(동결 상품은 행에서 제외).
 * - 전환 시각(2027-01-01 00:00 KST) 이후에는 안내 컴포넌트(PriceNotice/PriceDelta)가 스스로 사라지고 next 가 현재가로 표시됩니다.
 * - 허브(inusmusic-main)와 개별 사이트에 같은 파일을 둡니다.
 */
import { CLASSIC, JAZZ, MUSICAL, PACKAGE, MC, SINGER, won, manwon } from "@/data/priceTable";

export { won, manwon };

export const PRICE_UPDATE_COPY = {
  eyebrow: "2027 PRICE UPDATE",
  title: "2027년 가격 조정 사전 안내",
  /** 각 줄은 의미 단위(띄어쓰기 없이 줄바꿈되지 않는 묶음)로 나눈다 */
  lead: [
    ["변함없는 품격과", "높은 완성도를 위해"],
    ["2027년 1월부터", "일부 서비스의", "가격이 조정됩니다."],
  ],
  note: [
    ["가격 조정 전", "예약하시면"],
    ["현재 가격으로", "진행하실 수 있습니다."],
  ],
  footnote: "※ 예약 확정 기준 등 세부 조건은 상담 시 안내해 드립니다.",
  /** 전환(2027-01-01 00:00 KST) 이후 가격표 인근에 남기는 한 줄 */
  postNote: "2026년 12월 31일까지 계약하신 예식은 기존 가격이 적용됩니다.",
  kakao: "https://pf.kakao.com/_wxovaM/chat",
  tel: "02-423-2772",
} as const;

export type PriceRow = { key: string; label: string; sub?: string; now: number; next: number };

const row = (p: readonly [number, number], key: string, label: string, sub?: string): PriceRow => ({
  key,
  label,
  sub,
  now: p[0],
  next: p[1],
});

/** 원 단위 (8중주는 확정 확인 중 — 기존 안내 600,000 → 700,000 유지) */
export const CLASSIC_UPDATE: PriceRow[] = [
  row(CLASSIC.solo, "solo", "Piano Solo", "피아노 독주"),
  row(CLASSIC.duo, "duo", "Duo", "2중주"),
  row(CLASSIC.trio, "trio", "Trio", "3중주"),
  row(CLASSIC.quartet, "quartet", "Quartet", "4중주"),
  row(CLASSIC.quintet, "quintet", "Quintet", "5중주"),
  row(CLASSIC.sextet, "sextet", "Sextet", "6중주"),
  row(CLASSIC.septet, "septet", "Septet", "7중주"),
  row(CLASSIC.octet, "octet", "Octet", "8중주"),
];

export const JAZZ_UPDATE: PriceRow[] = [
  row(JAZZ.solo, "solo", "Piano Solo", "피아노 독주"),
  row(JAZZ.duo, "duo", "Duo", "2중주"),
  row(JAZZ.trio, "trio", "Trio", "3중주"),
  row(JAZZ.quartet, "quartet", "Quartet", "4중주"),
  row(JAZZ.quintet, "quintet", "Quintet", "5중주"),
  row(JAZZ.vocal, "vocal", "Jazz Vocal", "재즈 싱어 · 본식 5곡"),
  row(JAZZ.receptionVocal, "reception", "Reception Live", "피로연 재즈 보컬"),
];

/** 키: `${인원}-${곡수}` */
export const MUSICAL_UPDATE: PriceRow[] = [
  row(MUSICAL["2-3"], "2-3", "2인 3곡", "실속"),
  row(MUSICAL["2-4"], "2-4", "2인 4곡", "일반"),
  row(MUSICAL["3-3"], "3-3", "3인 3곡", "실속"),
  row(MUSICAL["3-4"], "3-4", "3인 4곡", "일반"),
  row(MUSICAL["4-3"], "4-3", "4인 3곡", "실속"),
  row(MUSICAL["4-4"], "4-4", "4인 4곡", "일반"),
  row(MUSICAL["4-5"], "4-5", "4인 5곡", "고급"),
];

/** 사회자 정가(이벤트가는 정가에서 자동 계산되므로 정가만 안내) */
export const MC_UPDATE: Record<string, PriceRow> = {
  signature: row(MC.signature, "signature", "Signature", "시그니처"),
  premium: row(MC.premium, "premium", "Premium", "프리미엄"),
  best: row(MC.best, "best", "Best", "베스트"),
  standard: row(MC.standard, "standard", "Standard", "스탠다드"),
  random: row(MC.random, "random", "Random", "랜덤 배정"),
};

export const SINGER_UPDATE: Record<string, PriceRow> = {
  premium: row(SINGER.premium, "premium", "Premium", "프리미엄"),
  best: row(SINGER.best, "best", "Best", "베스트"),
  standard: row(SINGER.standard, "standard", "Standard", "스탠다드"),
  random: row(SINGER.random, "random", "Random", "랜덤"),
};

/** 완성형 패키지 — 할인가 기준, 원 단위 */
export const PACKAGE_UPDATE: Record<string, PriceRow> = Object.fromEntries(
  Object.entries(PACKAGE).map(([k, v]) => [k, row(v.sale, k, v.label)]),
);

/* ───────── 포맷 헬퍼 ───────── */

export const saving = (r: { now: number; next: number }) => r.next - r.now;

/** "4만원 절약" */
export const savingLabel = (r: { now: number; next: number }) => `${saving(r) / 10000}만원 절약`;

export const byKey = (rows: PriceRow[], key: string) => rows.find((r) => r.key === key);
