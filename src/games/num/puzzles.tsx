// 기억 카드(숫자 ↔ 개수 짝 맞추기), 자물쇠 열기(불러 준 수에 맞게 바퀴 돌리기)
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx } from '../../core/audio';
import { sino } from '../../core/korean';
import { pick, randInt, shuffle } from '../../core/random';
import { addStars, recordAnswer } from '../../core/store';
import { LINES } from '../../content/lines';
import { Blocks } from '../../play/numbers-helpers';
import { BackButton } from '../../ui/bits';
import { FinishScreen, Prompt, Round, celebrate, praise, type Done } from '../../play/kit';
import { numsFor, Things, type GameProps } from './common';

/* ---------- 기억 카드 ---------- */

interface MemCard { id: number; v: number; face: 'num' | 'qty' }

export function Memory(p: GameProps) {
  const pairs = p.lv.n <= 2 ? 3 : 4;
  const [cards] = useState<MemCard[]>(() => {
    const ns = numsFor(p.lv, pairs);
    return shuffle(ns.flatMap((v, i) => [{ id: i * 2, v, face: 'num' as const }, { id: i * 2 + 1, v, face: 'qty' as const }]));
  });
  const [obj] = useState(() => pick(p.theme.objs));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const busy = useRef(false);
  const misses = useRef<Record<number, number>>({});
  const finished = matched.length === cards.length;
  useEffect(() => { say(LINES.memoryStart); }, []);
  useEffect(() => {
    if (finished) celebrate(p.playKey, pairs, p.onFinish);
  }, [finished]);
  if (finished) return <FinishScreen stars={pairs + 2} back={p.back} again={p.again} toMap={p.toMap} />;

  const flip = (k: number) => {
    const c = cards[k];
    if (busy.current || open.includes(k) || matched.includes(c.id)) return;
    sfx.pop();
    say(sino(c.v));
    const o = [...open, k];
    setOpen(o);
    if (o.length < 2) return;
    const [a, b] = o.map((i) => cards[i]);
    busy.current = true;
    if (a.v === b.v) {
      setTimeout(() => {
        sfx.ok();
        praise();
        addStars(1);
        recordAnswer(`num:${a.v}`, !misses.current[a.v]);
        setMatched((m) => [...m, a.id, b.id]);
        setOpen([]);
        busy.current = false;
      }, 500);
    } else {
      misses.current[a.v] = (misses.current[a.v] || 0) + 1;
      misses.current[b.v] = (misses.current[b.v] || 0) + 1;
      setTimeout(() => {
        sfx.soft();
        setOpen([]);
        busy.current = false;
      }, 1300);
    }
  };

  return (
    <>
      <div class="ptop">
        <BackButton onClick={p.back} />
        <div class="prog">짝 {matched.length / 2} / {pairs}</div>
      </div>
      <div class="stage">
        <Prompt speak={() => say(LINES.memoryStart)}>같은 수끼리 짝을 맞춰 봐!</Prompt>
        <div class={`memgrid n${cards.length}`}>
          {cards.map((c, k) => {
            const shown = open.includes(k) || matched.includes(c.id);
            return (
              <button key={c.id} class={`memcard ${shown ? 'shown' : ''} ${matched.includes(c.id) ? 'matched' : ''}`} data-pair={c.v} onClick={() => flip(k)} aria-label={shown ? String(c.v) : '카드'}>
                <span class="mem-back">★</span>
                <span class="mem-face">
                  {c.face === 'num' ? <b>{c.v}</b> : c.v <= 20 ? <Things n={c.v} pic={obj} /> : <Blocks n={c.v} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

/* ---------- 자물쇠 열기 ---------- */

function LockQ({ n, done }: { n: number; done: Done }) {
  const digits = String(n).split('').map(Number);
  const [wheels, setWheels] = useState<number[]>(() => {
    let w: number[];
    do w = digits.map(() => randInt(0, 9));
    while (w.join('') === digits.join(''));
    // 첫 자리가 0이면 헷갈리니 1로
    if (w.length > 1 && w[0] === 0) w[0] = 1;
    return w;
  });
  const [bad, setBad] = useState<number[]>([]);
  const [opened, setOpened] = useState(false);
  const tries = useRef(0);
  const fin = useRef(false);
  const speak = () => say(LINES.lockQ, sino(n));
  useEffect(() => { speak(); }, []);
  const turn = (i: number, d: number) => {
    if (fin.current) return;
    sfx.pop();
    setBad([]);
    setWheels((w) => w.map((x, k) => (k === i ? (x + d + 10) % 10 : x)));
  };
  const tryOpen = () => {
    if (fin.current) return;
    if (wheels.join('') === digits.join('')) {
      fin.current = true;
      setOpened(true);
      sfx.win();
      say(LINES.lockOpen);
      setTimeout(praise, 900);
      done(true, tries.current === 0);
      return;
    }
    tries.current++;
    sfx.soft();
    setBad(wheels.map((x, k) => (x !== digits[k] ? k : -1)).filter((k) => k >= 0));
    if (tries.current >= 3) {
      fin.current = true;
      setWheels(digits);
      setOpened(true);
      say(LINES.answerIs, sino(n));
      setTimeout(() => done(false), 2600);
    } else say(LINES.lockAgain, sino(n));
  };
  return (
    <>
      <Prompt speak={speak}>잘 듣고 자물쇠 번호를 맞춰 봐!</Prompt>
      <div class={`lock ${opened ? 'opened' : ''}`} data-target={n}>
        <div class="lock-shackle" />
        <div class="lock-body">
          {wheels.map((x, i) => (
            <div key={i} class={`wheel ${bad.includes(i) ? 'bad' : ''}`}>
              <button class="wbtn" aria-label="올리기" onClick={() => turn(i, 1)}>▲</button>
              <span class="wdigit">{x}</span>
              <button class="wbtn" aria-label="내리기" onClick={() => turn(i, -1)}>▼</button>
            </div>
          ))}
        </div>
      </div>
      <button class="btn go" onClick={tryOpen}>열어 보기!</button>
    </>
  );
}

export function Lock(p: GameProps) {
  const qs = numsFor(p.lv, p.count);
  return <Round playKey={p.playKey} qs={qs} itemKey={(n) => `num:${n}`} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
    render={(n, done) => <LockQ n={n} done={done} />} />;
}
