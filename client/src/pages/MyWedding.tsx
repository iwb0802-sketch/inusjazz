import { useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarDays, Check, Clock3, Info, LockKeyhole, LogOut, MapPin, Music2, RefreshCw, UserRound, Film, ListMusic, Smartphone, ExternalLink, Menu, X } from "lucide-react";
import { longWeddingDate, type WeddingReservation, type WeddingStep } from "../../../shared/weddingTimeline";
import "./MyWedding.css";

type WeddingResponse = {
  code: string;
  message?: string;
  reservation?: WeddingReservation;
  timeline?: WeddingStep[];
  expiresAt?: number;
  sessionToken?: string;
  tools?: { audio: string };
  audioPassword?: string;
  videoPassword?: string;
};
const STATUS_LABEL: Record<WeddingStep["status"], string> = {
  done: "완료", scheduled: "예정", "needs-check": "확인 필요", pending: "확인 전", elapsed: "예정일 경과",
};

/** 이너스뮤직 사이트의 모달(iframe)에서 열렸는지. 다른 사이트에 임베드되면 SameSite=Strict 세션 쿠키가 쓰이지 않는다. */
const EMBED = typeof window !== "undefined" && window.self !== window.top && new URLSearchParams(window.location.search).get("embed") === "1";
const CROSS_SITE_EMBED = EMBED && (() => { try { return !window.top!.location.href; } catch { return true; } })();

type MenuId = "progress" | "audio" | "video" | "bgm" | "card";
const TOOLS = [
  { id: "audio", label: "음원편집기", icon: Music2, url: "https://www.inusmusic.com/audio?weddingPortal=1" },
  { id: "video", label: "식전영상제작", icon: Film, url: "https://www.inusmusic.com/prewedding-video?weddingPortal=1" },
  { id: "bgm", label: "본식음원모음", icon: ListMusic, url: "https://www.inusmusic.com/bgm" },
  { id: "card", label: "모바일청첩장", icon: Smartphone, url: "https://inuscard.com/" },
] as const;

export default function MyWedding() {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [date, setDate] = useState("");
  const [needsDate, setNeedsDate] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [result, setResult] = useState<WeddingResponse | null>(null);
  const [activeMenu, setActiveMenu] = useState<MenuId>("progress");
  const [menuOpen, setMenuOpen] = useState(false);
  const [visitedTools, setVisitedTools] = useState<MenuId[]>([]);
  const sessionToken = useRef("");
  const toolFrames = useRef<Record<string, HTMLIFrameElement | null>>({});
  const mounted = useRef(true);
  const epoch = useRef(0);

  useEffect(() => {
    const oldTitle = document.title;
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow, noarchive";
    document.head.appendChild(robots);
    document.title = "나의 예식 준비 현황 | 이너스뮤직";
    mounted.current = true;
    void loadReservation(true);
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) { setResult(null); void loadReservation(true); }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      mounted.current = false;
      epoch.current++;
      document.title = oldTitle;
      robots.remove();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useEffect(() => {
    // 상위 모달에는 개인정보나 인증표 없이 화면 크기 상태만 전달합니다.
    if (EMBED) window.parent.postMessage({ type: "inus-wedding-layout", dashboard: Boolean(result?.reservation) }, "*");
  }, [Boolean(result?.reservation)]);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== "https://www.inusmusic.com" || event.data?.type !== "inus-wedding-tool-ready") return;
      const tool: unknown = event.data.tool;
      if (tool !== "audio" || event.source !== toolFrames.current[tool]?.contentWindow) return;
      const ticket = result?.tools?.[tool];
      if (!ticket || !result?.expiresAt || result.expiresAt <= Date.now()) return;
      toolFrames.current[tool]?.contentWindow?.postMessage({ type: "inus-wedding-tool-access", tool, ticket, expiresAt: result.expiresAt }, "https://www.inusmusic.com");
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [result]);

  useEffect(() => {
    if (!result?.reservation) return;
    const frame = window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
    return () => window.cancelAnimationFrame(frame);
  }, [activeMenu, Boolean(result?.reservation)]);

  useEffect(() => {
    // 처음 고객 화면에 들어왔을 때만 모바일 메뉴를 보여줍니다. 메뉴 선택·새로고침 후에는 다시 펼치지 않습니다.
    setMenuOpen(Boolean(result?.reservation) && window.matchMedia("(max-width: 700px)").matches);
  }, [Boolean(result?.reservation)]);

  useEffect(() => {
    if (!menuOpen) return;
    const sidebar = document.getElementById("wedding-sidebar");
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sidebar?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); setMenuOpen(false); return; }
      if (event.key !== "Tab") return;
      const buttons = sidebar?.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
      if (!buttons?.length) return;
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    const onResize = () => { if (window.innerWidth > 700) setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      previousFocus?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!result?.expiresAt) return;
    const expire = () => {
      ++epoch.current;
      setResult(null); sessionToken.current = ""; setActiveMenu("progress"); setVisitedTools([]); setMenuOpen(false);
      setBusy(false);
      setPin("");
      setError("로그인 시간이 만료되었습니다. 다시 본인 확인해주세요.");
    };
    const delay = Math.max(0, result.expiresAt - Date.now());
    const timer = window.setTimeout(expire, delay);
    const onVisibility = () => {
      if (document.visibilityState === "visible" && Date.now() >= result.expiresAt!) expire();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => { window.clearTimeout(timer); document.removeEventListener("visibilitychange", onVisibility); };
  }, [result?.expiresAt]);

  async function request(payload: object): Promise<WeddingResponse> {
    const response = await fetch("/api/my-wedding", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, embedded: CROSS_SITE_EMBED, ...(sessionToken.current ? { sessionToken: sessionToken.current } : {}) }), credentials: "same-origin", cache: "no-store",
      signal: AbortSignal.timeout(18000),
    });
    const data = await response.json();
    if (!data || typeof data.code !== "string") throw new Error("응답 확인 실패");
    return data;
  }
  async function loadReservation(silent = false) {
    const version = ++epoch.current;
    setBusy(true);
    if (!silent) setError("");
    try {
      const data = await request({ action: "read" });
      if (!mounted.current || version !== epoch.current) return;
      if (data.code === "OK") { setResult(data); sessionToken.current = data.sessionToken || sessionToken.current; }
      else if (data.code === "LOGIN") { setResult(null); sessionToken.current = ""; setActiveMenu("progress"); setVisitedTools([]); if (!silent) setError(data.message || "다시 로그인해주세요."); }
      else if (!silent || data.code === "SETUP") setError(data.message || "예약정보를 확인할 수 없습니다.");
    } catch {
      if (mounted.current && version === epoch.current && !silent) setError("예약 조회 서버 연결에 실패했습니다. 잠시 후 다시 확인해주세요.");
    } finally { if (mounted.current && version === epoch.current) setBusy(false); }
  }
  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !/^\d{4}$/.test(pin) || (needsDate && !date)) {
      setError(needsDate ? "이름, 휴대폰 뒷자리와 예식 날짜를 입력해주세요." : "본인 이름과 휴대폰 뒷자리 4자리를 입력해주세요.");
      return;
    }
    const version = ++epoch.current;
    setBusy(true); setError("");
    try {
      const data = await request({ action: "login", name: name.trim(), pin, date: needsDate ? date : "" });
      if (!mounted.current || version !== epoch.current) return;
      if (data.code === "OK") { setResult(data); sessionToken.current = data.sessionToken || ""; setActiveMenu("progress"); setVisitedTools([]); setPin(""); setName(""); setDate(""); setNeedsDate(false); }
      else { setError(data.message || "본인 정보를 확인해주세요."); if (data.code === "DATE_REQUIRED") setNeedsDate(true); }
    } catch { if (mounted.current && version === epoch.current) setError("예약 조회 서버 연결에 실패했습니다. 잠시 후 다시 확인해주세요."); }
    finally { if (mounted.current && version === epoch.current) setBusy(false); }
  }
  async function logout() {
    ++epoch.current;
    setResult(null); setActiveMenu("progress"); setVisitedTools([]); setMenuOpen(false); setPin(""); setName(""); setDate(""); setNeedsDate(false); setError(""); setBusy(true);
    try {
      const data = await request({ action: "logout" });
      if (data.code !== "OK") setError("로그아웃 처리에 실패했습니다. 다시 시도해주세요.");
    } catch { setError("로그아웃 연결에 실패했습니다. 페이지를 닫고 다시 시도해주세요."); }
    finally { sessionToken.current = ""; if (mounted.current) setBusy(false); }
  }
  function selectMenu(id: MenuId) {
    setActiveMenu(id); setMenuOpen(false);
    if (id !== "progress") setVisitedTools(previous => previous.includes(id) ? previous : [...previous, id]);
  }
  const currentTool = TOOLS.find(tool => tool.id === activeMenu);
  const reservation = result?.reservation;
  const names = reservation ? [reservation.brideName, reservation.groomName].filter(Boolean).join(" · ") : "";

  return <div className={`wedding-portal${reservation ? " wedding-portal-dashboard" : ""}`}>
    <header className="wedding-header">
      {EMBED ? <span className="wedding-brand">INUS MUSIC<span>이너스뮤직</span></span> : <a href="https://www.inusmusic.com" className="wedding-brand" aria-label="이너스뮤직 메인으로">INUS MUSIC<span>이너스뮤직</span></a>}
      {reservation && <button type="button" className="wedding-text-button" onClick={() => void logout()} disabled={busy}><LogOut size={16} />로그아웃</button>}
    </header>
    <main className={reservation ? "wedding-workspace" : "wedding-main"}>
      {!reservation ? <>
        <div className="wedding-intro">
          <p className="wedding-eyebrow">FOR YOUR WEDDING</p>
          <h1>우리의 예식 준비,<br /><span>지금 어디까지 왔을까요?</span></h1>
          <p>예약 정보부터 예식 전 연락 일정까지<br />한눈에 확인하세요.</p>
        </div>
        <section className="wedding-login-card" aria-labelledby="wedding-login-title">
          <div className="wedding-login-icon"><CalendarDays size={24} /></div>
          <h2 id="wedding-login-title">나의 예식 준비 현황</h2>
          <form onSubmit={login}>
            <label htmlFor="wedding-name">본인 이름</label>
            <div className="wedding-input-wrap"><UserRound size={19} /><input id="wedding-name" name="customerName" autoComplete="off" maxLength={50} value={name} placeholder="계약 시 등록한 신랑 또는 신부 이름" onChange={e => { setName(e.target.value); setNeedsDate(false); setDate(""); }} required disabled={busy} /></div>
            <label htmlFor="wedding-pin">휴대폰 뒷자리 4자리</label>
            <div className="wedding-input-wrap"><LockKeyhole size={19} /><input id="wedding-pin" name="customerPin" type="password" inputMode="numeric" autoComplete="off" maxLength={4} pattern="[0-9]{4}" value={pin} placeholder="본인 휴대폰 번호 뒤 4자리" onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} required disabled={busy} /></div>
            {needsDate && <><label htmlFor="wedding-date">예식 날짜 · 추가 본인 확인</label><div className="wedding-input-wrap"><CalendarDays size={19} /><input id="wedding-date" type="date" value={date} onChange={e => setDate(e.target.value)} required disabled={busy} /></div></>}
            {error && <p className="wedding-error" role="alert">{error}</p>}
            <button className="wedding-primary" type="submit" disabled={busy}>{busy ? "확인 중입니다…" : "내 예약 확인하기"}<ArrowRight size={20} /></button>
          </form>
          <p className="wedding-login-caption">별도 회원가입 없이 조회할 수 있어요.</p>
        </section>
        <p className="wedding-login-note"><Info size={17} />이름과 휴대폰 번호는 계약 시 등록한 정보와 같아야 합니다.</p>
      </> : <>
        <div className="wedding-mobile-menu">
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="wedding-sidebar"><Menu size={19} />{currentTool?.label || "진행사항"}</button>
          <span>나의 예식 준비</span>
        </div>
        {menuOpen && <button className="wedding-menu-backdrop" type="button" aria-label="메뉴 닫기" onClick={() => setMenuOpen(false)} />}
        <aside id="wedding-sidebar" className={`wedding-sidebar${menuOpen ? " wedding-sidebar-open" : ""}`} role={menuOpen ? "dialog" : undefined} aria-modal={menuOpen ? true : undefined} aria-label={menuOpen ? "예식 준비 메뉴" : undefined}>
          <div className="wedding-sidebar-title"><span>나의 예식 준비</span><button type="button" aria-label="메뉴 닫기" onClick={() => setMenuOpen(false)}><X size={20} /></button></div>
          <nav aria-label="예식 준비 메뉴">
            <button type="button" className={activeMenu === "progress" ? "wedding-menu-active" : ""} aria-current={activeMenu === "progress" ? "page" : undefined} onClick={() => selectMenu("progress")}><CalendarDays size={21} /><span>진행사항</span></button>
            {TOOLS.map(tool => <button key={tool.id} type="button" className={activeMenu === tool.id ? "wedding-menu-active" : ""} aria-current={activeMenu === tool.id ? "page" : undefined} onClick={() => selectMenu(tool.id)}><tool.icon size={21} /><span>{tool.label}</span></button>)}
          </nav>
          <div className="wedding-sidebar-note"><LockKeyhole size={17} /><p>예약 고객 전용 공간<small>진행사항과 준비 도구를<br />한 곳에서 확인하세요.</small></p></div>
        </aside>
        <div className="wedding-workarea">
        <article className="wedding-progress" hidden={activeMenu !== "progress"}>
        <div className="wedding-dashboard-heading"><p className="wedding-eyebrow">OUR WEDDING JOURNEY</p><h1>우리의 예식 준비</h1><p>{names ? `${names} 님, ` : ""}함께 준비하고 있어요.</p></div>
        <section className="wedding-summary" aria-label="나의 예약정보">
          <span className="wedding-reserved">예약 등록</span>
          <h2>{longWeddingDate(reservation.date)}</h2>
          <div className="wedding-summary-time"><Clock3 size={19} />{reservation.time}</div>
          <p><MapPin size={20} /><span>{reservation.venue || "장소 확인 중"}</span></p>
          <p><Music2 size={20} /><span><small>계약 편성</small>{reservation.arrangement || "편성 확인 중"}</span></p>
        </section>
        <div className="wedding-section-heading"><h2>한눈에 보는 준비 일정</h2>{<button className="wedding-text-button" type="button" onClick={() => void loadReservation()} disabled={busy} aria-label="진행사항 새로고침"><RefreshCw size={16} className={busy ? "wedding-spinning" : ""} />새로고침</button>}</div>
        {error && <p className="wedding-error" role="alert">{error}</p>}
        <ol className="wedding-timeline">
          {(result?.timeline || []).map(step => <li key={step.id} className={`wedding-step wedding-step-${step.status}`}>
            <div className="wedding-step-node" aria-hidden="true">{step.status === "done" && <Check size={17} strokeWidth={3} />}</div>
            <div className={`wedding-step-card${step.next ? " wedding-step-next" : ""}`}>
              {step.next && <span className="wedding-next-label">{step.status === "needs-check" ? "확인할 일정" : "다음 일정"}</span>}
              {step.dateLabel && <p className="wedding-step-date">{step.dateLabel}</p>}
              <div className="wedding-step-heading"><span className="wedding-status">{STATUS_LABEL[step.status]}</span><h3>{step.title}</h3></div>
              {step.description && <p className="wedding-step-description">{step.description}</p>}
              {step.note && <p className="wedding-step-note">{step.note}</p>}
            </div>
          </li>)}
        </ol>
        <aside className="wedding-guidance"><Info size={18} /><div>{reservation.hasEmcee && <p>사회자료 안내와 사회자 연락은 별도 단계입니다.</p>}<p>회사 연락은 예정일이 지나도 자동으로 완료 처리되지 않습니다.</p></div></aside>
        </article>
        {TOOLS.filter(tool => visitedTools.includes(tool.id)).map(tool => <section key={tool.id} className="wedding-tool-panel" hidden={activeMenu !== tool.id} aria-label={tool.label}>
          <div className="wedding-tool-heading"><div><p className="wedding-eyebrow">WEDDING TOOLS</p><h1>{tool.label}</h1></div><a href={tool.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} />새 창</a></div>
          {tool.id === "audio" && result?.audioPassword && <div className="wedding-video-password" role="note"><LockKeyhole size={20} /><div><strong>예약 고객 음원 저장 안내</strong><p>음원 저장 시 비밀번호 <b>{result.audioPassword}</b>를 입력해주세요.</p></div></div>}
          {tool.id === "video" && result?.videoPassword && <div className="wedding-video-password" role="note"><LockKeyhole size={20} /><div><strong>예약 고객 영상 저장 안내</strong><p>영상 저장 시 비밀번호 <b>{result.videoPassword}</b>를 입력해주세요.</p></div></div>}
          <iframe ref={frame => { toolFrames.current[tool.id] = frame; }} src={tool.url} title={tool.label} className="wedding-tool-frame" allow="clipboard-write; fullscreen; autoplay; web-share" referrerPolicy="no-referrer" />
        </section>)}
        </div>
      </>}
    </main>
    <footer className="wedding-footer">소중한 날의 준비를 함께합니다.<span>이너스뮤직</span></footer>
  </div>;
}
