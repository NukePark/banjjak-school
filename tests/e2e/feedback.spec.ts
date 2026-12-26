// 부모 제보(2026-12-24)로 고친 것들이 다시 생기지 않게:
//  ① 아래·옆에 더 있을 때 화살표가 보인다  ② 방 물건이 손가락을 바로 따라온다
//  ③ 나중에 놓거나 옮긴 물건이 앞에 온다  ④ 짝꿍 글자: 화면의 글과 읽어 주는 말이 같다
import { expect, test, type Page } from '@playwright/test';
import { passMeet } from './solve';

const ALL = ['mermaid', 'unicorn', 'snow', 'star', 'bunny', 'dragon', 'cat', 'flower', 'cloud', 'penguin', 'whale', 'squirrel'];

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
  }), { v: 2, setupDone: true, profile: { name: '하늘', writeName: '하늘' }, stars: 200, own: ['mermaid', 'cat'], cur: 'mermaid', ...extra });
  await page.goto('/');
  await expect(page.locator('.hero')).toBeVisible();
}
async function visit(page: Page, place: string) {
  await page.getByRole('button', { name: '처음 화면' }).click();
  await page.getByRole('button', { name: '친구 마을' }).click();
  await page.locator(`[data-place=${place}]`).click();
}

/** 스크롤이 되는데 화살표 부품(.scrolly / .scrollx)을 쓰지 않은 곳 */
const strayScrollers = (page: Page) => page.evaluate(() => {
  const bad: string[] = [];
  for (const el of Array.from(document.querySelectorAll<HTMLElement>('#app *'))) {
    if (el.closest('.dlg.parent') || el.classList.contains('ov')) continue; // 부모 화면은 어른이 본다
    const cs = getComputedStyle(el);
    const y = /auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 4 && !el.classList.contains('scrolly');
    const x = /auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 4 && !el.classList.contains('scrollx');
    if (x || y) bad.push(`${el.tagName.toLowerCase()}.${el.className}`);
  }
  return bad;
});

test('더 있어요: 옷장 목록은 아래에 더 있으면 화살표가 뜨고, 누르면 내려가고, 끝에서는 사라진다', async ({ page }) => {
  await openWith(page);
  await page.getByRole('button', { name: /옷장/ }).click();
  const list = page.locator('.wardrobe .scrolly');
  const more = page.locator('.wardrobe .more-btn');
  // 세로 화면에서는 목록이 화면과 같이 넘어간다(안쪽 스크롤 없음) → 화면 아래 화살표가 맡는다
  if ((await list.evaluate((el) => el.scrollHeight - el.clientHeight)) < 60) {
    await expect(page.locator('.page-more .more-btn')).toBeVisible();
    return;
  }
  await expect(more).toBeVisible();
  expect(await list.evaluate((el) => el.scrollTop)).toBe(0);
  await more.click();
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(80);
  // 끝까지 내려가면 화살표가 없다
  await list.evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await expect(more).toHaveCount(0);
  // 다른 칸을 고르면 맨 위부터 다시
  await page.getByRole('tab', { name: '동물 친구' }).click();
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(0);
  await expect(more).toBeVisible();
  // 목록 칸은 화면 아래 끝에 맞춰져 있어서, 화면 전체는 넘어가지 않는다 (두 겹 스크롤 없음)
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThan(41);
  await expect(page.locator('.page-more')).toHaveCount(0);
});

test('더 있어요: 옆으로 넘기는 줄(친구 줄·단계 줄)에도 화살표가 뜬다', async ({ page }) => {
  await openWith(page);
  await page.getByRole('button', { name: /옷장/ }).click();
  const strip = page.locator('.scrollx.friends');
  const side = page.locator('.more-btn.side');
  // 친구 12명이 한 줄에 다 들어가는 넓은 화면에서는 뜨지 않는다
  if ((await strip.evaluate((el) => el.scrollWidth - el.clientWidth)) > 60) {
    await expect(side).toBeVisible();
    await side.click();
    await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(60);
    await strip.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
  }
  await expect(side).toHaveCount(0);
  await page.getByRole('button', { name: '처음 화면' }).click();
  await page.getByRole('button', { name: /한글 나라/ }).click();
  await expect(page.locator('.more-btn.side')).toBeVisible(); // 한글 9단계
});

test('더 있어요: 화면 전체가 아래로 더 있으면 화면 아래에 화살표가 뜨고, 맨 아래에서는 사라진다', async ({ page }) => {
  await openWith(page);
  // 숫자 나라의 놀이 고르기는 놀이가 많아 어느 화면 크기에서도 아래로 길다
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  const hidden = () => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
  await expect.poll(hidden).toBeGreaterThan(100);
  const more = page.locator('.page-more .more-btn');
  await expect(more).toBeVisible();
  for (let k = 0; k < 8 && (await more.count()); k++) {
    await more.click();
    await page.waitForTimeout(700);
  }
  await expect(more).toHaveCount(0);
  expect(await hidden()).toBeLessThan(41);
  // 대화창이 떠 있는 동안에는 숨는다
  await page.evaluate(() => scrollTo(0, 0));
  await expect(more).toBeVisible();
  await page.getByRole('button', { name: '부모 설정' }).click();
  await expect(more).toHaveCount(0);
});

test('더 있어요: 스크롤되는 곳은 모두 화살표 부품을 쓴다', async ({ page }) => {
  test.setTimeout(180_000);
  await openWith(page, { own: ALL });
  const check = async (where: string) => expect(await strayScrollers(page), where).toEqual([]);
  await check('첫 화면');
  await page.getByRole('button', { name: /옷장/ }).click();
  await check('옷장');
  for (const w of ['숫자 나라', '한글 나라', '영어 나라']) {
    await page.getByRole('button', { name: '처음 화면' }).click();
    await page.getByRole('button', { name: new RegExp(w) }).click();
    await check(w);
    await page.getByRole('button', { name: /놀이 고르기/ }).click();
    await check(w + ' 놀이 고르기');
  }
  for (const place of ['room', 'garden', 'kitchen', 'stickers', 'park', 'farm', 'music', 'art']) {
    await visit(page, place);
    await page.waitForTimeout(250);
    await check(place);
  }
  await visit(page, 'garden');
  await page.locator('[data-plot="0"]').click();
  await check('씨앗 가게');
  // 씨앗 22가지가 한 번에 다 안 보이는 화면에서는 화살표가 뜬다 (넓은 화면에서는 다 보여서 안 뜬다)
  const hidden = await page.locator('.dlg .scrolly').evaluate((el) => el.scrollHeight - el.clientHeight);
  await expect(page.locator('.dlg .more-btn')).toHaveCount(hidden > 28 ? 1 : 0);
});

test('방: 가로 화면에서는 방과 단추 줄, 물건 목록이 한 화면에 들어온다', async ({ page }) => {
  test.skip(/portrait/.test(test.info().project.name), '가로 화면에서만');
  await openWith(page, { own: ALL, homes: { mermaid: { room: { items: [{ k: 1, id: 'd-bed', x: 30, y: 60, s: 1 }] } } } });
  await visit(page, 'room');
  await page.locator('[data-placed="d-bed"]').click();
  for (const name of ['작게', '크게', '뒤집기', '맨 앞으로', '맨 뒤로', '가방에 넣기']) await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 0.9 });
  await expect(page.locator('.homescene')).toBeInViewport({ ratio: 0.98 });
  await expect(page.locator('.roomwrap .more-btn')).toBeInViewport({ ratio: 0.9 }); // 목록의 화살표도 화면 안에
  await expect(page.locator('.page-more')).toHaveCount(0);
  // 방은 늘 가로 4 : 세로 3 (물건 자리가 이 비율로 적혀 있다)
  const b = (await page.locator('.homescene').boundingBox())!;
  expect(Math.abs(b.width / b.height - 4 / 3)).toBeLessThan(0.02);
});

test('방: 끄는 동안 물건이 손가락을 바로 따라오고, 놓으면 그 자리에 있다', async ({ page }) => {
  await openWith(page, { homes: { mermaid: { room: { items: [{ k: 1, id: 'd-bed', x: 30, y: 60, s: 1 }] } } } });
  await visit(page, 'room');
  const bed = page.locator('[data-placed="d-bed"]');
  await bed.hover();
  const scene = (await page.locator('.homescene').boundingBox())!;
  const a = (await bed.boundingBox())!;
  const cx = (b: { x: number; width: number }) => b.x + b.width / 2, cy = (b: { y: number; height: number }) => b.y + b.height / 2;
  await page.mouse.move(cx(a), cy(a));
  await page.mouse.down();
  // 끄는 도중: 움직일 때마다 바로 그 자리에 (화면을 다시 그리기를 기다리지 않는다)
  for (const [fx, fy] of [[0.4, 0.5], [0.55, 0.45], [0.7, 0.4]]) {
    const x = scene.x + scene.width * fx, y = scene.y + scene.height * fy;
    await page.mouse.move(x, y, { steps: 3 });
    const now = await bed.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, drag: el.classList.contains('dragging') }; });
    expect(Math.abs(now.x - x)).toBeLessThan(3);
    expect(Math.abs(now.y - y)).toBeLessThan(3);
    expect(now.drag).toBe(true);
  }
  await page.mouse.up();
  const b = (await bed.boundingBox())!;
  expect(Math.abs(cx(b) - (scene.x + scene.width * 0.7))).toBeLessThan(3);
  expect(Math.abs(cy(b) - (scene.y + scene.height * 0.4))).toBeLessThan(3);
  expect(await bed.evaluate((el) => el.classList.contains('dragging') || el.style.transform !== '')).toBe(false);
  // 가장자리 밖으로 끌어도 방 안에 남는다
  await page.mouse.move(cx(b), cy(b));
  await page.mouse.down();
  await page.mouse.move(scene.x + scene.width + 300, scene.y - 200, { steps: 4 });
  await page.mouse.up();
  const c = (await bed.boundingBox())!;
  expect(cx(c)).toBeLessThanOrEqual(scene.x + scene.width);
  expect(cy(c)).toBeGreaterThanOrEqual(scene.y);
});

test('방: 나중에 옮긴 물건이 앞에 오고, 맨 뒤로·맨 앞으로 단추로 바꿀 수 있다', async ({ page }) => {
  // 예전 기록(z 없음): 아래쪽에 놓인 것이 앞
  await openWith(page, { homes: { mermaid: { room: { me: { x: 85, y: 70 }, items: [{ k: 1, id: 'd-bed', x: 40, y: 70, s: 1 }, { k: 2, id: 'd-cloudsofa', x: 50, y: 60, s: 1 }] } } } });
  await visit(page, 'room');
  const bed = page.locator('[data-placed="d-bed"]'), sofa = page.locator('[data-placed="d-cloudsofa"]');
  const z = (l: typeof bed) => l.evaluate((el) => Number(getComputedStyle(el).zIndex));
  expect(await z(bed)).toBeGreaterThan(await z(sofa));
  // 소파를 조금 옮기면 소파가 앞으로 (위쪽에 놓아도)
  const s = (await sofa.boundingBox())!;
  await page.mouse.move(s.x + s.width - 8, s.y + 10);
  await page.mouse.down();
  await page.mouse.move(s.x + s.width - 8 + 30, s.y + 10 - 20, { steps: 4 });
  await page.mouse.up();
  await expect.poll(async () => (await z(sofa)) - (await z(bed))).toBeGreaterThan(0);
  // 맨 뒤로
  await page.getByRole('button', { name: '맨 뒤로' }).click();
  await expect.poll(async () => (await z(sofa)) - (await z(bed))).toBeLessThan(0);
  await page.getByRole('button', { name: '맨 앞으로' }).click();
  await expect.poll(async () => (await z(sofa)) - (await z(bed))).toBeGreaterThan(0);
  // 새로 산 물건은 맨 앞에 놓인다
  await page.locator('[data-item="d-shelf"]').click();
  await page.getByRole('button', { name: '응!' }).click();
  const chair = page.locator('[data-placed="d-shelf"]');
  await expect(chair).toHaveCount(1);
  expect(await z(chair)).toBeGreaterThan(await z(sofa));
  // 순서는 다시 켜도 그대로
  await page.waitForTimeout(400);
  await page.reload();
  await visit(page, 'room');
  expect(await z(chair)).toBeGreaterThan(await z(sofa));
  expect(await z(sofa)).toBeGreaterThan(await z(bed));
});

test('짝꿍 글자: 화면의 글(큰 글자/작은 글자)과 읽어 주는 말이 같다', async ({ page }) => {
  test.skip(test.info().project.name !== 'ipad-air-landscape-1180', '한 화면 크기에서만');
  test.setTimeout(240_000);
  await page.addInitScript(() => { (window as unknown as { __said: string[] }).__said = []; });
  await openWith(page, { engV: 2, engLv: 8 }); // 작은 글자 첫 단계 (a~f)
  await page.getByRole('button', { name: /영어 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  const seen = new Set<string>();
  let asked = 0;
  const saidPairs = () => page.evaluate(() => (window as unknown as { __said: string[] }).__said.filter((s) => s.includes('짝꿍')));
  for (let round = 0; round < 6 && seen.size < 2; round++) {
    await page.locator('.act', { hasText: '큰 글자 작은 글자' }).click();
    await passMeet(page);
    for (let q = 0; q < 5; q++) {
      const stage = page.locator(`.stage[data-q="${q}"]`);
      await expect(stage).toBeVisible({ timeout: 15_000 });
      const text = (await stage.locator('.qtext').innerText()).trim();
      const big = text.includes('큰 글자');
      expect(big || text.includes('작은 글자')).toBe(true);
      seen.add(big ? 'big' : 'small');
      asked++;
      await expect.poll(async () => (await saidPairs()).length).toBe(asked); // 문제마다 한 번 물어본다
      const said = (await saidPairs()).pop();
      expect(said, text).toContain(big ? '큰 글자' : '작은 글자');
      expect(said, text).not.toContain(big ? '작은 글자' : '큰 글자');
      await stage.locator('[data-answer]').click({ timeout: 15_000 });
    }
    await expect(page.locator('.endbox')).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: /다른 놀이/ }).click();
  }
  expect(seen.size).toBe(2); // 두 가지 물음이 모두 나왔다
});

test('정원: 다 자란 밭을 기다리지 않고 연달아 딸 수 있다', async ({ page }) => {
  const plots = [{ seed: 'strawberry', grow: 5 }, { seed: 'carrot', grow: 5 }, { seed: 'watermelon', grow: 2 }, { seed: 'mango', grow: 1 }, null, null];
  await openWith(page, { plots });
  await visit(page, 'garden');
  // 수박은 놀이 두 판이면 다 자란다 (예전에는 네 판)
  await expect(page.locator('[data-plot="2"]')).toHaveAttribute('aria-label', /수박 다 자람/);
  await expect(page.locator('[data-plot="3"]')).toHaveAttribute('aria-label', /망고 자라는 중/);
  // 세 밭을 쉬지 않고 바로바로 딴다 (예전에는 하나 딸 때마다 2.6초를 기다려야 했다)
  const t0 = Date.now();
  for (const i of [0, 1, 2]) await page.locator(`[data-plot="${i}"]`).click({ force: true });
  await expect(page.locator('[data-plot="0"]')).toHaveAttribute('aria-label', '빈 밭');
  await expect(page.locator('[data-plot="2"]')).toHaveAttribute('aria-label', '빈 밭');
  expect(Date.now() - t0).toBeLessThan(2500);
  await expect(page.locator('.basketbar .have')).toHaveCount(3);
});
