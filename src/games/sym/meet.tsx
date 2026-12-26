// 새 글자 만나기: 처음 보는 글자는 문제로 내기 전에 먼저 만난다. 기억 그림을 보고, 이름을 듣고, 글자를 세 번 콕콕 누르며 따라 말한다.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx, type Part } from '../../core/audio';
import { ACTIVE, isLetterLevel, markMet, needMeet } from '../../core/letters';
import { hookLine, LINES } from '../../content/lines';
import type { Sym } from '../../content/sym';
import { Buddy } from '../../play/kit';
import { BackButton, SpeakerButton } from '../../ui/bits';
import { HookArt, hookOf } from '../../ui/hook';
import { IconNext } from '../../ui/icons';
import type { SymProps } from './common';

/** 글자 하나를 누르는 횟수 */
const TAPS = 3;

/** 글자와 기억 그림을 이어 주는 말: "기린 할 때 기역!" / "A. apple!" */
export function hookSay(s: Sym): Part[] {
  const h = hookOf(s);
  if (!h) return s.say;
  return typeof s.say[0] === 'string' ? [hookLine(h.word, s.say[0])] : [...s.say, { en: h.word }];
}

/** 기억 그림 아래에 적는 낱말: 첫 글자를 강조한다 */
export function HookWord({ s }: { s: Sym }) {
  const h = hookOf(s);
  if (!h) return null;
  // fox는 x로 끝나는 낱말이라 끝 글자를 강조한다
  const at = s.text.toLowerCase() === 'x' ? h.word.length - 1 : 0;
  const w = /^[A-Z]$/.test(s.text) ? h.word.slice(0, at) + h.word[at].toUpperCase() + h.word.slice(at + 1) : h.word;
  return <div class="word lt">{w.slice(0, at)}<span class="hl">{w[at]}</span>{w.slice(at + 1)}</div>;
}

export function Meet({ syms, back, onDone }: { syms: Sym[]; back: () => void; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [taps, setTaps] = useState(0);
  const s = syms[i];
  const moving = useRef(false);
  const speak = () => say(...(i === 0 ? [LINES.newLetter] : []), ...hookSay(s), LINES.tapLetter);
  useEffect(() => { speak(); }, [i]);
  const tap = () => {
    if (taps >= TAPS) return;
    sfx.pop();
    say(...s.say);
    setTaps(taps + 1);
  };
  const next = () => {
    if (moving.current) return;
    moving.current = true;
    sfx.ok();
    markMet([s.key]);
    if (i + 1 >= syms.length) return onDone();
    setTaps(0);
    setI(i + 1);
    moving.current = false;
  };
  const ready = taps >= TAPS;
  return (
    <>
      <div class="ptop">
        <BackButton onClick={back} />
        <div class="dots" aria-label={`새 글자 ${syms.length}개 중 ${i + 1}번째`}>{syms.map((x, k) => <i key={x.key} class={k < i ? 'd' : k === i ? 'c' : ''} />)}</div>
        <Buddy />
      </div>
      <div class="stage meet" key={i} data-meet={s.text}>
        <div class="qtext">새 글자 친구! <SpeakerButton onClick={speak} /></div>
        <div class="meet-row">
          <div class="meet-pic"><HookArt s={s} /><HookWord s={s} /></div>
          <button key={taps} class={`meet-letter lt ${s.pair ? 'two' : ''} ${taps ? 'hit' : ''}`} aria-label={`${s.text} 누르기`} onClick={tap}>{s.pair ? <><small>{s.pair}</small>{s.text}</> : s.text}</button>
        </div>
        <div class="meet-taps" aria-hidden="true">{Array.from({ length: TAPS }, (_, k) => <i key={k} class={k < taps ? 'd' : ''} />)}</div>
        <button class={`btn go big-btn ${ready ? '' : 'later'}`} disabled={!ready} onClick={next}>{i + 1 < syms.length ? '다음 글자' : '좋아!'} <IconNext /></button>
      </div>
    </>
  );
}

/** 자모·알파벳 단계: 이 판에 나올 글자 가운데 아직 못 만난 글자(또는 자꾸 틀리는 글자)를 먼저 만나고 나서 놀이를 시작한다 */
export function MeetFirst({ syms, p, children }: { syms: Sym[]; p: SymProps; children: ComponentChildren }) {
  const [todo, setTodo] = useState(() => [...new Map((isLetterLevel(p.lv) ? syms.filter(needMeet) : []).map((s) => [s.key, s])).values()].slice(0, ACTIVE));
  return todo.length ? <Meet syms={todo} back={p.back} onDone={() => setTodo([])} /> : <>{children}</>;
}
