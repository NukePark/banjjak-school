// 친구 마을의 색칠 공부: 칠하기·숫자대로·그림과 물감 사기·방에 걸기
import { expect, test, type Page } from '@playwright/test';
import { ART_GROUPS, ART_PAGES, ART_PAINTS, groupOfPage, paintById } from '../../src/village/art-pages';

/** 기록을 미리 넣고 앱을 연다 */
async function openWith(page: Page, extra: Record<string, unknown> = {}) {
  await page.goto('/licenses/jua-OFL.txt');
  await page.evaluate((s) => new Promise<void>((ok, no) => {
    const r = indexedDB.open('keyval-store');
    r.onupgradeneeded = () => r.result.createObjectStore('keyval');
    r.onsuccess = () => {
      const t = r.result.transaction('keyval', 'readwrite');
      t.objectStore('keyval').put(s, 'banjjak-state');
      t.oncomplete = () => { r.result.close(); ok(); };
      t.onerror = () => no(t.error);
    };
  }), { v: 2, setupDone: true, profile: { name: '하늘', writeName: '하늘' }, stars: 100, own: ['mermaid', 'cat'], cur: 'mermaid', ...extra });
  await page.goto('/');
  await expect(page.locator('.hero')).toBeVisible();
}
const stars = async (page: Page) => Number(await page.locator('.starpill span').textContent());
async function visit(page: Page, place: string) {
  await page.getByRole('button', { name: '처음 화면' }).click();
  await page.getByRole('button', { name: '친구 마을' }).click();
  await page.locator(`[data-place=${place}]`).click();
}
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}
const region = (page: Page, id: string) => page.locator(`.art-canvas [data-region="${id}"]`);
/** 그림의 칸을 누른다 (그 칸의 숫자 자리) */
async function tap(page: Page, pageId: string, regionId: string) {
  const [x, y] = ART_PAGES.find((p) => p.id === pageId)!.regions.find((r) => r.id === regionId)!.at;
  const box = (await page.locator('.art-canvas').boundingBox())!;
  await page.mouse.click(box.x + (x / 400) * box.width, box.y + (y / 300) * box.height);
}
const hex = (id: string) => paintById(id)!.hex!;
/** 그림 묶음을 고른다 (무지개 / 유니콘 / 인어 / 요정과 공주 / 동물 / 바다 친구 / 먹을 것 / 탈것 / 꽃과 나무 / 여러 가지) */
const openGroup = (page: Page, id: string) => page.locator(`[data-group=${id}]`).click();
/** 그림 카드: 그 그림이 든 묶음을 먼저 고른다 */
async function card(page: Page, pageId: string) {
  const c = page.locator(`[data-page=${pageId}]`);
  if (!(await c.count())) await openGroup(page, groupOfPage(pageId)!.id);
  return c;
}
/** 동물 묶음: 고양이(별 3개)가 여기 있다 */
const ANIMAL = ART_GROUPS.find((g) => g.id === 'animal')!.pages;
const LOCKED = ANIMAL.filter((p) => p.cost > 0).length;
const butterfly = ART_PAGES.find((p) => p.id === 'butterfly')!;
const byNumber = (p: (typeof ART_PAGES)[number]) => Object.fromEntries(p.regions.map((r) => [r.id, p.key[r.n - 1]]));

test('마음대로: 색을 골라 칸을 칠하면 다시 켜도 남고, 지우개로 지운다', async ({ page }) => {
  await openWith(page);
  await visit(page, 'art');
  // 묶음마다 첫 장은 공짜. 묶음을 고르면 그 묶음의 그림만 보인다
  await expect(page.locator('.art-group')).toHaveCount(ART_GROUPS.length);
  for (const g of ART_GROUPS) {
    await openGroup(page, g.id);
    await expect(page.locator('.art-card')).toHaveCount(g.pages.length);
    await expect(page.locator('.art-card.locked')).toHaveCount(g.pages.filter((x) => x.cost > 0).length);
    await expect(page.locator('.art-card').first()).not.toHaveClass(/locked/);
  }
  await openGroup(page, 'animal');
  await expect(page.locator('.art-card.locked')).toHaveCount(LOCKED);
  await noOverflow(page);
  await (await card(page, 'butterfly')).click();
  await noOverflow(page);
  // 색 단추 30개(색깔 18 + 특별 물감 12)가 모두 화면 안에 있다 (스크롤해야 보이는 색은 아이가 못 찾는다)
  await expect(page.locator('.art-palette .art-sw')).toHaveCount(30);
  for (const b of await page.locator('.art-palette .art-sw').all()) {
    const r = (await b.boundingBox())!;
    expect(r.y + r.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    expect(r.width).toBeGreaterThanOrEqual(64);
  }
  // 흰색도 칠한 것으로 친다 (안 칠한 칸 #fff 과는 다른 색)
  await page.locator('.art-sw[data-paint=white]').click();
  await tap(page, 'butterfly', 'wingUL');
  await expect(region(page, 'wingUL')).toHaveAttribute('data-fill', 'white');
  await expect(region(page, 'wingUL')).not.toHaveAttribute('fill', '#fff');
  await page.locator('.art-sw[data-paint=blue]').click();
  await tap(page, 'butterfly', 'wingUL');
  await expect(region(page, 'wingUL')).toHaveAttribute('data-fill', 'blue');
  await expect(region(page, 'wingUL')).toHaveAttribute('fill', hex('blue'));
  await page.locator('.art-sw[data-paint=yellow]').click();
  await tap(page, 'butterfly', 'head');
  await expect(region(page, 'head')).toHaveAttribute('fill', hex('yellow'));
  await expect(region(page, 'wingUR')).toHaveAttribute('fill', '#fff');
  expect(await stars(page)).toBe(100); // 칠하는 데는 별이 들지 않는다
  await page.waitForTimeout(400); // 저장이 끝나기를
  await page.reload();
  await visit(page, 'art');
  await (await card(page, 'butterfly')).click();
  await expect(region(page, 'wingUL')).toHaveAttribute('fill', hex('blue'));
  await expect(region(page, 'head')).toHaveAttribute('fill', hex('yellow'));
  await page.getByRole('button', { name: '지우개' }).click();
  await tap(page, 'butterfly', 'head');
  await expect(region(page, 'head')).toHaveAttribute('fill', '#fff');
  // 처음부터: 물어보고 다 지운다
  await page.getByRole('button', { name: '처음부터' }).click();
  await page.getByRole('button', { name: '응!' }).click();
  await expect(region(page, 'wingUL')).toHaveAttribute('fill', '#fff');
});

test('숫자대로: 다른 숫자의 색은 칠해지지 않고, 다 칠하면 별 3개를 한 번만 받는다', async ({ page }) => {
  const col = byNumber(butterfly);
  delete col.head;
  await openWith(page, { art: { col: { butterfly: col } } });
  await visit(page, 'art');
  await (await card(page, 'butterfly')).click();
  await page.getByRole('tab', { name: '숫자대로' }).click();
  await expect(page.locator('.art-sw.big')).toHaveCount(butterfly.key.length);
  await expect(page.locator('.art-num')).toHaveCount(1); // 남은 칸에만 숫자가 보인다
  await noOverflow(page);
  // 머리는 5번인데 1번 색으로 누르면 칠해지지 않는다 (벌점 없음)
  await page.locator('.art-sw[data-num="1"]').click();
  await tap(page, 'butterfly', 'head');
  await expect(region(page, 'head')).toHaveAttribute('data-fill', '');
  await expect(page.locator('.art-sw[data-num="5"]')).toHaveClass(/hint/);
  expect(await stars(page)).toBe(100);
  await page.locator('.art-sw[data-num="5"]').click();
  await tap(page, 'butterfly', 'head');
  await expect(region(page, 'head')).toHaveAttribute('fill', hex(butterfly.key[4]));
  await expect(page.locator('.art-plus')).toBeVisible();
  expect(await stars(page)).toBe(103);
  await page.getByRole('button', { name: '좋아!' }).click();
  await expect(page.locator('.art-num')).toHaveCount(0);
  // 다른 색으로 바꿨다가 다시 숫자대로 다 칠해도 별은 더 받지 않는다
  await page.getByRole('tab', { name: '마음대로' }).click();
  await page.locator('.art-sw[data-paint=green]').click();
  await tap(page, 'butterfly', 'head');
  await expect(region(page, 'head')).toHaveAttribute('data-fill', 'green');
  await page.getByRole('tab', { name: '숫자대로' }).click();
  await expect(page.locator('.art-sw[data-num="5"]')).toHaveAttribute('aria-pressed', 'true'); // 남은 숫자가 골라져 있다
  await tap(page, 'butterfly', 'head');
  await expect(region(page, 'head')).toHaveAttribute('data-fill', butterfly.key[4]);
  await page.waitForTimeout(300);
  await expect(page.locator('.art-plus')).toHaveCount(0);
  expect(await stars(page)).toBe(103);
  // 그림 고르기에 별 표시
  await page.getByRole('button', { name: '뒤로' }).click();
  await expect(page.locator('[data-page=butterfly] .art-badge')).toHaveCount(1);
});

test('그림과 특별 물감은 별로 사고, 별이 모자라면 줄지 않는다', async ({ page }) => {
  const cat = ART_PAGES.find((p) => p.id === 'cat')!, gold = ART_PAINTS.find((p) => p.id === 'gold')!;
  await openWith(page, { stars: cat.cost + gold.cost + 1 });
  await visit(page, 'art');
  await (await card(page, 'cat')).click();
  await page.getByRole('button', { name: '아니' }).click();
  expect(await stars(page)).toBe(cat.cost + gold.cost + 1);
  await (await card(page, 'cat')).click();
  await page.getByRole('button', { name: '응!' }).click();
  await expect(page.locator('.art-canvas')).toBeVisible(); // 산 그림이 바로 열린다
  expect(await stars(page)).toBe(gold.cost + 1);
  // 금색 물감을 사서 칠한다
  await page.locator('.art-sw[data-paint=gold]').click();
  await page.getByRole('button', { name: '응!' }).click();
  expect(await stars(page)).toBe(1);
  await expect(page.locator('.art-sw[data-paint=gold]')).toHaveAttribute('aria-pressed', 'true');
  await tap(page, 'cat', 'head');
  await expect(region(page, 'head')).toHaveAttribute('data-fill', 'gold');
  await expect(region(page, 'head')).toHaveAttribute('fill', /^url\(#.+-gold\)$/);
  // 별 1개로는 무지개 물감도 다른 그림도 못 산다
  await page.locator('.art-sw[data-paint=rainbow]').click();
  await expect(page.getByRole('button', { name: '응!' })).toHaveCount(0);
  await page.getByRole('button', { name: '뒤로' }).click();
  await expect(page.locator('.art-card.locked')).toHaveCount(LOCKED - 1);
  await (await card(page, 'unicorn')).click();
  await expect(page.getByRole('button', { name: '응!' })).toHaveCount(0);
  expect(await stars(page)).toBe(1);
  // 산 것은 다시 켜도 그대로
  await page.waitForTimeout(400);
  await page.reload();
  await visit(page, 'art');
  await openGroup(page, 'animal');
  await expect(page.locator('.art-card.locked')).toHaveCount(LOCKED - 1);
  await (await card(page, 'cat')).click();
  await expect(page.locator('.art-sw[data-paint=gold]')).not.toHaveClass(/locked/);
  await expect(region(page, 'head')).toHaveAttribute('data-fill', 'gold');
});

test('다 칠한 그림은 액자로 만들어 친구 방에 건다', async ({ page }) => {
  const flower = ART_PAGES.find((p) => p.id === 'flower')!;
  const col = byNumber(flower);
  delete col.center;
  await openWith(page, { art: { col: { flower: col } } });
  await visit(page, 'art');
  await (await card(page, 'flower')).click();
  const hang = page.getByRole('button', { name: '방에 걸기' });
  await hang.click(); // 아직 빈칸이 있으면 액자가 되지 않는다
  await expect(hang).not.toHaveClass(/done/);
  await page.locator('.art-sw[data-paint=orange]').click();
  await tap(page, 'flower', 'center');
  await expect(hang).toHaveClass(/ready/);
  await hang.click({ force: true }); // 다 칠하면 단추가 콩닥콩닥 움직인다
  await expect(hang).toHaveClass(/done/);
  await visit(page, 'room');
  await page.getByRole('tab', { name: '가방' }).click();
  await page.locator('[data-item="art-flower"]').click();
  await expect(page.locator('[data-placed="art-flower"]')).toHaveCount(1);
  await expect(page.locator('[data-placed="art-flower"] path[fill="' + hex('orange') + '"]')).toHaveCount(1); // 칠한 색 그대로
  expect(await stars(page)).toBe(100);
  await noOverflow(page);
});

test('모든 그림: 칸마다 숫자 자리를 누르면 그 칸이 칠해진다', async ({ page }) => {
  test.setTimeout(600_000); // 그림 백스무 장 남짓을 하나씩 열어 본다
  await openWith(page, { art: { pages: ART_PAGES.map((p) => p.id) } });
  await visit(page, 'art');
  for (const p of ART_PAGES) {
    await (await card(page, p.id)).click();
    await expect(page.locator('.art-canvas [data-region]')).toHaveCount(p.regions.length);
    // 숫자 자리(at)에서 맨 위에 보이는 칸이 바로 그 칸이어야 한다
    const wrong = await page.evaluate((regions) => {
      const svg = document.querySelector('.art-canvas') as SVGSVGElement;
      const m = svg.getScreenCTM()!;
      return regions.filter((r) => {
        const pt = new DOMPoint(r.at[0], r.at[1]).matrixTransform(m);
        return document.elementFromPoint(pt.x, pt.y)?.closest('[data-region]')?.getAttribute('data-region') !== r.id;
      }).map((r) => r.id);
    }, p.regions.map((r) => ({ id: r.id, at: r.at })));
    expect(wrong, p.id).toEqual([]);
    await noOverflow(page);
    await page.getByRole('button', { name: '뒤로' }).click();
  }
});

test('일곱 색 무지개: 숫자가 9까지 있어도 색 단추가 한 화면에 들어가고, 띠마다 제 색으로 칠해진다', async ({ page }) => {
  const rb = ART_PAGES.find((p) => p.id === 'rb1')!;
  expect(rb.cost).toBe(0);
  const col = byNumber(rb);
  delete col.band7;
  await openWith(page, { art: { col: { rb1: col } } });
  await visit(page, 'art');
  await expect(page.locator('.art-group').first()).toHaveAttribute('data-group', 'rainbow'); // 무지개 묶음이 맨 앞, 처음부터 열려 있다
  await (await card(page, 'rb1')).click();
  await page.getByRole('tab', { name: '숫자대로' }).click();
  await expect(page.locator('.art-sw.big')).toHaveCount(9);
  await noOverflow(page);
  // 색 단추 아홉 개가 모두 화면 안에 있다 (아래로 넘어가 스크롤해야 하면 아이가 못 찾는다)
  const view = page.viewportSize()!;
  for (const b of await page.locator('.art-sw.big').all()) {
    const r = (await b.boundingBox())!;
    expect(r.y + r.height).toBeLessThanOrEqual(view.height);
    expect(r.width).toBeGreaterThanOrEqual(64);
  }
  await expect(page.locator('.art-sw[data-num="7"]')).toHaveAttribute('aria-pressed', 'true'); // 남은 숫자가 골라져 있다
  await tap(page, 'rb1', 'band7');
  await expect(region(page, 'band7')).toHaveAttribute('fill', hex('purple'));
  await expect(page.locator('.art-plus')).toBeVisible();
  expect(await stars(page)).toBe(103);
});
