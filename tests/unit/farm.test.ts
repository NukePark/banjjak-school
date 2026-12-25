// 동물 농장: 데이터가 맞는지, 규칙(자람·배부름·선물)과 놀이 한 판의 효과, 옛 기록 옮기기
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import pictures from '../../src/content/pictures.json';
import { speechCatalog } from '../../src/content/catalog';
import { normalizeState, recordPlay, state } from '../../src/core/store';
import { INGREDIENTS, SEEDS } from '../../src/village/data';
import { FARM_ANIMALS, FARM_MAX, FARM_START, FEEDS, MEALS, NESTS, PRODUCT_EVERY, eggReady, farmNames, farmPics, fed, lookOf, productReady, stageOf, widenCost } from '../../src/village/farm-data';

const root = path.resolve(import.meta.dirname, '../..');
const animal = (id: string) => FARM_ANIMALS.find((a) => a.id === id)!;

describe('동물 농장 데이터', () => {
  it('id가 겹치지 않고, 좋아하는 먹이는 정원 열매, 선물은 부엌 재료다', () => {
    expect(new Set(FARM_ANIMALS.map((a) => a.id)).size).toBe(FARM_ANIMALS.length);
    const fruits = SEEDS.filter((s) => s.kind === 'fruit').map((s) => s.id);
    for (const a of FARM_ANIMALS) {
      expect(fruits, a.id).toContain(a.fav);
      if (a.gives) expect(INGREDIENTS.map((i) => i.id), a.id).toContain(a.gives);
      expect(a.need).toBeGreaterThanOrEqual(1);
      expect(a.need).toBeLessThanOrEqual(2); // 오래 기다리지 않게 (부모 제보: 기다리는 게 지루하다)
      expect(a.cost).toBeGreaterThanOrEqual(3);
    }
    expect(FEEDS.map((f) => f.id)).toEqual(fruits);
  });
  it('농장을 다 넓히면 모든 동물이 들어간다 (도감을 끝까지 채울 수 있다)', () => {
    expect(FARM_MAX).toBeGreaterThanOrEqual(FARM_ANIMALS.length);
    expect(widenCost(FARM_START)).toBe(15);
    expect(widenCost(FARM_MAX)).toBeUndefined();
  });
  it('쓰는 그림이 목록과 폴더에 다 있다', () => {
    for (const id of farmPics()) {
      expect(pictures, id).toHaveProperty(id);
      expect(fs.existsSync(path.join(root, 'assets/img/words', id + '.svg')), id).toBe(true);
    }
  });
  it('동물 이름(한국어·영어)이 음성 목록에 들어 있다', () => {
    const cat = new Set(speechCatalog().map((e) => e.lang + '|' + e.text));
    for (const n of farmNames()) { expect(cat.has('ko|' + n.ko), n.ko).toBe(true); expect(cat.has('en|' + n.en), n.en).toBe(true); }
  });
});

describe('동물 농장 규칙', () => {
  it('먹으면 자라고, 좋아하는 먹이는 두 배, 놀이 사이에는 정해진 횟수만 먹는다', () => {
    expect([0, 1, 2, 5, 6, 50].map(stageOf)).toEqual([0, 0, 1, 1, 2, 2]);
    let p = { a: 'bunny', food: 0, meals: 0, prod: 0 };
    const a = fed(p, 'carrot')!; // 토끼는 당근을 제일 좋아한다
    expect(a).toMatchObject({ food: 2, meals: 1, grew: true });
    const b = fed(a, 'apple')!;
    expect(b).toMatchObject({ food: 3, meals: 2, grew: false });
    const c = fed(b, 'apple')!;
    expect(c).toMatchObject({ food: 4, meals: 3, grew: false });
    expect(MEALS).toBe(3);
    expect(fed(c, 'carrot')).toBeNull(); // 배불러요
    p = { ...c, meals: 0 };
    expect(fed(p, 'carrot')).toMatchObject({ food: 6, grew: true });
  });
  it('다 자란 순간부터 선물을 세고, 다음 놀이 한 판 뒤에 첫 선물을 준다', () => {
    const hen = fed({ a: 'hen', food: 4, meals: 0, prod: 40 }, 'corn')!;
    expect(hen).toMatchObject({ food: 6, grew: true, prod: PRODUCT_EVERY - 1 });
    expect(productReady(hen)).toBe(false);
    expect(productReady({ ...hen, prod: PRODUCT_EVERY })).toBe(true);
    expect(productReady({ a: 'hen', food: 5, meals: 0, prod: 99 })).toBe(false); // 아직 어리다
    expect(productReady({ a: 'duck', food: 99, meals: 0, prod: 99 })).toBe(false); // 선물이 없는 동물
  });
  it('병아리는 다 자라면 닭이 된다', () => {
    expect(lookOf(animal('hen'), 0).ko).toBe('병아리');
    expect(lookOf(animal('hen'), 8).ko).toBe('닭');
    expect(lookOf(animal('duck'), 0).ko).toBe('오리');
  });
  it('놀이 한 판: 알을 한 칸 더 품고, 동물은 다시 배고파지고, 선물에 한 판 가까워진다 (별은 그대로)', () => {
    state.value = normalizeState({ stars: 7, farm: { size: 6, eggs: [{ a: 'bunny', grow: 0 }, null, null], pets: [{ a: 'hen', food: 8, meals: 2, prod: 2 }] } });
    expect(eggReady(state.value.farm.eggs[0])).toBe(false);
    recordPlay('test');
    const f = state.value.farm;
    expect(eggReady(f.eggs[0])).toBe(true);
    expect(f.pets[0]).toEqual({ a: 'hen', food: 8, meals: 0, prod: 3 });
    expect(productReady(f.pets[0])).toBe(true);
    expect(state.value.stars).toBe(7);
  });
});

describe('농장이 생기기 전 기록', () => {
  it('빈 농장으로 시작하고, 이상한 값·겹친 동물은 걸러 낸다', () => {
    expect(normalizeState({ stars: 3 }).farm).toEqual({ size: FARM_START, eggs: Array(NESTS).fill(null), pets: [] });
    const s = normalizeState({ stars: 3, farm: { size: 10, eggs: [{ a: 'cat', grow: 1 }, { a: 'hen', grow: 0 }, null, { a: 'dog', grow: 0 }], pets: [{ a: 'hen', food: 4, meals: 1, prod: 2 }, { a: 'hen', food: 0 }, { food: 3 }, { a: 'duck', food: -5 }] } });
    expect(s.farm).toEqual({ size: 10, eggs: [{ a: 'cat', grow: 1 }, null, null], pets: [{ a: 'hen', food: 4, meals: 1, prod: 2 }, { a: 'duck', food: 0, meals: 0, prod: 0 }] });
    expect(normalizeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
});
