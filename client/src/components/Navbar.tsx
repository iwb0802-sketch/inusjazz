import { useState, useEffect, useRef } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import BrandLogo from "@/components/brand/BrandLogo";
import { MyWeddingButton, MyWeddingCard } from "@/components/brand/MyWeddingNav";

const NAV_LINKS = [
  { label: "사회자", href: "#mc" },
  { label: "후기", href: "#review" },
  { label: "가격", href: "#pricing" },
  { label: "혜택", href: "#event" },
  { label: "패키지", href: "#package" },
  { label: "FAQ", href: "#qna" },
];

const SERVICE_LINKS: { label: string; href: string; isNew?: boolean }[] = [
  { label: "메인홈페이지", href: "https://www.inusmusic.com/" },
  { label: "클래식 연주", href: "https://inusclassic.kr/" },
  { label: "재즈 연주", href: "https://inusjazz.kr/" },
  { label: "축가", href: "https://inusmusic.kr/" },
  { label: "뮤지컬 웨딩", href: "https://inusmw.kr/" },
  { label: "모바일 청첩장", href: "https://inuscard.com" },
  { label: "음원편집", href: "/audio", isNew: true },
  { label: "식전영상제작", href: "https://www.inusmusic.com/prewedding-video", isNew: true },
  { label: "완성 패키지", href: "https://www.inusmusic.com/package" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showPulse, setShowPulse] = useState(true);
  const [serviceOpen, setServiceOpen] = useState(false);
  const [mobileServiceOpen, setMobileServiceOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowPulse(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 드롭다운 외부 클릭 또는 스크롤 시 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServiceOpen(false);
      }
    };
    const handleScroll = () => setServiceOpen(false);
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#0D0E12]/95 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <a href="#hero" className="tx-y flex items-center gap-2">
            <BrandLogo service="Wedding MC" hideServiceOnMobile onPhoto />
          </a>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-4 xl:gap-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="b3 text-[#F0EFE9] hover:text-[#F0EFE9] transition-colors duration-300"
              >
                {link.label}
              </a>
            ))}

            {/* 서비스 드롭다운 */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setServiceOpen(!serviceOpen)}
                className="b3 flex items-center gap-1 text-[#F0EFE9] hover:text-[#F0EFE9] transition-colors duration-300"
              >
                서비스
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-300 ${serviceOpen ? "rotate-180" : ""}`}
                />
              </button>

              {/* 드롭다운 패널 */}
              <div
                className={`absolute top-full right-0 mt-2 w-44 bg-[#16171C] border border-[rgba(240,239,233,0.10)] rounded-sm shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-all duration-200 origin-top ${
                  serviceOpen
                    ? "opacity-100 scale-y-100 pointer-events-auto"
                    : "opacity-0 scale-y-95 pointer-events-none"
                }`}
              >
                {SERVICE_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setServiceOpen(false)}
                    className="b3 flex items-center gap-1.5 px-4 py-3 text-[#F0EFE9] hover:text-[#F0EFE9] hover:bg-white/5 transition-colors duration-200 border-b border-[rgba(240,239,233,0.10)] last:border-0"
                  >
                    <span>{item.label}</span>
                    {item.isNew && (
                      <span
                        className="t8 px-1.5 py-[3px] rounded-full"
                        style={{ background: "#5BBCB4", color: "#0D0E12" }}
                      >
                        NEW
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>

            <MyWeddingButton />

            <a
              href="https://pf.kakao.com/_wxovaM/chat"
              target="_blank"
              rel="noopener noreferrer"
              className="b1 ml-4 px-5 py-2.5 bg-[#5BBCB4]  rounded-sm hover:bg-[#4da393] transition-colors duration-300 text-[#0D0E12]"
            >
              상담하기
            </a>
          </div>

          {/* Mobile Hamburger */}
          <button
            className={`lg:hidden relative p-[11px] rounded-full bg-[#5BBCB4]/90 text-[#F0EFE9] transition-all duration-300 ${showPulse ? "animate-[hamburger-pulse_1s_ease-in-out_3]" : ""}`}
            onClick={() => {
              const next = !mobileOpen;
              setMobileOpen(next);
              setShowPulse(false);
              window.dispatchEvent(new Event(next ? "mobile-menu-open" : "mobile-menu-close"));
            }}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`lg:hidden transition-all duration-500 ${
          mobileOpen ? "max-h-[80vh] opacity-100 overflow-y-auto" : "max-h-0 opacity-0 overflow-hidden"
        }`}
      >
        <div className="bg-[#0D0E12] px-4 pb-6 pt-2 space-y-1">
          <MyWeddingCard />
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => {
                setMobileOpen(false);
                window.dispatchEvent(new Event("mobile-menu-close"));
              }}
              className="b3 block py-3 min-h-[44px] text-[#F0EFE9] hover:text-[#F0EFE9] transition-colors border-b border-[rgba(240,239,233,0.10)]"
            >
              {link.label}
            </a>
          ))}

          {/* 모바일 서비스 아코디언 */}
          <div className="border-b border-[rgba(240,239,233,0.10)]">
            <button
              onClick={() => setMobileServiceOpen(!mobileServiceOpen)}
              className="b3 flex items-center justify-between w-full py-3 text-[#F0EFE9] hover:text-[#F0EFE9] transition-colors"
            >
              서비스
              <ChevronDown
                size={14}
                className={`transition-transform duration-300 ${mobileServiceOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ${
                mobileServiceOpen ? "max-h-96" : "max-h-0"
              }`}
            >
              {SERVICE_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="b3 flex items-center gap-1.5 pl-4 py-2.5 min-h-[44px] text-[#F0EFE9] hover:text-[#F0EFE9] transition-colors"
                >
                  <span>{item.label}</span>
                  {item.isNew && (
                    <span
                      className="t8 px-1.5 py-[3px] rounded-full"
                      style={{ background: "#5BBCB4", color: "#0D0E12" }}
                    >
                      NEW
                    </span>
                  )}
                </a>
              ))}
            </div>
          </div>

          <a
            href="https://pf.kakao.com/_wxovaM/chat"
            target="_blank"
            rel="noopener noreferrer"
            className="b1 block mt-4 text-center py-3 bg-[#5BBCB4]  rounded-sm text-[#0D0E12]"
          >
            카카오톡 상담
          </a>
        </div>
      </div>
    </nav>
  );
}
