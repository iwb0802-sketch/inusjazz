/**
 * HiddenGemsSection - 각자 다른 강점을 가진 스페셜리스트 사회자 라인업
 * Design: Premium dark + mint accent / 매거진형 프로필 카드
 * Brand: Mint (#5BB5A2) + Gold (#d4b896)
 */
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Sparkles, ChevronRight, Play, Pause, Volume2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// 아직 널리 알려지지 않았지만 실력이 확실한 사회자 (숨은 강자)
const HIDDEN_GEMS = [
  {
    name: "민준호",
    tier: "PREMIUM",
    badge: "홈쇼핑 쇼호스트 출신",
    career: "경력 10년+ · 진행 1,000회 이상",
    highlight: "부드러운 딕션과 안정적인 진행력으로 완성도 높은 예식을 만듭니다.",
    fit: "격식 있는 호텔·하우스 예식",
    styles: ["품격형", "아나운서형"],
    image: "/images/mc-minjunho.jpg",
    audioFile: "/audio/mc-minjunho.mp3",
    youtubeId: "xDXwvifOQgY",
    reviewKeywords: ["안정감있는진행", "자연스러운분위기리드", "돌발상황대응력", "몰입도높은진행", "부드럽고편안한진행", "격식있는진행"],
    url: "https://blog.naver.com/inusmusics/223597460181",
  },
  {
    name: "심비성",
    tier: "STANDARD",
    badge: "예식장 음향감독 출신",
    career: "경력 3년+ · 진행 300회 이상",
    highlight: "현장 흐름을 꿰뚫는 세심한 체크와 깔끔한 진행톤이 강점입니다.",
    fit: "군더더기 없이 깔끔한 예식",
    styles: ["아나운서형"],
    image: "/images/mc-simbiseong.jpg",
    audioFile: "/audio/mc-simbisung.mp3",
    youtubeId: "CmBugj0mAj8",
    reviewKeywords: ["안정감있는진행", "깔끔한진행톤", "원하는분위기맞춤진행", "밝고편안한예식분위기", "돌발상황대응력", "세심한예식준비"],
    url: "https://blog.naver.com/inusmusics/224198308789",
  },
  {
    name: "이도건",
    tier: "STANDARD",
    badge: "호텔·예식장 음향감독 출신",
    career: "경력 3년+ · 진행 350회 이상",
    highlight: "정확한 딕션과 세심한 준비로 예식을 안정감 있게 이끕니다.",
    fit: "전달력과 정확함이 중요한 예식",
    styles: ["아나운서형"],
    image: "/images/mc-idogeon.jpg",
    audioFile: "/audio/mc-idogeon.mp3",
    youtubeId: "TD9j7fjHf-s",
    reviewKeywords: ["세심한예식준비", "정확한딕션과전달력", "프로페셔널한진행", "정돈된목소리톤", "안정감있는진행", "깔끔하고매끄러운진행"],
    url: "https://blog.naver.com/inusmusics/224099418463",
  },
  {
    name: "김범태",
    tier: "STANDARD",
    badge: "현직 배우 · 연극 무대 출신",
    career: "경력 4년+ · 진행 320회 이상",
    highlight: "라디오DJ 같은 부드러운 목소리에 재치 있는 순발력을 더합니다.",
    fit: "화기애애하고 편안한 분위기",
    styles: ["감성형", "유쾌형"],
    image: "/images/mc-kimbeomtae.jpg",
    audioFile: "/audio/mc-beomtae.mp3",
    youtubeId: "sUvNrivuSvw",
    reviewKeywords: ["위트있는분위기리드", "센스있는멘트진행", "유쾌한예식분위기", "자연스러운분위기전환", "하객몰입도높은진행", "밝고편안한진행톤"],
    url: "https://blog.naver.com/inusmusics/223192531041",
  },
  {
    name: "김태우",
    tier: "BEST",
    badge: "스탠드업 코미디언 출신",
    career: "경력 6년+ · 진행 500회 이상",
    highlight: "유쾌한 입담과 뛰어난 순발력, 문학으로 다진 표현력이 돋보입니다.",
    fit: "웃음 많고 활기찬 예식",
    styles: ["유쾌형"],
    image: "/images/mc-kimtaewoo.jpg",
    audioFile: "/audio/mc-taewoo.mp3",
    youtubeId: "GuQkCskr0dA",
    reviewKeywords: ["스탠드업코미디언의유쾌한진행", "재치있는입담", "순발력있는진행", "편안한분위기리드", "깔끔한진행", "감동까지살리는사회"],
    url: "https://blog.naver.com/inusmusics/224364756942",
  },
  {
    name: "김한솔",
    tier: "STANDARD",
    badge: "행사·파티 전문 MC 출신",
    career: "경력 3년+ · 진행 300회 이상",
    highlight: "부드럽고 편안한 진행과 센스있는 멘트로 분위기를 리드합니다.",
    fit: "화기애애하고 편안한 분위기",
    styles: ["감성형", "유쾌형"],
    image: "/images/mc-kimhansol.jpg",
    audioFile: "/audio/mc-kimhansol.mp3",
    youtubeId: "riY2IwEjIgU",
    reviewKeywords: ["부드럽고편안한진행", "깔끔하고정확한딕션", "센스있는분위기리드", "차분하고안정적인진행", "자연스러운멘트센스", "신뢰감있는목소리톤"],
    url: "https://blog.naver.com/inusmusics/224393408893",
  },
];

const tierStyle = (tier: string) =>
  tier === "PREMIUM"
    ? { background: "rgba(212,184,150,0.18)", color: "#e5cba3", border: "1px solid rgba(212,184,150,0.45)" }
    : tier === "BEST"
    ? { background: "rgba(91,181,162,0.18)", color: "#7fd3c1", border: "1px solid rgba(91,181,162,0.45)" }
    : { background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.75)", border: "1px solid rgba(255,255,255,0.18)" };

// 스페셜리스트 6인 → 각자 전용 풀페이지 프로필(HTML)로 연결
// 메인 12인의 profileMap과 완전히 동일한 방식: 이름별 전용 HTML 페이지를 IframeModal로 풀스크린 표시
const GEM_PROFILE_MAP: Record<string, string> = {
  "민준호": "/profile-minjunho.html",
  "심비성": "/profile-simbiseong.html",
  "이도건": "/profile-idogeon.html",
  "김범태": "/profile-kimbeomtae.html",
  "김태우": "/profile-kimtaewoo.html",
  "김한솔": "/profile-kimhansol.html",
};

// iframe 프로필 모달 - 메인 12인 IframeModal과 완전히 동일한 구조
function IframeModal({ url, onClose }: { url: string; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[300] flex flex-col" style={{ background: "#0b0b0b" }}>
      {/* 닫기 바 */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid rgba(214,177,107,0.2)", background: "rgba(11,11,11,0.98)" }}
      >
        <span className="text-sm tracking-widest" style={{ fontFamily: "'Cormorant Garamond', serif", color: "#d6b16b" }}>
          INUS MUSIC PROFILE
        </span>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-full text-white/60 hover:text-white transition-colors"
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }}
        >
          <X size={15} />
        </button>
      </div>
      {/* 로딩 스피너 */}
      {!loaded && (
        <div className="flex-1 flex items-center justify-center" style={{ background: "#0b0b0b" }}>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 40, height: 40,
                border: "2px solid rgba(214,177,107,0.2)",
                borderTop: "2px solid #d6b16b",
                borderRadius: "50%",
                animation: "spinGem 0.8s linear infinite",
                margin: "0 auto 16px",
              }}
            />
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 13, letterSpacing: "0.3em", color: "rgba(214,177,107,0.6)" }}>LOADING</p>
          </div>
        </div>
      )}
      {/* iframe */}
      <iframe
        src={url}
        className="flex-1 w-full"
        style={{ border: 0, display: loaded ? "block" : "none" }}
        title="사회자 프로필"
        onLoad={() => setLoaded(true)}
      />
      <style>{`@keyframes spinGem { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}



export default function HiddenGemsSection() {
  const anim3 = useScrollAnimation();
  const [playing, setPlaying] = useState<string | null>(null);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(true);
  const GEM_COLLAPSED = 3;
  const visibleGems = showAll ? HIDDEN_GEMS : HIDDEN_GEMS.slice(0, GEM_COLLAPSED);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const togglePlay = (name: string, src: string) => {
    if (playing === name) {
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      audioRef.current = null;
      setPlaying(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    const audio = new Audio(src);
    audio.play().catch(() => {});
    audio.onended = () => setPlaying(null);
    audioRef.current = audio;
    setPlaying(name);
  };

  return (
    <section id="hidden-gems" className="relative bg-[#0d0d0d] pt-0 pb-16 sm:pb-20 lg:pb-24 overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-6 lg:px-8">
        <div ref={anim3.ref} className={`fade-up ${anim3.isVisible ? "visible" : ""}`}>
          <div className="text-center mb-8 sm:mb-10">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4"
              style={{ background: "rgba(91,181,162,0.10)", border: "1px solid rgba(91,181,162,0.35)" }}
            >
              <Sparkles size={13} className="text-[#5BB5A2]" />
              <span className="text-[#5BB5A2] text-xs font-semibold tracking-[0.15em] uppercase">Specialist Lineup</span>
            </div>

            <h3
              className="text-white text-[17px] min-[375px]:text-[19px] leading-snug sm:text-2xl mb-3 break-keep max-w-[19rem] sm:max-w-none mx-auto"
              style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 700 }}
            >
              <span className="whitespace-nowrap">
                같은 <span className="text-[#d4b896]">검증</span>,
              </span>{" "}
              <span className="whitespace-nowrap">
                다른 <span className="text-[#5BB5A2]">결</span>.
              </span>
              <br className="sm:hidden" />{" "}
              <span className="whitespace-nowrap">
                <span className="text-[#5BB5A2]">스페셜리스트 6인</span>
              </span>
            </h3>

            <p className="text-white/50 text-xs sm:text-sm leading-relaxed break-keep max-w-[19rem] sm:max-w-xl mx-auto">
              <span className="whitespace-nowrap">검증 기준은 위 TOP 사회자와 똑같습니다.</span>
              <br className="sm:hidden" />{" "}
              <span className="whitespace-nowrap">
                쇼호스트, 코미디언, 음향감독 출신 —
              </span>
              <br className="sm:hidden" />{" "}
              <span className="whitespace-nowrap">
                저마다 다른 색깔의 <span className="text-[#d4b896] font-semibold">전문성</span>을 가졌습니다.
              </span>
            </p>
          </div>

          {/* 프로필 카드: 모바일 = 가로형 리스트 / 데스크탑 = 매거진 세로 카드 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 max-w-5xl mx-auto">
            {visibleGems.map((mc) => (
              <div
                key={mc.name}
                className="group flex sm:flex-col rounded-xl overflow-hidden transition-all duration-300"
                style={{
                  background: "linear-gradient(180deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.02) 100%)",
                  border: "1px solid rgba(91,181,162,0.18)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.border = "1px solid rgba(91,181,162,0.45)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.border = "1px solid rgba(91,181,162,0.18)";
                }}
              >
                {/* 사진 */}
                <div className="relative w-[104px] min-[375px]:w-[118px] sm:w-full flex-shrink-0 aspect-[3/4] sm:aspect-[5/4] overflow-hidden bg-[#151515]">
                  <img
                    src={mc.image}
                    alt={`${mc.name} 사회자`}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 38%, rgba(13,13,13,0.85) 100%)" }}
                  />
                  <span
                    className="absolute top-2 left-2 text-[8px] sm:text-[9px] font-bold tracking-[0.12em] px-2 py-[3px] rounded-full backdrop-blur-sm"
                    style={tierStyle(mc.tier)}
                  >
                    {mc.tier}
                  </span>
                </div>

                {/* 정보 */}
                <div className="flex-1 min-w-0 flex flex-col p-3 sm:p-4 pl-3.5 sm:pl-4">
                  {/* 이력 배지 */}
                  <span
                    className="self-start text-[9px] sm:text-[10px] font-semibold px-2 py-[3px] rounded-md mb-1.5 break-keep"
                    style={{ background: "rgba(91,181,162,0.12)", color: "#7fd3c1", border: "1px solid rgba(91,181,162,0.28)" }}
                  >
                    {mc.badge}
                  </span>

                  <p className="text-white text-[15px] sm:text-base font-bold leading-tight" style={{ fontFamily: "'Noto Serif KR', serif" }}>
                    {mc.name} 사회자
                  </p>
                  <p className="text-[#d4b896]/85 text-[10px] sm:text-[11px] font-medium mt-1 mb-2 break-keep">{mc.career}</p>

                  {/* 스타일 태그 */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {mc.styles.map((style) => (
                      <span
                        key={style}
                        className="inline-flex items-center px-1.5 py-[2px] rounded-[3px]"
                        style={{
                          fontSize: "9px",
                          letterSpacing: "0.02em",
                          background: "rgba(212,184,150,0.10)",
                          border: "1px solid rgba(212,184,150,0.35)",
                          color: "#d4b896",
                        }}
                      >
                        {style}
                      </span>
                    ))}
                  </div>

                  <p className="text-white/55 text-[11px] sm:text-[12px] leading-relaxed break-keep">{mc.highlight}</p>

                  {/* 이런 예식에 잘 맞아요 */}
                  <div className="flex items-start gap-1.5 mt-2 mb-2.5">
                    <span className="text-[9px] sm:text-[10px] text-white/35 flex-shrink-0 mt-[1px]">이런 예식에</span>
                    <span className="text-[10px] sm:text-[11px] text-white/80 font-medium break-keep leading-snug">{mc.fit}</span>
                  </div>

                  {/* 액션 */}
                  <div className="mt-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => togglePlay(mc.name, mc.audioFile)}
                      aria-label={`${mc.name} 사회자 목소리 미리듣기`}
                      className="flex items-center justify-center gap-1 flex-1 basis-0 min-w-0 rounded-md py-[9px] sm:py-[10px] text-[11px] sm:text-[12px] font-semibold transition-all duration-300"
                      style={
                        playing === mc.name
                          ? { background: "#5BB5A2", color: "#0d0d0d", border: "1px solid #5BB5A2" }
                          : { background: "rgba(91,181,162,0.10)", color: "#7fd3c1", border: "1px solid rgba(91,181,162,0.4)" }
                      }
                    >
                      {playing === mc.name ? <Pause size={12} /> : <Play size={12} />}
                      <span className="whitespace-nowrap">{playing === mc.name ? "재생 중" : "목소리 듣기"}</span>
                      {playing === mc.name && <Volume2 size={12} className="animate-pulse" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        audioRef.current?.pause();
                        audioRef.current = null;
                        setPlaying(null);
                        if (GEM_PROFILE_MAP[mc.name]) setIframeUrl(GEM_PROFILE_MAP[mc.name]);
                      }}
                      className="mc-gem-profile flex items-center justify-center gap-0.5 flex-1 basis-0 min-w-0 rounded-md py-[9px] sm:py-[10px] text-[11px] sm:text-[12px] font-bold transition-all duration-300"
                      style={{
                        background: "rgba(212,184,150,0.10)",
                        color: "#e5cba3",
                        border: "1px solid rgba(212,184,150,0.45)",
                      }}
                      onMouseEnter={(e) => {
                        const t = e.currentTarget as HTMLButtonElement;
                        t.style.background = "rgba(212,184,150,0.22)";
                        t.style.color = "#f2e0c2";
                      }}
                      onMouseLeave={(e) => {
                        const t = e.currentTarget as HTMLButtonElement;
                        t.style.background = "rgba(212,184,150,0.10)";
                        t.style.color = "#e5cba3";
                      }}
                    >
                      <span className="whitespace-nowrap">프로필 보기</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {HIDDEN_GEMS.length > GEM_COLLAPSED && (
            <div className="flex justify-center mt-7 sm:mt-9">
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 text-[13px] sm:text-sm transition-colors duration-300 hover:bg-[#d4b896]/10"
                style={{ border: "1px solid rgba(212,184,150,0.45)", color: "#d4b896", letterSpacing: "0.04em" }}
              >
                {showAll ? "숨은 강자 접기" : `나머지 ${HIDDEN_GEMS.length - GEM_COLLAPSED}인 전원 보기`}
                <ChevronRight size={13} className={`transition-transform duration-300 ${showAll ? "-rotate-90" : "rotate-90"}`} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 프로필 모달 */}
      {iframeUrl && (
        <IframeModal url={iframeUrl} onClose={() => setIframeUrl(null)} />
      )}
    </section>
  );
}
