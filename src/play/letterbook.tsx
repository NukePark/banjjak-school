// 글자 도감: 외운 글자는 기억 그림 카드로, 배우는 글자는 별 세 칸으로, 아직 못 만난 글자는 흐리게.
// 다른 날에도 첫 번에 맞혀야 카드가 되므로(core/letters.ts), 카드가 있으면 정말 아는 글자다.
import { useEffect, useState } from 'preact/hooks';
import { say, sfx } from '../core/audio';
import { gotCount, LETTER_PAGES, NEAR, stageOf, streakOf } from '../core/letters';
import { LINES } from '../content/lines';
import type { Sym } from '../content/sym';
import { hookSay } from '../games/sym/meet';
import { HookArt } from '../ui/hook';

function LetterCard({ s }: { s: Sym }) {
  const st = stageOf(s.key);
  const [hop, setHop] = useState(0);
  const tap = () => {
    sfx.pop();
    setHop((n) => n + 1);
    if (st === 'new') say(...s.say, LINES.letterLater);
    else say(...hookSay(s), ...(st === 'got' ? [] : [st === 'near' ? LINES.letterNear : LINES.letterNow]));
  };
  const run = Math.min(NEAR, streakOf(s.key));
  return (
    <button key={hop} class={`lcard ${st} ${hop ? 'hop' : ''}`} data-letter={s.text} data-stage={st} aria-label={s.text} onClick={tap}>
      {st === 'got' || st === 'near' ? <><HookArt s={s} /><span class="lt lcard-tag">{s.text}</span></> : <span class="lt lcard-ch">{s.text}</span>}
      {(st === 'learning' || st === 'near') && <span class="lcard-run" aria-hidden="true">{Array.from({ length: NEAR }, (_, k) => <i key={k} class={k < run ? 'd' : ''} />)}</span>}
    </button>
  );
}

export function LetterBook({ world }: { world: 'kor' | 'eng' }) {
  useEffect(() => { say(LINES.letterBook); }, []);
  return (
    <div class="lbook">
      {LETTER_PAGES.filter((p) => p.world === world).map((p) => {
        const n = gotCount(p.syms);
        return (
          <section key={p.id} class="lpage">
            <h3>{p.name} <span class="meter"><i style={`width:${(n / p.syms.length) * 100}%`} /></span> <b>{n} / {p.syms.length}</b></h3>
            <div class="lgrid">{p.syms.map((s) => <LetterCard key={s.key} s={s} />)}</div>
          </section>
        );
      })}
    </div>
  );
}
