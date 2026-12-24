// 그림과 글자 잇기: 첫소리 찾기(그림 → 글자), 그림 찾기(글자 → 그림), 큰 글자·작은 글자, 그림자 맞히기
import { useState } from 'preact/hooks';
import { say, type Part } from '../../core/audio';
import { pick, sample, shuffle } from '../../core/random';
import { LINES } from '../../content/lines';
import { LETTER_SYMS, type PicItem, type Sym, type SymLevel } from '../../content/sym';
import { ChoiceQ, Prompt, Round, useChoice, type Done } from '../../play/kit';
import { Pic } from '../../ui/bits';
import { choicesFor, Face, picsFor, roundProps, symsFor, type SymProps } from './common';

/* ---------- 첫소리 찾기: 그림을 보고 글자 고르기 ---------- */

/** 영어 낱말 단계에서는 낱말의 첫 알파벳이 답이다 */
const firstLetter = (word: string) => LETTER_SYMS.find((l) => l.text === word[0].toUpperCase()) ?? LETTER_SYMS[0];

export function SymFirst(p: SymProps) {
  const { lv } = p;
  const enWord = lv.lang === 'en' && lv.kind === 'word';
  const koWord = lv.lang === 'ko' && lv.kind === 'word';
  const answerOf = (q: PicItem) => (enWord ? firstLetter(q.word) : q.sym);
  return (
    <Round {...roundProps(p)} qs={picsFor(lv, p.count)} itemKey={(q) => (lv.kind === 'cons' ? `first:${q.sym.text}` : answerOf(q).key)}
      render={(q, done) => {
        const ans = answerOf(q);
        const opts = enWord ? shuffle([ans, ...sample(LETTER_SYMS.filter((l) => l !== ans), 2)]) : choicesFor(lv, ans, 3);
        const ask: Part[] = koWord ? [LINES.findWord] : [...q.wordSay, lv.kind === 'cons' ? LINES.firstSoundQ : lv.kind === 'vowel' ? LINES.firstVowelQ : LINES.firstLetterQ];
        const tell: Part[] = koWord ? [LINES.answerIs, ...ans.say] : lv.lang === 'ko' && lv.kind !== 'syllable' ? [...q.wordSay, LINES.firstSoundIs, ...ans.say] : [...q.wordSay, LINES.answerIs, ...ans.say];
        return (
          <ChoiceQ
            prompt={koWord ? '무슨 낱말일까?' : lv.kind === 'cons' ? '무슨 자음으로 시작할까?' : lv.kind === 'vowel' ? '무슨 모음으로 시작할까?' : '무슨 글자로 시작할까?'}
            visual={<><Pic photo id={q.pic} size="lg" alt="" />{!koWord && <div class="word"><span class="hl">{q.word.slice(0, ans.text.length)}</span>{q.word.slice(ans.text.length)}</div>}</>}
            speak={() => say(...ask)} reveal={() => say(...tell)} after={koWord ? ans.say : [...q.wordSay, ...ans.say]}
            choices={opts.map((x) => ({ v: x.text, label: <span class={`lt face-${Math.min([...x.text].length, 4)}`}>{x.text}</span>, cls: 'lt' }))}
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
    <Round {...roundProps(p)} qs={symsFor(lv, p.count, (s) => mine(s).length > 0)} itemKey={(s) => s.key}
      render={(s, done) => {
        const right = pick(mine(s));
        const wrong = sample(lv.pics.filter((x) => x.sym.text !== s.text && x.pic !== right.pic), 2);
        const opts = shuffle([right, ...wrong]);
        return (
          <ChoiceQ
            prompt={word ? '무슨 그림일까?' : '이 글자로 시작하는 그림은?'}
            visual={<div class={`bigl ${word ? 'wordl' : ''}`}>{s.text}</div>}
            speak={() => say(...s.say, word ? LINES.findPicture : LINES.picStarts)}
            reveal={() => say(LINES.answerIs, ...right.wordSay)} after={right.wordSay}
            choices={opts.map((x) => ({ v: x.pic, label: <Pic photo id={x.pic} size="md" alt="" />, cls: 'pc' }))}
            answer={right.pic} done={done} />
        );
      }} />
  );
}

/* ---------- 큰 글자 · 작은 글자 (영어) ---------- */

export function SymPairs(p: SymProps) {
  const { lv } = p;
  return (
    <Round {...roundProps(p)} qs={symsFor(lv, p.count)} itemKey={(s) => s.key}
      render={(s, done) => {
        // 큰 글자를 보고 작은 글자 찾기, 가끔은 거꾸로. 화면의 글과 읽어 주는 말은 늘 같은 쪽으로(부모 제보: 글은 "큰 글자", 말은 "작은 글자")
        const toLower = Math.random() < 0.7;
        const show = (x: Sym) => (toLower ? x.pair! : x.text);
        const ask = toLower ? { text: '짝꿍 작은 글자는?', line: LINES.pairFind } : { text: '짝꿍 큰 글자는?', line: LINES.pairFindBig };
        return (
          <ChoiceQ prompt={ask.text}
            visual={<div class="bigl">{toLower ? s.text : s.pair}</div>}
            speak={() => say(...s.say, ask.line)} reveal={() => say(...s.say, LINES.hereItIs)} after={s.say}
            choices={choicesFor(lv, s, 3).map((x) => ({ v: x.text, label: <span class="lt">{show(x)}</span>, cls: 'lt' }))}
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
  const { marks, pickAt } = useChoice({
    values: opts.map((o) => o.pic), answer: q.pic, done, speak, after: q.wordSay,
    reveal: () => { setFound(true); say(LINES.answerIs, ...q.wordSay); }, onRight: () => setFound(true),
  });
  return (
    <>
      <Prompt speak={speak}>누구의 그림자일까?</Prompt>
      <div class={`shadow-pic ${found ? 'found' : ''}`}><Pic id={q.pic} size="xl" alt="" /></div>
      {found && <div class="word">{q.word}</div>}
      <div class="choices">
        {opts.map((o, k) => (
          <button key={k} class={`ch pc ${marks[k] ?? ''}`} data-answer={o.pic === q.pic ? '1' : undefined} onClick={() => pickAt(k)}><Pic id={o.pic} size="md" alt="" /></button>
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
  return <Round {...roundProps(p)} qs={qs} itemKey={(q) => q.sym.key} render={(q, done) => <ShadowQ q={q} lv={p.lv} done={done} />} />;
}
