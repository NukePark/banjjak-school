// 콕콕 세기(하나씩 누르며 세기), 모으기(두 묶음을 모으면 몇 개?) — 1~2단계
// 세기는 "하나에 하나씩" 짚어 가며 세는 연습이 먼저라서, 누를 때마다 수를 붙여 주고 소리 내어 세어 준다.
import { useEffect, useState } from 'preact/hooks';
import { say, sfx } from '../../core/audio';
import { native, sino } from '../../core/korean';
import { pick, randInt } from '../../core/random';
import { LINES } from '../../content/lines';
import { numChoices } from '../../play/numbers-helpers';
import { ChoiceQ, Prompt, Round, useChoice, type Done } from '../../play/kit';
import { Pic } from '../../ui/bits';
import { numsFor, Things, type GameProps } from './common';
import type { NumLevel } from '../../content/numbers';

/* ---------- 콕콕 세기 ---------- */

function TapQ({ n, lv, obj, done }: { n: number; lv: NumLevel; obj: string; done: Done }) {
  const [order, setOrder] = useState<number[]>([]);
  const [vals] = useState(() => numChoices(n, lv.lo, lv.hi, 3));
  const all = order.length === n;
  const { marks, pickAt } = useChoice({ values: vals, answer: n, done, reveal: () => say(LINES.answerIs, sino(n)), after: [sino(n)] });
  useEffect(() => { say(LINES.tapEach); }, []);
  const tap = (k: number) => {
    if (order.includes(k)) return;
    const o = [...order, k];
    setOrder(o);
    sfx.pop();
    // 다 세었으면 마지막 수를 말한 뒤 "모두 몇 개일까?"
    if (o.length === n) say(native(o.length), LINES.howManyAll);
    else say(native(o.length));
  };
  return (
    <>
      <Prompt speak={() => say(all ? LINES.howManyAll : LINES.tapEach)}>{all ? '모두 몇 개일까?' : '하나씩 콕콕 누르면서 세어 봐!'}</Prompt>
      <div class={`tapcount ${n > 10 ? 'many' : ''}`}>
        {Array.from({ length: n }, (_, k) => {
          const at = order.indexOf(k);
          return (
            <button key={k} class={`tc ${at >= 0 ? 'on' : ''}`} data-answer={at < 0 ? '1' : undefined} aria-label={at >= 0 ? String(at + 1) : '세기'} onClick={() => tap(k)}>
              <Pic id={obj} size="md" />
              {at >= 0 && <b>{at + 1}</b>}
            </button>
          );
        })}
      </div>
      <div class="count-now">{order.length ? `${native(order.length)}!` : ''}</div>
      {all && (
        <div class="choices">
          {vals.map((v, k) => <button key={k} class={`ch ${marks[k] ?? ''}`} data-answer={v === n ? '1' : undefined} onClick={() => pickAt(k)}>{v}</button>)}
        </div>
      )}
    </>
  );
}

export function TapCount(p: GameProps) {
  const [obj] = useState(() => pick(p.theme.objs));
  return <Round playKey={p.playKey} qs={numsFor(p.lv, p.count)} itemKey={(n) => `num:${n}`} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
    render={(n, done) => <TapQ n={n} lv={p.lv} obj={obj} done={done} />} />;
}

/* ---------- 모으기 ---------- */

interface AddQData { a: number; b: number }

export function AddUp(p: GameProps) {
  const { lv } = p;
  const [obj] = useState(() => pick(p.theme.objs));
  // 합이 이 단계 범위(1단계 2~10, 2단계 11~20) 안에 들게
  const qs: AddQData[] = numsFor(lv, p.count, (n) => n >= 2).map((sum) => {
    const a = lv.n === 1 ? randInt(1, sum - 1) : randInt(Math.max(1, sum - 10), Math.min(10, sum - 1));
    return { a, b: sum - a };
  });
  return (
    <Round playKey={p.playKey} qs={qs} itemKey={(q) => `add:${Math.min(q.a, q.b)}+${Math.max(q.a, q.b)}`} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
      render={(q, done) => (
        <ChoiceQ prompt="모으면 모두 몇 개일까?"
          visual={
            <div class="addrow">
              <div class="addbox"><Things n={q.a} pic={obj} /><b>{q.a}</b></div>
              <i>+</i>
              <div class="addbox b"><Things n={q.b} pic={obj} /><b>{q.b}</b></div>
              <i>=</i>
              <div class="addbox q">?</div>
            </div>
          }
          speak={() => say(LINES.addQ)} reveal={() => say(LINES.answerIs, sino(q.a + q.b))} after={[sino(q.a + q.b)]}
          choices={numChoices(q.a + q.b, Math.max(1, q.a + q.b - 3), q.a + q.b + 3, 3).map((v) => ({ v, label: v }))} answer={q.a + q.b} done={done} />
      )} />
  );
}
