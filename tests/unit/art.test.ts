// 색칠 공부: 그림·물감 데이터가 맞는지, 기록이 옛 기록과 함께 잘 읽히는지
import { describe, expect, it } from 'vitest';
import { normalizeState } from '../../src/core/store';
import { speechCatalog } from '../../src/content/catalog';
import { ALL_PAINTS, ART_COLORS, ART_GROUPS, ART_PAGES, ART_PAINTS, allColored, artFrameId, groupOfPage, numberDone, paintById } from '../../src/village/art-pages';
import { roomItem } from '../../src/village/data';

const uniq = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);

describe('색칠 그림', () => {
  it('예순 장이 넘고, 묶음마다 첫 장은 공짜, 나머지는 별 2~8개', () => {
    expect(ART_PAGES.length).toBeGreaterThanOrEqual(60);
    uniq(ART_PAGES.map((p) => p.id));
    uniq(ART_PAGES.map((p) => p.name));
    uniq(ART_PAGES.map((p) => p.en));
    uniq(ART_GROUPS.map((g) => g.id));
    for (const g of ART_GROUPS) {
      expect(g.pages.length, g.id).toBeGreaterThanOrEqual(10);
      expect(g.pages[0].cost, g.id).toBe(0);
      for (const p of g.pages) { expect(groupOfPage(p.id)?.id).toBe(g.id); if (p.cost) { expect(p.cost, p.id).toBeGreaterThanOrEqual(2); expect(p.cost, p.id).toBeLessThanOrEqual(8); } }
    }
    // 아이가 좋아하는 유니콘·인어·요정은 묶음마다 여러 장 (부모 요청: 같은 유니콘도 여러 도안으로)
    for (const id of ['unicorn', 'mermaid', 'fairy']) expect(ART_GROUPS.find((g) => g.id === id)!.pages.length, id).toBeGreaterThanOrEqual(12);
    // 예전부터 있던 그림의 id는 그대로다 (칠해 둔 기록·액자가 남아 있다)
    for (const id of ['butterfly', 'flower', 'fish', 'cat', 'unicorn']) expect(ART_PAGES.some((p) => p.id === id), id).toBe(true);
  });
  it('칸 id가 겹치지 않고, 길은 닫혀 있고, 숫자는 1~6에서 빠짐없이 쓴다', () => {
    for (const p of ART_PAGES) {
      expect(p.regions.length, p.id).toBeGreaterThanOrEqual(8);
      expect(p.regions.length, p.id).toBeLessThanOrEqual(18);
      uniq(p.regions.map((r) => r.id));
      expect(p.key.length, p.id).toBeLessThanOrEqual(6);
      uniq(p.key);
      for (const id of p.key) expect(ART_COLORS.some((c) => c.id === id), `${p.id}/${id}`).toBe(true);
      for (const r of p.regions) {
        const tag = `${p.id}/${r.id}`;
        expect(/^[a-zA-Z][a-zA-Z0-9]*$/.test(r.id), tag).toBe(true);
        expect(Number.isInteger(r.n) && r.n >= 1 && r.n <= p.key.length, tag).toBe(true);
        expect(r.d.length, tag).toBeGreaterThan(10);
        expect(/^M[-\d. ]+[LCQA]/.test(r.d) && r.d.endsWith('Z') && !/NaN|undefined/.test(r.d), tag).toBe(true);
        // 숫자 자리와 길의 좌표가 그림 안에 있다 (음수는 타원을 기울인 각도뿐)
        const nums = [...r.at, ...(r.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)];
        expect(r.at[0] > 10 && r.at[0] < 390 && r.at[1] > 10 && r.at[1] < 290, tag).toBe(true);
        expect(nums.every((v) => v >= -45 && v <= 400), tag).toBe(true);
      }
      // 1부터 key 길이까지 모든 숫자가 한 칸 이상에 쓰인다
      expect([...new Set(p.regions.map((r) => r.n))].sort(), p.id).toEqual(p.key.map((_, i) => i + 1));
      expect(p.ink).not.toMatch(/NaN|undefined/);
    }
  });
  it('다 칠했는지, 숫자대로 칠했는지를 가린다', () => {
    const p = ART_PAGES.find((x) => x.id === 'butterfly')!;
    const byNumber = Object.fromEntries(p.regions.map((r) => [r.id, p.key[r.n - 1]]));
    expect(numberDone(p, byNumber)).toBe(true);
    expect(allColored(p, byNumber)).toBe(true);
    const other = { ...byNumber, [p.regions[1].id]: 'gold' };
    expect(numberDone(p, other)).toBe(false);
    expect(allColored(p, other)).toBe(true);
    expect(allColored(p, { ...byNumber, [p.regions[1].id]: 'no-such-paint' })).toBe(false);
    expect(allColored(p, {})).toBe(false);
  });
});

describe('물감', () => {
  it('공짜 색 12가지, 특별 물감은 별로 사고 무늬가 있다', () => {
    uniq(ALL_PAINTS.map((p) => p.id));
    expect(ART_COLORS).toHaveLength(12);
    for (const c of ART_COLORS) { expect(c.cost).toBe(0); expect(c.hex, c.id).toMatch(/^#[0-9a-f]{6}$/); }
    for (const p of ART_PAINTS) {
      expect(p.cost, p.id).toBeGreaterThan(0);
      expect(p.def!('x-' + p.id), p.id).toContain(`id="x-${p.id}"`);
    }
    expect(paintById('gold')?.name).toBe('금색');
    expect(paintById(undefined)).toBeUndefined();
  });
  it('그림·색깔·물감 이름은 한국어와 영어로 읽어 준다', () => {
    const cat = new Set(speechCatalog().map((e) => e.lang + '|' + e.text));
    for (const x of [...ART_PAGES, ...ALL_PAINTS]) { expect(cat.has('ko|' + x.name), x.name).toBe(true); expect(cat.has('en|' + x.en), x.en).toBe(true); }
    for (const g of ART_GROUPS) expect(cat.has('ko|' + g.name), g.name).toBe(true);
  });
});

describe('색칠 기록', () => {
  it('색칠 공부가 생기기 전 기록도 그대로 읽힌다', () => {
    const s = normalizeState({ v: 2, setupDone: true, stars: 7, own: ['mermaid'], bag: { teddy: 1 } });
    expect(s.art).toEqual({ pages: [], paints: [], col: {}, bonus: [] });
    expect(s.stars).toBe(7);
  });
  it('내보내기·가져오기를 거쳐도 남고, 이상한 값은 버린다', () => {
    const s = normalizeState({ stars: 1, art: { pages: ['cat', 'cat'], paints: ['gold'], col: { cat: { head: 'orange' }, bad: 3 }, bonus: ['flower', 5] } });
    expect(s.art).toEqual({ pages: ['cat'], paints: ['gold'], col: { cat: { head: 'orange' } }, bonus: ['flower'] });
    expect(normalizeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('다 칠한 그림은 방에 거는 액자가 된다', () => {
    const it0 = roomItem(artFrameId('butterfly'));
    expect(it0).toMatchObject({ id: 'art-butterfly', name: '나비', cost: 0, gift: true });
    expect(roomItem('art-nothing')).toBeUndefined();
  });
});
