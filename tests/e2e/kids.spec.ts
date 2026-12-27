// 한 기기에서 여러 아이: 첫째의 기록은 그대로, 둘째는 따로
import { expect, test, type Page } from '@playwright/test';

const FIRST = { v: 2, createdAt: '2026-12-18T00:00:00.000Z', setupDone: true, profile: { name: '하늘', writeName: '하늘' }, stars: 321, earned: 900, own: ['mermaid', 'unicorn', 'cat'], cur: 'cat', engV: 2, park: { slide: 10, swing: 10 }, pantry: { apple: 9, strawberry: 9, milk: 9 }, stickers: ['sea-crab'], letters: { 'vow:ㅏ': { h: 'oooo', from: '2026-12-20', met: '2026-12-20', got: '2026-12-21' } } };
const SECOND = { v: 2, setupDone: true, profile: { name: '바다', writeName: '' }, face: 'bear', stars: 8, own: ['mermaid'], cur: 'mermaid', engV: 2 };

/** 저장소에 기록을 넣고 연다 */
async function openWith(page: Page, data: Record<string, unknown>) {
  await page.goto('/licenses/jua-OFL.txt');
  await page.evaluate((d) => new Promise<void>((ok, no) => {
    const r = indexedDB.open('keyval-store');
    r.onupgradeneeded = () => r.result.createObjectStore('keyval');
    r.onsuccess = () => {
      const t = r.result.transaction('keyval', 'readwrite');
      for (const [k, v] of Object.entries(d)) t.objectStore('keyval').put(v, k);
      t.oncomplete = () => { r.result.close(); ok(); };
      t.onerror = () => no(t.error);
    };
  }), data);
  await page.goto('/');
}
const readAll = (page: Page) => page.evaluate(() => new Promise<Record<string, Record<string, unknown>>>((ok, no) => {
  const r = indexedDB.open('keyval-store');
  r.onsuccess = () => {
    const s = r.result.transaction('keyval').objectStore('keyval'), ks = s.getAllKeys(), vs = s.getAll();
    vs.onsuccess = () => { r.result.close(); ok(Object.fromEntries(ks.result.map((k, i) => [String(k), vs.result[i]]))); };
    vs.onerror = () => no(vs.error);
  };
}));
const stars = async (page: Page) => Number(await page.locator('.starpill span').textContent());
const title = (page: Page) => page.locator('header h1');
const who = (page: Page) => page.getByRole('heading', { name: '누가 놀까?' });
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}
async function parent(page: Page) {
  await page.getByRole('button', { name: '부모 설정' }).click();
  const q = await page.locator('.dlg div').filter({ hasText: '= ?' }).first().textContent();
  const [a, b] = q!.match(/\d+/g)!.map(Number);
  await page.locator('.dlg input').fill(String(a + b));
  await page.getByRole('button', { name: '확인' }).click();
  await expect(page.getByRole('heading', { name: '부모 설정' })).toBeVisible();
}

test('아이가 하나일 때는 고르는 화면도 얼굴 단추도 없다', async ({ page }) => {
  await openWith(page, { 'banjjak-state': FIRST });
  await expect(title(page)).toHaveText('하늘의 반짝 학교');
  expect(await stars(page)).toBe(321);
  await expect(page.getByRole('button', { name: '다른 아이로 바꾸기' })).toHaveCount(0);
});

test('둘째를 더하면 "누가 놀까?"가 나오고, 첫째의 별·친구·기록은 그대로다', async ({ page }) => {
  await openWith(page, { 'banjjak-state': FIRST });
  await parent(page);
  await page.getByRole('button', { name: '아이 추가' }).click();
  await expect(page.getByRole('button', { name: '이 아이 더하기' })).toBeDisabled(); // 이름을 넣어야 한다
  await page.getByLabel(/새 아이를 부를 이름/).fill('바다');
  await expect(page.locator('[data-face=rabbit]')).toBeDisabled(); // 첫째의 얼굴
  await page.locator('[data-face=bear]').click();
  await noOverflow(page);
  await page.getByRole('button', { name: '이 아이 더하기' }).click();

  await expect(who(page)).toBeVisible();
  await expect(page.locator('.who-kid')).toHaveCount(2);
  await noOverflow(page);
  await page.getByRole('button', { name: '바다' }).click();
  await expect(title(page)).toHaveText('바다의 반짝 학교');
  expect(await stars(page)).toBe(5);

  // 둘째가 별을 받아도
  await parent(page);
  await page.getByRole('tab', { name: '설정' }).click();
  await page.getByRole('button', { name: '별 +10' }).click();
  expect(await stars(page)).toBe(15);
  await page.getByRole('button', { name: '닫기' }).last().click();
  // 얼굴 단추로 돌아가 첫째를 고르면 하던 그대로
  await page.getByRole('button', { name: '다른 아이로 바꾸기' }).click();
  await expect(who(page)).toBeVisible();
  await expect(page.locator('.who-kid').nth(1)).toContainText('15');
  await page.getByRole('button', { name: '하늘' }).click();
  await expect(title(page)).toHaveText('하늘의 반짝 학교');
  expect(await stars(page)).toBe(321);
  expect((await readAll(page))['banjjak-state']).toMatchObject(FIRST);
  // 앱을 다시 켜면 또 묻는다
  await page.reload();
  await expect(who(page)).toBeVisible();
});

test('부엌에서 만들다가 바꿔도 재료는 만들던 아이에게 돌아간다', async ({ page }) => {
  await openWith(page, { 'banjjak-state': FIRST, 'banjjak-state:k1': SECOND });
  await page.getByRole('button', { name: '하늘' }).click();
  await page.getByRole('button', { name: '친구 마을' }).click();
  await page.locator('[data-place=kitchen]').click();
  await page.locator('.recipe, [data-recipe]').first().click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: '다른 아이로 바꾸기' }).click();
  await page.getByRole('button', { name: '바다' }).click();
  await expect(title(page)).toHaveText('바다의 반짝 학교');
  const all = await readAll(page);
  expect(all['banjjak-state']).toMatchObject({ stars: 321, pantry: FIRST.pantry });
  expect(all['banjjak-state:k1']).toMatchObject({ stars: 8 });
  expect(Object.keys((all['banjjak-state:k1'].pantry as object) ?? {})).toEqual([]);
});

test('부모 화면에서 다른 아이의 기록을 보고, 닫으면 누가 놀지 다시 묻는다', async ({ page }) => {
  await openWith(page, { 'banjjak-state': FIRST, 'banjjak-state:k1': SECOND });
  await page.getByRole('button', { name: '하늘' }).click();
  await parent(page);
  await page.locator('.kidchip', { hasText: '바다' }).click();
  await expect(page.locator('.kidchip.on')).toHaveText('바다');
  await expect(page.getByRole('heading', { name: '부모 설정' })).toBeVisible();
  await noOverflow(page);
  await page.getByRole('button', { name: '닫기' }).last().click();
  await expect(who(page)).toBeVisible();
});

test('한 아이를 빼면 그 아이의 기록만 지워진다 (두 번 눌러야 지운다)', async ({ page }) => {
  await openWith(page, { 'banjjak-state': FIRST, 'banjjak-state:k1': SECOND });
  await page.getByRole('button', { name: '바다' }).click();
  await parent(page);
  await page.getByRole('tab', { name: '설정' }).click();
  await page.getByRole('button', { name: '바다: 이 기기에서 빼기' }).click();
  expect(await readAll(page)).toHaveProperty('banjjak-state:k1');
  await page.getByRole('button', { name: /정말 바다의 기록을 모두 지우고/ }).click();
  await expect(title(page)).toHaveText('하늘의 반짝 학교');
  expect(await stars(page)).toBe(321);
  const all = await readAll(page);
  expect(all).not.toHaveProperty('banjjak-state:k1');
  expect(all['banjjak-state']).toMatchObject({ stars: 321 });
});

test('다른 아이의 기록 파일을 가져오면 알려 주고, 새 아이로 더할 수 있다', async ({ page }) => {
  await openWith(page, { 'banjjak-state': FIRST });
  await parent(page);
  await page.getByRole('tab', { name: '설정' }).click();
  await page.locator('input[type=file]').setInputFiles({ name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'banjjak-school', state: { ...SECOND, stars: 77 } })) });
  await expect(page.locator('.confirm')).toContainText('파일은 바다의 기록');
  await page.getByRole('button', { name: '새 아이로 추가하기' }).click();
  await expect(who(page)).toBeVisible();
  await page.getByRole('button', { name: '바다' }).click();
  expect(await stars(page)).toBe(77);
  expect((await readAll(page))['banjjak-state']).toMatchObject(FIRST);
});
