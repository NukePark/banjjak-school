// 조개 열기: 조개를 누르면 열리고, 진주가 몇 개인지 센다 (1~4단계)
// 반짝 세기: 물건을 잠깐 보여 주고 구름이 가리면 몇 개였는지 고른다 (1~2단계)
import { useEffect, useState } from 'preact/hooks';
import { say, sfx } from '../../core/audio';
import { sino } from '../../core/korean';
import { pick } from '../../core/random';
import { LINES } from '../../content/lines';
import { numChoices } from '../../play/numbers-helpers';
import { Prompt, Round, useChoice, type Done } from '../../play/kit';
import { numsFor, TenFrames, type GameProps } from './common';
import { Pic } from '../../ui/bits';
import type { NumLevel } from '../../content/numbers';

/* ---------- 조개 열기 ---------- */

function Clam({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  return (
    <button class={`clam ${open ? 'open' : ''}`} aria-label="조개" onClick={onOpen}>
      <svg viewBox="0 0 220 170" aria-hidden="true">
        <defs>
          <linearGradient id="clamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2e0" /><stop offset="1" stop-color="#c79bff" /></linearGradient>
        </defs>
        <g class="clam-top">
          <path d="M20 96 Q110 -20 200 96 Z" fill="url(#clamG)" stroke="#a974e8" stroke-width="4" stroke-linejoin="round" />
          {[-60, -35, -12, 12, 35, 60].map((a) => <path key={a} d={`M110 94 L${110 + Math.sin((a * Math.PI) / 180) * 84} ${94 - Math.cos((a * Math.PI) / 180) * 74}`} stroke="#fff" stroke-width="4" opacity=".6" />)}
        </g>
        <path d="M20 100 Q110 190 200 100 Z" fill="url(#clamG)" stroke="#a974e8" stroke-width="4" stroke-linejoin="round" />
        <circle cx="110" cy="112" r="14" fill="#fff" stroke="#e7dcff" stroke-width="3" class="clam-pearl" />
      </svg>
    </button>
  );
}

/** 진주: 1~2단계는 하나씩, 3~4단계는 10개 줄 + 낱개 */
function Pearls({ n }: { n: number }) {
  if (n <= 20) {
    const groups: number[] = [];
    for (let left = n; left > 0; left -= 5) groups.push(Math.min(5, left));
    return <div class="pearls">{groups.map((g, i) => <div key={i} class="pearl-row">{Array.from({ length: g }, (_, k) => <i key={k} class="pearl" />)}</div>)}</div>;
  }
  const tens = Math.floor(n / 10), ones = n % 10;
  return (
    <div class="pearls strings">
      {Array.from({ length: tens }, (_, t) => <div key={t} class="pearl-string">{Array.from({ length: 10 }, (_, k) => <i key={k} class="pearl" />)}</div>)}
      {ones > 0 && <div class="pearl-loose">{Array.from({ length: ones }, (_, k) => <i key={k} class="pearl" />)}</div>}
    </div>
  );
}

function ShellQ({ n, lv, done }: { n: number; lv: NumLevel; done: Done }) {
  const [open, setOpen] = useState(false);
  const [vals] = useState(() => numChoices(n, lv.lo, lv.hi, 3));
  const { marks, pickAt } = useChoice({ values: vals, answer: n, done, speak: () => say(LINES.openShell), reveal: () => say(LINES.answerIs, sino(n)) });
  const doOpen = () => {
    if (open) return;
    setOpen(true);
    sfx.pop();
    say(LINES.howManyPearls);
  };
  return (
    <>
      <Prompt speak={() => say(open ? LINES.howManyPearls : LINES.openShell)}>{open ? '진주가 몇 개일까?' : '조개를 열어 봐!'}</Prompt>
      <div class="shell-scene">
        <Clam open={open} onOpen={doOpen} />
        {open && <Pearls n={n} />}
      </div>
      {open && (
        <div class="choices">
          {vals.map((v, k) => <button key={k} class={`ch ${marks[k] ?? ''}`} data-answer={v === n ? '1' : undefined} onClick={() => pickAt(k)}>{v}</button>)}
        </div>
      )}
      {open && n > 20 && <div class="sub">진주 줄 하나는 열 개!</div>}
    </>
  );
}

export function Shells(p: GameProps) {
  const qs = numsFor(p.lv, p.count);
  return <Round playKey={p.playKey} qs={qs} itemKey={(n) => `num:${n}`} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
    render={(n, done) => <ShellQ n={n} lv={p.lv} done={done} />} />;
}

/* ---------- 반짝 세기 ---------- */

function FlashQ({ n, lv, obj, done }: { n: number; lv: NumLevel; obj: string; done: Done }) {
  const [shown, setShown] = useState(true);
  const [vals] = useState(() => numChoices(n, lv.lo, lv.hi, 3));
  const { marks, pickAt } = useChoice({ values: vals, answer: n, done, speak: () => say(LINES.lookClosely), reveal: () => { setShown(true); say(LINES.answerIs, sino(n)); } });
  const look = n <= 10 ? 3000 : 4500;
  useEffect(() => {
    const t = setTimeout(() => setShown(false), look);
    return () => clearTimeout(t);
  }, []);
  const again = () => {
    setShown(true);
    setTimeout(() => setShown(false), 2000);
  };
  return (
    <>
      <Prompt speak={() => say(LINES.lookClosely)}>잘 봐! 몇 개일까?</Prompt>
      <div class="flash-box">
        <TenFrames n={n} pic={obj} />
        <div class={`flash-cover ${shown ? '' : 'on'}`} aria-hidden={shown}>
          <Pic id="cloud" size="xl" />
        </div>
      </div>
      <div class="row">
        <button class="btn soft" onClick={again} disabled={shown}>한 번 더 보기</button>
      </div>
      <div class="choices">
        {vals.map((v, k) => <button key={k} class={`ch ${marks[k] ?? ''}`} data-answer={v === n ? '1' : undefined} onClick={() => pickAt(k)}>{v}</button>)}
      </div>
    </>
  );
}

export function Flash(p: GameProps) {
  const qs = numsFor(p.lv, p.count);
  const [obj] = useState(() => pick(p.theme.objs));
  return <Round playKey={p.playKey} qs={qs} itemKey={(n) => `num:${n}`} back={p.back} again={p.again} onFinish={p.onFinish} toMap={p.toMap}
    render={(n, done) => <FlashQ n={n} lv={p.lv} obj={obj} done={done} />} />;
}
