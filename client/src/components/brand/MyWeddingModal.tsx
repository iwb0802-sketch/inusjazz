import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { createRoot, type Root } from "react-dom/client";
import { ExternalLink, X } from "lucide-react";
import "./mywedding.css";

/** "나의 예식 준비 현황"을 새 탭 대신 모달 팝업(iframe)으로 띄운다. 6개 사이트 공통. */
const PAGE_URL = "https://www.inusmc.co.kr/mywedding";
const TITLE = "나의 예식 준비 현황";

function MyWeddingModal({ onClose }: { onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [dashboard, setDashboard] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = document.body.style.overflow;
    const prevHtmlOverflow = html.style.overflow;
    document.body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); return; }
      if (e.key !== "Tab") return;
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),iframe");
      if (!nodes || !nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prevOverflow;
      html.style.overflow = prevHtmlOverflow;
      prevFocus?.focus?.();
    };
  }, [onClose]);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== "https://www.inusmc.co.kr" || event.source !== frameRef.current?.contentWindow || event.data?.type !== "inus-wedding-layout" || typeof event.data.dashboard !== "boolean") return;
      setDashboard(event.data.dashboard);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  return (
    <div className="mwm-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`mwm-dialog${dashboard ? " mwm-dialog-dashboard" : ""}`} role="dialog" aria-modal="true" aria-label={TITLE} ref={dialogRef}>
        <div className="mwm-bar">
          <span className="mwm-title">{TITLE}</span>
          <a className="mwm-newtab" href={PAGE_URL} target="_blank" rel="noopener noreferrer" aria-label="새 창에서 열기">
            <ExternalLink size={15} aria-hidden="true" /><span>새 창</span>
          </a>
          <button type="button" className="mwm-close" onClick={onClose} aria-label="닫기" ref={closeRef}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="mwm-body">
          {!loaded && <div className="mwm-loading" role="status">불러오는 중입니다…</div>}
          <iframe
            ref={frameRef}
            className="mwm-frame"
            title={TITLE}
            src={`${PAGE_URL}?embed=1`}
            onLoad={() => setLoaded(true)}
            referrerPolicy="no-referrer"
            allow="clipboard-write; fullscreen; autoplay; web-share"
          />
        </div>
      </div>
    </div>
  );
}

let host: HTMLDivElement | null = null;
let root: Root | null = null;

function close() {
  if (root) { const r = root; root = null; r.unmount(); }
  if (host) { host.remove(); host = null; }
}

/** 싱글톤 모달 열기. 어느 페이지의 버튼/링크에서든 호출 가능. */
export function openMyWedding() {
  if (typeof document === "undefined" || host) return;
  host = document.createElement("div");
  host.setAttribute("data-mw", "modal-root");
  document.body.appendChild(host);
  root = createRoot(host);
  root.render(<MyWeddingModal onClose={close} />);
}

/** 앵커 onClick 용: 수정키/가운데 클릭은 기본 동작(새 탭) 유지, 일반 클릭은 모달. */
export function useMyWeddingClick() {
  return useCallback((e: MouseEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openMyWedding();
  }, []);
}
