// 색칠 그림 — 꽃과 나무 7장(튤립·해바라기·사과나무·버섯·선인장·꽃다발·화분). 모두 이 앱을 위해 새로 그린 것(400×300).
// 칸은 큼직하게(좁은 쪽이 30쯤), 눈·입·잎맥·가시 같은 작은 것은 칠하지 않는 선(ink)으로 그린다.
// 점검: npx tsx scripts/art-check.ts src/village/art-pages-flower.ts

import { f, put, FLAME, bloom, BG, ground, reg, cir, ell, box, eye, smile, line, dot, rays, type ArtPage, type ArtRegion } from './art-kit';

/* ----- 이 파일에서만 쓰는 도구 ----- */

/** (0,0)을 가운데로 그린 모양을 키우고, 돌리고(시계 방향), 옮긴다 (M·L·C·Q만 쓴 길) */
const tf = (tpl: string, cx: number, cy: number, s = 1, rot = 0) => {
  const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  return tpl.replace(/(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)/g, (_, xs: string, ys: string) => {
    const x = +xs * s, y = +ys * s;
    return `${f(cx + x * c - y * sn)} ${f(cy + x * sn + y * c)}`;
  });
};
/** 반짝 (선) */
const twinkle = (pts: number[][], r = 7) => pts.map(([x, y]) => `<path d="M${x} ${y - r}L${x} ${y + r}M${x - r} ${y}L${x + r} ${y}"/>`).join('');
const blob = (cx: number, cy: number, rx: number, ry: number) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="currentColor" stroke="none"/>`;
const ring = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
/** 풀 포기 (선): 밑동 (x, y) */
const grass = (pts: number[][]) => line(pts.map(([x, y]) => `M${x - 6} ${y}L${x - 8} ${y - 9}M${x} ${y}L${x} ${y - 12}M${x + 6} ${y}L${x + 8} ${y - 9}`).join(''));

/** 잎: 밑동이 (0,0), 끝이 위쪽 (0,-90). 갸름한 잎과 넓은 잎 */
const LEAF = 'M0 0C-22 -25 -20 -60 0 -90C20 -60 22 -25 0 0Z';
const BROAD = 'M0 0C-30 -22 -26 -62 0 -90C26 -62 30 -22 0 0Z';
/** 잎 한 장: 밑동 (x, y)에서 rot만큼 기울어 뻗는다. 숫자는 잎 길이의 t 지점에 적는다 */
const leaf = (id: string, n: number, x: number, y: number, rot: number, s = 1, t = 0.5, tpl = LEAF): ArtRegion => {
  const a = (rot * Math.PI) / 180;
  return reg(id, n, tf(tpl, x, y, s, rot), f(x + Math.sin(a) * 90 * s * t), f(y - Math.cos(a) * 90 * s * t));
};
/** 잎맥 (선) */
const vein = (x: number, y: number, rot: number, s = 1) => line(tf('M0 -14L0 -66', x, y, s, rot));

/** 튤립 꽃송이 (가운데가 (0,0), 폭 72 · 높이 82) */
const TULIP = 'M-36 -36Q-20 -30 -16 -14Q-8 -34 0 -42Q8 -34 16 -14Q20 -30 36 -36C40 0 28 40 0 40C-28 40 -40 0 -36 -36Z';
/** 튤립 꽃잎 금 (선) */
const tulipLines = (cx: number, cy: number, s = 1, rot = 0) => line(tf('M-16 -14Q-22 16 -6 38', cx, cy, s, rot) + tf('M16 -14Q22 16 6 38', cx, cy, s, rot));

/** 나비 (날개 두 칸 + 몸통 선) */
const butterflyWings = (n: number, cx: number, cy: number): ArtRegion[] => [ell('wingL', n, cx - 18, cy - 4, 17, 25, -32), ell('wingR', n, cx + 18, cy - 4, 17, 25, 32)];
const butterflyInk = (cx: number, cy: number) => blob(cx, cy + 2, 4.5, 17)
  + line(`M${cx - 2} ${cy - 13}Q${cx - 3} ${cy - 24} ${cx - 10} ${cy - 29}M${cx + 2} ${cy - 13}Q${cx + 3} ${cy - 24} ${cx + 10} ${cy - 29}`)
  + dot(cx - 11, cy - 30, 2.6) + dot(cx + 11, cy - 30, 2.6)
  + line(`M${cx - 8} ${cy + 1}Q${cx - 20} ${cy - 2} ${cx - 30} ${cy + 3}M${cx + 8} ${cy + 1}Q${cx + 20} ${cy - 2} ${cx + 30} ${cy + 3}`);

/* ----- 1. 튤립: 세 송이 나란히 ----- */

const TULIP_X = [88, 200, 312];
const tulips: ArtPage = {
  id: 'flo1', name: '튤립', en: 'tulips', cost: 2,
  key: ['pink', 'purple', 'yellow', 'green', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 140, 36),
    cir('sun', 3, 56, 56, 25),
    box('stemL', 4, 77, 166, 22, 108, 8, [88, 198]),
    box('stemC', 4, 189, 128, 22, 146, 8, [200, 168]),
    box('stemR', 4, 301, 166, 22, 108, 8, [312, 198]),
    reg('ground', 5, ground(246, 236), 144, 276),
    ...TULIP_X.flatMap((x, i) => [leaf(`leaf${i + 1}a`, 4, x - 3, 264, -30), leaf(`leaf${i + 1}b`, 4, x + 3, 264, 30)]),
    reg('tulipL', 1, put(TULIP, 88, 136), 88, 140),
    reg('tulipC', 2, put(TULIP, 200, 92, 1.15), 200, 83),
    reg('tulipR', 3, put(TULIP, 312, 136), 312, 140),
    ...butterflyWings(1, 336, 60),
  ],
  ink: rays(56, 56, 32, 42, 8, Math.PI / 8)
    + tulipLines(88, 136) + tulipLines(200, 92, 1.15) + tulipLines(312, 136)
    + eye(190, 104, 4.5) + eye(210, 104, 4.5) + smile(200, 112, 7, 6)
    + TULIP_X.map((x) => vein(x - 3, 264, -30) + vein(x + 3, 264, 30)).join('')
    + butterflyInk(336, 60)
    + line('M250 40Q258 32 266 40Q274 32 282 40'),
};

/* ----- 2. 해바라기: 큰 꽃 한 송이와 꿀벌 ----- */

/** 뾰족한 꽃잎 (꽃 가운데가 (0,0), 위쪽으로 뻗는다) */
const PETAL = 'M0 -24C-32 -40 -26 -66 0 -88C26 -66 32 -40 0 -24Z';
const sunPetal = (i: number): ArtRegion => {
  const a = (i * Math.PI) / 4;
  return reg('petal' + (i + 1), i % 2 ? 2 : 3, tf(PETAL, 160, 108, 1, i * 45), f(160 + Math.sin(a) * 62), f(108 - Math.cos(a) * 62));
};

const sunflower: ArtPage = {
  id: 'flo2', name: '해바라기', en: 'sunflower', cost: 2,
  key: ['brown', 'orange', 'yellow', 'green', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    cir('sun', 3, 340, 56, 26),
    box('stem', 4, 149, 180, 22, 96, 8, [160, 212]),
    reg('ground', 5, ground(250, 240), 60, 276),
    leaf('leafL', 4, 152, 234, -68, 1.05, 0.5, BROAD), leaf('leafR', 4, 168, 242, 68, 1.05, 0.5, BROAD),
    // 뒤쪽 꽃잎(주황) 넉 장을 먼저, 앞쪽 꽃잎(노랑) 넉 장을 나중에
    ...[1, 3, 5, 7].map(sunPetal), ...[0, 2, 4, 6].map(sunPetal),
    cir('center', 1, 160, 108, 40, [160, 128]),
    ell('bee', 3, 304, 164, 28, 21),
  ],
  ink: rays(340, 56, 33, 43, 8, Math.PI / 8)
    + eye(148, 100, 5) + eye(172, 100, 5) + smile(160, 108, 8, 7)
    + [[160, 78], [142, 84], [178, 84], [132, 98], [188, 98]].map(([x, y]) => dot(x, y, 2.4)).join('')
    + vein(152, 234, -68, 1.05) + vein(168, 242, 68, 1.05)
    + line('M292 146L292 182M306 143L306 185') + eye(320, 160, 3.6) + smile(320, 169, 5, 4) + line('M276 164L267 164')
    + `<ellipse cx="292" cy="130" rx="10" ry="15" transform="rotate(-20 292 130)"/><ellipse cx="314" cy="129" rx="10" ry="15" transform="rotate(20 314 129)"/>`
    + dot(262, 178, 2.2) + dot(254, 190, 2.2) + dot(250, 204, 2.2)
    + grass([[56, 262], [300, 262], [352, 256]]),
};

/* ----- 3. 사과나무: 풍경 ----- */

const APPLES = [[140, 126], [184, 64], [262, 74], [292, 138], [214, 148]];
const appleInk = (x: number, y: number, r = 17) => line(`M${x} ${y - r + 3}Q${x + 1} ${y - r - 5} ${x + 7} ${y - r - 8}`) + line(`M${x - 9} ${y - 3}Q${x - 9} ${y - 9} ${x - 3} ${y - 10}`);

const appleTree: ArtPage = {
  id: 'flo3', name: '사과나무', en: 'apple tree', cost: 3,
  key: ['green', 'brown', 'red', 'yellow', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 130),
    cir('sun', 4, 54, 54, 26),
    reg('ground', 5, ground(248, 238), 140, 276),
    reg('trunk', 2, 'M192 170L228 170L232 236Q236 260 252 268L168 268Q184 260 188 236Z', 210, 246),
    reg('crown', 1, 'M130 180C88 182 72 140 100 118C76 84 110 46 148 58C160 20 230 14 250 46C292 30 336 66 316 108C350 128 332 184 288 180C272 200 230 198 210 182C190 198 146 200 130 180Z', 212, 104),
    ...APPLES.map(([x, y], i) => cir('apple' + (i + 1), 3, x, y, 17)),
    cir('basketApple1', 3, 52, 214, 20, [52, 207]), cir('basketApple2', 3, 88, 214, 20, [88, 207]),
    reg('basket', 2, 'M26 224L114 224L104 268Q102 278 92 278L48 278Q38 278 36 268Z', 70, 258),
    cir('fallen', 3, 338, 250, 19),
  ],
  ink: rays(54, 54, 33, 43, 8, Math.PI / 8)
    + APPLES.map(([x, y]) => appleInk(x, y)).join('') + appleInk(338, 250, 19)
    + line('M52 198Q53 190 59 187M88 198Q89 190 95 187')
    + eye(201, 208, 4) + eye(219, 208, 4) + smile(210, 216, 6, 5)
    + line('M32 240L108 240M52 240L55 276M70 240L70 277M88 240L85 276')
    + line('M118 150Q126 142 134 150M160 100Q168 92 176 100M250 120Q258 112 266 120M256 164Q264 156 272 164M296 90Q302 84 308 90')
    + line('M336 52Q344 44 352 52Q360 44 368 52')
    + grass([[144, 262], [290, 264]]),
};

/* ----- 4. 버섯: 큰 버섯·작은 버섯과 달팽이 ----- */

const mushrooms: ArtPage = {
  id: 'flo4', name: '버섯', en: 'mushrooms', cost: 3,
  key: ['red', 'peach', 'purple', 'pink', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 36),
    reg('ground', 5, ground(244, 232), 374, 264),
    leaf('leafL', 5, 36, 112, 50, 0.9), leaf('leafR', 5, 374, 112, -55, 0.9),
    reg('bigStem', 2, 'M144 160L208 160C208 200 222 228 222 250Q222 268 204 268L148 268Q130 268 130 250C130 228 144 200 144 160Z', 176, 246),
    reg('bigCap', 1, 'M76 152C76 62 276 62 276 152Q276 170 256 170L96 170Q76 170 76 152Z', 176, 148),
    cir('spot1', 2, 124, 130, 16), cir('spot2', 2, 176, 104, 16), cir('spot3', 2, 228, 130, 16),
    reg('medStem', 2, 'M312 202L348 202C348 226 356 242 356 254Q356 268 342 268L318 268Q304 268 304 254C304 242 312 226 312 202Z', 330, 252),
    reg('medCap', 3, 'M274 196C274 136 386 136 386 196Q386 210 372 210L288 210Q274 210 274 196Z', 330, 194),
    reg('smallStem', 2, 'M244 236L272 236L277 262Q277 272 267 272L249 272Q239 272 239 262Z', 258, 257),
    reg('smallCap', 4, 'M226 232C226 192 290 192 290 232Q290 242 280 242L236 242Q226 242 226 232Z', 258, 224),
    reg('snail', 2, 'M114 270L42 270Q20 270 20 250L20 230Q20 214 35 214Q50 214 50 230L50 244L104 250Q118 256 114 270Z', 35, 246),
    cir('shell', 4, 78, 236, 25, [78, 236]),
  ],
  ink: eye(164, 204, 5) + eye(188, 204, 5) + smile(176, 213, 8, 7)
    + eye(323, 226, 3.6) + eye(337, 226, 3.6) + smile(330, 233, 5, 4)
    + ring(300, 186, 7) + ring(330, 164, 9) + ring(360, 186, 7)
    + ring(242, 224, 4) + ring(260, 208, 5) + ring(277, 226, 4)
    + line('M28 216L22 200M42 216L48 200') + dot(21, 197, 4) + dot(49, 197, 4) + smile(35, 226, 5, 4)
    + line('M94 248Q62 258 60 234Q60 216 80 218Q94 222 90 238Q84 248 74 240')
    + vein(36, 112, 50, 0.9) + vein(374, 112, -55, 0.9)
    + grass([[236, 260], [290, 268], [122, 262]])
    + twinkle([[150, 40], [250, 52], [44, 160]], 6),
};

/* ----- 5. 선인장: 사막 ----- */

/** 가시 (선): 작은 V 모양 */
const spines = (pts: number[][]) => line(pts.map(([x, y]) => `M${x - 4} ${y - 4}L${x} ${y}L${x + 4} ${y - 4}`).join(''));

const cactus: ArtPage = {
  id: 'flo5', name: '선인장', en: 'cactus', cost: 4,
  key: ['green', 'lime', 'pink', 'yellow', 'peach', 'sky'],
  regions: [
    reg('bg', 6, BG, 130, 40),
    cir('sun', 4, 58, 56, 26),
    reg('armL', 1, 'M186 196L144 196Q112 196 112 164L112 128Q112 112 128 112Q144 112 144 128L144 164L186 164Z', 128, 152),
    reg('armR', 1, 'M238 166L280 166Q312 166 312 134L312 100Q312 84 296 84Q280 84 280 100L280 134L238 134Z', 296, 128),
    box('body', 1, 180, 72, 64, 204, 32, [212, 196]),
    reg('flowerTop', 3, bloom(212, 58, 18), 212, 58),
    reg('flowerArm', 3, bloom(296, 74, 16), 296, 74),
    reg('ground', 5, ground(246, 234), 150, 274),
    ell('barrel', 2, 352, 234, 32, 30, 0, [352, 244]),
    reg('barrelFlower', 3, bloom(352, 196, 15), 352, 196),
    ell('pad2', 2, 36, 186, 17, 22, -15, [36, 184]),
    ell('pad1', 2, 60, 232, 27, 34, 0, [60, 240]),
    reg('padFlower', 3, bloom(82, 192, 15), 82, 192),
  ],
  ink: rays(58, 56, 33, 43, 8, Math.PI / 8)
    + eye(200, 124, 5) + eye(224, 124, 5) + smile(212, 133, 8, 7)
    + ring(212, 58, 5) + ring(296, 74, 4.5) + ring(352, 196, 4) + ring(82, 192, 4)
    + spines([[194, 102], [230, 102], [212, 160], [194, 226], [230, 226], [128, 132], [128, 178], [164, 184], [296, 104], [296, 150], [260, 154]])
    + line('M340 210Q330 234 340 258M364 210Q374 234 364 258')
    + spines([[50, 222], [70, 222], [60, 258], [36, 176]])
    + line('M96 262Q108 256 120 262M262 266Q274 260 286 266') + dot(140, 256, 2.2) + dot(300, 252, 2.2) + dot(248, 280, 2.2)
    + line('M330 44Q338 36 346 44Q354 36 362 44'),
};

/* ----- 6. 꽃다발: 종이에 싸서 리본으로 묶은 꽃 ----- */

const bouquet: ArtPage = {
  id: 'flo6', name: '꽃다발', en: 'bouquet', cost: 4,
  key: ['pink', 'purple', 'yellow', 'green', 'peach', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    leaf('leafSideL', 4, 128, 166, -75, 1, 0.55), leaf('leafSideR', 4, 272, 166, 75, 1, 0.55),
    leaf('leafTopL', 4, 180, 112, -38, 1.1, 0.64), leaf('leafTopR', 4, 220, 112, 38, 1.1, 0.64),
    reg('tulipL', 3, tf(TULIP, 84, 96, 0.72, -25), 84, 96), reg('tulipR', 3, tf(TULIP, 316, 96, 0.72, 25), 316, 96),
    reg('flowerTop', 2, bloom(200, 80, 24), 200, 53.4), cir('centerTop', 3, 200, 80, 14.5),
    reg('flowerL', 1, bloom(146, 124, 24), 146, 97.4), cir('centerL', 3, 146, 124, 14.5),
    reg('flowerR', 1, bloom(254, 124, 24), 254, 97.4), cir('centerR', 3, 254, 124, 14.5),
    reg('wrap', 5, 'M100 142Q200 170 300 142L216 270Q200 286 184 270Z', 200, 184),
    reg('bowL', 2, 'M194 222C170 190 132 194 132 222C132 250 170 254 194 222Z', 158, 222),
    reg('bowR', 2, 'M206 222C230 190 268 194 268 222C268 250 230 254 206 222Z', 242, 222),
    cir('knot', 1, 200, 222, 14.5),
  ],
  ink: tulipLines(84, 96, 0.72, -25) + tulipLines(316, 96, 0.72, 25)
    + line('M96.2 122.1Q102 136 112 145M303.8 122.1Q298 136 288 145')
    + vein(128, 166, -75) + vein(272, 166, 75) + line(tf('M0 -40L0 -72', 180, 112, 1.1, -38) + tf('M0 -40L0 -72', 220, 112, 1.1, 38))
    + line('M192 234Q184 254 170 262M208 234Q216 254 230 262')
    + line('M148 222Q160 214 172 222M228 222Q240 214 252 222')
    + twinkle([[52, 214], [348, 214], [70, 262], [330, 262], [340, 44]], 7),
};

/* ----- 7. 화분: 꽃 화분·새싹 화분과 물뿌리개 ----- */

const flowerpot: ArtPage = {
  id: 'flo7', name: '화분', en: 'flowerpot', cost: 5,
  key: ['orange', 'pink', 'yellow', 'green', 'purple', 'sky'],
  regions: [
    reg('bg', 6, BG, 262, 40),
    cir('sun', 3, 54, 54, 24),
    reg('table', 5, 'M8 238L392 238L392 272Q392 292 372 292L28 292Q8 292 8 272Z', 250, 274),
    ell('sproutL', 4, 40, 166, 24, 15, 25), ell('sproutR', 4, 84, 166, 24, 15, -25),
    reg('smallPot', 2, 'M32 218L92 218L86 264Q85 272 77 272L47 272Q39 272 38 264Z', 62, 250),
    box('smallRim', 3, 24, 196, 76, 28, 9),
    box('stem', 4, 159, 96, 22, 84, 4, [170, 128]),
    leaf('leafL', 4, 170, 170, -58, 0.95, 0.55, BROAD), leaf('leafR', 4, 170, 170, 58, 0.95, 0.55, BROAD),
    reg('flower', 2, bloom(170, 72, 26), 170, 43.2), cir('center', 3, 170, 72, 15),
    reg('bigPot', 1, 'M122 196L218 196L206 262Q204 274 192 274L148 274Q136 274 134 262Z', 170, 256),
    box('bigRim', 1, 112, 170, 116, 30, 10),
    reg('can', 2, 'M304 188L352 188Q364 188 364 200L364 248Q364 260 352 260L304 260Q292 260 292 248L292 246.4L255.9 181.4L248.9 185.3L243.1 174.8L269.3 160.2L275.1 170.7L268.1 174.6L292 217.7L292 200Q292 188 304 188Z', 328, 232),
    ...butterflyWings(5, 330, 82),
  ],
  ink: rays(54, 54, 31, 40, 8, Math.PI / 8)
    + eye(156, 220, 5) + eye(184, 220, 5) + smile(170, 229, 8, 7)
    + ring(170, 72, 6)
    + vein(170, 170, -58, 0.95) + vein(170, 170, 58, 0.95)
    + line('M62 196L62 176') + line('M40 240L48 232L56 240L64 232L72 240L80 232L86 240')
    + line('M364 204C392 204 392 244 364 244')
    + line(put('M0 8C-14 -3 -11 -11 -5 -11C-2 -11 0 -8 0 -6C0 -8 2 -11 5 -11C11 -11 14 -3 0 8Z', 328, 208, 1.1))
    + line(put(FLAME, 238, 194, 0.5) + put(FLAME, 230, 212, 0.5) + put(FLAME, 244, 214, 0.5))
    + butterflyInk(330, 84)
    + line('M24 262Q40 272 56 262M100 262Q116 272 132 262M226 262Q242 272 258 262M300 270Q316 280 332 270M352 266Q366 276 380 266'),
};

/** 꽃과 나무 그림 */
export const FLOWER_PAGES: ArtPage[] = [tulips, sunflower, appleTree, mushrooms, cactus, bouquet, flowerpot];
