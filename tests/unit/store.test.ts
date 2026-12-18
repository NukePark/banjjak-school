import { describe, expect, it } from 'vitest';
import { normalizeState } from '../../src/core/store';
import { CHARACTERS } from '../../src/characters';
import { BODIES } from '../../src/characters/draw';
import { ACCESSORIES, COLORS, FOODS } from '../../src/characters/items';

describe('옛 기록 옮기기', () => {
  it('v1에서 산 아이템과 입은 것이 새 아이템으로 옮겨진다', () => {
    const s = normalizeState({
      stars: 3, own: ['mermaid', 'unicorn', 'm-t1', 'm-crown', 'u-m1'],
      eq: { mermaid: { acc: ['m-crown'], col: { '--tail': 'm-t1' } }, unicorn: { acc: [], col: { '--mane': 'u-m1' } } },
    });
    expect(s.own).toEqual(expect.arrayContaining(['mermaid', 'unicorn', 'col-tail-mint', 'head-crown', 'col-mane-rainbow']));
    expect(s.eq.mermaid).toEqual({ slots: { head: 'head-crown' }, col: { tail: 'mint' } });
    expect(s.eq.unicorn.col).toEqual({ mane: 'rainbow' });
    expect(s.hearts).toEqual({});
  });
});

describe('캐릭터·아이템 데이터', () => {
  it('친구 12명 이상, 모두 그림이 있고 값이 오른다', () => {
    expect(CHARACTERS.length).toBeGreaterThanOrEqual(12);
    for (const c of CHARACTERS) expect(BODIES[c.id], c.id).toBeTypeOf('function');
    const costs = CHARACTERS.map((c) => c.cost);
    expect([...costs].sort((a, b) => a - b)).toEqual(costs);
  });
  it('아이템이 수백 개이고 id가 겹치지 않는다', () => {
    const parts = new Set(CHARACTERS.flatMap((c) => Object.keys(c.parts)));
    const total = ACCESSORIES.length + parts.size * COLORS.length + FOODS.length;
    expect(total).toBeGreaterThanOrEqual(300);
    const ids = ACCESSORIES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of ACCESSORIES) expect(!!a.pic || !!a.draw, a.id).toBe(true);
  });
});
