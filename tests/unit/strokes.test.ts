// 획순 데이터 기본 점검: 빠진 글자가 없는지, 길(path)이 약속한 모양인지, 받침 없는 글자가 합쳐지는지
import { describe, expect, it } from 'vitest';
import { DIGIT_STROKES, JAMO_STROKES, LOWER_STROKES, UPPER_STROKES, hasStrokes, strokesOf, transformPath } from '../../src/play/writing/strokes';

const DIGITS = '0123456789'.split('');
const CONS = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split('');
const VOWS = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.split('');
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LOWER = UPPER.map((c) => c.toLowerCase());
const syl = (c: number, v: number) => String.fromCharCode(0xac00 + c * 588 + v * 28);
/** 받침 없는 글자 전부: 기본 자음 14 × 기본 모음 10 */
const CHO_IDX = [0, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 16, 17, 18], JUNG_IDX = [0, 2, 4, 6, 8, 12, 13, 17, 18, 20];
const SYLLABLES = CHO_IDX.flatMap((c) => JUNG_IDX.map((v) => syl(c, v)));

/** path를 명령과 숫자들로 나눈다. 약속에 어긋나면 오류 */
function parse(d: string): { cmd: string; nums: number[] }[] {
  expect(d, d).toMatch(/^M[\d\s.,-]+([LHVCQ][\d\s.,-]+)+$/);
  return [...d.matchAll(/([MLHVCQ])([^MLHVCQ]*)/g)].map((m) => ({ cmd: m[1], nums: m[2].trim().split(/[\s,]+/).map(Number) }));
}
const ARITY: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4 };

function checkGlyph(ch: string) {
  const strokes = strokesOf(ch);
  expect(strokes, `${ch}: 획 데이터가 없음`).toBeDefined();
  expect(strokes!.length, `${ch}: 획이 하나도 없음`).toBeGreaterThanOrEqual(1);
  for (const d of strokes!) {
    for (const { cmd, nums } of parse(d)) {
      expect(nums.length % ARITY[cmd], `${ch}: ${cmd}의 숫자 개수 (${d})`).toBe(0);
      for (const v of nums) {
        expect(Number.isFinite(v), `${ch}: 숫자가 아님 (${d})`).toBe(true);
        expect(v, `${ch}: 칸(0~100) 밖 (${d})`).toBeGreaterThanOrEqual(0);
        expect(v, `${ch}: 칸(0~100) 밖 (${d})`).toBeLessThanOrEqual(100);
      }
    }
  }
}

describe('획순 데이터', () => {
  it('숫자 10 · 자음 14 · 모음 10 · 대문자 26 · 소문자 26이 모두 있다', () => {
    expect(Object.keys(DIGIT_STROKES).sort()).toEqual(DIGITS);
    expect(Object.keys(JAMO_STROKES).sort()).toEqual([...CONS, ...VOWS].sort());
    expect(Object.keys(UPPER_STROKES).sort()).toEqual(UPPER);
    expect(Object.keys(LOWER_STROKES).sort()).toEqual(LOWER);
  });

  it('모든 글자: 획이 1개 이상, M L H V C Q 명령만, 좌표는 0~100', () => {
    for (const ch of [...DIGITS, ...CONS, ...VOWS, ...UPPER, ...LOWER]) checkGlyph(ch);
  });

  it('획 수가 학교에서 배우는 것과 같다', () => {
    const count = (s: string) => s.split('').map((c) => strokesOf(c)!.length);
    expect(count('0123456789')).toEqual([1, 1, 1, 1, 2, 2, 1, 1, 1, 1]);
    expect(count('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ')).toEqual([1, 1, 2, 3, 3, 4, 2, 1, 2, 3, 2, 3, 4, 3]);
    expect(count('ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ')).toEqual([2, 3, 2, 3, 2, 3, 2, 3, 1, 1]);
  });

  it('쓰는 방향: 세로획은 위에서 아래로, 가로획은 왼쪽에서 오른쪽으로', () => {
    expect(JAMO_STROKES['ㅣ'][0]).toBe('M50 14 V86');
    expect(JAMO_STROKES['ㅡ'][0]).toBe('M16 50 H84');
    // ㅏ: 세로 먼저, 그다음 오른쪽으로 / ㅓ: 가로 먼저, 그다음 세로 / ㅗ: 세로 먼저 / ㅜ: 가로 먼저
    expect(JAMO_STROKES['ㅏ'].map((d) => (d.includes('V') ? 'V' : 'H'))).toEqual(['V', 'H']);
    expect(JAMO_STROKES['ㅓ'].map((d) => (d.includes('V') ? 'V' : 'H'))).toEqual(['H', 'V']);
    expect(JAMO_STROKES['ㅗ'].map((d) => (d.includes('V') ? 'V' : 'H'))).toEqual(['V', 'H']);
    expect(JAMO_STROKES['ㅜ'].map((d) => (d.includes('V') ? 'V' : 'H'))).toEqual(['H', 'V']);
    // ㅇ과 0: 위에서 시작해 왼쪽으로(시계 반대 방향)
    for (const d of [JAMO_STROKES['ㅇ'][0], DIGIT_STROKES['0'][0]]) {
      const [m, c] = parse(d);
      expect(c.cmd).toBe('C');
      expect(c.nums[0]).toBeLessThan(m.nums[0]);
    }
  });

  it('받침 없는 글자는 자음 + 모음으로 합쳐진다 (140자 모두)', () => {
    for (const ch of SYLLABLES) checkGlyph(ch);
    expect(strokesOf('가')!.length).toBe(1 + 2);
    expect(strokesOf('노')!.length).toBe(1 + 2);
    expect(strokesOf('뵤')!.length).toBe(4 + 3);
    expect(strokesOf('흐')!.length).toBe(3 + 1);
    // 자음 먼저, 모음 나중
    expect(strokesOf('나')!.slice(1)).toEqual(['M70 12 V88', 'M70 48 H88']);
    // 옆으로 붙는 모음 앞의 ㄱ은 삐쳐 쓰고(곡선), 아래로 붙는 모음 위의 ㄱ은 곧게 내린다
    expect(strokesOf('가')![0]).toContain('Q');
    expect(strokesOf('고')![0]).not.toContain('Q');
  });

  it('자음이 모음과 겹치지 않는다 (옆 모음은 왼쪽에, 아래 모음은 위에)', () => {
    const box = (ds: string[]) => {
      let x1 = 0, y1 = 0;
      for (const d of ds) {
        let x = 0, y = 0;
        for (const { cmd, nums } of parse(d)) {
          for (let i = 0; i < nums.length; i += ARITY[cmd]) {
            if (cmd === 'H') x = nums[i];
            else if (cmd === 'V') y = nums[i];
            else { x = nums[i + ARITY[cmd] - 2]; y = nums[i + ARITY[cmd] - 1]; }
            x1 = Math.max(x1, x);
            y1 = Math.max(y1, y);
          }
        }
      }
      return { x1, y1 };
    };
    for (const c of CHO_IDX) {
      const n = strokesOf(syl(c, 0))!.length - 2; // ㅏ는 2획
      for (const v of [0, 2, 4, 6, 20]) {
        const all = strokesOf(syl(c, v))!;
        const vn = ({ 0: 2, 2: 3, 4: 2, 6: 3, 20: 1 } as Record<number, number>)[v]; // ㅏ ㅑ ㅓ ㅕ ㅣ의 획 수
        expect(all.length).toBe(n + vn);
        const stemX = Math.min(...all.slice(n).map((d) => parse(d)[0].nums[0]));
        expect(box(all.slice(0, n)).x1, syl(c, v)).toBeLessThanOrEqual(stemX - 8);
      }
      for (const v of [8, 12, 13, 17, 18]) {
        const all = strokesOf(syl(c, v))!;
        const topY = Math.min(...all.slice(n).map((d) => parse(d)[0].nums[1]));
        expect(box(all.slice(0, n)).y1, syl(c, v)).toBeLessThanOrEqual(topY - 6);
      }
    }
  });

  it('받침 있는 글자·모르는 글자는 없다고 한다 → 점선 따라 쓰기로', () => {
    expect(strokesOf('강')).toBeUndefined();
    expect(strokesOf('별')).toBeUndefined();
    expect(strokesOf('과')).toBeUndefined(); // 겹모음은 아직 없음
    expect(strokesOf('까')).toBeUndefined(); // 쌍자음도 아직 없음
    expect(strokesOf('?')).toBeUndefined();
    expect(strokesOf('')).toBeUndefined();
  });

  it('hasStrokes: 모든 글자에 획이 있어야 참', () => {
    expect(hasStrokes(['3', '6'])).toBe(true);
    expect(hasStrokes('나비'.split(''))).toBe(true);
    expect(hasStrokes('Aa'.split(''))).toBe(true);
    expect(hasStrokes('사과'.split(''))).toBe(false);
    expect(hasStrokes(['가', '방'])).toBe(false);
  });

  it('transformPath: 좌표를 줄이고 옮긴다', () => {
    expect(transformPath('M10 20 H50 V60', 0.5, 0.5, 10, 0)).toBe('M15 10H35V30');
    expect(transformPath('M0 0 L10 10 Q20 0 30 10 C40 0 50 20 60 10', 1, 2, 1, 1)).toBe('M1 1L11 21Q21 1 31 21C41 1 51 41 61 21');
  });
});
