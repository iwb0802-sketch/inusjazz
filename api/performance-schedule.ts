import { Request, Response } from "express";

// 외부 서버(고도호스팅) 응답이 느려서(수 초) 결과를 메모리와 CDN에 함께 캐시한다.
const FRESH_MS = 10 * 60 * 1000; // 이 시간 안에는 그대로 사용
const STALE_MS = 6 * 60 * 60 * 1000; // 이 시간 안에는 오래된 값을 먼저 주고 뒤에서 갱신
const cache = new Map<string, { at: number; data: any }>();
const inflight = new Map<string, Promise<any>>();

// 공개 페이지에는 신부 이름(마스킹 포함)을 내보내지 않고, 편성 문구의 "특가" 표기는 제거한다.
function cleanArrangement(text: unknown) {
  return String(text ?? "")
    .replace(/\s*[,，]\s*특가(?=\s*\))/g, "")
    .replace(/\(\s*특가\s*\)/g, "")
    .replace(/\s*[,，]\s*특가/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function sanitize(data: any, excludeMc: boolean) {
  if (!data || !Array.isArray(data.days)) return data;
  data.days = data.days.map((day: any) => ({
    ...day,
    events: (Array.isArray(day.events) ? day.events : [])
      .map(({ bride_name: _omit, ...event }: any) => ({ ...event, arrangement: cleanArrangement(event?.arrangement) }))
      .filter((event: any) => !excludeMc || !/사회(?:자|\s*지정)?/u.test(String(event?.arrangement || ""))),
  }));
  if (excludeMc) data.exclude_mc = "Y";
  return data;
}

async function load(date: string, excludeMc: boolean) {
  const apiUrl = `http://bnsmusics.godohosting.com/bns/admin/performance_schedule_api.php?date=${encodeURIComponent(date)}${excludeMc ? "&exclude_mc=1" : ""}`;
  const response = await fetch(apiUrl, { signal: AbortSignal.timeout(10000) });
  const data = await response.json();
  // 고도호스팅 API 수정본이 반영되기 전에도 전용 탭은 사회 표기가 있는 편성을 숨긴다.
  return sanitize(data, excludeMc);
}

function refresh(key: string, date: string, excludeMc: boolean) {
  let p = inflight.get(key);
  if (!p) {
    p = load(date, excludeMc)
      .then(data => {
        if (data?.code === 1) cache.set(key, { at: Date.now(), data });
        return data;
      })
      .finally(() => inflight.delete(key));
    inflight.set(key, p);
  }
  return p;
}

export default async function handler(req: Request, res: Response) {
  const date = req.query.date as string;
  const excludeMc = req.query.exclude_mc === "1";
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.json({ code: -1, message: "날짜를 입력해주세요." });
  }

  const key = `${date}|${excludeMc ? 1 : 0}`;
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    const hit = cache.get(key);
    const age = hit ? Date.now() - hit.at : Infinity;
    let data: any;
    if (hit && age < FRESH_MS) {
      data = hit.data;
    } else if (hit && age < STALE_MS) {
      data = hit.data;
      refresh(key, date, excludeMc).catch(() => {});
    } else {
      data = await refresh(key, date, excludeMc);
    }
    if (data?.code === 1) {
      res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=21600");
    } else {
      res.setHeader("Cache-Control", "no-store");
    }
    res.json(data);
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    res.json({ code: -1, message: "서버 연결에 실패했습니다." });
  }
}
