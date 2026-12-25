import { describe, expect, it } from 'vitest';
import { normalizeState } from '../../src/core/store';
import { CHARACTERS } from '../../src/characters';
import { BODIES } from '../../src/characters/draw';
import { ACCESSORIES, COLORS, FOODS } from '../../src/characters/items';
import { ALL_ROOM_ITEMS, FLOORS, INGREDIENTS, PAY_STEP, RECIPES, RIDES, SEEDS, STICKER_PAGES, WALLS, heartLevel, ingredientById, recipesOpen, roomItem, trophyId } from '../../src/village/data';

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

describe('친구 마을이 생기기 전 기록', () => {
  it('별·친구·옷은 그대로, 마을 칸은 빈 채로 시작한다', () => {
    const old = { v: 2, setupDone: true, stars: 77, own: ['mermaid', 'cat', 'head-crown'], cur: 'cat', eq: { cat: { slots: { head: 'head-crown' }, col: {} } }, hearts: { cat: 40 } };
    const s = normalizeState(old);
    expect(s).toMatchObject({ stars: 77, cur: 'cat', hearts: { cat: 40 }, bag: {}, homes: {}, pantry: {}, cooked: {}, stickers: [], park: {}, heartLv: {}, giftDay: '' });
    expect(s.own).toEqual(expect.arrayContaining(old.own));
    expect(s.eq.cat.slots.head).toBe('head-crown');
    expect(s.plots).toEqual([null, null, null, null, null, null]);
  });
  it('마을 기록이 내보내기·가져오기를 거쳐도 남는다', () => {
    const s = normalizeState({
      stars: 1, own: ['mermaid', 'wall-heart'], bag: { teddy: 1 }, homes: { mermaid: { room: { wall: 'heart', items: [{ k: 1, id: 'd-bed', x: 20, y: 60, s: 1 }] } } },
      plots: [{ seed: 'apple', grow: 1 }, null, null, null, null, null, null, null, null], pantry: { apple: 4 }, cooked: { juice: 2 }, stickers: ['sea-crab', 'sea-crab'], park: { slide: 15 }, heartLv: { mermaid: 2 }, giftDay: '2026-12-24',
    });
    expect(normalizeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(s.own).toContain('wall-heart');
    expect(s.plots).toHaveLength(9);
    expect(s.stickers).toEqual(['sea-crab']);
  });
});

describe('친구 마을 데이터', () => {
  const uniq = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);
  it('id가 겹치지 않고, 요리 재료·스티커가 다 맞는다', () => {
    [ALL_ROOM_ITEMS, WALLS, FLOORS, SEEDS, INGREDIENTS, RECIPES, RIDES, STICKER_PAGES, STICKER_PAGES.flatMap((p) => p.list)].forEach((l) => uniq(l.map((x) => x.id)));
    for (const i of ALL_ROOM_ITEMS) expect(!!i.pic || !!i.draw, i.id).toBe(true);
    for (const r of RECIPES) for (const [id, n] of r.need) { expect(ingredientById(id), `${r.id}/${id}`).toBeTruthy(); expect(n).toBeLessThanOrEqual(5); }
    for (const p of STICKER_PAGES) { expect(p.list, p.id).toHaveLength(12); expect(roomItem(trophyId(p.id)), p.id).toBeTruthy(); }
    // 처음 열린 4가지에서 시작해 모든 요리를 열 수 있다
    expect(recipesOpen(Object.fromEntries(RECIPES.slice(0, -4).map((r) => [r.id, 1])))).toBe(RECIPES.length);
  });
  it('별을 다섯 개씩 넣으면 놀이 기구 값이 딱 맞는다', () => {
    for (const r of RIDES) expect(r.cost % PAY_STEP, r.id).toBe(0);
  });
  it('놀이 기구: 짓는 값은 별 30개까지, 탈 때마다 내는 입장료는 별 1~2개', () => {
    for (const r of RIDES) {
      expect(r.cost, r.id).toBeGreaterThanOrEqual(10);
      expect(r.cost, r.id).toBeLessThanOrEqual(30);
      expect([1, 2], r.id).toContain(r.fee);
    }
    expect([...RIDES].sort((a, b) => a.cost - b.cost || a.fee - b.fee).map((r) => r.id)).toEqual(RIDES.map((r) => r.id)); // 싼 것부터
  });
  it('마음 단계', () => {
    expect([0, 4, 5, 15, 274, 275, 999].map(heartLevel)).toEqual([0, 0, 1, 2, 9, 10, 10]);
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
