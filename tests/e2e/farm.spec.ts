// 동물 농장: 알 사기 → 깨어나기 → 먹이 주기·자람 → 선물 받기 → 농장 넓히기. 별은 쓰기만 하고 음수가 되지 않는다.
import { expect, test, type Page } from '@playwright/test';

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
async function visitFarm(page: Page) {
  await page.getByRole('button', { name: '처음 화면' }).click();
  await page.getByRole('button', { name: '친구 마을' }).click();
  await page.locator('[data-place=farm]').click();
  await expect(page.locator('.farm-scene')).toBeVisible();
}
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}
const pet = (a: string, food = 0, meals = 0, prod = 0) => ({ a, food, meals, prod });

test('알: 어떤 동물인지 보고 사서 둥지에 놓고, 아직이면 기다린다', async ({ page }) => {
  await openWith(page);
  await visitFarm(page);
  await noOverflow(page);
  await page.locator('[data-nest="0"]').click();
  await page.locator('[data-item="egg-bunny"]').click();
  await page.getByRole('button', { name: '응!' }).click();
  expect(await stars(page)).toBe(96);
  const nest = page.locator('[data-nest="0"]');
  await expect(nest).toHaveAttribute('aria-label', /토끼 알 품는 중/);
  // 아직 안 깨어난 알은 눌러도 그대로, 별도 그대로
  await nest.click();
  await expect(nest).toHaveAttribute('aria-label', /품는 중/);
  await expect(page.locator('[data-animal]')).toHaveCount(0);
  // 같은 동물은 다시 살 수 없다
  await page.locator('[data-nest="1"]').click();
  await page.locator('[data-item="egg-bunny"]').click();
  await expect(page.getByRole('button', { name: '응!' })).toHaveCount(0);
  expect(await stars(page)).toBe(96);
  await noOverflow(page);
});

test('별이 모자라면 알을 살 수 없고 별이 줄지 않는다', async ({ page }) => {
  await openWith(page, { stars: 2 });
  await visitFarm(page);
  await page.locator('[data-nest="0"]').click();
  await page.locator('[data-item="egg-bunny"]').click();
  await expect(page.getByRole('button', { name: '응!' })).toHaveCount(0);
  expect(await stars(page)).toBe(2);
});

test('깨어나기 → 먹이를 주면 자라고, 배부르면 더 먹지 않는다', async ({ page }) => {
  await openWith(page, { pantry: { carrot: 5 }, farm: { size: 6, eggs: [{ a: 'bunny', grow: 1 }, null, null], pets: [] } });
  await visitFarm(page);
  await expect(page.locator('[data-nest="0"]')).toHaveAttribute('aria-label', /깨어날 준비 끝/);
  await page.locator('[data-nest="0"]').click({ force: true }); // 알이 계속 흔들린다
  await page.getByRole('button', { name: '좋아!' }).click();
  const bunny = page.locator('[data-animal=bunny]');
  await expect(bunny).toHaveAttribute('data-stage', '0');
  await expect(page.locator('[data-nest="0"]')).toHaveAttribute('aria-label', '빈 둥지');
  // 제일 좋아하는 당근은 두 배: 한 번 먹으면 어린이, 세 번 먹으면 다 자란다 (놀이 한 판 사이에 세 번까지)
  const carrot = page.locator('[data-food=carrot]');
  await carrot.click();
  await bunny.click({ force: true });
  await expect(carrot.locator('b')).toHaveText('4');
  await expect(bunny).toHaveAttribute('data-stage', '1');
  await bunny.click({ force: true });
  await expect(carrot.locator('b')).toHaveText('3');
  await bunny.click({ force: true });
  await expect(carrot.locator('b')).toHaveText('2');
  await expect(bunny).toHaveAttribute('data-stage', '2');
  // 배불러서 더 안 먹는다 (먹이가 줄지 않는다)
  await bunny.click({ force: true });
  await expect(carrot.locator('b')).toHaveText('2');
  expect(await stars(page)).toBe(100);
  await noOverflow(page);
});

test('먹이가 없으면 별 1개로 산다', async ({ page }) => {
  await openWith(page, { stars: 3, farm: { size: 6, eggs: [null, null, null], pets: [pet('cat')] } });
  await visitFarm(page);
  await page.getByRole('button', { name: '먹이 사기' }).click();
  await page.locator('[data-item="feed-strawberry"]').click();
  await page.getByRole('button', { name: '응!' }).click();
  expect(await stars(page)).toBe(2);
  await expect(page.locator('[data-food=strawberry] b')).toHaveText('1');
  await page.locator('[data-animal=cat]').click({ force: true }); // 산 먹이가 골라져 있다
  await expect(page.locator('[data-food=strawberry]')).toHaveCount(0);
  expect(await stars(page)).toBe(2);
});

test('다 자란 닭은 달걀을 선물하고, 받은 뒤엔 사라진다', async ({ page }) => {
  await openWith(page, { farm: { size: 6, eggs: [null, null, null], pets: [pet('hen', 8, 0, 3), pet('duck', 8, 0, 9)] } });
  await visitFarm(page);
  await expect(page.locator('[data-animal=hen]')).toHaveAttribute('data-stage', '2');
  await expect(page.locator('.fa-gift')).toHaveCount(1); // 오리는 선물이 없다
  await page.locator('[data-animal=hen]').click({ force: true });
  await expect(page.locator('[data-have=egg]')).toHaveText('2');
  await expect(page.locator('.fa-gift')).toHaveCount(0);
  await page.locator('[data-animal=hen]').click({ force: true }); // 한 번 더 눌러도 늘지 않는다
  await expect(page.locator('[data-have=egg]')).toHaveText('2');
  expect(await stars(page)).toBe(100);
  await noOverflow(page);
});

test('농장이 꽉 차면 별로 넓힌다', async ({ page }) => {
  const six = ['hen', 'duck', 'bunny', 'cat', 'dog', 'pig'].map((a) => pet(a));
  await openWith(page, { stars: 20, farm: { size: 6, eggs: [null, null, null], pets: six } });
  await visitFarm(page);
  await expect(page.locator('[data-animal]')).toHaveCount(6);
  await page.locator('[data-nest="0"]').click(); // 자리가 없으니 넓히기부터 묻는다
  await page.getByRole('button', { name: '응!' }).click();
  expect(await stars(page)).toBe(5);
  await expect(page.getByRole('button', { name: '농장 넓히기' })).toContainText('6/10');
  // 별이 모자라면 더 넓힐 수 없다
  await page.getByRole('button', { name: '농장 넓히기' }).click();
  await expect(page.getByRole('button', { name: '응!' })).toHaveCount(0);
  expect(await stars(page)).toBe(5);
  await noOverflow(page);
});

test('동물이 가득해도 가로로 넘치지 않는다', async ({ page }) => {
  const all = ['hen', 'duck', 'bunny', 'cat', 'dog', 'pig', 'sheep', 'rooster', 'goose', 'bee', 'goat', 'turtle', 'cow', 'hedgehog', 'turkey', 'donkey', 'owl', 'horse', 'llama', 'deer', 'swan', 'peacock'];
  await openWith(page, {
    pantry: Object.fromEntries(['strawberry', 'carrot', 'tomato', 'apple', 'orange', 'grapes', 'blueberry', 'cherry', 'peach', 'lemon', 'corn', 'banana', 'watermelon', 'mango', 'pineapple'].map((x) => [x, 3])),
    farm: { size: 22, eggs: [null, null, null], pets: all.map((a, i) => pet(a, i * 2)) },
  });
  await visitFarm(page);
  await expect(page.locator('[data-animal]')).toHaveCount(22);
  await noOverflow(page);
  await page.getByRole('button', { name: '동물 도감' }).click();
  await expect(page.locator('.eggtiles .tile.met')).toHaveCount(22);
  await noOverflow(page);
});
