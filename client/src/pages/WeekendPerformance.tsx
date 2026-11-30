import { useEffect, useRef, useState } from "react";

const API_URL = "/api/performance-schedule";

// 사회자 사이트 본래 톤: 차콜 다크 + 소프트 골드 + 민트 포인트
const C = {
  bg: "#141414",
  panel: "#1a1a1a",
  line: "rgba(212,184,150,0.16)",
  lineSoft: "rgba(255,255,255,0.07)",
  gold: "#d4b896",
  mint: "#5BB5A2",
  text: "rgba(255,255,255,0.92)",
  textSub: "rgba(255,255,255,0.62)",
  textMuted: "rgba(255,255,255,0.4)",
};
const SERIF = "'Noto Serif KR', serif";
const DISPLAY = "'Cormorant Garamond', serif";
const SANS = "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif";

type EventItem = { time: string; region: string; arrangement: string };
type DayItem = { date: string; weekday: string; events: EventItem[] };
type WeekData = { code: number; message?: string; week_start: string; week_end: string; days: DayItem[] };

// 같은 주를 다시 조회할 때 기다리지 않도록 화면에서도 한 번 더 보관한다.
const weekCache = new Map<string, WeekData>();

function fmt(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function todayString() {
  return fmt(new Date());
}
function addDays(date: string, amount: number) {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + amount);
  return fmt(d);
}
function prettyDate(date: string) {
  const d = new Date(`${date}T12:00:00`);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

async function fetchWeek(date: string): Promise<WeekData> {
  const cached = weekCache.get(date);
  if (cached) return cached;
  const res = await fetch(`${API_URL}?date=${encodeURIComponent(date)}`);
  const json = await res.json();
  if (json.code !== 1) throw new Error(json.message || "조회에 실패했습니다.");
  weekCache.set(date, json);
  return json;
}

// 이 페이지 전용 제목/설명 (SPA라 화면이 열릴 때 갱신하고, 나갈 때 되돌린다)
function usePageMeta(title: string, description: string) {
  useEffect(() => {
    const prevTitle = document.title;
    const targets: Array<[string, string]> = [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
      ['meta[name="twitter:title"]', title],
      ['meta[name="twitter:description"]', description],
    ];
    const prev = targets.map(([sel]) => document.head.querySelector(sel)?.getAttribute("content") ?? null);
    document.title = title;
    targets.forEach(([sel, value]) => document.head.querySelector(sel)?.setAttribute("content", value));
    return () => {
      document.title = prevTitle;
      targets.forEach(([sel], i) => {
        if (prev[i] !== null) document.head.querySelector(sel)?.setAttribute("content", prev[i] as string);
      });
    };
  }, [title, description]);
}

export default function WeekendPerformance() {
  usePageMeta("주말 예식 일정 | 이너스뮤직", "이너스뮤직이 함께하는 주말 예식을 시간과 연주 편성별로 확인할 수 있습니다.");

  const [date, setDate] = useState(todayString());
  const [data, setData] = useState<WeekData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const seq = useRef(0);

  const search = async (target: string = date) => {
    if (!target) return;
    const id = ++seq.current;
    setLoading(!weekCache.has(target));
    setError("");
    try {
      const json = await fetchWeek(target);
      if (id !== seq.current) return;
      setData(json);
      // 다음 주를 미리 받아 두면 "다음 주" 이동이 바로 열린다.
      fetchWeek(addDays(target, 7)).catch(() => {});
    } catch (e: any) {
      if (id !== seq.current) return;
      setData(null);
      setError(e?.message || "서버 연결에 실패했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      if (id === seq.current) setLoading(false);
    }
  };

  const goto = (next: string) => {
    setDate(next);
    search(next);
  };

  useEffect(() => {
    search(date);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: SANS, paddingBottom: 96, overflowX: "hidden" }}>
      <header style={{ position: "sticky", top: 0, zIndex: 20, display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", minHeight: 60, padding: "0 20px", background: "rgba(20,20,20,0.92)", borderBottom: `1px solid ${C.line}`, backdropFilter: "blur(14px)" }}>
        <a href="https://www.inusmusic.com" style={{ justifySelf: "start", padding: "10px 0", color: C.gold, textDecoration: "none", fontSize: 13, letterSpacing: 0.5 }}>← 메인</a>
        <div style={{ fontFamily: DISPLAY, fontSize: 18, letterSpacing: 4, color: C.text }}>INUS MUSIC</div>
        <div />
      </header>

      <main style={{ width: "100%", maxWidth: 680, margin: "0 auto", padding: "0 20px 40px" }}>
        <section style={{ textAlign: "center", padding: "64px 0 44px" }}>
          <div style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 17, letterSpacing: 3, color: C.gold, marginBottom: 18 }}>Weekend Weddings</div>
          <h1 style={{ margin: 0, fontFamily: SERIF, fontWeight: 500, fontSize: 30, lineHeight: 1.4, letterSpacing: -0.5 }}>주말 예식 일정</h1>
          <div style={{ width: 36, height: 1, background: C.gold, opacity: 0.6, margin: "24px auto" }} />
          <p style={{ margin: 0, fontSize: 14, color: C.textSub, lineHeight: 1.9, wordBreak: "keep-all" }}>
            이너스뮤직이 함께하는 주말 예식을
            <br />
            시간과 연주 편성별로 확인하실 수 있습니다.
          </p>
        </section>

        <section style={{ padding: "22px 0", borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}`, marginBottom: 44 }}>
          <div style={{ fontSize: 12, color: C.textMuted, letterSpacing: 1, marginBottom: 12 }}>기준 날짜</div>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              onKeyDown={e => e.key === "Enter" && search()}
              style={{ minWidth: 0, flex: 1, height: 48, padding: "0 14px", borderRadius: 4, color: C.text, background: C.panel, border: `1px solid ${C.line}`, outline: "none", fontSize: 15, fontFamily: "inherit", colorScheme: "dark" }}
            />
            <button id="performance-search-button" onClick={() => search()} style={{ flexShrink: 0, height: 48, padding: "0 26px", color: "#0f1a17", background: C.mint, border: 0, borderRadius: 4, cursor: "pointer", fontSize: 14, fontFamily: "inherit", fontWeight: 700 }}>
              조회
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 12 }}>
            <button onClick={() => goto(addDays(date, -7))} style={weekButtonStyle}>← 이전 주</button>
            <button onClick={() => goto(todayString())} style={weekButtonStyle}>이번 주</button>
            <button onClick={() => goto(addDays(date, 7))} style={weekButtonStyle}>다음 주 →</button>
          </div>
        </section>

        {loading && <Loading />}
        {error && <ErrorView message={error} retry={() => search()} />}
        {!loading && !data && !error && (
          <div style={{ padding: "48px 0", textAlign: "center", color: C.textMuted, fontSize: 13, lineHeight: 1.9 }}>
            기준 날짜를 선택한 뒤 조회하면
            <br />
            토요일·일요일 예식 일정을 보여드립니다.
          </div>
        )}

        {!loading && data && (
          <section>
            {data.days.map(day => (
              <DayBlock key={day.date} day={day} />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

const weekButtonStyle: React.CSSProperties = {
  height: 40, borderRadius: 4, border: `1px solid ${C.line}`, background: "transparent", color: C.textSub, cursor: "pointer", fontFamily: "inherit", fontSize: 13,
};

function Loading() {
  return (
    <div style={{ padding: "56px 0", textAlign: "center", color: C.textSub }}>
      <div style={{ width: 28, height: 28, margin: "0 auto 16px", borderRadius: "50%", border: "2px solid rgba(212,184,150,0.2)", borderTopColor: C.gold, animation: "performance-spin .9s linear infinite" }} />
      <div style={{ fontSize: 13 }}>일정을 불러오고 있습니다</div>
      <style>{"@keyframes performance-spin{to{transform:rotate(360deg)}}"}</style>
    </div>
  );
}

function ErrorView({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div style={{ padding: "40px 0", textAlign: "center" }}>
      <div style={{ color: C.textSub, fontSize: 14, marginBottom: 18, lineHeight: 1.8 }}>{message}</div>
      <button onClick={retry} style={{ height: 42, padding: "0 24px", border: `1px solid ${C.gold}`, borderRadius: 4, background: "transparent", color: C.gold, cursor: "pointer", fontFamily: "inherit", fontSize: 13 }}>
        다시 시도
      </button>
    </div>
  );
}

function DayBlock({ day }: { day: DayItem }) {
  const name = day.weekday === "토" ? "토요일" : day.weekday === "일" ? "일요일" : `${day.weekday}요일`;
  return (
    <article style={{ marginBottom: 56 }}>
      <header style={{ display: "flex", alignItems: "baseline", gap: 12, paddingBottom: 16, borderBottom: `1px solid ${C.gold}` }}>
        <h2 style={{ margin: 0, fontFamily: SERIF, fontWeight: 500, fontSize: 21, color: C.text }}>{name}</h2>
        <span style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 17, color: C.gold, letterSpacing: 1 }}>{prettyDate(day.date)}</span>
      </header>
      {day.events.length === 0 ? (
        <div style={{ padding: "36px 0", textAlign: "center", color: C.textMuted, fontSize: 13 }}>등록된 예식 일정이 없습니다.</div>
      ) : (
        <div>
          {day.events.map((event, index) => (
            <EventRow key={`${event.time}-${index}`} event={event} />
          ))}
        </div>
      )}
    </article>
  );
}

function EventRow({ event }: { event: EventItem }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "72px minmax(0,1fr)", gap: 16, padding: "18px 0", borderBottom: `1px solid ${C.lineSoft}` }}>
      <div style={{ color: C.gold, fontSize: 14, fontWeight: 500, lineHeight: 1.6, fontVariantNumeric: "tabular-nums" }}>{event.time}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ color: C.text, fontSize: 14, fontWeight: 500, lineHeight: 1.6 }}>{event.region}</div>
        <div style={{ marginTop: 4, color: C.textSub, fontSize: 13, lineHeight: 1.7, wordBreak: "keep-all" }}>{event.arrangement || "연주 편성 확인 중"}</div>
      </div>
    </div>
  );
}
