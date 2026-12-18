// 고객 화면 표시용 문구 정리. 내부 데이터와 API 응답은 그대로 두고 렌더 시점에만 바꾼다.
export function cleanRegion(region: string) {
  const r = (region || "").trim();
  return /^지역\s*확인\s*중$/.test(r) ? "" : r;
}
export function cleanArrangement(raw: string) {
  let s = (raw || "").trim();
  // 내부 메모 숨김 (괄호째로 붙은 메모 → 단독 메모 순서)
  s = s.replace(/\(\s*코드\s*(?:가능\s*피아노|가능|반주자)\s*\)/g, "");
  s = s.replace(/코드\s*(?:가능|반주자)/g, "");
  s = s.replace(/\.\s*특가/g, "").replace(/특가/g, "");
  // 내부 약칭 → 고객용 표현
  s = s.replace(/주\s*없\s*사회/g, "주례 없는 사회");
  s = s.replace(/주례\s*없는\s*사회/g, "주례 없는 사회");
  s = s.replace(/주례\s*있는\s*사회/g, "주례 있는 사회");
  s = s.replace(/일반\s*사회/g, "주례 있는 사회");
  // 남은 구분자·빈 괄호·꼬리 문자 정리
  s = s.replace(/\(\s*\)/g, "");
  s = s.replace(/[,+]\s*(?=[,+)]|$)/g, "").replace(/(^|\()\s*[,+]\s*/g, "$1");
  s = s.replace(/[_!]+\s*$/g, "").replace(/\s{2,}/g, " ").trim();
  return s;
}
