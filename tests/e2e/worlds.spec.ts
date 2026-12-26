// 한글 나라·영어 나라: 단계마다 모험 지도와 모든 놀이를 실제로 끝까지 풀어 본다 (한 화면 크기에서만: 오래 걸림)
import { expect, test, type Page } from '@playwright/test';
import { solveGame } from './solve';

test.describe.configure({ timeout: 300_000 });
test.beforeEach(({}, info) => test.skip(info.project.name !== 'ipad-air-landscape-1180', '한 화면 크기에서만'));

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
  }), { v: 2, setupDone: true, profile: { name: '하늘', writeName: '하늘' }, stars: 5, own: ['mermaid'], cur: 'mermaid', ...extra });
  await page.goto('/');
  await expect(page.locator('.hero')).toBeVisible();
}
const stars = async (page: Page) => Number(await page.locator('.starpill span').textContent());

for (const [world, name, lvKey, lv] of [['kor', '한글 나라', 'korLv', 3], ['eng', '영어 나라', 'engLv', 1]] as const) {
  test(`${name} 모험 지도: 보물 상자까지 끝내면 별을 받고 새 지도가 생긴다`, async ({ page }) => {
    await openWith(page, { [lvKey]: lv });
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await expect(page.locator(`.advmap[data-world=${world}]`)).toBeVisible();
    const games = await page.locator('.node').evaluateAll((els) => els.map((e) => e.getAttribute('data-game')));
    expect(games).toHaveLength(6);
    expect(games[0]).toBe('learn');
    expect(games[5]).toBe('keys');
    expect(new Set(games).size).toBe(6); // 칸마다 다른 놀이
    for (let k = 0; k < 6; k++) {
      await page.locator('.node.cur').click();
      await solveGame(page);
      if (await page.locator('.endbox').count()) await page.getByRole('button', { name: /다음 칸으로/ }).click();
      await expect(page.locator('.advmap')).toBeVisible();
    }
    await expect(page.getByText('보물을 찾았어!')).toBeVisible();
    expect(await stars(page)).toBeGreaterThan(5 + 10);
    await page.getByRole('button', { name: /새 지도로/ }).click();
    await expect(page.locator('.node.done')).toHaveCount(0);
    expect(await page.locator('.node').first().getAttribute('data-game')).not.toBe('learn');
  });
}

// 단계 종류마다(모음·자음·글자·낱말·알파벳·영어 낱말) 놀이 고르기의 모든 놀이를 끝까지
for (const [name, lvKey, lv, min] of [['한글 나라', 'korLv', 1, 9], ['한글 나라', 'korLv', 4, 10], ['한글 나라', 'korLv', 7, 8], ['한글 나라', 'korLv', 9, 8], ['영어 나라', 'engLv', 2, 10], ['영어 나라', 'engLv', 9, 10], ['영어 나라', 'engLv', 13, 6]] as const) {
  for (const half of [0, 1]) {
    test(`놀이 고르기: ${name} ${lv}단계의 모든 놀이를 끝까지 (${half + 1}/2)`, async ({ page }) => {
      await openWith(page, { [lvKey]: lv, engV: 2 }); // 영어: 2 = 큰 글자, 9 = 작은 글자, 13 = 낱말
      await page.getByRole('button', { name: new RegExp(name) }).click();
      await page.getByRole('button', { name: /놀이 고르기/ }).click();
      const titles = await page.locator('.act b').allTextContents();
      expect(titles.length).toBeGreaterThanOrEqual(min);
      for (const t of titles.filter((_, i) => i % 2 === half)) {
        if (['배우기', '글자 만들기', '내 이름 쓰기'].includes(t)) continue; // 카드·자유 놀이는 다른 테스트에서
        await page.locator('.act', { hasText: t }).first().click();
        await solveGame(page);
        if (t === 'ABC 노래') { await expect(page.locator('.acts'), t).toBeVisible(); continue; } // 듣기 놀이는 끝나면 바로 목록으로
        await expect(page.locator('.endbox'), t).toBeVisible();
        await page.getByRole('button', { name: '다른 놀이' }).click();
      }
    });
  }
}

/** 외운 글자 기록 */
const learned = (keys: string[]) => Object.fromEntries(keys.map((k) => [k, { h: 'oooo', from: '2026-01-01', met: '2026-01-01', got: '2026-01-02' }]));

test('보물 상자를 열었을 때: 글자를 외웠으면 다음 단계로 가자고 하고, 아직이면 권하지 않는다', async ({ page }) => {
  const done = { nodes: ['listen', 'first', 'hunt', 'memory', 'speak', 'keys'], counts: [3, 3, 3, 3, 3, 3], cleared: 6, theme: 'sky', made: 1, rewarded: false };
  // 지도를 두 장 끝냈어도 글자를 못 외웠으면 같은 단계에서 새 지도로
  await openWith(page, { korLv: 1, maps: { 'kor-1': done }, letters: learned(['vow:ㅏ', 'vow:ㅓ', 'vow:ㅗ']) });
  await page.getByRole('button', { name: /한글 나라/ }).click();
  await expect(page.getByText('보물을 찾았어!')).toBeVisible();
  await expect(page.getByRole('button', { name: /새 지도로/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /2단계로 가기/ })).toHaveCount(0);
  // 다섯 글자 가운데 넷을 외웠으면 다음 단계로
  await openWith(page, { korLv: 1, maps: { 'kor-1': done }, letters: learned(['vow:ㅏ', 'vow:ㅓ', 'vow:ㅗ', 'vow:ㅜ']) });
  await page.getByRole('button', { name: /한글 나라/ }).click();
  await expect(page.getByText('보물을 찾았어!')).toBeVisible();
  await page.getByRole('button', { name: /2단계로 가기/ }).click();
  await expect(page.locator('.lv.on')).toContainText('2단계');
  await expect(page.locator('.advmap[data-map="2"]')).toBeVisible();
});

test('시간 약속을 다 쓰면 놀이 대신 "오늘은 여기까지"가 나오고 친구 마을은 열려 있다', async ({ page }) => {
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await openWith(page, { settings: { dailyMin: 15 }, days: { [today]: { plays: 4, stars: 20, sec: 16 * 60 } } });
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await expect(page.getByText('오늘은 여기까지!').last()).toBeVisible();
  await expect(page.locator('.advmap')).toHaveCount(0);
  await page.getByRole('button', { name: /친구 마을/ }).click();
  await expect(page.locator('.villagemap')).toBeVisible();
});

test('부모 화면: 기록에 오늘 한 놀이와 어려워하는 것이 나온다', async ({ page }) => {
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await openWith(page, { days: { [today]: { plays: 3, stars: 20, sec: 600 } }, stats: { 'num:9': { ok: 1, miss: 3, last: 1 }, 'cons:ㄱ': { ok: 5, miss: 0, last: 1 } } });
  await page.getByRole('button', { name: '부모 설정' }).click();
  const q = await page.locator('.dlg div').filter({ hasText: '= ?' }).first().textContent();
  const [a, b] = q!.match(/\d+/g)!.map(Number);
  await page.locator('.dlg input').fill(String(a + b));
  await page.getByRole('button', { name: '확인' }).click();
  await expect(page.locator('.rep-card').first()).toContainText('3판');
  await expect(page.locator('.rep-tag.hard')).toContainText('9');
  await expect(page.locator('.rep-tag:not(.hard)')).toContainText('ㄱ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});
