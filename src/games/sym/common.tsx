// 한글·영어 놀이 공통: 맞춤 출제, 헷갈리는 보기, 글자·그림 보여 주기, 묻는 말
import type { ComponentChildren } from 'preact';
import type { Part } from '../../core/audio';
import { weightedSample } from '../../core/adaptive';
import { sample, shuffle } from '../../core/random';
import { state } from '../../core/store';
import { LINES } from '../../content/lines';
import type { PicItem, Sym, SymLevel } from '../../content/sym';
import { Pic } from '../../ui/bits';
import type { GameDef, GameProps } from '../types';

export type SymProps = GameProps<SymLevel>;
export type SymGame = GameDef<SymLevel>;

/** Round에 그대로 넘기는 것들 */
export const roundProps = (p: SymProps) => ({ playKey: p.playKey, back: p.back, again: p.again, onFinish: p.onFinish, toMap: p.toMap });

/** 이 단계의 글자 k개 (자주 틀리는 것·처음 보는 것을 더 자주) */
export const symsFor = (lv: SymLevel, k: number, filter: (s: Sym) => boolean = () => true): Sym[] => {
  const c = lv.syms.filter(filter);
  const got = weightedSample(c, k, (s) => s.key);
  // 글자가 문제 수보다 적으면 한 번 더 돌려서 채운다
  while (got.length < k && c.length) got.push(...weightedSample(c, Math.min(k - got.length, c.length), (s) => s.key));
  return shuffle(got);
};
/** 그림 문제 k개 */
export const picsFor = (lv: SymLevel, k: number): PicItem[] => {
  const got = weightedSample(lv.pics, k, (p) => p.sym.key);
  while (got.length < k && lv.pics.length) got.push(...sample(lv.pics, Math.min(k - got.length, lv.pics.length)));
  return shuffle(got);
};

/** 정답과 섞어 낼 보기 k개: 이 단계 글자를 먼저, 모자라면 앞 단계 글자 */
export function others(lv: SymLevel, answer: Sym, k: number): Sym[] {
  const near = shuffle(lv.syms.filter((s) => s.text !== answer.text));
  const far = shuffle(lv.pool.filter((s) => s.text !== answer.text && !near.includes(s)));
  // 앞 단계 글자도 가끔 섞여 나오게 (다시 만나기)
  const mixed = far.length && near.length >= k ? [...near.slice(0, k - 1), far[0], ...near.slice(k - 1)] : [...near, ...far];
  return mixed.slice(0, k);
}
/**
 * 알파벳은 처음 보는 글자일수록 보기를 적게 낸다: 둘 중 하나 → 셋 → 원래 수.
 * (부모 제보 "알파벳을 아직 잘 못한다": 처음부터 넷 중에 고르면 어렵다. 맞힐수록 보기가 늘어난다)
 */
export function choiceCount(lv: SymLevel, answer: Sym, n: number): number {
  if (lv.lang !== 'en' || lv.kind !== 'letter') return n;
  const ok = state.value.stats[answer.key]?.ok ?? 0;
  return Math.min(n, ok < 2 ? 2 : ok < 4 ? 3 : n);
}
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
export const faceCls = (lv: SymLevel) => (picFaces(lv) ? 'pc' : 'lt');

/** "기역, 찾아 봐!" 같은 묻는 말 */
export const askFind = (lv: SymLevel, s: Sym): Part[] =>
  lv.lang === 'en' ? (lv.kind === 'letter' ? [LINES.whereIs, ...s.say] : [...s.say]) : lv.kind === 'vowel' ? [...s.say, LINES.vowelFind] : [...s.say, LINES.findIt];
/** 정답을 알려 주는 말 */
export const tellAnswer = (s: Sym): Part[] => [...s.say, LINES.hereItIs];

/** 그림이 넉넉한 단계인가 (그림 고르기 놀이의 조건) */
export const hasPics = (lv: SymLevel, n = 4) => new Set(lv.pics.map((p) => p.pic)).size >= n;
/** 글자 종류 이름: 놀이 제목에 쓴다 */
export const isLetters = (lv: SymLevel) => lv.kind !== 'word';
