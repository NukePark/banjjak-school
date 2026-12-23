// 순서대로 쓰기: 획을 하나씩 순서·방향대로 따라 쓰는 놀이 (아이패드 가로·세로)
import { expect, test, type Page } from '@playwright/test';
import { solveStrokes, strokePoints, traceStroke } from './stroke-util';

test.describe.configure({ timeout: 120_000 });

async function open(page: Page, level?: string) {
  await page.goto('/');
  await page.getByLabel(/아이를 부를 이름/).fill('하늘');
  await page.getByRole('button', { name: '시작하기' }).click();
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  if (level) await page.getByRole('button', { name: new RegExp('^' + level) }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await page.locator('.act', { hasText: '순서대로 쓰기' }).click();
  await expect(page.locator('.strokepad')).toBeVisible();
}

const stars = async (page: Page) => Number(await page.locator('.starpill span').textContent());
const step = (page: Page) => page.locator('.strokepad').getAttribute('data-step');

/** 가로로 넘치는 요소가 없는지 (아이패드에서 옆으로 밀리면 안 됨) */
async function noOverflow(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
}

test('획을 하나씩 순서대로 따라 쓰면 다음 획·다음 글자로 넘어가고 별을 받는다', async ({ page }) => {
  await open(page);
  let multi = false; // 두 획짜리 숫자(4, 5)나 두 자리 수(10)를 해 봤는가
  for (let q = 0; q < 15 && !multi; q++) {
    const pad = page.locator('.strokepad');
    await expect(pad).toBeVisible();
    await noOverflow(page);
    const before = await stars(page);
    // 칸마다 획 수를 읽어, 한 획을 그을 때마다 딱 한 칸씩 나아가는지 본다
    const counts = await page.locator('.strokecell').evaluateAll((els) => els.map((e) => e.querySelectorAll('.sc-stroke').length));
    const want: string[] = [];
    counts.forEach((n, c) => { for (let s = 0; s < n; s++) want.push(`${c}:${s}`); });
    if (want.length > 1) multi = true;
    for (let k = 0; k < want.length; k++) {
      await expect(pad).toHaveAttribute('data-step', want[k]);
      // 쓰는 칸은 하나뿐이고, 지금 쓸 획의 번호가 반짝이는 점에 보인다
      await expect(page.locator('.strokecell.on')).toHaveCount(1);
      await expect(page.locator('.strokecell.on .sc-stroke.done')).toHaveCount(Number(want[k].split(':')[1]));
      await traceStroke(page);
    }
    await expect(pad).toHaveAttribute('data-step', 'fin');
    await expect(page.locator('.strokecell.done')).toHaveCount(counts.length);
    await expect.poll(() => stars(page)).toBe(before + 1);
    await noOverflow(page); // 반짝이가 터질 때도 넘치지 않는다
    // 다음 문제(또는 끝 화면)로
    const qn = await page.locator('.stage').last().getAttribute('data-q');
    await expect.poll(async () => (await page.locator('.endbox').count()) > 0 || (await page.locator('.stage').last().getAttribute('data-q')) !== qn, { timeout: 12_000 }).toBe(true);
    if (await page.locator('.endbox').count()) await page.getByRole('button', { name: '한 번 더!' }).click();
  }
  expect(multi).toBe(true);
});

test('거꾸로 긋거나 엉뚱한 곳을 그으면 칠해지지 않을 뿐, 틀렸다고 하지 않는다', async ({ page }) => {
  await open(page, '2단계'); // 11~20: 첫 글자는 늘 1(위로 살짝 올렸다가 아래로 긋는 한 획)
  const pad = page.locator('.strokepad');
  await expect(pad).toHaveAttribute('data-step', '0:0');
  // 끝에서 시작해 거꾸로
  await traceStroke(page, { reverse: true });
  await expect(pad).toHaveAttribute('data-step', '0:0');
  // 아직 차례가 아닌 둘째 칸에 낙서
  const b = (await page.locator('.strokecell').nth(1).boundingBox())!;
  await page.mouse.move(b.x + b.width * 0.2, b.y + b.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.8, b.y + b.height * 0.8, { steps: 10 });
  await page.mouse.up();
  await expect(pad).toHaveAttribute('data-step', '0:0');
  // 반만 긋고 손을 떼면 칠한 데까지 남고, 이어서 그으면 끝난다
  const pts = (await strokePoints(page))!;
  const half = Math.floor(pts.length / 2);
  await page.mouse.move(pts[0][0], pts[0][1]);
  await page.mouse.down();
  for (const [x, y] of pts.slice(1, half + 1)) await page.mouse.move(x, y, { steps: 2 });
  await page.mouse.up();
  await expect(pad).toHaveAttribute('data-step', '0:0');
  await expect(page.locator('.sc-ink')).toHaveCount(1);
  await page.mouse.move(pts[half][0], pts[half][1]);
  await page.mouse.down();
  for (const [x, y] of pts.slice(half + 1)) await page.mouse.move(x, y, { steps: 2 });
  await page.mouse.up();
  await expect(pad).toHaveAttribute('data-step', '1:0');
  // 틀렸다는 말·표시는 어디에도 없다
  await expect(page.locator('.msg')).toHaveCount(0);
  await solveStrokes(page);
  await expect(pad).toHaveAttribute('data-step', 'fin');
  await expect(page.locator('.dots i.d')).toHaveCount(1, { timeout: 12_000 });
});

test('보여 줘: 손이 획을 따라가며 보여 주고, 그 뒤에 그대로 이어서 쓸 수 있다', async ({ page }) => {
  await open(page, '2단계');
  const pad = page.locator('.strokepad');
  // 처음에 저절로 한 번 보여 준다
  await expect(page.locator('.sc-hand')).toHaveCount(1);
  await expect(page.locator('.sc-hand')).toHaveCount(0, { timeout: 6000 });
  await expect(page.locator('.sc-head')).toHaveCount(1);
  await page.getByRole('button', { name: '보여 줘' }).click();
  await expect(page.locator('.sc-hand')).toHaveCount(1);
  await expect(page.locator('.sc-ghost')).toHaveCount(1);
  await expect(pad).toHaveAttribute('data-step', '0:0'); // 보여 주기만 하고 대신 써 주지는 않는다
  // 보여 주는 중에 손을 대면 바로 멈추고 쓸 수 있다
  await traceStroke(page);
  await expect(pad).toHaveAttribute('data-step', '1:0');
  await expect(page.locator('.strokecell.done')).toHaveCount(1);
  await noOverflow(page);
});

test('쓰기판은 화면을 밀지 않고(touch-action), 세 자리 수도 옆으로 넘치지 않는다', async ({ page }) => {
  await open(page, '2단계');
  expect(await page.locator('.strokepad').evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');
  // 칸은 정사각형이고 아이 손가락에 충분히 크다
  const b = (await page.locator('.strokecell').first().boundingBox())!;
  expect(Math.abs(b.width - b.height)).toBeLessThanOrEqual(2);
  expect(b.width).toBeGreaterThanOrEqual(180);
  // 칸 수를 늘려 봐도(세 자리 수·낱말) 넘치지 않는다
  for (const n of [3, 5, 8]) {
    await page.locator('.strokepad').evaluate((el, k) => {
      const cells = el.querySelectorAll('.strokecell');
      while (el.children.length < k) el.appendChild(cells[cells.length - 1].cloneNode(true));
      const rows = k > 5 ? 2 : 1;
      el.classList.toggle('rows2', rows > 1);
      (el as HTMLElement).style.setProperty('--cols', String(Math.ceil(k / rows)));
    }, n);
    await noOverflow(page);
    const box = (await page.locator('.strokepad').boundingBox())!;
    const vp = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
    expect((await page.locator('.strokecell').first().boundingBox())!.width).toBeGreaterThanOrEqual(110);
  }
});
