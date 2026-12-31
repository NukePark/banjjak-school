import { describe, expect, it } from 'vitest';
import { normalizeState } from '../../src/core/store';
import { CHARACTERS } from '../../src/characters';
import { BODIES } from '../../src/characters/draw';
import { ACCESSORIES, COLORS, FOODS } from '../../src/characters/items';
import { ALL_ROOM_ITEMS, FLOORS, INGREDIENTS, PAY_STEP, RECIPES, RIDES, SEEDS, STICKER_PAGES, WALLS, heartLevel, ingredientById, recipesOpen, roomItem, trophyId } from '../../src/village/data';
import { DRAWINGS } from '../../src/village/drawings';
import { track } from '../../src/village/ride-kit';
import { FUN_RIDES } from '../../src/village/rides-fun';
import { MORE_RIDES, YELL } from '../../src/village/rides-more';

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
  it('놀이 기구가 30가지이고, 2026-12-27과 12-31에 더한 20가지는 모두 별 20개 (그림과 장면이 다 있다)', () => {
    expect(RIDES).toHaveLength(30);
    const more = [...Object.keys(MORE_RIDES), ...Object.keys(FUN_RIDES)];
    expect(more).toHaveLength(20);
    for (const id of more) expect(RIDES.find((r) => r.id === id)?.cost, id).toBe(20);
    // 예전 기구의 값이 오르면 이미 지은 것이 다시 덜 지은 것이 된다
    const old = { slide: 10, swing: 10, carousel: 15, train: 15, balloon: 20, ship: 20, ferris: 25, rocket: 25, coaster: 30, fireworks: 30 };
    for (const [id, cost] of Object.entries(old)) expect(RIDES.find((r) => r.id === id)!.cost, id).toBeLessThanOrEqual(cost);
    for (const r of RIDES) if (r.pic.startsWith('d-')) expect(DRAWINGS[r.pic.slice(2)], r.id).toBeTruthy();
  });
  it('놀이 기구: "꺄아~!"(1.6초까지)와 말이 겹치지 않고, 11초 안에 끝난다', () => {
    for (const [id, y] of Object.entries(YELL)) {
      expect(MORE_RIDES, id).toHaveProperty(id);
      for (const ms of y.squeal) { expect(ms + 1600 <= y.say || ms >= y.say + 2000, `${id} ${ms}`).toBe(true); expect(ms + 1600, id).toBeLessThanOrEqual(11000); }
    }
  });
  it('새 놀이 기구 장면: 친구가 몇 명이든 자리가 깨지지 않고, 타는 동안 친구가 화면 안에 있다', () => {
    const friends = ['mermaid', 'unicorn', 'fairy', 'princess', 'bunny', 'dragon'];
    for (const [id, build] of Object.entries(FUN_RIDES)) {
      const seats = RIDES.find((r) => r.id === id)!.seats;
      for (let n = 0; n <= seats; n++) {
        const riders = friends.slice(0, n), scene = build(riders);
        expect(new Set(scene.actors.map((a) => a.key)).size, id).toBe(scene.actors.length);
        let clock = 1.5, k = 0;
        // 2초 쉬다가 11초 타고, 다시 2초 쉰다 (Park.tsx의 시계와 같게)
        for (let f = 0; f < 15 * 30; f++) {
          const at = f / 30, run = at >= 2 && at < 13, t = run ? at - 2 : 0;
          k += ((run ? 1 : 0) - k) * (1.6 / 30);
          clock += ((scene.idle ?? 1) + (1.5 - (scene.idle ?? 1)) * k) / 30;
          scene.step?.(1 / 30, k, t);
          for (const a of scene.actors) {
            const p = a.pose(clock, k, t);
            for (const v of [p.x, p.y, p.r ?? 0, p.s ?? 1, p.sx ?? 1, p.sy ?? 1, p.o ?? 1, p.z ?? 5]) if (!Number.isFinite(v)) throw new Error(`${id} ${a.key} ${n}명: 자리가 깨짐`);
            // 앞에 놓인 것이 단추나 장면 틀을 넘지 않게 (장면의 앞 그림이 200)
            if ((p.z ?? 5) >= 200) throw new Error(`${id} ${a.key}: 앞뒤 순서 ${p.z}`);
            if (!riders.includes(a.key)) continue;
            // 친구 그림의 가운데가 화면 안에
            const lift = a.anchor === 'center' ? 0 : a.anchor === 'top' ? a.h / 2 : -a.h / 2, r = ((p.r ?? 0) * Math.PI) / 180;
            const x = p.x - Math.sin(r) * lift, y = p.y + Math.cos(r) * lift;
            if (x < 40 || x > 760 || y < 40 || y > 480) throw new Error(`${id} ${a.key} ${n}명 ${at.toFixed(1)}초: 화면 밖 (${x.toFixed()}, ${y.toFixed()})`);
          }
        }
      }
    }
  });
  it('시각표(track): 적은 때에 적은 값, 사이에서는 넘치지 않는다', () => {
    const f = track([[0, 0], [1, 0], [3, 10], [4, 10], [5, 2]]);
    expect([-1, 0, 1, 3, 4, 5, 9].map(f)).toEqual([0, 0, 0, 10, 10, 2, 2]);
    for (let t = 0; t <= 5; t += 0.05) { expect(f(t)).toBeGreaterThanOrEqual(-1e-9); expect(f(t)).toBeLessThanOrEqual(10 + 1e-9); }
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
