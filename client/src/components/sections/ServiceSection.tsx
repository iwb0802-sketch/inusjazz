import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Music, Mic, Theater, MicVocal, Package, Smartphone, AudioWaveform, Clapperboard } from "lucide-react";

const EXTRAS: { icon: any; label: string; href: string; isNew?: boolean }[] = [
  { icon: Music, label: "클래식 연주", href: "https://inusclassic.kr/" },
  { icon: Mic, label: "재즈 연주", href: "https://inusjazz.kr/" },
  { icon: MicVocal, label: "축가", href: "https://inusmusic.kr/" },
  { icon: Theater, label: "뮤지컬 웨딩", href: "https://inusmw.kr/" },
  { icon: Smartphone, label: "모바일 청첩장", href: "https://inuscard.com" },
  { icon: AudioWaveform, label: "음원편집", href: "/audio", isNew: true },
  { icon: Clapperboard, label: "식전영상제작", href: "https://www.inusmusic.com/prewedding-video", isNew: true },
  { icon: Package, label: "완성 패키지", href: "https://www.inusmusic.com/package" },
];

export default function ServiceSection() {
  const anim1 = useScrollAnimation();
  const anim3 = useScrollAnimation();

  return (
    <section id="service" className="bg-[#F7F5F0] py-24 sm:py-32 lg:py-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div ref={anim1.ref} className={`text-center mb-16 fade-up ${anim1.isVisible ? "visible" : ""}`}>
          <span
            className="lbl text-[#d4b896] uppercase"
          >
            EXTRA OPTIONS
          </span>
          <h2
            className="t2 mt-4 text-[#1C1B19]"
          >
            추가 <span className="text-[#d4b896]">옵션 서비스</span>
          </h2>
        </div>

        {/* Extra Options */}
        <div ref={anim3.ref} className={`fade-up ${anim3.isVisible ? "visible" : ""}`}>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
            {EXTRAS.map((item, i) => {
              const Icon = item.icon;
              const content = (
                <>
                  {/* 상단 골드 라인 */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-400"
                    style={{ background: "rgba(240,239,233,0.10)" }}
                  />
                  {item.isNew && (
                    <span
                      className="t8 absolute top-2 right-2 px-1.5 py-[3px] rounded-full"
                      style={{ background: "#5BBCB4", color: "#0d0e12", boxShadow: "none" }}
                    >
                      NEW
                    </span>
                  )}
                  <div className="w-10 h-10 mx-auto mb-3 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                    style={{
                      background: item.isNew
                        ? "rgba(91,188,180,0.12)"
                        : "#F7F5F0",
                      border: item.isNew ? "1px solid rgb(222,217,206)" : "1px solid rgb(222,217,206)",
                    }}>
                    <Icon size={18} style={{ color: item.isNew ? "#5BBCB4" : "#C9A96E" }} />
                  </div>
                  <p className="t7 text-[#333] break-keep">{item.label}</p>
                </>
              );

              const cardStyle = item.isNew
                ? {
                    border: "1px solid #DED9CE",
                    boxShadow: "none",
                  }
                : {
                    border: "1px solid #DED9CE",
                    boxShadow: "none",
                  };

              if (item.href) {
                return (
                  <a
                    key={i}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative overflow-hidden bg-white rounded-sm p-5 text-center transition-all duration-400 hover:-translate-y-0.5"
                    style={cardStyle}
                    onMouseEnter={(e) => {
                      const t = e.currentTarget as HTMLAnchorElement;
                      t.style.border = item.isNew ? "1px solid #DED9CE" : "1px solid #5BBCB4";
                      t.style.boxShadow = item.isNew ? "none" : "none";
                    }}
                    onMouseLeave={(e) => {
                      const t = e.currentTarget as HTMLAnchorElement;
                      t.style.border = item.isNew ? "1px solid #DED9CE" : "1px solid #DED9CE";
                      t.style.boxShadow = item.isNew ? "none" : "none";
                    }}
                  >
                    {content}
                  </a>
                );
              }

              return (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-white rounded-sm p-5 text-center transition-all duration-400 hover:-translate-y-0.5"
                  style={cardStyle}
                >
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
