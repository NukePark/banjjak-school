// 숫자 놀이와 모험 지도를 실제로 끝까지 풀어 본다 (한 화면 크기에서만: 오래 걸림)
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ timeout: 240_000 });
test.beforeEach(({}, info) => test.skip(info.project.name !== 'ipad-air-landscape-1180', '한 화면 크기에서만'));

async function setup(page: Page) {
  await page.goto('/');
  await page.getByLabel(/아이를 부를 이름/).fill('하늘');
  await page.getByRole('button', { name: '시작하기' }).click();
}

async function scribble(page: Page) {
  const c = page.locator('.padwrap canvas').nth(1);
  const b = (await c.boundingBox())!;
  await page.mouse.move(b.x + b.width * 0.3, b.y + b.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.8, { steps: 8 });
  await page.mouse.up();
}

/** 지금 화면의 문제 하나를 푼다 */
async function solveOne(page: Page) {
  const stage = page.locator('.stage').last();
  if (await page.locator('.lock[data-target]').count()) {
    const t = await page.locator('.lock').getAttribute('data-target');
    const want = t!.split('').map(Number);
    const wheels = page.locator('.wheel');
    for (let i = 0; i < want.length; i++) {
      for (let g = 0; g < 10; g++) {
        if (Number(await wheels.nth(i).locator('.wdigit').textContent()) === want[i]) break;
        await wheels.nth(i).getByRole('button', { name: '올리기' }).click();
      }
    }
    await page.getByRole('button', { name: '열어 보기!' }).click();
    return;
  }
  if (await page.locator('.basket[data-target]').count()) {
    const t = Number(await page.locator('.basket').getAttribute('data-target'));
    const has = async (n: string) => (await page.getByRole('button', { name: n, exact: true }).count()) > 0;
    let left = t;
    const add = async (n: string, k: number) => { for (let i = 0; i < k; i++) await page.getByRole('button', { name: n, exact: true }).click(); };
    if (await has('백 판')) { await add('백 판', Math.floor(left / 100)); left %= 100; }
    if (await has('열 개 상자')) { await add('열 개 상자', Math.floor(left / 10)); left %= 10; }
    await add('하나', left);
    await page.getByRole('button', { name: '다 담았어!' }).click();
    return;
  }
  if (await page.locator('.memcard').count()) {
    const vals = await page.locator('.memcard').evaluateAll((els) => els.map((e) => e.getAttribute('data-pair')));
    const done = new Set<string>();
    for (const v of vals) {
      if (!v || done.has(v)) continue;
      done.add(v);
      const pair = page.locator(`.memcard[data-pair="${v}"]`);
      await pair.nth(0).click();
      await pair.nth(1).click();
      await page.waitForTimeout(700);
    }
    return;
  }
  if (await page.locator('.balloon[data-order]').count()) {
    for (let k = 0; k < 4; k++) await page.locator(`.balloon[data-order="${k}"]`).click({ force: true });
    return;
  }
  if (await page.getByRole('button', { name: '조개' }).count()) {
    await page.getByRole('button', { name: '조개' }).click({ force: true });
  }
  if (await page.getByRole('button', { name: '다 봤어!' }).count() || await page.getByRole('button', { name: '다음' }).count()) {
    for (let g = 0; g < 40 && !(await page.getByRole('button', { name: '다 봤어!' }).count()); g++) await page.getByRole('button', { name: '다음' }).click();
    await page.getByRole('button', { name: '다 봤어!' }).click();
    return;
  }
  if (await page.getByRole('button', { name: /^말하기$|^말했어요$/ }).count()) {
    const mic = page.getByRole('button', { name: '말하기' });
    if (await mic.count()) await mic.click();
    await page.getByRole('button', { name: '말했어요' }).click();
    return;
  }
  if (await page.getByRole('button', { name: '다 썼어!' }).count()) {
    await expect(page.locator('.padwrap canvas').nth(1)).toBeVisible();
    // 쓰기: 대충 그어서 세 번 → 정답을 보여 주고 넘어간다
    for (let k = 0; k < 3; k++) {
      await scribble(page);
      await page.getByRole('button', { name: '다 썼어!' }).click();
      await page.waitForTimeout(300);
    }
    return;
  }
  await stage.locator('[data-answer]').first().click({ force: true });
}

/** 끝 화면이 나올 때까지 문제를 푼다 */
async function solveGame(page: Page) {
  for (let i = 0; i < 12; i++) {
    if (await page.locator('.endbox').count()) return;
    if (await page.locator('.advmap').count()) return; // 배우기 카드는 끝나면 바로 지도로
    const q = await page.locator('.stage').last().getAttribute('data-q');
    await solveOne(page);
    // 다음 문제로 바뀌거나 끝날 때까지
    await expect.poll(async () => (await page.locator('.endbox').count()) > 0 || (await page.locator('.advmap').count()) > 0 || (await page.locator('.stage').last().getAttribute('data-q')) !== q || (await page.locator('.memcard').count()) > 0, { timeout: 8000 }).toBe(true);
  }
  await expect(page.locator('.endbox')).toBeVisible();
}

test('모험 지도: 1단계 지도를 보물 상자까지 끝내면 별을 받고 새 지도가 생긴다', async ({ page }) => {
  await setup(page);
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await expect(page.locator('.advmap')).toBeVisible();
  const n = await page.locator('.node').count();
  expect(n).toBe(6);
  expect(await page.locator('.node').first().getAttribute('data-game')).toBe('learn');
  expect(await page.locator('.node').last().getAttribute('data-game')).toBe('lock');
  const games = await page.locator('.node').evaluateAll((els) => els.map((e) => e.getAttribute('data-game')));
  expect(new Set(games).size).toBe(6); // 칸마다 다른 놀이
  for (let k = 0; k < n; k++) {
    await page.locator('.node.cur').click();
    await solveGame(page);
    if (await page.locator('.endbox').count()) await page.getByRole('button', { name: /다음 칸으로/ }).click();
    await expect(page.locator('.advmap')).toBeVisible();
    if (k < n - 1) await expect(page.locator('.node.done')).toHaveCount(k + 1);
  }
  await expect(page.getByText('보물을 찾았어!')).toBeVisible();
  const stars = Number(await page.locator('.starpill span').textContent());
  expect(stars).toBeGreaterThan(5 + 10);
  await page.getByRole('button', { name: /새 지도로/ }).click();
  await expect(page.locator('.node.done')).toHaveCount(0);
  const games2 = await page.locator('.node').evaluateAll((els) => els.map((e) => e.getAttribute('data-game')));
  expect(games2[0]).not.toBe('learn'); // 두 번째 지도는 배우기 없이
  // 다시 켜도 지도가 남아 있다
  await page.reload();
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  expect(await page.locator('.node').evaluateAll((els) => els.map((e) => e.getAttribute('data-game')))).toEqual(games2);
});

// 오래 걸려서 단계마다 놀이를 반씩 나눠 동시에 돌린다 (둘을 합치면 모든 놀이)
for (const lvName of ['1단계', '3단계', '6단계']) for (const half of [0, 1]) {
  test(`놀이 고르기: ${lvName}의 모든 숫자 놀이를 끝까지 (${half + 1}/2)`, async ({ page }) => {
    await setup(page);
    if (lvName === '6단계') {
      await page.getByRole('button', { name: '부모 설정' }).click();
      const q = await page.locator('.dlg div').filter({ hasText: '= ?' }).first().textContent();
      const [a, b] = q!.match(/\d+/g)!.map(Number);
      await page.locator('.dlg input').fill(String(a + b));
      await page.getByRole('button', { name: '확인' }).click();
      await page.getByLabel(/6·7단계 바로 열기/).check();
      await page.getByRole('button', { name: '닫기' }).last().click();
    }
    await page.getByRole('button', { name: /숫자 나라/ }).click();
    await page.getByRole('button', { name: new RegExp('^' + lvName) }).click();
    await page.getByRole('button', { name: /놀이 고르기/ }).click();
    const titles = await page.locator('.act b').allTextContents();
    expect(titles.length).toBeGreaterThanOrEqual(10); // 단계마다 놀이 10가지 이상
    for (const t of titles.filter((_, i) => i % 2 === half)) {
      if (['보고 말하기', '따라 쓰기', '듣고 쓰기', '배우기'].includes(t)) continue; // 말하기·쓰기·카드는 다른 테스트에서
      await page.locator('.act', { hasText: t }).click();
      await solveGame(page);
      await expect(page.locator('.endbox')).toBeVisible();
      await page.getByRole('button', { name: '다른 놀이' }).click();
    }
  });
}

test('정답을 누른 뒤에도 보기 순서가 바뀌지 않는다', async ({ page }) => {
  await setup(page);
  for (const [world, act] of [['영어 나라', '그림 찾기'], ['숫자 나라', '세어 보기']]) {
    await page.getByRole('button', { name: '처음 화면' }).click();
    await page.getByRole('button', { name: new RegExp(world) }).click();
    if (world === '숫자 나라') await page.getByRole('button', { name: /놀이 고르기/ }).click();
    await page.locator('.act', { hasText: act }).click();
    const order = () => page.locator('.choices .ch').evaluateAll((els) => els.map((e) => e.innerHTML));
    const before = await order();
    await page.locator('.choices [data-answer]').click({ force: true });
    await page.waitForTimeout(800); // 별이 늘고 화면이 다시 그려진 뒤
    expect(await order()).toEqual(before);
  }
});
