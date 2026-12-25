// 색칠 그림 — 먹을 것 9장(도넛·수박·막대사탕·사과·바나나·포도·피자·햄버거·쿠키와 우유). 모두 이 앱을 위해 새로 그린 것(400×300).
// 칸은 큼직하게(좁은 쪽이 30쯤), 눈·씨·뿌린 가루·무늬 같은 작은 것은 칠하지 않는 선(ink)으로 그린다.
// 점검: npx tsx scripts/art-check.ts src/village/art-pages-food.ts

import { f, put, HEART, CLOUD, star, BG, ground, reg, cir, ell, box, pair, eye, smile, line, dot, rays, type ArtPage, type ArtRegion } from './art-kit';

/* ----- 이 파일에서만 쓰는 도구 ----- */

/** (0,0)을 가운데로 그린 모양을 키우고, 돌리고(시계 방향), 옮긴다 (M·L·C·Q만 쓴 길) */
const tf = (tpl: string, cx: number, cy: number, s = 1, rot = 0) => {
  const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  return tpl.replace(/(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)/g, (_, xs: string, ys: string) => {
    const x = +xs * s, y = +ys * s;
    return `${f(cx + x * c - y * sn)} ${f(cy + x * sn + y * c)}`;
  });
};
/** 점 하나를 tf와 같은 방식으로 옮긴다 */
const tfPt = (x: number, y: number, cx: number, cy: number, s = 1, rot = 0): [number, number] => {
  const [a, b] = tf(`${x} ${y}`, cx, cy, s, rot).split(' ').map(Number);
  return [a, b];
};
/** 반짝 (선) */
const twinkle = (pts: number[][], r = 7) => pts.map(([x, y]) => `<path d="M${x} ${y - r}L${x} ${y + r}M${x - r} ${y}L${x + r} ${y}"/>`).join('');
const blob = (cx: number, cy: number, rx: number, ry: number, rot = 0) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="currentColor" stroke="none"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
/** 속이 빈 타원 (선) */
const ring = (cx: number, cy: number, rx: number, ry: number, rot = 0) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
/** 각도(도)와 거리로 점 찍기 */
const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => [f(cx + Math.cos((deg * Math.PI) / 180) * r), f(cy + Math.sin((deg * Math.PI) / 180) * r)];

/* ----- 1. 도넛 ----- */

/** 가장자리가 물결치는 둥근 덩어리 (설탕옷). 물결 n개, inner: 들어간 곳의 깊이(0~1) */
const wavy = (cx: number, cy: number, rx: number, ry: number, n: number, inner: number, from = 0) => {
  const m = n * 2;
  const P = Array.from({ length: m }, (_, i) => {
    const a = (Math.PI * i) / n + from, k = i % 2 ? inner : 1;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  const mid = (i: number) => { const p = P[i % m], q = P[(i + 1) % m]; return `${f((p[0] + q[0]) / 2)} ${f((p[1] + q[1]) / 2)}`; };
  return `M${mid(m - 1)}` + P.map((p, i) => `Q${f(p[0])} ${f(p[1])} ${mid(i)}`).join('') + 'Z';
};
/** 뿌린 가루 (짧은 선) */
const sprinkles = (pts: number[][]) => line(pts.map(([x, y, dx, dy]) => `M${x - dx} ${y - dy}L${x + dx} ${y + dy}`).join(''));

const donut: ArtPage = {
  id: 'food1', name: '도넛', en: 'donut', cost: 0,
  key: ['pink', 'peach', 'purple', 'yellow', 'sky'],
  regions: [
    reg('bg', 5, BG, 34, 150),
    reg('heart1', 3, put(HEART, 58, 64, 1.15), 58, 62),
    reg('heart2', 3, put(HEART, 342, 244, 1.15), 342, 242),
    reg('star1', 4, star(342, 62, 28), 342, 64),
    reg('star2', 4, star(58, 242, 28), 58, 244),
    ell('dough', 2, 200, 152, 130, 118, 0, [200, 251]),
    reg('icing', 1, wavy(200, 146, 118, 108, 8, 0.72, Math.PI / 8), 200, 204),
    ell('hole', 5, 200, 144, 37, 31),
  ],
  ink: line('M132 122Q138 92 170 80')
    + sprinkles([[236, 90, 5, 4], [266, 122, 6, -2], [266, 166, -3, 6], [238, 198, 6, -3], [164, 202, 4, 5], [142, 172, -5, 4], [128, 148, 6, 2], [204, 92, -6, 1],
      [250, 146, 2, 6], [152, 118, 2, -6], [226, 222, 6, 1], [286, 144, -4, 5], [174, 64, 6, 2], [230, 64, -5, 3], [112, 176, 3, 6]])
    + twinkle([[110, 34], [300, 268], [28, 104], [372, 190]], 6),
};

/* ----- 2. 수박 ----- */

/** 아래로 둥근 반달 (윗변이 곧다) */
const halfMoon = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}L${cx + r} ${cy}A${r} ${r} 0 0 1 ${cx - r} ${cy}Z`;
const seed = (x: number, y: number, rot = 0) => blob(x, y, 3.2, 5.4, rot);

const watermelon: ArtPage = {
  id: 'food2', name: '수박', en: 'watermelon', cost: 2,
  key: ['red', 'green', 'lime', 'pink', 'yellow', 'sky'],
  regions: [
    reg('bg', 6, BG, 30, 172),
    cir('sun', 5, 60, 52, 24),
    reg('cloud', 4, put(CLOUD, 334, 54, 0.95), 334, 56),
    reg('heartL', 4, put(HEART, 50, 250, 1.1), 50, 248),
    reg('heartR', 4, put(HEART, 350, 250, 1.1), 350, 248),
    reg('rind', 2, halfMoon(200, 100, 158), 200, 244),
    reg('pith', 3, halfMoon(200, 100, 130), 200, 217),
    reg('flesh', 1, halfMoon(200, 100, 104), 200, 122),
    cir('cheekL', 4, 146, 156, 15), cir('cheekR', 4, 254, 156, 15),
  ],
  ink: rays(60, 52, 31, 40, 8, Math.PI / 8)
    + eye(174, 140, 6.5) + eye(226, 140, 6.5) + smile(200, 154, 12, 11)
    + seed(150, 120, 12) + seed(250, 120, -12) + seed(118, 126, 20) + seed(282, 126, -20) + seed(172, 182, 10) + seed(228, 182, -10) + seed(200, 190)
    + twinkle([[250, 42], [140, 46]], 6),
};

/* ----- 3. 막대사탕 ----- */

/** 돌돌 말린 사탕의 한 쪽 (n쪽 가운데 i번째) */
const swirl = (id: string, num: number, cx: number, cy: number, r: number, i: number, n = 6): ArtRegion => {
  const a0 = (Math.PI * 2 * i) / n - Math.PI / 2, a1 = a0 + (Math.PI * 2) / n, tw = 0.6;
  const P = (a: number, q: number) => `${f(cx + Math.cos(a) * q)} ${f(cy + Math.sin(a) * q)}`;
  const d = `M${cx} ${cy}Q${P(a0 - tw, r * 0.5)} ${P(a0, r)}A${r} ${r} 0 0 1 ${P(a1, r)}Q${P(a1 - tw, r * 0.5)} ${cx} ${cy}Z`;
  return reg(id, num, d, f(cx + Math.cos(a0 + 0.27) * r * 0.66), f(cy + Math.sin(a0 + 0.27) * r * 0.66));
};

const lollipop: ArtPage = {
  id: 'food3', name: '막대사탕', en: 'lollipop', cost: 2,
  key: ['pink', 'purple', 'yellow', 'red', 'gray', 'sky'],
  regions: [
    reg('bg', 6, BG, 34, 150),
    reg('star', 3, star(58, 66, 28), 58, 68),
    reg('heart', 4, put(HEART, 342, 66, 1.2), 342, 64),
    ell('candyL', 2, 62, 244, 27, 21), ell('candyR', 1, 338, 244, 27, 21),
    box('stick', 5, 186, 186, 28, 100, 10, [200, 266]),
    ...[1, 2, 3, 1, 2, 3].map((num, i) => swirl('swirl' + (i + 1), num, 200, 112, 90, i)),
    ...pair('bow', 4, 'M194 224L146 196Q134 192 134 205L134 243Q134 256 146 252Z', 156, 224),
    cir('knot', 4, 200, 224, 15),
  ],
  ink: line('M35 244L18 232L18 256ZM89 244L106 232L106 256ZM311 244L294 232L294 256ZM365 244L382 232L382 256Z')
    + line('M47 232Q52 244 47 256M77 232Q72 244 77 256M323 232Q328 244 323 256M353 232Q348 244 353 256')
    + line('M146 212L158 218M254 212L242 218')
    + twinkle([[92, 132], [308, 132], [112, 36], [288, 30], [120, 276], [280, 276]], 6),
};

/* ----- 4. 사과 ----- */

/** 사과 몸통 (가운데 0,0 · 너비 92 · 높이 80쯤) */
const APPLE = 'M0 -28C18 -46 48 -36 46 -2C44 30 20 44 0 36C-20 44 -44 30 -46 -2C-48 -36 -18 -46 0 -28Z';

const apple: ArtPage = {
  id: 'food4', name: '사과', en: 'apple', cost: 3,
  key: ['red', 'lime', 'green', 'brown', 'pink', 'sky'],
  regions: [
    reg('bg', 6, BG, 34, 150),
    reg('ground', 3, ground(244, 236), 40, 272),
    reg('heart', 5, put(HEART, 318, 76, 1.25), 318, 74),
    reg('apple', 1, put(APPLE, 150, 168, 2.1), 150, 222),
    reg('stem', 4, 'M140 122C138 98 142 74 153 54L177 64C168 82 164 100 164 122Q152 130 140 122Z', 154, 92),
    ell('leaf', 3, 208, 72, 38, 19, -22),
    cir('cheekL', 5, 98, 190, 15), cir('cheekR', 5, 202, 190, 15),
    reg('apple2', 2, put(APPLE, 322, 208, 1.2), 322, 236),
    ell('leaf2', 3, 351, 151, 27, 15, -22),
  ],
  ink: eye(122, 164, 7) + eye(178, 164, 7) + smile(150, 180, 13, 12)
    + line('M82 152Q86 126 106 112') + line('M178 84L236 60')
    + line('M322 176Q322 162 330 152') + line('M332 158L372 143')
    + line('M300 204Q306 198 312 204M332 204Q338 198 344 204') + smile(322, 212, 7, 6)
    + twinkle([[50, 60], [88, 34], [40, 112], [262, 38]], 6)
    + line('M250 266Q258 258 266 266M40 256Q48 248 56 256'),
};

/* ----- 5. 바나나 ----- */

/** 바나나 하나 (꼭지가 0,0 · 아래로 길이 196 · 왼쪽으로 통통하게 휜다) */
const BANANA = 'M-12 0C-96 36 -104 150 -22 196L-4 196C-46 140 -34 56 16 10Z';
const BX = 210, BY = 50, BS = 1.08;
const bananaOne = (id: string, rot: number): ArtRegion => reg(id, 1, tf(BANANA, BX, BY, BS, rot), ...tfPt(-50, 142, BX, BY, BS, rot));
const bananaTip = (rot: number) => line(tf('M-36 180L-12 184', BX, BY, BS, rot));
const BROT = [22, -27, -3];

const banana: ArtPage = {
  id: 'food5', name: '바나나', en: 'banana', cost: 3,
  key: ['yellow', 'brown', 'pink', 'purple', 'sky'],
  regions: [
    reg('bg', 5, BG, 34, 150),
    reg('heart1', 3, put(HEART, 52, 62, 1.15), 52, 60),
    reg('heart2', 3, put(HEART, 354, 254, 1.05), 354, 252),
    reg('star1', 4, star(344, 66, 28), 344, 68),
    reg('star2', 4, star(56, 248, 28), 56, 250),
    bananaOne('bananaL', BROT[0]), bananaOne('bananaR', BROT[1]), bananaOne('bananaM', BROT[2]),
    reg('cap', 2, 'M192 22Q210 14 228 22L240 62Q210 82 180 62Z', 210, 44),
  ],
  ink: BROT.map(bananaTip).join('')
    + eye(...tfPt(-66, 88, BX, BY, BS, BROT[2]), 5) + eye(...tfPt(-40, 90, BX, BY, BS, BROT[2]), 5)
    + smile(...tfPt(-53, 102, BX, BY, BS, BROT[2]), 8, 7)
    + line('M198 32L222 32')
    + twinkle([[120, 36], [330, 150], [300, 36], [150, 276], [280, 270]], 6),
};

/* ----- 6. 포도 ----- */

/** 포도알 자리: 네 줄(4·3·2·1) */
const GRAPES = [[125, 112], [175, 112], [225, 112], [275, 112], [150, 156], [200, 156], [250, 156], [175, 200], [225, 200], [200, 244]];
const LOOSE = [[76, 220], [54, 254], [96, 254]];

const grapes: ArtPage = {
  id: 'food6', name: '포도', en: 'grapes', cost: 4,
  key: ['purple', 'green', 'brown', 'lime', 'pink', 'sky'],
  regions: [
    reg('bg', 6, BG, 34, 120),
    reg('heart', 5, put(HEART, 340, 232, 1.2), 340, 230),
    box('stem', 3, 186, 24, 28, 76, 10, [200, 52]),
    reg('leaf', 2, 'M214 78C204 60 216 40 236 42C240 22 268 14 282 30C304 22 326 38 320 58C336 70 328 92 308 92C280 100 240 98 214 78Z', 270, 54),
    ...GRAPES.map(([x, y], i) => cir('grape' + (i + 1), 1, x, y, 27)),
    ...LOOSE.map(([x, y], i) => cir('loose' + (i + 1), 4, x, y, 21)),
  ],
  ink: [...GRAPES.map((g) => [...g, 27]), ...LOOSE.map((g) => [...g, 21])]
    .map(([x, y, r]) => `M${f(x - r * 0.62)} ${f(y - r * 0.2)}Q${f(x - r * 0.52)} ${f(y - r * 0.6)} ${f(x - r * 0.1)} ${f(y - r * 0.68)}`).map(line).join('')
    + line('M222 78L250 62M300 78L308 62M252 40L256 30')
    + line('M186 56C150 60 132 40 150 30C164 24 170 44 156 44')
    + twinkle([[60, 60], [70, 150], [344, 140], [316, 276], [130, 272]], 6),
};

/* ----- 7. 피자 ----- */

/** 부채꼴 (각도는 도, 오른쪽이 0 · 시계 방향) */
const sector = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = polar(cx, cy, r, a0), q = polar(cx, cy, r, a1);
  return `M${cx} ${cy}L${p[0]} ${p[1]}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${q[0]} ${q[1]}Z`;
};
const PZ = [150, 156], SL = [210, 156];
const PEP = [60, 120, 180, 240, 300].map((a) => polar(PZ[0], PZ[1], 64, a));

const pizza: ArtPage = {
  id: 'food7', name: '피자', en: 'pizza', cost: 4,
  key: ['yellow', 'orange', 'red', 'pink', 'purple', 'sky'],
  regions: [
    reg('bg', 6, BG, 300, 36),
    reg('heart', 4, put(HEART, 346, 54, 1.15), 346, 52),
    reg('star', 5, star(346, 256, 28), 346, 258),
    reg('crust', 2, sector(PZ[0], PZ[1], 124, 30, 330), 39, 156),
    reg('cheese', 1, sector(PZ[0], PZ[1], 98, 30, 330), 126, 156),
    ...PEP.map(([x, y], i) => cir('pep' + (i + 1), 3, x, y, 17)),
    reg('sliceCrust', 2, sector(SL[0], SL[1], 124, -30, 30), 321, 156),
    reg('sliceCheese', 1, sector(SL[0], SL[1], 98, -30, 30), 243, 156),
    cir('slicePep', 3, 278, 156, 17),
  ],
  ink: line([90, 150, 210, 270].map((a) => { const p = polar(PZ[0], PZ[1], 26, a), q = polar(PZ[0], PZ[1], 98, a); return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`; }).join(''))
    + [60, 120, 240, 300].map((a) => polar(PZ[0], PZ[1], 34, a)).concat([[292, 182], [292, 130]]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5"/>`).join('')
    + line([75, 105, 165, 195, 255, 285].map((a) => { const [x, y] = polar(PZ[0], PZ[1], 86, a); return `M${f(x - 6)} ${f(y + 3)}Q${x} ${f(y - 6)} ${f(x + 6)} ${f(y + 3)}`; }).join('') + 'M250 138Q256 132 262 140')
    + twinkle([[40, 40], [40, 272], [270, 52], [268, 262]], 6),
};

/* ----- 8. 햄버거 ----- */

const burger: ArtPage = {
  id: 'food8', name: '햄버거', en: 'hamburger', cost: 5,
  key: ['orange', 'green', 'red', 'yellow', 'brown', 'sky'],
  regions: [
    reg('bg', 6, BG, 352, 121),
    reg('heart', 3, put(HEART, 48, 74, 1.15), 48, 72),
    reg('star', 4, star(352, 70, 28), 352, 72),
    reg('drink', 1, 'M24 184L72 184L66 264Q65 272 57 272L39 272Q31 272 30 264Z', 48, 238),
    reg('fries', 4, 'M328 216L328 170Q328 162 336 162L340 162L341 152Q342 146 349 146L355 146Q361 146 362 152L363 160L368 160Q376 160 376 168L376 216Z', 352, 186),
    reg('friesCup', 3, 'M324 210L380 210L374 264Q373 272 365 272L339 272Q331 272 330 264Z', 352, 242),
    reg('bunBottom', 1, 'M104 236L296 236L296 256Q296 276 276 276L124 276Q104 276 104 256Z', 200, 260),
    box('patty', 5, 96, 194, 208, 48, 22, [200, 222]),
    reg('cheese', 4, 'M100 178L300 178L300 200L272 200L250 224L228 200L176 200L154 222L132 200L100 200Z', 250, 200),
    box('tomato', 3, 104, 146, 192, 38, 14, [168, 167]),
    reg('lettuce', 2, 'M92 130Q92 116 106 116L294 116Q308 116 308 130Q310 150 296 148Q280 164 264 150Q248 164 232 150Q216 164 200 150Q184 164 168 150Q152 164 136 150Q120 164 104 148Q90 150 92 130Z', 216, 142),
    reg('bunTop', 1, 'M100 118C100 4 300 4 300 118Q300 128 290 128L110 128Q100 128 100 118Z', 132, 104),
  ],
  ink: eye(172, 84, 6.5) + eye(228, 84, 6.5) + smile(200, 96, 12, 11)
    + ring(200, 48, 6, 3.5) + ring(160, 56, 6, 3.5, -20) + ring(240, 56, 6, 3.5, 20) + ring(130, 78, 6, 3.5, -40) + ring(270, 78, 6, 3.5, 40)
    + line('M20 184L76 184M52 184L58 148L76 142') + line('M27 206L69 206')
    + line('M340 164L340 206M364 162L364 206M352 148L352 170')
    + twinkle([[92, 44], [308, 40], [48, 124]], 6),
};

/* ----- 9. 쿠키와 우유 ----- */

const chip = (x: number, y: number, rot = 0) => blob(x, y, 6, 4.6, rot);

const cookies: ArtPage = {
  id: 'food9', name: '쿠키와 우유', en: 'cookies and milk', cost: 5,
  key: ['brown', 'pink', 'red', 'purple', 'yellow', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 40),
    reg('table', 4, ground(232, 226), 40, 272),
    reg('star', 5, star(346, 62, 28), 346, 64),
    reg('heart', 3, put(HEART, 46, 50, 0.95), 46, 48),
    reg('glass', 6, 'M54 84L146 84L138 244Q137 256 125 256L75 256Q63 256 62 244Z', 80, 108),
    reg('milk', 2, 'M56.2 130L143.8 130L138 244Q137 256 125 256L75 256Q63 256 62 244Z', 80, 198),
    reg('straw', 3, 'M100 204L116 30L142 32L126 206Z', 126, 104),
    ell('plate', 5, 266, 246, 120, 23, 0, [346, 249]),
    cir('cookie1', 1, 228, 136, 50, [228, 104]),
    cir('cookie2', 1, 314, 170, 44, [330, 152]),
    reg('cookie3', 2, put(HEART, 264, 214, 1.7), 264, 208),
  ],
  ink: eye(210, 132, 6) + eye(246, 132, 6) + smile(228, 144, 10, 9)
    + chip(196, 112, -20) + chip(262, 112, 20) + chip(190, 150, 10) + chip(266, 152, -10) + chip(228, 170)
    + chip(300, 150, -15) + chip(336, 178, 20) + chip(304, 184, 10) + chip(342, 146, 0)
    + sprinkles([[240, 198, 4, 3], [286, 196, -4, 3], [250, 222, 4, -2], [280, 220, 3, 4], [264, 234, 4, 0]])
    + line('M103.6 166L129.6 168M106.6 132L132.6 134M110 98L136 100M113 64L139 66')
    + line('M70 142L74 226') + line('M66 96L68 116')
    + twinkle([[180, 50], [290, 92], [372, 130], [30, 150]], 6),
};

/** 먹을 것 그림 (첫 장이 대표 그림) */
export const FOOD_PAGES: ArtPage[] = [donut, watermelon, lollipop, apple, banana, grapes, pizza, burger, cookies];
