// 음악실: 별로 악기와 노래를 모으고, 마음껏 연주하거나 반짝이는 건반을 따라 노래를 친다.
// 별을 쓰는 곳이라 여기서는 별을 주지 않는다. 틀리는 일도 없다(다른 건반을 눌러도 소리만 난다).
import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { hush, isSpeaking, say, sfx } from '../core/audio';
import { fanfare, playDrum, playNote, riff, stopAll, type DrumId, type Timbre } from '../core/synth';
import { mutate, state } from '../core/store';
import { LINES } from '../content/lines';
import { Pic, StarIcon } from '../ui/bits';
import { ScrollX } from '../ui/scroll';
import { CharacterView } from '../ui/CharacterView';
import { confirmBuy, notEnough } from '../ui/shop';
import { confetti } from '../ui/fx';
import { DRUM_PADS, INSTRUMENTS, NOTES, SHARPS, SONGS, hasInst, hasSong, songCount, type InstId, type Instrument, type NoteDef, type Song } from './music-data';
import { PlaceTitle, useDance } from './parts';
import '../styles/music.css';

const vars = (n: NoteDef) => `--c:${n.c};--d:${n.d};--l:${n.l}`;
const RAINBOW = NOTES.map((n) => n.c);
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* ---------------- 악기 그림 (고르는 단추·살 때 미리 보기) ---------------- */

export function InstArt({ id }: { id: InstId }) {
  switch (id) {
    case 'xylo':
      return (
        <svg class="mu-art" viewBox="0 0 100 100" aria-hidden="true">
          <path d="M8 30L92 40M8 74L92 64" stroke="#e2b989" stroke-width="7" stroke-linecap="round" />
          {RAINBOW.slice(0, 7).map((c, i) => <rect key={i} x={9 + i * 12} y={18 + i * 3.4} width="10" height={68 - i * 6.8} rx="5" fill={c} />)}
          <path d="M70 96L90 76" stroke="#c98a4b" stroke-width="4" stroke-linecap="round" /><circle cx="91" cy="75" r="6.5" fill="#ff6fb5" />
        </svg>
      );
    case 'piano':
      return (
        <svg class="mu-art" viewBox="0 0 100 100" aria-hidden="true">
          <rect x="6" y="20" width="88" height="64" rx="14" fill="#ff8fc7" /><rect x="6" y="20" width="88" height="22" rx="11" fill="#ffb3d9" />
          <rect x="13" y="44" width="74" height="33" rx="5" fill="#fff" />
          <path d="M25.3 44V77M37.6 44V77M50 44V77M62.3 44V77M74.6 44V77" stroke="#e6dcf7" stroke-width="2" />
          {[21, 33.3, 58, 70.3].map((x) => <rect key={x} x={x} y="44" width="8.6" height="19" rx="2.5" fill="#4a3580" />)}
          <path d="M50 37C44 31 39 27 44 24Q48 22 50 27Q52 22 56 24C61 27 56 31 50 37Z" fill="#fff" />
        </svg>
      );
    case 'bell':
      return (
        <svg class="mu-art" viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50 6V20" stroke="#b48cff" stroke-width="6" stroke-linecap="round" />
          <path d="M50 18C32 18 29 38 27 54C25 68 18 72 14 80H86C82 72 75 68 73 54C71 38 68 18 50 18Z" fill="#ffc62e" />
          <path d="M36 30Q31 42 30 56" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7" />
          <rect x="10" y="77" width="80" height="10" rx="5" fill="#e0a000" /><circle cx="50" cy="92" r="6" fill="#ff6fb5" />
          <path d="M50 20C42 12 34 12 36 20Q38 26 50 22Q62 26 64 20C66 12 58 12 50 20Z" fill="#ff6fb5" />
        </svg>
      );
    case 'drum':
      return (
        <svg class="mu-art" viewBox="0 0 100 100" aria-hidden="true">
          <path d="M12 42V72Q12 88 50 88T88 72V42Z" fill="#ff8fc7" />
          <path d="M12 60L24 80L37 62L50 86L63 62L76 80L88 60" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round" opacity=".85" />
          <ellipse cx="50" cy="42" rx="38" ry="15" fill="#fff7e8" stroke="#b48cff" stroke-width="5" />
          <path d="M30 8L50 38M72 8L56 36" stroke="#c98a4b" stroke-width="4.5" stroke-linecap="round" /><circle cx="29" cy="7" r="5.5" fill="#ffc62e" /><circle cx="73" cy="7" r="5.5" fill="#ffc62e" />
        </svg>
      );
    default:
      return (
        <svg class="mu-art" viewBox="0 0 100 100" aria-hidden="true">
          <path d="M14 46L15 12Q16 6 22 10L44 26ZM86 46L85 12Q84 6 78 10L56 26Z" fill="#c9a7ff" /><path d="M21 34L22 19L34 28ZM79 34L78 19L66 28Z" fill="#ffd6ea" />
          <ellipse cx="50" cy="57" rx="40" ry="35" fill="#c9a7ff" /><ellipse cx="50" cy="68" rx="21" ry="16" fill="#fff" />
          <ellipse cx="34" cy="51" rx="5" ry="6.5" fill="#3a2a63" /><ellipse cx="66" cy="51" rx="5" ry="6.5" fill="#3a2a63" /><circle cx="35.6" cy="48.6" r="1.8" fill="#fff" /><circle cx="67.6" cy="48.6" r="1.8" fill="#fff" />
          <path d="M46 61H54L50 66Z" fill="#ff6fae" /><path d="M50 66Q50 72 44 72M50 66Q50 72 56 72" stroke="#3a2a63" stroke-width="2.4" fill="none" stroke-linecap="round" />
          <circle cx="23" cy="65" r="5" fill="#ff9fc0" opacity=".7" /><circle cx="77" cy="65" r="5" fill="#ff9fc0" opacity=".7" />
        </svg>
      );
  }
}

/* ---------------- 건반 ---------------- */

/** "여기를 눌러" 표시 (통통 튀는 별) */
const Here = () => <i class="mu-here" aria-hidden="true"><StarIcon size={42} /></i>;

interface KeysProps { lit: number | null; step: number }
const keyProps = (i: number, lit: number | null) => ({ 'data-k': `n${i}`, 'data-lit': lit === i ? '1' : undefined, style: vars(NOTES[i]), role: 'button' as const, 'aria-label': NOTES[i].name });

const Xylo = ({ lit, step }: KeysProps) => (
  <div class="mu-xylo">
    <svg class="mu-rails" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9L100 26.5M0 91L100 73.5" stroke="#e9c9a0" stroke-width="16" stroke-linecap="round" vector-effect="non-scaling-stroke" /></svg>
    {NOTES.map((n, i) => (
      <div key={i} class="mu-key mu-bar" {...keyProps(i, lit)} style={`${vars(n)};--i:${i}`}>
        <span class="mu-body"><i class="mu-pin" /><b class="mu-lab">{n.name}</b><i class="mu-pin b" /></span>
        {lit === i && <Here key={step} />}
      </div>
    ))}
  </div>
);

const Piano = ({ lit, step }: KeysProps) => (
  <div class="mu-piano">
    <div class="mu-whites">
      {NOTES.map((n, i) => (
        <div key={i} class="mu-key mu-white" {...keyProps(i, lit)}>
          <span class="mu-body"><b class="mu-lab">{n.name}</b></span>
          {lit === i && <Here key={step} />}
        </div>
      ))}
      {SHARPS.map((s) => <div key={s.semi} class="mu-key mu-black" data-k={`s${s.semi}`} style={`left:${((s.after + 1) / 8) * 100}%`} role="button" aria-label="검은 건반"><span class="mu-body" /></div>)}
    </div>
  </div>
);

const Bells = ({ lit, step }: KeysProps) => (
  <div class="mu-bells">
    <i class="mu-rod" />
    {NOTES.map((n, i) => (
      <div key={i} class="mu-key mu-bell" {...keyProps(i, lit)} style={`${vars(n)};--s:${1 - i * 0.04}`}>
        <span class="mu-body">
          <svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
            <path d="M50 0V34" stroke="#d9c2ff" stroke-width="5" /><circle cx="50" cy="36" r="9" class="mu-fd" />
            <path d="M50 38C30 38 27 62 25 82C23 98 15 104 10 114H90C85 104 77 98 75 82C73 62 70 38 50 38Z" class="mu-fc" />
            <path d="M35 54Q29 68 28 86" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6" />
            <rect x="6" y="110" width="88" height="13" rx="6.5" class="mu-fd" /><circle cx="50" cy="132" r="9" fill="#ffd84d" />
            <circle cx="50" cy="82" r="16" fill="#fff" /><text x="50" y="89" text-anchor="middle" font-size="19" class="mu-fd">{n.name}</text>
          </svg>
        </span>
        {lit === i && <Here key={step} />}
      </div>
    ))}
  </div>
);

const Cats = ({ lit, step }: KeysProps) => (
  <div class="mu-cats">
    {NOTES.map((n, i) => (
      <div key={i} class="mu-key mu-cat" {...keyProps(i, lit)}>
        <span class="mu-body">
          <svg viewBox="0 0 100 118" aria-hidden="true">
            <path d="M14 46L15 12Q16 6 22 10L44 26ZM86 46L85 12Q84 6 78 10L56 26Z" class="mu-fc" /><path d="M21 34L22 19L34 28ZM79 34L78 19L66 28Z" class="mu-fl" />
            <ellipse cx="50" cy="57" rx="40" ry="35" class="mu-fc" /><ellipse cx="50" cy="68" rx="21" ry="16" fill="#fff" />
            <g class="mu-open"><ellipse cx="34" cy="51" rx="5" ry="6.5" fill="#3a2a63" /><ellipse cx="66" cy="51" rx="5" ry="6.5" fill="#3a2a63" /><circle cx="35.6" cy="48.6" r="1.8" fill="#fff" /><circle cx="67.6" cy="48.6" r="1.8" fill="#fff" />
              <path d="M50 66Q50 72 44 72M50 66Q50 72 56 72" stroke="#3a2a63" stroke-width="2.4" fill="none" stroke-linecap="round" /></g>
            <g class="mu-meow"><path d="M28 53Q34 45 40 53M60 53Q66 45 72 53" stroke="#3a2a63" stroke-width="3" fill="none" stroke-linecap="round" /><ellipse cx="50" cy="73" rx="7.5" ry="8.5" fill="#d6336c" /><ellipse cx="50" cy="77" rx="4.5" ry="3.5" fill="#ff9fc0" /></g>
            <path d="M46 61H54L50 66Z" fill="#ff6fae" /><circle cx="23" cy="65" r="5" fill="#fff" opacity=".45" /><circle cx="77" cy="65" r="5" fill="#fff" opacity=".45" />
            <circle cx="50" cy="103" r="14" fill="#fff" /><circle cx="50" cy="103" r="14" fill="none" stroke-width="3" class="mu-sd" /><text x="50" y="109.5" text-anchor="middle" font-size="17" class="mu-fd">{n.name}</text>
          </svg>
        </span>
        {lit === i && <Here key={step} />}
      </div>
    ))}
  </div>
);

const PAD_ART: Record<DrumId, JSX.Element> = {
  kick: <><circle cx="60" cy="50" r="44" fill="#ff8fc7" /><circle cx="60" cy="50" r="35" fill="#fff7e8" /><path d="M60 26L66.5 42.5L84 43.5L70.5 54.500L75 72L60 62.500L45 72L49.5 54.500L36 43.500L53.5 42.500Z" fill="#ffc62e" /></>,
  snare: <><path d="M16 40V66Q16 84 60 84T104 66V40Z" fill="#7fc4ff" /><path d="M16 56L30 78L45 58L60 82L75 58L90 78L104 56" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round" /><ellipse cx="60" cy="40" rx="44" ry="17" fill="#fff7e8" stroke="#5f86f7" stroke-width="5" /><path d="M34 6L58 36M88 6L66 34" stroke="#c98a4b" stroke-width="5" stroke-linecap="round" /></>,
  tom: <><path d="M24 36V70Q24 88 60 88T96 70V36Z" fill="#b48cff" /><path d="M24 54H96M24 68H96" stroke="#fff" stroke-width="3" opacity=".7" /><ellipse cx="60" cy="36" rx="36" ry="15" fill="#fff7e8" stroke="#7d4ad6" stroke-width="5" /></>,
  cymbal: <><path d="M60 52V92M44 94H76" stroke="#b9a6d8" stroke-width="6" stroke-linecap="round" /><ellipse cx="60" cy="42" rx="50" ry="17" fill="#ffc62e" /><ellipse cx="60" cy="40" rx="34" ry="10.5" fill="none" stroke="#e0a000" stroke-width="2.5" /><ellipse cx="60" cy="37" rx="11" ry="5" fill="#e0a000" /><path d="M24 36Q40 28 56 28" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7" /></>,
  triangle: <><path d="M60 4V18" stroke="#ff6fb5" stroke-width="5" stroke-linecap="round" /><path d="M74 86H22L60 18L88 68" fill="none" stroke="#9fb4d9" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" /><path d="M32 78L60 30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7" /><path d="M92 30L106 56" stroke="#c98a4b" stroke-width="5" stroke-linecap="round" /></>,
  tamb: <><circle cx="60" cy="50" r="36" fill="#fff7e8" stroke="#48cf8c" stroke-width="12" />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={60 + Math.cos((a * Math.PI) / 180) * 36} cy={50 + Math.sin((a * Math.PI) / 180) * 36} r="8" fill="#ffc62e" stroke="#e0a000" stroke-width="2.5" />)}</>,
};
const Drums = () => (
  <div class="mu-drums">
    {DRUM_PADS.map((p) => (
      <div key={p.id} class="mu-key mu-pad" data-k={`d-${p.id}`} role="button" aria-label={p.name}>
        <span class="mu-body"><svg viewBox="0 0 120 100" aria-hidden="true">{PAD_ART[p.id]}</svg></span>
        <small>{p.name}</small>
      </div>
    ))}
  </div>
);

/** 누를 때의 통통 움직임 (악기마다 다르게) */
const KICK: Record<InstId, [Keyframe[], number]> = {
  xylo: [[{ transform: 'scale(1)' }, { transform: 'scale(1.05,.95)', offset: 0.25 }, { transform: 'scale(.98,1.03)', offset: 0.6 }, { transform: 'scale(1)' }], 380],
  piano: [[{ transform: 'translateY(0)' }, { transform: 'translateY(5px)', offset: 0.3 }, { transform: 'translateY(0)' }], 260],
  bell: [[{ transform: 'rotate(0)' }, { transform: 'rotate(13deg)', offset: 0.2 }, { transform: 'rotate(-9deg)', offset: 0.45 }, { transform: 'rotate(5deg)', offset: 0.7 }, { transform: 'rotate(0)' }], 800],
  drum: [[{ transform: 'scale(1)' }, { transform: 'scale(.9,.86)', offset: 0.25 }, { transform: 'scale(1.06)', offset: 0.6 }, { transform: 'scale(1)' }], 320],
  cat: [[{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-12%) scale(1.07)', offset: 0.35 }, { transform: 'translateY(0) scale(1)' }], 420],
};

interface SurfaceApi { flash: (k: string, ms: number) => void }
/** 연주하는 곳: 여러 손가락을 한꺼번에 받고, 손가락을 미끄러뜨리면 지나가는 건반이 차례로 울린다 */
function Surface({ inst, lit, step, onKey, api }: { inst: InstId; lit: number | null; step: number; onKey: (k: string) => void; api: { current: SurfaceApi | null } }) {
  const box = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const held = useRef(new Map<number, HTMLElement | null>());

  const sound = (k: string) => {
    if (k[0] === 'd') playDrum(k.slice(2) as DrumId);
    else playNote(inst as Timbre, k[0] === 'n' ? NOTES[Number(k.slice(1))].semi : Number(k.slice(1)));
  };
  const show = (el: HTMLElement) => {
    el.classList.add('down');
    el.dataset.t = String(performance.now());
    if (reduceMotion()) return;
    const [frames, ms] = KICK[inst];
    el.querySelector<HTMLElement>('.mu-body')?.animate?.(frames, { duration: ms, easing: 'ease-out' });
    // 음표가 뿅 날아오른다
    const layer = fx.current;
    if (!layer || layer.childElementCount > 14) return;
    const r = el.getBoundingClientRect(), b = layer.getBoundingClientRect();
    const i = document.createElement('i');
    i.className = 'mu-fly';
    i.textContent = '♪♫♩'[Math.floor(Math.random() * 3)];
    i.style.cssText = `left:${r.left + r.width / 2 - b.left}px;top:${r.top - b.top + 10}px;color:${el.style.getPropertyValue('--c') || '#ff6fb5'};--dx:${Math.round(Math.random() * 70 - 35)}px`;
    layer.append(i);
    setTimeout(() => i.remove(), 950);
  };
  /** 손을 떼도 눌린 모습이 잠깐은 보이게 */
  const lift = (el: HTMLElement | null | undefined, hold = inst === 'cat' ? 360 : 150) => {
    if (!el) return;
    const t = el.dataset.t;
    const off = () => { if (el.dataset.t === t) el.classList.remove('down'); };
    const left = hold - (performance.now() - Number(t));
    if (left > 0) setTimeout(off, left); else off();
  };
  const strike = (el: HTMLElement) => { const k = el.dataset.k!; show(el); sound(k); onKey(k); };
  const keyAt = (e: PointerEvent) => {
    const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-k]');
    return el && box.current?.contains(el) ? el : null;
  };
  const down = (e: PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-k]');
    if (!el) return;
    try { box.current?.setPointerCapture(e.pointerId); } catch { /* 없음 */ }
    held.current.set(e.pointerId, el);
    strike(el);
  };
  const move = (e: PointerEvent) => {
    if (!held.current.has(e.pointerId)) return;
    const el = keyAt(e), was = held.current.get(e.pointerId);
    if (el === was) return;
    lift(was);
    held.current.set(e.pointerId, el);
    if (el) strike(el);
  };
  const up = (e: PointerEvent) => { lift(held.current.get(e.pointerId)); held.current.delete(e.pointerId); };

  api.current = {
    flash: (k, ms) => {
      const el = box.current?.querySelector<HTMLElement>(`[data-k="${k}"]`);
      if (el) { show(el); lift(el, Math.max(140, ms)); }
    },
  };
  const P = { lit, step };
  return (
    <div class="mu-surface" ref={box} data-surface={inst} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()}>
      {inst === 'xylo' ? <Xylo {...P} /> : inst === 'piano' ? <Piano {...P} /> : inst === 'bell' ? <Bells {...P} /> : inst === 'cat' ? <Cats {...P} /> : <Drums />}
      <div class="mu-fx" ref={fx} />
    </div>
  );
}

/* ---------------- 음악실 ---------------- */

let lastInst: InstId = 'xylo';
/** 북으로 노래를 틀 때 가락을 내는 악기 */
let lastTune: Timbre = 'xylo';
type Mode = 'follow' | 'listen' | 'done';

export function Music() {
  const s = state.value, m = s.music;
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const d = useDance(ch);
  const [inst, setInstState] = useState<InstId>(hasInst(m, lastInst) ? lastInst : 'xylo');
  const [song, setSong] = useState<Song | null>(null);
  const [mode, setMode] = useState<Mode>('follow');
  const [step, setStep] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const me = useRef<HTMLButtonElement>(null);
  const api = useRef<SurfaceApi | null>(null);
  const run = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const now = useRef({ song, mode, step, inst });
  now.current = { song, mode, step, inst };
  const tune = (i: InstId = inst): Timbre => (i === 'drum' ? lastTune : i);

  useEffect(() => {
    say(LINES.musicWelcome);
    return () => { run.current++; timers.current.forEach(clearTimeout); stopAll(); };
  }, []);
  // 화면 높이에 맞춘다 (머리줄 높이가 바뀌어도 건반이 한 화면에 들어오게)
  useLayoutEffect(() => {
    const fit = () => { const el = root.current; if (el) el.style.setProperty('--mu-top', `${Math.round(el.getBoundingClientRect().top + scrollY)}px`); };
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);

  const stopSong = () => { run.current++; timers.current.forEach(clearTimeout); timers.current = []; };
  const pickInst = (id: InstId) => { lastInst = id; if (id !== 'drum') lastTune = id; setInstState(id); };

  /** 노래 시작: 건반 악기는 따라 치기, 북은 노래를 틀어 주고 맞춰 치기 */
  const start = (sg: Song, line: string | null = LINES.musicFollow) => {
    stopSong();
    stopAll();
    if (now.current.inst === 'drum') return listen(sg);
    setSong(sg); setMode('follow'); setStep(0);
    now.current = { ...now.current, song: sg, mode: 'follow', step: 0 };
    if (line) say(sg.name, line);
  };
  /** 들어 보기: 건반이 저절로 눌리며 노래가 나온다 */
  const listen = async (sg: Song) => {
    stopSong();
    const my = run.current, drum = now.current.inst === 'drum';
    setSong(sg); setMode('listen'); setStep(0);
    now.current = { ...now.current, song: sg, mode: 'listen', step: 0 };
    await Promise.race([say(sg.name, drum ? LINES.musicDrumAlong : LINES.musicListen), wait(3500)]);
    if (my !== run.current) return;
    hush(); // 말과 음악이 겹치지 않게
    const beat = 60000 / sg.bpm, t0 = performance.now();
    let at = 0;
    for (let i = 0; i < sg.notes.length; i++) {
      const { n, d: len } = sg.notes[i];
      setStep(i);
      playNote(tune(now.current.inst), NOTES[n].semi);
      if (now.current.inst !== 'drum') api.current?.flash(`n${n}`, len * beat * 0.6);
      bob();
      at += len * beat;
      await wait(Math.max(0, t0 + at - performance.now()));
      if (my !== run.current) return;
    }
    if (drum) finish(sg, false);
    else start(sg); // 이제 네 차례
  };
  const finish = (sg: Song, count = true) => {
    setMode('done');
    now.current = { ...now.current, mode: 'done' };
    if (count) mutate((st) => { st.music.done[sg.id] = (st.music.done[sg.id] ?? 0) + 1; });
    confetti(70);
    d.go(false);
    const t = tune(now.current.inst);
    timers.current.push(setTimeout(() => fanfare(t), 350), setTimeout(() => say(LINES.musicDone), 1500));
  };

  const bob = () => { if (!reduceMotion()) me.current?.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-7px) scale(1.04)' }, { transform: 'translateY(0)' }], { duration: 240, easing: 'ease-out' }); };
  const onKey = (k: string) => {
    if (isSpeaking()) hush(); // 연주를 시작하면 말은 멈춘다
    bob();
    const L = now.current;
    if (!L.song || L.mode !== 'follow' || k !== `n${L.song.notes[L.step].n}`) return;
    const next = L.step + 1;
    now.current = { ...L, step: next };
    if (next >= L.song.notes.length) finish(L.song);
    else setStep(next);
  };

  const buyInst = (it: Instrument) => {
    if (s.stars < it.cost) return notEnough(it.cost);
    confirmBuy(<Preview onTry={() => riff(it.id)}><InstArt id={it.id} /></Preview>, it.cost, [it.name, LINES.musicBuyInst], () => {
      const st0 = state.value;
      if (st0.stars < it.cost || hasInst(st0.music, it.id)) return;
      mutate((st) => { st.stars -= it.cost; st.music.inst.push(it.id); });
      stopSong(); stopAll(); setSong(null);
      pickInst(it.id);
      sfx.win(); confetti(40);
      say(it.name, LINES.musicGotInst);
    });
  };
  const buySong = (sg: Song) => {
    if (s.stars < sg.cost) return notEnough(sg.cost);
    const taste = () => { stopAll(); let at = 0; for (const nt of sg.notes.slice(0, 7)) { playNote(tune(), NOTES[nt.n].semi, at); at += (nt.d * 60) / sg.bpm; } };
    confirmBuy(<Preview onTry={taste}><Pic id={sg.pic} size="xl" /></Preview>, sg.cost, [sg.name, LINES.musicBuySong], () => {
      const st0 = state.value;
      if (st0.stars < sg.cost || hasSong(st0.music, sg.id)) return;
      mutate((st) => { st.stars -= sg.cost; st.music.songs.push(sg.id); });
      sfx.win(); confetti(40);
      start(sg, null);
      if (now.current.inst !== 'drum') say(sg.name, LINES.musicGotSong); // 북일 때는 노래가 바로 나온다
    });
  };

  const lit = song && mode === 'follow' ? song.notes[step].n : null;
  return (
    <div class="musicroom" ref={root}>
      <PlaceTitle title="음악실">
        <div class="mu-count" aria-label={`노래 ${songCount(m)}곡 / ${SONGS.length}곡`}><Pic id="notes" size="sm" /> {songCount(m)} / {SONGS.length} 곡</div>
      </PlaceTitle>
      <div class="mu-insts">
        {INSTRUMENTS.map((it) => {
          const own = hasInst(m, it.id);
          return (
            <button key={it.id} class={`mu-inst ${own ? '' : 'locked'}`} data-inst={it.id} aria-label={it.name} aria-pressed={inst === it.id}
              onClick={() => {
                if (!own) return buyInst(it);
                if (it.id === inst) return riff(it.id);
                stopSong(); stopAll(); setSong(null); pickInst(it.id); sfx.pop(); say(it.name);
              }}>
              <InstArt id={it.id} /><b>{it.name}</b>
              {!own && <span class="mu-cost"><StarIcon size={20} />{it.cost}</span>}
            </button>
          );
        })}
      </div>
      <div class="mu-stage" data-mode={song ? mode : 'free'}>
        <div class="mu-top">
          <button class={`mu-me ${d.cls}`} ref={me} aria-label="친구" onClick={() => d.go()}><CharacterView ch={ch} outfit={s.eq[ch]} /></button>
          {song ? (
            <div class="mu-hud">
              <Pic id={song.pic} size="sm" />
              <div class="mu-hud-mid">
                <div class="mu-trail">
                  <b>{song.name}</b>
                  {mode !== 'done' && song.notes.slice(step, step + 6).map((nt, i) => <i key={step + i} class="mu-dot" style={vars(NOTES[nt.n])}>{NOTES[nt.n].name}</i>)}
                </div>
                <div class="mu-prog"><i style={`width:${((mode === 'done' ? song.notes.length : step) / song.notes.length) * 100}%`} /></div>
              </div>
              {inst !== 'drum' && <button class="btn soft mu-hbtn" aria-label="들어 보기" disabled={mode !== 'follow'} onClick={() => { stopAll(); listen(song); }}>👂</button>}
              <button class="btn soft mu-hbtn" aria-label="그만하기" onClick={() => { stopSong(); stopAll(); hush(); setSong(null); sfx.pop(); }}>✕</button>
            </div>
          ) : (
            <ScrollX class="mu-songs" wrap="mu-songs-wrap">
              {SONGS.map((sg) => {
                const own = hasSong(m, sg.id);
                return (
                  <button key={sg.id} class={`mu-song ${own ? '' : 'locked'}`} data-song={sg.id} aria-label={sg.name} onClick={() => (own ? start(sg) : buySong(sg))}>
                    <Pic id={sg.pic} size="sm" /><small>{sg.name}</small>
                    {own ? (m.done[sg.id] ?? 0) > 0 && <span class="mu-medal" aria-label="끝까지 쳤어요"><Pic id="medal" size="sm" /></span> : <span class="mu-cost"><StarIcon size={18} />{sg.cost}</span>}
                  </button>
                );
              })}
            </ScrollX>
          )}
        </div>
        <Surface key={inst} inst={inst} lit={lit} step={step} onKey={onKey} api={api} />
        {song && mode === 'done' && (
          <div class="mu-done">
            <i class="mu-rays" />
            <button class={`mu-star ${d.cls}`} aria-label="친구" onClick={() => d.go()}><CharacterView ch={ch} outfit={s.eq[ch]} /></button>
            <h3>짝짝짝!</h3>
            <div class="row">
              <button class="btn soft big-btn" aria-label="다른 노래" onClick={() => { stopSong(); stopAll(); hush(); setSong(null); sfx.pop(); }}>🎵 다른 노래</button>
              <button class="btn go big-btn" aria-label="한 번 더" onClick={() => start(song)}>🔁 한 번 더</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** 살까 물어보는 창의 그림: 누르면 소리를 미리 들어 볼 수 있다 */
function Preview({ onTry, children }: { onTry: () => void; children: ComponentChildren }) {
  return <button class="musicroom mu-preview" aria-label="미리 듣기" onClick={() => { hush(); onTry(); }}>{children}<span class="mu-ear">🔊</span></button>;
}
