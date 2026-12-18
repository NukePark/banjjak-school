import { describe, expect, it } from 'vitest';
import { sino, native, josa, callName, heardNumber, soundsLike, ro } from '../../src/core/korean';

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
