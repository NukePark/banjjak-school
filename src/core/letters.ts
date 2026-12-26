// 글자 외우기: 자음·모음·알파벳을 "정말 아는지" 글자마다 따로 센다.
// (부모 제보: 문제가 나와도 그냥 찍는다 → 찍어서 한두 번 맞힌 것은 아는 것으로 치지 않는다)
//
//  · 이름을 듣고 글자를 고르는 놀이(또는 글자를 보고 이름을 고르는 놀이)에서 첫 번에 맞힌 것만 센다.
//    똑같은 모양 찾기·짝 맞추기처럼 이름을 몰라도 풀 수 있는 놀이는 세지 않는다.
//  · 세 번 이어서 첫 번에 맞히면 "거의 다" → 새 글자에게 자리를 내준다.
//  · 다른 날에도 첫 번에 맞히면 "외웠다" → 글자 카드를 받는다(다시 틀려도 카드는 그대로, 복습에만 더 자주 나온다).
//  · 한 번에 배우는 새 글자는 셋까지. 카드를 못 받은 글자가 다섯을 넘게 쌓이지 않는다.
import { signal } from '@preact/signals';
import { shuffle } from './random';
import { addStars, mutate, state, today, type LetterRec } from './store';
import { KOR_LEVELS, ENG_LEVELS, CONS_SYMS, LETTER_SYMS, LOWER_SYMS, VOWEL_SYMS, type Sym, type SymLevel } from '../content/sym';

/** 한꺼번에 배우는 새 글자 수 */
export const ACTIVE = 3;
/** 배우기 시작했지만 아직 카드를 못 받은 글자의 한도 */
const OPEN = 5;
/** 이만큼 이어서 첫 번에 맞히면 "거의 다" */
export const NEAR = 3;
/** 글자 카드 한 장에 받는 별, 한 쪽(모음·자음·큰 글자·작은 글자)을 다 모으면 받는 별 */
export const CARD_STARS = 3, PAGE_STARS = 20;

export const isLetterLevel = (lv: SymLevel) => lv.kind === 'vowel' || lv.kind === 'cons' || lv.kind === 'letter';
const isLetterKey = (key: string) => /^(vow|cons|en|enl):/.test(key);

const NONE: LetterRec = { h: '', from: '', met: '', got: '' };
export const letterRec = (key: string): LetterRec => state.value.letters[key] ?? NONE;
/** 맨 끝에 이어서 맞힌 수 */
export const streakOf = (key: string) => /o*$/.exec(letterRec(key).h)![0].length;

/** new 아직 안 배움 · learning 배우는 중 · near 거의 다(다른 날 한 번 더 맞히면 카드) · got 외웠다 */
export type Stage = 'new' | 'learning' | 'near' | 'got';
export function stageOf(key: string): Stage {
  const r = letterRec(key);
  if (r.got) return 'got';
  if (!r.met && !r.h) return 'new';
  return streakOf(key) >= NEAR ? 'near' : 'learning';
}
/** 한 번이라도 배운 글자인가 */
const known = (s: Sym) => stageOf(s.key) !== 'new';

/** 이 단계에서 지금 배우는 글자 (셋까지). 헷갈리는 글자(ㅏ와 ㅓ, b와 d)가 한꺼번에 나오지 않게 정한 순서(intro)대로 */
export function activeLetters(lv: SymLevel): Sym[] {
  const open = (lv.intro ?? lv.syms).filter((s) => !letterRec(s.key).got).slice(0, OPEN);
  return open.filter((s) => stageOf(s.key) !== 'near').slice(0, ACTIVE);
}

/** 이 단계를 떼었는가: 글자 넷 중 셋(75%) 넘게 카드를 받았을 때 (남은 글자는 다음 단계에서도 복습으로 나온다) */
export const levelLearned = (lv: SymLevel) => gotCount(lv.syms) >= Math.ceil(lv.syms.length * 0.75);
export const gotCount = (syms: Sym[]) => syms.filter((s) => letterRec(s.key).got).length;

/** 다시 볼 글자의 순서: 다른 날 확인할 것 → 외웠는데 요즘 틀린 것 → 오래 안 본 것 */
function reviewOrder(list: Sym[]): Sym[] {
  const rank = (s: Sym) => {
    const r = letterRec(s.key);
    if (stageOf(s.key) === 'near') return r.from !== today() ? 0 : 3;
    return r.h.endsWith('x') ? 1 : 2;
  };
  const last = (s: Sym) => state.value.stats[s.key]?.last ?? 0;
  return shuffle(list).sort((a, b) => rank(a) - rank(b) || last(a) - last(b));
}

/**
 * 글자 문제 k개: 지금 배우는 글자(셋까지)를 주로, 아는 글자를 한두 개 섞는다.
 * 같은 글자가 바로 이어서 나오지 않게 늘어놓고, 되도록 아는 글자로 시작한다.
 */
export function pickLetters(lv: SymLevel, k: number, ok: (s: Sym) => boolean = () => true): Sym[] {
  const act = shuffle(activeLetters(lv).filter(ok)).sort((a, b) => streakOf(a.key) - streakOf(b.key));
  const review = reviewOrder(lv.pool.filter((s) => ok(s) && known(s) && !act.includes(s)));
  const base = act.length || review.length ? [] : shuffle(lv.syms.filter(ok)); // 고를 글자가 없으면(그림이 없는 글자 등) 이 단계에서 아무거나
  const out = review.slice(0, act.length ? (k >= 5 ? 2 : 1) : k);
  const first = out[0];
  // 배우는 글자를 돌아가며 두 번까지, 그래도 모자라면 복습 → 다시 처음부터
  const fill = [...act, ...act, ...review.slice(out.length), ...base];
  for (let i = 0; out.length < k && fill.length; i++) out.push(fill[i % fill.length]);
  return spread(out, first);
}
/** 같은 글자가 이어지지 않게 섞기 */
function spread(list: Sym[], first?: Sym): Sym[] {
  let best = list, bad = Infinity;
  for (let t = 0; t < 30 && bad > 0; t++) {
    const rest = shuffle(first ? list.filter((_, i) => i !== list.indexOf(first)) : list);
    const c = first ? [first, ...rest] : rest;
    const n = c.filter((s, i) => i > 0 && s.key === c[i - 1].key).length;
    if (n < bad) { best = c; bad = n; }
  }
  return best;
}

/** 정답과 섞어 낼 보기: 배운 글자끼리 먼저 (안 배운 글자가 섞이면 "모르는 건 빼고" 고르게 된다) */
export function letterOthers(lv: SymLevel, answer: Sym, k: number): Sym[] {
  const not = (s: Sym) => s.text !== answer.text;
  const act = activeLetters(lv);
  const seen = shuffle(lv.pool.filter((s) => not(s) && (known(s) || act.includes(s))));
  const more = [...shuffle(lv.syms.filter(not)), ...shuffle(lv.pool.filter(not))].filter((s) => !seen.includes(s));
  return [...new Set([...seen, ...more])].slice(0, k);
}

/** 보기 수: 처음 보거나 요즘 자꾸 틀리면 둘, 세 번 이어서 맞히면 다 */
export function letterChoiceCount(key: string, n: number): number {
  const h = letterRec(key).h;
  if (!h || h.endsWith('xx')) return Math.min(n, 2);
  return streakOf(key) >= NEAR ? n : Math.min(n, 3);
}

/* ---------- 만나기 ---------- */

/** 문제를 내기 전에 먼저 만나야 하는 글자인가: 처음 보는 글자, 또는 자꾸 틀리는 글자(하루 한 번 다시) */
export function needMeet(s: Sym): boolean {
  if (!isLetterKey(s.key)) return false;
  const r = letterRec(s.key);
  return !r.met || (r.h.endsWith('xx') && r.met !== today());
}
export function markMet(keys: string[]) {
  mutate((s) => { for (const k of keys) s.letters[k] = { ...(s.letters[k] ?? NONE), met: today() }; });
}

/* ---------- 기록 ---------- */

/** 이번 판에서 새로 받은 글자 카드 (끝 화면에서 보여 준다) */
export const newCards = signal<string[]>([]);

/** 첫 번에 맞혔는지(ok) 적는다. 이번에 외운 글자가 되면 카드와 별을 준다 */
export function recordLetter(key: string, ok: boolean) {
  if (!isLetterKey(key)) return;
  const day = today();
  const old = letterRec(key), run = streakOf(key);
  const r: LetterRec = { ...old, h: (old.h + (ok ? 'o' : 'x')).slice(-8), from: ok ? (run ? old.from : day) : '' };
  const card = ok && !old.got && run + 1 > NEAR && r.from !== day;
  if (card) r.got = day;
  mutate((s) => { s.letters[key] = r; });
  if (!card) return;
  newCards.value = [...newCards.value, key];
  const page = LETTER_PAGES.find((p) => p.syms.some((s) => s.key === key));
  addStars(CARD_STARS + (page && gotCount(page.syms) === page.syms.length ? PAGE_STARS : 0));
}

/* ---------- 글자 도감 ---------- */

export interface LetterPage { id: 'vow' | 'cons' | 'en' | 'enl'; world: 'kor' | 'eng'; name: string; syms: Sym[] }
export const LETTER_PAGES: LetterPage[] = [
  { id: 'vow', world: 'kor', name: '모음', syms: VOWEL_SYMS },
  { id: 'cons', world: 'kor', name: '자음', syms: CONS_SYMS },
  { id: 'en', world: 'eng', name: '큰 글자', syms: LETTER_SYMS },
  { id: 'enl', world: 'eng', name: '작은 글자', syms: LOWER_SYMS },
];
export const symByKey = (key: string) => LETTER_PAGES.flatMap((p) => p.syms).find((s) => s.key === key);

/* ---------- 오늘의 모험이 이끄는 순서: 한글 모음 → 자음 → 큰 글자 → 작은 글자 ---------- */

const LEARN: { world: 'kor' | 'eng'; levels: SymLevel[] }[] = [
  { world: 'kor', levels: KOR_LEVELS.filter(isLetterLevel) },
  { world: 'eng', levels: ENG_LEVELS.filter(isLetterLevel) },
];
/** 지금 집중해서 외울 나라와 단계 (다 외웠으면 null) */
export function focusLevel(): { world: 'kor' | 'eng'; n: number } | null {
  for (const { world, levels } of LEARN) {
    const lv = levels.find((l) => !levelLearned(l));
    if (lv) return { world, n: lv.n };
  }
  return null;
}
/**
 * 오늘의 모험이 권할 나라. 날마다 첫 놀이는 지금 외우는 나라, 그다음은 숫자 나라와 번갈아.
 * 한글 자모를 다 외우면 영어 → 한글 → 숫자로 돌고, 다 외우면 예전처럼 세 나라를 차례로.
 */
export function nextWorld(): 'num' | 'kor' | 'eng' {
  const f = focusLevel();
  const order = !f ? (['num', 'kor', 'eng'] as const) : f.world === 'kor' ? (['kor', 'num'] as const) : (['eng', 'kor', 'num'] as const);
  if (f && !state.value.days[today()]?.plays) return order[0];
  return order[(order.indexOf(state.value.lastWorld as never) + 1) % order.length];
}
/** 그 나라에서 오늘의 모험이 열 단계 번호 */
export function guideLevel(world: 'kor' | 'eng', cur: number): number {
  const levels = world === 'kor' ? KOR_LEVELS : ENG_LEVELS;
  const next = levels.find((l) => isLetterLevel(l) && !levelLearned(l));
  if (next) return next.n;
  const now = levels.find((l) => l.n === cur);
  return now && !isLetterLevel(now) ? cur : levels.find((l) => !isLetterLevel(l))!.n;
}
