// 친구 마을 음악실: 건반 누르기, 악기·노래 사기, 반짝이는 건반 따라 치기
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
async function visit(page: Page) {
  await page.getByRole('button', { name: '처음 화면' }).click();
  await page.getByRole('button', { name: '친구 마을' }).click();
  await page.locator('[data-place=music]').click();
  await expect(page.locator('.musicroom .mu-surface')).toBeVisible();
}
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}
/** 화면 오류를 모은다 */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test('음악실: 실로폰 건반 여덟 개가 크고, 눌러도 오류가 없다', async ({ page }) => {
  const errors = watchErrors(page);
  await openWith(page);
  await visit(page);
  const keys = page.locator('.mu-surface [data-k]');
  await expect(keys).toHaveCount(8);
  for (let i = 0; i < 8; i++) {
    const box = (await keys.nth(i).boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(64);
    await keys.nth(i).click();
  }
  // 누른 건반은 잠깐 눌린 모습이 된다
  await keys.nth(0).dispatchEvent('pointerdown', { pointerId: 7, bubbles: true });
  await expect(keys.nth(0)).toHaveClass(/down/);
  // 별은 그대로 (음악실에서는 별을 주지도, 그냥 가져가지도 않는다)
  expect(await stars(page)).toBe(100);
  await noOverflow(page);
  expect(errors).toEqual([]);
});

test('음악실: 악기를 별로 사면 별이 줄고, 다시 켜도 남아 있다', async ({ page }) => {
  const errors = watchErrors(page);
  await openWith(page, { stars: 30 });
  await visit(page);
  await page.locator('[data-inst=piano]').click();
  // 아니라고 하면 별이 그대로
  await page.getByRole('button', { name: '아니' }).click();
  expect(await stars(page)).toBe(30);
  await page.locator('[data-inst=piano]').click();
  await page.getByRole('button', { name: '미리 듣기' }).click();
  await page.getByRole('button', { name: '응!' }).click();
  expect(await stars(page)).toBe(20);
  await expect(page.locator('[data-inst=piano]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.mu-surface [data-k]')).toHaveCount(13); // 흰 건반 8 + 검은 건반 5
  await page.locator('[data-k=s1]').click();
  await page.locator('[data-k=n4]').click();
  // 별이 모자라면 살 수 없고 줄지도 않는다 (고양이 건반은 별 20개 → 남은 별 20개로 사면 0)
  await page.locator('[data-inst=cat]').click();
  await page.getByRole('button', { name: '응!' }).click();
  expect(await stars(page)).toBe(0);
  await page.locator('[data-k=n2]').click();
  await page.locator('[data-inst=bell]').click();
  await expect(page.getByRole('button', { name: '응!' })).toHaveCount(0);
  expect(await stars(page)).toBe(0);
  await page.waitForTimeout(400); // 저장이 끝나기를
  await page.reload();
  await visit(page);
  await expect(page.locator('[data-inst=piano] .mu-cost')).toHaveCount(0);
  await expect(page.locator('[data-inst=cat] .mu-cost')).toHaveCount(0);
  await expect(page.locator('[data-inst=bell] .mu-cost')).toHaveCount(1);
  expect(await stars(page)).toBe(0);
  await noOverflow(page);
  expect(errors).toEqual([]);
});

test('음악실: 노래를 사서 반짝이는 건반을 따라 끝까지 친다', async ({ page }) => {
  const errors = watchErrors(page);
  await openWith(page, { stars: 10 });
  await visit(page);
  await expect(page.locator('.mu-count')).toContainText('1 / 7');
  await page.locator('[data-song=plane]').click();
  await page.getByRole('button', { name: '응!' }).click();
  expect(await stars(page)).toBe(4);
  await expect(page.locator('.mu-count')).toContainText('2 / 7');
  const stage = page.locator('.mu-stage');
  await expect(stage).toHaveAttribute('data-mode', 'follow');
  // 다른 건반을 눌러도 아무 일 없이 소리만 난다
  const lit = page.locator('.mu-surface [data-lit]');
  await expect(lit).toHaveCount(1);
  const first = await lit.getAttribute('data-k');
  await page.locator(`.mu-surface [data-k]:not([data-k="${first}"])`).first().click();
  await expect(lit).toHaveAttribute('data-k', first!);
  // 반짝이는 건반을 차례로 누르면 끝까지 간다 (비행기: 26음)
  for (let i = 0; i < 26; i++) {
    await expect(stage).toHaveAttribute('data-mode', 'follow');
    await lit.click();
  }
  await expect(stage).toHaveAttribute('data-mode', 'done');
  await expect(page.locator('.mu-done')).toBeVisible();
  expect(await stars(page)).toBe(4); // 별을 주지 않는다
  await page.getByRole('button', { name: '다른 노래' }).click();
  await expect(page.locator('[data-song=plane] .mu-medal')).toHaveCount(1);
  // 공짜 노래는 바로 시작, 들어 보기를 누르면 저절로 나온다
  await page.locator('[data-song=twinkle]').click();
  await expect(lit).toHaveAttribute('data-k', 'n0');
  await page.getByRole('button', { name: '들어 보기' }).click();
  await expect(stage).toHaveAttribute('data-mode', 'listen');
  await page.getByRole('button', { name: '그만하기' }).click();
  await expect(stage).toHaveAttribute('data-mode', 'free');
  await page.waitForTimeout(400);
  await page.reload();
  await visit(page);
  await expect(page.locator('[data-song=plane] .mu-cost')).toHaveCount(0);
  await expect(page.locator('[data-song=plane] .mu-medal')).toHaveCount(1);
  await noOverflow(page);
  expect(errors).toEqual([]);
});

test('음악실: 북은 큰 판 여섯 개, 노래를 틀면 맞춰 칠 수 있다', async ({ page }) => {
  const errors = watchErrors(page);
  await openWith(page, { music: { inst: ['drum', 'bell'], songs: [], done: {} } });
  await visit(page);
  await page.locator('[data-inst=bell]').click();
  await expect(page.locator('.mu-surface [data-k]')).toHaveCount(8);
  await page.locator('[data-k=n7]').click();
  await page.locator('[data-inst=drum]').click();
  const pads = page.locator('.mu-surface [data-k]');
  await expect(pads).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    const box = (await pads.nth(i).boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(64);
    await pads.nth(i).click();
  }
  await page.locator('[data-song=twinkle]').click();
  await expect(page.locator('.mu-stage')).toHaveAttribute('data-mode', 'listen');
  await pads.nth(0).click();
  await noOverflow(page);
  expect(errors).toEqual([]);
});
