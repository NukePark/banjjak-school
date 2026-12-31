// 친구 마을: 방 꾸미기·정원·부엌·스티커북·놀이공원 흐름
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
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
async function visit(page: Page, place: string) {
  await page.getByRole('button', { name: '처음 화면' }).click();
  await page.getByRole('button', { name: '친구 마을' }).click();
  await page.locator(`[data-place=${place}]`).click();
}
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}

test('방: 물건을 사서 놓고, 끌어 옮기고, 가방에 넣었다가 다시 꺼낸다', async ({ page }) => {
  await openWith(page);
  await visit(page, 'room');
  await page.locator('[data-item="d-bed"]').click();
  await page.getByRole('button', { name: '응!' }).click();
  const bed = page.locator('[data-placed="d-bed"]');
  await expect(bed).toHaveCount(1);
  expect(await stars(page)).toBe(88);
  // 산 물건이 화면에 보인다 (세로 화면에서 목록까지 내려가 있었어도)
  await expect(bed).toBeInViewport({ ratio: 0.95 });
  await bed.hover(); // 화면이 다 움직일 때까지 기다린다
  const scene = (await page.locator('.homescene').boundingBox())!;
  const a = (await bed.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(scene.x + scene.width * 0.8, scene.y + scene.height * 0.4, { steps: 6 });
  await page.mouse.up();
  const b = (await bed.boundingBox())!;
  expect(Math.abs(b.x + b.width / 2 - (scene.x + scene.width * 0.8))).toBeLessThan(6);
  // 옮긴 자리는 다시 켜도 그대로
  await page.waitForTimeout(400); // 저장이 끝나기를
  await page.reload();
  await visit(page, 'room');
  const c = (await bed.boundingBox())!;
  const scene2 = (await page.locator('.homescene').boundingBox())!;
  expect(Math.abs((c.x + c.width / 2 - scene2.x) / scene2.width - 0.8)).toBeLessThan(0.02);
  await bed.click();
  await page.getByRole('button', { name: '가방에 넣기' }).click();
  await expect(bed).toHaveCount(0);
  // 다시 꺼낼 때는 별을 쓰지 않는다
  await page.getByRole('tab', { name: '가방' }).click();
  await page.locator('[data-item="d-bed"]').click();
  await expect(bed).toHaveCount(1);
  expect(await stars(page)).toBe(88);
  await noOverflow(page);
});

test('정원: 심고, 놀이를 하면 자라고, 따서 부엌 재료가 된다', async ({ page }) => {
  await openWith(page);
  await visit(page, 'garden');
  await page.locator('[data-plot="0"]').click();
  await page.locator('[data-item="seed-strawberry"]').click();
  expect(await stars(page)).toBe(99);
  await expect(page.locator('[data-plot="0"]')).toHaveAttribute('aria-label', /자라는 중/);
  await noOverflow(page);
  // 놀이 한 판
  await page.getByRole('button', { name: '처음 화면' }).click();
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await page.getByRole('button', { name: /세어 보기/ }).click();
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.dots i.d')).toHaveCount(i, { timeout: 8000 });
    await page.locator('[data-answer]').click({ force: true });
  }
  await expect(page.locator('.endbox')).toBeVisible({ timeout: 8000 });
  await visit(page, 'garden');
  const plot = page.locator('[data-plot="0"]');
  await expect(plot).toHaveAttribute('aria-label', /다 자람/);
  await plot.click({ force: true });
  await expect(page.locator('.basketbar .have')).toHaveText('3');
});

test('부엌: 재료를 세며 넣고 저어서 만들고, 친구에게 주면 마음이 오른다', async ({ page }) => {
  await openWith(page, { pantry: { strawberry: 3 } });
  await visit(page, 'kitchen');
  await noOverflow(page);
  // 만들다 말고 나가면 재료가 그대로 남는다
  await page.locator('[data-recipe=berrymilk]').click();
  await page.getByRole('button', { name: '응!' }).click(); // 모자란 우유 한 컵 = 별 1개
  expect(await stars(page)).toBe(99);
  await page.locator('.ingredient').click();
  await page.getByRole('button', { name: '뒤로' }).click();
  await page.locator('[data-recipe=berrymilk]').click(); // 이번엔 재료가 다 있어 바로 시작
  const kitchen = page.locator('.kitchen');
  await expect(kitchen).toHaveAttribute('data-phase', 'put');
  expect(await stars(page)).toBe(99);
  for (let i = 0; i < 3; i++) await page.locator('.ingredient').click();
  await expect(page.getByRole('button', { name: '우유' })).toBeVisible({ timeout: 8000 });
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: '우유' }).click();
  await expect(kitchen).toHaveAttribute('data-phase', 'stir', { timeout: 8000 });
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: '냄비' }).click({ force: true }); // 냄비는 계속 들썩인다
  await expect(kitchen).toHaveAttribute('data-phase', 'done');
  await page.locator('.kitchen .friends button').first().click();
  await expect(page.locator('.hearts-pill')).toContainText('7'); // 재료 2가지(5) + 인어가 좋아하는 딸기(2)
  // 마음 1단계 선물
  await page.getByRole('button', { name: '마음 선물 받기' }).click({ force: true });
  await expect(page.getByRole('heading', { name: /마음 1단계/ })).toBeVisible();
  await page.getByRole('button', { name: '좋아!' }).click();
  await expect(page.getByRole('button', { name: '마음 선물 받기' })).toHaveCount(0);
});

test('스티커북: 봉투는 겹치지 않고, 한 쪽을 다 모으면 황금 동상을 받는다', async ({ page }) => {
  const fruit = ['strawberry', 'apple', 'banana', 'grapes', 'peach', 'cherry', 'watermelon', 'pineapple', 'lemon', 'kiwi'].map((x) => `fruit-${x}`);
  await openWith(page, { stickers: fruit, days: { [today()]: { plays: 1, stars: 5 } } });
  await visit(page, 'stickers');
  await expect(page.locator('.sticker.own')).toHaveCount(10);
  await noOverflow(page);
  // 오늘의 선물은 공짜, 하루 한 번
  await page.getByRole('button', { name: '오늘의 선물' }).click({ force: true });
  await page.getByRole('button', { name: '봉투 열기' }).click({ force: true });
  await page.getByRole('button', { name: '좋아!' }).click();
  await expect(page.locator('.sticker.own')).toHaveCount(11);
  await expect(page.getByRole('button', { name: '오늘의 선물' })).toHaveCount(0);
  expect(await stars(page)).toBe(100);
  // 별 4개로 마지막 한 장
  await page.getByRole('button', { name: '스티커 봉투 사기' }).click();
  await page.getByRole('button', { name: '응!' }).click();
  await page.getByRole('button', { name: '봉투 열기' }).click({ force: true });
  await expect(page.getByText('황금 동상이 가방에 들어갔어!')).toBeVisible();
  await page.getByRole('button', { name: '좋아!' }).click();
  await expect(page.locator('.sticker.own')).toHaveCount(12);
  expect(await stars(page)).toBe(96);
  await visit(page, 'room');
  await page.getByRole('tab', { name: '가방' }).click();
  await page.locator('[data-item="trophy-fruit"]').click();
  await expect(page.locator('[data-placed="trophy-fruit"]')).toHaveCount(1);
});

test('놀이공원: 별을 넣어 다 지으면 입장료를 내고 타고, 별이 모자라면 줄지 않는다', async ({ page }) => {
  await openWith(page, { stars: 13 });
  await visit(page, 'park');
  await noOverflow(page);
  await page.locator('[data-ride=slide]').click();
  const pay = page.getByRole('button', { name: '별 넣기' });
  for (let i = 0; i < 2; i++) await pay.click(); // 미끄럼틀은 별 10개
  expect(await stars(page)).toBe(3);
  // 탈 때마다 입장료 (미끄럼틀은 별 1개)
  const go = page.getByRole('button', { name: /출발/ });
  await expect(go).toHaveAttribute('data-fee', '1');
  await go.click();
  await expect(go).toBeDisabled();
  expect(await stars(page)).toBe(2);
  await page.getByRole('button', { name: '뒤로' }).click();
  await expect(page.locator('[data-ride=slide]')).toContainText('타러 가기!');
  await page.locator('[data-ride=swing]').click();
  await pay.click(); // 별 5개가 없으면 넣지 못한다
  expect(await stars(page)).toBe(2);
  await noOverflow(page);
});

test('놀이공원: 새 기구를 별 20개로 짓고, 새 기구 10가지가 모두 움직인다', async ({ page }) => {
  const ids = ['teacup', 'bumper', 'sled', 'submarine', 'chairswing', 'octoride', 'flume', 'tower', 'unicart'];
  await openWith(page, { stars: 40, park: Object.fromEntries(ids.map((id) => [id, 20])) });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await visit(page, 'park');
  await noOverflow(page);
  await page.locator('[data-ride=trampoline]').click();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: '별 넣기' }).click();
  expect(await stars(page)).toBe(20);
  const go = page.getByRole('button', { name: /출발/ }), back = page.getByRole('button', { name: '뒤로' });
  const places = () => page.locator('.ridescene .actor').evaluateAll((l) => l.map((e) => (e as HTMLElement).style.transform));
  for (const id of ['trampoline', ...ids]) {
    if (id !== 'trampoline') { await back.click(); await page.locator(`[data-ride=${id}]`).click(); }
    await noOverflow(page);
    await go.click();
    await page.waitForTimeout(700);
    const a = await places();
    // 컴퓨터가 바쁘면 0.5초 동안 한 번도 안 그려질 수 있어, 움직일 때까지 기다린다
    await expect.poll(async () => (await places()).filter((t, i) => t !== a[i]).length, { message: id }).toBeGreaterThan(0);
    for (const t of await places()) expect(t, id).not.toMatch(/NaN|undefined|Infinity/);
  }
  expect(await stars(page)).toBe(5); // 입장료 1개 × 5, 2개 × 5
  expect(errors).toEqual([]);
});

// 한 테스트가 길어지지 않게 다섯 가지씩 (서로 상관없으니 동시에 돈다)
for (const [ids, left] of [[['seesaw', 'ballpit', 'swanboat', 'frogride', 'dino'], 15], [['carpet', 'whalespout', 'disco', 'loopring', 'planes'], 10]] as [string[], number][]) {
  test(`놀이공원: 기구 30가지 가운데 ${ids.join('·')} 타기`, async ({ page }) => {
    await openWith(page, { stars: 20, own: ['mermaid', 'unicorn', 'cat', 'whale'], park: Object.fromEntries(ids.map((id) => [id, 20])) });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await visit(page, 'park');
    await expect(page.locator('.ridecard')).toHaveCount(30);
    await noOverflow(page);
    const go = page.getByRole('button', { name: /출발/ }), back = page.getByRole('button', { name: '뒤로' });
    const places = () => page.locator('.ridescene .actor').evaluateAll((l) => l.map((e) => (e as HTMLElement).style.transform));
    for (const id of ids) {
      await page.locator(`[data-ride=${id}]`).click();
      await noOverflow(page);
      await go.click();
      await page.waitForTimeout(700);
      const a = await places();
      await expect.poll(async () => (await places()).filter((t, i) => t !== a[i]).length, { message: id }).toBeGreaterThan(1);
      for (const t of await places()) expect(t, id).not.toMatch(/NaN|undefined|Infinity/);
      await back.click();
    }
    expect(await stars(page)).toBe(left); // 입장료 1개씩 다섯 번, 2개씩 다섯 번
    expect(errors).toEqual([]);
  });
}

test('놀이공원: 하늘 탑은 올라갔다가 제자리로 돌아와 끝난다', async ({ page }) => {
  await openWith(page, { stars: 5, park: { tower: 20 } });
  await visit(page, 'park');
  await page.locator('[data-ride=tower]').click();
  const seat = page.locator('.ridescene .actor').last();
  await expect(seat).toHaveAttribute('style', /translate/); // 자리가 잡힌 뒤에 잰다
  const top = async () => (await seat.boundingBox())!.y;
  const go = page.getByRole('button', { name: /출발/ });
  const start = await top();
  await go.click();
  await expect.poll(top, { timeout: 6000 }).toBeLessThan(start - 80);
  await expect(go).toBeEnabled({ timeout: 15_000 });
  expect(Math.abs((await top()) - start)).toBeLessThan(12);
});

test('놀이공원: "꺄아~!" 소리 파일 세 개가 앱에 들어 있다', async ({ page }) => {
  // 테스트용 WebKit에는 Web Audio가 없어 재생은 못 본다. 파일이 제대로 실려 있는지만 본다 (모양은 tests/unit/sfx.test.ts)
  await openWith(page, { stars: 5, park: { slide: 10 } });
  await visit(page, 'park');
  const heads = await page.evaluate(() => Promise.all([0, 1, 2].map(async (i) => {
    const r = await fetch(`sfx/squeal-${i}.wav`);
    const b = new Uint8Array(await r.arrayBuffer());
    return { ok: r.ok, size: b.length, tag: String.fromCharCode(...b.slice(0, 4), ...b.slice(8, 12)) };
  })));
  for (const h of heads) { expect(h.ok).toBe(true); expect(h.tag).toBe('RIFFWAVE'); expect(h.size).toBeGreaterThan(20_000); }
  // 소리 엔진이 없어도 타는 데는 문제가 없다
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.locator('[data-ride=slide]').click();
  await page.getByRole('button', { name: /출발/ }).click();
  await page.waitForTimeout(2600);
  expect(errors).toEqual([]);
});

test('놀이공원: 값을 낮추기 전에 넣어 둔 별은 그대로 세고, 입장료가 모자라면 출발하지 않는다', async ({ page }) => {
  // 회전목마에 별 15개를 넣어 둔 예전 기록(그때는 40개) → 이제 다 지은 것. 대관람차는 입장료가 2개
  await openWith(page, { stars: 1, park: { carousel: 15, ferris: 80 } });
  await visit(page, 'park');
  await expect(page.locator('[data-ride=carousel]')).toContainText('타러 가기!');
  await page.locator('[data-ride=ferris]').click();
  const go = page.getByRole('button', { name: /출발/ });
  await expect(go).toHaveAttribute('data-fee', '2');
  await go.click();
  await expect(go).toBeEnabled();
  expect(await stars(page)).toBe(1);
  await page.getByRole('button', { name: '뒤로' }).click();
  await page.locator('[data-ride=carousel]').click();
  await go.click();
  await expect(go).toBeDisabled();
  expect(await stars(page)).toBe(0);
});
