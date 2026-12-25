// 색칠 공부: 색을 고르고 그림의 칸을 누르면 칠해진다. "마음대로"와 "숫자대로"(칸의 숫자와 같은 색으로) 두 가지.
// 그림은 별로 사고(처음 세 장은 그냥), 금색·무지개·반짝이 같은 특별 물감도 별로 산다. 다 칠한 그림은 액자로 만들어 친구 방에 건다.
import { useEffect, useRef, useState } from 'preact/hooks';
import '../styles/art.css';
import { en, hush, say, sfx } from '../core/audio';
import { sino } from '../core/korean';
import { addStars, mutate, state } from '../core/store';
import { LINES } from '../content/lines';
import { Dialog, Pic, StarIcon } from '../ui/bits';
import { confirmBuy, notEnough } from '../ui/shop';
import { closeModal, openModal } from '../ui/router';
import { confetti } from '../ui/fx';
import { ScrollX } from '../ui/scroll';
import { ART_BONUS, ART_COLORS, ART_GROUPS, ART_H, ART_INK, ART_PAGES, ART_PAINTS, ART_W, allColored, artFrameId, artPage, numberDone, paintById, type ArtGroup, type ArtPage, type ArtRegion, type Paint } from './art-pages';
import { ArtInk, ArtPicture, PaintDefs, PaintDot, paintFill, useUid } from './art-view';
import { PlaceTitle } from './parts';

const ownsPage = (p: ArtPage) => !p.cost || state.value.art.pages.includes(p.id);
const ownsPaint = (p: Paint) => !p.cost || state.value.art.paints.includes(p.id);
const ERASER = 'eraser';
/** 마지막에 쓰던 색 (다른 그림을 열어도 그대로) */
let lastPaint = 'pink';
let seq = 0;

const IconNumbers = () => (
  <svg class="art-icon" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="14" cy="15" r="11" fill="#ff8fc7" /><circle cx="34" cy="15" r="11" fill="#ffd83d" /><circle cx="24" cy="34" r="11" fill="#7fd6ff" />
    <g fill="#4b2e6e" font-size="15" text-anchor="middle"><text x="14" y="20.4">1</text><text x="34" y="20.4">2</text><text x="24" y="39.4">3</text></g>
  </svg>
);
const IconEraser = () => (
  <svg class="art-icon" viewBox="0 0 48 48" aria-hidden="true">
    <g transform="rotate(-38 24 24)" stroke="#4b2e6e" stroke-width="3" stroke-linejoin="round"><rect x="6" y="14" width="36" height="20" rx="6" fill="#ff8fc7" /><path d="M6 20a6 6 0 016-6h9v20h-9a6 6 0 01-6-6z" fill="#fff" /></g>
    <path d="M12 43h26" stroke="#4b2e6e" stroke-width="3" stroke-linecap="round" />
  </svg>
);
const IconRestart = () => (
  <svg class="art-icon" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M38 24a14 14 0 11-5-10.7" fill="none" stroke="#6b47d2" stroke-width="5" stroke-linecap="round" /><path d="M35 4v11H24" fill="none" stroke="#6b47d2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
);
const IconFrame = ({ done = false }: { done?: boolean }) => (
  <svg class="art-icon" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M17 9l7-6 7 6" fill="none" stroke="#b9814f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="4" y="9" width="40" height="33" rx="6" fill="#ffc83d" stroke="#c98500" stroke-width="2.5" /><rect x="10" y="15" width="28" height="21" rx="3" fill="#fffdf8" />
    {done ? <path d="M16 26l6 6 11-12" fill="none" stroke="#17a97d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      : <><circle cx="19" cy="22" r="3.4" fill="#ff8fc7" /><path d="M11 35l8-8 6 5 5-6 7 9z" fill="#a8e063" /></>}
  </svg>
);

export function Art() {
  const [open, setOpen] = useState<{ id: string; fresh: boolean } | null>(null);
  const page = open && artPage(open.id);
  useEffect(() => { say(LINES.villageArt); }, []);
  return (
    <div class="art">
      {page ? <Coloring key={page.id} page={page} fresh={open!.fresh} onBack={() => { hush(); sfx.pop(); setOpen(null); window.scrollTo(0, 0); }} />
        : <Gallery onOpen={(id, fresh) => { setOpen({ id, fresh }); window.scrollTo(0, 0); }} />}
    </div>
  );
}

/* ================= 그림 고르기 ================= */

/** 마지막으로 본 그림 묶음 (색칠하다 돌아와도 그 묶음이 열려 있게) */
let lastGroup = ART_GROUPS[0].id;
/** 묶음 단추의 작은 그림: 숫자대로 칠한 모습 (무엇을 그린 것인지 색으로 한눈에) */
const byNumberColors = (p: ArtPage) => Object.fromEntries(p.regions.map((r) => [r.id, p.key[r.n - 1]]));

function Gallery({ onOpen }: { onOpen: (id: string, fresh: boolean) => void }) {
  const s = state.value;
  const [gid, setGid] = useState(lastGroup);
  const tap = (p: ArtPage) => {
    if (ownsPage(p)) { sfx.pop(); return onOpen(p.id, false); }
    if (s.stars < p.cost) return notEnough(p.cost);
    confirmBuy(<div class="art art-preview"><ArtPicture page={p} /></div>, p.cost, [p.name, LINES.artBuyPage], () => {
      if (state.value.stars < p.cost || ownsPage(p)) return;
      mutate((st) => { st.stars -= p.cost; st.art.pages.push(p.id); });
      sfx.win();
      confetti(24);
      onOpen(p.id, true);
    });
  };
  const group = ART_GROUPS.find((g) => g.id === gid) ?? ART_GROUPS[0];
  const pick = (g: ArtGroup) => { lastGroup = g.id; setGid(g.id); sfx.pop(); say(g.name); };
  return (
    <>
      <PlaceTitle title="색칠 공부">
        <div class="modetabs total" aria-label="가진 그림"><Pic id="palette" size="sm" /> {ART_PAGES.filter(ownsPage).length} / {ART_PAGES.length}</div>
      </PlaceTitle>
      {/* 그림 묶음: 그 묶음의 첫 그림을 작게 보여 준다 (글을 못 읽어도 고를 수 있게) */}
      <ScrollX class="art-groups">
        {ART_GROUPS.map((g) => (
          <button key={g.id} role="tab" aria-selected={g.id === group.id} class={`art-group ${g.id === group.id ? 'on' : ''}`} data-group={g.id} aria-label={g.name} onClick={() => pick(g)}>
            <span class="art-group-pic"><ArtPicture page={g.pages[0]} colors={byNumberColors(g.pages[0])} /></span>
            <b>{g.name}</b>
            <small>{g.pages.filter(ownsPage).length}/{g.pages.length}</small>
          </button>
        ))}
      </ScrollX>
      <div class="art-grid" key={group.id}>
        {group.pages.map((p) => {
          const own = ownsPage(p), col = s.art.col[p.id] ?? {};
          const filled = p.regions.filter((r) => paintById(col[r.id])).length;
          return (
            <button key={p.id} class={`art-card ${own ? '' : 'locked'}`} data-page={p.id} aria-label={own ? p.name : `${p.name} 사기`} onClick={() => tap(p)}>
              <span class="art-thumb"><ArtPicture page={p} colors={own ? col : undefined} soft={!own} /></span>
              <span class="art-foot">
                <b>{p.name}</b>
                {!own ? <span class="art-cost"><StarIcon size={22} />{p.cost}</span> : (
                  <>
                    {s.art.bonus.includes(p.id) && <span class="art-badge" aria-label="숫자대로 다 칠함"><StarIcon size={22} /></span>}
                    {s.bag[artFrameId(p.id)] !== undefined && <span class="art-badge" aria-label="액자로 만듦"><IconFrame done /></span>}
                  </>
                )}
              </span>
              {own && <span class="art-bar"><i style={`width:${(filled / p.regions.length) * 100}%`} /></span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ================= 색칠하기 ================= */

type Mode = 'free' | 'num';
/** 색이 퍼지는 움직임 하나: 누른 자리(x, y)에서 반지름 r까지, from = 바뀌기 전 색 */
interface Spread { k: number; id: string; from: string | undefined; x: number; y: number; r: number }

function Coloring({ page, fresh, onBack }: { page: ArtPage; fresh: boolean; onBack: () => void }) {
  const s = state.value;
  const uid = useUid();
  const colors = s.art.col[page.id] ?? {};
  const [mode, setMode] = useState<Mode>('free');
  const [paint, setPaint] = useState(lastPaint);
  const [num, setNum] = useState(1);
  const [spreads, setSpreads] = useState<Spread[]>([]);
  const [wig, setWig] = useState<{ id: string; k: number } | null>(null);
  const [hint, setHint] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ last: string; x: number; y: number; far: boolean } | null>(null);
  useEffect(() => { say(...(fresh ? [LINES.artNewPage] : [page.name, en(page.en), LINES.artPick])); }, []);

  /** 숫자 n의 칸 가운데 아직 제 색이 아닌 칸 수 */
  const left = (n: number, col: Record<string, string | undefined>) => page.regions.filter((r) => r.n === n && col[r.id] !== page.key[n - 1]).length;

  const finishNumbers = () => {
    const first = !state.value.art.bonus.includes(page.id);
    sfx.win();
    confetti(first ? 70 : 40);
    if (!first) return say(LINES.artAllDone);
    mutate((st) => { st.art.bonus.push(page.id); });
    addStars(ART_BONUS);
    say(LINES.artNumberDone);
    openModal(
      <Dialog>
        <div class="art art-bonus">
          <div class="art-preview"><ArtPicture page={page} colors={state.value.art.col[page.id]} /></div>
          <div class="art-plus"><StarIcon size={54} /> +{ART_BONUS}</div>
        </div>
        <div class="row"><button class="btn go big-btn" aria-label="좋아!" onClick={closeModal}>⭕</button></div>
      </Dialog>,
    );
  };

  /** 칸 하나 칠하기. slide = 손가락을 끌다가 지나간 칸 (틀려도 아무 일 없음) */
  const paintRegion = (r: ArtRegion, x: number, y: number, slide: boolean) => {
    const now = state.value.art.col[page.id] ?? {};
    let next: string | undefined;
    if (mode === 'num') {
      next = page.key[r.n - 1];
      if (now[r.id] === next) return;
      if (r.n !== num) {
        if (slide) return;
        // 다른 숫자의 칸: 살짝 흔들리고 그 칸의 숫자를 말해 준다 (그 숫자의 색 단추가 반짝)
        sfx.soft();
        setWig({ id: r.id, k: ++seq });
        setHint(r.n);
        say(LINES.artHere, sino(r.n), LINES.artThisNum);
        return;
      }
    } else {
      next = paint === ERASER ? undefined : paint;
      if (now[r.id] === next) { if (!slide) sfx.pop(); return; }
    }
    const after: Record<string, string | undefined> = { ...now, [r.id]: next };
    mutate((st) => {
      const c = (st.art.col[page.id] ??= {});
      if (next) c[r.id] = next;
      else delete c[r.id];
    });
    sfx.pop();
    // 누른 자리에서 색이 퍼진다
    let reach = 520;
    try {
      const b = (svg.current!.querySelector(`[data-region="${r.id}"]`) as SVGGraphicsElement).getBBox();
      reach = Math.max(Math.hypot(x - b.x, y - b.y), Math.hypot(x - b.x - b.width, y - b.y), Math.hypot(x - b.x, y - b.y - b.height), Math.hypot(x - b.x - b.width, y - b.y - b.height)) + 6;
    } catch { /* 크기를 못 재면 넉넉하게 */ }
    const k = ++seq;
    setSpreads((l) => [...l.slice(-7), { k, id: r.id, from: now[r.id], x, y, r: reach }]);
    setTimeout(() => setSpreads((l) => l.filter((f) => f.k !== k)), 460);
    setHint(0);
    if (mode === 'num') {
      if (numberDone(page, after as Record<string, string>)) return finishNumbers();
      // 이 숫자를 다 칠했으면 다음 숫자로
      if (!left(num, after)) { const nx = page.key.findIndex((_, i) => left(i + 1, after) > 0) + 1; if (nx) { setNum(nx); setHint(nx); } }
    } else if (!allColored(page, now) && allColored(page, after as Record<string, string>)) {
      sfx.win();
      confetti(40);
      say(LINES.artAllDone);
    }
  };

  const regionAt = (cx: number, cy: number) => {
    const el = document.elementFromPoint(cx, cy)?.closest('[data-region]');
    return el && svg.current?.contains(el) ? page.regions.find((r) => r.id === el.getAttribute('data-region')) : undefined;
  };
  const toArt = (cx: number, cy: number) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return { x: ART_W / 2, y: ART_H / 2 };
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: +p.x.toFixed(1), y: +p.y.toFixed(1) };
  };
  const down = (e: PointerEvent) => {
    const r = regionAt(e.clientX, e.clientY);
    if (!r) return;
    drag.current = { last: r.id, x: e.clientX, y: e.clientY, far: false };
    const p = toArt(e.clientX, e.clientY);
    paintRegion(r, p.x, p.y, false);
  };
  /** 손가락을 끌면 지나가는 칸도 칠한다 (조금 움직인 것은 끌기로 보지 않는다) */
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (e.pointerType === 'mouse' && !e.buttons) { drag.current = null; return; }
    if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 16) return;
    d.far = true;
    const r = regionAt(e.clientX, e.clientY);
    if (!r || r.id === d.last) return;
    d.last = r.id;
    const p = toArt(e.clientX, e.clientY);
    paintRegion(r, p.x, p.y, true);
  };
  const up = () => { drag.current = null; };

  const pick = (p: Paint) => {
    if (ownsPaint(p)) {
      lastPaint = p.id;
      setPaint(p.id);
      sfx.pop();
      return say(p.name, en(p.en));
    }
    if (s.stars < p.cost) return notEnough(p.cost);
    confirmBuy(<div class="art art-bigdot"><PaintDot paint={p} /></div>, p.cost, [p.name, LINES.artBuyPaint], () => {
      if (state.value.stars < p.cost || ownsPaint(p)) return;
      mutate((st) => { st.stars -= p.cost; st.art.paints.push(p.id); });
      lastPaint = p.id;
      setPaint(p.id);
      sfx.win();
      confetti(20);
      say(LINES.artNewPaint);
    });
  };
  const pickNum = (n: number) => {
    const c = paintById(page.key[n - 1])!;
    setNum(n);
    setHint(0);
    sfx.pop();
    say(sino(n), c.name, en(c.en));
  };
  const turn = (m: Mode) => {
    if (m === mode) return;
    sfx.pop();
    setMode(m);
    setHint(0);
    if (m === 'num') { setNum(page.key.findIndex((_, i) => left(i + 1, colors) > 0) + 1 || 1); say(LINES.artNumbers); }
    else say(LINES.artPick);
  };
  const reset = () => {
    sfx.pop();
    say(LINES.artReset);
    openModal(
      <Dialog>
        <div class="art art-reset"><ArtPicture page={page} colors={colors} /><span class="art-arrow" aria-hidden="true">➜</span><ArtPicture page={page} /></div>
        <div class="row">
          <button class="btn soft big-btn" aria-label="아니" onClick={closeModal}>✕</button>
          <button class="btn go big-btn" aria-label="응!" onClick={() => { closeModal(); mutate((st) => { delete st.art.col[page.id]; }); sfx.ok(); }}>⭕</button>
        </div>
      </Dialog>,
    );
  };
  const frameId = artFrameId(page.id);
  const framed = s.bag[frameId] !== undefined;
  const full = allColored(page, colors);
  const hang = () => {
    if (framed) { sfx.pop(); return say(LINES.artHung); }
    if (!full) { sfx.soft(); return say(LINES.artHangFirst); }
    mutate((st) => { st.bag[frameId] = 1; });
    sfx.win();
    confetti(30);
    say(LINES.artHang);
  };

  return (
    <>
      <PlaceTitle title={page.name} back={onBack}>
        <div class="modetabs" role="tablist">
          <button role="tab" aria-selected={mode === 'free'} aria-label="마음대로" class={`modetab ${mode === 'free' ? 'on' : ''}`} onClick={() => turn('free')}><Pic id="palette" size="sm" /> 마음대로</button>
          <button role="tab" aria-selected={mode === 'num'} aria-label="숫자대로" class={`modetab ${mode === 'num' ? 'on' : ''}`} onClick={() => turn('num')}><IconNumbers /> 숫자대로</button>
        </div>
      </PlaceTitle>
      <div class="art-work" data-mode={mode}>
        <div class="art-paper">
          <svg ref={svg} class="art-canvas" viewBox={`0 0 ${ART_W} ${ART_H}`} role="img" aria-label={page.name}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
            <PaintDefs uid={uid} ids={[...Object.values(colors), ...spreads.map((f) => f.from)]} />
            <defs>{spreads.map((f) => <clipPath key={f.k} id={`${uid}-c${f.k}`}><path d={page.regions.find((r) => r.id === f.id)!.d} /></clipPath>)}</defs>
            <g stroke={ART_INK} stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
              {page.regions.map((r) => {
                const f = spreads.filter((x) => x.id === r.id).pop();
                const fill = paintFill(colors[r.id], uid);
                return (
                  <g key={r.id}>
                    <path key={wig?.id === r.id ? wig.k : 0} class={wig?.id === r.id ? 'art-wig' : undefined} d={r.d} data-region={r.id} data-fill={colors[r.id] ?? ''} fill={f ? paintFill(f.from, uid) : fill} />
                    {f && <g clip-path={`url(#${uid}-c${f.k})`} pointer-events="none"><circle key={f.k} class="art-spread" cx={f.x} cy={f.y} r={f.r} fill={fill} stroke="none" /></g>}
                    {f && <path d={r.d} fill="none" pointer-events="none" />}
                  </g>
                );
              })}
            </g>
            <ArtInk page={page} />
            {mode === 'num' && (
              <g class="art-nums" pointer-events="none">
                {page.regions.filter((r) => colors[r.id] !== page.key[r.n - 1]).map((r) => (
                  <g key={r.id} transform={`translate(${r.at[0]} ${r.at[1]})`}>
                    <g class={`art-num ${r.n === num ? 'on' : ''}`}><circle r="11.5" /><text y="5.6">{r.n}</text></g>
                  </g>
                ))}
              </g>
            )}
            {spreads.map((f) => (
              <g key={f.k} class="art-sparks" transform={`translate(${f.x} ${f.y})`} pointer-events="none">
                {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} r="3.2" style={`--a:${i * 60 + 20}deg`} />)}
              </g>
            ))}
          </svg>
        </div>
        <div class="art-side">
          {mode === 'free' ? (
            <div class="art-palette" role="group" aria-label="색깔">
              {[...ART_COLORS, ...ART_PAINTS].map((p) => {
                const own = ownsPaint(p);
                return (
                  <button key={p.id} class={`art-sw ${paint === p.id ? 'on' : ''} ${own ? '' : 'locked'}`} data-paint={p.id} aria-label={own ? p.name : `${p.name} 사기`} aria-pressed={paint === p.id}
                    style={p.hex ? `--c:${p.hex}` : undefined} onClick={() => pick(p)}>
                    {!p.hex && <PaintDot paint={p} />}
                    {!own && <span class="art-price"><StarIcon size={16} />{p.cost}</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <div class={`art-palette nums ${page.key.length > 6 ? 'many' : ''}`} role="group" aria-label="숫자 색깔">
              {page.key.map((id, i) => {
                const n = i + 1, c = paintById(id)!, done = !left(n, colors);
                return (
                  <button key={n} class={`art-sw big ${num === n ? 'on' : ''} ${hint === n ? 'hint' : ''} ${done ? 'done' : ''}`} data-num={n} aria-label={`${n}번 ${c.name}`} aria-pressed={num === n}
                    style={`--c:${c.hex}`} onClick={() => pickNum(n)}>
                    <b>{n}</b>
                    {done && <span class="art-check" aria-hidden="true">✓</span>}
                  </button>
                );
              })}
            </div>
          )}
          <div class="art-tools">
            {mode === 'free' && (
              <button class={`art-tool ${paint === ERASER ? 'on' : ''}`} aria-label="지우개" aria-pressed={paint === ERASER} onClick={() => { setPaint(ERASER); sfx.pop(); say(LINES.artEraser); }}><IconEraser /></button>
            )}
            <button class="art-tool" aria-label="처음부터" onClick={reset}><IconRestart /></button>
            <button class={`art-tool hang ${framed ? 'done' : full ? 'ready' : ''}`} aria-label="방에 걸기" onClick={hang}><IconFrame done={framed} /></button>
          </div>
        </div>
      </div>
    </>
  );
}
