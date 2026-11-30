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

export function buildPublicDay(date: string, upstream: any) {
  const slots: Record<string, any[]> = upstream?.slots || {};
  const assignedMap = getAssignedMap(slots);
  const totalBooked = ["am", "pm1", "pm2", "other"].reduce(
    (n, k) => n + (Array.isArray(slots[k]) ? slots[k] : []).filter(isPublicScheduleItem).length, 0);
  const out: Record<string, { label: string; available: ReturnType<typeof toPublicMc>[] }> = {};
  (["am", "pm1", "pm2", "other"] as const).forEach(k => {
    const names = k === "other" ? [] : sortByTierAndName(getAvailableMcs(k, assignedMap));
    out[k] = { label: SLOT_LABELS[k], available: names.filter(n => MC_MAP[n]).map(toPublicMc) };
  });
  return { code: 1, date, total_booked: totalBooked, slots: out };
}
