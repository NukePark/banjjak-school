// 색칠 그림 점검: 규칙 검사 + 그림으로 뽑아 보기.
//   npx tsx scripts/art-check.ts src/village/art-pages-unicorn.ts            (그 파일의 그림 전부)
//   npx tsx scripts/art-check.ts src/village/art-pages-unicorn.ts uni1,uni2  (고른 그림만)
// 그림마다 .cache/art-shots/page-<id>.png (왼쪽: 숫자가 적힌 빈 그림, 오른쪽: 숫자대로 칠한 그림)을 만든다.
// 검사: 칸 수, 숫자·색, 길 모양, 좌표 범위, 숫자 자리를 누르면 바로 그 칸이 눌리는지, 칸이 너무 작지 않은지.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { webkit } from '@playwright/test';
import { ART_INK, type ArtPage } from '../src/village/art-kit';
import { ART_COLORS } from '../src/village/art-pages';

const [file, only] = process.argv.slice(2);
if (!file) { console.error('쓰는 법: npx tsx scripts/art-check.ts <그림 파일> [id,id…]'); process.exit(2); }
const mod = await import(pathToFileURL(path.resolve(file)).href) as Record<string, unknown>;
const isPage = (x: unknown): x is ArtPage => !!x && typeof x === 'object' && Array.isArray((x as ArtPage).regions) && typeof (x as ArtPage).ink === 'string';
const seen = new Set<string>();
const pages = Object.values(mod).flatMap((v) => (Array.isArray(v) ? v.filter(isPage) : isPage(v) ? [v] : []))
  .filter((p) => !seen.has(p.id) && seen.add(p.id)).filter((p) => !only || only.split(',').includes(p.id));
if (!pages.length) { console.error('그림이 없다:', file); process.exit(2); }

const hex = (id: string) => ART_COLORS.find((c) => c.id === id)?.hex ?? '#f0f';
const errs: string[] = [], warns: string[] = [];
for (const p of pages) {
  const bad = (m: string) => errs.push(`${p.id}: ${m}`);
  if (!/^[a-z][a-z0-9]*$/.test(p.id)) bad('그림 id는 소문자·숫자만');
  if (!p.name || !p.en) bad('name(한국어)·en(영어)이 있어야 한다');
  if (p.regions.length < 8 || p.regions.length > 18) bad(`칸은 8~18개 (지금 ${p.regions.length})`);
  if (p.key.length > 8 || new Set(p.key).size !== p.key.length) bad('key는 서로 다른 색 8개까지 (보통 6개까지, 일곱 색 무지개만 7~8개)');
  for (const k of p.key) if (!ART_COLORS.some((c) => c.id === k)) bad(`없는 색 ${k}`);
  if (new Set(p.regions.map((r) => r.id)).size !== p.regions.length) bad('칸 id가 겹친다');
  const used = [...new Set(p.regions.map((r) => r.n))].sort().join();
  if (used !== p.key.map((_, i) => i + 1).join()) bad(`숫자 1~${p.key.length}을 빠짐없이 써야 한다 (지금 ${used})`);
  if (/NaN|undefined/.test(p.ink)) bad('ink에 NaN/undefined');
  for (const r of p.regions) {
    const tag = `칸 ${r.id}`;
    if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(r.id)) bad(`${tag}: id는 영문·숫자만`);
    if (!(Number.isInteger(r.n) && r.n >= 1 && r.n <= p.key.length)) bad(`${tag}: 숫자 ${r.n}`);
    if (!(/^M[-\d. ]+[LCQA]/.test(r.d) && r.d.endsWith('Z')) || /NaN|undefined/.test(r.d)) bad(`${tag}: 길은 M으로 시작해 Z로 닫는다 (M·L·C·Q·A만)`);
    if (/[a-zHVSTmlcqaz]/.test(r.d.replace(/Z/g, ''))) bad(`${tag}: 소문자 명령·H·V·S·T는 쓰지 않는다`);
    if (!(r.at[0] > 10 && r.at[0] < 390 && r.at[1] > 10 && r.at[1] < 290)) bad(`${tag}: 숫자 자리가 그림 밖`);
    if (!(r.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number).every((v) => v >= -45 && v <= 400)) bad(`${tag}: 좌표가 -45~400을 벗어난다`);
  }
}

const svg = (p: ArtPage, mode: 'num' | 'done' | 'hit') => `<svg ${mode === 'hit' ? `id="hit-${p.id}"` : ''} viewBox="0 0 400 300" width="560" height="420" xmlns="http://www.w3.org/2000/svg" style="background:#fffdf8;display:block">
  <g stroke="${ART_INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${p.regions.map((r) => `<path data-r="${r.id}" d="${r.d}" fill="${mode === 'done' ? hex(p.key[r.n - 1]) : '#fff'}"/>`).join('')}</g>
  ${mode === 'hit' ? '' : `<g fill="none" stroke="${ART_INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" color="${ART_INK}">${p.ink}</g>`}
  ${mode === 'num' ? p.regions.map((r) => `<g transform="translate(${r.at[0]} ${r.at[1]})"><circle r="11" fill="#fff" stroke="${ART_INK}" stroke-width="2.5"/><text y="5.5" text-anchor="middle" font-size="15" font-family="sans-serif" fill="${ART_INK}">${r.n}</text></g>`).join('') : ''}
</svg>`;
const html = `<body style="margin:0;background:#eee">${pages.map((p) => `<div style="display:flex;gap:6px;margin:6px;height:420px">${svg(p, 'num')}${svg(p, 'done')}</div>`).join('')}
<div id="hits" style="position:absolute;left:0;top:0;opacity:0;pointer-events:none">${pages.map((p) => svg(p, 'hit')).join('')}</div></body>`;

fs.mkdirSync('.cache/art-shots', { recursive: true });
const b = await webkit.launch();
const pg = await b.newPage({ viewport: { width: 1140, height: 440 } });
await pg.setContent(html);
await pg.evaluate('window.__name = (f) => f'); // tsx가 함수에 붙이는 이름표 도우미
for (let i = 0; i < pages.length; i++) await pg.screenshot({ path: `.cache/art-shots/page-${pages[i].id}.png`, clip: { x: 0, y: 6 + i * 426, width: 1140, height: 420 }, fullPage: true });
// 숫자 자리(와 그 둘레)를 눌렀을 때 맨 위에 있는 칸이 바로 그 칸인가
const hits = await pg.evaluate((list) => list.map(({ id, regions }) => {
  const el = document.getElementById('hit-' + id) as unknown as SVGSVGElement;
  const paths = Array.from(el.querySelectorAll('path')) as SVGPathElement[];
  const top = (x: number, y: number) => {
    const pt = el.createSVGPoint(); pt.x = x; pt.y = y;
    for (let k = paths.length - 1; k >= 0; k--) if (paths[k].isPointInFill(pt)) return paths[k].dataset.r;
    return null;
  };
  return regions.map((r) => {
    const ring = (rad: number) => [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => top(r.at[0] + Math.cos(k * Math.PI / 4) * rad, r.at[1] + Math.sin(k * Math.PI / 4) * rad) === r.id).length;
    return { r: r.id, center: top(r.at[0], r.at[1]), ring8: ring(8), ring13: ring(13) };
  });
}), pages.map((p) => ({ id: p.id, regions: p.regions.map((r) => ({ id: r.id, at: r.at })) })));
await b.close();
pages.forEach((p, i) => hits[i].forEach((h) => {
  if (h.center !== h.r) errs.push(`${p.id}: 칸 ${h.r}의 숫자 자리를 누르면 ${h.center ?? '아무 칸도 아닌 곳'}이 눌린다 → at을 그 칸이 보이는 곳으로 옮긴다`);
  else if (h.ring8 < 8) errs.push(`${p.id}: 칸 ${h.r}의 숫자 자리가 칸 가장자리에 너무 가깝거나 칸이 너무 작다 (둘레 8px 중 ${h.ring8}/8만 이 칸) → at을 칸 가운데로, 또는 칸을 키운다`);
  else if (h.ring13 < 6) warns.push(`${p.id}: 칸 ${h.r}이 작다 (둘레 13px 중 ${h.ring13}/8) — 손가락으로 누르기 어려울 수 있다`);
}));

for (const w of warns) console.log('주의 ', w);
for (const e of errs) console.log('오류 ', e);
console.log(`그림 ${pages.length}장: ${pages.map((p) => p.id).join(', ')}`);
console.log(errs.length ? `오류 ${errs.length}개` : '규칙 검사 통과', '— 그림은 .cache/art-shots/page-<id>.png');
process.exit(errs.length ? 1 : 0);
