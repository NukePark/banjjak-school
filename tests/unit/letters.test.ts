// 글자 외우기(core/letters.ts): 찍어서 맞힌 것은 외운 것으로 치지 않는다, 한 번에 셋까지만, 다른 날에도 맞혀야 카드
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONS_SYMS, ENG_LEVELS, KOR_LEVELS, LETTER_SYMS, LOWER_SYMS, VOWEL_SYMS, type Sym } from '../../src/content/sym';
import { HOOKS, hookSvg } from '../../src/content/hooks';
import { normalizeState, state, today, type LetterRec } from '../../src/core/store';
import {
  ACTIVE, activeLetters, CARD_STARS, focusLevel, gotCount, guideLevel, isLetterLevel, letterOthers, letterRec, levelLearned, LETTER_PAGES,
  markMet, needMeet, newCards, nextWorld, PAGE_STARS, pickLetters, recordLetter, stageOf, streakOf,
} from '../../src/core/letters';

const day = (d: string) => vi.setSystemTime(new Date(`${d}T10:00:00`));
const L1 = KOR_LEVELS[0];
const got: LetterRec = { h: 'oooo', from: '2026-01-01', met: '2026-01-01', got: '2026-01-02' };
const give = (syms: Sym[], r: LetterRec = got) => { state.value = normalizeState({ ...state.value, letters: { ...state.value.letters, ...Object.fromEntries(syms.map((s) => [s.key, { ...r }])) } }); };

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); day('2026-03-01'); state.value = normalizeState(null); newCards.value = []; });
afterEach(() => { vi.useRealTimers(); });

describe('외웠는지 세기', () => {
  it('하루에 몇 번을 맞혀도 카드는 아직, 다른 날 첫 번에 맞히면 카드와 별을 받는다', () => {
    const k = 'vow:ㅏ';
    expect(stageOf(k)).toBe('new');
    markMet([k]);
    expect(stageOf(k)).toBe('learning');
    for (let i = 0; i < 6; i++) recordLetter(k, true);
    expect(stageOf(k)).toBe('near');
    expect(newCards.value).toEqual([]);
    const before = state.value.stars;
    day('2026-03-02');
    recordLetter(k, true);
    expect(stageOf(k)).toBe('got');
    expect(letterRec(k).got).toBe(today());
    expect(newCards.value).toEqual([k]);
    expect(state.value.stars).toBe(before + CARD_STARS);
    // 또 맞혀도 카드는 한 번만, 다시 틀려도 카드는 남는다
    recordLetter(k, true);
    recordLetter(k, false);
    expect(newCards.value).toEqual([k]);
    expect(state.value.stars).toBe(before + CARD_STARS);
    expect(stageOf(k)).toBe('got');
  });
  it('중간에 틀리면 처음부터 다시 센다 (찍어서 가끔 맞힌 것은 외운 것이 아니다)', () => {
    const k = 'cons:ㄱ';
    for (const ok of [true, true, false, true, true]) recordLetter(k, ok);
    day('2026-03-02');
    expect(streakOf(k)).toBe(2);
    recordLetter(k, true); // 세 번째: 거의 다
    expect(stageOf(k)).toBe('near');
    recordLetter(k, false);
    expect(stageOf(k)).toBe('learning');
    // 틀린 날 다시 세 번 맞혀도 그날은 카드가 아니다
    for (let i = 0; i < 4; i++) recordLetter(k, true);
    expect(stageOf(k)).toBe('near');
    day('2026-03-05');
    recordLetter(k, true);
    expect(stageOf(k)).toBe('got');
  });
  it('오래 이어서 맞힌 기록(최근 8번만 남긴다)도 날짜를 잃지 않는다', () => {
    const k = 'en:A';
    for (let i = 0; i < 12; i++) recordLetter(k, true);
    expect(letterRec(k).h).toHaveLength(8);
    expect(letterRec(k).from).toBe('2026-03-01');
    day('2026-03-02');
    recordLetter(k, true);
    expect(stageOf(k)).toBe('got');
  });
  it('한 쪽을 다 모으면 별을 더 준다', () => {
    const last = VOWEL_SYMS.at(-1)!;
    give(VOWEL_SYMS.slice(0, -1));
    give([last], { h: 'ooo', from: '2026-02-01', met: '2026-02-01', got: '' });
    const before = state.value.stars;
    recordLetter(last.key, true);
    expect(gotCount(VOWEL_SYMS)).toBe(VOWEL_SYMS.length);
    expect(state.value.stars).toBe(before + CARD_STARS + PAGE_STARS);
  });
  it('숫자·낱말은 세지 않는다', () => {
    recordLetter('num:3', true);
    recordLetter('enword:apple', true);
    expect(state.value.letters).toEqual({});
  });
  it('망가진 기록은 버리고, 내보내기·가져오기를 거쳐도 그대로다', () => {
    const s = normalizeState({ letters: { 'vow:ㅏ': got, 'vow:ㅓ': 'x', 'vow:ㅗ': null } });
    expect(s.letters['vow:ㅏ']).toEqual(got);
    expect(normalizeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(normalizeState({}).letters).toEqual({});
  });
});

describe('무엇을 배우고 물어볼까', () => {
  it('한 번에 배우는 글자는 셋까지. 거의 다 외운 글자가 생기면 새 글자가 들어온다', () => {
    const intro = L1.intro ?? L1.syms;
    expect(activeLetters(L1).map((s) => s.text)).toEqual(intro.slice(0, ACTIVE).map((s) => s.text));
    give([intro[0]], { h: 'ooo', from: '2026-03-01', met: '2026-03-01', got: '' });
    expect(activeLetters(L1).map((s) => s.text)).toEqual(intro.slice(1, 1 + ACTIVE).map((s) => s.text));
    give(L1.syms);
    expect(activeLetters(L1)).toEqual([]);
    expect(levelLearned(L1)).toBe(true);
  });
  it('문제는 지금 배우는 글자에서만 나오고, 같은 글자가 바로 이어지지 않는다', () => {
    for (const lv of [...KOR_LEVELS, ...ENG_LEVELS].filter(isLetterLevel)) for (let t = 0; t < 10; t++) {
      const act = activeLetters(lv).map((s) => s.key);
      expect(act.length).toBeLessThanOrEqual(ACTIVE);
      const qs = pickLetters(lv, 5);
      expect(qs).toHaveLength(5);
      for (const s of qs) expect(act, `${lv.name} ${s.text}`).toContain(s.key);
      qs.forEach((s, i) => i && expect(s.key, qs.map((x) => x.text).join('')).not.toBe(qs[i - 1].key));
    }
  });
  it('외운 글자는 한두 개씩 복습으로 섞이고, 다 외운 단계도 문제가 채워진다', () => {
    const intro = L1.intro ?? L1.syms;
    give([intro[0], intro[1]]);
    for (let t = 0; t < 10; t++) {
      const qs = pickLetters(L1, 5);
      expect(qs.filter((s) => s === intro[0] || s === intro[1])).toHaveLength(2);
      expect(qs).toHaveLength(5);
    }
    give(L1.syms);
    expect(pickLetters(L1, 5)).toHaveLength(5);
  });
  it('보기에는 배운 글자가 먼저 나온다 (안 배운 글자가 섞이면 "모르는 건 빼고" 고르게 된다)', () => {
    const act = activeLetters(L1);
    for (let t = 0; t < 10; t++) for (const s of letterOthers(L1, act[0], 2)) expect(act.slice(1)).toContain(s);
    expect(letterOthers(L1, act[0], 3)).toHaveLength(3);
  });
  it('처음 보는 글자와 자꾸 틀리는 글자는 문제 전에 먼저 만난다 (하루 한 번)', () => {
    const s = VOWEL_SYMS[0];
    expect(needMeet(s)).toBe(true);
    markMet([s.key]);
    expect(needMeet(s)).toBe(false);
    recordLetter(s.key, false);
    recordLetter(s.key, false);
    expect(needMeet(s)).toBe(false);
    day('2026-03-02');
    expect(needMeet(s)).toBe(true);
    markMet([s.key]);
    expect(needMeet(s)).toBe(false);
  });
});

describe('오늘의 모험이 이끄는 순서', () => {
  const play = (world: string) => { state.value = { ...state.value, lastWorld: world, days: { [today()]: { plays: 1, stars: 0, sec: 0 } } } as typeof state.value; };
  it('한글을 외우는 동안: 날마다 첫 놀이는 한글, 그다음은 숫자와 번갈아', () => {
    state.value = { ...state.value, lastWorld: 'kor' };
    expect(nextWorld()).toBe('kor');
    play('kor');
    expect(nextWorld()).toBe('num');
    play('num');
    expect(nextWorld()).toBe('kor');
    play('eng');
    expect(nextWorld()).toBe('kor');
  });
  it('모음 → 자음 → 큰 글자 → 작은 글자 순서로 못 외운 첫 단계를 고른다', () => {
    expect(focusLevel()).toEqual({ world: 'kor', n: 1 });
    expect(guideLevel('kor', 7)).toBe(1);
    give(VOWEL_SYMS);
    expect(focusLevel()).toEqual({ world: 'kor', n: KOR_LEVELS.find((l) => l.kind === 'cons')!.n });
    give(CONS_SYMS);
    expect(focusLevel()).toEqual({ world: 'eng', n: 1 });
    expect(nextWorld()).toBe('eng');
    // 자모를 다 외웠으면 한글 나라는 글자·낱말 단계로, 이미 거기 있으면 그 단계 그대로
    expect(guideLevel('kor', 1)).toBe(KOR_LEVELS.find((l) => l.kind === 'syllable')!.n);
    expect(guideLevel('kor', 9)).toBe(9);
    give(LETTER_SYMS);
    expect(focusLevel()).toEqual({ world: 'eng', n: ENG_LEVELS.find((l) => l.lower)!.n });
    give(LOWER_SYMS);
    expect(focusLevel()).toBeNull();
    state.value = { ...state.value, lastWorld: 'num' };
    expect(nextWorld()).toBe('kor');
  });
});

describe('기억 그림', () => {
  it('자모 24개와 알파벳 대·소문자 52개에 모두 기억 그림과 낱말이 있다', () => {
    const all = LETTER_PAGES.flatMap((p) => p.syms);
    expect(all).toHaveLength(24 + 52);
    for (const s of all) {
      expect(HOOKS[s.text]?.word, s.text).toBeTruthy();
      expect(hookSvg(s.text).length, s.text).toBeGreaterThan(80);
    }
  });
  it('기억 낱말은 그 글자로 시작한다 (모음은 첫 소리의 모음, x는 끝 글자)', () => {
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
    for (const s of CONS_SYMS) expect(CHO[Math.floor((HOOKS[s.text].word.charCodeAt(0) - 0xac00) / 588)], HOOKS[s.text].word).toBe(s.text);
    for (const s of VOWEL_SYMS) {
      const c = HOOKS[s.text].word.charCodeAt(0) - 0xac00;
      expect(CHO[Math.floor(c / 588)] + JUNG[Math.floor((c % 588) / 28)], HOOKS[s.text].word).toBe('ㅇ' + s.text);
    }
    for (const s of [...LETTER_SYMS, ...LOWER_SYMS]) {
      const w = HOOKS[s.text].word.toLowerCase(), c = s.text.toLowerCase();
      expect(c === 'x' ? w.endsWith(c) : w.startsWith(c), w).toBe(true);
    }
  });
});
