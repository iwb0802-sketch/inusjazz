import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronDown, Clock3, LockKeyhole, MapPin, Music2, ShieldCheck, UserRound } from "lucide-react";

type ScheduleItem = {
  date: string;
  time: string;
  venue: string;
  arrangement: string;
};

type ScheduleResponse = {
  code: number;
  message?: string;
  singer_name?: string;
  items?: ScheduleItem[];
};

// 활동 싱어용 본인 확인 목록입니다. 전화번호 뒷자리는 서버에서 검증합니다.
const SINGER_NAMES = [
  "강윤재", "권소이", "김대희", "김영일", "김은서", "김지유", "박달해",
  "서동준", "손우경", "안우석", "이윤주", "임세라", "제은빈", "최병준", "한재원",
];

function formatDate(dateText: string) {
  const date = new Date(`${dateText}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateText;
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${weekdays[date.getDay()]})`;
}

export default function SingerMySchedule() {
  const [singerName, setSingerName] = useState("");
  const [isNameMenuOpen, setIsNameMenuOpen] = useState(false);
  const nameMenuAnchorRef = useRef<HTMLDivElement>(null);
  const nameMenuPanelRef = useRef<HTMLDivElement>(null);
  const [nameMenuPosition, setNameMenuPosition] = useState({ left: 0, top: 0, width: 0, maxHeight: 0 });
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ScheduleResponse | null>(null);
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [appliedDateStart, setAppliedDateStart] = useState("");
  const [appliedDateEnd, setAppliedDateEnd] = useState("");

  function updateNameMenuPosition() {
    if (!nameMenuAnchorRef.current) return;
    const rect = nameMenuAnchorRef.current.getBoundingClientRect();
    const visualViewport = window.visualViewport;
    const viewportTop = visualViewport?.offsetTop || 0;
    const viewportHeight = visualViewport?.height || window.innerHeight;
    const viewportBottom = viewportTop + viewportHeight;
    const edge = 12;
    const availableBelow = Math.max(0, viewportBottom - rect.bottom - edge);
    const availableAbove = Math.max(0, rect.top - viewportTop - edge);
    const preferredHeight = Math.min(520, Math.max(280, viewportHeight - edge * 2));
    const openUpward = availableBelow < 260 && availableAbove > availableBelow;
    const availableHeight = openUpward ? availableAbove : availableBelow;
    const maxHeight = Math.min(preferredHeight, Math.max(190, availableHeight));
    const top = openUpward ? Math.max(viewportTop + edge, rect.top - maxHeight - 8) : rect.bottom + 8;
    const maxLeft = Math.max(edge, window.innerWidth - rect.width - edge);
    const left = Math.min(Math.max(edge, rect.left), maxLeft);
    setNameMenuPosition({ left, top, width: rect.width, maxHeight });
  }

  function toggleNameMenu() {
    if (!isNameMenuOpen) updateNameMenuPosition();
    setIsNameMenuOpen((open) => !open);
  }

  useEffect(() => {
    if (!isNameMenuOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      const insideAnchor = nameMenuAnchorRef.current?.contains(target);
      const insidePanel = nameMenuPanelRef.current?.contains(target);
      if (!insideAnchor && !insidePanel) setIsNameMenuOpen(false);
    };
    const visualViewport = window.visualViewport;
    window.addEventListener("mousedown", closeOnOutsideClick);
    window.addEventListener("resize", updateNameMenuPosition);
    window.addEventListener("scroll", updateNameMenuPosition, true);
    visualViewport?.addEventListener("resize", updateNameMenuPosition);
    visualViewport?.addEventListener("scroll", updateNameMenuPosition);
    return () => {
      window.removeEventListener("mousedown", closeOnOutsideClick);
      window.removeEventListener("resize", updateNameMenuPosition);
      window.removeEventListener("scroll", updateNameMenuPosition, true);
      visualViewport?.removeEventListener("resize", updateNameMenuPosition);
      visualViewport?.removeEventListener("scroll", updateNameMenuPosition);
    };
  }, [isNameMenuOpen]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!singerName || !/^\d{4}$/.test(pin)) {
      setError("이름을 선택하고 휴대폰 번호 뒷자리 4자리를 입력해주세요.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/singer-my-schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ singerName, pin }),
      });
      const data = (await response.json()) as ScheduleResponse;
      if (!response.ok || data.code !== 1) throw new Error(data.message || "일정을 불러오지 못했습니다.");
      setResult(data);
      setPin("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "일정을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = (result?.items || []).filter((item) => {
    const afterStart = !appliedDateStart || item.date >= appliedDateStart;
    const beforeEnd = !appliedDateEnd || item.date <= appliedDateEnd;
    return afterStart && beforeEnd;
  });

  const applyDateFilter = () => {
    if (dateStart && dateEnd && dateStart > dateEnd) {
      setError("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }
    setError("");
    setAppliedDateStart(dateStart);
    setAppliedDateEnd(dateEnd);
  };

  const clearDateFilter = () => {
    setDateStart("");
    setDateEnd("");
    setAppliedDateStart("");
    setAppliedDateEnd("");
    setError("");
  };

  const reset = () => {
    setResult(null);
    setPin("");
    setError("");
    clearDateFilter();
  };

  return (
    <div className="min-h-screen bg-[#071624] text-[#F0EFE9]">
      <header className="border-b border-[rgba(240,239,233,0.10)] bg-[#0c1d2f]">
        <div className="mx-auto flex min-h-[74px] max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
          <a href="https://www.inusmusic.com" className="b2 text-[#5BBCB4] transition hover:text-[#F0EFE9]">← 메인으로</a>
          <div className="text-right">
            <p className="text-xs font-semibold tracking-[0.3em] text-[#5BBCB4]">INUS MUSIC</p>
            <h1 className="t4 mt-1">싱어 스케줄 확인</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
        {!result ? (
          <section className="mx-auto max-w-xl overflow-hidden rounded-[28px] border border-[rgba(240,239,233,0.10)] bg-white/[0.04]  ">
            <div className="border-b border-[rgba(240,239,233,0.10)] bg-[#0d2938] px-6 py-7 sm:px-8">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-[#5BBCB4]/15 p-3 text-[#5BBCB4]"><CalendarDays size={25} /></div>
                <div>
                  <p className="t7 text-[#5BBCB4]">MY SINGER SCHEDULE</p>
                  <h2 className="t3 mt-2">나의 예정 일정</h2>
                  <p className="t7 mt-2 text-slate-300">본인 확인 후 오늘 이후 배정된 예식 일정을 확인할 수 있습니다.</p>
                </div>
              </div>
            </div>

            <form onSubmit={submit} className="space-y-5 px-6 py-7 sm:px-8 sm:py-8">
              <div ref={nameMenuAnchorRef}>
                <span className="t7 mb-2 flex items-center gap-2 text-slate-100"><UserRound size={16} className="text-[#5BBCB4]" /> 싱어 이름</span>
                <button type="button" onClick={toggleNameMenu} aria-haspopup="listbox" aria-expanded={isNameMenuOpen} className="b1 flex h-14 w-full items-center justify-between rounded-xl border border-[rgba(240,239,233,0.10)] bg-[#10283a] px-4 text-left text-[#F0EFE9] outline-none transition hover:border-[#5BBCB4]/65 focus:border-[#5BBCB4] focus:ring-2 focus:ring-[#5BBCB4]/25">
                  <span className={singerName ? "text-[#F0EFE9]" : "text-slate-300"}>{singerName || "이름을 선택해주세요"}</span>
                  <ChevronDown size={20} className={`shrink-0 text-[#5BBCB4] transition ${isNameMenuOpen ? "rotate-180" : ""}`} />
                </button>
              </div>
              {isNameMenuOpen && (
                <div ref={nameMenuPanelRef} role="listbox" style={{ left: nameMenuPosition.left, top: nameMenuPosition.top, width: nameMenuPosition.width, maxHeight: nameMenuPosition.maxHeight || "calc(100dvh - 24px)", WebkitOverflowScrolling: "touch", overscrollBehavior: "contain", paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }} className="fixed z-[100] grid grid-cols-2 gap-1.5 overflow-y-scroll rounded-xl border border-[#5BBCB4]/70 bg-[#14354a] p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.25)]  sm:grid-cols-3">
                  {SINGER_NAMES.map((name) => (
                    <button key={name} type="button" role="option" aria-selected={singerName === name} onClick={() => { setSingerName(name); setIsNameMenuOpen(false); setError(""); }} className={`b1 min-h-[42px] w-full rounded-lg px-3 py-2 text-left transition ${singerName === name ? "bg-[#5BBCB4] text-[#0D0E12]" : "text-[#0D0E12] hover:bg-white/15 hover:text-[#0D0E12]"}`}>
                      {name}
                    </button>
                  ))}
                </div>
              )}

              <label className="block">
                <span className="t7 mb-2 flex items-center gap-2 text-slate-100"><LockKeyhole size={16} className="text-[#5BBCB4]" /> 휴대폰 뒷자리 또는 관리자 번호</span>
                <input value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" pattern="[0-9]{4}" autoComplete="one-time-code" maxLength={4} placeholder="숫자 4자리" className="t4 h-14 w-full rounded-xl border border-[rgba(240,239,233,0.10)] bg-[#10283a] px-4 text-[#F0EFE9] outline-none transition placeholder:tracking-normal placeholder:text-slate-500 focus:border-[#5BBCB4] focus:ring-2 focus:ring-[#5BBCB4]/25" />
              </label>

              {error && <p role="alert" className="t7 rounded-xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-rose-200">{error}</p>}

              <button disabled={loading} type="submit" className="b1 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#5BBCB4]    transition hover:bg-[#5BBCB4]/85 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 text-[#0D0E12]">
                <ShieldCheck size={19} />{loading ? "본인 확인 및 조회 중..." : "내 일정 확인"}
              </button>

            </form>
          </section>
        ) : (
          <section>
            <div className="mb-7 flex flex-col gap-5 border-b border-[rgba(240,239,233,0.10)] pb-6 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="t7 text-[#5BBCB4]">MY SINGER SCHEDULE</p>
                <h2 className="t2 mt-2"><span className="text-[#5BBCB4]">{result.singer_name}</span> 싱어님의 예정 일정</h2>
                <p className="t7 mt-2 text-slate-300">오늘 이후 배정된 예식 일정입니다.</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="grid grid-cols-2 gap-2">
                  <label className="t8 block text-slate-300">시작일
                    <input type="date" value={dateStart} onChange={(event) => setDateStart(event.target.value)} className="t7 mt-1.5 h-10 w-full rounded-lg border border-[rgba(240,239,233,0.10)] bg-[#10283a] px-2 text-[#F0EFE9] outline-none transition focus:border-[#5BBCB4]" />
                  </label>
                  <label className="t8 block text-slate-300">종료일
                    <input type="date" value={dateEnd} onChange={(event) => setDateEnd(event.target.value)} className="t7 mt-1.5 h-10 w-full rounded-lg border border-[rgba(240,239,233,0.10)] bg-[#10283a] px-2 text-[#F0EFE9] outline-none transition focus:border-[#5BBCB4]" />
                  </label>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={applyDateFilter} className="b1 h-10 whitespace-nowrap rounded-lg bg-[#5BBCB4] px-3  transition hover:bg-[#5BBCB4]/85 text-[#0D0E12]">기간 조회</button>
                  {(appliedDateStart || appliedDateEnd) && <button type="button" onClick={clearDateFilter} className="b1 h-10 whitespace-nowrap rounded-lg border border-[rgba(240,239,233,0.10)] px-3 text-slate-200 transition hover:border-[#5BBCB4] hover:text-[#5BBCB4]">전체</button>}
                  <button type="button" onClick={reset} className="b1 h-10 whitespace-nowrap rounded-lg border border-[rgba(240,239,233,0.10)] px-3 text-slate-200 transition hover:border-[#5BBCB4] hover:text-[#5BBCB4]">다시 조회</button>
                </div>
              </div>
            </div>

            {error && <p role="alert" className="t7 mb-5 rounded-xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-rose-200">{error}</p>}

            {!filteredItems.length ? (
              <div className="rounded-3xl border border-[rgba(240,239,233,0.10)] bg-white/[0.04] px-6 py-18 text-center">
                <Music2 className="mx-auto text-[#5BBCB4]" size={38} />
                <h3 className="t3 mt-4">{appliedDateStart || appliedDateEnd ? "선택한 기간에 예정된 일정이 없습니다." : "예정된 배정 일정이 없습니다."}</h3>
                <p className="t7 mt-2 text-slate-400">{appliedDateStart || appliedDateEnd ? "기간을 변경하거나 전체 보기를 눌러 다시 확인해주세요." : "새로운 일정이 배정되면 이곳에서 확인할 수 있습니다."}</p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[rgba(240,239,233,0.10)] bg-white/[0.04]">
                <div className="t7 border-b border-[rgba(240,239,233,0.10)] bg-[#0d2938] px-5 py-4 text-[#5BBCB4]">{appliedDateStart || appliedDateEnd ? "선택 기간 " : "총 "}{filteredItems.length}건의 예정 일정</div>
                <div className="divide-y divide-[rgba(240,239,233,0.10)]">
                  {filteredItems.map((item, index) => (
                    <article key={`${item.date}-${item.time}-${index}`} className="grid gap-4 px-5 py-5 sm:grid-cols-[180px_1fr] sm:px-7">
                      <div>
                        <p className="font-semibold text-[#5BBCB4]">{formatDate(item.date)}</p>
                        <p className="t7 mt-1 flex items-center gap-1.5 text-[#F0EFE9]"><Clock3 size={15} className="text-[#5BBCB4]" /> {item.time || "시간 확인 중"}</p>
                      </div>
                      <div className="min-w-0">
                        <p className="t4 flex items-center gap-1.5 text-[#F0EFE9]"><MapPin size={16} className="shrink-0 text-[#5BBCB4]" /> <span className="break-words">{item.venue || "장소 확인 중"}</span></p>
                        {item.arrangement && <p className="t7 mt-2 break-words text-slate-300">{item.arrangement}</p>}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

          </section>
        )}
      </main>
    </div>
  );
}
