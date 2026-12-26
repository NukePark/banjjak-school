// 기억 그림 점검: 글자마다 그림을 뽑아 본다 → .cache/hook-shots/{cons,vow,upper,lower}.png
// npx tsx scripts/hook-check.ts
import fs from 'node:fs';
import path from 'node:path';
import { webkit } from '@playwright/test';
import { HOOKS, HOOK_VIEW, hookSvg } from '../src/content/hooks';

const SETS: Record<string, string> = { cons: 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ', vow: 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lower: 'abcdefghijklmnopqrstuvwxyz' };
const font = fs.readFileSync(path.resolve('public/fonts/noto-kr-500.woff2')).toString('base64');
fs.mkdirSync('.cache/hook-shots', { recursive: true });
const b = await webkit.launch();
const pg = await b.newPage({ viewport: { width: 1260, height: 1000 } });
for (const [name, chars] of Object.entries(SETS)) {
  const missing = [...chars].filter((ch) => !HOOKS[ch]);
  if (missing.length) { console.error(name, '그림 없음:', missing.join(' ')); process.exitCode = 1; }
  await pg.setContent(`<style>@font-face{font-family:N;src:url(data:font/woff2;base64,${font})}body{margin:8px;background:#fff;display:flex;flex-wrap:wrap;gap:8px;font:26px N}
    div{width:196px;text-align:center;border:1px solid #ddd;border-radius:14px}svg{width:170px;height:170px;display:block;margin:auto}</style>
    ${[...chars].map((ch) => `<div><svg viewBox="${HOOK_VIEW}">${hookSvg(ch)}</svg>${ch} ${HOOKS[ch]?.word ?? ''}</div>`).join('')}`);
  await pg.evaluate('document.fonts.ready');
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: `.cache/hook-shots/${name}.png`, fullPage: true });
}
await b.close();
