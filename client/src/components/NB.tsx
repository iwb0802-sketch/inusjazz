import type { ReactNode } from "react";

/**
 * 괄호 묶음 "(…)" 을 한 덩어리로 유지한다. 한국어 keep-all 에서 Safari 가 "(" 바로 뒤에서 줄을 끊는 문제 방지.
 * 괄호 앞에는 <wbr/> 로 줄바꿈 가능 지점을 둔다. 문자열이 아니면 그대로 렌더한다.
 */
export function NB({ children }: { children?: ReactNode }) {
  if (typeof children !== "string") return <>{children}</>;
  const parts = children.split(/(\([^)]*\)[^\s(]*)/);
  return (
    <>
      {parts.map((s, i) =>
        i % 2 ? (
          <span key={i}>
            {parts[i - 1] && !/\s$/.test(parts[i - 1]) && <wbr />}
            <span className="whitespace-nowrap">{s}</span>
          </span>
        ) : (
          s
        ),
      )}
    </>
  );
}
