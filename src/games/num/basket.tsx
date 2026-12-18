// 과일 바구니 / 백 만들기: 불러 준 수만큼 바구니에 담는다 (끌어다 놓기 또는 누르기)
//  1~2단계: 과일 하나씩 ("하나, 둘, 셋…" 세기)
//  3~5단계: 열 개 상자 + 낱개. 낱개가 열 개 모이면 상자로, 상자가 열 개 모이면 백 판으로 "짠!"
//  6~7단계: 백 판 + 열 개 상자 + 낱개
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx } from '../../core/audio';
import { native, sino } from '../../core/korean';
import { pick } from '../../core/random';
import { LINES, fruitPrompt, FRUIT_RANGE } from '../../content/lines';
import { Prompt, Round, praise, type Done } from '../../play/kit';
import { Pic } from '../../ui/bits';
import { startDrag } from '../../ui/drag';
import { numsFor, type GameProps } from './common';
import type { NumLevel } from '../../content/numbers';

const FRUITS = ['strawberry', 'apple', 'peach', 'grapes', 'cherry', 'orange', 'banana', 'kiwi', 'blueberry', 'pear'];
type Counts = { h: number; t: number; o: number };

const Plate = () => <span class="u-plate" aria-label="백">{Array.from({ length: 100 }, (_, i) => <i key={i} />)}</span>;
const Box = ({ fruit }: { fruit: string }) => (
  <span class="u-box" aria-label="열 개 상자"><b>10</b><span class="u-box-in">{Array.from({ length: 10 }, (_, i) => <Pic key={i} id={fruit} size="sm" />)}</span></span>
);

function BasketQ({ t, lv, fruit, done }: { t: number; lv: NumLevel; fruit: string; done: Done }) {
  const units: ('h' | 't' | 'o')[] = lv.n <= 2 ? ['o'] : lv.n <= 5 ? ['t', 'o'] : ['h', 't', 'o'];
  const merge = lv.n >= 3;
  const [c, setC] = useState<Counts>({ h: 0, t: 0, o: 0 });
  const [msg, setMsg] = useState('');
  const [flash, setFlash] = useState(false);
  const tries = useRef(0);
  const fin = useRef(false);
  const total = c.h * 100 + c.t * 10 + c.o;
  const speak = () => (lv.n <= 2 && t <= FRUIT_RANGE ? say(fruitPrompt(t)) : say(sino(t), LINES.makeIt));
  useEffect(() => { speak(); }, []);

  const add = (u: 'h' | 't' | 'o') => {
    if (fin.current) return;
    const n = { ...c };
    n[u]++;
    if (n.o > 25) return;
    let merged = '';
    if (merge && n.o >= 10 && units.includes('t')) { n.o -= 10; n.t++; merged = LINES.tenMade; }
    if (merge && n.t >= 10 && lv.n >= 5) { n.t -= 10; n.h++; merged = LINES.hundredMade; }
    setC(n);
    const tot = n.h * 100 + n.t * 10 + n.o;
    if (merged) {
      sfx.win();
      setFlash(true);
      setTimeout(() => setFlash(false), 900);
      say(merged);
    } else {
      sfx.pop();
      say(lv.n <= 2 && tot < 100 ? native(tot) : sino(tot));
    }
  };
  const remove = (u: 'h' | 't' | 'o') => {
    if (fin.current || !c[u]) return;
    sfx.pop();
    setC({ ...c, [u]: c[u] - 1 });
  };
  const check = () => {
    if (fin.current) return;
    if (total === t) {
      fin.current = true;
      sfx.ok();
      praise();
      done(true, tries.current === 0);
      return;
    }
    tries.current++;
    sfx.soft();
    if (tries.current >= 2) {
      fin.current = true;
      const ans: Counts = units.includes('h') || lv.n >= 5 ? { h: Math.floor(t / 100), t: Math.floor(t / 10) % 10, o: t % 10 } : units.includes('t') ? { h: 0, t: Math.floor(t / 10), o: t % 10 } : { h: 0, t: 0, o: t };
      setC(ans);
      setMsg('이렇게 담으면 돼!');
      say(LINES.answerIs, sino(t));
      setTimeout(() => done(false), 2800);
      return;
    }
    if (total < t) { setMsg('조금 더 담아 볼까?'); say(LINES.moreNeeded); }
    else { setMsg('너무 많아! 눌러서 꺼내 봐'); say(LINES.tooMany); }
  };

  const label = { h: '백 판', t: '열 개 상자', o: '하나' };
  return (
    <>
      <Prompt speak={speak}>
        {lv.n <= 2 ? <>과일 <b class="target">{t}</b>개 담아 봐!</> : <><b class="target">{t}</b> 만들어 봐!</>}
      </Prompt>
      <div class="basket-scene">
        <div class="sources">
          {units.map((u) => (
            <button key={u} class={`source src-${u}`} aria-label={label[u]}
              onPointerDown={(e) => startDrag(e as unknown as PointerEvent, { onTap: () => add(u), onDrop: (tg) => tg && add(u) })}>
              {u === 'o' ? <Pic id={fruit} size="md" /> : u === 't' ? <Box fruit={fruit} /> : <Plate />}
              <small>{label[u]}</small>
            </button>
          ))}
        </div>
        <div class={`basket ${flash ? 'flash' : ''}`} data-drop="basket" data-target={t}>
          <div class="basket-in">
            {Array.from({ length: c.h }, (_, i) => <button key={'h' + i} class="in-h" aria-label="백 판 꺼내기" onClick={() => remove('h')}><Plate /></button>)}
            {Array.from({ length: c.t }, (_, i) => <button key={'t' + i} class="in-t" aria-label="상자 꺼내기" onClick={() => remove('t')}><Box fruit={fruit} /></button>)}
            {Array.from({ length: c.o }, (_, i) => <button key={'o' + i} class="in-o" aria-label="하나 꺼내기" onClick={() => remove('o')}><Pic id={fruit} size="sm" /></button>)}
            {total === 0 && <span class="basket-hint">여기에 담아요</span>}
          </div>
          <Pic id="basket" size="md" />
        </div>
      </div>
      <div class="row">
        <button class="btn go" onClick={check}>다 담았어!</button>
      </div>
      <div class="msg">{msg}</div>
    </>
  );
}

export function Basket(p: GameProps) {
  const qs = numsFor(p.lv, p.count, p.lv.n <= 2 ? (n) => n <= 20 : undefined).map((n) => ({ n, fruit: pick(FRUITS) }));
  return <Round playKey={p.playKey} qs={qs} itemKey={(q) => `num:${q.n}`} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
    render={(q, done) => <BasketQ t={q.n} lv={p.lv} fruit={q.fruit} done={done} />} />;
}
