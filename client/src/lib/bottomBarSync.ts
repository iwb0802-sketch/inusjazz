/**
 * 하단 고정 바 높이 동기화
 * - [data-bottom-bar] 요소의 높이를 CSS 변수로 노출한다.
 *   --inus-bar-h     : 바 전체 높이 (표시 여부와 무관, 푸터 여백 계산용)
 *   --inus-bar-vis-h : 지금 화면에 보이는 바의 높이 (없으면 0, AI 챗봇 위치 계산용)
 * - 바가 있는 페이지에는 <html data-has-bar> 속성을 붙인다.
 */
export function initBottomBarSync() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const root = document.documentElement;
  let raf = 0;
  const watched = new WeakSet<Element>();
  const attrObserver = new MutationObserver(() => schedule());

  const gap = (el: HTMLElement) => Math.round(el.offsetHeight + Math.max(0, parseFloat(getComputedStyle(el).bottom) || 0));
  // 전환 중이면 "도착할 불투명도"를 기준으로 판단해, 챗봇이 바와 같은 타이밍에 비켜나도록 한다
  const shown = (el: HTMLElement) => {
    let o = parseFloat(getComputedStyle(el).opacity || "1");
    try {
      for (const a of el.getAnimations()) {
        if ((a as CSSTransition).transitionProperty !== "opacity") continue;
        const kf = (a.effect as KeyframeEffect).getKeyframes();
        const last = kf[kf.length - 1] as { opacity?: string | number } | undefined;
        if (last && last.opacity != null) o = parseFloat(String(last.opacity));
      }
    } catch {
      /* getAnimations 미지원 환경: 계산된 값 사용 */
    }
    return o >= 0.5;
  };

  function update() {
    raf = 0;
    let full = 0;
    let vis = 0;
    let floatShown = false;
    for (const b of Array.from(document.querySelectorAll<HTMLElement>("[data-bottom-bar]"))) {
      if (!watched.has(b)) {
        watched.add(b);
        attrObserver.observe(b, { attributes: true, attributeFilter: ["class", "style"] });
      }
      const h = gap(b);
      if (h > full) full = h;
      if (shown(b) && h > vis) vis = h;
    }
    // 바는 아니지만 우하단에 떠 있는 요소(예: 허브 홈 카카오 버튼): 챗봇만 그 위로 올린다
    for (const f of Array.from(document.querySelectorAll<HTMLElement>("[data-bottom-float]"))) {
      if (!watched.has(f)) {
        watched.add(f);
        attrObserver.observe(f, { attributes: true, attributeFilter: ["class", "style"] });
      }
      if (shown(f)) {
        floatShown = true;
        const h = gap(f);
        if (h > vis) vis = h;
      }
    }
    root.style.setProperty("--inus-bar-h", full + "px");
    root.style.setProperty("--inus-bar-vis-h", vis + "px");
    if (vis > 0) root.setAttribute("data-bar-up", "");
    else root.removeAttribute("data-bar-up");
    if (full > 0) root.setAttribute("data-has-bar", "");
    else root.removeAttribute("data-has-bar");
    if (floatShown) root.setAttribute("data-has-float", "");
    else root.removeAttribute("data-has-float");
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  document.addEventListener("transitionend", schedule, true);
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  schedule();
}
