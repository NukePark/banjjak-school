// 개발용: 2단계 화면(모험 지도와 새 숫자 놀이)을 아이패드 크기 WebKit으로 찍기 → .cache/shots2
import { webkit } from '@playwright/test';
import fs from 'node:fs';
const out = '.cache/shots2';
fs.mkdirSync(out, { recursive: true });
const url = process.argv[2] || 'http://localhost:4173/';
const lvArg = Number(process.argv[3] || 1);
const b = await webkit.launch();
const p = await b.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true, locale: 'ko-KR' });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto(url);
await p.getByLabel(/아이를 부를 이름/).fill('하늘');
await p.getByRole('button', { name: '시작하기' }).click();
await p.getByRole('button', { name: /숫자 나라/ }).click();
if (lvArg > 1) await p.getByRole('button', { name: new RegExp(`^${lvArg}단계`) }).click();
await p.waitForTimeout(600);
await p.screenshot({ path: `${out}/map-lv${lvArg}.png` });
await p.getByRole('button', { name: /놀이 고르기/ }).click();
await p.screenshot({ path: `${out}/free-lv${lvArg}.png` });
for (const g of ['숫자 낚시', '조개 열기', '반짝 세기', '과일 바구니', '숫자 기차', '순서대로 콕콕', '악어 입', '기억 카드', '자물쇠 열기', '세어 보기']) {
  const btn = p.getByRole('button', { name: new RegExp(g) });
  if (!(await btn.count())) continue;
  await btn.first().click({ force: true });
  await p.waitForTimeout(900);
  if (g === '조개 열기') { await p.getByRole('button', { name: '조개' }).click({ force: true }); await p.waitForTimeout(700); }
  if (g === '과일 바구니') { for (let i = 0; i < 3; i++) await p.locator('.source').last().click(); if (lvArg >= 3) await p.locator('.source').nth(lvArg >= 6 ? 1 : 0).click(); }
  if (g === '기억 카드') { await p.locator('.memcard').nth(0).click(); await p.waitForTimeout(400); }
  await p.screenshot({ path: `${out}/${g.replace(/ /g, '_')}-lv${lvArg}.png` });
  await p.getByRole('button', { name: '뒤로' }).first().click();
  await p.getByRole('button', { name: /놀이 고르기/ }).click();
}
await b.close();
console.log('ok');
