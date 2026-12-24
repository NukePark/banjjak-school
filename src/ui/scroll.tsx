// "더 있어요" 표시: 아래(또는 옆)에 안 보이는 것이 남아 있으면 통통 튀는 화살표가 뜬다. 누르면 그쪽으로 넘겨 준다.
// 글을 못 읽는 아이는 목록이 잘려 있어도 더 있는 줄 모른다(부모 제보) → 스크롤되는 곳은 모두 이 부품을 쓴다.
//  - <ScrollY class="…">: 위아래로 넘기는 칸 (옷장·방 물건 목록, 가게 목록)
//  - <ScrollX class="…">: 옆으로 넘기는 줄 (단계 줄, 친구 줄)
//  - <PageMore />: 화면 전체가 아래로 더 있을 때 (App에 한 번)
// 스크롤 자체(overflow)는 .scrolly / .scrollx 가 맡는다. 다른 곳에 overflow: auto를 따로 쓰지 않는다(화면 테스트가 막는다).
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { sfx } from '../core/audio';
import { IconDown, IconNext } from './icons';

/** 이만큼(px)보다 더 가려져 있을 때만 알린다 */
const MIN_MORE = 28;

/** el이 바뀔 때마다(넘기기, 크기·내용 변화, 그림이 뒤늦게 뜸) fn을 한 프레임에 한 번만 부른다 */
function watch(el: HTMLElement, target: HTMLElement | Window, fn: () => void) {
  let raf = 0;
  const tick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; fn(); }); };
  target.addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  addEventListener('animationend', tick, true); // 화면이 떠오르는 움직임이 끝난 뒤의 자리로 다시 잰다
  el.addEventListener('load', tick, true);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(tick) : null;
  ro?.observe(el);
  const mo = new MutationObserver(() => {
    // 새로 들어온 내용의 크기도 지켜본다
    if (ro) for (const c of Array.from(el.children)) ro.observe(c);
    tick();
  });
  mo.observe(el, { childList: true, subtree: true });
  if (ro) for (const c of Array.from(el.children)) ro.observe(c);
  tick();
  return () => {
    cancelAnimationFrame(raf);
    target.removeEventListener('scroll', tick);
    removeEventListener('resize', tick);
    removeEventListener('animationend', tick, true);
    el.removeEventListener('load', tick, true);
    ro?.disconnect();
    mo.disconnect();
  };
}

const smooth = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

interface ScrollProps {
  /** 넘기는 칸에 붙일 이름(모양) */
  class?: string;
  /** 바깥 틀에 붙일 이름 (자리 잡기용) */
  wrap?: string;
  /** 이 값이 바뀌면 맨 처음으로 되돌린다 (예: 다른 칸을 골랐을 때) */
  resetKey?: unknown;
  /**
   * 칸의 아래 끝을 화면 아래 끝에 맞춘다(ScrollY만). 화면도 넘어가고 칸도 넘어가는 "두 겹 스크롤"이 되지 않게.
   * 맞췄을 때 칸이 너무 낮아지면(세로 화면처럼 칸이 아래쪽에 있을 때) 맞추지 않고 CSS의 높이를 그대로 쓴다.
   */
  fit?: boolean;
  children: ComponentChildren;
}
/** fit: 이보다 낮아지면 맞추지 않는다 */
const FIT_MIN = 250;

/** 위아래로 넘기는 칸. 아래에 더 있으면 화살표가 뜬다 */
export function ScrollY({ class: cls = '', wrap = '', resetKey, fit = false, children }: ScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const measure = () => {
      if (fit) {
        // 화면 맨 위에서 잰 칸의 윗자리 → 화면 아래 끝까지 남은 높이
        const room = Math.floor(innerHeight - (el.getBoundingClientRect().top + scrollY) - 14);
        const want = room >= FIT_MIN ? `${room}px` : '';
        if (el.style.maxHeight !== want) el.style.maxHeight = want;
      }
      setMore(el.scrollHeight - el.clientHeight - el.scrollTop > MIN_MORE);
    };
    const off = watch(el, el, measure);
    // 위쪽 내용(칸 고르기 줄 등)의 높이가 바뀌면 다시 잰다
    const ro = fit && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (el.parentElement?.parentElement) ro?.observe(el.parentElement.parentElement);
    return () => { off(); ro?.disconnect(); };
  }, []);
  useEffect(() => { if (ref.current) ref.current.scrollTop = 0; }, [resetKey]);
  const go = () => {
    const el = ref.current!;
    sfx.pop();
    el.scrollBy({ top: el.clientHeight * 0.75, behavior: smooth() });
  };
  return (
    <div class={`scrollwrap ${wrap}`}>
      <div ref={ref} class={`scrolly ${cls}`}>{children}</div>
      {more && <><span class="more-fade" aria-hidden="true" /><button class="more-btn" aria-label="아래에 더 있어요" onClick={go}><i><IconDown size={38} /></i></button></>}
    </div>
  );
}

/** 옆으로 넘기는 줄. 오른쪽에 더 있으면 화살표가 뜬다 */
export function ScrollX({ class: cls = '', wrap = '', resetKey, children }: ScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    return watch(el, el, () => setMore(el.scrollWidth - el.clientWidth - el.scrollLeft > MIN_MORE));
  }, []);
  useEffect(() => { if (ref.current) ref.current.scrollLeft = 0; }, [resetKey]);
  const go = () => {
    const el = ref.current!;
    sfx.pop();
    el.scrollBy({ left: el.clientWidth * 0.7, behavior: smooth() });
  };
  return (
    <div class={`scrollwrap x ${wrap}`}>
      <div ref={ref} class={`scrollx ${cls}`}>{children}</div>
      {more && <><span class="more-fade side" aria-hidden="true" /><button class="more-btn side" aria-label="옆에 더 있어요" onClick={go}><i><IconNext size={34} /></i></button></>}
    </div>
  );
}

/**
 * 화면 전체가 아래로 더 있을 때 화면 아래 가운데에 뜨는 화살표.
 * passive: 놀이 중에는 보이기만 하고 손가락은 그대로 통과시킨다(화살표가 쓰기 칸·보기를 가로막지 않게).
 */
export function PageMore({ hidden = false, passive = false }: { hidden?: boolean; passive?: boolean }) {
  const [more, setMore] = useState(false);
  useEffect(() => {
    const doc = document.documentElement;
    return watch(document.body, window, () => setMore(doc.scrollHeight - innerHeight - scrollY > MIN_MORE + 12));
  }, []);
  if (!more || hidden) return null;
  const go = () => {
    sfx.pop();
    scrollBy({ top: innerHeight * 0.7, behavior: smooth() });
  };
  return (
    <div class={`page-more ${passive ? 'passive' : ''}`}>
      <button class="more-btn" aria-label="아래에 더 있어요" tabIndex={passive ? -1 : 0} onClick={go}><i><IconDown size={38} /></i></button>
    </div>
  );
}
