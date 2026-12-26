// 숫자 놀이와 모험 지도를 실제로 끝까지 풀어 본다 (한 화면 크기에서만: 오래 걸림)
import { expect, test, type Page } from '@playwright/test';
import { passMeet, solveGame } from './solve';

test.describe.configure({ timeout: 240_000 });
test.beforeEach(({}, info) => test.skip(info.project.name !== 'ipad-air-landscape-1180', '한 화면 크기에서만'));

async function setup(page: Page) {
  await page.goto('/');
  await page.getByLabel(/아이를 부를 이름/).fill('하늘');
  await page.getByRole('button', { name: '시작하기' }).click();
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
      await page.getByRole('tab', { name: '설정' }).click();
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
    await page.getByRole('button', { name: /놀이 고르기/ }).click();
    await page.locator('.act', { hasText: act }).click();
    await passMeet(page);
    await expect(page.locator('.choices [data-answer]')).toHaveCount(1, { timeout: 14_000 }); // 영어는 문제를 다 들려준 뒤에
    const order = () => page.locator('.choices .ch').evaluateAll((els) => els.map((e) => e.innerHTML));
    const before = await order();
    await page.locator('.choices [data-answer]').click({ force: true });
    await page.waitForTimeout(800); // 별이 늘고 화면이 다시 그려진 뒤
    expect(await order()).toEqual(before);
  }
});
