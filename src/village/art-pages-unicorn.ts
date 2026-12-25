// 색칠 공부: 유니콘 그림 12장. 모두 이 앱을 위해 새로 그린 것(400×300).
// 그리는 규칙은 art-pages.ts와 같다(칸 = regions, 칠하지 않는 선 = ink). 점검: npx tsx scripts/art-check.ts src/village/art-pages-unicorn.ts

import { f, C, E, R, put, HEART, CLOUD, star, bloom, mir, BG, ground, reg, cir, ell, eye, smile, line, dot, rays, type ArtPage, type ArtRegion } from './art-kit';

/* ----- 옮기고·키우고·뒤집고·돌려서 그리는 도구 ----- */

interface Tf { x?: number; y?: number; s?: number; flip?: boolean; rot?: number }
interface Kit {
  pt: (x: number, y: number) => [number, number];
  d: (path: string) => string;
  r: (id: string, n: number, path: string, ax: number, ay: number) => ArtRegion;
  c: (id: string, n: number, cx: number, cy: number, rad: number, at?: [number, number]) => ArtRegion;
  e: (id: string, n: number, cx: number, cy: number, rx: number, ry: number, rot?: number, at?: [number, number]) => ArtRegion;
  ln: (path: string) => string;
  eye: (x: number, y: number, rad?: number) => string;
  dot: (x: number, y: number, rad?: number) => string;
  sub: (t: Tf) => Kit;
}
/** 길과 점을 옮기는 틀. 안쪽 변환부터 차례로: 뒤집기(x=0 기준) → 키우기 → 돌리기(시계 방향, 도) → 옮기기 */
const kit = (...chain: Tf[]): Kit => {
  const raw = (x: number, y: number): [number, number] => {
    for (const t of chain) {
      const s = t.s ?? 1, a = ((t.rot ?? 0) * Math.PI) / 180;
      const X = (t.flip ? -x : x) * s, Y = y * s;
      x = (t.x ?? 0) + X * Math.cos(a) - Y * Math.sin(a);
      y = (t.y ?? 0) + X * Math.sin(a) + Y * Math.cos(a);
    }
    return [x, y];
  };
  const pt = (x: number, y: number): [number, number] => { const p = raw(x, y); return [f(p[0]), f(p[1])]; };
  const sc = chain.reduce((m, t) => m * (t.s ?? 1), 1);
  const d = (path: string) => path.replace(/([MLCQAZ])([^MLCQAZ]*)/g, (_, c: string, rest: string) => {
    if (c === 'Z') return 'Z';
    const v = (rest.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    const out: number[] = [];
    if (c === 'A') {
      for (let i = 0; i + 6 < v.length; i += 7) {
        let rot = v[i + 2], sweep = v[i + 4];
        for (const t of chain) { if (t.flip) { rot = -rot; sweep = 1 - sweep; } rot += t.rot ?? 0; }
        out.push(f(v[i] * sc), f(v[i + 1] * sc), f(rot), v[i + 3], sweep, ...pt(v[i + 5], v[i + 6]));
      }
    } else for (let i = 0; i + 1 < v.length; i += 2) out.push(...pt(v[i], v[i + 1]));
    return c + out.join(' ');
  });
  const r = (id: string, n: number, path: string, ax: number, ay: number) => reg(id, n, d(path), ...pt(ax, ay));
  return {
    pt, d, r,
    c: (id, n, cx, cy, rad, at) => r(id, n, C(cx, cy, rad), ...(at ?? [cx, cy])),
    e: (id, n, cx, cy, rx, ry, rot = 0, at) => r(id, n, E(cx, cy, rx, ry, rot), ...(at ?? [cx, cy])),
    ln: (path) => line(d(path)),
    eye: (x, y, rad = 5.5) => eye(...pt(x, y), f(rad * sc)),
    dot: (x, y, rad = 2.6) => dot(...pt(x, y), f(rad * sc)),
    sub: (t) => kit(t, ...chain),
  };
};
const ID = kit();

/** 끝이 둥근 막대 (다리·팔) */
const cap = (x1: number, y1: number, x2: number, y2: number, w: number) => {
  const L = Math.hypot(x2 - x1, y2 - y1), h = w / 2, nx = (-(y2 - y1) / L) * h, ny = ((x2 - x1) / L) * h;
  return `M${f(x1 + nx)} ${f(y1 + ny)}L${f(x2 + nx)} ${f(y2 + ny)}A${h} ${h} 0 0 0 ${f(x2 - nx)} ${f(y2 - ny)}L${f(x1 - nx)} ${f(y1 - ny)}A${h} ${h} 0 0 0 ${f(x1 + nx)} ${f(y1 + ny)}Z`;
};
/** 굽은 띠 (긴 갈기): 곡선 [x0,y0, x1,y1, x2,y2, x3,y3]을 따라 굵기가 w0 → w1로 바뀐다. 끝은 둥글게 */
const ribbon = (p: number[], w0: number, w1: number, n = 16) => {
  const L: string[] = [], B: string[] = [];
  let tip = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6];
    const y = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7];
    const dx = 3 * u * u * (p[2] - p[0]) + 6 * u * t * (p[4] - p[2]) + 3 * t * t * (p[6] - p[4]);
    const dy = 3 * u * u * (p[3] - p[1]) + 6 * u * t * (p[5] - p[3]) + 3 * t * t * (p[7] - p[5]);
    const len = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2, nx = (-dy / len) * w, ny = (dx / len) * w;
    L.push(`${f(x + nx)} ${f(y + ny)}`);
    B.unshift(`${f(x - nx)} ${f(y - ny)}`);
    if (i === n) tip = `${f(x + (dx / len) * w * 1.6)} ${f(y + (dy / len) * w * 1.6)}`;
  }
  return `M${L.join('L')}Q${tip} ${B.join('L')}Z`;
};
/** 초승달: 큰 동그라미(cx, cy, r1)에서 (cx+dx, cy+dy)의 동그라미(r2)를 파낸 모양 */
const crescent = (cx: number, cy: number, r1: number, dx: number, dy: number, r2: number) => {
  const dd = Math.hypot(dx, dy), a = (r1 * r1 - r2 * r2 + dd * dd) / (2 * dd), h = Math.sqrt(r1 * r1 - a * a);
  const mx = cx + (a * dx) / dd, my = cy + (a * dy) / dd;
  const p1 = [f(mx - (h * dy) / dd), f(my + (h * dx) / dd)], p2 = [f(mx + (h * dy) / dd), f(my - (h * dx) / dd)];
  return `M${p1[0]} ${p1[1]}A${r1} ${r1} 0 1 1 ${p2[0]} ${p2[1]}A${r2} ${r2} 0 ${a > dd ? 1 : 0} 0 ${p1[0]} ${p1[1]}Z`;
};
/** 반짝이 (+ 모양 선) */
const twinkle = (pts: number[][], r = 6) => pts.map(([x, y]) => `<path d="M${x} ${y - r}L${x} ${y + r}M${x - r} ${y}L${x + r} ${y}"/>`).join('');

/* ----- 옆에서 본 유니콘 머리: 머리 가운데가 (0,0), 오른쪽을 본다 ----- */

interface HeadN { skin: number; horn: number; bang: number; muzzle: number; cheek?: number }
const headSide = (k: Kit, n: HeadN, o: { sleep?: boolean; ear?: number } = {}) => {
  const e = o.ear ?? 1, ex = -36 - 10 * (e - 1), ey = -56 - 16 * (e - 1);
  const regions: ArtRegion[] = [
    k.r('horn', n.horn, 'M18 -104Q24 -108 28 -100L48 -34L-12 -30Z', 21, -66),
    k.e('ear', n.skin, ex, ey, 16 * e, 30 * e, -20, [ex - 5 * e, ey - 12 * e]),
    k.e('head', n.skin, 0, 0, 56, 48, 0, [-28, 0]),
    k.r('bang', n.bang, 'M-44 -16C-56 -60 -10 -74 10 -52C30 -58 48 -38 42 -14C18 -30 -14 -32 -44 -16Z', -6, -46),
    k.e('muzzle', n.muzzle, 44, 20, 30, 24, 0, [46, 14]),
    ...(n.cheek ? [k.c('cheek', n.cheek, -8, 24, 13)] : []),
  ];
  const ink = (o.sleep ? k.ln('M5 -5Q14 5 23 -5M7 0L3 6M14 2L14 9M21 0L25 6') : k.eye(14, -4, 7) + k.ln('M5 -10L-3 -15M8 -14L3 -21'))
    + k.ln('M11 -80L35 -75M3 -60L41 -55') + k.ln(`M${ex - 7 * e} ${ey - 18 * e}L${ex - 2 * e} ${ey}`)
    + k.dot(61, 14) + k.ln('M42 30Q52 38 62 29');
  return { regions, ink };
};

/* ----- 옆에서 본 유니콘 온몸 (오른쪽을 본다. 몸 가운데가 (176,196)쯤, 발이 y=274) ----- */

type Part = [id: string, path: string, ax: number, ay: number];
interface PonyN extends HeadN { mane: number[]; tail: number }
interface PonyO { tail: [string, number, number]; legs: Part[]; hs?: number; hx?: number; hy?: number; mid?: ArtRegion[]; top?: ArtRegion[]; ear?: number; bodyAt?: [number, number] }
const BODY = 'M94 198C90 162 120 148 158 150C190 151 210 146 226 118L296 134C296 162 278 188 258 204C256 232 228 244 172 244C122 244 96 228 94 198Z';
const LUMPS = [[228, 100, 28, 216, 98], [218, 140, 28, 211, 136], [210, 178, 24, 210, 180]];
const pony = (k: Kit, n: PonyN, o: PonyO) => {
  const hx = o.hx ?? 286, hy = o.hy ?? 118, mx = hx - 286, my = hy - 118;
  const h = headSide(k.sub({ x: hx, y: hy, s: o.hs ?? 1 }), n, o);
  return {
    regions: [
      k.r('tail', n.tail, ...o.tail),
      ...o.legs.map(([id, path, ax, ay]) => k.r(id, n.skin, path, ax, ay)),
      k.r('body', n.skin, BODY, o.bodyAt?.[0] ?? 150, o.bodyAt?.[1] ?? 198),
      ...(o.mid ?? []),
      ...n.mane.map((m, i) => k.c('mane' + (i + 1), m, LUMPS[i][0] + mx, LUMPS[i][1] + my, LUMPS[i][2], [LUMPS[i][3] + mx, LUMPS[i][4] + my])),
      ...(o.top ?? []),
      ...h.regions,
    ],
    ink: h.ink,
  };
};
const TAIL_DOWN: [string, number, number] = ['M100 186C66 158 32 186 42 226C48 250 76 262 102 250C84 244 72 230 78 212C82 198 98 194 110 202Z', 58, 214];
const TAIL_FLOW: [string, number, number] = ['M102 186C76 176 62 150 30 142C34 158 40 168 50 178C36 180 26 188 22 200C52 208 84 212 110 204Z', 66, 188];
const LEGS_STAND: Part[] = [
  ['legB2', R(142, 214, 28, 54, 12), 156, 254], ['legF2', R(228, 208, 28, 60, 12), 242, 252],
  ['legB1', R(106, 214, 32, 60, 14), 122, 258], ['legF1', R(194, 214, 32, 60, 14), 210, 258],
];
const HOOVES_STAND = 'M108 263L136 263M196 263L224 263M144 258L168 258M230 258L254 258';

/* ----- 1. 서 있는 유니콘 ----- */

const p1 = pony(ID, { skin: 1, horn: 3, bang: 2, muzzle: 6, mane: [2, 3, 2], tail: 2 }, { tail: TAIL_DOWN, legs: LEGS_STAND, hs: 0.95 });
const uni1: ArtPage = {
  id: 'uni1', name: '서 있는 유니콘', en: 'standing unicorn', cost: 0,
  key: ['pink', 'purple', 'yellow', 'sky', 'lime', 'peach'],
  regions: [
    reg('bg', 4, BG, 36, 150),
    reg('ground', 5, ground(248, 236), 330, 272),
    reg('heart', 2, put(HEART, 62, 72, 1.15), 62, 70),
    reg('star', 3, star(142, 62, 27), 142, 64),
    ...p1.regions,
  ],
  ink: p1.ink + line(HOOVES_STAND) + twinkle([[196, 40], [100, 124], [352, 204]]) + line('M40 270L46 258L52 270M352 268L358 256L364 268'),
};

/* ----- 2. 날개 달린 유니콘 ----- */

const K2 = kit({ flip: true, x: 400, y: -4 });
const p2 = pony(K2, { skin: 1, horn: 3, bang: 2, muzzle: 5, mane: [2, 3, 2], tail: 2 }, {
  tail: TAIL_FLOW, hs: 0.92,
  legs: [['legB', cap(124, 224, 70, 246, 32), 76, 244], ['legF', cap(236, 220, 292, 232, 32), 284, 230]],
  top: [K2.r('wing', 5, 'M204 172C200 124 168 84 110 56Q98 54 100 66C102 84 110 98 122 110Q100 106 92 114Q88 122 96 130C104 140 114 146 126 150Q110 152 106 160Q104 170 116 174C146 184 178 184 204 172Z', 158, 140)],
});
const uni2: ArtPage = {
  id: 'uni2', name: '날개 달린 유니콘', en: 'flying unicorn', cost: 2,
  key: ['purple', 'pink', 'yellow', 'sky', 'peach'],
  regions: [
    reg('bg', 4, BG, 36, 150),
    reg('cloud1', 2, put(CLOUD, 70, 260, 1.1), 70, 262),
    reg('cloud2', 2, put(CLOUD, 206, 266, 0.95), 206, 268),
    reg('cloud3', 2, put(CLOUD, 334, 262, 1.05), 342, 272),
    reg('star', 3, star(354, 60, 26), 354, 62),
    ...p2.regions,
  ],
  ink: p2.ink + K2.ln('M122 110C146 120 166 138 178 156M126 150C144 152 158 158 170 166') + twinkle([[236, 30], [30, 150], [372, 130]]),
};

/* ----- 3. 잠자는 아기 유니콘 ----- */

const K3 = kit({ flip: true, x: 400, y: 16 });
const h3 = headSide(K3.sub({ x: 264, y: 186 }), { skin: 1, horn: 3, bang: 2, muzzle: 6, cheek: 6 }, { sleep: true });
const uni3: ArtPage = {
  id: 'uni3', name: '잠자는 아기 유니콘', en: 'sleeping baby unicorn', cost: 2,
  key: ['pink', 'purple', 'yellow', 'blue', 'sky', 'peach'],
  regions: [
    reg('bg', 4, BG, 36, 150),
    reg('moon', 3, crescent(326, 76, 40, 20, -14, 31), 304, 84),
    reg('star1', 3, star(52, 58, 26), 52, 60),
    reg('star2', 3, star(254, 40, 24), 254, 42),
    reg('cloud', 5, 'M56 288C14 288 10 240 46 232C40 204 84 192 106 214L296 214C314 186 360 196 356 232C392 240 388 288 346 288Z', 222, 276),
    K3.r('tail', 2, 'M96 196C62 178 30 198 30 230C30 252 52 262 72 254C86 248 92 238 104 234Z', 58, 224),
    K3.e('body', 1, 170, 198, 94, 46, 0, [150, 212]),
    K3.r('leg', 1, cap(212, 242, 302, 246, 30), 298, 247),
    K3.c('mane1', 2, 206, 166, 30, [192, 164]),
    K3.c('mane2', 3, 196, 206, 28, [188, 210]),
    ...h3.regions,
  ],
  ink: h3.ink + K3.ln('M112 228C108 198 150 188 160 218') + K3.ln('M306 240L306 252')
    + line('M200 122L212 122L200 136L212 136M216 92L232 92L216 110L232 110M234 62L252 62L234 82L252 82')
    + twinkle([[150, 40], [364, 160], [28, 130]]),
};

/* ----- 4. 하트를 안은 유니콘 (앞모습) ----- */

const uni4: ArtPage = {
  id: 'uni4', name: '하트를 안은 유니콘', en: 'unicorn with a heart', cost: 3,
  key: ['peach', 'pink', 'purple', 'yellow', 'sky', 'lime'],
  regions: [
    reg('bg', 5, BG, 36, 36),
    reg('ground', 6, ground(246, 238), 60, 274),
    cir('maneL1', 2, 112, 112, 34, [96, 104]), cir('maneL2', 3, 106, 170, 30, [92, 172]),
    cir('maneR1', 3, 288, 112, 34, [304, 104]), cir('maneR2', 2, 294, 170, 30, [308, 172]),
    ell('earL', 1, 146, 62, 18, 34, -24, [140, 48]), ell('earR', 1, 254, 62, 18, 34, 24, [260, 48]),
    reg('horn', 4, 'M200 12Q204 12 206 18L228 78L172 78L194 18Q196 12 200 12Z', 200, 48),
    ell('body', 1, 200, 232, 64, 52, 0, [200, 270]),
    ell('head', 1, 200, 130, 84, 68, 0, [200, 114]),
    reg('bang', 3, 'M144 106C136 64 184 48 206 68C232 56 260 76 256 104C238 88 216 86 200 94C184 86 164 92 144 106Z', 190, 76),
    ell('muzzle', 2, 200, 168, 38, 24, 0, [200, 162]),
    reg('heart', 2, put(HEART, 200, 226, 1.4), 200, 222),
    reg('armL', 1, cap(152, 206, 172, 236, 30), 162, 221), reg('armR', 1, cap(248, 206, 228, 236, 30), 238, 221),
    ell('footL', 3, 140, 268, 26, 19), ell('footR', 3, 260, 268, 26, 19),
  ],
  ink: eye(164, 128, 8) + eye(236, 128, 8) + line('M152 118L144 112M156 114L150 106M248 118L256 112M244 114L250 106')
    + dot(190, 166, 2.8) + dot(210, 166, 2.8) + smile(200, 174, 9, 7)
    + line('M190 34L212 40M184 56L218 62') + line('M144 44L150 70M256 44L250 70')
    + twinkle([[56, 60], [344, 60], [350, 222], [48, 216]]),
};

/* ----- 5. 무지개 아래 유니콘 (앉은 옆모습) ----- */

const K5 = kit({ flip: true, s: 0.78, x: 172, y: 157 });
const h5 = headSide(K5, { skin: 5, horn: 2, bang: 6, muzzle: 6 }, { ear: 1.25 });
const arch = (rx1: number, ry1: number, rx2: number, ry2: number) => `M${200 - rx1} 250A${rx1} ${ry1} 0 0 1 ${200 + rx1} 250L${200 + rx2} 250A${rx2} ${ry2} 0 0 0 ${200 - rx2} 250Z`;
const uni5: ArtPage = {
  id: 'uni5', name: '무지개 아래 유니콘', en: 'unicorn under a rainbow', cost: 3,
  key: ['red', 'yellow', 'green', 'sky', 'purple', 'pink'],
  regions: [
    reg('bg', 4, BG, 30, 40),
    reg('band1', 1, arch(188, 236, 156, 204), 200, 30),
    reg('band2', 2, arch(156, 204, 124, 172), 200, 62),
    reg('band3', 3, arch(124, 172, 92, 140), 250, 112),
    reg('ground', 3, ground(246, 238), 36, 278),
    reg('cloudL', 6, put(CLOUD, 62, 240, 0.98), 62, 242),
    reg('cloudR', 6, put(CLOUD, 338, 240, 0.98), 338, 242),
    K5.r('tail', 6, 'M-70 110C-108 78 -150 104 -146 140C-144 162 -122 172 -104 160C-116 152 -116 136 -106 130C-98 126 -88 130 -80 140Z', -124, 120),
    K5.r('body', 5, 'M-34 16C-74 40 -98 92 -86 134C-80 152 -52 158 -10 158L34 158C46 130 48 88 36 36Z', -16, 84),
    K5.r('hind', 5, 'M-82 134C-82 104 -52 94 -30 104C-12 112 -6 130 -10 142L26 142Q42 144 42 158L-62 158Q-82 154 -82 134Z', -46, 130),
    K5.r('legF', 5, cap(20, 60, 24, 140, 32), 22, 112),
    K5.c('mane1', 6, -58, -18, 30, [-72, -20]),
    K5.c('mane2', 2, -68, 28, 29, [-76, 32]),
    ...h5.regions,
  ],
  ink: h5.ink + K5.ln('M8 146L40 146') + twinkle([[40, 80], [360, 80]]),
};

/* ----- 6. 유니콘 공주 (왕관을 쓴 옆얼굴) ----- */

const K6c = kit({ x: 206, y: 62, rot: -10 });
const uni6: ArtPage = {
  id: 'uni6', name: '유니콘 공주', en: 'unicorn princess', cost: 3,
  key: ['pink', 'purple', 'sky', 'yellow', 'peach', 'red'],
  regions: [
    reg('bg', 5, BG, 368, 150),
    reg('lock1', 2, ribbon([172, 78, 70, 44, 96, 190, 40, 252], 52, 28), 82, 132),
    reg('lock2', 3, ribbon([160, 106, 84, 100, 130, 210, 84, 270], 50, 28), 102, 165),
    reg('lock3', 2, ribbon([160, 146, 110, 160, 160, 240, 138, 264], 46, 28), 134, 206),
    reg('neck', 1, 'M172 198C166 236 170 264 160 290L288 290C278 262 286 240 298 228Z', 236, 264),
    reg('horn', 4, 'M276 12Q281 10 284 16L298 108L240 96Z', 274, 62),
    ell('ear', 1, 160, 92, 18, 36, -32, [152, 78]),
    ell('head', 1, 228, 160, 92, 80, 0, [200, 164]),
    ell('muzzle', 5, 304, 198, 46, 38, 0, [306, 188]),
    cir('cheek', 5, 236, 208, 17),
    K6c.r('crown', 4, 'M-34 22L-40 -22L-20 -4L0 -30L20 -4L40 -22L34 22Z', 0, 8),
    reg('flower', 6, bloom(150, 138, 21), 150, 138),
    reg('heart', 6, put(HEART, 346, 60, 1.15), 346, 58),
    reg('star', 4, star(352, 264, 25), 352, 266),
  ],
  ink: eye(254, 150, 10) + line('M242 138L232 130M248 134L242 124') + dot(332, 188, 3.2) + line('M296 222Q312 232 328 220')
    + line('M262 44L290 50M254 72L294 80') + line('M150 70L160 100') + `<circle cx="150" cy="138" r="8"/>`
    + K6c.dot(-20, 10, 3.4) + K6c.dot(0, 8, 3.4) + K6c.dot(20, 10, 3.4)
    + line('M184 250Q238 276 284 250') + twinkle([[40, 40], [310, 30], [372, 204]]),
};

/* ----- 7. 유니콘과 컵케이크 ----- */

const h7 = headSide(ID.sub({ x: 140, y: 124 }), { skin: 1, horn: 3, bang: 2, muzzle: 5, cheek: 5 });
const uni7: ArtPage = {
  id: 'uni7', name: '유니콘과 컵케이크', en: 'unicorn and cupcake', cost: 4,
  key: ['pink', 'purple', 'yellow', 'sky', 'peach', 'red'],
  regions: [
    reg('bg', 4, BG, 232, 120),
    reg('table', 2, ground(258, 258), 222, 276),
    reg('neck', 1, 'M94 150C72 190 62 226 58 258L192 258C194 220 182 190 162 168Z', 124, 226),
    cir('mane1', 2, 80, 106, 30, [66, 104]), cir('mane2', 3, 66, 152, 30, [58, 150]), cir('mane3', 2, 60, 200, 28, [56, 204]),
    ...h7.regions,
    reg('wrapper', 2, 'M258 200L354 200L340 252Q338 258 332 258L280 258Q274 258 272 252Z', 306, 238),
    ell('tier1', 1, 306, 192, 62, 26, 0, [306, 202]),
    ell('tier2', 5, 306, 158, 48, 25, 0, [306, 168]),
    ell('tier3', 1, 306, 126, 33, 23, 0, [306, 131]),
    cir('cherry', 6, 306, 90, 17),
    reg('heart', 6, put(HEART, 240, 62, 1.1), 240, 60),
  ],
  ink: h7.ink + line('M310 74Q314 60 326 60') + line('M282 222L286 254M306 222L306 256M330 222L326 254')
    + line('M270 190L278 186M336 186L344 192M290 156L296 150M322 160L330 156M300 120L306 124') + twinkle([[366, 60], [226, 150], [372, 150]]),
};

/* ----- 8. 꽃밭의 유니콘 ----- */

const K8 = kit({ x: -191, y: -150 }, { flip: true, s: 0.86, x: 214, y: 158 });
const p8 = pony(K8, { skin: 1, horn: 3, bang: 2, muzzle: 6, mane: [2, 6], tail: 2 }, {
  tail: TAIL_DOWN, hs: 0.95, ear: 1.2,
  legs: [
    ['legB2', R(140, 214, 34, 64, 13), 157, 260], ['legF2', R(212, 208, 34, 70, 13), 229, 260],
    ['legB1', R(100, 214, 36, 70, 14), 118, 264], ['legF1', cap(228, 216, 280, 236, 36), 274, 234],
  ],
});
const face = (x: number, y: number) => eye(x - 7, y - 2, 3) + eye(x + 7, y - 2, 3) + smile(x, y + 4, 5, 4);
const uni8: ArtPage = {
  id: 'uni8', name: '꽃밭의 유니콘', en: 'unicorn in the flowers', cost: 4,
  key: ['purple', 'pink', 'yellow', 'sky', 'lime', 'peach'],
  regions: [
    reg('bg', 4, BG, 36, 36),
    reg('ground', 5, ground(240, 230), 200, 280),
    ...p8.regions,
    reg('flower1', 2, bloom(44, 244, 20), 44, 244),
    reg('flower2', 3, bloom(98, 262, 17), 98, 262),
    reg('flower3', 3, bloom(360, 258, 18), 360, 258),
  ],
  ink: p8.ink + K8.ln('M102 273L134 273M142 268L172 268M214 268L244 268') + face(44, 244) + face(98, 262) + face(360, 258)
    + twinkle([[300, 50], [40, 110]]),
};

/* ----- 9. 달리는 유니콘 (밤하늘) ----- */

const K9 = kit({ y: -8 });
const p9 = pony(K9, { skin: 1, horn: 3, bang: 2, muzzle: 5, mane: [2, 6], tail: 2 }, {
  tail: TAIL_FLOW, hs: 0.9,
  legs: [
    ['legB2', cap(118, 218, 62, 240, 28), 70, 237], ['legF2', cap(244, 212, 306, 214, 28), 298, 214],
    ['legB1', cap(130, 228, 88, 268, 32), 94, 262], ['legF1', cap(232, 226, 282, 256, 32), 276, 252],
  ],
});
const uni9: ArtPage = {
  id: 'uni9', name: '달리는 유니콘', en: 'running unicorn', cost: 4,
  key: ['pink', 'purple', 'yellow', 'blue', 'peach', 'sky'],
  regions: [
    reg('bg', 4, BG, 372, 40),
    cir('moon', 3, 62, 64, 36),
    reg('star1', 3, star(152, 50, 25), 152, 52),
    reg('star2', 3, star(346, 240, 27), 346, 242),
    reg('star3', 3, star(178, 262, 24), 178, 264),
    ...p9.regions,
  ],
  ink: p9.ink + line('M48 52Q52 46 58 48M70 76Q76 74 78 80M44 76L46 80') + twinkle([[210, 30], [364, 150], [30, 244], [262, 274], [120, 100]]),
};

/* ----- 10. 구름 위의 성 ----- */

const ROOF_L = 'M76 136Q70 136 74 131L110 84Q114 79 118 84L154 131Q158 136 152 136Z';
const uni10: ArtPage = {
  id: 'uni10', name: '구름 위의 성', en: 'castle in the clouds', cost: 5,
  key: ['pink', 'purple', 'yellow', 'sky', 'peach', 'red'],
  regions: [
    reg('bg', 4, BG, 36, 150),
    reg('heart', 6, put(HEART, 56, 72, 1.15), 56, 70),
    reg('star', 3, star(346, 66, 27), 346, 68),
    reg('towerC', 1, R(160, 96, 80, 150, 6), 176, 116),
    reg('wall', 5, R(128, 164, 144, 84, 6), 162, 200),
    reg('towerL', 1, R(84, 132, 60, 116, 6), 114, 206),
    reg('towerR', 1, R(256, 132, 60, 116, 6), 286, 206),
    reg('roofC', 2, 'M152 100Q146 100 150 95L196 48Q200 44 204 48L250 95Q254 100 248 100Z', 200, 80),
    reg('roofL', 2, ROOF_L, 114, 116),
    reg('roofR', 2, mir(ROOF_L), 286, 116),
    reg('flag', 6, 'M202 12L248 12L238 26L248 40L202 40Z', 220, 26),
    reg('door', 2, 'M180 248L180 214Q180 192 200 192Q220 192 220 214L220 248Z', 200, 214),
    cir('winC', 3, 200, 134, 15), cir('winL', 3, 114, 170, 14), cir('winR', 3, 286, 170, 14),
    reg('cloud', 1, 'M8 262C8 238 36 226 58 238C70 214 112 212 126 234C142 218 178 220 190 238C204 220 244 220 256 238C270 214 316 212 330 236C354 224 392 238 392 262L392 272Q392 292 372 292L28 292Q8 292 8 272Z', 200, 268),
  ],
  ink: line('M200 46L200 10') + line('M200 119L200 149M185 134L215 134M114 156L114 184M100 170L128 170M286 156L286 184M272 170L300 170')
    + line('M138 178L152 178M146 192L160 192M240 178L254 178M248 192L262 192') + dot(212, 222, 3) + twinkle([[130, 40], [290, 40], [40, 180], [364, 170]]),
};

/* ----- 11. 회전목마 ----- */

const K11 = kit({ x: -176, y: -196 }, { s: 0.82, x: 192, y: 194 });
const p11 = pony(K11, { skin: 1, horn: 3, bang: 2, muzzle: 5, mane: [2, 6], tail: 2 }, {
  tail: TAIL_DOWN, hx: 290, hy: 146, ear: 1.1,
  legs: [['legB', cap(126, 226, 84, 258, 36), 90, 254], ['legF', cap(234, 222, 286, 244, 36), 278, 241]],
  bodyAt: [122, 204],
  mid: [K11.r('saddle', 6, 'M146 144C160 136 194 136 208 144L204 192C190 204 164 204 150 192Z', 177, 172)],
});
const RT = [80, 160, 240, 320], RB = [24, 141.3, 258.7, 376];
const uni11: ArtPage = {
  id: 'uni11', name: '회전목마', en: 'carousel', cost: 5,
  key: ['pink', 'purple', 'yellow', 'sky', 'peach', 'red'],
  regions: [
    reg('bg', 4, BG, 36, 150),
    reg('floor', 2, ground(260, 260), 60, 276),
    reg('pole', 3, 'M186 30L214 30L214 262L186 262Z', 200, 104),
    ...[0, 1, 2].map((i) => reg('roof' + (i + 1), i === 1 ? 2 : 6, `M${RT[i]} 14L${RT[i + 1]} 14L${RB[i + 1]} 44Q${f((RB[i] + RB[i + 1]) / 2)} 70 ${RB[i]} 44Z`, f((RT[i] + RT[i + 1] + RB[i] + RB[i + 1]) / 4), 34)),
    ...p11.regions,
  ],
  ink: p11.ink + dot(24, 48, 4) + dot(141.3, 48, 4) + dot(258.7, 48, 4) + dot(376, 48, 4)
    + line('M186 120L214 106M186 96L214 82M186 250L214 236') + twinkle([[50, 120], [352, 200], [60, 210]]),
};

/* ----- 12. 무지개 별똥별 ----- */

const SX = 360, SY = 318;
const polar = (r: number, deg: number) => `${f(SX + r * Math.cos((deg * Math.PI) / 180))} ${f(SY + r * Math.sin((deg * Math.PI) / 180))}`;
const trail = (r1: number, r2: number) => `M${polar(r1, 196)}A${r1} ${r1} 0 0 1 ${polar(r1, 262)}L${polar(r2, 262)}A${r2} ${r2} 0 0 0 ${polar(r2, 196)}Z`;
const atTrail = (r: number, deg: number) => polar(r, deg).split(' ').map(Number) as [number, number];
const uni12: ArtPage = {
  id: 'uni12', name: '무지개 별똥별', en: 'rainbow shooting star', cost: 5,
  key: ['pink', 'yellow', 'purple', 'sky', 'orange', 'peach'],
  regions: [
    reg('bg', 4, BG, 30, 110),
    reg('band1', 1, trail(270, 238), ...atTrail(254, 228)),
    reg('band2', 2, trail(238, 206), ...atTrail(222, 228)),
    reg('band3', 3, trail(206, 174), ...atTrail(190, 228)),
    cir('glow', 2, 329, 98, 54, [329, 138]),
    reg('star', 5, star(329, 98, 34), 329, 100),
    cir('sun', 5, 66, 66, 36),
    reg('cloudBig', 6, put(CLOUD, 136, 244, 1.9), 136, 266),
    cir('cheekL', 1, 92, 258, 14), cir('cheekR', 1, 180, 258, 14),
    reg('cloudSmall', 6, put(CLOUD, 322, 250, 1.2), 322, 254),
    reg('heart', 1, put(HEART, 196, 54, 1.05), 196, 52),
    reg('star2', 2, star(40, 176, 24), 40, 178),
  ],
  ink: rays(66, 66, 43, 54, 8, Math.PI / 8) + eye(54, 62, 4.2) + eye(78, 62, 4.2) + smile(66, 72, 8, 7)
    + eye(116, 238, 6) + eye(156, 238, 6) + smile(136, 248, 10, 9) + twinkle([[250, 30], [372, 190], [240, 226]]),
};

/** 유니콘 그림 12장 (첫 장은 처음부터 있다) */
export const UNICORN_PAGES: ArtPage[] = [uni1, uni2, uni3, uni4, uni5, uni6, uni7, uni8, uni9, uni10, uni11, uni12];
