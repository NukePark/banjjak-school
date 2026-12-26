// 세 나라의 단계·놀이·모험 지도 점검
import { describe, expect, it } from 'vitest';
import { KOR_LEVELS, ENG_LEVELS, ENG_LEVEL_FROM_V1, symPics } from '../../src/content/sym';
import { normalizeState, state } from '../../src/core/store';
import { choiceCount, choicesFor } from '../../src/games/sym/common';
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
  it('영어 알파벳은 큰 글자부터 서너 개씩, 작은 글자는 그 뒤 단계에서 따로 (26자 빠짐없이)', () => {
    const upper = ENG_LEVELS.filter((l) => l.kind === 'letter' && !l.lower), lower = ENG_LEVELS.filter((l) => l.lower);
    expect(upper.flatMap((l) => l.syms.map((s) => s.text)).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    expect(lower.flatMap((l) => l.syms.map((s) => s.text)).join('')).toBe('abcdefghijklmnopqrstuvwxyz');
    for (const l of upper) { expect(l.syms.length, l.name).toBeGreaterThanOrEqual(3); expect(l.syms.length, l.name).toBeLessThanOrEqual(4); }
    // 큰 글자 단계가 모두 작은 글자 단계보다 앞이고, 낱말 단계가 맨 뒤
    expect(ENG_LEVELS.map((l) => (l.kind === 'word' ? 'w' : l.lower ? 'l' : 'U')).join('')).toMatch(/^U+l+w+$/);
    expect(ENG_LEVELS.map((l) => l.n)).toEqual(ENG_LEVELS.map((_, i) => i + 1));
    // 큰 글자 단계에는 작은 글자가 섞이지 않는다 (짝 글자 없음, 보기도 큰 글자만)
    for (const l of upper) { expect(l.syms.every((s) => !s.pair)).toBe(true); expect(l.pool.every((s) => /^[A-Z]$/.test(s.text))).toBe(true); }
    // 작은 글자 단계: 짝은 큰 글자, 보기는 작은 글자만 (a와 A가 같이 보기로 나오면 둘 다 정답처럼 보인다)
    for (const l of lower) { expect(l.syms.every((s) => s.pair === s.text.toUpperCase())).toBe(true); expect(l.pool.every((s) => /^[a-z]$/.test(s.text))).toBe(true); }
  });
  it('자모·알파벳은 처음 보는 글자일수록 보기가 적다: 둘 → 셋 → 넷, 자꾸 틀리면 다시 둘', () => {
    const lv = ENG_LEVELS[1], B = ENG_LEVELS[0].syms[1], F = lv.syms[1];
    const rec = (key: string, h: string) => normalizeState({ letters: { [key]: { h, from: '2026-01-01', met: '2026-01-01', got: '' } } });
    state.value = rec(F.key, '');
    expect(choiceCount(lv, F, 4)).toBe(2);
    expect(choicesFor(lv, F, 4)).toHaveLength(2);
    expect(choicesFor(lv, F, 4).some((s) => s.key === F.key)).toBe(true);
    state.value = rec(F.key, 'xo');
    expect(choiceCount(lv, F, 4)).toBe(3);
    state.value = rec(F.key, 'ooxx');
    expect(choiceCount(lv, F, 4)).toBe(2);
    state.value = rec(F.key, 'xooo');
    expect(choiceCount(lv, F, 4)).toBe(4);
    expect(choiceCount(lv, F, 3)).toBe(3);
    expect(B.text).toBe('B');
    // 한글 자모도 같은 방식, 받침 없는 글자·낱말은 그대로
    expect(choiceCount(KOR_LEVELS[0], KOR_LEVELS[0].syms[0], 4)).toBe(2);
    state.value = rec('vow:ㅏ', 'ooo');
    expect(choiceCount(KOR_LEVELS[0], KOR_LEVELS[0].syms.find((s) => s.text === 'ㅏ')!, 4)).toBe(4);
    const syl = KOR_LEVELS.find((l) => l.kind === 'syllable')!;
    expect(choiceCount(syl, syl.syms[0], 4)).toBe(4);
    expect(choiceCount(ENG_LEVELS.at(-1)!, ENG_LEVELS.at(-1)!.syms[0], 3)).toBe(3);
    state.value = normalizeState(null);
  });
  it('옛 영어 단계 번호(알파벳 4 + 낱말 3)의 기록을 새 번호로 옮긴다', () => {
    const words = ENG_LEVELS.findIndex((l) => l.kind === 'word') + 1;
    expect(ENG_LEVEL_FROM_V1).toEqual({ 1: 1, 2: 2, 3: 4, 4: 5, 5: words, 6: words + 1, 7: words + 2 });
    // 옛 단계의 첫 글자가 새 단계에 있다 (G는 2단계, M은 4단계, S는 5단계)
    for (const [old, first] of [[2, 'G'], [3, 'M'], [4, 'S']] as const) expect(ENG_LEVELS[ENG_LEVEL_FROM_V1[old] - 1].syms.some((s) => s.text === first), first).toBe(true);
    const old = { engLv: 3, done: { 'eng-3-listen': 2, 'eng-5-shadow': 1, 'kor-3-listen': 4, 'num-2-count': 1 }, maps: { 'eng-3': { nodes: ['learn'], at: 1, made: 1 }, 'eng-6': { nodes: [], at: 0, made: 2 }, 'kor-3': { nodes: [], at: 0, made: 0 } } };
    const s = normalizeState(old);
    expect(s.engLv).toBe(4);
    expect(s.engV).toBe(2);
    expect(s.done).toEqual({ 'eng-4-listen': 2, [`eng-${words}-shadow`]: 1, 'kor-3-listen': 4, 'num-2-count': 1 });
    expect(Object.keys(s.maps).sort()).toEqual(['eng-4', `eng-${words + 1}`, 'kor-3'].sort());
    // 한 번 옮긴 기록은 다시 옮기지 않는다 (내보내기·가져오기를 거쳐도)
    expect(normalizeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(normalizeState({ engV: 2, engLv: 3 }).engLv).toBe(3);
    expect(normalizeState({}).engLv).toBe(1);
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
      expect(n, `${def.title} ${lv.n}단계: ${n}가지`).toBeGreaterThanOrEqual(def.id === 'eng' && (lv as { kind?: string }).kind === 'word' ? 7 : 8);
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
