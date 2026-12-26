// 오프라인: 한 번 열어 서비스 워커가 다 받아 두면, 인터넷이 끊겨도 앱·그림·소리가 나와야 한다
import { expect, test } from '@playwright/test';
import manifest from '../../src/content/audio-manifest.json' with { type: 'json' };

test('인터넷 없이 다시 열어도 동작한다', async ({ page, context, browserName }, info) => {
  test.skip(info.project.name !== 'ipad-landscape-1024', '한 화면 크기에서만');
  await page.goto('/');
  // 서비스 워커가 모든 파일을 받아 둘 때까지 기다린다
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return !!reg.active;
  });
  await expect.poll(async () => page.evaluate(async () => {
    const names = await caches.keys();
    let n = 0;
    for (const k of names) n += (await (await caches.open(k)).keys()).length;
    return n;
  }), { timeout: 60_000 }).toBeGreaterThan(20);

  await context.setOffline(true);
  await page.reload();
  await page.getByLabel(/아이를 부를 이름/).fill('하늘');
  await page.getByRole('button', { name: '시작하기' }).click();
  await page.getByRole('button', { name: /한글 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await page.getByRole('button', { name: /^배우기/ }).click();
  await expect(page.locator('.hookart')).toBeVisible(); // 글자의 기억 그림
  await page.getByRole('button', { name: '뒤로' }).click();
  // 낱말 그림이 실제로 그려졌는지
  await expect.poll(() => page.locator('.pic').first().evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  // 음성 묶음을 오프라인에서 모두 받을 수 있는지
  const groups = [...new Set(Object.values(manifest.clips as Record<string, string>))];
  const ok = await page.evaluate(async (gs) => {
    const r = await Promise.all(gs.flatMap((g) => [`/packs/audio-${g}.bin`, `/packs/audio-${g}.json`]).map((u) => fetch(u).then((x) => x.ok).catch(() => false)));
    return r.every(Boolean);
  }, groups);
  expect(ok).toBe(true);
  // 글꼴도
  expect(await page.evaluate(() => document.fonts.check('20px Jua'))).toBe(true);
  console.log(browserName, '오프라인 확인 완료');
});
