// 상담 가능 사회자 계산 (서버 전용).
// 배정 기준: 앞뒤 2시간 30분(±150분) 이내에 다른 예식이 없으면 상담 가능.
// 입력은 고도호스팅 원본 응답이며, 결과에는 공개 프로필 정보와 건수만 담는다.
import { ALL_EMCEES, MC_MAP, type McProfile } from "../shared/mcRoster.js";

// 공개 스케줄에 표시하지 않는 사회자
const HIDDEN_PUBLIC_EMCEES = ["김성환"];
const isPublicEmcee = (name: string) => ALL_EMCEES.includes(name) && !HIDDEN_PUBLIC_EMCEES.includes(name);

// 운영 DB에 기존 이름(공백준) 또는 현재 공개 이름(고명준)으로 저장된 배정을 하나로 통합한다.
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

const SLOT_RANGES: Record<string, [number, number]> = {
  am: [660, 840], pm1: [840, 960], pm2: [960, 1140],
};
const SLOT_LABELS: Record<string, string> = {
  am: "오전 11~2시", pm1: "오후 2~4시", pm2: "오후 4~7시", other: "기타 시간대",
};

function parseTimeToMin(t: string): number {
  const m = String(t ?? "").match(/(\d+)\s*시\s*(\d+)?/);
  if (m) { let h = parseInt(m[1]); const min = m[2] ? parseInt(m[2]) : 0; if (h >= 1 && h <= 7) h += 12; return h * 60 + min; }
  return 9999;
}
function getAssignedMap(slots: Record<string, any[]>) {
  const map: Record<string, number[]> = {};
  ["am", "pm1", "pm2", "other"].forEach(k => {
    (Array.isArray(slots[k]) ? slots[k] : []).forEach((item: any) => {
      if (isPublicScheduleItem(item)) {
        const publicName = resolvePublicEmceeName(item.mc_name);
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
// 시간을 지정해 조회하면, 그 시간의 앞뒤 2시간(±120분) 이내에 예식이 있는 사회자는 그 시간대 탭에서 뺀다.
const TIME_EXCLUDE_MIN = 120;
// 클라이언트 tabForTime 과 같은 구간
function slotForClock(min: number): string {
  if (min >= 660 && min <= 810) return "am";
  if (min >= 840 && min <= 930) return "pm1";
  if (min >= 960 && min <= 1140) return "pm2";
  return "other";
}
function parseClock(t?: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(t || "");
  if (!m) return null;
  const h = +m[1], mi = +m[2];
  return h <= 23 && mi <= 59 ? h * 60 + mi : null;
}
function excludeNearTime(names: string[], clock: number, assignedMap: Record<string, number[]>) {
  return names.filter(n => !(assignedMap[n] || []).some(t => t < 9000 && Math.abs(t - clock) <= TIME_EXCLUDE_MIN));
}
// 이 시간대 안에서 자리가 나더라도, 앞뒤로 걸치는 예식 시각 (예: "11시"). 장소·예식장은 담지 않는다.
function fmtClock(min: number): string {
  const h = Math.floor(min / 60), m = min % 60, hh = h > 12 ? h - 12 : h;
  return m ? `${hh}시 ${m}분` : `${hh}시`;
}
function nearbyTimes(slotKey: string, times: number[]): string[] {
  const [s, e] = SLOT_RANGES[slotKey] || [0, 0];
  return Array.from(new Set(times.filter(t => t < 9000 && t >= s - 150 && t <= e + 150))).sort((a, b) => a - b).map(fmtClock);
}
// 등급순(SIGNATURE → PREMIUM → BEST → STANDARD), 같은 등급은 이름순
function sortByTierAndName(names: string[]) {
  return [...names].sort((a, b) => {
    const pa = MC_MAP[a] || { tierOrder: 99 }; const pb = MC_MAP[b] || { tierOrder: 99 };
    if (pa.tierOrder !== pb.tierOrder) return pa.tierOrder - pb.tierOrder;
    return a.localeCompare(b, "ko");
  });
}
function toPublicMc(name: string) {
  const p = MC_MAP[name] as McProfile;
  return { mc_name: p.name, grade: p.tier, tags: [...p.styles], photo: p.img, voice: p.audio, profile_url: p.profilePath };
}

export function buildPublicDay(date: string, upstream: any, time?: string) {
  const slots: Record<string, any[]> = upstream?.slots || {};
  const assignedMap = getAssignedMap(slots);
  const totalBooked = ["am", "pm1", "pm2", "other"].reduce(
    (n, k) => n + (Array.isArray(slots[k]) ? slots[k] : []).filter(isPublicScheduleItem).length, 0);
  const clock = parseClock(time);
  const timeSlot = clock === null ? "" : slotForClock(clock);
  const out: Record<string, { label: string; available: (ReturnType<typeof toPublicMc> & { nearby?: string[] })[] }> = {};
  (["am", "pm1", "pm2", "other"] as const).forEach(k => {
    let names = k === "other" ? [] : getAvailableMcs(k, assignedMap);
    if (clock !== null && k === timeSlot) names = excludeNearTime(names, clock, assignedMap);
    names = sortByTierAndName(names);
    out[k] = {
      label: SLOT_LABELS[k],
      available: names.filter(n => MC_MAP[n]).map(n => {
        const nearby = nearbyTimes(k, assignedMap[n] || []);
        return nearby.length ? { ...toPublicMc(n), nearby } : toPublicMc(n);
      }),
    };
  });
  return { code: 1, date, total_booked: totalBooked, slots: out };
}
