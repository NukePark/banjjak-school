// 세 나라의 단계·놀이·모험 지도 점검
import { describe, expect, it } from 'vitest';
import { KOR_LEVELS, ENG_LEVELS, symPics } from '../../src/content/sym';
import { gamesFor, makeMap } from '../../src/games/map';
import { ENG_WORLD, KOR_WORLD, NUM_WORLD } from '../../src/games/worlds';
import type { LevelBase, WorldDef } from '../../src/games/types';
import pictures from '../../src/content/pictures.json';
import { hasStrokes } from '../../src/play/writing/strokes';

const WORLDS = [NUM_WORLD, KOR_WORLD, ENG_WORLD] as unknown as WorldDef<LevelBase>[];

describe('단계', () => {
  it('한글은 한 번에 조금씩: 자모 단계는 글자 4~5개, 앞 단계 글자가 보기에 다시 나온다', () => {
    for (const lv of KOR_LEVELS.filter((l) => l.kind === 'vowel' || l.kind === 'cons')) {
      expect(lv.syms.length, lv.name).toBeGreaterThanOrEqual(4);
      expect(lv.syms.length, lv.name).toBeLessThanOrEqual(5);
    }
    expect(KOR_LEVELS[1].pool).toHaveLength(10); // 모음 2단계의 보기는 모음 10개 전부
    expect(KOR_LEVELS[4].pool).toHaveLength(14); // 자음 3단계의 보기는 자음 14개 전부
    expect(KOR_LEVELS[4].pool.some((s) => s.key.startsWith('vow:'))).toBe(false); // 자음 문제에 모음이 섞이지 않는다
  });
  it('영어 알파벳 26자가 네 단계에 빠짐없이 들어 있다', () => {
    const letters = ENG_LEVELS.filter((l) => l.kind === 'letter').flatMap((l) => l.syms.map((s) => s.text));
    expect(letters.join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  });
  it('기록 이름이 겹치지 않고, 쓰는 그림이 모두 목록에 있다', () => {
    for (const lv of [...KOR_LEVELS, ...ENG_LEVELS]) {
      const keys = lv.syms.map((s) => s.key);
      expect(new Set(keys).size, lv.name).toBe(keys.length);
    }
    for (const id of symPics()) expect(pictures, id).toHaveProperty(id);
  });
  it('자모·알파벳·받침 없는 글자는 획순 데이터가 있다', () => {
    for (const lv of [...KOR_LEVELS, ...ENG_LEVELS].filter((l) => l.kind !== 'word')) {
      for (const s of lv.syms) expect(hasStrokes([s.text, ...(s.pair ? [s.pair] : [])]), s.text).toBe(true);
    }
  });
});

describe('놀이와 모험 지도', () => {
  it('단계마다 놀이가 8가지 이상이다 (영어 낱말 단계는 7가지 이상)', () => {
    for (const def of WORLDS) for (const lv of def.levels) {
      const n = gamesFor(def, lv).filter((g) => !g.freeOnly).length;
      expect(n, `${def.title} ${lv.n}단계: ${n}가지`).toBeGreaterThanOrEqual(def.id === 'eng' && lv.n >= 5 ? 7 : 8);
    }
  });
  it('지도는 서로 다른 놀이 다섯 칸 + 보물 상자. 첫 지도는 배우기로 시작하고, 다음 지도는 놀이가 바뀐다', () => {
    for (const def of WORLDS) for (const lv of def.levels) {
      for (let t = 0; t < 20; t++) {
        const first = makeMap(def, lv, 0);
        expect(first.nodes, `${def.title} ${lv.n}`).toHaveLength(6);
        expect(new Set(first.nodes).size).toBe(6);
        expect(first.nodes[0]).toBe(def.learn);
        expect(first.nodes[5]).toBe(def.treasure);
        const next = makeMap(def, lv, 1, first);
        expect(next.nodes).toHaveLength(6);
        expect(new Set(next.nodes).size).toBe(6);
        expect(next.nodes).not.toContain(def.learn);
        expect(next.nodes[5]).toBe(def.treasure);
        // 말하기·쓰기는 첫 칸에 오지 않는다
        const g0 = def.games.find((g) => g.id === next.nodes[0])!;
        expect(g0.kind, `${def.title} ${lv.n}: ${next.nodes.join(',')}`).not.toBe('produce');
        for (const id of next.nodes) expect(gamesFor(def, lv).some((g) => g.id === id && !g.freeOnly), id).toBe(true);
      }
    }
  });
});
