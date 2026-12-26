// 말하기·쓰기: 그림 보고 말하기, 따라 쓰기(점선), 순서대로 쓰기(획순)
import { say } from '../../core/audio';
import { soundsLike } from '../../core/korean';
import { micTolerance } from '../../core/listen';
import { LINES } from '../../content/lines';
import type { PicItem, Sym, SymLevel } from '../../content/sym';
import { isLetterLevel } from '../../core/letters';
import { SpeakQ, WriteQ } from '../../play/kit';
import { StrokeQ } from '../../play/writing/StrokeQ';
import { hasStrokes } from '../../play/writing/strokes';
import { Pic } from '../../ui/bits';
import { lowerNow, picsFor, SymRound, symsFor, type SymProps } from './common';
import { hookSay } from './meet';

export function SymSpeak(p: SymProps) {
  const { lv } = p;
  const ko = lv.lang === 'ko';
  // 자모·알파벳 단계: 글자를 보고 이름 말하기와 그림 보고 말하기를 번갈아 (글자 이름은 짧아서 마이크가 잘 못 알아듣는다 → 말하고 ⭕ 누르면 정답을 들려준다)
  const pics = picsFor(lv, p.count);
  const letters = isLetterLevel(lv) ? symsFor(lv, p.count) : [];
  const qs: { q: PicItem; letter?: Sym }[] = pics.map((q, i) => ({ q, letter: i % 2 === 0 ? letters[i] : undefined }));
  return (
    <SymRound p={p} qs={qs} symOf={(x) => x.letter ?? (isLetterLevel(lv) ? x.q.sym : undefined)} itemKey={(x) => (x.letter ? undefined : `${ko ? 'koword' : 'enword'}:${x.q.word}`)}
      render={({ q, letter }, done) => letter ? (
        <SpeakQ noMic lang={ko ? 'ko-KR' : 'en-US'} ok={() => true} show={<div class="bigl">{letter.text}</div>} hear={() => say(...hookSay(letter))} after={letter.say} done={done} />
      ) : (
        <SpeakQ show={<><Pic photo id={q.pic} size="lg" alt="" /><div class="word">{q.word}</div>{!ko && lv.kind === 'word' && <div class="sub">{q.sym.ko}</div>}</>}
          lang={ko ? 'ko-KR' : 'en-US'} ok={(a) => soundsLike(a, [q.word, q.word.replace(/s$/, '')], micTolerance())}
          hear={() => say(...q.wordSay)} done={done} />
      )} />
  );
}

/** 쓸 글자들: 영어는 가끔 소문자, 낱말은 글자마다 한 칸 */
const charsOf = (lv: SymLevel, text: string, pair?: string) => (lv.kind === 'word' ? [...text] : [pair && lowerNow(lv) ? pair : text]);
/** 따라 쓸 수 있는 것: 한글 낱말은 세 글자까지 */
export const traceable = (lv: SymLevel) => lv.kind !== 'word' || lv.lang === 'ko';

export function SymTrace(p: SymProps) {
  const { lv } = p;
  const qs = symsFor(lv, p.count, (s) => [...s.text].length <= 3).map((s) => ({ s, chars: charsOf(lv, s.text, s.pair) }));
  return (
    <SymRound p={p} qs={qs} symOf={(q) => (isLetterLevel(lv) ? q.s : undefined)} itemKey={(q) => `trace:${q.chars.join('')}`}
      render={(q, done) => (
        <WriteQ prompt={<><span class="lt">{q.chars.join('')}</span> 따라 쓰기</>} chars={q.chars} guide={0.32} mode="trace" done={done}
          speak={() => (lv.lang === 'en' ? say(LINES.traceEn, ...q.s.say) : say(...q.s.say, LINES.traceIt))} />
      )} />
  );
}

/** 획순 데이터가 있는 단계인가 */
export const strokeable = (lv: SymLevel) => lv.kind !== 'word' && lv.syms.every((s) => hasStrokes([s.text]) && (!s.pair || hasStrokes([s.pair])));

export function SymStroke(p: SymProps) {
  const { lv } = p;
  const qs = symsFor(lv, p.count).map((s) => ({ s, chars: charsOf(lv, s.text, s.pair) }));
  return (
    <SymRound p={p} qs={qs} symOf={(q) => (isLetterLevel(lv) ? q.s : undefined)} itemKey={(q) => `write:${q.chars.join('')}`}
      render={(q, done) => (
        <StrokeQ prompt={<><span class="lt">{q.chars.join('')}</span> 순서대로 쓰기</>} chars={q.chars} done={done}
          speak={() => say(...q.s.say, LINES.strokeIt)} after={() => say(...q.s.say)} />
      )} />
  );
}
