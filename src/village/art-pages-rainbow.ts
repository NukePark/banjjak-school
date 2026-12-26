// 색칠 그림 — 무지개 12장. 모두 이 앱을 위해 새로 그린 것(400×300).
// 일곱 색(빨강·주황·노랑·초록·파랑·남색·보라)을 한 칸씩 칠하는 그림이라 숫자가 9까지 있다(다른 묶음은 6까지). 8 = 분홍(구름·하트), 9 = 하늘색(하늘).
// 띠·줄무늬는 두께를 20 넘게 그린다(아이 손가락). 하트·나비처럼 모양 안에 줄무늬를 넣을 때는
// 줄무늬 네모를 먼저 깔고, 그 모양으로 구멍을 낸 바탕(hole)을 맨 위에 덮는다.
// 점검: npx tsx scripts/art-check.ts src/village/art-pages-rainbow.ts

import { f, R, put, HEART, CLOUD, FLAME, star, bloom, mir, BG, reg, cir, ell, box, eye, smile, line, dot, rays, type ArtPage, type ArtRegion } from './art-kit';

/** 무지개 일곱 색: 숫자 1~7 (빨·주·노·초·파·남·보) */
const SEVEN = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'purple'];
/** 여덟째는 분홍(구름·하트 같은 곁들임), 아홉째는 하늘색(하늘 바탕) */
const NINE = [...SEVEN, 'pink', 'sky'];
const PINK = 8, SKY = 9;

const rad = (deg: number) => (deg * Math.PI) / 180;
/** 띠 하나: 가운데 (cx, cy), 바깥 반지름 (rx1, ry1), 안쪽 반지름 (rx2, ry2), 각도 a0~a1 (0 = 오른쪽, 90 = 위, 180 = 왼쪽) */
const arc = (cx: number, cy: number, rx1: number, ry1: number, rx2: number, ry2: number, a0 = 0, a1 = 180) => {
  const p = (rx: number, ry: number, a: number) => `${f(cx + rx * Math.cos(rad(a)))} ${f(cy - ry * Math.sin(rad(a)))}`;
  return `M${p(rx1, ry1, a1)}A${rx1} ${ry1} 0 0 1 ${p(rx1, ry1, a0)}L${p(rx2, ry2, a0)}A${rx2} ${ry2} 0 0 0 ${p(rx2, ry2, a1)}Z`;
};
interface Bow { cx: number; cy: number; rx: number; ry: number; wx: number; wy: number; a0?: number; a1?: number; at?: number | number[] }
/** 무지개 띠 일곱 개 (바깥이 1 빨강). rx·ry = 가장 바깥 반지름, wx·wy = 띠 두께, at = 숫자를 적는 방향(도) */
const bow = (o: Bow): ArtRegion[] => SEVEN.map((_, i) => {
  const rx = o.rx - o.wx * i, ry = o.ry - o.wy * i, a = rad(Array.isArray(o.at) ? o.at[i] : o.at ?? 90);
  return reg('band' + (i + 1), i + 1, arc(o.cx, o.cy, rx, ry, rx - o.wx, ry - o.wy, o.a0, o.a1), f(o.cx + (rx - o.wx / 2) * Math.cos(a)), f(o.cy - (ry - o.wy / 2) * Math.sin(a)));
});
/** 올록볼록한 구름 윗선: xs = 봉우리 사이의 경계, rs = 봉우리 반지름 (왼쪽에서 오른쪽으로) */
const puffs = (xs: number[], y: number, rs: number[]) => `M${xs[0]} ${y}` + rs.map((r, i) => `A${r} ${r} 0 0 1 ${xs[i + 1]} ${y}`).join('');
/** 뭉게구름 한 덩이: 위는 올록볼록, 아래는 둥근 모서리 */
const heap = (xs: number[], y: number, rs: number[], bottom: number, r = 14) => {
  const x0 = xs[0], x1 = xs[xs.length - 1];
  return `${puffs(xs, y, rs)}L${x1} ${bottom - r}Q${x1} ${bottom} ${x1 - r} ${bottom}L${x0 + r} ${bottom}Q${x0} ${bottom} ${x0} ${bottom - r}Z`;
};
/** 길을 거꾸로 돈다 (M·L·C·Q만). 구멍을 낼 때 방향을 뒤집는 데 쓴다 */
const rev = (d: string) => {
  const segs = [...d.matchAll(/([MLCQ])([^MLCQZ]*)/g)].map((m) => ({ c: m[1], v: m[2].trim().split(/[\s,]+/).map(Number) }));
  const ends = segs.map((s) => s.v.slice(-2));
  let out = `M${ends[ends.length - 1].join(' ')}`;
  for (let i = segs.length - 1; i > 0; i--) {
    const { c, v } = segs[i], to = ends[i - 1].join(' ');
    out += c === 'C' ? `C${v[2]} ${v[3]} ${v[0]} ${v[1]} ${to}` : c === 'Q' ? `Q${v[0]} ${v[1]} ${to}` : `L${to}`;
  }
  return out;
};
/** 모양(시계 반대 방향으로 그린 길)대로 구멍을 낸 바탕 */
const hole = (shape: string) => BG + shape;
const twinkle = (pts: [number, number][], r = 6) => pts.map(([x, y]) => `<path d="M${x} ${y - r}L${x} ${y + r}M${x - r} ${y}L${x + r} ${y}"/>`).join('');
const face = (x: number, y: number, s = 1) => eye(x - 10 * s, y - 3 * s, 3.6 * s) + eye(x + 10 * s, y - 3 * s, 3.6 * s) + smile(x, y + 4 * s, 6 * s, 5 * s);
/** 해님의 햇살 가운데 고른 방향만 (도) */
const beams = (cx: number, cy: number, r1: number, r2: number, degs: number[]) =>
  line(degs.map((d) => `M${f(cx + Math.cos(rad(d)) * r1)} ${f(cy - Math.sin(rad(d)) * r1)}L${f(cx + Math.cos(rad(d)) * r2)} ${f(cy - Math.sin(rad(d)) * r2)}`).join(''));

/* ----- 1. 일곱 빛깔 무지개 (대표 그림): 구름 위로 뜬 큰 무지개 ----- */

const FLOOR = puffs([8, 72, 128, 170, 230, 272, 328, 392], 268, [34, 30, 24, 60, 24, 30, 34]) + 'L392 272Q392 292 372 292L28 292Q8 292 8 272Z';
const rb1: ArtPage = {
  id: 'rb1', name: '일곱 빛깔 무지개', en: 'seven-color rainbow', cost: 0,
  key: NINE,
  regions: [
    reg('bg', SKY, BG, 30, 118),
    ...bow({ cx: 200, cy: 264, rx: 184, ry: 236, wx: 21, wy: 29 }),
    reg('cloud', PINK, FLOOR, 100, 266),
    cir('sun', 3, 50, 52, 22),
    reg('star', 3, star(352, 52, 27), 352, 54),
  ],
  ink: rays(50, 52, 28, 36, 8, Math.PI / 8) + face(40, 262) + face(360, 262) + twinkle([[310, 96], [96, 100]]),
};

/* ----- 2. 해님과 무지개: 구석에서 뻗어 나온 아주 굵은 무지개 ----- */

const rb2: ArtPage = {
  id: 'rb2', name: '해님과 무지개', en: 'sun and rainbow', cost: 2,
  key: NINE,
  regions: [
    reg('bg', SKY, BG, 364, 156),
    ...bow({ cx: 8, cy: 292, rx: 360, ry: 264, wx: 40, wy: 29, a0: 0, a1: 90, at: [45, 45, 45, 45, 45, 45, 60] }),
    reg('cloud1', PINK, 'M8 256A18 18 0 0 1 40 248A20 20 0 0 1 72 264A16 16 0 0 1 80 292L28 292Q8 292 8 272Z', 40, 272),
    reg('cloud2', PINK, put(CLOUD, 336, 258, 1.05), 336, 262),
    cir('sun', 3, 322, 72, 40),
  ],
  ink: rays(322, 72, 47, 58, 10, Math.PI / 10) + face(322, 72, 1.5) + face(336, 256, 0.9) + twinkle([[236, 44]]),
};

/* ----- 3. 무지개 언덕: 언덕에서 솟아 그림 밖으로 이어지는 무지개 ----- */

const rb3: ArtPage = {
  id: 'rb3', name: '무지개 언덕', en: 'rainbow over the hills', cost: 2,
  key: [...SEVEN, 'lime', 'sky'],
  regions: [
    reg('bg', SKY, BG, 28, 124),
    ...bow({ cx: 392, cy: 262, rx: 364, ry: 234, wx: 40, wy: 26, a0: 90, a1: 180, at: 130 }),
    reg('hill1', 8, 'M8 250Q200 226 392 252L392 272Q392 292 372 292L28 292Q8 292 8 272Z', 140, 262),
    reg('hill2', 4, 'M150 292Q270 222 392 258L392 272Q392 292 372 292Z', 316, 272),
    cir('sun', 3, 58, 60, 28),
    reg('flower1', 7, bloom(56, 264, 15), 56, 264),
    reg('flower2', 1, bloom(228, 268, 15), 228, 268),
    reg('flower3', 3, bloom(366, 240, 14), 366, 240),
  ],
  ink: rays(58, 60, 35, 45, 8, Math.PI / 8) + face(58, 62, 1.1)
    + `<circle cx="56" cy="264" r="6"/><circle cx="228" cy="268" r="6"/><circle cx="366" cy="240" r="5.5"/>` + twinkle([[150, 44]]),
};

/* ----- 4. 무지개 비: 구름에서 일곱 색 빗줄기가 내린다 ----- */

const DROPS = [262, 240, 270, 248, 274, 244, 264];
const rb4: ArtPage = {
  id: 'rb4', name: '무지개 비', en: 'rainbow rain', cost: 3,
  key: NINE,
  regions: [
    reg('bg', SKY, BG, 28, 36),
    cir('sun', 3, 340, 50, 26, [345, 40]),
    reg('cloud', PINK, heap([40, 120, 280, 360], 104, [40, 84, 40], 140, 18), 84, 116),
    ...DROPS.map((b, i) => reg('rain' + (i + 1), i + 1, R(39 + i * 48, 154, 34, b - 154, 17), 56 + i * 48, 198)),
  ],
  ink: beams(340, 50, 32, 40, [15, 52, 90, 128]) + face(200, 92, 1.6) + `<circle cx="164" cy="106" r="7"/><circle cx="236" cy="106" r="7"/>`,
};

/* ----- 5. 일곱 색깔 크레파스: 상자에 꽂힌 크레파스 일곱 자루 ----- */

const TOPS = [44, 62, 50, 38, 64, 46, 56];
const crayon = (x: number, top: number) =>
  `M${x - 20} 262L${x - 20} ${top + 58}L${x - 9} ${top + 14}Q${x} ${top - 8} ${x + 9} ${top + 14}L${x + 20} ${top + 58}L${x + 20} 262Z`;
const rb5: ArtPage = {
  id: 'rb5', name: '일곱 색깔 크레파스', en: 'seven crayons', cost: 3,
  key: NINE,
  regions: [
    reg('bg', SKY, BG, 226, 38),
    ...TOPS.map((t, i) => reg('crayon' + (i + 1), i + 1, crayon(44 + i * 52, t), 44 + i * 52, 150)),
    box('box', PINK, 18, 206, 364, 74, 16, [138, 238]),
    reg('heart1', 1, put(HEART, 70, 246, 1.05), 70, 244),
    reg('star', 3, star(200, 246, 25), 200, 248),
    reg('heart2', 1, put(HEART, 330, 246, 1.05), 330, 244),
  ],
  ink: line(TOPS.map((t, i) => { const x = 44 + i * 52; return `M${x - 20} ${t + 58}L${x + 20} ${t + 58}M${x - 20} ${t + 76}L${x + 20} ${t + 76}M${x - 20} 190L${x + 20} 190`; }).join('')),
};

/* ----- 6. 무지개 하트: 세로 줄무늬 일곱 줄이 든 큰 하트 ----- */

const HEART_BACK = 'M0 19C32 -2 25 -22 11 -22C4 -22 0 -17 0 -12C0 -17 -4 -22 -11 -22C-25 -22 -32 -2 0 19Z'; // 하트를 거꾸로 돈 길 (구멍)
const HS = 6.2, HX = 200, HY = 158, HW = 40.4;
const rb6: ArtPage = {
  id: 'rb6', name: '무지개 하트', en: 'rainbow heart', cost: 3,
  key: NINE,
  regions: [
    ...SEVEN.map((_, i) => reg('stripe' + (i + 1), i + 1, R(f(HX - 3.5 * HW + i * HW), 16, HW, 268, 0), f(HX - 3 * HW + i * HW + (i === 0 ? 5 : i === 6 ? -5 : 0)), [104, 112, 124, 150, 124, 112, 104][i])),
    reg('bg', SKY, hole(put(HEART_BACK, HX, HY, HS)), 28, 150),
    reg('cloud1', PINK, put(CLOUD, 54, 258, 0.8), 54, 262),
    reg('cloud2', PINK, put(CLOUD, 346, 258, 0.8), 346, 262),
  ],
  ink: line('M92 70Q76 84 74 106') + twinkle([[40, 44], [360, 44], [34, 200], [366, 200]]),
};

/* ----- 7. 무지개 계단: 별까지 올라가는 일곱 계단 ----- */

const rb7: ArtPage = {
  id: 'rb7', name: '무지개 계단', en: 'rainbow stairs', cost: 4,
  key: NINE,
  regions: [
    reg('bg', SKY, BG, 250, 84),
    ...SEVEN.map((_, i) => box('step' + (i + 1), i + 1, 20 + i * 50, 250 - i * 28, 50, 34 + i * 28, 6, [45 + i * 50, 270 - i * 28])),
    reg('cloud', PINK, put(CLOUD, 106, 76, 1.45), 106, 82),
    reg('star', 3, star(345, 52, 28), 345, 54),
  ],
  ink: face(106, 78, 1.3) + twinkle([[200, 40], [290, 96], [40, 170], [150, 150]]),
};

/* ----- 8. 무지개 우산: 일곱 조각 우산과 빗방울 ----- */

const UX = (j: number) => 50 + (j * 300) / 7;
/** 우산살 j 위의 점 (t = 0 꼭대기 ~ 1 아래 끝) */
const rib = (j: number, t: number) => f(200 * (1 - t) ** 2 + 2 * (1 - t) * t * UX(j) + UX(j) * t * t);
const panel = (j: number) => `M200 24Q${f(UX(j))} 24 ${f(UX(j))} 170Q${f((UX(j) + UX(j + 1)) / 2)} 150 ${f(UX(j + 1))} 170Q${f(UX(j + 1))} 24 200 24Z`;
const drop = (id: string, x: number, y: number) => reg(id, 5, put(FLAME, x, y, 1.8), x, y + 3);
const rb8: ArtPage = {
  id: 'rb8', name: '무지개 우산', en: 'rainbow umbrella', cost: 4,
  key: NINE,
  regions: [
    reg('bg', SKY, BG, 30, 36),
    reg('handle', PINK, 'M190 150L210 150L210 244A10 10 0 0 0 230 244L230 240Q230 232 240 232Q250 232 250 240L250 244A30 30 0 0 1 190 244Z', 200, 204),
    ...SEVEN.map((_, i) => reg('panel' + (i + 1), i + 1, panel(i), f((+rib(i, 0.88) + +rib(i + 1, 0.88)) / 2), 136)),
    drop('drop1', 58, 224), drop('drop2', 128, 252), drop('drop3', 304, 228), drop('drop4', 354, 258),
  ],
  ink: dot(200, 22, 5) + twinkle([[354, 40]]),
};

/* ----- 9. 무지개 케이크: 일곱 층 케이크 ----- */

const rb9: ArtPage = {
  id: 'rb9', name: '무지개 케이크', en: 'rainbow cake', cost: 4,
  key: NINE,
  regions: [
    reg('bg', SKY, BG, 36, 150),
    ell('plate', PINK, 200, 264, 174, 22, 0, [342, 266]),
    ...SEVEN.map((_, i) => box('layer' + (i + 1), i + 1, 82, 76 + i * 27, 236, 27, 5)),
    box('cream', PINK, 74, 52, 252, 28, 14, [126, 66]),
    cir('cherry', 1, 200, 36, 17),
    reg('heart1', 1, put(HEART, 46, 78, 1.05), 46, 76),
    reg('heart2', 1, put(HEART, 354, 78, 1.05), 354, 76),
  ],
  ink: line('M204 20Q208 11 218 12') + line('M160 62L168 68M236 60L244 66M282 68L290 62M192 70L200 64'),
};

/* ----- 10. 무지개 나비: 날개에 가로 줄무늬 일곱 줄 ----- */

const WING = 'M200 100C176 20 66 2 44 50C24 92 50 136 94 148C52 160 38 214 66 252C98 290 184 262 200 214'; // 왼쪽 날개 둘레 (위 가운데 → 아래 가운데)
const BUTTERFLY = WING + rev(mir(WING)).replace(/^M[-\d. ]+/, '') + 'Z';
const SH = 35.6;
const rb10: ArtPage = {
  id: 'rb10', name: '무지개 나비', en: 'rainbow butterfly', cost: 5,
  key: NINE,
  regions: [
    ...SEVEN.map((_, i) => reg('stripe' + (i + 1), i + 1, R(24, f(22 + i * SH), 352, SH, 0), [110, 76, 82, 142, 100, 100, 122][i], f(22 + (i + 0.5) * SH + (i === 0 ? 4 : i === 6 ? -3 : 0)))),
    reg('bg', SKY, hole(BUTTERFLY), 200, 270),
    ell('body', PINK, 200, 158, 16, 80, 0, [200, 190]),
    cir('head', PINK, 200, 72, 23, [200, 62]),
  ],
  ink: line('M192 52C188 34 180 24 166 22M208 52C212 34 220 24 234 22') + dot(166, 22, 4.5) + dot(234, 22, 4.5)
    + eye(192, 72, 3.4) + eye(208, 72, 3.4) + smile(200, 80, 6, 5) + line('M185 130Q200 137 215 130M184.5 160Q200 167 215.5 160M186 190Q200 197 214 190'),
};

/* ----- 11. 무지개 꽃: 꽃잎 일곱 장이 일곱 색 ----- */

const FX = 200, FY = 116;
const petal = (i: number, d: number) => { const a = (Math.PI * 2 * i) / 7 - Math.PI / 2; return [f(FX + Math.cos(a) * d), f(FY + Math.sin(a) * d)] as [number, number]; };
const rb11: ArtPage = {
  id: 'rb11', name: '무지개 꽃', en: 'rainbow flower', cost: 5,
  key: NINE,
  regions: [
    reg('bg', SKY, BG, 36, 140),
    cir('sun', 3, 52, 54, 24),
    reg('cloud', PINK, put(CLOUD, 338, 62, 0.95), 338, 66),
    reg('ground', 4, 'M8 262Q200 240 392 262L392 272Q392 292 372 292L28 292Q8 292 8 272Z', 60, 276),
    box('stem', 4, 189, 150, 22, 122, 11, [200, 258]),
    reg('leafL', 4, 'M192 246C150 248 116 224 108 196C150 188 186 210 192 236Z', 146, 220),
    reg('leafR', 4, mir('M192 246C150 248 116 224 108 196C150 188 186 210 192 236Z'), 254, 220),
    ...SEVEN.map((_, i) => cir('petal' + (i + 1), i + 1, ...petal(i, 56), 37, petal(i, 70))),
    cir('center', PINK, FX, FY, 33, [FX, FY - 17]),
  ],
  ink: rays(52, 54, 30, 39, 8, Math.PI / 8) + eye(189, 116, 4.2) + eye(211, 116, 4.2) + smile(200, 125, 9, 8)
    + line('M150 204Q168 210 184 226M250 204Q232 210 216 226'),
};

/* ----- 12. 무지개 달팽이: 등딱지가 동글동글 무지개 ----- */

const SX = 152, SY = 148;
/** 등딱지 고리의 반지름 (바깥에서 안으로) */
const RINGS = [124, 103, 82, 62, 42, 18];
const rb12: ArtPage = {
  id: 'rb12', name: '무지개 달팽이', en: 'rainbow snail', cost: 5,
  key: NINE,
  regions: [
    reg('bg', SKY, BG, 300, 30),
    reg('body', 7, 'M36 278Q30 256 58 254L286 254C300 232 306 196 338 190C372 186 386 212 374 236C366 252 368 266 374 276Q376 288 362 288L50 288Q38 288 36 278Z', 300, 271),
    ...RINGS.map((r, i) => { const a = rad(i % 2 ? 180 : 90), m = (r + (RINGS[i + 1] ?? 0)) / 2; return cir('ring' + (i + 1), i + 1, SX, SY, r, i < 5 ? [f(SX + m * Math.cos(a)), f(SY - m * Math.sin(a))] : undefined); }),
    reg('heart', PINK, put(HEART, 300, 96, 1.3), 300, 94),
    reg('flower', PINK, bloom(40, 226, 14), 40, 226),
  ],
  ink: line('M330 192L322 158M352 190L360 156') + `<circle cx="321" cy="150" r="9" fill="#fff"/><circle cx="361" cy="148" r="9" fill="#fff"/>` + eye(322, 151, 4.5) + eye(362, 149, 4.5)
    + smile(352, 228, 9, 7) + `<circle cx="40" cy="226" r="5.5"/>` + twinkle([[250, 40], [366, 70]]),
};

/** 무지개 그림 12장 (첫 장은 처음부터 있다) */
export const RAINBOW_PAGES: ArtPage[] = [rb1, rb2, rb3, rb4, rb5, rb6, rb7, rb8, rb9, rb10, rb11, rb12];
