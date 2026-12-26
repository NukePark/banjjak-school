// 기억 카드: 글자 ↔ 그림, 큰 글자 ↔ 작은 글자, 낱말 ↔ 그림 짝 맞추기. 뒤집을 때마다 읽어 준다.
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx, type Part } from '../../core/audio';
import { isLetterLevel } from '../../core/letters';
import { shuffle } from '../../core/random';
import { addStars, recordAnswer } from '../../core/store';
import { LINES } from '../../content/lines';
import type { Sym, SymLevel } from '../../content/sym';
import { FinishScreen, Prompt, celebrate, praise } from '../../play/kit';
import { BackButton, Pic } from '../../ui/bits';
import { HookArt, hookOf } from '../../ui/hook';
import { picFaces, symsFor, type SymProps } from './common';
import { hookSay, MeetFirst } from './meet';

interface Card { id: number; key: string; face: 'text' | 'pic' | 'hook'; sym: Sym; text: string; pic?: string; word?: string; say: Part[] }

/** 한 쌍의 두 카드. 그림이 있으면 글자 ↔ 그림, 없으면 같은 글자 두 장 */
function pairOf(s: Sym, lv: SymLevel, i: number): Card[] {
  const a: Card = { id: i * 2, key: s.key, sym: s, face: 'text', text: s.text, say: s.say };
  if (picFaces(lv)) {
    const c: Card = { id: i * 2, key: s.key, sym: s, face: 'pic', text: s.text, pic: s.pic, say: s.say };
    return [c, { ...c, id: i * 2 + 1 }];
  }
  if (lv.lang === 'en' && s.pair) return [a, { ...a, id: i * 2 + 1, text: s.pair }];
  // 자모·큰 글자: 글자 ↔ 기억 그림
  if (hookOf(s)) return [a, { ...a, id: i * 2 + 1, face: 'hook', say: hookSay(s) }];
  if (s.pic) return [a, { id: i * 2 + 1, key: s.key, sym: s, face: 'pic', text: s.text, pic: s.pic, word: lv.kind === 'word' ? undefined : s.word, say: s.wordSay ?? s.say }];
  return [a, { ...a, id: i * 2 + 1 }];
}

export function SymMemory(p: SymProps) {
  const { lv } = p;
  const pairs = isLetterLevel(lv) ? 3 : 4;
  const [syms] = useState(() => symsFor(lv, pairs));
  return <MeetFirst p={p} syms={syms}><MemoryBoard p={p} syms={syms} /></MeetFirst>;
}

function MemoryBoard({ p, syms }: { p: SymProps; syms: Sym[] }) {
  const { lv } = p;
  const [cards] = useState<Card[]>(() => shuffle(syms.filter((s, i, a) => a.findIndex((x) => x.key === s.key) === i).flatMap((s, i) => pairOf(s, lv, i))));
  const n = cards.length / 2;
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const busy = useRef(false);
  const misses = useRef<Record<string, number>>({});
  const finished = matched.length === n;
  useEffect(() => { say(LINES.memoryPairs); }, []);
  useEffect(() => { if (finished) celebrate(p.playKey, n, p.onFinish); }, [finished]);
  if (finished) return <FinishScreen stars={n + 2} back={p.back} again={p.again} toMap={p.toMap} />;

  const flip = (k: number) => {
    const c = cards[k];
    if (busy.current || open.includes(k) || matched.includes(c.key)) return;
    sfx.pop();
    say(...c.say);
    const o = [...open, k];
    setOpen(o);
    if (o.length < 2) return;
    const [a, b] = o.map((i) => cards[i]);
    busy.current = true;
    if (a.key === b.key) {
      setTimeout(() => {
        sfx.ok();
        praise();
        addStars(1);
        recordAnswer(a.key, !misses.current[a.key]);
        setMatched((m) => [...m, a.key]);
        setOpen([]);
        busy.current = false;
      }, 700);
    } else {
      misses.current[a.key] = (misses.current[a.key] || 0) + 1;
      misses.current[b.key] = (misses.current[b.key] || 0) + 1;
      setTimeout(() => { sfx.soft(); setOpen([]); busy.current = false; }, 1400);
    }
  };

  return (
    <>
      <div class="ptop">
        <BackButton onClick={p.back} />
        <div class="prog">짝 {matched.length} / {n}</div>
      </div>
      <div class="stage">
        <Prompt speak={() => say(LINES.memoryPairs)}>짝꿍 카드를 찾아 봐!</Prompt>
        <div class={`memgrid n${cards.length}`}>
          {cards.map((c, k) => {
            const done = matched.includes(c.key);
            const shown = open.includes(k) || done;
            return (
              <button key={c.id} class={`memcard ${shown ? 'shown' : ''} ${done ? 'matched' : ''}`} data-pair={c.key} onClick={() => flip(k)} aria-label={shown ? c.text : '카드'}>
                <span class="mem-back">★</span>
                <span class="mem-face">
                  {c.face === 'hook' ? <HookArt s={c.sym} /> : c.face === 'pic' ? (
                    <><Pic id={c.pic!} size="md" alt="" />{c.word && <small class="lt"><b class="hl">{c.word.slice(0, c.text.length)}</b>{c.word.slice(c.text.length)}</small>}</>
                  ) : <b class={`lt face-${Math.min([...c.text].length, 4)}`}>{c.text}</b>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
