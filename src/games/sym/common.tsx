// 한글·영어 놀이 공통: 맞춤 출제, 헷갈리는 보기, 글자·그림 보여 주기, 묻는 말
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { Part } from '../../core/audio';
import { weightedSample } from '../../core/adaptive';
import { isLetterLevel, letterChoiceCount, letterOthers, pickLetters } from '../../core/letters';
import { sample, shuffle } from '../../core/random';
import { LINES } from '../../content/lines';
import type { PicItem, Sym, SymLevel } from '../../content/sym';
import { Round, type RoundProps } from '../../play/kit';
import { Pic } from '../../ui/bits';
import { HookArt, hookOf } from '../../ui/hook';
import type { GameDef, GameProps } from '../types';
import { MeetFirst } from './meet';

export type SymProps = GameProps<SymLevel>;
export type SymGame = GameDef<SymLevel>;

/** Round에 그대로 넘기는 것들. 한글·영어는 외우기 방식(틀리면 바로 알려 주고 잠시 뒤 다시 묻기)으로 */
export const roundProps = (p: SymProps) => ({ playKey: p.playKey, back: p.back, again: p.again, onFinish: p.onFinish, toMap: p.toMap, teach: true });

/** 한글·영어 놀이 한 판: 아직 못 만난 글자가 있으면 먼저 만나고 시작한다. symOf = 그 문제에서 묻는 글자 */
export function SymRound<Q>({ p, qs: qsIn, symOf, ...rest }: { p: SymProps; qs: Q[]; symOf: (q: Q) => Sym | undefined } & Pick<RoundProps<Q>, 'render' | 'itemKey' | 'proof'>) {
  const [qs] = useState(qsIn);
  return <MeetFirst p={p} syms={qs.flatMap((q) => symOf(q) ?? [])}><Round {...roundProps(p)} {...rest} qs={qs} /></MeetFirst>;
}

/** 이 단계의 글자 k개. 자모·알파벳은 지금 배우는 글자 위주(core/letters.ts), 글자·낱말은 자주 틀리는 것·처음 보는 것을 더 자주 */
export const symsFor = (lv: SymLevel, k: number, filter: (s: Sym) => boolean = () => true): Sym[] => {
  if (isLetterLevel(lv)) return pickLetters(lv, k, filter);
  const c = lv.syms.filter(filter);
  const got = weightedSample(c, k, (s) => s.key);
  // 글자가 문제 수보다 적으면 한 번 더 돌려서 채운다
  while (got.length < k && c.length) got.push(...weightedSample(c, Math.min(k - got.length, c.length), (s) => s.key));
  return shuffle(got);
};
/** 그림 문제 k개 */
export const picsFor = (lv: SymLevel, k: number): PicItem[] => {
  if (isLetterLevel(lv)) {
    // 배우는 글자를 먼저 고르고, 글자마다 그림 하나씩 (같은 글자가 두 번 나오면 되도록 다른 그림으로)
    const of = (s: Sym) => lv.pics.filter((x) => x.sym.text === s.text);
    const left = new Map<string, PicItem[]>();
    return pickLetters(lv, k, (s) => of(s).length > 0).map((s) => {
      if (!left.get(s.key)?.length) left.set(s.key, shuffle(of(s)));
      return left.get(s.key)!.pop()!;
    });
  }
  const got = weightedSample(lv.pics, k, (p) => p.sym.key);
  while (got.length < k && lv.pics.length) got.push(...sample(lv.pics, Math.min(k - got.length, lv.pics.length)));
  return shuffle(got);
};

/** 정답과 섞어 낼 보기 k개: 이 단계 글자를 먼저, 모자라면 앞 단계 글자. 자모·알파벳은 배운 글자끼리 */
export function others(lv: SymLevel, answer: Sym, k: number): Sym[] {
  if (isLetterLevel(lv)) return letterOthers(lv, answer, k);
  const near = shuffle(lv.syms.filter((s) => s.text !== answer.text));
  const far = shuffle(lv.pool.filter((s) => s.text !== answer.text && !near.includes(s)));
  // 앞 단계 글자도 가끔 섞여 나오게 (다시 만나기)
  const mixed = far.length && near.length >= k ? [...near.slice(0, k - 1), far[0], ...near.slice(k - 1)] : [...near, ...far];
  return mixed.slice(0, k);
}
/** 자모·알파벳은 처음 보는 글자일수록 보기를 적게 낸다: 둘 → 셋 → 원래 수 (다시 자꾸 틀리면 줄어든다) */
export const choiceCount = (lv: SymLevel, answer: Sym, n: number): number => (isLetterLevel(lv) ? letterChoiceCount(answer.key, n) : n);
/** 정답 + 보기 (섞어서) */
export const choicesFor = (lv: SymLevel, answer: Sym, n: number): Sym[] => shuffle([answer, ...others(lv, answer, choiceCount(lv, answer, n) - 1)]);
/** 영어 낱말을 알파벳 단계에 맞춰 보여 주기: 큰 글자 단계에서는 첫 글자를 크게(Apple), 작은 글자 단계에서는 그대로(apple) */
export const wordFor = (lv: SymLevel, word: string) => (lv.lang === 'en' && lv.kind === 'letter' && !lv.lower ? word[0].toUpperCase() + word.slice(1) : word);

/** 영어 낱말 단계는 글자 대신 그림으로 고른다 (만 4세는 영어 낱말을 읽지 않는다) */
export const picFaces = (lv: SymLevel) => lv.lang === 'en' && lv.kind === 'word';
/**
 * (예전: 영어 알파벳 문제를 가끔 작은 글자로 냈다.) 이제 큰 글자 단계에는 작은 글자를 섞지 않는다.
 * 작은 글자는 뒤의 "작은 글자" 단계에서 따로 배우고, 그 단계의 글자는 text가 이미 작은 글자다.
 */
export const lowerNow = (_lv: SymLevel) => false;

/** 보기 하나의 모습 */
export function Face({ s, lv, lower = false, size = 'md' }: { s: Sym; lv: SymLevel; lower?: boolean; size?: 'sm' | 'md' | 'lg' }): ComponentChildren {
  if (picFaces(lv) && s.pic) return <Pic photo id={s.pic} size={size} alt="" />;
  const t = lower && s.pair ? s.pair : s.text;
  return <span class={`lt face-${Math.min([...t].length, 4)}`}>{t}</span>;
}
/** 정답을 알려 줄 때의 모습: 글자에 기억 그림을 입힌다 (그림이 없는 글자·낱말은 그대로) */
export const toldFace = (s: Sym): ComponentChildren => (hookOf(s) ? <HookArt s={s} /> : undefined);
export const faceCls = (lv: SymLevel) => (picFaces(lv) ? 'pc' : 'lt');

/** "기역, 찾아 봐!" 같은 묻는 말 */
export const askFind = (lv: SymLevel, s: Sym): Part[] =>
  lv.lang === 'en' ? (lv.kind === 'letter' ? [LINES.whereIs, ...s.say] : [...s.say]) : lv.kind === 'vowel' ? [...s.say, LINES.vowelFind] : [...s.say, LINES.findIt];
/** 정답을 알려 주는 말 */
export const tellAnswer = (s: Sym): Part[] => [...s.say, LINES.hereItIs];
/** 잘못 골랐을 때 알려 주는 말: "이건 니은. 기역 여기 있어!" ('이건'은 kit이 붙인다) */
export const tellBoth = (picked: Sym, s: Sym): Part[] => [...picked.say, ...tellAnswer(s)];

/** 그림이 넉넉한 단계인가 (그림 고르기 놀이의 조건) */
export const hasPics = (lv: SymLevel, n = 4) => new Set(lv.pics.map((p) => p.pic)).size >= n;
/** 글자 종류 이름: 놀이 제목에 쓴다 */
export const isLetters = (lv: SymLevel) => lv.kind !== 'word';
