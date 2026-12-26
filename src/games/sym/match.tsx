// 그림과 글자 잇기: 첫소리 찾기(그림 → 글자), 그림 찾기(글자 → 그림), 큰 글자·작은 글자, 그림자 맞히기
import { useState } from 'preact/hooks';
import { say, type Part } from '../../core/audio';
import { pick, sample, shuffle } from '../../core/random';
import { LINES } from '../../content/lines';
import { LETTER_SYMS, type PicItem, type Sym, type SymLevel } from '../../content/sym';
import { ChoiceQ, Prompt, useChoice, type Done } from '../../play/kit';
import { Pic } from '../../ui/bits';
import { choicesFor, picsFor, SymRound, symsFor, tellBoth, toldFace, wordFor, type SymProps } from './common';

/* ---------- 첫소리 찾기: 그림을 보고 글자 고르기 ---------- */

/** 영어 낱말 단계에서는 낱말의 첫 알파벳이 답이다 */
const firstLetter = (word: string) => LETTER_SYMS.find((l) => l.text === word[0].toUpperCase()) ?? LETTER_SYMS[0];

export function SymFirst(p: SymProps) {
  const { lv } = p;
  const enWord = lv.lang === 'en' && lv.kind === 'word';
  const koWord = lv.lang === 'ko' && lv.kind === 'word';
  const answerOf = (q: PicItem) => (enWord ? firstLetter(q.word) : q.sym);
  return (
    <SymRound p={p} qs={picsFor(lv, p.count)} symOf={answerOf} itemKey={(q) => (lv.kind === 'cons' ? `first:${q.sym.text}` : answerOf(q).key)}
      render={(q, done) => {
        const ans = answerOf(q);
        const opts = enWord ? shuffle([ans, ...sample(LETTER_SYMS.filter((l) => l !== ans), 2)]) : choicesFor(lv, ans, 3);
        const ask: Part[] = koWord ? [LINES.findWord] : [...q.wordSay, lv.kind === 'cons' ? LINES.firstSoundQ : lv.kind === 'vowel' ? LINES.firstVowelQ : LINES.firstLetterQ];
        const tell: Part[] = koWord ? [LINES.answerIs, ...ans.say] : lv.lang === 'ko' && lv.kind !== 'syllable' ? [...q.wordSay, LINES.firstSoundIs, ...ans.say] : [...q.wordSay, LINES.answerIs, ...ans.say];
        return (
          <ChoiceQ
            prompt={koWord ? '무슨 낱말일까?' : lv.kind === 'cons' ? '무슨 자음으로 시작할까?' : lv.kind === 'vowel' ? '무슨 모음으로 시작할까?' : '무슨 글자로 시작할까?'}
            visual={<><Pic photo id={q.pic} size="lg" alt="" />{!koWord && <div class="word"><span class="hl">{wordFor(lv, q.word).slice(0, ans.text.length)}</span>{q.word.slice(ans.text.length)}</div>}</>}
            speak={() => say(...ask)} teachSay={(k) => [...opts[k].say, ...tell]} after={koWord ? ans.say : [...q.wordSay, ...ans.say]}
            choices={opts.map((x) => ({ v: x.text, label: <span class={`lt face-${Math.min([...x.text].length, 4)}`}>{x.text}</span>, told: toldFace(x), cls: 'lt' }))}
            answer={ans.text} done={done} />
        );
      }} />
  );
}

/* ---------- 그림 찾기: 글자를 보고 그림 고르기 ---------- */

export function SymPic(p: SymProps) {
  const { lv } = p;
  const word = lv.kind === 'word';
  const mine = (s: Sym) => lv.pics.filter((x) => x.sym.text === s.text);
  return (
    <SymRound p={p} qs={symsFor(lv, p.count, (s) => mine(s).length > 0)} symOf={(s) => s} itemKey={(s) => s.key}
      render={(s, done) => {
        const right = pick(mine(s));
        const wrong = sample(lv.pics.filter((x) => x.sym.text !== s.text && x.pic !== right.pic), 2);
        const opts = shuffle([right, ...wrong]);
        return (
          <ChoiceQ
            prompt={word ? '무슨 그림일까?' : '이 글자로 시작하는 그림은?'}
            visual={<div class={`bigl ${word ? 'wordl' : ''}`}>{s.text}</div>}
            speak={() => say(...s.say, word ? LINES.findPicture : LINES.picStarts)}
            teachSay={(k) => [...opts[k].wordSay, ...s.say, ...right.wordSay, LINES.hereItIs]} after={right.wordSay}
            choices={opts.map((x) => ({
              v: x.pic, cls: 'pc',
              // 알파벳 단계에서는 그림 아래에 낱말을 적고 첫 글자를 칠해 준다 (영어 낱말을 몰라도 글자 모양으로 찾을 수 있게)
              label: lv.kind === 'letter' ? <><Pic photo id={x.pic} size="md" alt="" /><small class="pc-word lt"><span class="hl">{wordFor(lv, x.word)[0]}</span>{x.word.slice(1)}</small></> : <Pic photo id={x.pic} size="md" alt="" />,
            }))}
            answer={right.pic} done={done} />
        );
      }} />
  );
}

/* ---------- 똑같은 글자 (영어 큰 글자): 보이는 글자와 똑같이 생긴 것 고르기 — 가장 쉬운 첫걸음 ---------- */

export function SymSame(p: SymProps) {
  const { lv } = p;
  return (
    <SymRound p={p} qs={symsFor(lv, p.count)} symOf={(s) => s} itemKey={(s) => s.key}
      render={(s, done) => { const opts = choicesFor(lv, s, 3); return (
        <ChoiceQ prompt="똑같은 글자를 찾아 봐!"
          visual={<div class="bigl">{s.text}</div>}
          speak={() => say(...s.say, LINES.sameFind)} teachSay={(k) => tellBoth(opts[k], s)} after={s.say}
          choices={opts.map((x) => ({ v: x.text, label: <span class="lt">{x.text}</span>, told: toldFace(x), cls: 'lt' }))}
          answer={s.text} done={done} />
      ); }} />
  );
}

/* ---------- 큰 글자 · 작은 글자 (영어의 작은 글자 단계) ---------- */

export function SymPairs(p: SymProps) {
  const { lv } = p;
  return (
    <SymRound p={p} qs={symsFor(lv, p.count, (s) => !!s.pair)} symOf={(s) => s} itemKey={(s) => s.key}
      render={(s, done) => {
        // 이 단계의 글자는 작은 글자(text), 짝(pair)은 이미 아는 큰 글자.
        // 큰 글자를 보고 작은 글자 찾기, 가끔은 거꾸로. 화면의 글과 읽어 주는 말은 늘 같은 쪽으로(부모 제보: 글은 "큰 글자", 말은 "작은 글자")
        const toLower = Math.random() < 0.7;
        const opts = choicesFor(lv, s, 3);
        const show = (x: Sym) => (toLower ? x.text : x.pair ?? x.text);
        const ask = toLower ? { text: '짝꿍 작은 글자는?', line: LINES.pairFind } : { text: '짝꿍 큰 글자는?', line: LINES.pairFindBig };
        return (
          <ChoiceQ prompt={ask.text}
            visual={<div class="bigl">{toLower ? s.pair : s.text}</div>}
            speak={() => say(...s.say, ask.line)} teachSay={(k) => tellBoth(opts[k], s)} after={s.say}
            choices={opts.map((x) => ({ v: x.text, label: <span class="lt">{show(x)}</span>, told: toLower ? toldFace(x) : undefined, cls: 'lt' }))}
            answer={s.text} done={done} />
        );
      }} />
  );
}

/* ---------- 그림자 맞히기 ---------- */

function ShadowQ({ q, lv, done }: { q: PicItem; lv: SymLevel; done: Done }) {
  const [opts] = useState(() => shuffle([q, ...sample(lv.pics.filter((x) => x.pic !== q.pic), 2)]));
  const [found, setFound] = useState(false);
  const speak = () => say(LINES.whoseShadow);
  const { marks, pickAt, cls, told, target } = useChoice({
    values: opts.map((o) => o.pic), answer: q.pic, done, speak, after: q.wordSay,
    teachSay: (k) => [...opts[k].wordSay, LINES.answerIs, ...q.wordSay], onRight: () => setFound(true),
  });
  const open = found || opts.some((_, k) => told(k) || marks[k] === 'right');
  return (
    <>
      <Prompt speak={speak}>누구의 그림자일까?</Prompt>
      <div class={`shadow-pic ${open ? 'found' : ''}`}><Pic id={q.pic} size="xl" alt="" /></div>
      {open && <div class="word">{q.word}</div>}
      <div class={`choices ${cls}`}>
        {opts.map((o, k) => (
          <button key={k} class={`ch pc ${marks[k] ?? ''}`} data-answer={target(k)} onClick={() => pickAt(k)}><Pic id={o.pic} size="md" alt="" /></button>
        ))}
      </div>
    </>
  );
}

export function SymShadow(p: SymProps) {
  const [qs] = useState(() => {
    // 같은 그림이 두 번 나오지 않게
    const seen = new Set<string>();
    return picsFor(p.lv, p.count * 2).filter((x) => !seen.has(x.pic) && seen.add(x.pic)).slice(0, p.count);
  });
  return <SymRound p={p} qs={qs} symOf={(q) => q.sym} itemKey={(q) => q.sym.key} render={(q, done) => <ShadowQ q={q} lv={p.lv} done={done} />} />;
}
