/**
 * INUS MUSIC 공통 머리글 로고 — 허브(MainNav)와 동일한 `us` 심볼 + INUSMUSIC 워드마크.
 * 서비스명은 오른쪽 보조 텍스트(--text-3)로만 표기합니다.
 */
interface BrandLogoProps {
  service?: string;
  /** 좁은 화면에서 서비스명을 숨길지 여부 */
  hideServiceOnMobile?: boolean;
  /** 서비스명을 워드마크 아래 줄에 쌓을지 여부 (허브 MainNav 방식) */
  stacked?: boolean;
  /** 사진·영상 위(투명 머리글)에서 가독성용 text-shadow 적용 */
  onPhoto?: boolean;
  className?: string;
}

export default function BrandLogo({ service, hideServiceOnMobile = false, stacked = false, onPhoto = false, className = "" }: BrandLogoProps) {
  const serviceCls = `uppercase ${hideServiceOnMobile ? "hidden sm:inline" : ""}`;
  const shadow = onPhoto ? "0 1px 8px rgba(0,0,0,0.6)" : undefined;
  const serviceStyle = { textShadow: shadow, color: "#8A8B93", fontSize: "0.6875rem", letterSpacing: "0.2em", fontWeight: 500 } as const;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src="/images/inus-logo.png" alt="" aria-hidden="true" className="h-7 md:h-8 w-auto shrink-0" />
      {stacked ? (
        <span className="flex min-w-0 flex-col leading-tight">
          <span style={{ color: "#5BBCB4", fontFamily: "var(--font-display-en)", fontWeight: 400, fontSize: "clamp(1.15rem,3.4vw,1.5rem)", letterSpacing: "0.1em", textShadow: shadow }}>INUSMUSIC</span>
          {service && <span className="block truncate uppercase" style={serviceStyle}>{service}</span>}
        </span>
      ) : (
        <>
          <span style={{ color: "#5BBCB4", fontFamily: "var(--font-display-en)", fontWeight: 400, fontSize: "clamp(1.15rem,3.4vw,1.5rem)", letterSpacing: "0.1em", lineHeight: 1.1, textShadow: shadow }}>INUSMUSIC</span>
          {service && <span className={serviceCls} style={serviceStyle}>{service}</span>}
        </>
      )}
    </span>
  );
}
