// 모두 찾기(같은 글자를 다 찾기), 순서 기차(가나다·ABC 순서의 빈 칸)
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx } from '../../core/audio';
import { randInt, shuffle } from '../../core/random';
import { LINES } from '../../content/lines';
import type { Sym, SymLevel } from '../../content/sym';
import { Prompt, praise, useChoice, type Done } from '../../play/kit';
import { startDrag } from '../../ui/drag';
import { Engine } from '../num/sequence';
import { others, SymRound, symsFor, type SymProps } from './common';

/* ---------- 모두 찾기 ---------- */

interface Cell { text: string; hit: boolean }

function HuntQ({ s, lv, done }: { s: Sym; lv: SymLevel; done: Done }) {
  const [cells] = useState<Cell[]>(() => {
    const hits = randInt(3, 4);
    // 영어 알파벳은 큰 글자·작은 글자를 섞어서 찾는다
    const faces = (x: Sym) => (x.pair ? [x.text, x.pair] : [x.text]);
    const mine = Array.from({ length: hits }, (_, i) => ({ text: faces(s)[i % faces(s).length], hit: true }));
    const rest = others(lv, s, 5);
    const noise = Array.from({ length: 12 - hits }, (_, i) => {
      const o = rest[i % rest.length];
      return { text: faces(o)[randInt(0, faces(o).length - 1)], hit: false };
    });
    return shuffle([...mine, ...noise]);
  });
  const total = cells.filter((c) => c.hit).length;
  const [got, setGot] = useState<number[]>([]);
  const [shake, setShake] = useState(-1);
  const [hint, setHint] = useState(false);
  const miss = useRef(0);
  const fin = useRef(false);
  const speak = () => say(...s.say, LINES.findAll);
  useEffect(() => { speak(); }, []);
  const tap = (k: number) => {
    if (fin.current || got.includes(k)) return;
    if (cells[k].hit) {
      const g = [...got, k];
      setGot(g);
      sfx.pop();
      if (g.length === total) {
        fin.current = true;
        sfx.ok();
        praise(s.say);
        done(true, miss.current === 0);
      }
      return;
    }
    miss.current++;
    sfx.soft();
    setShake(k);
    setTimeout(() => setShake(-1), 450);
    if (miss.current >= 2) setHint(true);
    say(LINES.tryAgain);
  };
  return (
    <>
      <Prompt speak={speak}><span class="hunt-target lt">{s.text}{s.pair ? ` ${s.pair}` : ''}</span> 모두 찾아 봐!</Prompt>
      <div class="hunt-count" aria-label={`${total}개 중 ${got.length}개`}>{Array.from({ length: total }, (_, i) => <i key={i} class={i < got.length ? 'd' : ''} />)}</div>
      <div class="hunt">
        {cells.map((c, k) => {
          const found = got.includes(k);
          return (
            <button key={k} class={`hunt-cell lt ${found ? 'got' : ''} ${shake === k ? 'wrong' : ''} ${hint && c.hit && !found ? 'hint' : ''}`}
              style={`--d:${((k * 0.37) % 2).toFixed(2)}s;--c:${k % 4}`} data-answer={c.hit && !found ? '1' : undefined} onClick={() => tap(k)}>
              <span class={`face-${Math.min([...c.text].length, 4)}`}>{c.text}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function SymHunt(p: SymProps) {
  return <SymRound p={p} qs={symsFor(p.lv, p.count)} symOf={(s) => s} itemKey={(s) => s.key} render={(s, done) => <HuntQ s={s} lv={p.lv} done={done} />} />;
}

/* ---------- 순서 기차 ---------- */

interface OrderQData { seq: Sym[]; blank: number; opts: Sym[] }

function makeOrder(lv: SymLevel, s: Sym): OrderQData {
  const order = lv.order!;
  const at = order.findIndex((x) => x.text === s.text);
  const len = Math.min(4, order.length);
  // 빈 칸이 되도록 첫 칸이 아니게 (앞 글자를 보고 다음을 떠올릴 수 있게)
  let start = at - randInt(at === 0 ? 0 : 1, len - 1);
  start = Math.max(0, Math.min(start, order.length - len));
  const seq = order.slice(start, start + len);
  const wrong = shuffle(order.filter((x) => !seq.includes(x))).slice(0, 2);
  const more = shuffle(lv.pool.filter((x) => !seq.includes(x) && !wrong.includes(x))).slice(0, 2 - wrong.length);
  return { seq, blank: at - start, opts: [s, ...wrong, ...more] };
}

function OrderQ({ q, done }: { q: OrderQData; done: Done }) {
  const [placed, setPlaced] = useState(false);
  const [go, setGo] = useState(false);
  const ans = q.seq[q.blank];
  // 다시 나온 문제에서 자리로 맞히지 않게, 보기는 낼 때마다 섞는다
  const [opts] = useState(() => shuffle(q.opts));
  const speak = () => say(LINES.missingLetter);
  const { marks, pickAt, cls, target } = useChoice({
    values: opts.map((o) => o.text), answer: ans.text, done, speak, after: ans.say,
    teachSay: (k) => [...opts[k].say, ...q.seq.flatMap((x) => x.say)],
    onRight: () => { setPlaced(true); setTimeout(() => setGo(true), 500); },
  });
  return (
    <>
      <Prompt speak={speak}>빈 칸에 들어갈 글자는?</Prompt>
      <div class={`train ${go ? 'go' : ''}`}>
        {[...q.seq].reverse().map((v, ri) => {
          const i = q.seq.length - 1 - ri;
          const blank = i === q.blank;
          return (
            <div key={i} class={`car lt ${blank ? 'blank' : ''} ${blank && placed ? 'filled' : ''}`} data-drop={blank ? 'blank' : undefined}>
              <span>{blank && !placed ? '?' : v.text}</span>
              <i class="wheel l" /><i class="wheel r" />
            </div>
          );
        })}
        <Engine />
      </div>
      <div class="sub">글자 카드를 빈 칸으로 끌어 오거나 눌러 봐</div>
      <div class={`choices ${cls}`}>
        {opts.map((v, k) => (
          <button key={k} class={`ch lt numcard ${marks[k] ?? ''}`} data-answer={target(k)}
            style={placed && v.text === ans.text ? 'visibility:hidden' : ''}
            onPointerDown={(e) => startDrag(e as unknown as PointerEvent, { onTap: () => pickAt(k), onDrop: (t) => t && pickAt(k) })}>
            {v.text}
          </button>
        ))}
      </div>
    </>
  );
}

export function SymOrder(p: SymProps) {
  const qs = symsFor(p.lv, p.count).map((s) => makeOrder(p.lv, s));
  return <SymRound p={p} qs={qs} symOf={(q) => q.seq[q.blank]} itemKey={(q) => q.seq[q.blank].key} render={(q, done) => <OrderQ q={q} done={done} />} />;
}
