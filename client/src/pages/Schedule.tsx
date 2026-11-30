/**
 * 웨딩 사회자 일정 조회 페이지 - /schedule
 * 예식 날짜·시간을 고르면 상담 가능한 사회자를 보여주고 카카오 상담으로 연결한다.
 * 보조 데이터(비용·예식장·영상·후기)는 client/src/data/schedule-extra-data.json 에서 채운다.
 */
import DateField from "@/components/DateField";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import EXTRA from "@/data/schedule-extra-data.json";

const API_URL = "/api/schedule";
const KAKAO_URL = "https://pf.kakao.com/_wxovaM/chat";
// 활동 사회자 명단
const ALL_EMCEES = [
  "고명준","고승범","김민수","김한솔","길상우","김범태","김선혁",
  "민준호","이우영","장윤태","석재선","이도영","이도건","심비성",
  "김태우","최윤아","이상운","손진욱"
];

// 공개 스케줄에 표시하지 않는 사회자
const HIDDEN_PUBLIC_EMCEES = ["김성환"];
const isPublicEmcee = (name: string) => ALL_EMCEES.includes(name) && !HIDDEN_PUBLIC_EMCEES.includes(name);

// 운영 DB에 기존 이름(공백준) 또는 현재 공개 이름(고명준)으로 저장된 배정을
// 하나의 공개 프로필과 예약 가능 여부로 통합한다.
const DB_EMCEE_NAME_ALIASES: Record<string, string> = {
  "공백준": "고명준",
  "고명준": "고명준",
};
function resolvePublicEmceeName(name?: string): string {
  const cleaned = (name || "").trim();
  return DB_EMCEE_NAME_ALIASES[cleaned] || cleaned;
}
function isPublicScheduleItem(item: any): boolean {
  const publicName = resolvePublicEmceeName(item?.mc_name);
  return Boolean(item?.assigned && publicName && publicName !== "미지정" && isPublicEmcee(publicName));
}

type Tier = "SIGNATURE" | "PREMIUM" | "BEST" | "STANDARD";
interface McProfile {
  name: string; tier: Tier; tierOrder: number;
  img: string; url: string; profilePath: string; desc: string; audio: string; styles: string[]; imgPos?: string;
}

const MC_PROFILES: McProfile[] = [
  { name:"석재선",  tier:"SIGNATURE", tierOrder:0, img:"/images/mc-profile-3_33ff7a32.jpg",         url:"https://blog.naver.com/inusmusics/223822182933", profilePath:"/profile-jaesun.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-jaesun.mp3", styles:["품격형","아나운서형"] },
  { name:"이우영",  tier:"SIGNATURE", tierOrder:0, img:"/images/mc-lee-wooyoung-new_fa27e84d.webp", url:"https://blog.naver.com/inusmusics/220767962639", profilePath:"/profile-wooyoung.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-wooyoung.mp3", styles:["아나운서형","유쾌형"], imgPos:"50% 55%" },
  { name:"장윤태",  tier:"PREMIUM",  tierOrder:1, img:"/images/mc-yuntae2.jpg", url:"https://blog.naver.com/inusmusics/223246261228", profilePath:"/profile-yuntae.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-yuntae.mp3", styles:["품격형","감성형"] },
  { name:"최윤아",  tier:"SIGNATURE", tierOrder:0, img:"/images/mc-yuna.jpg",                       url:"https://blog.naver.com/inusmusics/224327229799", profilePath:"/profile-yuna.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-yoona.mp3", styles:["감성형","아나운서형"] },
  { name:"민준호",  tier:"PREMIUM",  tierOrder:1, img:"/images/mc-minjunho.webp", url:"https://blog.naver.com/inusmusics/223597460181", profilePath:"/profile-minjunho.html", desc:"웨딩 사회 경력 10년+", audio:"/audio/mc-minjunho.mp3", styles:["품격형","아나운서형"] },
  { name:"고명준",  tier:"PREMIUM",  tierOrder:1, img:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/cbMnodzCSYqHlMtn.webp", url:"https://m.blog.naver.com/inusmusics/224407344980", profilePath:"/profile-myeongjun.html", desc:"웨딩 전문 사회자", audio:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/ZObjnFnQqOmaHGvg.mp3", styles:["유쾌형","감성형"], imgPos:"50% 15%" },
  { name:"고승범",  tier:"BEST",     tierOrder:2, img:"/images/mc-profile-4_a9e52880.jpg",         url:"https://blog.naver.com/inusmusics/223235771542", profilePath:"/profile-seungbeom.html", desc:"웨딩 사회 경력 5년+",  audio:"/audio/mc-seungbeom.mp3", styles:["품격형"], imgPos:"50% 5%" },
  { name:"김민수",  tier:"SIGNATURE", tierOrder:0, img:"/images/mc-profile-1_33531819.jpg",         url:"https://blog.naver.com/inusmusics/223996383838", profilePath:"/profile-minsu.html", desc:"웨딩 사회 경력 8년+",  audio:"/audio/mc-minsu.mp3", styles:["품격형","아나운서형"] },
  { name:"김선혁",  tier:"BEST",     tierOrder:2, img:"/images/host_sunhyuk_1ed704ab.jpg",         url:"https://blog.naver.com/inusmusics/221025505211", profilePath:"/profile-sunhyuk.html", desc:"웨딩 사회 경력 5년+",  audio:"/audio/mc-sunhyuk.mp3", styles:["아나운서형"] },
  { name: "김태우",  tier:"BEST",     tierOrder:2, img:"/images/mc-taewoo.webp", url:"https://m.blog.naver.com/inusmusics/224364756942", profilePath:"/profile-kimtaewoo.html", desc:"웨딩 사회 경력 5년+", audio:"/audio/mc-taewoo.mp3", styles:["유쾌형"] },
  { name:"이상운",  tier:"BEST",     tierOrder:2, img:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/wgoNWOqnhecIESbf.webp", url:"https://m.blog.naver.com/inusmusics/224413060093", profilePath:"/profile-sangwoon.html", desc:"웨딩 전문 사회자", audio:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/kgSWJrpcDmugppgm.mp3", styles:["품격형","감성형"], imgPos:"50% 23%" },
  { name:"길상우",  tier:"BEST",     tierOrder:2, img:"/images/mc-gilsangwoo.jpg",                 url:"https://blog.naver.com/inusmusics/220802942529", profilePath:"/profile-gilsangwoo.html", desc:"웨딩 사회 경력 5년+",  audio:"/audio/mc-gilsangwoo.mp3", styles:["유쾌형"] },
  { name:"김한솔",  tier:"STANDARD", tierOrder:3, img:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/lJGBLeMCavGuGJBJ.png", url:"https://blog.naver.com/inusmusics/224393408893", profilePath:"/profile-kimhansol.html", desc:"웨딩 전문 사회자", audio:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/SwWITRqBhTiSlunE.mp3", styles:["감성형","유쾌형"], imgPos:"50% 15%" },
  { name:"이도영",  tier:"PREMIUM", tierOrder:1, img:"/images/mc-profile-2_f194877b.jpg",         url:"https://blog.naver.com/inusmusics/223845891681", profilePath:"/profile-idoyoung.html", desc:"웨딩 사회 경력 8년+",  audio:"/audio/mc-idoyoung.mp3", styles:["감성형","아나운서형"] },
  { name:"김범태",  tier:"STANDARD", tierOrder:3, img:"/images/mc-beomtae.webp", url:"https://blog.naver.com/inusmusics/223192531041", profilePath:"/profile-kimbeomtae.html", desc:"웨딩 전문 사회자", audio:"/audio/mc-beomtae.mp3", styles:["감성형","유쾌형"], imgPos:"50% 20%" },
  { name:"심비성",  tier:"STANDARD", tierOrder:3, img:"/images/mc-simbisung.webp", url:"https://blog.naver.com/inusmusics/224198308789", profilePath:"/profile-simbiseong.html", desc:"웨딩 전문 사회자", audio:"/audio/mc-simbisung.mp3", styles:["아나운서형"], imgPos:"50% 20%" },
  { name:"이도건",  tier:"STANDARD", tierOrder:3, img:"/images/mc-idogeon.jpg", url:"https://blog.naver.com/inusmusics/224099418463", profilePath:"/profile-idogeon.html", desc:"웨딩 전문 사회자", audio:"/audio/mc-idogeon.mp3", styles:["아나운서형"] },
  { name:"손진욱",  tier:"BEST",     tierOrder:2, img:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/szGhyZuWuLcNjQKb.webp", url:"https://blog.naver.com/inusmusics/224418630247", profilePath:"/profile-sonjinwook.html", desc:"웨딩 사회 경력 5년+", audio:"https://files.manuscdn.com/user_upload_by_module/session_file/310519663604364385/cMMUGxQiWJMRRtWI.mp3", styles:["품격형","아나운서형"], imgPos:"50% 15%" },
];
const MC_MAP: Record<string, McProfile> = {};
MC_PROFILES.forEach(p => { MC_MAP[p.name] = p; });

const SLOT_RANGES: Record<string, [number, number]> = {
  am: [660, 840], pm1: [840, 960], pm2: [960, 1140],
};
const SLOT_LABELS: Record<string, string> = {
  am: "오전 11~2시", pm1: "오후 2~4시", pm2: "오후 4~7시", other: "기타 시간대",
};


function parseTimeToMin(t: string): number {
  const m = t.match(/(\d+)\s*시\s*(\d+)?/);
  if (m) { let h=parseInt(m[1]); const min=m[2]?parseInt(m[2]):0; if(h>=1&&h<=7)h+=12; return h*60+min; }
  return 9999;
}
function getAssignedMap(slots: Record<string, any[]>) {
  const map: Record<string, number[]> = {};
  ["am","pm1","pm2","other"].forEach(k => {
    (slots[k]||[]).forEach((item: any) => {
      const publicName = resolvePublicEmceeName(item.mc_name);
      if (isPublicScheduleItem(item)) {
        if (!map[publicName]) map[publicName] = [];
        map[publicName].push(parseTimeToMin(item.time));
      }
    });
  });
  return map;
}
function getAvailableMcs(slotKey: string, assignedMap: Record<string, number[]>) {
  const [rangeStart, rangeEnd] = SLOT_RANGES[slotKey] || [0, 0];
  return ALL_EMCEES.filter(name => {
    const times = assignedMap[name] || [];
    const blockedRanges = times.map(t => [t - 150, t + 150] as [number, number]);
    for (let t = rangeStart; t <= rangeEnd; t += 30) {
      if (!blockedRanges.some(([s, e]) => t >= s && t <= e)) return true;
    }
    return false;
  });
}

function sortByTierAndName(names: string[]) {
  return [...names].sort((a,b) => {
    const pa=MC_MAP[a]||{tierOrder:99}; const pb=MC_MAP[b]||{tierOrder:99};
    if(pa.tierOrder!==pb.tierOrder) return pa.tierOrder-pb.tierOrder;
    return a.localeCompare(b,"ko");
  });
}
const C = {
  bg:"linear-gradient(135deg,#0a0f1e 0%,#0d1a2e 50%,#0a1628 100%)",
  card:"rgba(255,255,255,0.05)", cardBorder:"rgba(255,255,255,0.08)",
  mint:"#5BB5A2", mintLight:"rgba(91,181,162,0.15)", mintBorder:"rgba(91,181,162,0.3)",
  gold:"#d4b896", goldLight:"rgba(212,184,150,0.15)", goldBorder:"rgba(212,184,150,0.3)",
  signature:"#c9a961", signatureLight:"rgba(201,169,97,0.15)", signatureBorder:"rgba(201,169,97,0.4)",
  text:"#e2e8f0", textMuted:"#64748b", textSub:"#94a3b8",
};


// 메인 홈페이지와 동일한 내부 프로필 페이지를 현재 화면 위 모달로 표시한다.
function McProfileModal({ profile, onClose }: { profile: McProfile; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${profile.name} 사회자 프로필`}
      onClick={onClose}
      style={{ position:"fixed", inset:0, zIndex:500, display:"flex", alignItems:"center", justifyContent:"center", padding:16, background:"rgba(2,6,23,0.82)", backdropFilter:"blur(7px)" }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{ width:"100%", maxWidth:720, height:"min(86dvh,760px)", display:"flex", flexDirection:"column", overflow:"hidden", borderRadius:16, background:"#0b0b0b", border:"1px solid rgba(212,184,150,0.34)", boxShadow:"0 24px 70px rgba(0,0,0,0.56)" }}
      >
        <div style={{ flexShrink:0, display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, padding:"12px 14px 12px 18px", background:"rgba(11,11,11,0.98)", borderBottom:"1px solid rgba(212,184,150,0.24)" }}>
          <div>
            <div style={{ fontSize:10, letterSpacing:2, color:C.gold, fontWeight:700, marginBottom:2 }}>INUS MUSIC</div>
            <div style={{ fontSize:14, color:"#fff", fontWeight:700 }}>{profile.name} 사회자 프로필</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="프로필 닫기"
            style={{ width:34, height:34, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.22)", background:"rgba(255,255,255,0.08)", color:"#fff", fontSize:20, lineHeight:1, cursor:"pointer" }}
          >
            ×
          </button>
        </div>
        <div style={{ position:"relative", flex:1, minHeight:0, background:"#0b0b0b" }}>
          {!loaded && (
            <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12, color:C.gold, zIndex:1 }}>
              <div style={{ width:30, height:30, borderRadius:"50%", border:"2px solid rgba(212,184,150,0.2)", borderTopColor:C.gold, animation:"scheduleProfileSpin 0.8s linear infinite" }} />
              <span style={{ fontSize:11, letterSpacing:2 }}>PROFILE LOADING</span>
            </div>
          )}
          <iframe
            src={profile.profilePath}
            title={`${profile.name} 사회자 프로필`}
            onLoad={() => setLoaded(true)}
            style={{ width:"100%", height:"100%", border:0, display:loaded ? "block" : "none", background:"#0b0b0b" }}
          />
        </div>
      </div>
      <style>{`@keyframes scheduleProfileSpin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}


// ───────────────────────── 조회 조건 · 날짜/시간 도우미 ─────────────────────────
type RegionKey = "seoul" | "gyeonggi" | "incheon" | "etc";
const REGIONS: { key: RegionKey; label: string }[] = [
  { key: "seoul", label: "서울" },
  { key: "gyeonggi", label: "경기" },
  { key: "incheon", label: "인천" },
  { key: "etc", label: "기타" },
];
const REGION_LABEL: Record<RegionKey, string> = { seoul: "서울", gyeonggi: "경기", incheon: "인천", etc: "기타" };
const isRegionKey = (v: any): v is RegionKey => REGIONS.some(r => r.key === v);

interface Form { date: string; time: string; region: RegionKey; venue: string }
interface DayResult { date: string; available: Record<string, string[]>; assignedCount: number; hasOther: boolean }

const DOW = ["일","월","화","수","목","금","토"];
const pad2 = (n: number) => String(n).padStart(2, "0");
// 한국 시간(KST) 기준 날짜 계산: 기기 시간대와 무관하게 UTC getter 로 읽는다.
const kstNow = () => new Date(Date.now() + 9 * 3600 * 1000);
const ymdOf = (d: Date) => `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
const kstToday = () => ymdOf(kstNow());
const upcomingSaturday = () => {
  const n = kstNow();
  return ymdOf(new Date(n.getTime() + ((6 - n.getUTCDay() + 7) % 7) * 86400000));
};
function parseYmd(s: string): [number, number, number] | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? [y, mo, d] : null;
}
function formatKoDate(s: string, spaced = true) {
  const p = parseYmd(s);
  if (!p) return "";
  return `${p[0]}년 ${p[1]}월 ${p[2]}일${spaced ? " " : ""}(${DOW[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]})`;
}

// 예식 시간: 10:00 ~ 20:00, 30분 단위 21개
const TIME_OPTIONS = Array.from({ length: 21 }, (_, i) => {
  const m = 600 + i * 30;
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
});
function timeLabel(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${h < 12 ? "오전" : "오후"} ${h > 12 ? h - 12 : h}:${pad2(m)}`;
}
// 시간 → 탭. 기존 SLOT_RANGES(am 11:00~14:00, pm1 14:00~16:00, pm2 16:00~19:00) 구간과 동일하다.
function tabForTime(t: string) {
  if (!t) return "am";
  const [h, m] = t.split(":").map(Number);
  const min = h * 60 + m;
  if (min >= 660 && min <= 810) return "am";
  if (min >= 840 && min <= 930) return "pm1";
  if (min >= 960 && min <= 1140) return "pm2";
  return "other";
}

function parseInitial(): { form: Form; any: boolean } {
  const form: Form = { date: upcomingSaturday(), time: "", region: "seoul", venue: "" };
  let any = false;
  if (typeof window === "undefined") return { form, any };
  const q = new URLSearchParams(window.location.search);
  const d = q.get("date") || "";
  if (parseYmd(d) && d >= kstToday()) { form.date = d; any = true; }
  const t = q.get("time") || "";
  if (TIME_OPTIONS.includes(t)) { form.time = t; any = true; }
  const r = q.get("region") || "";
  if (isRegionKey(r)) { form.region = r; any = true; }
  const v = (q.get("venue") || "").trim().slice(0, 60);
  if (v) {
    form.venue = v; any = true;
    if (!isRegionKey(r)) {
      const hit = VENUES.find(x => x.name === v);
      if (hit && hit.region) form.region = hit.region;
    }
  }
  return { form, any };
}
const formKey = (f: Form) => `${f.date}|${f.time}|${f.region}|${f.venue.trim()}`;

// 카카오 상담 메시지 (8-2 형식)
function buildKakaoHref(f: Form, shortlist: string[]) {
  const lines = [
    "안녕하세요. 사회자 상담 신청합니다.",
    `예식일: ${formatKoDate(f.date, false)}${f.time ? " " + timeLabel(f.time) : ""}`,
  ];
  if (f.venue.trim()) lines.push(`예식장: ${f.venue.trim()}`);
  lines.push(`지역: ${REGION_LABEL[f.region]}`);
  if (shortlist.length) lines.push(`관심 사회자: ${shortlist.join(", ")}`);
  return `${KAKAO_URL}?msg=${encodeURIComponent(lines.join("\n"))}`;
}
const isMobileUA = () => typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

// ───────────────────────── 보조 데이터 (schedule-extra-data.json) ─────────────────────────
interface VenueItem { name: string; region: RegionKey | ""; count: number }
const GRADE_PRICES = ((EXTRA as any).gradePrices || {}) as Record<string, string>;
const VENUES: VenueItem[] = (((EXTRA as any).venues || []) as any[])
  .filter(v => v && typeof v.name === "string" && v.name.trim())
  .map(v => ({ name: v.name.trim() as string, region: (isRegionKey(v.region) ? v.region : "") as RegionKey | "", count: Number(v.count) || 0 }));
interface McMedia { videoUrl?: string; reviews?: { text?: string; source?: string }[] }
const MC_MEDIA = ((EXTRA as any).mcMedia || {}) as Record<string, McMedia>;
const getVideoUrl = (name: string) => (MC_MEDIA[name]?.videoUrl || "").trim();
const getReviews = (name: string) =>
  (MC_MEDIA[name]?.reviews || [])
    .filter(r => r && (r.text || "").trim() && (r.source || "").trim())
    .slice(0, 2) as { text: string; source: string }[];
const getPrice = (tier: Tier) => (GRADE_PRICES[tier] || "").toString().trim();
const normText = (s: string) => s.replace(/\s+/g, "").toLowerCase();

// ───────────────────────── 서버 응답 정제 · 캐시 ─────────────────────────
// 응답을 받자마자 "가능한 사회자 / 배정 건수 / 기타 시간대 여부"만 남기고 원본(배정 사회자 상세)은 버린다.
function sanitize(json: any, d: string): DayResult {
  const slots: Record<string, any[]> = json?.slots || {};
  const assignedMap = getAssignedMap(slots);
  const available: Record<string, string[]> = { other: [] };
  ["am", "pm1", "pm2"].forEach(k => { available[k] = sortByTierAndName(getAvailableMcs(k, assignedMap)); });
  const assignedCount = ["am", "pm1", "pm2", "other"].reduce((n, k) => n + (slots[k] || []).filter(isPublicScheduleItem).length, 0);
  const hasOther = (slots["other"] || []).filter(isPublicScheduleItem).length > 0;
  return { date: String(json?.date || d), available, assignedCount, hasOther };
}
const DAY_CACHE = new Map<string, { t: number; v: DayResult }>();
const CACHE_TTL = 5 * 60 * 1000;
const getCached = (d: string) => {
  const e = DAY_CACHE.get(d);
  return e && Date.now() - e.t < CACHE_TTL ? e.v : null;
};
async function fetchDay(d: string, force: boolean): Promise<DayResult> {
  if (!force) { const c = getCached(d); if (c) return c; }
  const res = await fetch(`${API_URL}?date=${encodeURIComponent(d)}`);
  if (!res.ok) throw new Error("http");
  const json = await res.json();
  if (json?.code !== 1) throw new Error("api");
  const v = sanitize(json, d);
  DAY_CACHE.set(d, { t: Date.now(), v });
  return v;
}

// ───────────────────────── 측정 이벤트 (gtag / dataLayer 형식) ─────────────────────────
function track(name: string, params: Record<string, string | number | boolean> = {}) {
  try {
    const w = window as any;
    w.dataLayer = w.dataLayer || [];
    if (typeof w.gtag !== "function") {
      w.gtag = function () { w.dataLayer.push(arguments); };
    }
    w.gtag("event", name, params);
  } catch { /* 측정 실패는 화면에 영향을 주지 않는다 */ }
}

// ───────────────────────── 메타 태그 (이 페이지 전용, 떠날 때 원복) ─────────────────────────
const META_TITLE = "웨딩 사회자 일정 조회 | 날짜별 가능한 사회자 확인 - 이너스뮤직";
const META_DESC = "예식 날짜와 시간만 선택하면 진행 가능한 이너스뮤직 웨딩 사회자를 바로 확인할 수 있습니다. 목소리 듣기와 프로필 비교 후 카카오톡으로 상담하세요.";
const META_URL = "https://www.inusmc.co.kr/schedule";
function useScheduleMeta() {
  useEffect(() => {
    const prevTitle = document.title;
    const targets: Array<[string, string, string]> = [
      ['meta[name="description"]', "content", META_DESC],
      ['meta[property="og:title"]', "content", META_TITLE],
      ['meta[property="og:description"]', "content", META_DESC],
      ['meta[name="twitter:title"]', "content", META_TITLE],
      ['meta[name="twitter:description"]', "content", META_DESC],
      ['meta[property="og:url"]', "content", META_URL],
      ['link[rel="canonical"]', "href", META_URL],
    ];
    const prev = targets.map(([sel, attr]) => document.head.querySelector(sel)?.getAttribute(attr) ?? null);
    document.title = META_TITLE;
    targets.forEach(([sel, attr, value]) => document.head.querySelector(sel)?.setAttribute(attr, value));
    return () => {
      document.title = prevTitle;
      targets.forEach(([sel, attr], i) => {
        if (prev[i] !== null) document.head.querySelector(sel)?.setAttribute(attr, prev[i] as string);
      });
    };
  }, []);
}

// ───────────────────────── 작은 UI 부품 ─────────────────────────
const SANS = "'Apple SD Gothic Neo','Noto Sans KR',sans-serif";
const GRAD = `linear-gradient(135deg,#3d9e8c,${C.mint})`;
const TIER_STYLE: Record<Tier, React.CSSProperties> = {
  SIGNATURE: { background: C.signatureLight, color: C.signature, border: `1px solid ${C.signatureBorder}` },
  PREMIUM:  { background: C.goldLight, color: C.gold, border: `1px solid ${C.goldBorder}` },
  BEST:     { background: C.mintLight, color: C.mint, border: `1px solid ${C.mintBorder}` },
  STANDARD: { background: "rgba(148,163,184,0.1)", color: "#94a3b8", border: "1px solid rgba(148,163,184,0.2)" },
};
const PlayIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" /></svg>);
const PauseIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1" /><rect x="13.8" y="4.5" width="4.2" height="15" rx="1" /></svg>);
const EyeIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></svg>);

const btnBase: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 44, minWidth: 44, padding: "0 12px",
  borderRadius: 10, fontSize: 13, fontWeight: 700, fontFamily: "inherit", cursor: "pointer", textDecoration: "none", boxSizing: "border-box", whiteSpace: "nowrap",
};
const btnGhost: React.CSSProperties = { ...btnBase, background: "rgba(255,255,255,0.06)", border: `1px solid ${C.cardBorder}`, color: C.text };
const btnMint: React.CSSProperties = { ...btnBase, background: GRAD, border: "none", color: "#fff" };

interface MediaState { kind: "voice" | "video"; name: string; where: "card" | "sheet" }
interface MediaCtl {
  media: MediaState | null;
  voice: (name: string, where: "card" | "sheet") => void;
  video: (name: string, where: "card" | "sheet") => void;
  end: () => void;
}

function ytId(url: string): string {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
  return m ? m[1] : "";
}
function VideoPanel({ name, url, onEnd }: { name: string; url: string; onEnd: () => void }) {
  const id = ytId(url);
  const box: React.CSSProperties = { width: "100%", aspectRatio: "16 / 9", borderRadius: 10, background: "#000", border: 0, display: "block" };
  return (
    <div className="sch-fade" style={{ marginTop: 10 }}>
      {id ? (
        <iframe src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`} title={`${name} 사회자 진행 영상`}
          allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen style={box} />
      ) : (
        <video src={url} controls autoPlay playsInline preload="none" onEnded={onEnd} aria-label={`${name} 사회자 진행 영상`} style={box} />
      )}
    </div>
  );
}

// 예식장 검색 입력 (venues 가 비어 있으면 자동완성 없이 일반 텍스트 입력)
function VenueField({ value, onChange, onPick }: { value: string; onChange: (v: string) => void; onPick: (v: VenueItem) => void }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const q = normText(value);
  const list = VENUES.length > 0 && q.length >= 2 ? VENUES.filter(v => normText(v.name).includes(q)).slice(0, 8) : [];
  const show = open && list.length > 0;
  const pick = (v: VenueItem) => { onPick(v); setOpen(false); setHi(-1); };
  return (
    <div style={{ position: "relative" }}>
      <input
        type="text" value={value} placeholder="예식장 이름 검색 (선택)" aria-label="예식장" autoComplete="off" maxLength={60}
        role={VENUES.length ? "combobox" : undefined} aria-expanded={VENUES.length ? show : undefined}
        aria-controls={VENUES.length ? "sch-venue-list" : undefined} aria-autocomplete={VENUES.length ? "list" : undefined}
        aria-activedescendant={show && hi >= 0 ? `sch-venue-${hi}` : undefined}
        onChange={e => { onChange(e.target.value); setOpen(true); setHi(-1); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={e => {
          if (!show) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setHi(h => (h + 1) % list.length); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setHi(h => (h <= 0 ? list.length - 1 : h - 1)); }
          else if (e.key === "Enter" && hi >= 0) { e.preventDefault(); pick(list[hi]); }
          else if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
        }}
        style={fieldStyle}
      />
      {show && (
        <ul id="sch-venue-list" role="listbox" aria-label="예식장 검색 결과"
          style={{ position: "absolute", left: 0, right: 0, top: "calc(100% + 4px)", zIndex: 30, margin: 0, padding: 4, listStyle: "none", background: "#101a2c", border: `1px solid ${C.mintBorder}`, borderRadius: 10, boxShadow: "0 12px 32px rgba(0,0,0,0.45)", maxHeight: 320, overflowY: "auto" }}>
          {list.map((v, i) => (
            <li key={v.name} id={`sch-venue-${i}`} role="option" aria-selected={i === hi}
              onMouseDown={e => { e.preventDefault(); pick(v); }}
              onMouseEnter={() => setHi(i)}
              style={{ minHeight: 44, display: "flex", alignItems: "center", padding: "0 12px", borderRadius: 8, fontSize: 14, color: C.text, cursor: "pointer", background: i === hi ? C.mintLight : "transparent" }}>
              {v.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
const fieldStyle: React.CSSProperties = {
  width: "100%", height: 48, boxSizing: "border-box", padding: "0 14px", background: "rgba(255,255,255,0.08)", border: `1.5px solid ${C.cardBorder}`,
  borderRadius: 10, color: C.text, fontSize: 16, fontFamily: "inherit", outline: "none", colorScheme: "dark", minWidth: 0,
};
const labelStyle: React.CSSProperties = { display: "block", fontSize: 12, fontWeight: 600, color: C.textSub, marginBottom: 5 };

// 사회자 카드
interface CardProps {
  name: string; picked: boolean; onToggle: (name: string) => void; ctl: MediaCtl; onProfile: (p: McProfile) => void;
}
function McCard({ name, picked, onToggle, ctl, onProfile }: CardProps) {
  const p = MC_MAP[name];
  const [imgErr, setImgErr] = useState(false);
  if (!p) return null;
  const price = getPrice(p.tier);
  const videoUrl = getVideoUrl(name);
  const reviews = getReviews(name);
  const voicePlaying = ctl.media?.kind === "voice" && ctl.media.name === name;
  const videoOpen = ctl.media?.kind === "video" && ctl.media.name === name && ctl.media.where === "card";
  const videoPlaying = ctl.media?.kind === "video" && ctl.media.name === name;
  return (
    <article style={{ background: C.card, border: `1px solid ${picked ? C.mint : C.cardBorder}`, boxShadow: picked ? `0 0 0 1px ${C.mint}` : "none", borderRadius: 14, padding: 14, transition: "border-color .2s" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        {p.img && !imgErr ? (
          <img src={p.img} alt={`${name} 사회자`} loading="lazy" decoding="async" width={64} height={64} onError={() => setImgErr(true)}
            style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", objectPosition: p.imgPos || "50% 15%", flexShrink: 0, background: C.mintLight }} />
        ) : (
          <div aria-hidden="true" style={{ width: 64, height: 64, borderRadius: "50%", flexShrink: 0, background: C.mintLight, color: C.mint, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700 }}>{name.charAt(0)}</div>
        )}
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>{name}</span>
            <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 4, ...TIER_STYLE[p.tier] }}>{p.tier}</span>
          </div>
          {price && <div style={{ fontSize: 12, color: C.textSub, marginTop: 5, lineHeight: 1.5 }}>{price}만 원대부터 · 정확한 비용은 상담 시 안내</div>}
          {p.styles.length > 0 && (
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 7 }}>
              {p.styles.map(s => (
                <span key={s} style={{ fontSize: 11, fontWeight: 600, padding: "2px 7px", borderRadius: 4, background: "rgba(91,181,162,0.12)", color: "#a7d9d0", border: `1px solid ${C.mintBorder}` }}>{s}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {reviews.length > 0 && (
        <div style={{ marginTop: 12, display: "grid", gap: 6 }}>
          {reviews.map((r, i) => (
            <div key={i} style={{ fontSize: 12, lineHeight: 1.6, color: C.textSub, wordBreak: "keep-all", paddingLeft: 10, borderLeft: `2px solid ${C.mintBorder}` }}>
              "{r.text}" — {r.source}
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
        {p.audio && (
          <button type="button" onClick={() => ctl.voice(name, "card")} aria-pressed={voicePlaying} aria-label={`${name} 사회자 목소리 ${voicePlaying ? "멈추기" : "듣기"}`}
            style={{ ...btnGhost, gridColumn: videoUrl ? undefined : "1 / -1", ...(voicePlaying ? { background: C.mintLight, borderColor: C.mint, color: C.mint } : {}) }}>
            {voicePlaying ? <PauseIcon /> : <PlayIcon />} 목소리 듣기
          </button>
        )}
        {videoUrl && (
          <button type="button" onClick={() => ctl.video(name, "card")} aria-pressed={videoPlaying} aria-label={`${name} 사회자 진행 영상 ${videoPlaying ? "닫기" : "보기"}`}
            style={{ ...btnGhost, ...(videoPlaying ? { background: C.mintLight, borderColor: C.mint, color: C.mint } : {}) }}>
            {videoPlaying ? <PauseIcon /> : <PlayIcon />} 진행 영상
          </button>
        )}
        <button type="button" onClick={() => onProfile(p)} aria-label={`${name} 사회자 프로필 보기`} style={btnGhost}>
          <EyeIcon /> 프로필 보기
        </button>
        <button type="button" onClick={() => onToggle(name)} aria-pressed={picked} aria-label={`${name} 사회자 후보 ${picked ? "해제" : "담기"}`}
          style={{ ...btnGhost, ...(picked ? { background: C.mintLight, borderColor: C.mint, color: C.mint } : { borderColor: C.mintBorder, color: "#a7d9d0" }) }}>
          {picked ? "후보 담김 ✓" : "후보 담기"}
        </button>
      </div>
      {videoOpen && <VideoPanel name={name} url={videoUrl} onEnd={ctl.end} />}
    </article>
  );
}

// 후보 비교 시트 (모바일: 하단 시트 / PC: 가운데 모달)
function CompareSheet({ names, ctl, onRemove, onClose, kakaoHref, onKakao }: {
  names: string[]; ctl: MediaCtl; onRemove: (n: string) => void; onClose: () => void; kakaoHref: string; onKakao: () => void;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose]);
  const ps = names.map(n => MC_MAP[n]).filter(Boolean) as McProfile[];
  const cols = { display: "grid", gridTemplateColumns: `repeat(${ps.length}, minmax(150px, 1fr))`, gap: 10 } as React.CSSProperties;
  const hasPrice = ps.some(p => getPrice(p.tier));
  const hasStyles = ps.some(p => p.styles.length > 0);
  const hasVoice = ps.some(p => p.audio);
  const hasVideo = ps.some(p => getVideoUrl(p.name));
  const rowGap: React.CSSProperties = { marginTop: 12 };
  const mobile = isMobileUA();
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 400, background: "rgba(2,6,23,0.72)" }}>
      <div role="dialog" aria-modal="true" aria-label="후보 비교" className="sch-sheet" onClick={e => e.stopPropagation()}>
        <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>후보 비교</div>
          <button type="button" onClick={onClose} aria-label="후보 비교 닫기" style={{ ...btnGhost, width: 44, padding: 0, fontSize: 20, lineHeight: 1 }}>×</button>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: "14px 16px 6px" }}>
          <div style={{ minWidth: ps.length * 160 }}>
            <div style={cols}>
              {ps.map(p => (
                <div key={p.name} style={{ textAlign: "center" }}>
                  <img src={p.img} alt={`${p.name} 사회자`} loading="lazy" width={72} height={72}
                    style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", objectPosition: p.imgPos || "50% 15%", background: C.mintLight }} />
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#fff", marginTop: 6 }}>{p.name}</div>
                  <button type="button" onClick={() => onRemove(p.name)} aria-label={`${p.name} 사회자 후보 해제`}
                    style={{ ...btnGhost, minHeight: 44, marginTop: 4, fontSize: 12, color: C.textSub }}>후보 해제</button>
                </div>
              ))}
            </div>
            <div style={{ ...cols, ...rowGap }}>
              {ps.map(p => (
                <div key={p.name} style={{ textAlign: "center" }}>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 4, ...TIER_STYLE[p.tier] }}>{p.tier}</span>
                </div>
              ))}
            </div>
            {hasStyles && (
              <div style={{ ...cols, ...rowGap }}>
                {ps.map(p => (
                  <div key={p.name} style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "center", alignContent: "flex-start" }}>
                    {p.styles.map(s => (
                      <span key={s} style={{ fontSize: 11, fontWeight: 600, padding: "2px 7px", borderRadius: 4, background: "rgba(91,181,162,0.12)", color: "#a7d9d0", border: `1px solid ${C.mintBorder}` }}>{s}</span>
                    ))}
                  </div>
                ))}
              </div>
            )}
            {hasPrice && (
              <div style={{ ...cols, ...rowGap }}>
                {ps.map(p => (
                  <div key={p.name} style={{ textAlign: "center", fontSize: 12, color: C.textSub, lineHeight: 1.5 }}>
                    {getPrice(p.tier) ? `${getPrice(p.tier)}만 원대부터 · 정확한 비용은 상담 시 안내` : ""}
                  </div>
                ))}
              </div>
            )}
            {hasVoice && (
              <div style={{ ...cols, ...rowGap }}>
                {ps.map(p => {
                  const on = ctl.media?.kind === "voice" && ctl.media.name === p.name;
                  return (
                    <div key={p.name} style={{ textAlign: "center" }}>
                      {p.audio && (
                        <button type="button" onClick={() => ctl.voice(p.name, "sheet")} aria-pressed={on} aria-label={`${p.name} 사회자 목소리 ${on ? "멈추기" : "듣기"}`}
                          style={{ ...btnGhost, width: "100%", ...(on ? { background: C.mintLight, borderColor: C.mint, color: C.mint } : {}) }}>
                          {on ? <PauseIcon /> : <PlayIcon />} 목소리 듣기
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {hasVideo && (
              <div style={{ ...cols, ...rowGap }}>
                {ps.map(p => {
                  const url = getVideoUrl(p.name);
                  const on = ctl.media?.kind === "video" && ctl.media.name === p.name;
                  return (
                    <div key={p.name} style={{ textAlign: "center" }}>
                      {url && (
                        <>
                          <button type="button" onClick={() => ctl.video(p.name, "sheet")} aria-pressed={on} aria-label={`${p.name} 사회자 진행 영상 ${on ? "닫기" : "보기"}`}
                            style={{ ...btnGhost, width: "100%", ...(on ? { background: C.mintLight, borderColor: C.mint, color: C.mint } : {}) }}>
                            {on ? <PauseIcon /> : <PlayIcon />} 진행 영상
                          </button>
                          {on && <VideoPanel name={p.name} url={url} onEnd={ctl.end} />}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <div style={{ flexShrink: 0, padding: "12px 16px calc(14px + env(safe-area-inset-bottom))", borderTop: `1px solid ${C.cardBorder}` }}>
          <a href={kakaoHref} onClick={onKakao} {...(mobile ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            style={{ ...btnBase, width: "100%", minHeight: 48, background: "#FEE500", color: "#3A1D1D", fontSize: 15 }}>
            이 후보로 상담 신청
          </a>
        </div>
      </div>
    </div>
  );
}

const PAGE_CSS = `
.sch-grid{display:grid;grid-template-columns:1fr;gap:12px}
@media(min-width:1024px){.sch-grid{grid-template-columns:1fr 1fr}}
.sch-br{display:inline}
.sch-sum-cnt{white-space:nowrap}
@media(max-width:520px){.sch-sum-dot{display:none}.sch-sum-cnt{display:block}}
@media(min-width:768px){.sch-br{display:none}}
.sch-fade{animation:schFade .25s ease-out}
@keyframes schFade{from{opacity:0}to{opacity:1}}
@keyframes schSlide{from{transform:translateY(100%)}to{transform:none}}
@keyframes schSpin{to{transform:rotate(360deg)}}
.sch-sheet{position:fixed;left:0;right:0;bottom:0;max-height:88dvh;display:flex;flex-direction:column;background:#0d1626;border:1px solid rgba(255,255,255,.1);border-radius:20px 20px 0 0;color:#e2e8f0;font-family:${SANS};animation:schSlide .28s ease-out}
@media(min-width:768px){.sch-sheet{left:50%;right:auto;bottom:auto;top:50%;transform:translate(-50%,-50%);width:min(920px,92vw);max-height:84vh;border-radius:16px;animation:schFade .25s ease-out}}
.sch-page button:focus-visible,.sch-page a:focus-visible,.sch-page select:focus-visible,.sch-page input:focus-visible,.sch-sheet button:focus-visible,.sch-sheet a:focus-visible{outline:2px solid #5BB5A2;outline-offset:2px}
.sch-page select:focus,.sch-page input[type=text]:focus{border-color:#5BB5A2 !important}
body.sch-bar-on .sch-kakao-fab{bottom:calc(var(--sch-bar-h,76px) + 16px) !important}
body.sch-bar-on .ai-fab-btn{bottom:calc(var(--sch-bar-h,76px) + 72px) !important}
body.sch-bar-on div.z-\\[70\\]:not(.ai-fab-btn){bottom:calc(var(--sch-bar-h,76px) + 128px) !important}
@media(prefers-reduced-motion:reduce){.sch-fade,.sch-sheet{animation:none !important}}
`;

export default function Schedule() {
  useScheduleMeta();
  const [initial] = useState(parseInitial);
  const [form, setForm] = useState<Form>(initial.form);
  const [applied, setApplied] = useState<Form | null>(null);
  const [result, setResult] = useState<DayResult | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [activeTab, setActiveTab] = useState("am");
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [profile, setProfile] = useState<McProfile | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [scrollTick, setScrollTick] = useState(0);
  const [media, setMedia] = useState<MediaState | null>(null);

  const tok = useRef(0);
  const lastKey = useRef("");
  const retryForm = useRef<Form>(initial.form);
  const autoRan = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const today = kstToday();

  // ── 재생 제어: 한 번에 하나만, 자동 재생 없음 ──
  const stopMedia = useCallback(() => {
    const a = audioRef.current;
    audioRef.current = null;
    if (a) { a.onended = null; a.onerror = null; a.pause(); }
    setMedia(null);
  }, []);
  const ctl: MediaCtl = {
    media,
    end: stopMedia,
    voice: (name, where) => {
      const p = MC_MAP[name];
      if (!p?.audio) return;
      if (media?.kind === "voice" && media.name === name) { stopMedia(); return; }
      stopMedia();
      const a = new Audio(p.audio);
      audioRef.current = a;
      const clear = () => { if (audioRef.current === a) { audioRef.current = null; setMedia(null); } };
      a.onended = clear;
      a.onerror = clear;
      setMedia({ kind: "voice", name, where });
      a.play().catch(clear);
      track("voice_play", { mc_name: name, grade: p.tier });
    },
    video: (name, where) => {
      const p = MC_MAP[name];
      if (!p || !getVideoUrl(name)) return;
      if (media?.kind === "video" && media.name === name) { stopMedia(); return; }
      stopMedia();
      setMedia({ kind: "video", name, where });
      track("video_play", { mc_name: name, grade: p.tier });
    },
  };
  useEffect(() => () => { stopMedia(); window.clearTimeout(toastTimer.current); }, [stopMedia]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  };

  // ── 조회 ──
  const runSearch = async (f: Form, force = false) => {
    if (!parseYmd(f.date)) return;
    const my = ++tok.current;
    stopMedia();
    retryForm.current = f;
    let res = force ? null : getCached(f.date);
    if (!res) {
      setStatus("loading");
      setResult(null);
      try {
        res = await fetchDay(f.date, force);
      } catch {
        if (my !== tok.current) return;
        setResult(null);
        setStatus("error");
        return;
      }
      if (my !== tok.current) return;
    }
    const key = formKey(f);
    if (key !== lastKey.current) setShortlist([]);
    lastKey.current = key;
    const tab = tabForTime(f.time);
    setApplied(f);
    setResult(res);
    setActiveTab(tab);
    setStatus("idle");
    setScrollTick(n => n + 1);
    try {
      const q = `date=${f.date}${f.time ? `&time=${f.time}` : ""}&region=${f.region}${f.venue.trim() ? `&venue=${encodeURIComponent(f.venue.trim())}` : ""}`;
      window.history.replaceState(null, "", `${window.location.pathname}?${q}`);
    } catch { /* 주소 갱신 실패는 무시 */ }
    track("schedule_search", {
      date: f.date, time: f.time, region: f.region, venue_selected: f.venue.trim().length > 0, available_count: (res.available[tab] || []).length,
    });
  };

  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    if (initial.any) runSearch(initial.form);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (scrollTick > 0) summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [scrollTick]);

  useEffect(() => { if (compareOpen && shortlist.length < 2) setCompareOpen(false); }, [compareOpen, shortlist.length]);

  // ── 하단 고정 바 높이 → 카카오/챗봇 플로팅 버튼 위치 ──
  const barOn = !!(result && applied);
  useLayoutEffect(() => {
    if (!barOn) return;
    const el = barRef.current;
    const root = document.documentElement;
    const apply = () => { if (el) root.style.setProperty("--sch-bar-h", `${Math.ceil(el.getBoundingClientRect().height)}px`); };
    apply();
    document.body.classList.add("sch-bar-on");
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(apply) : null;
    if (ro && el) ro.observe(el);
    return () => {
      ro?.disconnect();
      document.body.classList.remove("sch-bar-on");
      root.style.removeProperty("--sch-bar-h");
    };
  }, [barOn]);

  // ── 후보 ──
  const toggleShort = (name: string) => {
    if (shortlist.includes(name)) { setShortlist(shortlist.filter(n => n !== name)); return; }
    if (shortlist.length >= 3) { showToast("후보는 최대 3명까지 담을 수 있습니다."); return; }
    setShortlist([...shortlist, name]);
    track("shortlist_add", { mc_name: name, shortlist_count: shortlist.length + 1 });
  };
  const openCompare = () => {
    stopMedia();
    setCompareOpen(true);
    track("compare_open", { shortlist_count: shortlist.length });
  };
  const closeCompare = useCallback(() => { stopMedia(); setCompareOpen(false); }, [stopMedia]);
  const openProfile = (p: McProfile) => {
    setProfile(p);
    track("profile_view", { mc_name: p.name, grade: p.tier });
  };
  const changeTab = (key: string) => {
    if (key === activeTab) return;
    stopMedia();
    setActiveTab(key);
    track("schedule_tab_change", { slot: key, available_count: (result?.available[key] || []).length });
  };

  // ── 카카오 상담 ──
  const mobile = isMobileUA();
  const linkTarget = mobile ? {} : { target: "_blank", rel: "noopener noreferrer" };
  const kakaoTrack = (entry: "bar" | "compare" | "empty") => {
    if (!applied) return;
    track("kakao_consult", {
      date: applied.date, time: applied.time, region: applied.region, venue_selected: applied.venue.trim().length > 0,
      shortlist_count: entry === "empty" ? 0 : shortlist.length, entry,
    });
  };
  const barHref = applied ? buildKakaoHref(applied, shortlist) : KAKAO_URL;
  const emptyHref = applied ? buildKakaoHref(applied, []) : KAKAO_URL;

  // ── 화면 값 ──
  const avail = result ? result.available[activeTab] || [] : [];
  const showOther = !!result && (result.hasOther || tabForTime(applied?.time || "") === "other");
  const tabs = showOther ? ["am", "pm1", "pm2", "other"] : ["am", "pm1", "pm2"];
  const venueHit = applied && applied.venue.trim() ? VENUES.find(v => v.name === applied.venue.trim()) : undefined;
  const busy = status === "loading";
  const onSubmit = (e: React.FormEvent) => { e.preventDefault(); if (!busy) runSearch(form); };

  return (
    <div className="sch-page" style={{ fontFamily: SANS, background: C.bg, minHeight: "100vh", color: C.text, padding: `0 0 calc(${barOn ? "var(--sch-bar-h,76px) + " : ""}100px)`, boxSizing: "border-box", overflowX: "hidden" }}>
      <style>{PAGE_CSS}</style>

      {/* 상단 네비 */}
      <div style={{ display: "flex", alignItems: "center", padding: "16px 20px", borderBottom: `1px solid ${C.cardBorder}`, background: "rgba(0,0,0,0.3)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 10 }}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 6, color: C.mint, textDecoration: "none", fontSize: 13, fontWeight: 600, padding: "6px 12px", background: C.mintLight, border: `1px solid ${C.mintBorder}`, borderRadius: 8, whiteSpace: "nowrap" }}>
          ← 메인으로
        </a>
        <div style={{ flex: 1, textAlign: "center", fontSize: 15, fontWeight: 700, color: C.text }}>사회자 스케줄 현황</div>
        <div style={{ width: 80 }} />
      </div>

      <div style={{ maxWidth: 920, margin: "0 auto", padding: "8px 16px 24px" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          {/* 하위 메뉴 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
            <a href="/schedule" style={{ textDecoration: "none", textAlign: "center", padding: "10px 8px", color: "#fff", background: GRAD, borderRadius: 10, fontSize: 13, fontWeight: 800 }}>사회자 스케줄</a>
            <a href="/performance-schedule" style={{ textDecoration: "none", textAlign: "center", padding: "10px 8px", color: C.textSub, background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 10, fontSize: 13, fontWeight: 700 }}>주말 주요 편성</a>
          </div>
        </div>

        {/* 헤드라인 · 신뢰 문구 */}
        <div style={{ textAlign: "center", padding: "0 0 8px" }}>
          <div style={{ fontSize: 11, letterSpacing: 3, color: C.mint, fontWeight: 700, marginBottom: 6 }}>INUS MUSIC</div>
          <h1 style={{ margin: 0, fontSize: "clamp(19px,5.4vw,30px)", fontWeight: 800, color: "#fff", lineHeight: 1.3, letterSpacing: "-0.5px", wordBreak: "keep-all" }}>
            우리 예식 날짜에 가능한 사회자,<br className="sch-br" /> 바로 확인하세요
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: 12.5, color: C.textSub, lineHeight: 1.5, wordBreak: "keep-all" }}>날짜와 시간만 선택하면 됩니다 · 연락처는 받지 않습니다</p>
          <p style={{ margin: "8px 0 0", fontSize: 13.5, fontWeight: 500, color: C.mint }}>10년+ · 4만 쌍 · 누적 후기 5,000+</p>
        </div>

        {/* 입력 카드 */}
        <form onSubmit={onSubmit} style={{ maxWidth: 640, margin: "0 auto 20px", background: C.card, borderRadius: 16, padding: "12px 16px 10px", border: `1px solid ${C.cardBorder}` }}>
          <div style={{ display: "grid", gap: 7 }}>
            <div>
              <span style={labelStyle}>예식 날짜</span>
              <DateField value={form.date} min={today} ariaLabel="예식 날짜"
                onChange={v => { if (v && v < today) return; setForm(f => ({ ...f, date: v })); }}
                onEnter={() => { if (!busy) runSearch(form); }}
                textColor={C.text} placeholderColor={C.textSub} iconColor={C.mint}
                style={{ minHeight: 48, background: "rgba(255,255,255,0.08)", border: `1.5px solid ${C.cardBorder}`, borderRadius: 10, padding: "0 14px", minWidth: 0 }} />
            </div>
            <div>
              <label htmlFor="sch-time" style={labelStyle}>예식 시간</label>
              <select id="sch-time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                style={{ ...fieldStyle, color: form.time ? C.text : C.textSub, appearance: "auto" }}>
                <option value="">예식 시간 선택</option>
                {TIME_OPTIONS.map(t => <option key={t} value={t}>{timeLabel(t)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="sch-venue" style={labelStyle}>예식장</label>
              <VenueField value={form.venue}
                onChange={v => setForm(f => ({ ...f, venue: v }))}
                onPick={v => {
                  setForm(f => ({ ...f, venue: v.name, region: v.region || f.region }));
                  track("venue_select", { venue_name: v.name });
                }} />
            </div>
            <div>
              <span id="sch-region-label" style={labelStyle}>예식 지역</span>
              <div role="radiogroup" aria-labelledby="sch-region-label" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
                {REGIONS.map(r => {
                  const on = form.region === r.key;
                  return (
                    <button key={r.key} type="button" role="radio" aria-checked={on} onClick={() => setForm(f => ({ ...f, region: r.key }))}
                      style={{ ...btnBase, padding: 0, fontSize: 14, background: on ? GRAD : "rgba(255,255,255,0.06)", border: on ? "none" : `1.5px solid ${C.cardBorder}`, color: on ? "#fff" : C.textSub }}>
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <button type="submit" disabled={busy || !form.date}
            style={{ ...btnBase, width: "100%", minHeight: 46, marginTop: 10, fontSize: 15, background: GRAD, border: "none", color: "#fff", boxShadow: "0 4px 15px rgba(91,181,162,0.3)", opacity: busy || !form.date ? 0.6 : 1, cursor: busy ? "default" : "pointer" }}>
            {busy ? "확인 중" : "가능한 사회자 확인"}
          </button>
          <div style={{ textAlign: "center", fontSize: 11.5, color: "#8492a6", marginTop: 8 }}>이름·연락처 입력 없이 바로 확인할 수 있습니다</div>
        </form>

        {/* 로딩 */}
        {busy && (
          <div role="status" aria-label="확인 중" style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ width: 36, height: 36, border: `3px solid ${C.mintLight}`, borderTopColor: C.mint, borderRadius: "50%", animation: "schSpin 0.8s linear infinite", margin: "0 auto" }} />
          </div>
        )}

        {/* 실패 */}
        {status === "error" && (
          <div className="sch-fade" style={{ maxWidth: 640, margin: "0 auto", textAlign: "center", padding: "24px 20px", background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 12 }}>
            <div style={{ color: C.text, fontSize: 14, marginBottom: 14, lineHeight: 1.6 }}>일정을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</div>
            <button type="button" onClick={() => runSearch(retryForm.current, true)} style={{ ...btnMint, padding: "0 24px" }}>다시 시도</button>
          </div>
        )}

        {/* 조회 전 안내 */}
        {status === "idle" && !result && (
          <div style={{ textAlign: "center", padding: "24px 20px", color: C.textMuted }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🎤</div>
            <div style={{ fontSize: 14, lineHeight: 1.8 }}>예식 날짜와 시간을 선택하면<br />진행 가능한 사회자를 바로 보여드립니다.</div>
          </div>
        )}

        {/* 결과 */}
        {result && applied && (
          <div className="sch-fade">
            {/* E-1 요약 + 탭 */}
            <div ref={summaryRef} style={{ scrollMarginTop: 84, textAlign: "center", marginBottom: 14, padding: "12px 16px", background: C.card, borderRadius: 12, border: `1px solid ${C.cardBorder}` }}>
              <div aria-live="polite" style={{ fontSize: 16, fontWeight: 700, color: C.text, lineHeight: 1.5 }}>
                <span style={{ color: C.mint }}>{formatKoDate(applied.date)}{applied.time ? ` ${timeLabel(applied.time)}` : ""}</span><span className="sch-sum-dot"> · </span><span className="sch-sum-cnt">상담 가능한 사회자 {avail.length}명</span>
              </div>
              {applied.venue.trim() && <div style={{ fontSize: 12, color: C.textSub, marginTop: 4 }}>{applied.venue.trim()}</div>}
            </div>

            <div role="tablist" aria-label="시간대" style={{ display: "flex", gap: 6, marginBottom: 12, overflowX: "auto" }}>
              {tabs.map(key => {
                const on = activeTab === key;
                const cnt = (result.available[key] || []).length;
                return (
                  <button key={key} type="button" role="tab" aria-selected={on} onClick={() => changeTab(key)}
                    style={{ flex: "1 0 auto", minWidth: 0, minHeight: 52, background: on ? GRAD : C.card, border: on ? "none" : `1.5px solid ${C.cardBorder}`, borderRadius: 12, color: on ? "#fff" : C.textSub, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", lineHeight: 1.4, boxShadow: on ? "0 4px 15px rgba(91,181,162,0.25)" : "none", padding: "0 8px" }}>
                    {SLOT_LABELS[key]}<br />
                    <span style={{ fontSize: 11, background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "1px 6px" }}>가능 {cnt}명</span>
                  </button>
                );
              })}
            </div>

            {/* E-2 지역 안내 */}
            {applied.region !== "seoul" && (
              <div style={{ background: "rgba(91,181,162,0.08)", border: `1px solid ${C.mintBorder}`, borderRadius: 10, padding: "10px 14px", marginBottom: 12, fontSize: 12, color: "#a7d9d0", lineHeight: 1.7 }}>
                선택하신 지역은 이동 시간을 반영해 상담 시 최종 확인해 드립니다.
              </div>
            )}

            {/* E-3 예식장 경험 */}
            {venueHit && venueHit.count >= 1 && (
              <div style={{ textAlign: "center", fontSize: 13, color: C.text, marginBottom: 12, lineHeight: 1.6 }}>
                이너스뮤직은 {venueHit.name}에서 {venueHit.count}회 예식을 진행했습니다.
              </div>
            )}

            {/* E-4 품질 안내 */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 0, marginBottom: 14, padding: "12px 14px", background: C.card, border: `1px solid ${C.mintBorder}`, borderLeft: `4px solid ${C.mint}`, borderRadius: 12 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#fff", marginBottom: 6 }}>이 시간대 상담 가능한 사회자</div>
                <div style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.7, wordBreak: "keep-all" }}>
                  원하셨던 사회자가 마감이어도 괜찮습니다.<br />
                  아래 사회자 모두 <span style={{ color: C.mint, fontWeight: 700 }}>동일한 기준으로 검증</span>된 분들입니다. 이너스뮤직은 특정 한 명이 아닌, 전체 진행 품질을 책임집니다.
                </div>
              </div>
            </div>

            {/* E-5 카드 리스트 */}
            {avail.length === 0 ? (
              <div className="sch-fade" style={{ textAlign: "center", padding: "28px 20px", background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 14 }}>
                <div style={{ fontSize: 14, color: C.text, marginBottom: 14, lineHeight: 1.6 }}>이 시간대는 상담으로 일정을 조율해 드립니다.</div>
                <a href={emptyHref} onClick={() => kakaoTrack("empty")} {...linkTarget}
                  style={{ ...btnBase, minHeight: 48, padding: "0 24px", background: "#FEE500", color: "#3A1D1D", fontSize: 14 }}>
                  카카오톡으로 상담하기
                </a>
              </div>
            ) : (
              <div className="sch-grid">
                {avail.map(name => (
                  <McCard key={name} name={name} picked={shortlist.includes(name)} onToggle={toggleShort} ctl={ctl} onProfile={openProfile} />
                ))}
              </div>
            )}

            {/* E-6 마감 현황 */}
            {result.assignedCount > 0 && (
              <div style={{ textAlign: "center", fontSize: 12, color: "#8492a6", marginTop: 18 }}>
                이 날 이미 {result.assignedCount}건의 예식 진행이 확정되었습니다.
              </div>
            )}
          </div>
        )}
      </div>

      {/* 하단 고정 상담 바 (조회 후에만) */}
      {barOn && (
        <div ref={barRef} style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 90, background: "rgba(10,15,30,0.97)", backdropFilter: "blur(12px)", borderTop: `1px solid ${C.cardBorder}`, padding: "10px 12px calc(8px + env(safe-area-inset-bottom))" }}>
          <div style={{ maxWidth: 640, margin: "0 auto", display: "flex", alignItems: "center", gap: 8 }}>
            {shortlist.length > 0 && <span style={{ fontSize: 12.5, fontWeight: 700, color: C.mint, whiteSpace: "nowrap", flexShrink: 0 }}>후보 {shortlist.length}명 ·</span>}
            {shortlist.length >= 2 && (
              <button type="button" onClick={openCompare} style={{ ...btnGhost, padding: "0 10px", flexShrink: 0, borderColor: C.mintBorder, color: "#a7d9d0" }}>비교하기</button>
            )}
            <a href={barHref} onClick={() => kakaoTrack("bar")} {...linkTarget}
              style={{ ...btnBase, flex: 1, minWidth: 0, minHeight: 46, padding: "0 10px", background: "#FEE500", color: "#3A1D1D", fontSize: 14 }}>
              이 조건으로 상담 신청
            </a>
          </div>
          <div style={{ textAlign: "center", fontSize: 10.5, color: "#8492a6", marginTop: 6 }}>카카오톡으로 연결됩니다 · 상담 시간 오전 10시~오후 7시 (점심 1~2시)</div>
        </div>
      )}

      {/* 토스트 */}
      {toast && (
        <div role="status" aria-live="polite" className="sch-fade"
          style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: "calc(var(--sch-bar-h,0px) + 24px)", zIndex: 450, maxWidth: "calc(100vw - 32px)", padding: "11px 18px", background: "#1e293b", border: `1px solid ${C.mintBorder}`, borderRadius: 10, color: "#fff", fontSize: 13, fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.4)", textAlign: "center" }}>
          {toast}
        </div>
      )}

      {compareOpen && shortlist.length >= 2 && applied && (
        <CompareSheet names={shortlist} ctl={ctl} onClose={closeCompare}
          onRemove={n => setShortlist(s => s.filter(x => x !== n))}
          kakaoHref={barHref} onKakao={() => kakaoTrack("compare")} />
      )}

      {profile && <McProfileModal profile={profile} onClose={() => setProfile(null)} />}

      {/* 카카오톡 플로팅 버튼 */}
      <a className="sch-kakao-fab" href={KAKAO_URL} target="_blank" rel="noopener noreferrer"
        style={{ position: "fixed", bottom: 24, right: 20, display: "flex", alignItems: "center", gap: 8, padding: "12px 18px", minHeight: 44, boxSizing: "border-box", background: "#FEE500", borderRadius: 28, color: "#3A1D1D", fontSize: 13, fontWeight: 700, textDecoration: "none", boxShadow: "0 4px 16px rgba(0,0,0,0.3)", zIndex: 100, whiteSpace: "nowrap" }}>
        💬 카카오 상담
      </a>
    </div>
  );
}
