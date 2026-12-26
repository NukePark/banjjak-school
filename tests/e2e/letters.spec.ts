// 글자 외우기 (부모 제보 2026-12-26: 자모·알파벳을 못 외우고 문제가 나오면 그냥 찍는다)
//  ① 문제를 다 들려준 뒤에야 고를 수 있다  ② 틀리면 바로 답을 알려 주고, 눌러 보고, 잠시 뒤 다시 묻는다
//  ③ 새 글자는 문제 전에 먼저 만난다  ④ 다른 날에도 맞히면 글자 카드  ⑤ 글자 도감과 부모 기록
import { expect, test, type Page } from '@playwright/test';
import { passMeet } from './solve';

const OLD = '2026-01-01';
const got = { h: 'oooo', from: OLD, met: OLD, got: '2026-01-02' }, near = { h: 'ooo', from: OLD, met: OLD, got: '' }, learning = { h: 'o', from: OLD, met: OLD, got: '' };
const VOW = ['vow:ㅏ', 'vow:ㅓ', 'vow:ㅗ', 'vow:ㅜ', 'vow:ㅣ'];
const all = (keys: string[], r: object) => Object.fromEntries(keys.map((k) => [k, r]));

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
  }), { v: 2, engV: 2, setupDone: true, profile: { name: '하늘', writeName: '하늘' }, stars: 5, own: ['mermaid'], cur: 'mermaid', ...extra });
  await page.goto('/');
  await expect(page.locator('.hero')).toBeVisible();
}
/** 저장된 글자 기록 */
const saved = (page: Page) => page.evaluate(() => new Promise<Record<string, { h: string; got: string; met: string }>>((ok, no) => {
  const r = indexedDB.open('keyval-store');
  r.onsuccess = () => {
    const g = r.result.transaction('keyval').objectStore('keyval').get('banjjak-state');
    g.onsuccess = () => { r.result.close(); ok(g.result.letters); };
    g.onerror = () => no(g.error);
  };
}));
const stars = async (page: Page) => Number(await page.locator('.starpill span').textContent());
async function play(page: Page, world: string, act: string) {
  await page.getByRole('button', { name: new RegExp(world) }).last().click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await page.locator('.act', { hasText: act }).first().click();
}
const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
const stageQ = (page: Page, q: number) => page.locator(`.stage[data-q="${q}"]`);

test('문제를 다 들려주기 전에는 보기를 누를 수 없다', async ({ page }) => {
  // 소리 하나가 2초 걸리는 것처럼
  await page.addInitScript(() => {
    const add = HTMLMediaElement.prototype.addEventListener;
    HTMLMediaElement.prototype.addEventListener = function (this: HTMLMediaElement, type: string, ...rest: unknown[]) {
      if (type !== 'error') (add as (...a: unknown[]) => void).call(this, type, ...rest);
    } as typeof add;
    HTMLMediaElement.prototype.play = function () {
      const src = this.src;
      if (src.startsWith('blob:')) setTimeout(() => { if (this.src === src) this.dispatchEvent(new Event('ended')); }, 2000);
      return Promise.resolve();
    };
    if (window.speechSynthesis) speechSynthesis.speak = (u: SpeechSynthesisUtterance) => { setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 2000); };
  });
  await openWith(page, { letters: all(VOW, learning) });
  await play(page, '한글 나라', '듣고 찾기');
  await expect(page.locator('.choices.wait')).toBeVisible();
  await expect(page.locator('[data-answer]')).toHaveCount(0);
  // 급하게 눌러도 아무 일이 없다
  for (const k of [0, 1]) await page.locator('.choices .ch').nth(k).click({ force: true });
  await expect(page.locator('.ch.wrong, .ch.right, .ch.hint')).toHaveCount(0);
  await expect(page.locator('.choices.open')).toBeVisible({ timeout: 14_000 });
  await expect(page.locator('[data-answer]')).toHaveCount(1);
});

test('틀리면 바로 답을 알려 주고, 직접 눌러 보고, 두 문제 뒤에 다시 묻는다', async ({ page }) => {
  await openWith(page, { letters: all(VOW, learning) });
  await play(page, '한글 나라', '듣고 찾기');
  const answer = page.locator('.stage [data-answer]');
  await expect(answer).toHaveCount(1, { timeout: 14_000 });
  const letter = (await answer.textContent())!.trim();
  await page.locator('.choices .ch:not([data-answer])').first().click({ force: true });
  // 답에 기억 그림이 입혀지고 나머지는 흐려진다. 다른 것은 눌러도 소용없다
  await expect(page.locator('.ch.hint .hookart')).toBeVisible();
  await expect(page.locator('.ch.hint.tap')).toBeVisible({ timeout: 14_000 });
  await noOverflow(page);
  await answer.click({ force: true });
  await expect(stageQ(page, 1)).toBeVisible({ timeout: 10_000 });
  expect(await stars(page)).toBe(5); // 별은 없지만 줄지도 않는다
  await expect(page.locator('.dots i')).toHaveCount(6); // 다섯 문제 + 다시 물어볼 문제
  for (let q = 1; q < 6; q++) {
    await expect(stageQ(page, q)).toBeVisible({ timeout: 10_000 });
    const a = stageQ(page, q).locator('[data-answer]');
    await expect(a).toHaveCount(1, { timeout: 14_000 });
    if (q === 3) expect((await a.textContent())!.trim()).toBe(letter); // 두 문제 뒤에 같은 글자
    await a.click({ force: true });
  }
  await expect(page.locator('.endbox')).toBeVisible({ timeout: 10_000 });
  await expect.poll(() => stars(page)).toBe(5 + 5 + 2); // 다시 물었을 때 맞히면 별을 받는다
  const rec = (await saved(page))[`vow:${letter}`];
  expect(rec.h).toContain('x'); // 첫 번에 틀린 것이 기록된다
});

test('새 글자는 문제 전에 기억 그림과 함께 먼저 만난다', async ({ page }) => {
  await openWith(page, { engLv: 1 });
  await play(page, '영어 나라', '듣고 찾기');
  const meet = page.locator('.stage.meet');
  await expect(meet).toBeVisible();
  await noOverflow(page);
  await expect(meet.getByRole('button', { name: /다음 글자|좋아!/ })).toBeDisabled(); // 세 번 눌러 봐야 넘어간다
  await expect(page.locator('.meet-letter')).toBeInViewport({ ratio: 0.95 });
  await passMeet(page);
  await expect(page.locator('.choices .ch')).toHaveCount(2); // 처음 보는 글자는 보기 둘
  const met = Object.entries(await saved(page)).filter(([, r]) => r.met).map(([k]) => k);
  expect(met.length).toBeGreaterThanOrEqual(2);
  expect(met.length).toBeLessThanOrEqual(3); // 한 번에 셋까지만
  await page.getByRole('button', { name: '뒤로' }).click();
  await page.locator('.act', { hasText: '듣고 찾기' }).first().click();
  await expect(page.locator('.stage[data-q="0"]')).toBeVisible(); // 한 번 만난 글자는 바로 문제로
});

test('다른 날에도 첫 번에 맞히면 글자 카드를 받고, 글자 도감에 들어간다', async ({ page }) => {
  await openWith(page, { letters: all(VOW, near) });
  await play(page, '한글 나라', '듣고 찾기');
  for (let q = 0; q < 5; q++) {
    const a = stageQ(page, q).locator('[data-answer]');
    await expect(a).toHaveCount(1, { timeout: 16_000 });
    await a.click({ force: true });
  }
  await expect(page.locator('.end-cards .lcard')).not.toHaveCount(0, { timeout: 10_000 });
  await noOverflow(page);
  await expect(page.getByRole('button', { name: '한 번 더!' })).toBeInViewport({ ratio: 0.95 }); // 단추까지 한 화면에
  const cards = await page.locator('.end-cards .lcard').count();
  await expect.poll(() => stars(page)).toBe(5 + 5 + 2 + cards * 3);
  await page.getByRole('button', { name: '다른 놀이' }).click();
  await page.getByRole('button', { name: /글자 도감/ }).click();
  await expect(page.locator('.lcard[data-stage=got]')).toHaveCount(cards);
});

test('글자 도감: 외운 것·배우는 것·아직인 것이 나뉘어 보이고, 부모 기록에는 작은 글자도 나온다', async ({ page }) => {
  await openWith(page, { letters: { 'en:A': got, 'en:B': near, 'en:C': learning, 'enl:a': got }, stats: { 'enl:a': { ok: 5, miss: 0, last: 1 }, 'enl:b': { ok: 1, miss: 4, last: 1 } } });
  await page.getByRole('button', { name: /영어 나라/ }).last().click();
  await page.getByRole('button', { name: /글자 도감/ }).click();
  await expect(page.locator('.lcard')).toHaveCount(52);
  for (const [k, st] of [['A', 'got'], ['B', 'near'], ['C', 'learning'], ['D', 'new'], ['a', 'got']]) await expect(page.locator(`.lcard[data-letter="${k}"]`)).toHaveAttribute('data-stage', st);
  await page.locator('.lcard[data-letter="A"]').click();
  await noOverflow(page);
  const small = await page.locator('.lcard').evaluateAll((els) => Math.min(...els.map((e) => e.getBoundingClientRect().width)));
  expect(small).toBeGreaterThanOrEqual(64);
  await page.getByRole('button', { name: '부모 설정' }).click();
  const q = await page.locator('.dlg div').filter({ hasText: '= ?' }).first().textContent();
  const [a, b] = q!.match(/\d+/g)!.map(Number);
  await page.locator('.dlg input').fill(String(a + b));
  await page.getByRole('button', { name: '확인' }).click();
  await expect(page.locator('.rep-letters')).toHaveCount(4);
  await expect(page.locator('.rep-letters[data-page=en]')).toContainText('1/26');
  await expect(page.locator('.rep-letters[data-page=enl] i.got')).toHaveText('a');
  await expect(page.locator('.rep-tag.hard')).toContainText('b');
});

test('오늘의 모험은 한글 모음부터 시작한다', async ({ page }) => {
  await openWith(page, { korLv: 7, letters: {} });
  await expect(page.locator('.hero')).toBeVisible();
  await page.getByRole('button', { name: /오늘의 모험/ }).click();
  await expect(page.locator('.advmap[data-world=kor]')).toBeVisible();
  await expect(page.locator('.lv.on')).toContainText('1단계');
});
