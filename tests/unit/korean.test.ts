import { describe, expect, it } from 'vitest';
import { sino, native, counter, josa, callName, heardNumber, soundsLike, ro } from '../../src/core/korean';
import { fruitPrompt, ingredientPrompt, starsCollected } from '../../src/content/lines';
import { CALL_NAMES, knownEnglishName, knownName } from '../../src/content/names';

describe('숫자 읽기', () => {
  it('한자어', () => {
    expect(sino(0)).toBe('영');
    expect(sino(10)).toBe('십');
    expect(sino(36)).toBe('삼십육');
    expect(sino(100)).toBe('백');
    expect(sino(111)).toBe('백십일');
    expect(sino(305)).toBe('삼백오');
    expect(sino(999)).toBe('구백구십구');
  });
  it('고유어', () => {
    expect(native(1)).toBe('하나');
    expect(native(20)).toBe('스물');
    expect(native(36)).toBe('서른여섯');
    expect(native(100)).toBe('');
  });
});

describe('세는 말', () => {
  it('단위 앞에서는 한·두·세·네·스무', () => {
    expect([1, 2, 3, 4, 5, 10, 11, 14, 20, 21, 24, 30].map(counter)).toEqual(['한', '두', '세', '네', '다섯', '열', '열한', '열네', '스무', '스물한', '스물네', '서른']);
  });
  it('어떤 안내에도 "넷 개", "셋 컵" 같은 말이 없다', () => {
    const bad = /(하나|둘|셋|넷|스물) ?(개|컵|장|송이|숟가락|그릇|번|판)/;
    for (let n = 1; n <= 20; n++) {
      for (const t of [fruitPrompt(n), starsCollected(n), ingredientPrompt('딸기', '개', n), ingredientPrompt('우유', '컵', n)]) expect(t).not.toMatch(bad);
    }
    expect(fruitPrompt(4)).toContain('네 개');
  });
});

describe('이름 부르기', () => {
  it('성을 붙여 넣어도 이름만 찾고, 없는 이름은 부르지 않는다', () => {
    expect(knownName('하늘')).toBe('하늘');
    expect(knownName('김하늘')).toBe('하늘');
    expect(knownName('뷁뷁')).toBe(null);
    expect(CALL_NAMES.length).toBeGreaterThan(500);
  });
  it('영어 이름은 성을 떼고 부르고, 야·아를 붙이지 않는다', () => {
    expect(knownEnglishName('Emma')).toBe('Emma');
    expect(knownEnglishName('emma Kim ')).toBe('Emma');
    expect(knownEnglishName('하늘')).toBe(null);
    expect(knownEnglishName('')).toBe(null);
    expect(callName('Emma')).toBe('Emma');
  });
});

describe('조사', () => {
  it('받침', () => {
    expect(josa('사과', '을', '를')).toBe('사과를');
    expect(josa('수박', '을', '를')).toBe('수박을');
    expect(callName('하늘')).toBe('하늘아');
    expect(callName('지우')).toBe('지우야');
    expect(ro('기역')).toBe('기역으로');
    expect(ro('리을')).toBe('리을로');
  });
});

describe('말하기 판정', () => {
  it('숫자', () => {
    expect(heardNumber(['36'], 36, 0.45)).toBe(true);
    expect(heardNumber(['삼십육'], 36, 0.45)).toBe(true);
    expect(heardNumber(['서른여섯'], 36, 0.45)).toBe(true);
    expect(heardNumber(['삼십칠'], 36, 0.45)).toBe(false);
  });
  it('낱말은 너그럽게', () => {
    expect(soundsLike(['사가'], ['사과'], 0.45)).toBe(true);
    expect(soundsLike(['토끼'], ['사과'], 0.45)).toBe(false);
    expect(soundsLike(['I like apple'], ['apple'], 0.45)).toBe(true);
  });
});
