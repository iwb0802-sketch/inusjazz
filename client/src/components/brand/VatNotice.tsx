/**
 * 가격표 하단 공통 안내 (부가세 별도 · 스마트스토어 결제 기준 · 적용 시점)
 * 가격표가 연속 배치된 구간에서는 첫 표 아래에 한 번만 둔다.
 * 허브와 개별 사이트에서 같은 파일을 사용한다.
 */
import { VAT_NOTICE_LINES } from "@/data/vat";

export function VatNotice({
  color = "#5E5D59",
  className = "mt-6",
}: {
  /** 글자색 — 밝은 배경 #5E5D59, 어두운 배경 rgba(240,239,233,0.80) */
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={`mx-auto w-full max-w-[640px] space-y-1 px-2 text-center ${className}`}
      style={{ color, wordBreak: "keep-all" }}
      data-vat-notice
    >
      {VAT_NOTICE_LINES.map((l) => (
        <p key={l} className="t7">
          {l}
        </p>
      ))}
    </div>
  );
}
