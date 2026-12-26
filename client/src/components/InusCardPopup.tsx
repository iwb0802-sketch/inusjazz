import { useEffect, useState } from "react";
import { X, ChevronDown, ChevronUp } from "lucide-react";

const POPUP_IMG = "/images/popup-inuscard.webp";
const INUSCARD_URL = "https://inuscard.com";
const STORAGE_KEY = "inuscard_popup_closed_v2";

export default function InusCardPopup() {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  // 히어로 영역을 지나면 숨김 — 스크롤 중 본문(VOV 배지 등)을 가리지 않도록
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const closed = localStorage.getItem(STORAGE_KEY);
    if (closed) {
      const closedDate = new Date(closed);
      const now = new Date();
      const isSameDay =
        closedDate.getFullYear() === now.getFullYear() &&
        closedDate.getMonth() === now.getMonth() &&
        closedDate.getDate() === now.getDate();
      if (isSameDay) return;
    }
    const timer = setTimeout(() => setVisible(true), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.4);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // 첫 화면을 벗어나면 펼쳐진 카드는 접어둔다
  useEffect(() => {
    if (pastHero && expanded) setExpanded(false);
  }, [pastHero, expanded]);

  const handleClose = () => {
    setExpanded(false);
    setTimeout(() => setVisible(false), 200);
  };

  const handleCloseTodayOff = () => {
    localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    handleClose();
  };

  if (!visible) return null;

  return (
    <div
      className={`inus-card-pop fixed top-20 left-4 sm:left-6 z-[100] transition-all duration-300 ${
        pastHero ? "opacity-0 -translate-y-2 pointer-events-none invisible" : "opacity-100 translate-y-0"
      }`}
      aria-hidden={pastHero}
      style={{ animation: "fadeInUp 0.4s cubic-bezier(0.23,1,0.32,1)" }}
    >
      {/* 미니 토글 버튼 */}
      <div className="flex items-center gap-2 mb-2">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="t8 flex items-center gap-2 pl-3.5 pr-2.5 py-2 rounded-full border border-[rgba(240,239,233,0.10)] bg-[#0D0E12]/90 text-[#F0EFE9] backdrop-blur transition hover:border-[#5BBCB4]/80 hover:bg-[#0D0E12]"
        >
          <span className="lbl text-[#5BBCB4] uppercase">NEW</span>
          <span>모바일 청첩장</span>
          {expanded
            ? <ChevronUp size={12} className="text-[#5BBCB4]/85" />
            : <ChevronDown size={12} className="text-[#5BBCB4]/85" />
          }
        </button>
        <button
          type="button"
          onClick={handleClose}
          className="relative after:content-[''] after:absolute after:-inset-1 w-7 h-7 flex items-center justify-center rounded-full border border-[rgba(240,239,233,0.10)] bg-[#0D0E12]/80 text-[rgba(240,239,233,0.80)] hover:text-[#F0EFE9] transition-colors backdrop-blur"
        >
          <X size={12} />
        </button>
      </div>

      {/* 펼쳐진 카드 */}
      <div
        className={`transition-all duration-300 ease-out origin-top-left ${
          expanded ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none max-h-0 overflow-hidden"
        }`}
      >
        <div
          className="rounded-2xl border border-[rgba(240,239,233,0.10)] bg-[#0D0E12] shadow-[0_8px_24px_rgba(0,0,0,0.25)]  overflow-y-auto"
          style={{ width: "min(340px, calc(100vw - 2rem))", maxHeight: "calc(100dvh - 7rem)" }}
        >
          {/* 헤더 */}
          <div className="px-5 pt-5 pb-4 border-b border-[rgba(240,239,233,0.10)]">
            <p className="lbl lbl-mb uppercase text-[#5BBCB4] mb-1.5">Mobile Invitation</p>
            <h3 className="t3 text-[#F0EFE9]">
              이너스뮤직 모바일 청첩장
            </h3>
            <p className="t7 mt-1.5 text-[rgba(240,239,233,0.80)]">
              예약 고객님께 제작을 지원해 드립니다.
            </p>
          </div>

          {/* 혜택 안내 */}
          <div className="px-5 py-4 space-y-2.5">
            {[
              "이너스뮤직 예약 고객님 전용 혜택",
              "감성적인 모바일 청첩장 제작 지원",
              "카카오톡 공유 · URL 발송 지원",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5BBCB4]" />
                <p className="t7 text-[#F0EFE9]/85">{item}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="px-5 pb-5 space-y-3">
            {/* 참고 이미지 */}
            <a href={INUSCARD_URL} target="_blank" rel="noopener noreferrer" className="block">
              <img
                src={POPUP_IMG}
                alt="모바일 청첩장 미리보기"
                className="w-full rounded-lg border border-[rgba(240,239,233,0.10)] object-contain"
                style={{ maxHeight: "320px" }}
              />
            </a>
            <a
              href={INUSCARD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="b1 block w-full py-3 text-center rounded-lg border border-[#5BBCB4] bg-[#5BBCB4]  transition hover:bg-[#5BBCB4]/85 hover:border-[#5BBCB4] text-[#0D0E12]"
            >
              모바일 청첩장 보러가기
            </a>
          </div>

          {/* 하단 */}
          <div className="t7 flex justify-between px-5 pb-4 text-[rgba(240,239,233,0.80)]">
            <button type="button" onClick={handleCloseTodayOff} className="relative after:content-[''] after:absolute after:-inset-y-2.5 after:-inset-x-1 hover:text-[#F0EFE9] transition-colors">
              오늘 하루 보지 않기
            </button>
            <button type="button" onClick={handleClose} className="relative after:content-[''] after:absolute after:-inset-y-2.5 after:-inset-x-1 hover:text-[#F0EFE9] transition-colors">
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
