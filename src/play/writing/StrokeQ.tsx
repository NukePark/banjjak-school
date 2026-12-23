// 순서대로 쓰기: 획을 하나씩, 쓰는 순서와 방향대로 따라 그린다.
//  1) 손 그림이 먼저 한 번 보여 준다  2) 반짝이는 점에서 시작해 길을 따라 끌면 색이 칠해진다
//  3) 한 획이 끝나면 다음 획, 한 글자가 끝나면 다음 글자. 틀렸다는 표시나 소리는 없다
//     (길에서 벗어나거나 거꾸로 가면 그냥 칠해지지 않고, 손을 떼도 칠한 데까지는 남는다).
// 화면 모양은 src/styles/stroke.css, 획 데이터는 ./strokes.ts
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { say, sfx, whenQuiet } from '../../core/audio';
import { state } from '../../core/store';
import { LINES } from '../../content/lines';
import { SpeakerButton } from '../../ui/bits';
import { confetti } from '../../ui/fx';
import { praise, type Done } from '../kit';
import { strokesOf } from './strokes';
import '../../styles/stroke.css';

type Pt = [number, number];
/** 방향 표시(꺾쇠) 하나: 자리와 기울기, 길 위에서 몇 번째 점인지 */
interface Mark { x: number; y: number; a: number; i: number }
interface Geo {
  d: string;
  len: number;
  /** 길을 약 1칸 간격으로 나눈 점들 (100×100 칸 기준) */
  pts: Pt[];
  /** 점(i, j의 점)처럼 아주 짧은 획: 콕 누르기만 하면 된다 */
  dot: boolean;
  marks: Mark[];
}

let ruler: SVGPathElement | null = null;
/** 획을 1칸 간격의 점들로 바꾼다 (길이 재기는 화면에 붙은 path로) */
function measure(d: string): Geo {
  if (!ruler) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;left:-9px;top:-9px;visibility:hidden';
    ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.appendChild(ruler);
    document.body.appendChild(svg);
  }
  ruler.setAttribute('d', d);
  const len = ruler.getTotalLength();
  const n = Math.max(1, Math.ceil(len));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const q = ruler.getPointAtLength((len * i) / n);
    pts.push([+q.x.toFixed(2), +q.y.toFixed(2)]);
  }
  // 방향 표시: 16칸마다 하나 (짧은 획은 가운데 하나), 끝에 너무 붙지 않게
  const marks: Mark[] = [];
  const at = (i: number) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
    marks.push({ x: pts[i][0], y: pts[i][1], a: +((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI).toFixed(1), i });
  };
  if (len >= 26) for (let s = 12; s <= len - 7; s += 16) at(Math.round((s / len) * n));
  else if (len >= 9) at(Math.round(n * 0.6));
  return { d, len, pts, dot: len < 3, marks };
}
const geoCache = new Map<string, Geo>();
const geoOf = (d: string) => {
  let g = geoCache.get(d);
  if (!g) geoCache.set(d, (g = measure(d)));
  return g;
};

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
let padSeq = 0;

/** 다 쓴 글자 위에서 터지는 별: [가로, 세로(별 크기의 %, 칸 밖으로는 안 나가게), 늦게 시작(초)] */
const SPARKS: [number, number, number][] = [[-220, -200, 0], [200, -230, 0.06], [250, 10, 0.12], [180, 220, 0.04], [-190, 210, 0.1], [-250, -10, 0.16]];

export interface StrokeQProps {
  prompt: ComponentChildren;
  speak?: () => void;
  /** 쓸 글자들 (모두 획 데이터가 있어야 한다: hasStrokes(chars)) */
  chars: string[];
  /** 다 쓴 뒤 읽어 줄 말 (예: 글자 이름). 칭찬이 끝난 다음에 부른다 */
  after?: () => void;
  done: Done;
}

export function StrokeQ({ prompt, speak, chars, after, done }: StrokeQProps) {
  const glyphs = useMemo(() => chars.map((c) => (strokesOf(c) ?? []).map(geoOf)), []);
  const firstCi = Math.max(0, glyphs.findIndex((g) => g.length > 0));
  const [uid] = useState(() => `sq${++padSeq}`);
  const [ci, setCi] = useState(firstCi);
  const [si, setSi] = useState(0);
  const [idx, setIdx] = useState(0);
  const [demo, setDemo] = useState(-1); // 보여 주는 중이면 0 이상
  const [fin, setFin] = useState(false);
  const [nudge, setNudge] = useState(0); // 시작점을 한 번 더 통통 (엉뚱한 곳을 눌렀을 때)
  const live = useRef({
    ci: firstCi, si: 0, idx: 0, on: false, fin: false, helped: 0, miss: 0,
    pid: -1, pen: false, prev: null as Pt | null, rect: null as DOMRect | null, tol: 16, alive: true,
  });
  const cells = useRef<(SVGSVGElement | null)[]>([]);
  const raf = useRef(0);
  const demoT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const nextT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const idle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const cur = () => glyphs[live.current.ci]?.[live.current.si];

  /* ---------- 보여 주기 ---------- */

  const stopDemo = () => {
    cancelAnimationFrame(raf.current);
    clearTimeout(demoT.current);
    setDemo(-1);
  };
  const showDemo = (byChild = false) => {
    const L = live.current, g = cur();
    if (!g || L.fin || L.on || !L.alive) return;
    if (byChild) L.helped++;
    stopDemo();
    const last = g.pts.length - 1;
    // 이미 칠한 데가 있으면 거기서부터 이어서 보여 준다
    const from = Math.min(L.idx, last), span = last - from;
    if (reducedMotion() || g.dot || span < 2) {
      // 동작 줄이기: 움직이지 않고 다 그린 모습만 잠깐
      setDemo(last);
      demoT.current = setTimeout(stopDemo, 1200);
      return;
    }
    const dur = Math.min(1700, Math.max(620, span * 13));
    let t0 = 0;
    const step = (t: number) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setDemo(from + Math.round(e * span));
      if (k < 1) raf.current = requestAnimationFrame(step);
      else demoT.current = setTimeout(stopDemo, 450);
    };
    setDemo(from);
    raf.current = requestAnimationFrame(step);
  };
  /** 한동안 손을 안 대면 한 번 더 보여 준다 */
  const armIdle = () => {
    clearTimeout(idle.current);
    if (live.current.fin) return;
    idle.current = setTimeout(() => { showDemo(); armIdle(); }, 8000);
  };

  useEffect(() => {
    const L = live.current;
    L.alive = true;
    speak?.();
    if (!glyphs.some((g) => g.length)) { L.fin = true; setFin(true); done(true, true); return; } // 획 데이터가 없는 글자뿐 (오면 안 됨)
    nextT.current = setTimeout(() => showDemo(), 600);
    armIdle();
    return () => {
      L.alive = false;
      clearTimeout(nextT.current);
      clearTimeout(demoT.current);
      clearTimeout(idle.current);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  /* ---------- 획 하나 끝 ---------- */

  const finishStroke = () => {
    const L = live.current;
    L.on = false;
    L.prev = null;
    let nc = L.ci, ns = L.si + 1;
    if (ns >= glyphs[nc].length) {
      ns = 0;
      do nc++; while (nc < glyphs.length && !glyphs[nc].length);
    }
    if (nc >= glyphs.length) {
      // 다 썼다: 반짝이 + 칭찬 → (있으면) 글자 이름 읽기 → 다음 문제
      L.fin = true;
      setFin(true);
      clearTimeout(idle.current);
      stopDemo();
      sfx.ok();
      confetti(18);
      praise();
      const first = L.helped === 0;
      if (!after) return done(true, first);
      // 칭찬이 끊기지 않게 끝난 다음에 읽고, 그 말이 시작된 뒤에 넘긴다(Round가 말이 끝나길 기다린다)
      void Promise.all([whenQuiet(3500), sleep(700)]).then(() => {
        if (L.alive) after();
        done(true, first);
      });
      return;
    }
    sfx.pop();
    L.ci = nc;
    L.si = ns;
    L.idx = 0;
    L.miss = 0;
    setCi(nc);
    setSi(ns);
    setIdx(0);
    clearTimeout(nextT.current);
    nextT.current = setTimeout(() => showDemo(), 280);
    armIdle();
  };

  /* ---------- 손가락·펜슬 따라가기 ---------- */

  const toCell = (e: { clientX: number; clientY: number }): Pt => {
    const r = live.current.rect!;
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };

  /**
   * 손가락이 길 위에서 앞으로 간 만큼만 칠한다.
   * 지금 자리에서 "손가락이 움직인 거리 + 조금" 앞까지만 보므로 건너뛰거나 거꾸로 그을 수 없고,
   * 8자처럼 길이 겹치는 곳에서도 엉뚱한 데로 넘어가지 않는다.
   */
  const advance = (p: Pt) => {
    const L = live.current, g = cur();
    if (!g || L.fin) return;
    const last = g.pts.length - 1;
    const moved = L.prev ? dist(p, L.prev) : 0;
    L.prev = p;
    const win = Math.min(last, L.idx + Math.ceil(moved * 1.8) + 4);
    let best = L.idx, bd = dist(p, g.pts[L.idx]);
    for (let j = L.idx + 1; j <= win; j++) {
      const d = dist(p, g.pts[j]);
      if (d <= bd) { bd = d; best = j; }
    }
    if (bd > L.tol) return;
    if (best > L.idx) { L.idx = best; setIdx(best); }
    if (L.idx >= last - Math.min(3, Math.floor(last * 0.12))) finishStroke();
  };

  const down = (e: PointerEvent) => {
    const L = live.current, g = cur();
    if (L.fin || !g) return;
    e.preventDefault();
    // 쓰는 중에 손바닥이 닿아도 쓰던 획은 그대로 (펜슬이 닿으면 펜슬로 바꾼다)
    if (L.on && !(e.pointerType === 'pen' && !L.pen)) return;
    const cell = cells.current[L.ci];
    if (!cell) return;
    clearTimeout(nextT.current);
    stopDemo();
    armIdle();
    L.rect = cell.getBoundingClientRect();
    // 길에서 벗어나도 되는 정도 (100칸 기준). 부모 설정의 쓰기 판정(너그럽게·보통·정확하게)을 따르되,
    // 칸이 작을 때는 손가락 굵기(약 26px)만큼은 늘 봐준다
    const base = [16, 13, 10][state.value.settings.writeLv] ?? 16;
    L.tol = Math.min(30, Math.max(base, (26 / Math.max(1, L.rect.width)) * 100));
    const p = toCell(e);
    // 반짝이는 점(또는 칠하다 만 곳) 가까이에서 시작해야 한다
    if (dist(p, g.pts[L.idx]) > L.tol * 1.4) {
      L.on = false;
      setNudge((n) => n + 1);
      if (++L.miss >= 3) { L.miss = 0; showDemo(); }
      return;
    }
    try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* 없음 */ }
    L.on = true;
    L.pid = e.pointerId;
    L.pen = e.pointerType === 'pen';
    L.prev = null;
    L.miss = 0;
    if (g.dot) return finishStroke();
    advance(p);
  };
  const move = (e: PointerEvent) => {
    const L = live.current;
    if (!L.on || e.pointerId !== L.pid) return;
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of evs.length ? evs : [e]) {
      if (!L.on) break;
      advance(toCell(ev));
    }
  };
  const up = (e: PointerEvent) => {
    const L = live.current;
    if (e.pointerId !== L.pid) return;
    if (L.on) {
      L.on = false;
      L.prev = null;
      // 거의 다 와서 손을 뗐으면 끝난 것으로
      const g = cur();
      if (g) {
        const last = g.pts.length - 1;
        if (L.idx >= last * 0.85 && last - L.idx <= 9) finishStroke();
      }
    }
    armIdle();
  };

  /* ---------- 화면 ---------- */

  const n = chars.length;
  const rows = n > 5 ? 2 : 1;
  const cols = Math.ceil(n / rows);
  const ink = `url(#${uid}) #b565e8`;

  return (
    <>
      <div class="qtext">
        {prompt}
        {speak && <SpeakerButton onClick={speak} />}
      </div>
      <div class={`strokepad ${rows > 1 ? 'rows2' : ''} ${fin ? 'fin' : ''}`} style={`--n:${n};--cols:${cols}`}
        data-step={fin ? 'fin' : `${ci}:${si}`}
        onPointerDown={(e) => down(e as unknown as PointerEvent)} onPointerMove={(e) => move(e as unknown as PointerEvent)}
        onPointerUp={(e) => up(e as unknown as PointerEvent)} onPointerCancel={(e) => up(e as unknown as PointerEvent)}
        onContextMenu={(e) => e.preventDefault()}>
        {glyphs.map((g, k) => {
          const active = k === ci && !fin;
          const cellDone = fin || k < ci;
          const curG = active ? g[si] : undefined;
          const last = curG ? curG.pts.length - 1 : 0;
          const dash = (i: number) => `${((curG!.len * i) / Math.max(1, last)).toFixed(2)} ${(curG!.len + 20).toFixed(0)}`;
          const head = curG ? curG.pts[Math.min(last, demo >= 0 ? demo : idx)] : undefined;
          return (
            <div key={k} class={`strokecell ${active ? 'on' : cellDone ? 'done' : 'wait'}`} data-char={chars[k]}>
              <svg viewBox="0 0 100 100" aria-hidden="true" ref={(el) => { cells.current[k] = el as SVGSVGElement | null; }}>
                <defs>
                  {k === 0 && (
                    <linearGradient id={uid} gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="90" y2="90">
                      <stop offset="0" stop-color="#ff5fa2" />
                      <stop offset="1" stop-color="#8f6bf2" />
                    </linearGradient>
                  )}
                </defs>
                <path d="M50 9V91M9 50H91" class="sc-cross" />
                {g.map((s, j) => {
                  const isDone = cellDone || (k === ci && j < si);
                  return <path key={j} d={s.d} class={`sc-stroke ${isDone ? 'done' : ''}`} style={isDone ? { stroke: ink } : undefined} />;
                })}
                {curG && head && (
                  <>
                    <path d={curG.d} class="sc-track" data-cur="1" />
                    {/* 가는 방향: 아직 안 칠한 곳의 꺾쇠가 차례로 반짝인다 */}
                    {curG.marks.map((m, q) => m.i > idx + 3 && (
                      <path key={q} d="M-1.9 -2.5L1.5 0L-1.9 2.5" class="sc-mark" style={`--k:${q}`} transform={`translate(${m.x} ${m.y}) rotate(${m.a})`} />
                    ))}
                    {idx > 0 && <path d={curG.d} class="sc-ink" style={{ stroke: ink, strokeDasharray: dash(idx) }} />}
                    {demo >= 0 && <path d={curG.d} class="sc-ghost" style={{ strokeDasharray: dash(Math.max(demo, 0.4)) }} />}
                    {/* 아직 안 쓴 획의 시작점에 순서 번호 */}
                    {g.map((s, j) => j > si && (
                      <g key={j} class="sc-num" transform={`translate(${s.pts[0][0]} ${s.pts[0][1]})`}>
                        <circle r="4.4" />
                        <text y="2">{j + 1}</text>
                      </g>
                    ))}
                    {demo >= 0 ? (
                      <g class="sc-hand" transform={`translate(${head[0]} ${head[1]})`}>
                        <circle r="5" class="sc-tip" />
                        <path d="M-2.6 8.5V1.4a2.6 2.6 0 0 1 5.2 0V6.2a1.7 1.7 0 0 1 3.4 .3a1.7 1.7 0 0 1 3.3 .6a1.6 1.6 0 0 1 3.1 .8V13.500a6 6 0 0 1 -6 6H3.4a6 6 0 0 1 -5 -2.800L-5.8 11.600a2 2 0 0 1 3.2 -2.300Z" transform="rotate(-18) scale(1.35)" />
                      </g>
                    ) : (
                      <g class="sc-head" transform={`translate(${head[0]} ${head[1]})`}>
                        <circle r="8" class="sc-halo" />
                        <g key={nudge} class={nudge ? 'sc-nudge' : ''}>
                          <circle r="6.3" class="sc-dot" />
                          {idx === 0
                            ? <text y="2.9">{si + 1}</text>
                            : <path class="sc-star" d="M0 -4.4L1.3 -1.4 4.4 -1.3 1.9 .8 2.7 3.9 0 2.2 -2.7 3.9 -1.9 .8 -4.4 -1.3 -1.3 -1.400Z" />}
                        </g>
                      </g>
                    )}
                  </>
                )}
              </svg>
              {cellDone && SPARKS.map(([dx, dy, dl], q) => <i key={q} class="sc-spark" style={`--dx:${dx}%;--dy:${dy}%;--dl:${dl}s`} />)}
            </div>
          );
        })}
      </div>
      <div class="row">
        <button class="btn soft stroke-show" aria-label="보여 줘" onClick={() => { sfx.pop(); say(LINES.watchFirst); showDemo(true); }} disabled={fin}>
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.500S21.5 12 21.5 12s-3.5 6.5-9.5 6.500S2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></svg>
          보여 줘
        </button>
      </div>
    </>
  );
}
