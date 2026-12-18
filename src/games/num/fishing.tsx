// 숫자 낚시: 헤엄치는 물고기 중 불러 준 수의 물고기를 낚는다
import { say } from '../../core/audio';
import { useState } from 'preact/hooks';
import { sino } from '../../core/korean';
import { LINES } from '../../content/lines';
import { numChoices } from '../../play/numbers-helpers';
import { Prompt, Round, useChoice, type Done } from '../../play/kit';
import { numsFor, type GameProps } from './common';
import type { NumLevel } from '../../content/numbers';

const COLORS = ['#ff8fc7', '#b48cff', '#ffb36b', '#7fd3ff', '#ff7aa2', '#9be3c8'];

export function FishBody({ color, flip = false }: { color: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 120 80" class="fishbody" style={flip ? 'transform:scaleX(-1)' : ''} aria-hidden="true">
      <path d="M8 40 Q40 2 84 22 L112 6 L104 40 L112 74 L84 58 Q40 78 8 40Z" fill={color} />
      <path d="M58 20 Q66 40 58 60" stroke="#fff" stroke-width="4" fill="none" opacity=".5" />
      <circle cx="28" cy="34" r="6" fill="#2b2452" /><circle cx="30" cy="32" r="2" fill="#fff" />
      <path d="M20 48 Q26 52 32 48" stroke="#2b2452" stroke-width="2.5" fill="none" stroke-linecap="round" />
    </svg>
  );
}

function FishingQ({ n, lv, done }: { n: number; lv: NumLevel; done: Done }) {
  const [vals] = useState(() => numChoices(n, lv.lo, lv.hi, lv.n <= 2 ? 4 : 5));
  const speak = () => say(sino(n), LINES.catchFish);
  const { marks, pickAt } = useChoice({ values: vals, answer: n, done, speak, reveal: () => say(sino(n), LINES.hereItIs) });
  return (
    <>
      <Prompt speak={speak}>잘 듣고 물고기를 낚아 봐!</Prompt>
      <div class="sea-pond">
        {vals.map((v, k) => {
          const rtl = k % 2 === 1;
          const dur = 13 + ((k * 7) % 5);
          return (
            <button
              key={k}
              class={`swimmer ${rtl ? 'rtl' : ''} ${marks[k] ?? ''}`}
              style={`top:${4 + k * (84 / vals.length)}%;animation-duration:${dur}s;animation-delay:-${((k * 4.3) % dur).toFixed(1)}s`}
              data-answer={v === n ? '1' : undefined}
              aria-label={String(v)}
              onClick={() => pickAt(k)}
            >
              <FishBody color={COLORS[k % COLORS.length]} />
              <span class="fishnum">{v}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function Fishing(p: GameProps) {
  const qs = numsFor(p.lv, p.count);
  return <Round playKey={p.playKey} qs={qs} itemKey={(n) => `num:${n}`} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
    render={(n, done) => <FishingQ n={n} lv={p.lv} done={done} />} />;
}
