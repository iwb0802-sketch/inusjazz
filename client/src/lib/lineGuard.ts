/**
 * lineGuard — 모바일 줄바꿈 보정 (한국어 카피 전용)
 *
 * 브라우저가 text-wrap: pretty / balance 를 지원하지 않거나(iOS 26 미만 등),
 * 지원해도 보정하지 못한 경우를 "실제 렌더 결과" 기준으로 찾아서 NBSP/WJ 로 묶습니다.
 *  1) 마지막 줄에 1~3글자만 남는 경우   -> 마지막 단어를 앞 단어와 묶음
 *  2) 줄 맨 앞에 "·" "|" 가 오는 경우   -> 구분 기호를 앞 단어에 붙임
 *  3) 줄 끝이 "(" 로 끊기거나 ")" "," 가 줄 첫머리에 오는 경우 -> Word Joiner 로 붙임
 * 화면 폭이 바뀌면 원문으로 되돌린 뒤 다시 계산합니다. 글자 크기·폰트는 건드리지 않습니다.
 */
const NBSP = "\u00A0";
const WJ = "\u2060";
const SKIP =
  "script,style,noscript,textarea,input,select,option,svg,pre,code,[contenteditable],.sr-only,[data-lg-skip]";

const touched = new Map<Text, { orig: string; mod: string }>();
const memo = new WeakMap<Text, string>();
const dispCache = new Map<Element, string>();

let allowed: (p: string) => boolean = () => true;
let busy = false;
let timer: number | undefined;
let lastW = 0;
let mo: MutationObserver | null = null;
const range = document.createRange();

function rectOf(n: Text, i: number): DOMRect | null {
  try {
    range.setStart(n, i);
    range.setEnd(n, i + 1);
    const rs = range.getClientRects();
    return rs.length ? rs[0] : null;
  } catch {
    return null;
  }
}

function container(n: Text): Element {
  let e = n.parentElement;
  while (e && e !== document.body) {
    let d = dispCache.get(e);
    if (d === undefined) {
      d = getComputedStyle(e).display;
      dispCache.set(e, d);
    }
    if (d !== "inline" && d !== "contents") return e;
    e = e.parentElement;
  }
  return document.body;
}

/** 이 텍스트 노드가 문단(또는 <br> 앞 구간)의 마지막 조각인가 */
function isSegmentEnd(n: Text, c: Element): boolean {
  let s: Node | null = n;
  while (s && s !== c) {
    const nx: ChildNode | null = s.nextSibling;
    if (nx) {
      if (nx.nodeName === "BR") return true;
      if (nx.nodeType === 3 && !(nx.nodeValue || "").trim()) {
        s = nx;
        continue;
      }
      return false;
    }
    s = s.parentNode;
  }
  return true;
}

function plainLen(s: string) {
  return s.replace(/[\s\u00A0\u2060.,!?·)\]”’」』~…:;]/g, "").length;
}

function setVal(n: Text, v: string) {
  const prev = touched.get(n);
  touched.set(n, { orig: prev ? prev.orig : n.nodeValue || "", mod: v });
  n.nodeValue = v;
}

function handle(n: Text) {
  let text = n.nodeValue || "";
  const c = container(n);
  // 한 줄이면 건드리지 않음
  range.selectNodeContents(n);
  const lines = range.getClientRects().length;
  const key = c.clientWidth + ":" + lines + ":" + text;
  if (memo.get(n) === key) return;
  if (lines <= 1) {
    memo.set(n, key);
    return;
  }

  // 3) "(" 뒤에서 끊기는 경우
  for (let i = 0; i < text.length - 1; i++) {
    if (text[i] !== "(" || /[\s\u2060]/.test(text[i + 1])) continue;
    const a = rectOf(n, i);
    const b = rectOf(n, i + 1);
    if (a && b && b.top > a.top + 2) {
      text = text.slice(0, i + 1) + WJ + text.slice(i + 1);
      setVal(n, text);
      i++;
    }
  }

  // 3-b) ")" "," 등 닫는 기호가 줄 맨 앞에 오는 경우
  for (let i = 1; i < text.length; i++) {
    if (!/[),.\]」』”’]/.test(text[i]) || /[\s\u2060\u00A0]/.test(text[i - 1])) continue;
    const a = rectOf(n, i - 1);
    const b = rectOf(n, i);
    if (a && b && b.top > a.top + 2) {
      text = text.slice(0, i) + WJ + text.slice(i);
      setVal(n, text);
      i++;
    }
  }

  // 2) 줄 맨 앞 "·"
  for (let i = 1; i < text.length; i++) {
    if ((text[i] !== "·" && text[i] !== "|") || text[i - 1] !== " ") continue;
    let p = i - 2;
    while (p >= 0 && /\s/.test(text[p])) p--;
    if (p < 0) continue;
    const a = rectOf(n, p);
    const b = rectOf(n, i);
    if (a && b && b.top > a.top + 2) {
      text = text.slice(0, i - 1) + NBSP + text.slice(i);
      setVal(n, text);
    }
  }

  // 1) 마지막 줄 orphan
  if (isSegmentEnd(n, c)) {
    for (let pass = 0; pass < 2; pass++) {
      let e = text.length - 1;
      while (e >= 0 && /\s/.test(text[e])) e--;
      if (e < 1) break;
      const s = text.lastIndexOf(" ", e);
      if (s < 1) break;
      const tail = text.slice(s + 1, e + 1);
      if (plainLen(tail) === 0 || plainLen(tail) > 3) break;
      let p = s - 1;
      while (p >= 0 && /\s/.test(text[p])) p--;
      if (p < 0) break;
      const a = rectOf(n, p);
      const b = rectOf(n, s + 1);
      if (!(a && b && b.top > a.top + 2)) break;
      text = text.slice(0, s) + NBSP + text.slice(s + 1);
      setVal(n, text);
    }
  }
  range.selectNodeContents(n);
  memo.set(n, c.clientWidth + ":" + range.getClientRects().length + ":" + (n.nodeValue || ""));
}

let gen = 0;

function scan() {
  if (!allowed(location.pathname)) return;
  const my = ++gen;
  dispCache.clear();
  const vh = window.innerHeight;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const v = node.nodeValue || "";
      if (v.length < 4 || !/[가-힣A-Za-z]/.test(v)) return NodeFilter.FILTER_REJECT;
      if (!/[ (]/.test(v)) return NodeFilter.FILTER_REJECT;
      const p = node.parentElement;
      if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const list: { n: Text; d: number }[] = [];
  let nd: Node | null;
  while ((nd = walker.nextNode())) {
    const n = nd as Text;
    const r = n.parentElement!.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) continue;
    // 화면에 가까운 것부터 처리
    const d = r.bottom < 0 ? -r.bottom : r.top > vh ? r.top - vh : 0;
    list.push({ n, d });
  }
  list.sort((a, b) => a.d - b.d);
  let idx = 0;
  const step = () => {
    if (my !== gen) return;
    busy = true;
    const t0 = performance.now();
    try {
      while (idx < list.length && performance.now() - t0 < 10) {
        const it = list[idx++];
        if (it.n.isConnected) {
          try {
            handle(it.n);
          } catch {
            /* 한 노드의 오류가 전체를 막지 않도록 */
          }
        }
      }
    } finally {
      busy = false;
      mo?.takeRecords();
    }
    if (idx < list.length) window.setTimeout(step, 16);
  };
  step();
}

function restoreAll() {
  gen++;
  busy = true;
  for (const [n, v] of touched) {
    if (n.isConnected && n.nodeValue === v.mod) n.nodeValue = v.orig;
  }
  touched.clear();
  busy = false;
  mo?.takeRecords();
}

function schedule(ms = 250, throttle = false) {
  if (throttle && timer) return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    timer = undefined;
    const w = document.documentElement.clientWidth;
    if (w !== lastW) {
      lastW = w;
      restoreAll();
    }
    scan();
  }, ms);
}

export function initLineGuard(allow?: (pathname: string) => boolean) {
  if (typeof window === "undefined" || (window as any).__lineGuard) return;
  (window as any).__lineGuard = true;
  if (allow) allowed = allow;
  lastW = document.documentElement.clientWidth;
  mo = new MutationObserver(() => {
    if (!busy) schedule(300);
  });
  mo.observe(document.body, { childList: true, characterData: true, subtree: true });
  window.addEventListener("resize", () => schedule(200), { passive: true });
  window.addEventListener("orientationchange", () => schedule(300), { passive: true });
  window.addEventListener("scroll", () => schedule(200, true), { passive: true });
  window.addEventListener("load", () => schedule(100));
  document.addEventListener("click", () => schedule(500), true);
  document.addEventListener("transitionend", () => schedule(200), true);
  (document as any).fonts?.ready?.then(() => {
    restoreAll();
    schedule(50);
  });
  schedule(400);
}
