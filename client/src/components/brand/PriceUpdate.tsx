/**
 * 2027 가격 조정 사전 안내 — 서비스 페이지 공용 컴포넌트
 *  - PriceNotice : 가격 섹션 상단의 안내 블록 (문구 + 카카오/전화 CTA)
 *  - PriceDelta  : 인상되는 상품의 현재 예약가 아래에 붙는 "2027.01 예정가 · 절약 금액"
 * 허브와 개별 사이트에서 같은 파일을 사용한다.
 * 2027-01-01 00:00 KST(서버 시간 기준) 이후에는 PriceDelta 류는 null, PriceNotice 는 한 줄 안내만 남는다 → 안내·이중표기 자동 종료.
 */
import { PRICE_UPDATE_COPY as COPY, savingLabel, won, manwon } from "@/data/priceUpdate";
import { usePhase } from "@/lib/pricePhase";

export type PUTheme = {
  accent: string;
  /** 본문(밝은) 텍스트 */
  text?: string;
  /** 보조 텍스트 */
  sub?: string;
  serif?: string;
  display?: string;
};

const SERIF = "var(--font-serif-kr)";
const DISPLAY = "var(--font-display-en)";

/** 의미 단위 묶음 — 묶음 안에서는 줄바꿈하지 않는다 */
function Lines({ lines }: { lines: readonly (readonly string[])[] }) {
  return (
    <>
      {lines.map((chunks, i) => (
        <span key={i} className="block">
          {chunks.map((c, j) => (
            <span key={j}>
              {j > 0 && " "}
              <span className="inline-block">{c}</span>
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

export function PriceNotice({
  accent,
  text = "#F0EFE9",
  sub = "rgba(240,239,233,0.80)",
  serif = SERIF,
  className = "",
  noteColor,
}: PUTheme & { className?: string; /** 전환 후 한 줄 안내 글자색(밝은 배경 페이지용). 기본은 sub */ noteColor?: string }) {
  if (usePhase() === "post") {
    // 전환 이후: 사전 안내 섹션은 숨기고, 가격표 인근에 한 줄 안내만 남긴다.
    return (
      <p
        className={`t7 mx-auto w-full max-w-[640px] text-center ${className}`}
        style={{ color: noteColor ?? sub, wordBreak: "keep-all" }}
        data-price-update="post-note"
      >
        {COPY.postNote}
      </p>
    );
  }
  const btn =
    "inline-flex min-h-[44px] items-center justify-center rounded-full px-5 py-2.5 text-[14px] font-medium tracking-wide transition-colors duration-300";
  return (
    <div className={`mx-auto w-full max-w-[640px] ${className}`} data-price-update="notice">
      <div
        className="relative px-6 py-9 text-center sm:px-12 sm:py-12"
        style={{
          border: "1px solid rgba(240,239,233,0.10)",
          background: "#16171C",
        }}
      >
        <span
          aria-hidden
          className="absolute left-0 right-0 top-0 h-px"
          style={{ background: "rgba(240,239,233,0.10)" }}
        />
        <p className="lbl" style={{ color: accent }}>
          {COPY.eyebrow}
        </p>
        <h3
          className="t3 mt-4"
          style={{ color: text }}
        >
          {COPY.title}
        </h3>
        <div aria-hidden className="mx-auto my-6 h-px w-10" style={{ background: "rgba(240,239,233,0.10)" }} />
        <p className="t6" style={{ color: sub, wordBreak: "keep-all" }}>
          <Lines lines={COPY.lead} />
        </p>
        <p
          className="t6 mt-5"
          style={{ color: accent, wordBreak: "keep-all" }}
        >
          <Lines lines={COPY.note} />
        </p>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 min-[420px]:flex-row min-[420px]:items-center">
          <a
            href={COPY.kakao}
            target="_blank"
            rel="noopener noreferrer"
            className={btn}
            style={{ background: "#5BBCB4", color: "#0D0E12", border: "1px solid #5BBCB4" }}
          >
            카카오톡으로 상담하기
          </a>
          <a
            href={`tel:${COPY.tel}`}
            className={btn}
            style={{ color: "#F0EFE9", border: "1px solid rgba(240,239,233,0.10)" }}
          >
            전화 {COPY.tel}
          </a>
        </div>
        <p className="t7 mt-6" style={{ color: sub, opacity: 1, wordBreak: "keep-all" }}>
          {COPY.footnote}
        </p>
      </div>
    </div>
  );
}

/**
 * variant
 *  - "stack": 카드 안에서 가운데 정렬로 쌓는 형태 (구분선 + 예정가 + 절약 칩)
 *  - "line" : 한 줄 형태 ("2027.01 예정 230,000원 · 3만원 절약")
 *  - "right": 우측 정렬 한 줄 (가격 행 / 패키지 행)
 * unit: "won"(230,000원) | "manwon"(52만원)
 */
export function PriceDelta({
  now,
  next,
  accent,
  text = "#F0EFE9",
  sub = "rgba(240,239,233,0.80)",
  display = DISPLAY,
  variant = "stack",
  unit = "won",
  compact = false,
  className = "",
}: PUTheme & {
  now: number;
  next: number;
  variant?: "stack" | "line" | "right";
  unit?: "won" | "manwon";
  compact?: boolean;
  className?: string;
}) {
  if (usePhase() === "post" || next <= now) return null;
  const nextText = unit === "won" ? `${won(next)}원` : manwon(next);
  const save = savingLabel({ now, next });

  if (variant === "stack") {
    return (
      <div className="mt-auto w-full pt-4" data-price-update="delta">
      <div
        className={`pt-3 text-center ${className}`}
        style={{ borderTop: "1px solid rgba(240,239,233,0.10)" }}
      >
        <p className={`t7 ${compact ? "" : ""}`} style={{ color: sub }}>
          2027.01 예정
        </p>
        <p
          className={`t4 mt-1 ${compact ? "" : ""}`}
          style={{ color: text }}
        >
          {nextText}
        </p>
        <span
          className="t8 mt-2 inline-block whitespace-nowrap rounded-full px-2.5 py-0.5"
          style={{ color: accent, border: "1px solid rgba(240,239,233,0.10)", background: "rgba(240,239,233,0.10)" }}
        >
          {save}
        </span>
      </div>
      </div>
    );
  }

  return (
    <p
      className={`t7 ${variant === "right" ? "text-right" : ""} ${className}`}
      style={{ color: sub }}
      data-price-update="delta"
    >
      <span className="inline-block whitespace-nowrap">2027.01 예정</span>{" "}
      <span className="inline-block whitespace-nowrap font-semibold" style={{ color: text }}>
        {nextText}
      </span>{" "}
      <span className="inline-block whitespace-nowrap" style={{ color: accent }}>
        · {save}
      </span>
    </p>
  );
}

/**
 * 인상 예정이지만 금액이 아직 확정되지 않은 상품용.
 * 숫자·절약 표기 없이 "확정 후 안내"만 보여 준다. (호텔 웨딩 패키지 등)
 */
export function PriceDeltaPending({
  accent,
  text = "#F0EFE9",
  sub = "rgba(240,239,233,0.80)",
  display = DISPLAY,
  variant = "stack",
  className = "",
}: PUTheme & { variant?: "stack" | "line"; className?: string }) {
  if (usePhase() === "post") return null;
  if (variant === "stack") {
    return (
      <div className="mt-auto w-full pt-4" data-price-update="pending">
        <div className={`pt-3 text-center ${className}`} style={{ borderTop: "1px solid rgba(240,239,233,0.10)" }}>
          <p className="t7" style={{ color: sub }}>
            2027 가격 조정
          </p>
          <p className="t7 mt-1" style={{ color: text }}>
            확정 후 안내
          </p>
          <span
            className="t8 mt-2 inline-block whitespace-nowrap rounded-full px-2.5 py-0.5"
            style={{ color: accent, border: "1px solid rgba(240,239,233,0.10)", background: "rgba(240,239,233,0.10)" }}
          >
            인상 예정
          </span>
        </div>
      </div>
    );
  }
  return (
    <p className={`t7 ${className}`} style={{ color: sub }} data-price-update="pending">
      <span className="inline-block whitespace-nowrap">2027 가격 조정</span>{" "}
      <span className="inline-block whitespace-nowrap font-semibold" style={{ color: text }}>
        확정 후 안내
      </span>{" "}
      <span className="inline-block whitespace-nowrap" style={{ color: accent }}>
        · 인상 예정
      </span>
    </p>
  );
}

/**
 * 가격 범위(예: 지정 배정 160,000~250,000원) 아래에 붙는 "2027.01 예정 200,000~300,000원".
 * 전환 이후에는 null.
 */
export function PriceRangeDelta({
  min,
  max,
  accent,
  text = "#F0EFE9",
  sub = "rgba(240,239,233,0.80)",
  align = "center",
  className = "",
}: PUTheme & { min: number; max: number; align?: "center" | "left"; className?: string }) {
  if (usePhase() === "post") return null;
  return (
    <p
      className={`t7 ${align === "center" ? "text-center" : ""} ${className}`}
      style={{ color: sub }}
      data-price-update="range"
    >
      <span className="inline-block whitespace-nowrap">2027.01 예정</span>{" "}
      <span className="inline-block whitespace-nowrap font-semibold" style={{ color: text }}>
        {won(min)}~{won(max)}원
      </span>
    </p>
  );
}
