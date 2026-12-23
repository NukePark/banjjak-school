// 음악실: 음·악기·노래 자료와 기록 옮기기
import { describe, expect, it } from 'vitest';
import pictures from '../../src/content/pictures.json';
import { normalizeState } from '../../src/core/store';
import { DRUM_PADS, INSTRUMENTS, NOTES, SHARPS, SONGS, freqOf, hasInst, hasSong, parseSong, songCount } from '../../src/village/music-data';

describe('음악실 자료', () => {
  it('건반은 도레미파솔라시도 여덟 개, 색이 모두 다르다', () => {
    expect(NOTES.map((n) => n.name).join('')).toBe('도레미파솔라시도');
    expect(NOTES.map((n) => n.semi)).toEqual([0, 2, 4, 5, 7, 9, 11, 12]);
    expect(new Set(NOTES.map((n) => n.c)).size).toBe(8);
    // 검은 건반은 흰 건반과 겹치지 않는다
    for (const s of SHARPS) expect(NOTES.some((n) => n.semi === s.semi)).toBe(false);
  });
  it('주파수: 가운데 도 261.6Hz, 라 440Hz, 높은 도는 두 배', () => {
    expect(freqOf(0)).toBeCloseTo(261.63, 1);
    expect(freqOf(9)).toBeCloseTo(440, 0);
    expect(freqOf(12)).toBeCloseTo(freqOf(0) * 2, 5);
  });
  it('악보 읽기', () => {
    expect(parseSong('C D2 E. c/ G4')).toEqual([{ n: 0, d: 1 }, { n: 1, d: 2 }, { n: 2, d: 1.5 }, { n: 7, d: 0.5 }, { n: 4, d: 4 }]);
    expect(() => parseSong('C H')).toThrow();
    expect(() => parseSong('C#')).toThrow();
  });
  it('노래의 모든 음이 건반 안에 있고, 길이·빠르기가 알맞다', () => {
    for (const s of SONGS) {
      expect(s.notes.length, s.id).toBeGreaterThanOrEqual(12);
      expect(s.notes.length, s.id).toBeLessThanOrEqual(64);
      for (const n of s.notes) {
        expect(NOTES[n.n], `${s.id}: ${n.n}`).toBeTruthy();
        expect([0.5, 1, 1.5, 2, 3, 4], s.id).toContain(n.d);
      }
      // 마디가 맞는다 (4박자)
      expect(s.notes.reduce((t, n) => t + n.d, 0) % 4, s.id).toBe(0);
      expect(s.bpm).toBeGreaterThanOrEqual(80);
      expect(s.bpm).toBeLessThanOrEqual(150);
      expect(pictures, s.pic).toHaveProperty(s.pic);
    }
  });
  it('id가 겹치지 않고, 처음 것은 공짜, 나머지는 별로 산다', () => {
    for (const l of [INSTRUMENTS, SONGS, DRUM_PADS]) expect(new Set(l.map((x) => x.id)).size).toBe(l.length);
    expect(INSTRUMENTS[0].cost).toBe(0);
    expect(SONGS[0].cost).toBe(0);
    for (const i of INSTRUMENTS.slice(1)) { expect(i.cost).toBeGreaterThanOrEqual(10); expect(i.cost).toBeLessThanOrEqual(25); }
    for (const s of SONGS.slice(1)) { expect(s.cost).toBeGreaterThanOrEqual(6); expect(s.cost).toBeLessThanOrEqual(10); }
    // 쓰면 안 되는 노래가 섞이지 않았다
    for (const s of SONGS) expect(s.name).not.toMatch(/학교 종|곰 세 마리|상어/);
  });
  it('가진 악기·노래', () => {
    const none = { inst: [], songs: [] };
    expect(hasInst(none, 'xylo')).toBe(true);
    expect(hasInst(none, 'piano')).toBe(false);
    expect(hasInst({ inst: ['piano'] }, 'piano')).toBe(true);
    expect(hasInst({ inst: ['없는것'] }, '없는것')).toBe(false);
    expect(hasSong(none, 'twinkle')).toBe(true);
    expect(hasSong(none, 'plane')).toBe(false);
    expect(songCount(none)).toBe(1);
    expect(songCount({ songs: ['plane', 'joy', '없는것'] })).toBe(3);
  });
});

describe('음악실 기록', () => {
  it('음악실이 생기기 전 기록도 그대로 읽힌다', () => {
    const s = normalizeState({ v: 2, setupDone: true, stars: 42, own: ['mermaid'] });
    expect(s.stars).toBe(42);
    expect(s.music).toEqual({ inst: [], songs: [], done: {} });
  });
  it('내보내기·가져오기를 거쳐도 남고, 겹친 것·이상한 값은 걸러진다', () => {
    const s = normalizeState({ stars: 1, music: { inst: ['piano', 'piano', 3], songs: ['plane'], done: { plane: 2 } } });
    expect(s.music).toEqual({ inst: ['piano'], songs: ['plane'], done: { plane: 2 } });
    expect(normalizeState(JSON.parse(JSON.stringify(s))).music).toEqual(s.music);
    expect(normalizeState({ music: 'x' }).music).toEqual({ inst: [], songs: [], done: {} });
  });
});
