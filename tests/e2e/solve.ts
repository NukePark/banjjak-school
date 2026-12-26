// 놀이를 테스트에서 끝까지 푸는 도구 (games.spec.ts, worlds.spec.ts 가 같이 쓴다)
import { expect, type Page } from '@playwright/test';
import { solveStrokes } from './stroke-util';

export async function scribble(page: Page) {
  const c = page.locator('.padwrap canvas').nth(1);
  const b = (await c.boundingBox())!;
  await page.mouse.move(b.x + b.width * 0.3, b.y + b.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.8, { steps: 8 });
  await page.mouse.up();
}

/** 새 글자 만나기 화면이면: 글자를 세 번씩 누르고 끝까지 넘긴다 */
export async function passMeet(page: Page) {
  const meet = page.locator('.stage.meet');
  for (let g = 0; g < 5 && (await meet.count()); g++) {
    const ch = await meet.getAttribute('data-meet');
    for (let k = 1; k <= 3; k++) {
      await page.locator('.meet-letter').click({ force: true });
      await expect(page.locator('.meet-taps i.d')).toHaveCount(k);
    }
    await meet.getByRole('button', { name: /다음 글자|좋아!/ }).click();
    await expect(page.locator(`.stage.meet[data-meet="${ch}"]`)).toHaveCount(0);
  }
}

/** 지금 화면의 문제 하나를 푼다 */
export async function solveOne(page: Page) {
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
  if (await page.locator('button.clam').count()) {
    await page.locator('button.clam').click({ force: true });
  }
  if (await page.locator('.abcboard').count()) {
    // ABC 노래: 글자 몇 개를 눌러 보면 넘어갈 수 있다
    for (const L of ['a', 'c', 'e', 'k', 'z', 'm']) await page.locator('.abc-cell').filter({ hasText: new RegExp(`^${L}$`, 'i') }).click();
    await page.getByRole('button', { name: '다 들었어!' }).click();
    return;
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
  if (await page.locator('.strokepad').count()) {
    // 순서대로 쓰기: 획을 하나씩 따라 긋는다
    await solveStrokes(page);
    return;
  }
  if (await page.getByRole('button', { name: '다 썼어!' }).count()) {
    await expect(page.locator('.padwrap canvas').nth(1)).toBeVisible();
    // 쓰기: 대충 그어서 세 번 → 정답을 보여 주고 넘어간다
    const q = await stage.getAttribute('data-q');
    for (let k = 0; k < 3; k++) {
      // 대충 그은 선이 우연히 맞아서(I, l 같은 글자) 먼저 넘어갔으면 그만
      if ((await page.locator('.stage').last().getAttribute('data-q')) !== q || !(await page.locator('.padwrap canvas').count())) break;
      await scribble(page).catch(() => {});
      await page.getByRole('button', { name: '다 썼어!' }).click({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(300);
    }
    return;
  }
  // 고르기 놀이: 정답 표시([data-answer])를 누른다. 여러 번 눌러야 끝나는 놀이(모두 찾기, 콕콕 세기, 글자 요리, 낱말 만들기)는 없어질 때까지
  const q0 = await stage.getAttribute('data-q');
  // 한글·영어 놀이는 문제를 다 들려준 뒤에야 고를 수 있다 (늦어도 12초)
  await expect(stage.locator('[data-answer]').first()).toBeAttached({ timeout: 14_000 });
  for (let g = 0; g < 30; g++) {
    const next = page.locator('.stage').last().locator('[data-answer]').first();
    if (!(await next.count())) break;
    await next.click({ force: true }).catch(() => {});
    await page.waitForTimeout(140);
    if (await page.locator('.endbox').count()) break;
    if ((await page.locator('.stage').last().getAttribute('data-q')) !== q0) break;
    if (await page.locator('.stage').last().locator('.right, .cook-pot.ok').count()) break;
  }
}

/** 끝 화면이 나올 때까지 문제를 푼다 */
export async function solveGame(page: Page) {
  for (let i = 0; i < 14; i++) {
    await passMeet(page);
    if (await page.locator('.endbox').count()) return;
    if (await page.locator('.advmap').count()) return; // 배우기 카드는 끝나면 바로 지도로
    if (await page.locator('.acts').count()) return; // 놀이 고르기에서 연 카드·ABC 노래는 끝나면 바로 목록으로
    const q = await page.locator('.stage').last().getAttribute('data-q');
    await solveOne(page);
    // 다음 문제로 바뀌거나 끝날 때까지
    await expect.poll(async () => (await page.locator('.endbox').count()) > 0 || (await page.locator('.advmap').count()) > 0 || (await page.locator('.acts').count()) > 0 || (await page.locator('.stage').last().getAttribute('data-q')) !== q || (await page.locator('.memcard').count()) > 0, { timeout: 8000 }).toBe(true);
  }
  if (await page.locator('.acts').count()) return;
  await expect(page.locator('.endbox')).toBeVisible();
}

