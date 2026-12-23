// 순서·비교 놀이: 숫자 기차(끌어다 놓기), 순서대로 누르기, 악어 입(큰 수·작은 수)
import { Fragment } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx } from '../../core/audio';
import { sino } from '../../core/korean';
import { randInt, shuffle } from '../../core/random';
import { LINES } from '../../content/lines';
import { Prompt, Round, praise, useChoice, type Done } from '../../play/kit';
import { startDrag } from '../../ui/drag';
import { numsFor, Things, type GameProps } from './common';
import type { NumLevel } from '../../content/numbers';
import { pick } from '../../core/random';

/* ---------- 숫자 기차 ---------- */

interface TrainQData { seq: number[]; blank: number; opts: number[] }

function makeTrain(lv: NumLevel, center: number): TrainQData {
  // 3단계부터는 가끔 10씩 뛰어 세기
  const step = lv.n >= 3 && Math.random() < 0.4 ? 10 : 1;
  const len = 5;
  let start = center - randInt(0, len - 1) * step;
  if (step === 10) start = Math.max(10, Math.round(start / 10) * 10);
  start = Math.max(1, Math.min(start, 999 - (len - 1) * step));
  const seq = Array.from({ length: len }, (_, i) => start + i * step);
  const blank = randInt(1, len - 1);
  const ans = seq[blank];
  const opts = new Set([ans]);
  for (const c of shuffle([ans + step, ans - step, ans + 1, ans - 1, ans + 10, ans - 10, ans + 2])) {
    if (opts.size >= 3) break;
    if (c > 0 && c < 1000 && !seq.includes(c)) opts.add(c);
  }
  return { seq, blank, opts: shuffle([...opts]) };
}

export function Engine() {
  return (
    <svg viewBox="0 0 130 110" class="engine" aria-hidden="true">
      <rect x="10" y="40" width="90" height="46" rx="12" fill="#b48cff" />
      <rect x="62" y="14" width="40" height="40" rx="8" fill="#9b6cf0" />
      <rect x="70" y="22" width="24" height="18" rx="4" fill="#e9f8ff" />
      <rect x="20" y="22" width="16" height="22" rx="4" fill="#ff8fc7" />
      <path d="M100 86 L124 86 L112 60 L100 60Z" fill="#ff8fc7" />
      <circle cx="34" cy="92" r="12" fill="#5a4a8a" /><circle cx="78" cy="92" r="12" fill="#5a4a8a" />
      <circle cx="34" cy="92" r="4" fill="#fff" /><circle cx="78" cy="92" r="4" fill="#fff" />
    </svg>
  );
}

function TrainQ({ q, done }: { q: TrainQData; done: Done }) {
  const [placed, setPlaced] = useState<number | null>(null);
  const [go, setGo] = useState(false);
  const ans = q.seq[q.blank];
  const { marks, pickAt } = useChoice({
    values: q.opts, answer: ans, done,
    speak: () => say(LINES.missingNumber),
    reveal: () => say(...q.seq.map(sino)),
    onRight: () => { setPlaced(ans); setTimeout(() => setGo(true), 500); },
  });
  return (
    <>
      <Prompt speak={() => say(LINES.missingNumber)}>빈 칸에 들어갈 수는?</Prompt>
      <div class={`train ${go ? 'go' : ''}`}>
        {[...q.seq].reverse().map((v, ri) => {
          const i = q.seq.length - 1 - ri;
          const blank = i === q.blank;
          return (
            <div key={i} class={`car ${blank ? 'blank' : ''} ${blank && placed != null ? 'filled' : ''}`} data-drop={blank ? 'blank' : undefined}>
              <span>{blank ? (placed ?? '?') : v}</span>
              <i class="wheel l" /><i class="wheel r" />
            </div>
          );
        })}
        <Engine />
      </div>
      <div class="sub">숫자 카드를 빈 칸으로 끌어 오거나 눌러 봐</div>
      <div class="choices">
        {q.opts.map((v, k) => (
          <button
            key={k}
            class={`ch numcard ${marks[k] ?? ''}`}
            data-answer={v === ans ? '1' : undefined}
            style={placed === v ? 'visibility:hidden' : ''}
            onPointerDown={(e) => startDrag(e as unknown as PointerEvent, { onTap: () => pickAt(k), onDrop: (t) => t && pickAt(k) })}
          >
            {v}
          </button>
        ))}
      </div>
    </>
  );
}

export function Train(p: GameProps) {
  const qs = numsFor(p.lv, p.count).map((c) => makeTrain(p.lv, c));
  return <Round playKey={p.playKey} qs={qs} itemKey={(q) => `num:${q.seq[q.blank]}`} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
    render={(q, done) => <TrainQ q={q} done={done} />} />;
}

/* ---------- 순서대로 누르기 ---------- */

const BALLOON = ['#ff8fc7', '#b48cff', '#ffb36b', '#7fd3ff', '#ff7aa2'];

function OrderQ({ nums, done }: { nums: number[]; done: Done }) {
  const sorted = [...nums].sort((a, b) => a - b);
  const [next, setNext] = useState(0);
  const [shake, setShake] = useState(-1);
  const miss = useRef(0);
  const fin = useRef(false);
  useEffect(() => { say(LINES.orderSmallFirst); }, []);
  const tap = (v: number, k: number) => {
    if (fin.current || nums.indexOf(v) < 0 || sorted.indexOf(v) < next) return;
    if (v === sorted[next]) {
      sfx.pop();
      const n = next + 1;
      setNext(n);
      if (n === sorted.length) {
        fin.current = true;
        sfx.ok();
        praise();
        done(true, miss.current === 0);
      } else say(sino(v));
    } else {
      miss.current++;
      sfx.soft();
      setShake(k);
      setTimeout(() => setShake(-1), 450);
      say(LINES.tryAgain);
    }
  };
  return (
    <>
      <Prompt speak={() => say(LINES.orderSmallFirst)}>작은 수부터 차례로 눌러 봐!</Prompt>
      <div class="popped-row">{sorted.slice(0, next).map((v) => <span key={v}>{v}</span>)}</div>
      <div class="balloons">
        {nums.map((v, k) => {
          const gone = sorted.indexOf(v) < next;
          return (
            <button
              key={v}
              class={`balloon ${gone ? 'gone' : ''} ${shake === k ? 'wrong' : ''} ${miss.current >= 2 && v === sorted[next] ? 'hint' : ''}`}
              style={`--c:${BALLOON[k % BALLOON.length]};--d:${(k * 0.4).toFixed(1)}s`}
              data-order={sorted.indexOf(v)}
              onClick={() => tap(v, k)}
            >
              <span>{v}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function Order(p: GameProps) {
  const qs = Array.from({ length: p.count }, () => shuffle(numsFor(p.lv, 4)));
  return <Round playKey={p.playKey} qs={qs} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
    render={(nums, done) => <OrderQ nums={nums} done={done} />} />;
}

/* ---------- 악어 입 ---------- */

interface CrocQData { a: number; b: number; big: boolean }

function makeCroc(lv: NumLevel, a: number): CrocQData {
  let b = a;
  const span = Math.max(3, Math.round((lv.hi - lv.lo) / 4));
  // 3~4단계는 가끔 자리를 바꾼 수(36 ↔ 63)
  if (lv.n >= 3 && lv.n <= 4 && a % 10 && Math.random() < 0.3) b = (a % 10) * 10 + Math.floor(a / 10);
  let g = 0;
  while ((b === a || b < 1 || b > 999) && g++ < 50) b = a + pick([-1, 1]) * randInt(1, span);
  if (b === a) b = a + 1;
  return { a, b, big: lv.n === 1 ? true : Math.random() < 0.7 };
}

function Croc({ dir }: { dir: '' | 'l' | 'r' }) {
  return (
    <svg viewBox="0 0 200 130" class={`croc ${dir ? 'eat-' + dir : ''}`} aria-hidden="true">
      <g class="croc-body">
        <ellipse cx="80" cy="88" rx="64" ry="30" fill="#b48cff" />
        <path d="M24 92 Q0 100 4 120 Q20 106 34 104Z" fill="#b48cff" />
        <g class="croc-jaw-low"><path d="M110 92 L196 96 Q196 112 112 110Z" fill="#c9adff" /><path d="M128 96 l6 -7 l6 7 M150 97 l6 -7 l6 7 M172 98 l6 -7 l6 7" fill="#fff" /></g>
        <g class="croc-jaw-up"><path d="M108 70 Q150 50 196 82 L112 90Z" fill="#b48cff" /><path d="M128 87 l6 7 l6 -7 M150 86 l6 7 l6 -7 M172 85 l6 7 l6 -7" fill="#fff" /></g>
        <circle cx="122" cy="58" r="14" fill="#fff" /><circle cx="126" cy="58" r="7" fill="#2b2452" /><circle cx="128" cy="55" r="2.5" fill="#fff" />
        <circle cx="96" cy="96" r="7" fill="#ff8fc7" opacity=".6" />
        {[40, 62, 84].map((x) => <circle key={x} cx={x} cy="66" r="5" fill="#9b6cf0" />)}
        <rect x="40" y="108" width="14" height="16" rx="6" fill="#9b6cf0" /><rect x="98" y="108" width="14" height="16" rx="6" fill="#9b6cf0" />
      </g>
    </svg>
  );
}

function CrocQ({ q, lv, obj, done }: { q: CrocQData; lv: NumLevel; obj: string; done: Done }) {
  const [dir, setDir] = useState<'' | 'l' | 'r'>('');
  const ans = q.big ? Math.max(q.a, q.b) : Math.min(q.a, q.b);
  const vals = [q.a, q.b];
  const speak = () => say(q.big ? LINES.crocBig : LINES.crocSmall);
  const { marks, pickAt } = useChoice({
    values: vals, answer: ans, done, speak,
    reveal: () => say(LINES.answerIs, sino(ans)),
    onRight: (k) => setDir(k === 0 ? 'l' : 'r'),
  });
  return (
    <>
      <Prompt speak={speak}>{q.big ? '더 큰 수를 골라 봐!' : '더 작은 수를 골라 봐!'}</Prompt>
      <div class="croc-row">
        {vals.map((v, k) => (
          <Fragment key={k}>
            {k === 1 && <Croc dir={dir} />}
            <button class={`ch croc-card ${marks[k] ?? ''}`} data-answer={v === ans ? '1' : undefined} onClick={() => pickAt(k)}>
              <b>{v}</b>
              {lv.n <= 2 && v <= 20 && <Things n={v} pic={obj} />}
            </button>
          </Fragment>
        ))}
      </div>
    </>
  );
}

export function CrocGame(p: GameProps) {
  const qs = numsFor(p.lv, p.count).map((a) => makeCroc(p.lv, a));
  const [obj] = useState(() => pick(p.theme.objs));
  return <Round playKey={p.playKey} qs={qs} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
    itemKey={(q) => `cmp:${Math.min(q.a, q.b)}-${Math.max(q.a, q.b)}`}
    render={(q, done) => <CrocQ q={q} lv={p.lv} obj={obj} done={done} />} />;
}
