/**
 * McSection - 전문 사회자 슬라이드 캐러셀 + 스타일 필터
 * Design: Dark background, large profile photos with slide navigation
 * Uses Embla Carousel (already in dependencies)
 */
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ExternalLink, ChevronDown, Crown, ArrowRight } from "lucide-react";

const MCS = [
  {
    name: "김민수",
    role: "",
    tier: "SIGNATURE",
    desc: "8년+ 경력",
    image: "/images/mc-profile-1_33531819.jpg",
    cardImage: "/images/mc-minsu-headroom.jpg",
    reviewKeywords: ["깔끔한진행", "원하는분위기맞춤진행", "안정감있는진행", "돌발상황대응력", "자연스러운분위기리드", "몰입도높은진행"],
    tags: ["웨딩 사회 경력 8년+", "누적 진행 800회 이상"],
    highlight: "아나운서 톤의 안정적인 전달력으로 깔끔하고 세련된 진행을 완성하는 사회자입니다.",
    profileUrl: "https://blog.naver.com/inusmusics/223996383838",
    styles: ["품격형", "아나운서형"],
    youtubeId: "YmqVrha13G0",
    audioFile: "/audio/mc-minsu.mp3",
    profileCardImg: "/images/mc-minsu-card.jpg",
  },
  {
    name: "고승범",
    role: "",
    tier: "BEST",
    desc: "5년+ 경력",
    image: "/images/mc-profile-4_a9e52880.jpg",
    cardImage: "/images/mc-seungbeom-headroom.jpg",
    reviewKeywords: ["세심한준비와멘트진행", "친절하고깔끔한진행", "몰입도높은진행", "정돈된목소리톤", "자연스럽고매끄러운진행", "센스있는분위기리드"],
    tags: ["웨딩 사회 경력 5년+", "누적 진행 500회 이상"],
    highlight: "자연스럽고 세련된 진행 스타일이 특징입니다.",
    profileUrl: "https://blog.naver.com/inusmusics/223235771542",
    styles: ["품격형"],
    youtubeId: "iKi77thkR4s",
    audioFile: "/audio/mc-seungbeom.mp3",
    profileCardImg: "/images/mc-seungbeom-card.jpg",
  },
  {
    name: "이도영",
    role: "",
    tier: "PREMIUM",
    desc: "8년+ 경력",
    image: "/images/mc-profile-2-v2.jpg",
    reviewKeywords: ["부드러운분위기리드", "위트있는진행", "유연하고친근한진행", "정돈된목소리톤", "프로페셔널한진행", "깔끔하고매끄러운진행"],
    tags: ["웨딩 사회 경력 8년+", "누적 진행 800회 이상"],
    highlight: "따뜻하고 안정적인 진행으로 신랑신부님의 이야기를 감동적으로 전달합니다.",
    profileUrl: "https://blog.naver.com/inusmusics/223845891681",
    styles: ["감성형", "아나운서형"],
    youtubeId: "_WitF1Nxugs",
    audioFile: "/audio/mc-idoyoung.mp3",
    profileCardImg: "/images/mc-idoyoung-card-v2.jpg",
  },
  {
    name: "석재선",
    role: "",
    tier: "SIGNATURE",
    desc: "10년+ 경력",
    image: "/images/mc-profile-3_33ff7a32.jpg",
    cardImage: "/images/mc-jaesun-headroom.jpg",
    reviewKeywords: ["깔끔한진행", "자연스러운강약조절", "집중도높은목소리톤", "세심한멘트진행", "자연스러운분위기리드", "몰입도높은진행"],
    tags: ["웨딩 사회 경력 10년+", "누적 진행 1,000회 이상"],
    highlight: "차분하면서도 격식 있는 진행으로 품격 있는 예식을 만들어드립니다.",
    profileUrl: "https://blog.naver.com/inusmusics/223822182933",
    styles: ["품격형", "아나운서형"],
    youtubeId: "PmtzbgT_PNw",
    audioFile: "/audio/mc-jaesun.mp3",
    profileCardImg: "/images/mc-jaesun-card.jpg",
  },
  {
    name: "이우영",
    role: "",
    tier: "SIGNATURE",
    desc: "10년+ 경력",
    image: "/images/mc-lee-wooyoung-new_fa27e84d.webp",
    reviewKeywords: ["유쾌한분위기리드", "깔끔한진행톤", "원하는분위기맞춤진행", "밝고편안한예식분위기", "돌발상황대응력", "안정감있는진행"],
    tags: ["웨딩 사회 경력 10년+", "누적 진행 1,000회 이상"],
    highlight: "편안한 아나운서 톤에 위트를 더해 완성도 높은 예식을 만드는 사회자입니다.",
    profileUrl: "https://blog.naver.com/inusmusics/220767962639",
    styles: ["아나운서형", "유쾌형"],
    youtubeId: "s8ixiiTzfvY",
    audioFile: "/audio/mc-wooyoung.mp3",
    profileCardImg: "/images/mc-wooyoung-card.jpg",
  },
  {
    name: "김선혁",
    role: "",
    tier: "BEST",
    desc: "5년+ 경력",
    image: "/images/host_sunhyuk_1ed704ab.jpg",
    reviewKeywords: ["젠틀하고깔끔한진행", "정확한딕션과전달력", "프로페셔널한진행", "정돈된목소리톤", "세심한예식준비", "센스있는분위기리드"],
    tags: ["웨딩 사회 경력 5년+", "누적 진행 500회 이상"],
    highlight: "깔끔하고 안정감 있는 진행력을 기반으로 다년간의 연극 경험에서 비롯된 탁월한 상황 대처 능력을 갖춘 사회자입니다.",
    profileUrl: "https://blog.naver.com/inusmusics/221025505211",
    styles: ["아나운서형"],
    youtubeId: "4Quvg9TIGAk",
    audioFile: "/audio/mc-sunhyuk.mp3",
    profileCardImg: "/images/mc-sunhyuk-card.jpg",
  },
  {
    name: "장윤태",
    role: "",
    tier: "PREMIUM",
    desc: "10년+ 경력",
    image: "/images/mc-yuntae2.jpg",
    reviewKeywords: ["프로페셔널한진행", "자연스럽고매끄러운진행", "센스있는분위기리드", "세심한멘트진행", "안정감있는진행톤", "몰입도높은진행"],
    tags: ["웨딩 사회 경력 10년+", "누적 진행 1,000회 이상"],
    highlight: "젠틀하고 품격 있는 진행으로 예식에 깊은 감동을 더합니다.",
    profileUrl: "https://blog.naver.com/inusmusics/223246261228",
    styles: ["품격형", "감성형"],
    youtubeId: "678oSi_riBg",
    audioFile: "/audio/mc-yuntae.mp3",
    profileCardImg: "/images/mc-yuntae-card.jpg",
  },
  {
    name: "길상우",
    role: "",
    tier: "BEST",
    desc: "5년+ 경력",
    image: "https://storage.googleapis.com/runable-templates/cli-uploads%2FeblzJGDjOG2vKrak7NizAO4MJKnCG921%2FPcvLRqLzT-JnfPrulzmCo%2Fmc-gilsangwoo.jpg",
    reviewKeywords: ["세심한예식준비", "정확한딕션과전달력", "프로페셔널한진행", "위트있는분위기리드", "안정감있는진행", "센스있는분위기리드"],
    tags: ["웨딩 사회 경력 5년+", "누적 진행 600회 이상"],
    highlight: "센스와 위트를 겸비한 진행력이 강점인 사회자입니다.",
    profileUrl: "https://blog.naver.com/inusmusics/220802942529",
    styles: ["유쾌형"],
    youtubeId: "0Ske676aw84",
    audioFile: "/audio/mc-gilsangwoo.mp3",
    profileCardImg: "",
  },
  {
    name: "최윤아",
    role: "",
    tier: "SIGNATURE",
    desc: "10년+ 경력",
    image: "/images/mc-yuna.jpg",
    cardImage: "/images/mc-yuna-headroom.jpg",
    reviewKeywords: ["정확한전달력", "깔끔한진행톤", "호텔웨딩분위기맞춤", "센스있는진행", "안정적인진행", "부드러운목소리"],
    tags: ["웨딩 사회 경력 10년+", "누적 진행 700회 이상"],
    highlight: "세련된 진행과 따뜻한 톤으로 순간의 가치를 빛내는 사회자입니다.",
    profileUrl: "https://blog.naver.com/inusmusics/224327229799",
    styles: ["감성형", "아나운서형"],
    youtubeId: "GA3NZ5GER5g",
    audioFile: "/audio/mc-yoona.mp3",
    profileCardImg: "",
  },
  {
    name: "고명준",
    role: "",
    tier: "PREMIUM",
    desc: "10년+ 경력",
    image: "/images/mc-myeongjun.jpg",
    cardImage: "/images/mc-myeongjun-headroom.jpg",
    reviewKeywords: ["밝고편안한예식분위기", "유쾌한분위기리드", "자연스러운분위기리드", "유연한상황대처", "몰입도높은진행", "감동적인멘트진행"],
    tags: ["웨딩 사회 경력 10년+", "누적 진행 1,000회 이상"],
    highlight: "밝은 에너지와 다정한 진행으로 예식의 분위기를 따뜻하게 이끄는 사회자입니다.",
    profileUrl: "https://blog.naver.com/inusmusics/224407344980",
    styles: ["유쾌형", "감성형"],
    youtubeId: "ljYtiqS5158",
    audioFile: "/audio/mc-myeongjun.mp3",
    profileCardImg: "",
  },
  {
    name: "이상운",
    role: "",
    tier: "BEST",
    desc: "5년+ 경력",
    image: "/images/mc-sangwoon.jpg",
    reviewKeywords: ["매력적인중저음보이스", "신뢰감있는목소리톤", "깔끔하고정돈된진행", "차분하고안정적인진행", "매끄러운예식리드", "편안하고자연스러운진행"],
    tags: ["웨딩 사회 경력 5년+", "누적 진행 500회 이상"],
    highlight: "편안하게 스며드는 중저음의 목소리와 세련된 진행으로 두 분의 소중한 순간을 더욱 깊이 있게 완성합니다.",
    profileUrl: "https://blog.naver.com/inusmusics/224413060093",
    styles: ["품격형", "감성형"],
    youtubeId: "ZUI46lW1TTs",
    audioFile: "/audio/mc-sangwoon.mp3",
    profileCardImg: "",
  },
  {
    name: "손진욱",
    role: "",
    tier: "BEST",
    desc: "5년+ 경력",
    image: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/szGhyZuWuLcNjQKb.webp",
    reviewKeywords: ["매력적인중저음보이스", "신뢰감있는목소리톤", "세련되고깔끔한진행", "차분하고안정적인진행", "자연스러운분위기조율", "매끄러운예식진행"],
    tags: ["웨딩 사회 경력 5년+", "누적 진행 500회 이상"],
    highlight: "매력적인 중저음 보이스와 세련된 진행으로 예식의 흐름을 안정감 있게 이끌어가는 사회자입니다.",
    profileUrl: "https://blog.naver.com/inusmusics/224418630247",
    styles: ["품격형", "아나운서형"],
    youtubeId: "RgUrMxApjPU",
    audioFile: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/cMMUGxQiWJMRRtWI.mp3",
    profileCardImg: "",
  },
];

const STYLE_FILTERS = ["전체", "품격형", "유쾌형", "감성형", "아나운서형"];

const STYLE_DESCRIPTIONS: Record<string, string> = {
  "품격형": "차분하고 격식 있는 분위기를 만드는 사회자입니다.",
  "유쾌형": "자연스럽고 유쾌한 텐션으로 하객 반응을 살리는 사회자입니다.",
  "감성형": "따뜻하고 포근한 톤으로 예식 전체에 감동을 더하는 사회자입니다.",
  "아나운서형": "정확한 발성과 안정적인 톤으로, 어떤 예식장에서도 흔들림 없이 깔끔한 식순 진행을 보여주는 사회자입니다.",
};

type MC = typeof MCS[0];

// 페이지 로드 시 프로필 HTML 파일 프리페치 + 이미지 프리로드
if (typeof window !== "undefined") {
  // 프로필 HTML 프리페치 (백그라운드 다운로드)
  const profileUrls = [
    "/profile-wooyoung.html",
    "/profile-sunhyuk.html",
    "/profile-seungbeom.html",
    "/profile-yuntae.html",
    "/profile-idoyoung.html",
    "/profile-jaesun.html",
    "/profile-minsu.html",
  ];
  profileUrls.forEach((url) => {
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = url;
    link.as = "document";
    document.head.appendChild(link);
  });

  // 프로필 카드 이미지 프리로드
  MCS.forEach((mc) => {
    if (mc.profileCardImg) {
      const img = new Image();
      img.src = mc.profileCardImg;
    }
  });
}

// iframe 모달 컴포넌트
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
    <div
      className="fixed inset-0 z-[300] flex flex-col"
      style={{ background: "#0b0b0b" }}
    >
      {/* 닫기 바 */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid rgba(214,177,107,0.2)", background: "rgba(11,11,11,0.98)" }}
      >
        <span
          className="text-sm tracking-widest"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: "#d6b16b" }}
        >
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
                animation: "spin 0.8s linear infinite",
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
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// 페이지 로드 시 모든 프로필 카드 이미지 프리로드
if (typeof window !== "undefined") {
  MCS.forEach((mc) => {
    if (mc.profileCardImg) {
      const img = new Image();
      img.src = mc.profileCardImg;
    }
  });
}

// 프로필 모달 컴포넌트
function ProfileModal({ mc, onClose, onOpenIframe }: { mc: MC; onClose: () => void; onOpenIframe: (url: string) => void }) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [showScrollHint, setShowScrollHint] = useState(true);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const checkScroll = () => {
      const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
      const scrollable = el.scrollHeight > el.clientHeight + 24;
      setShowScrollHint(scrollable && !atBottom);
    };

    checkScroll();
    el.addEventListener("scroll", checkScroll);
    const timer = setTimeout(checkScroll, 200);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      clearTimeout(timer);
    };
  }, [mc]);

  const tierColor = mc.tier === "SIGNATURE"
    ? { border: "border-[#c9a961]/60", text: "text-[#c9a961]", bg: "bg-black/40" }
    : mc.tier === "PREMIUM"
    ? { border: "border-[#d4b896]/60", text: "text-[#d4b896]", bg: "bg-[#d4b896]/10" }
    : { border: "border-[#5BB5A2]/60", text: "text-[#5BB5A2]", bg: "bg-[#5BB5A2]/10" };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6"
      style={{ background: "rgba(0,0,0,0.88)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden shadow-2xl"
        style={{
          animation: "fadeInUp 0.35s cubic-bezier(0.23,1,0.32,1)",
          maxHeight: "92vh",
          background: "linear-gradient(145deg, #161616 0%, #0d0d0d 100%)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "12px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-9 h-9 flex items-center justify-center rounded-full text-white hover:scale-110 transition-all duration-200"
          style={{ background: "rgba(0,0,0,0.7)", border: "1.5px solid rgba(255,255,255,0.3)", boxShadow: "0 2px 8px rgba(0,0,0,0.5)" }}
        >
          <X size={17} strokeWidth={2.5} />
        </button>

        {/* 스크롤 영역 */}
        <div ref={scrollRef} className="overflow-y-auto relative" style={{ maxHeight: "calc(92vh - 80px)" }}>
          {/* 위: 영상 or 프로필 카드 이미지 */}
          <div className="w-full">
            {mc.youtubeId ? (
              <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                <iframe
                  src={`https://www.youtube.com/embed/${mc.youtubeId}?autoplay=1&mute=0&rel=0&playsinline=1&modestbranding=1`}
                  title={`${mc.name} 진행 영상`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                  style={{ border: 0 }}
                />
              </div>
            ) : (
              <img
                src={mc.profileCardImg || mc.image}
                alt={`${mc.name} 프로필`}
                className="w-full block"
                onError={(e) => { const el = e.currentTarget; if (el.src !== mc.image) el.src = mc.image; }}
              />
            )}
          </div>

          {/* 영상 있는 경우 아래에 프로필 카드 이미지도 표시 */}
          {mc.youtubeId && mc.profileCardImg && (
            <div className="w-full" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <img
                src={mc.profileCardImg || mc.image}
                alt={`${mc.name} 프로필`}
                className="w-full block"
                onError={(e) => { const el = e.currentTarget; if (el.src !== mc.image) el.src = mc.image; }}
              />
            </div>
          )}
        </div>

        {/* 스크롤 유도 힌트 */}
        {showScrollHint && (
          <div
            className="absolute left-0 right-0 flex justify-center pointer-events-none"
            style={{
              bottom: "80px",
              background: "linear-gradient(to top, rgba(13,13,13,0.9) 20%, rgba(13,13,13,0))",
              paddingTop: "28px",
              paddingBottom: "10px",
            }}
          >
            <div
              className="flex items-center gap-1 text-[11px] sm:text-xs"
              style={{ color: "#d6b16b", animation: "mcScrollBounce 1.4s ease-in-out infinite" }}
            >
              <span>스크롤해서 더보기</span>
              <ChevronDown size={14} />
            </div>
          </div>
        )}

        {/* 리뷰 키워드 배지 - 항상 노출되는 고정 영역 */}
        {mc.reviewKeywords && mc.reviewKeywords.length > 0 && (
          <div
            className="px-4 py-3 flex flex-wrap items-center justify-center gap-2"
            style={{ borderTop: "1px solid rgba(214,177,107,0.12)", background: "rgba(214,177,107,0.04)", flexShrink: 0 }}
          >
            {mc.reviewKeywords.map((kw, i) => (
              <span
                key={i}
                className="text-[11px] sm:text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ color: "#d6b16b", background: "rgba(214,177,107,0.1)", border: "1px solid rgba(214,177,107,0.3)" }}
              >
                #{kw}
              </span>
            ))}
          </div>
        )}

        {/* 하단 고정 버튼 영역 */}
        <div className="px-4 py-3 flex flex-row gap-2" style={{ borderTop: "1px solid rgba(214,177,107,0.2)", background: "rgba(0,0,0,0.6)", flexShrink: 0 }}>
          {mc.name === "이우영" ? (
            <button
              onClick={() => onOpenIframe("/profile-wooyoung.html")}
              className="relative flex items-center justify-center gap-2 flex-1 py-3.5 overflow-hidden group transition-all duration-300"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "13px",
                letterSpacing: "0.2em",
                background: "linear-gradient(135deg, rgba(214,177,107,0.15) 0%, rgba(214,177,107,0.05) 100%)",
                border: "1px solid rgba(214,177,107,0.5)",
                color: "#d6b16b",
              }}
            >
              <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: "linear-gradient(135deg, rgba(214,177,107,0.3) 0%, rgba(214,177,107,0.1) 100%)" }} />
              <span className="relative" style={{ fontFamily: "'Noto Sans KR', sans-serif", fontSize: "13px", letterSpacing: "0.05em", fontWeight: 500 }}>사회자 프로필 자세히 보기</span>
              <ExternalLink size={13} className="relative" />
            </button>
          ) : (
            <a
              href={mc.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative flex items-center justify-center gap-2 flex-1 py-3.5 overflow-hidden group transition-all duration-300"
              style={{
                fontFamily: "'Noto Sans KR', sans-serif",
                fontSize: "13px",
                letterSpacing: "0.05em",
                fontWeight: 500,
                background: "linear-gradient(135deg, rgba(214,177,107,0.15) 0%, rgba(214,177,107,0.05) 100%)",
                border: "1px solid rgba(214,177,107,0.5)",
                color: "#d6b16b",
              }}
            >
              <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: "linear-gradient(135deg, rgba(214,177,107,0.3) 0%, rgba(214,177,107,0.1) 100%)" }} />
              <span className="relative">사회자 프로필 자세히 보기</span>
              <ExternalLink size={13} className="relative" />
            </a>
          )}
          <a
            href="https://pf.kakao.com/_wxovaM/chat"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 flex-1 py-3 text-white text-sm font-semibold tracking-wide transition-all duration-300 hover:opacity-90 rounded-sm"
            style={{ background: "#5BB5A2", fontFamily: "'Noto Sans KR', sans-serif" }}
          >
            💬 카카오 상담하기
          </a>
        </div>
      </div>
      <style>{`
        @keyframes mcScrollBounce {
          0%, 100% { transform: translateY(0); opacity: 0.6; }
          50% { transform: translateY(4px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default function McSection() {
  const anim1 = useScrollAnimation();
  const [activeFilter, setActiveFilter] = useState("전체");
  const [filteredMcs, setFilteredMcs] = useState(MCS);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    slidesToScroll: 1,
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedMc, setSelectedMc] = useState<MC | null>(null);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggleAudio = useCallback((mc: MC) => {
    const src = mc.audioFile;
    if (!src) return;

    if (playingAudio === mc.name) {
      // 같은 사회자 → 정지
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      setPlayingAudio(null);
    } else {
      // 다른 사회자 or 새로 재생
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      const audio = new Audio(src);
      audio.play().catch(() => {});
      audio.onended = () => setPlayingAudio(null);
      audioRef.current = audio;
      setPlayingAudio(mc.name);
    }
  }, [playingAudio]);

  const handleFilterChange = useCallback((filter: string) => {
    if (filter === activeFilter) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveFilter(filter);
      if (filter === "전체") {
        setFilteredMcs(MCS);
      } else {
        setFilteredMcs(MCS.filter((mc) => mc.styles.includes(filter)));
      }
      setSelectedIndex(0);
      setTimeout(() => setIsTransitioning(false), 50);
    }, 300);
  }, [activeFilter]);

  useEffect(() => {
    if (emblaApi) {
      emblaApi.reInit();
      emblaApi.scrollTo(0);
    }
  }, [filteredMcs, emblaApi]);

  // 기본 노출 6명 · 스타일 필터 선택 시 해당 스타일 전원 · "전체 보기"로 12인 전원
  const COLLAPSED_COUNT = 6;
  const canCollapse = activeFilter === "전체" && filteredMcs.length > COLLAPSED_COUNT;
  const visibleMcs = canCollapse && !expanded ? filteredMcs.slice(0, COLLAPSED_COUNT) : filteredMcs;

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <>
      <section id="mc" className="bg-[#0d0d0d] pt-16 pb-14 sm:pt-24 sm:pb-20 lg:pt-28 lg:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div ref={anim1.ref} className={`text-center mb-12 sm:mb-16 fade-up ${anim1.isVisible ? "visible" : ""}`}>
            <div className="mb-6 flex justify-center">
              {/* VOV 참여 유도 CTA — 그라데이션 테두리 + shimmer + 클릭 이동 */}
              <a
                href="/contest"
                className="vov-cta group relative inline-block max-w-full rounded-full p-[1.5px] no-underline"
                aria-label="VOTE ON VOICE 콘테스트 참여하기"
              >
                <span className="vov-cta-inner relative flex items-center gap-2 px-4 py-2.5 sm:px-5 rounded-full overflow-hidden">
                  <Crown size={15} className="shrink-0 vov-crown" style={{ color: "#d4b896" }} />
                  <span className="relative z-10 text-white/80 text-xs sm:text-sm leading-snug break-keep text-left">
                    사회자의 영상·음성을 확인하기 전,
                    <br className="sm:hidden" />
                    {" "}<span className="vov-word">VOTE ON VOICE</span>에 먼저 참여해 보세요.
                  </span>
                  <ArrowRight
                    size={14}
                    className="relative z-10 shrink-0 text-[#5BB5A2] transition-transform duration-300 group-hover:translate-x-1"
                  />
                  <span className="vov-shimmer" aria-hidden="true" />
                </span>
              </a>
            </div>

            <span
              className="text-[#d4b896] text-xs sm:text-sm tracking-[0.3em] uppercase"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              INUS MUSIC MCs
            </span>
            <h2
              className="mt-4 text-white text-2xl sm:text-3xl md:text-4xl"
              style={{ fontFamily: "'Noto Serif KR', serif", fontWeight: 700 }}
            >
              전문 사회자를 <span className="text-[#5BB5A2]">직접 선택</span>하세요
            </h2>
            <p className="mt-4 text-white/50 text-sm sm:text-base">
              고객님들이 가장 많이 선택한 TOP 사회자들입니다
            </p>

            <div className="relative mt-8 -mx-4 px-4 sm:mx-0 sm:px-0">
              <div className="flex overflow-x-auto no-scrollbar justify-start sm:justify-center gap-2 sm:gap-3 pb-2">
                {STYLE_FILTERS.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => handleFilterChange(filter)}
                    className={`flex-shrink-0 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm tracking-wider transition-all duration-300 border ${
                      activeFilter === filter
                        ? "bg-[#5BB5A2] border-[#5BB5A2] text-white shadow-lg shadow-[#5BB5A2]/20"
                        : "bg-transparent border-white/20 text-white/60 hover:border-[#5BB5A2]/50 hover:text-white/90"
                    }`}
                    style={{ fontFamily: "'Noto Sans KR', sans-serif" }}
                  >
                    {filter}
                  </button>
                ))}
              </div>
              {/* 모바일 가로 스크롤 힌트 - 오른쪽 끝 페이드 */}
              <div
                className="sm:hidden pointer-events-none absolute top-0 right-0 h-full w-10"
                style={{ background: "linear-gradient(90deg, transparent 0%, #0d0d0d 90%)" }}
              />
            </div>

            <div
              className={`mt-4 flex justify-center transition-all duration-400 ${
                activeFilter !== "전체" && STYLE_DESCRIPTIONS[activeFilter]
                  ? "opacity-100 translate-y-0 max-h-20"
                  : "opacity-0 -translate-y-1 max-h-0 overflow-hidden"
              }`}
            >
              <p
                className="text-white/80 text-[13px] sm:text-sm leading-relaxed max-w-md px-5 py-2.5 rounded-2xl text-center break-keep"
                style={{
                  fontFamily: "'Noto Sans KR', sans-serif",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(91,181,162,0.25)",
                }}
              >
                {STYLE_DESCRIPTIONS[activeFilter] || ""}
              </p>
            </div>

            {/* 예식일 기준 예약 가능 사회자 조회 CTA — 골드 solid (VOV 배지와 역할 분리: 여긴 전환 직전 행동) */}
            <div className="flex justify-center mt-5 sm:mt-6">
              <a href="/schedule" className="mc-sched-cta group">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="shrink-0"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                {/* 아주 좁은 화면(<340px)에서만 쉼표 뒤에서 깔끔하게 2줄로 나눔 */}
                <span className="text-center leading-snug break-keep">
                  <span className="whitespace-nowrap">우리 예식일,</span>
                  <br className="min-[340px]:hidden" />
                  {" "}
                  <span className="whitespace-nowrap">가능한 사회자 보기</span>
                </span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            </div>
          </div>

          {/* Grid Layout */}
          <div className="flex flex-wrap justify-start lg:justify-center gap-4 sm:gap-6">
            {visibleMcs.map((mc, mcIndex) => (
              <div
                key={mc.name}
                className="group relative bg-[#161616] rounded-sm transition-all duration-500 cursor-pointer flex flex-col hover:-translate-y-1 w-[calc(50%-8px)] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
                style={{
                  border: "1px solid rgba(212,184,150,0.18)",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(212,184,150,0.50)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 36px rgba(0,0,0,0.55), 0 0 18px rgba(212,184,150,0.07)";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(212,184,150,0.18)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 20px rgba(0,0,0,0.4)";
                }}
                onClick={() => {
                  const profileMap: Record<string, string> = {
                    "이우영": "/profile-wooyoung.html",
                    "김선혁": "/profile-sunhyuk.html",
                    "고승범": "/profile-seungbeom.html",
                    "장윤태": "/profile-yuntae.html",
                    "이도영": "/profile-idoyoung.html",
                    "석재선": "/profile-jaesun.html",
                    "김민수": "/profile-minsu.html",
                    "길상우": "/profile-gilsangwoo.html",
                    "최윤아": "/profile-yuna.html",
                    "고명준": "/profile-myeongjun.html",
                    "이상운": "/profile-sangwoon.html",
                    "손진욱": "/profile-sonjinwook.html",
                  };
                  if (profileMap[mc.name]) setIframeUrl(profileMap[mc.name]);
                  else setSelectedMc(mc);
                }}
              >
                {/* Profile Image */}
                <div className="relative h-[250px] sm:h-[320px]" style={{ overflow: "visible" }}>
                  {/* 이미지 클립 컨테이너 */}
                  <div className="absolute inset-0 overflow-hidden rounded-t-sm">
                    {mc.image ? (
                      <picture>
                        {(mc as any).cardImage && (
                          <source media="(max-width: 639px)" srcSet={(mc as any).cardImage} />
                        )}
                        <img
                          src={mc.image}
                          alt={mc.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        />
                      </picture>
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center"
                        style={{ background: "linear-gradient(160deg, #1a1a1a 0%, #111 100%)" }}
                      >
                        <div
                          className="w-20 h-20 rounded-full flex items-center justify-center mb-3"
                          style={{ background: "rgba(212,184,150,0.1)", border: "1px solid rgba(212,184,150,0.25)" }}
                        >
                          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="rgba(212,184,150,0.5)" strokeWidth="1.5">
                            <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                          </svg>
                        </div>
                        <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "11px", letterSpacing: "0.25em", color: "rgba(212,184,150,0.4)" }}>PROFILE</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#161616] via-[#161616]/30 to-transparent" />
                  </div>



                  <div className="absolute top-3 left-3 max-w-[62%]">
                    {mc.tier === "SIGNATURE" ? (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 text-[8.5px] sm:text-[10px] tracking-[0.08em] sm:tracking-[0.2em] uppercase whitespace-nowrap"
                        style={{
                          fontFamily: "'Cormorant Garamond', serif",
                          background: "linear-gradient(135deg, #0a0a0a 0%, #000000 100%)",
                          border: "1px solid #c9a961",
                          color: "#c9a961",
                          fontWeight: 700,
                          boxShadow: "0 2px 14px rgba(201,169,97,0.3), inset 0 1px 0 rgba(201,169,97,0.15)",
                        }}
                      >
                        <Crown size={10} className="shrink-0" style={{ color: "#c9a961" }} />
                        SIGNATURE
                      </span>
                    ) : mc.tier === "PREMIUM" ? (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-1 sm:px-3 sm:py-1.5 text-[8.5px] sm:text-[10px] tracking-[0.05em] sm:tracking-[0.25em] uppercase whitespace-nowrap"
                        style={{
                          fontFamily: "'Cormorant Garamond', serif",
                          background: "linear-gradient(135deg, rgba(212,184,150,0.95) 0%, rgba(190,155,110,0.95) 100%)",
                          color: "#1a1a1a",
                          fontWeight: 700,
                          boxShadow: "0 2px 12px rgba(212,184,150,0.35)",
                        }}
                      >
                        ✦ PREMIUM
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-[10px] tracking-[0.25em] uppercase"
                        style={{
                          fontFamily: "'Cormorant Garamond', serif",
                          background: "rgba(11,11,11,0.80)",
                          border: "1px solid rgba(212,184,150,0.45)",
                          color: "#d4b896",
                          backdropFilter: "blur(8px)",
                        }}
                      >
                        BEST
                      </span>
                    )}
                  </div>



                  {/* 소리 재생 버튼 - audioFile 있는 경우만 표시 */}
                  {mc.audioFile && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleAudio(mc);
                      }}
                      className="absolute top-3 right-3 z-20 flex items-center justify-center w-9 h-9 rounded-full transition-all duration-300"
                      style={{
                        overflow: "visible",
                        background: playingAudio === mc.name ? "rgba(91,181,162,0.9)" : "rgba(11,11,11,0.75)",
                        border: playingAudio === mc.name ? "1px solid #5BB5A2" : "1px solid rgba(255,255,255,0.2)",
                        backdropFilter: "blur(8px)",
                      }}
                      title="목소리 듣기"
                    >
                      {/* 첫 번째 카드 툴팁 */}
                      {mcIndex === 0 && playingAudio !== mc.name && (
                        <div
                          style={{
                            position: "absolute",
                            bottom: "calc(100% + 10px)",
                            right: "-4px",
                            background: "rgba(8,8,8,0.88)",
                            backdropFilter: "blur(20px)",
                            WebkitBackdropFilter: "blur(20px)",
                            borderRadius: "6px",
                            padding: "7px 12px",
                            whiteSpace: "nowrap",
                            border: "1px solid rgba(212,184,150,0.25)",
                            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                            pointerEvents: "none",
                            zIndex: 50,
                            animation: "tooltipFadeIn 0.4s cubic-bezier(0.23,1,0.32,1) both",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <span style={{ color: "#d4b896", fontSize: "10px" }}>▶</span>
                          <span style={{ fontFamily: "'Noto Sans KR', sans-serif", fontSize: "11px", color: "rgba(255,255,255,0.80)", letterSpacing: "0.02em" }}>클릭하면 목소리를 들을 수 있어요</span>
                          {/* 말풍선 꼬리 */}
                          <div style={{
                            position: "absolute",
                            top: "100%",
                            right: "16px",
                            width: 0,
                            height: 0,
                            borderLeft: "5px solid transparent",
                            borderRight: "5px solid transparent",
                            borderTop: "5px solid rgba(8,8,8,0.88)",
                          }} />
                        </div>
                      )}
                      {playingAudio === mc.name ? (
                        /* 파동 애니메이션 */
                        <div className="flex items-end gap-[2px] h-4">
                          {[1,2,3,4].map((i) => (
                            <div
                              key={i}
                              className="w-[3px] rounded-full bg-white"
                              style={{
                                animation: `wave ${0.4 + i * 0.1}s ease-in-out infinite alternate`,
                                height: `${8 + i * 3}px`,
                              }}
                            />
                          ))}
                        </div>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-white/80 ml-0.5">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                      )}
                    </button>
                  )}



                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                    {/* 스타일 태그 - 한 줄 고정 */}
                    <div className="flex flex-nowrap gap-1 mb-2 overflow-hidden">
                      {mc.styles.slice(0, 3).map((style) => (
                        <span
                          key={style}
                          className="inline-flex items-center flex-shrink-0 px-1.5 py-0.5"
                          style={{
                            fontFamily: "'Noto Sans KR', sans-serif",
                            fontSize: "9px",
                            letterSpacing: "0.02em",
                            background: "rgba(11,11,11,0.75)",
                            border: "1px solid rgba(214,177,107,0.4)",
                            color: "#d4b896",
                            backdropFilter: "blur(4px)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {style}
                        </span>
                      ))}
                    </div>
                    <h3
                      className="text-white text-lg sm:text-xl font-bold"
                      style={{ fontFamily: "'Noto Serif KR', serif" }}
                    >
                      {mc.name}
                    </h3>
                    <p className="text-white/50 text-xs sm:text-sm mt-0.5">{mc.desc}</p>
                  </div>
                </div>

                {/* Info */}
                <div className="p-3 sm:p-4 flex flex-col flex-1">
                  <p className="text-white/60 text-xs sm:text-sm leading-relaxed mb-3">
                    {mc.highlight}
                  </p>

                  <div className="space-y-1.5 mb-4 flex-1">
                    {mc.tags.slice(0, 2).map((tag, j) => (
                      <div key={j} className="flex items-center gap-2 text-white/50 text-xs">
                        <span className="w-0.5 h-0.5 rounded-full bg-[#5BB5A2] flex-shrink-0" />
                        {tag}
                      </div>
                    ))}
                  </div>

                  {/* 프로필 버튼 */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const profileMap: Record<string, string> = {
                        "이우영": "/profile-wooyoung.html",
                        "김선혁": "/profile-sunhyuk.html",
                        "고승범": "/profile-seungbeom.html",
                        "장윤태": "/profile-yuntae.html",
                        "이도영": "/profile-idoyoung.html",
                        "석재선": "/profile-jaesun.html",
                        "김민수": "/profile-minsu.html",
                        "길상우": "/profile-gilsangwoo.html",
                        "최윤아": "/profile-yuna.html",
                        "고명준": "/profile-myeongjun.html",
                        "이상운": "/profile-sangwoon.html",
                        "손진욱": "/profile-sonjinwook.html",
                      };
                      if (profileMap[mc.name]) setIframeUrl(profileMap[mc.name]);
                      else setSelectedMc(mc);
                    }}
                    className="mt-auto relative flex items-center justify-center gap-2 w-full py-3 overflow-hidden group transition-all duration-300 hover:-translate-y-0.5"
                    style={{
                      fontFamily: "'Noto Sans KR', sans-serif",
                      fontSize: "12px",
                      letterSpacing: "0.05em",
                      fontWeight: 500,
                      background: "linear-gradient(135deg, rgba(212,184,150,0.12) 0%, rgba(212,184,150,0.04) 100%)",
                      border: "1px solid rgba(212,184,150,0.40)",
                      color: "#d4b896",
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLButtonElement).style.background = "linear-gradient(135deg, rgba(212,184,150,0.28) 0%, rgba(212,184,150,0.12) 100%)";
                      (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(212,184,150,0.70)";
                      (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 16px rgba(212,184,150,0.15)";
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLButtonElement).style.background = "linear-gradient(135deg, rgba(212,184,150,0.12) 0%, rgba(212,184,150,0.04) 100%)";
                      (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(212,184,150,0.40)";
                      (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
                    }}
                  >
                    <span className="relative">프로필 보기</span>
                    <svg className="relative transition-transform duration-300 group-hover:translate-x-0.5" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {canCollapse && (
            <div className="flex justify-center mt-7 sm:mt-9">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 text-[13px] sm:text-sm transition-colors duration-300 hover:bg-[#d4b896]/10"
                style={{
                  fontFamily: "'Noto Sans KR', sans-serif",
                  border: "1px solid rgba(212,184,150,0.45)",
                  color: "#d4b896",
                  letterSpacing: "0.04em",
                }}
              >
                {expanded
                  ? "사회자 접기"
                  : `나머지 ${filteredMcs.length - COLLAPSED_COUNT}인 전원 보기`}
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className={`transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
            </div>
          )}

        </div>
      </section>

      {/* 프로필 모달 */}
      {selectedMc && (
        <ProfileModal
          mc={selectedMc}
          onClose={() => setSelectedMc(null)}
          onOpenIframe={(url) => { setSelectedMc(null); setIframeUrl(url); }}
        />
      )}

      {/* iframe 풀페이지 프로필 모달 */}
      {iframeUrl && (
        <IframeModal url={iframeUrl} onClose={() => setIframeUrl(null)} />
      )}

      {/* VOV CTA 배지 스타일 */}
      <style>{`
        @keyframes vovBorderFlow {
          0%   { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes vovGlowPulse {
          0%, 100% { box-shadow: 0 0 0 rgba(91,181,162,0.0), 0 0 12px rgba(212,184,150,0.18); }
          50%      { box-shadow: 0 0 18px rgba(91,181,162,0.35), 0 0 26px rgba(212,184,150,0.30); }
        }
        @keyframes vovShimmer {
          0%   { transform: translateX(-130%) skewX(-18deg); }
          55%  { transform: translateX(230%) skewX(-18deg); }
          100% { transform: translateX(230%) skewX(-18deg); }
        }
        /* 스케줄 조회 CTA — 골드 solid, 애니메이션 없이 색 대비로 시선 확보 */
        .mc-sched-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 14px 26px;
          border-radius: 6px;
          background: linear-gradient(135deg, #e0c188 0%, #cba55f 100%);
          color: #14100a;
          font-size: 14px;
          font-weight: 800;
          font-family: 'Noto Sans KR', sans-serif;
          letter-spacing: 0.01em;
          text-decoration: none;
          border: 1px solid rgba(255,255,255,0.18);
          box-shadow: 0 6px 20px rgba(203,165,95,0.28);
          transition: transform 0.25s cubic-bezier(0.23,1,0.32,1), box-shadow 0.25s ease, background 0.25s ease;
        }
        .mc-sched-cta:hover {
          background: linear-gradient(135deg, #ecd09a 0%, #d9b46e 100%);
          box-shadow: 0 10px 28px rgba(203,165,95,0.42);
          transform: translateY(-2px);
        }
        .mc-sched-cta:active { transform: translateY(0); }
        @media (max-width: 400px) {
          .mc-sched-cta { padding: 13px 20px; font-size: 13px; gap: 7px; }
        }

        @keyframes vovCrownBob {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50%      { transform: translateY(-2px) rotate(-6deg); }
        }

        .vov-cta {
          background: linear-gradient(90deg, #d4b896, #5BB5A2, #d4b896, #5BB5A2);
          background-size: 200% 100%;
          animation: vovBorderFlow 4s linear infinite, vovGlowPulse 2.8s ease-in-out infinite;
          transition: transform 0.3s cubic-bezier(0.23,1,0.32,1);
        }
        .vov-cta:hover { transform: translateY(-2px) scale(1.02); }

        .vov-cta-inner {
          background: linear-gradient(135deg, #131313 0%, #0d0d0d 100%);
          border-radius: 9999px;
        }

        .vov-word {
          color: #5BB5A2;
          font-weight: 700;
          letter-spacing: 0.04em;
        }

        .vov-crown { animation: vovCrownBob 2.4s ease-in-out infinite; }

        .vov-shimmer {
          position: absolute;
          top: 0;
          left: 0;
          width: 45%;
          height: 100%;
          pointer-events: none;
          background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 50%, rgba(255,255,255,0) 100%);
          animation: vovShimmer 3.4s ease-in-out infinite;
          z-index: 5;
        }

        @media (prefers-reduced-motion: reduce) {
          .vov-cta, .vov-crown, .vov-shimmer { animation: none !important; }
        }
      `}</style>
    </>
  );
}
