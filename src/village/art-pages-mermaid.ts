// 색칠 그림: 인어와 바다 친구들 16장. 모두 이 앱을 위해 새로 그린 것(400×300).
// 그리는 법은 art-pages.ts와 같다: 칠하는 칸(regions) + 칠하지 않는 선(ink).
// 점검: npx tsx scripts/art-check.ts src/village/art-pages-mermaid.ts

import { f, E, R, put, HEART, CLOUD, star, mir, BG, ground, reg, cir, ell, eye, smile, line, dot, rays, type ArtPage, type ArtRegion } from './art-kit';

/* ----- 이 파일에서만 쓰는 도구 ----- */

type P = [number, number];
const RAD = Math.PI / 180;

/** 점들을 느슨하게 잇는 닫힌 곡선 (이웃한 점의 가운데를 지난다. 같은 점을 두 번 쓰면 뾰족해진다) */
const blob = (pts: P[]) => {
  const n = pts.length;
  const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M${f(m0[0])} ${f(m0[1])}`;
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  return d + 'Z';
};

/** 점들을 지나는 부드러운 선을 잘게 나눈 점들 */
const spline = (pts: P[], per = 8): P[] => {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3)) as P);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
/** 선 위의 한 곳 (t: 0~1, off: 가는 방향의 오른쪽으로 떨어진 거리)과 그곳의 방향(도) */
const sample = (pts: P[], t: number, off = 0) => {
  const s = spline(pts), n = s.length, i = Math.min(n - 1, Math.max(0, Math.round(t * (n - 1))));
  const q0 = s[Math.max(0, i - 1)], q1 = s[Math.min(n - 1, i + 1)];
  const len = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, tx = (q1[0] - q0[0]) / len, ty = (q1[1] - q0[1]) / len;
  return { x: f(s[i][0] - ty * off), y: f(s[i][1] + tx * off), ang: (Math.atan2(ty, tx) * 180) / Math.PI };
};
/** 0~1 사이에서 값들을 고르게 이어 주는 함수 */
const W = (...v: number[]) => (t: number) => {
  if (v.length === 1) return v[0];
  const x = Math.min(0.9999, Math.max(0, t)) * (v.length - 1), i = Math.floor(x);
  return v[i] + (v[i + 1] - v[i]) * (x - i);
};
/** 가운데 선을 따라가는 띠: 선에서 a(t)만큼 떨어진 곳부터 b(t)만큼 떨어진 곳까지 (+는 가는 방향의 오른쪽). cap: 끝을 둥글게 */
const band = (pts: P[], a: (t: number) => number, b: (t: number) => number, t0 = 0, t1 = 1, cap0 = 0, cap1 = 0) => {
  const s = spline(pts), n = s.length;
  const A: P[] = [], B: P[] = [];
  type End = { p: P; tx: number; ty: number; w: number };
  let first: End | null = null, last: End | null = null;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    if (t < t0 - 1e-6 || t > t1 + 1e-6) continue;
    const q0 = s[Math.max(0, i - 1)], q1 = s[Math.min(n - 1, i + 1)];
    const len = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1;
    const tx = (q1[0] - q0[0]) / len, ty = (q1[1] - q0[1]) / len;
    A.push([s[i][0] - ty * a(t), s[i][1] + tx * a(t)]);
    B.push([s[i][0] - ty * b(t), s[i][1] + tx * b(t)]);
    const m = (a(t) + b(t)) / 2;
    const end: End = { p: [s[i][0] - ty * m, s[i][1] + tx * m], tx, ty, w: (b(t) - a(t)) / 2 };
    if (!first) first = end;
    last = end;
  }
  const round = (e: End, dir: number, k: number): P[] => [-52, 0, 52].map((deg) => {
    const c = Math.cos(deg * RAD) * Math.abs(e.w) * k * 1.12 * dir, q = Math.sin(deg * RAD) * e.w * 1.02 * dir;
    return [e.p[0] + e.tx * c - e.ty * q, e.p[1] + e.ty * c + e.tx * q] as P;
  });
  const out: P[] = [];
  if (cap0 && first) out.push(...round(first, -1, cap0));
  out.push(...A);
  if (cap1 && last) out.push(...round(last, 1, cap1));
  out.push(...B.reverse());
  return blob(out);
};
/** 통통한 줄기 (꼬리·팔): 가운데 선과 굵기 */
const tube = (pts: P[], w: (t: number) => number, cap0 = 0, cap1 = 0) => band(pts, (t) => -w(t) / 2, (t) => w(t) / 2, 0, 1, cap0, cap1);

/** (0,0)을 가운데로 그린 모양을 돌리고 키워서 옮긴다 (M·L·C·Q만 쓴 길, 숫자는 빈칸으로 띄운다). flip = -1이면 위아래를 먼저 뒤집는다 */
const xf = (tpl: string, cx: number, cy: number, s = 1, rot = 0, flip = 1) => {
  const co = Math.cos(rot * RAD) * s, si = Math.sin(rot * RAD) * s;
  return tpl.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, xs: string, ys: string) => {
    const x = +xs, y = +ys * flip;
    return `${f(cx + x * co - y * si)} ${f(cy + x * si + y * co)}`;
  });
};
/** 꼬리지느러미: (0,0)이 꼬리 끝과 만나는 곳, 오른쪽으로 펼쳐진다 */
const FLUKE = 'M0 -12C14 -16 24 -42 54 -44C58 -28 50 -10 38 0C50 10 58 28 54 44C24 42 14 16 0 12Z';
/** 꼬리지느러미에 숫자를 적을 자리 */
const flukeAt = (x: number, y: number, s: number, rot: number): [number, number] => [f(x + Math.cos(rot * RAD) * 25 * s), f(y + Math.sin(rot * RAD) * 25 * s)];
const fluke = (id: string, n: number, x: number, y: number, s: number, rot: number): ArtRegion => ({ id, n, d: xf(FLUKE, x, y, s, rot), at: flukeAt(x, y, s, rot) });
/** 물고기: 왼쪽을 본다 (몸과 꼬리가 한 칸) */
const FISH = 'M-36 0C-36 -24 6 -28 22 -6L42 -22C46 -8 46 8 42 22L22 6C6 28 -36 24 -36 0Z';
/** 산호: (0,56)이 밑동, 위로 손가락 세 개 */
const CORAL = 'M-15 56L-15 6C-42 2 -54 -24 -48 -48C-46 -62 -24 -62 -24 -46C-24 -32 -20 -24 -13 -22L-13 -56C-13 -76 13 -76 13 -56L13 -22C20 -24 24 -32 24 -46C24 -62 46 -62 48 -48C54 -24 42 2 15 6L15 56Z';

/** 앞머리: 머리(동그라미) 위쪽을 덮는다. side = -1이면 가르마가 왼쪽 */
const bang = (cx: number, cy: number, r: number, side = 1) => {
  const t = r + 3, y = f(cy - r * 0.12);
  const x = (k: number) => f(cx + side * k * r);
  const a = `M${f(cx - t)} ${y}A${t} ${t} 0 0 1 ${f(cx + t)} ${y}`;
  // 오른쪽 끝에서 가르마로, 가르마에서 왼쪽 끝으로 (side = -1이면 거꾸로)
  return side > 0
    ? `${a}Q${x(0.72)} ${f(cy - r * 0.2)} ${x(0.42)} ${f(cy - r * 0.44)}Q${x(-0.3)} ${f(cy - r * 0.02)} ${f(cx - t)} ${y}Z`
    : `${a}Q${x(-0.3)} ${f(cy - r * 0.02)} ${x(0.42)} ${f(cy - r * 0.44)}Q${x(0.72)} ${f(cy - r * 0.2)} ${f(cx - t)} ${y}Z`;
};
/** 앞머리에 숫자를 적을 자리 */
const bangAt = (cx: number, cy: number, r: number, side = 1): [number, number] => [f(cx - side * r * 0.2), f(cy - r * 0.62)];
/** 얼굴: 눈 둘, 웃는 입, 볼(짧은 선. blush = false면 뺀다) */
const face = (cx: number, cy: number, r: number, blush = true) =>
  eye(f(cx - r * 0.34), f(cy + r * 0.2), f(r * 0.13)) + eye(f(cx + r * 0.34), f(cy + r * 0.2), f(r * 0.13))
  + smile(cx, f(cy + r * 0.4), f(r * 0.2), f(r * 0.17))
  + (blush ? line(`M${f(cx - r * 0.7)} ${f(cy + r * 0.46)}L${f(cx - r * 0.56)} ${f(cy + r * 0.46)}M${f(cx + r * 0.56)} ${f(cy + r * 0.46)}L${f(cx + r * 0.7)} ${f(cy + r * 0.46)}`) : '');
/** 얼굴(동그라미)에 숫자를 적을 자리: 턱 */
const chin = (cx: number, cy: number, r: number): [number, number] => [cx, f(cy + Math.min(r * 0.72, r - 14.5))];
/** 비늘 무늬: 작은 U 모양들 */
const scales = (pts: P[], w = 8) => line(pts.map(([x, y]) => `M${f(x - w)} ${f(y - w * 0.4)}Q${f(x)} ${f(y + w)} ${f(x + w)} ${f(y - w * 0.4)}`).join(''));
/** 물방울의 반짝임 */
const shine = (x: number, y: number, r: number) => line(`M${f(x - r * 0.5)} ${f(y - r * 0.15)}Q${f(x - r * 0.4)} ${f(y - r * 0.5)} ${f(x - r * 0.05)} ${f(y - r * 0.55)}`);
/** 물결: 위쪽이 올록볼록한 바다 (아래는 그림 끝까지) */
const waves = (y: number, amp: number, n: number) => {
  const w = 384 / n;
  let d = `M8 ${y}`;
  for (let i = 0; i < n; i++) d += `Q${f(8 + w * (i + 0.5))} ${y - amp} ${f(8 + w * (i + 1))} ${y}`;
  return d + 'L392 272Q392 292 372 292L28 292Q8 292 8 272Z';
};
/** 부채꼴 조개껍데기: (cx, cy)가 밑동, 위로 펼쳐진다 */
const fanPts = (cx: number, cy: number, r: number, n: number, a0: number, a1: number): P[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / n) * RAD; return [f(cx + Math.cos(a) * r), f(cy + Math.sin(a) * r)] as P; });
const fan = (cx: number, cy: number, r: number, n: number, a0 = 200, a1 = 340) => {
  const p = fanPts(cx, cy, r, n, a0, a1);
  const rho = f(Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) * 0.6);
  return `M${cx} ${cy}L${p[0][0]} ${p[0][1]}` + p.slice(1).map((q) => `A${rho} ${rho} 0 0 1 ${q[0]} ${q[1]}`).join('') + 'Z';
};
/** 조개껍데기의 골 (밑동에서 올록볼록 사이로) */
const fanRibs = (cx: number, cy: number, r: number, n: number, a0 = 200, a1 = 340, from = 0.3) =>
  line(fanPts(cx, cy, r, n, a0, a1).slice(1, -1).map(([x, y]) => `M${f(cx + (x - cx) * from)} ${f(cy + (y - cy) * from)}L${f(cx + (x - cx) * 0.93)} ${f(cy + (y - cy) * 0.93)}`).join(''));

/** 돌고래: pts는 꼬리에서 주둥이까지의 등뼈. side = 1이면 배가 가는 방향의 오른쪽 */
const dolphin = (id: string, pts: P[], k: number, side: 1 | -1, nBody: number, nBelly: number, finH = 46) => {
  const top = (t: number) => W(8, 18, 27, 33, 36, 36, 34, 29, 11, 8)(t) * k, bot = (t: number) => W(8, 16, 24, 28, 30, 30, 28, 25, 16, 11)(t) * k;
  /** off: +는 배 쪽, -는 등 쪽 */
  const pt = (t: number, off: number): P => { const q = sample(pts, t, side * off); return [q.x, q.y]; };
  const tail = sample(pts, 0), chest = sample(pts, 0.64);
  const fa = (chest.ang + 135 * side) * RAD, fb = pt(0.66, bot(0.66) * 0.6);
  const flip: P = [f(fb[0] + Math.cos(fa) * 20 * k), f(fb[1] + Math.sin(fa) * 20 * k)];
  const tipA = pt(0.46, -(top(0.46) + finH * k)), tipB = pt(0.36, -(top(0.36) + finH * k));
  const regions: ArtRegion[] = [
    fluke(id + 'Tail', nBody, tail.x, tail.y, 0.82 * k, tail.ang + 180),
    reg(id + 'Fin', nBody, blob([pt(0.66, -top(0.66) * 0.5), tipA, tipB, pt(0.34, -top(0.34) * 0.5)]), ...pt(0.46, -(top(0.46) + finH * 0.26 * k))),
    reg(id + 'Body', nBody, band(pts, (t) => -side * top(t), (t) => side * bot(t), 0, 1, 0, 1), ...pt(0.45, -top(0.45) * 0.5)),
    reg(id + 'Belly', nBelly, band(pts, (t) => side * bot(t) * 0.04, (t) => side * bot(t), 0.2, 0.8), ...pt(0.36, bot(0.36) * 0.52)),
    reg(id + 'Flipper', nBody, E(flip[0], flip[1], f(27 * k), f(15 * k), f(chest.ang + 135 * side)), flip[0], flip[1]),
  ];
  const e = pt(0.7, -top(0.7) * 0.12), m0 = pt(0.985, bot(0.985) * 0.1), m1 = pt(0.9, bot(0.9) * 0.3), m2 = pt(0.8, bot(0.8) * 0.3);
  const ink = eye(e[0], e[1], f(5.2 * k)) + line(`M${m0[0]} ${m0[1]}Q${m1[0]} ${m1[1]} ${m2[0]} ${m2[1]}`);
  return { regions, ink };
};

/* ----- 그림들 ----- */

const mer1: ArtPage = {
  id: 'mer1', name: '바위 위의 인어', en: 'mermaid on a rock', cost: 0,
  key: ['peach', 'purple', 'pink', 'yellow', 'gray', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('sand', 4, ground(264, 252), 46, 279),
    reg('rock', 5, blob([[74, 274], [62, 226], [96, 196], [170, 190], [250, 192], [296, 210], [314, 246], [306, 274]]), 104, 244),
    reg('hair', 2, blob([[172, 28], [120, 32], [108, 84], [112, 130], [84, 168], [96, 208], [136, 204], [150, 160], [194, 160], [208, 204], [248, 208], [260, 168], [232, 130], [236, 84], [224, 32]]), 242, 172),
    fluke('fluke', 2, 318, 160, 1, -72),
    reg('top', 4, R(144, 112, 56, 74, 18), 172, 146),
    reg('tail', 3, tube([[172, 176], [196, 216], [256, 216], [300, 196], [318, 160]], W(58, 54, 46, 34, 24)), 236, 216),
    reg('armL', 1, tube([[148, 132], [122, 160], [118, 194]], W(27), 0.6, 1), 124, 166),
    reg('armR', 1, tube([[196, 132], [220, 160], [214, 192]], W(27), 0.6, 1), 219, 166),
    cir('head', 1, 172, 82, 38, chin(172, 82, 38)),
    reg('bang', 2, bang(172, 82, 38), ...bangAt(172, 82, 38)),
    reg('star', 3, star(346, 244, 28), 346, 246),
    cir('bubble1', 3, 60, 96, 19), cir('bubble2', 4, 96, 54, 16),
  ],
  ink: face(172, 82, 38) + scales([[214, 214], [240, 208], [262, 214], [282, 198]]) + shine(60, 96, 19) + shine(96, 54, 16)
    + line('M318 112L324 128M340 128L334 140'),
};

const mer2: ArtPage = {
  id: 'mer2', name: '헤엄치는 인어', en: 'swimming mermaid', cost: 2,
  key: ['peach', 'yellow', 'pink', 'purple', 'orange', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 30),
    reg('sand', 2, ground(268, 258), 350, 281),
    reg('hair', 2, blob([[108, 72], [60, 78], [52, 128], [68, 166], [100, 150], [146, 122], [192, 130], [232, 112], [264, 128], [298, 104], [280, 72], [238, 84], [198, 60], [156, 60]]), 214, 94),
    fluke('fluke', 3, 318, 150, 0.95, -52),
    reg('arm', 1, tube([[146, 168], [104, 190], [62, 186]], W(28), 0, 1), 78, 189),
    reg('top', 3, tube([[132, 150], [198, 162]], W(48)), 176, 158),
    reg('tail', 4, tube([[194, 161], [240, 182], [288, 180], [318, 150]], W(50, 46, 36, 24)), 242, 181),
    cir('head', 1, 108, 126, 40, chin(108, 126, 40)),
    reg('bang', 2, bang(108, 126, 40, -1), ...bangAt(108, 126, 40, -1)),
    reg('fish1', 5, xf(FISH, 112, 238, 1.05), 104, 238),
    reg('fish2', 3, xf(FISH, 262, 236, 1.05, 180, -1), 270, 236),
    reg('star', 2, star(344, 56, 27), 344, 58),
    reg('heart', 3, put(HEART, 58, 58, 1.15), 58, 56),
  ],
  ink: face(108, 126, 40) + scales([[226, 176], [252, 184], [278, 180], [300, 168]])
    + eye(90, 234, 3.4) + eye(284, 232, 3.4) + line('M146 230L154 224M146 238L156 238M228 228L220 222M228 236L218 236'),
};

const D3 = dolphin('d', [[74, 228], [114, 222], [162, 200], [206, 164]], 1.1, 1, 5, 2);
const mer3: ArtPage = {
  id: 'mer3', name: '인어와 돌고래', en: 'mermaid and dolphin', cost: 2,
  key: ['peach', 'pink', 'purple', 'yellow', 'sky', 'blue'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    ...D3.regions,
    reg('hair', 2, blob([[318, 32], [270, 36], [266, 90], [282, 120], [340, 124], [346, 170], [336, 214], [372, 208], [386, 150], [374, 80], [364, 36]]), 366, 160),
    fluke('fluke', 2, 262, 242, 0.85, 172),
    reg('top', 4, R(294, 116, 48, 60, 16), 322, 150),
    reg('tail', 3, tube([[318, 170], [328, 208], [304, 238], [262, 242]], W(52, 48, 36, 24)), 322, 206),
    reg('arm', 1, tube([[302, 132], [272, 148], [246, 146]], W(27), 0, 1), 266, 148),
    cir('head', 1, 318, 84, 36, chin(318, 84, 36)),
    reg('bang', 2, bang(318, 84, 36, -1), ...bangAt(318, 84, 36, -1)),
    cir('bubble1', 4, 62, 62, 19), cir('bubble2', 2, 110, 104, 16),
    reg('heart', 2, put(HEART, 222, 66, 1.15), 222, 64),
  ],
  ink: D3.ink + face(318, 84, 36) + scales([[326, 200], [318, 222], [296, 236]]) + shine(62, 62, 19) + shine(110, 104, 16),
};

const mer4: ArtPage = {
  id: 'mer4', name: '인사하는 인어', en: 'waving mermaid', cost: 3,
  key: ['peach', 'brown', 'purple', 'pink', 'yellow', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('hair', 2, blob([[200, 36], [140, 40], [128, 96], [132, 150], [96, 170], [112, 196], [86, 224], [132, 244], [160, 200], [240, 200], [268, 244], [314, 224], [288, 196], [304, 170], [268, 150], [272, 96], [260, 40]]), 113, 214),
    fluke('fluke', 3, 306, 244, 0.95, -38),
    reg('top', 3, R(170, 134, 60, 72, 20), 200, 172),
    reg('tail', 4, tube([[200, 200], [204, 244], [252, 262], [306, 244]], W(64, 56, 42, 26)), 216, 246),
    reg('armL', 1, tube([[174, 154], [148, 182], [144, 216]], W(28), 0.6, 1), 149, 188),
    reg('armR', 1, tube([[226, 154], [262, 142], [280, 100]], W(28), 0.6, 1), 268, 132),
    cir('head', 1, 200, 92, 50, chin(200, 92, 50)),
    reg('bang', 2, bang(200, 92, 50), ...bangAt(200, 92, 50)),
    reg('star', 5, star(62, 66, 27), 62, 68),
    reg('heart', 4, put(HEART, 342, 62, 1.15), 342, 60),
    cir('bubble1', 5, 346, 150, 18), cir('bubble2', 3, 56, 150, 18),
  ],
  ink: face(200, 92, 50) + scales([[214, 232], [236, 250], [262, 252], [284, 244]]) + shine(346, 150, 18) + shine(56, 150, 18)
    + line('M300 84L310 78M304 100L316 100M262 76L258 64'),
};

const mer5: ArtPage = {
  id: 'mer5', name: '조개와 인어', en: 'mermaid in a shell', cost: 3,
  key: ['peach', 'purple', 'pink', 'yellow', 'sky', 'blue'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('sand', 4, ground(272, 264), 40, 282),
    reg('shellTop', 3, fan(190, 236, 146, 6, 192, 348), 96, 150),
    reg('hair', 2, blob([[200, 46], [150, 50], [138, 104], [146, 150], [124, 186], [146, 206], [172, 170], [228, 170], [262, 214], [296, 188], [262, 150], [262, 104], [250, 50]]), 268, 186),
    fluke('fluke', 5, 342, 180, 0.85, -78),
    reg('top', 4, R(174, 130, 52, 72, 18), 200, 166),
    reg('shellBottom', 2, 'M46 222Q190 262 334 222C334 264 270 288 190 288C110 288 46 264 46 222Z', 176, 268),
    reg('tail', 5, tube([[200, 196], [224, 228], [278, 230], [324, 210], [342, 180]], W(56, 52, 44, 32, 22)), 262, 230),
    cir('pearl', 4, 112, 212, 26),
    reg('armL', 1, tube([[178, 150], [154, 172], [138, 198]], W(27), 0.6, 1), 154, 174),
    reg('armR', 1, tube([[222, 150], [234, 176], [222, 202]], W(27), 0.6, 1), 232, 178),
    cir('head', 1, 200, 100, 38, chin(200, 100, 38)),
    reg('bang', 2, bang(200, 100, 38), ...bangAt(200, 100, 38)),
    cir('bubble1', 5, 58, 70, 19), cir('bubble2', 3, 96, 40, 15),
    reg('star', 3, star(348, 66, 27), 348, 68),
  ],
  ink: line('M112 176L78 150M136 126L128 110M102 204L66 192M292 170L314 152M246 128L252 112') + face(200, 100, 38) + scales([[238, 226], [264, 230], [290, 222], [312, 208]])
    + shine(112, 212, 26) + shine(58, 70, 19),
};

const mer6: ArtPage = {
  id: 'mer6', name: '인어 공주', en: 'mermaid princess', cost: 3,
  key: ['peach', 'pink', 'yellow', 'purple', 'orange', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 26),
    reg('hair', 4, blob([[200, 40], [124, 44], [86, 104], [94, 160], [62, 200], [84, 236], [70, 282], [150, 286], [250, 286], [330, 282], [316, 236], [338, 200], [306, 160], [314, 104], [276, 44]]), 92, 240),
    reg('dress', 2, blob([[200, 232], [150, 238], [126, 262], [122, 288], [278, 288], [274, 262], [250, 238]]), 200, 268),
    ell('head', 1, 200, 166, 78, 74, 0, [200, 224]),
    reg('bang', 4, 'M119 160A81 81 0 0 1 281 160Q250 156 232 128Q218 112 200 116Q182 112 168 128Q150 156 119 160Z', 146, 130),
    reg('crown', 3, 'M158 106L148 58L178 80L200 46L222 80L252 58L242 106Q200 114 158 106Z', 200, 90),
    reg('star', 5, star(100, 164, 25), 100, 166),
    reg('shell', 2, fan(300, 182, 34, 4, 205, 335), 300, 160),
    cir('cheekL', 2, 150, 204, 14), cir('cheekR', 2, 250, 204, 14),
    cir('bubble', 5, 52, 66, 20),
    reg('heart', 2, put(HEART, 350, 66, 1.2), 350, 64),
  ],
  ink: face(200, 166, 76, false) + fanRibs(300, 182, 34, 4, 205, 335, 0.35) + shine(52, 66, 20)
    + dot(160, 96, 3.4) + dot(240, 96, 3.4) + dot(200, 72, 4.2)
    + line('M161 172L153 166M166 167L161 159M239 172L247 166M234 167L239 159') + [-36, -18, 0, 18, 36].map((dx) => dot(200 + dx, 250 - Math.abs(dx) * 0.14, 3.2)).join(''),
};

const mer7: ArtPage = {
  id: 'mer7', name: '아기 인어', en: 'baby mermaid', cost: 4,
  key: ['peach', 'brown', 'pink', 'purple', 'yellow', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('sand', 5, ground(270, 260), 44, 281),
    cir('bunL', 2, 138, 52, 28, [126, 42]), cir('bunR', 2, 262, 52, 28, [274, 42]),
    fluke('fluke', 4, 288, 240, 0.85, -40),
    reg('armL', 1, tube([[182, 194], [144, 212]], W(27), 0, 1), 150, 210),
    reg('armR', 1, tube([[218, 194], [256, 212]], W(27), 0, 1), 250, 210),
    reg('top', 5, R(172, 176, 56, 56, 20), 200, 208),
    reg('tail', 3, tube([[200, 224], [206, 252], [244, 262], [288, 240]], W(54, 48, 36, 22)), 214, 250),
    cir('head', 1, 200, 112, 72, chin(200, 112, 72)),
    reg('bang', 2, bang(200, 112, 72), ...bangAt(200, 112, 72)),
    cir('cheekL', 3, 154, 148, 15), cir('cheekR', 3, 246, 148, 15),
    cir('bubble1', 4, 58, 92, 22), cir('bubble2', 3, 340, 98, 20), cir('bubble3', 5, 346, 168, 16), cir('bubble4', 5, 70, 176, 16),
  ],
  ink: face(200, 112, 72, false) + shine(58, 92, 22) + shine(340, 98, 20) + shine(346, 168, 16) + shine(70, 176, 16)
    + scales([[232, 256], [256, 252]], 7) + line('M206 34Q214 22 204 16'),
};

/** 왼쪽 친구의 길 (오른쪽 친구는 거울상) */
const F8 = {
  hair: blob([[104, 46], [60, 50], [50, 100], [56, 140], [32, 172], [62, 198], [92, 150], [118, 150], [142, 198], [170, 172], [150, 140], [156, 100], [148, 50]]),
  fluke: xf(FLUKE, 150, 248, 0.72, -66),
  top: R(81, 124, 46, 56, 16),
  tail: tube([[104, 176], [98, 214], [116, 242], [150, 248]], W(48, 44, 32, 20)),
  arm: tube([[118, 142], [156, 154], [188, 148]], W(26), 0, 1),
  bang: bang(104, 96, 34),
};
const mer8: ArtPage = {
  id: 'mer8', name: '인어 친구들', en: 'mermaid friends', cost: 4,
  key: ['peach', 'pink', 'purple', 'yellow', 'orange', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 30),
    reg('sand', 4, ground(272, 264), 200, 282),
    reg('heart', 2, put(HEART, 200, 84, 1.35), 200, 82),
    reg('hairA', 2, F8.hair, 52, 168), reg('hairB', 5, mir(F8.hair), 348, 168),
    reg('flukeA', 2, F8.fluke, ...flukeAt(150, 248, 0.72, -66)), reg('flukeB', 5, mir(F8.fluke), 400 - flukeAt(150, 248, 0.72, -66)[0], flukeAt(150, 248, 0.72, -66)[1]),
    reg('topA', 4, F8.top, 100, 156), reg('topB', 3, mir(F8.top), 300, 156),
    reg('tailA', 3, F8.tail, 100, 208), reg('tailB', 2, mir(F8.tail), 300, 208),
    reg('armA', 1, F8.arm, 160, 152), reg('armB', 1, mir(F8.arm), 240, 152),
    cir('headA', 1, 104, 96, 34, chin(104, 96, 34)), cir('headB', 1, 296, 96, 34, chin(296, 96, 34)),
    reg('bangA', 2, F8.bang, ...bangAt(104, 96, 34)), reg('bangB', 5, mir(F8.bang), ...bangAt(296, 96, 34, -1)),
  ],
  ink: face(104, 96, 34) + face(296, 96, 34) + scales([[100, 204], [112, 228]], 7) + scales([[300, 204], [288, 228]], 7),
};

const D9 = dolphin('d', [[96, 186], [130, 128], [212, 106], [284, 158]], 1.25, 1, 1, 2, 36);
const mer9: ArtPage = {
  id: 'mer9', name: '돌고래', en: 'dolphin', cost: 4,
  key: ['purple', 'pink', 'yellow', 'blue', 'sky', 'peach'],
  regions: [
    reg('bg', 6, BG, 200, 28),
    cir('sun', 3, 54, 54, 25),
    reg('cloud', 2, put(CLOUD, 330, 58, 1.2), 330, 60),
    ...D9.regions,
    cir('ball', 3, 346, 218, 24, [346, 212]),
    reg('waveBack', 4, waves(240, 30, 6), 200, 252),
    reg('waveFront', 5, waves(270, 26, 4), 56, 277),
  ],
  ink: rays(54, 54, 31, 40, 8, Math.PI / 8) + D9.ink + line('M326 206Q346 198 366 206')
    + line('M44 200L38 190M52 178L44 172M300 214L306 204M318 206L326 198'),
};

const SH: P[] = [[206, 108], [226, 152], [214, 198], [194, 230], [168, 246], [146, 234], [148, 210]];
const mer10: ArtPage = {
  id: 'mer10', name: '해마', en: 'seahorse', cost: 4,
  key: ['orange', 'yellow', 'pink', 'purple', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('coralL', 3, xf(CORAL, 74, 212, 1.2), 74, 250),
    reg('weed', 5, tube([[354, 276], [342, 226], [360, 184], [346, 142]], W(30, 30, 28, 24), 0, 1), 351, 196),
    reg('coralR', 4, fan(322, 284, 62, 5, 180, 360), 322, 250),
    reg('sand', 2, ground(270, 260), 200, 279),
    reg('fin', 2, 'M232 124C282 114 300 166 266 200L232 190Z', 272, 160),
    reg('body', 1, tube(SH, W(46, 60, 52, 36, 26, 20, 16, 14), 0, 1), 220, 154),
    ell('crest', 2, 236, 56, 20, 32, 35, [247, 42]),
    reg('head', 1, 'M196 48C218 48 232 66 232 86C232 106 216 122 196 122C186 122 178 118 172 112L142 120C130 122 124 108 136 102L160 92C156 70 170 48 196 48Z', 208, 100),
    cir('bubble1', 4, 118, 70, 19), cir('bubble2', 3, 304, 88, 20), cir('bubble3', 2, 334, 46, 16),
  ],
  ink: eye(188, 80, 6) + dot(136, 111, 2.4) + shine(118, 70, 19) + shine(304, 88, 20) + shine(334, 46, 16)
    + line('M196 132Q208 140 222 134M198 154Q212 164 228 158M196 178Q208 186 220 182') + line('M258 140L276 134M262 160L284 160M258 180L272 188') + line('M240 40L250 30M250 56L262 50')
    + [[64, 190], [84, 214], [70, 232], [296, 252], [322, 236], [348, 250]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2"/>`).join(''),
};

/** 문어 다리 (왼쪽 네 개. 오른쪽은 거울상): 바깥 다리부터 */
const LEG_L: P[][] = [
  [[130, 150], [98, 186], [66, 208], [40, 198], [34, 172]],
  [[150, 150], [124, 200], [104, 238], [78, 250], [58, 242]],
  [[170, 150], [152, 205], [138, 248]],
  [[190, 150], [184, 205], [180, 252]],
];
const LEG_T = [0.6, 0.55, 0.72, 0.72];
const LEGS = LEG_L.flatMap((pts, i) => {
  const d = tube(pts, W(32, 30, 27, 25), 0, 1), at = sample(pts, LEG_T[i]);
  return [reg('legL' + (i + 1), i % 2 ? 2 : 1, d, at.x, at.y), reg('legR' + (i + 1), i % 2 ? 1 : 2, mir(d), f(400 - at.x), at.y)];
});
const mer11: ArtPage = {
  id: 'mer11', name: '문어', en: 'octopus', cost: 5,
  key: ['purple', 'pink', 'orange', 'yellow', 'sky'],
  regions: [
    reg('bg', 5, BG, 36, 36),
    reg('sand', 4, ground(264, 254), 200, 279),
    ...LEGS,
    ell('head', 1, 200, 112, 92, 80, 0, [200, 60]),
    cir('cheekL', 2, 142, 150, 15), cir('cheekR', 2, 258, 150, 15),
    cir('bubble1', 4, 56, 62, 20), cir('bubble2', 2, 346, 66, 20),
    reg('star', 3, star(338, 130, 24), 338, 132),
  ],
  ink: face(200, 112, 84, false) + shine(56, 62, 20) + shine(346, 66, 20),
};

const mer12: ArtPage = {
  id: 'mer12', name: '고래', en: 'whale', cost: 5,
  key: ['pink', 'peach', 'yellow', 'purple', 'blue', 'sky'],
  regions: [
    reg('bg', 6, BG, 30, 132),
    cir('sun', 3, 60, 60, 28),
    reg('cloud', 4, put(CLOUD, 322, 56, 1.2), 322, 58),
    reg('spout', 5, 'M178 122C178 100 168 86 150 84C128 84 108 70 116 52C122 36 148 38 158 50C162 30 206 30 210 50C220 38 246 36 252 52C260 70 240 84 218 84C200 86 190 100 190 122Z', 184, 62),
    fluke('fluke', 1, 342, 122, 0.9, -84),
    reg('body', 1, blob([[48, 190], [56, 130], [120, 108], [200, 108], [262, 124], [300, 150], [322, 144], [330, 116], [354, 116], [352, 152], [330, 192], [290, 232], [230, 270], [140, 274], [70, 250]]), 150, 150),
    reg('belly', 2, blob([[70, 210], [120, 222], [200, 222], [262, 208], [278, 210], [272, 250], [230, 276], [100, 276], [72, 250]]), 106, 238),
    ell('flipper', 1, 236, 208, 30, 15, 24),
    reg('sea', 5, waves(258, 26, 4), 56, 276),
  ],
  ink: rays(60, 60, 35, 45, 8, Math.PI / 8) + eye(92, 170, 6.5) + smile(84, 192, 10, 9)
    + line('M136 226L136 238M164 227L164 239M192 227L192 239') + line('M150 30L146 18M184 22L184 10M218 30L222 18'),
};

/* ----- 더한 그림 (mer13~mer16) ----- */

/** 점들을 좌우로 뒤집기 (x = ax 기준) */
const flipX = (pts: P[], ax: number): P[] => pts.map(([x, y]) => [2 * ax - x, y]);

/** 양 갈래 머리의 왼쪽 갈래 (오른쪽은 x = 182 기준 거울상). 끝은 뾰족하게 */
const TWIN: P[] = [[156, 40], [124, 30], [96, 56], [92, 100], [104, 132], [104, 132], [128, 116], [136, 84], [148, 64]];
const T13: P[] = [[182, 146], [196, 166], [238, 170], [274, 190], [306, 200], [332, 178]];
const mer13: ArtPage = {
  id: 'mer13', name: '인어와 거북이', en: 'mermaid and turtle', cost: 3,
  key: ['peach', 'pink', 'purple', 'lime', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 150),
    ell('turtleHead', 4, 54, 224, 36, 30, 0, [58, 240]),
    ell('flipF', 4, 118, 262, 38, 16, -24, [102, 270]),
    ell('flipB', 4, 250, 262, 32, 15, 24, [262, 268]),
    reg('shell', 5, 'M82 240C82 116 282 116 282 240Z', 236, 212),
    cir('spot1', 4, 118, 208, 16), cir('spot2', 4, 156, 200, 16),
    reg('rim', 4, R(74, 228, 216, 24, 12), 180, 240),
    reg('hairL', 2, blob(TWIN), 112, 80), reg('hairR', 2, blob(flipX(TWIN, 182)), 252, 80),
    fluke('fluke', 2, 332, 178, 0.8, -72),
    reg('top', 2, R(153, 98, 58, 62, 18), 182, 124),
    reg('tail', 3, tube(T13, W(54, 52, 46, 38, 28, 22)), sample(T13, 0.56).x, sample(T13, 0.56).y),
    reg('armL', 1, tube([[159, 120], [138, 142], [133, 168]], W(26), 0.6, 1), 139, 144),
    reg('armR', 1, tube([[205, 120], [226, 140], [232, 164]], W(26), 0.6, 1), 225, 143),
    cir('head', 1, 182, 62, 36, chin(182, 62, 36)),
    reg('bang', 2, bang(182, 62, 36), ...bangAt(182, 62, 36)),
    reg('heart', 2, put(HEART, 342, 60, 1.15), 342, 58),
  ],
  ink: face(182, 62, 36) + scales([[290, 199], [314, 194]]) + line('M146 44Q152 52 148 62M218 44Q212 52 216 62')
    + eye(40, 216, 5.5) + smile(38, 230, 7, 6) + line('M288 234L302 240L289 247'),
};

/** 노래하는 얼굴: 감은 눈, 벌린 입, 볼 */
const singFace = (cx: number, cy: number, r: number) =>
  line(`M${f(cx - r * 0.48)} ${f(cy + r * 0.24)}Q${f(cx - r * 0.34)} ${f(cy + r * 0.04)} ${f(cx - r * 0.2)} ${f(cy + r * 0.24)}M${f(cx + r * 0.2)} ${f(cy + r * 0.24)}Q${f(cx + r * 0.34)} ${f(cy + r * 0.04)} ${f(cx + r * 0.48)} ${f(cy + r * 0.24)}`)
  + `<path d="M${f(cx - r * 0.22)} ${f(cy + r * 0.38)}Q${cx} ${f(cy + r * 0.94)} ${f(cx + r * 0.22)} ${f(cy + r * 0.38)}Z" fill="currentColor"/>`
  + line(`M${f(cx - r * 0.74)} ${f(cy + r * 0.48)}L${f(cx - r * 0.58)} ${f(cy + r * 0.48)}M${f(cx + r * 0.58)} ${f(cy + r * 0.48)}L${f(cx + r * 0.74)} ${f(cy + r * 0.48)}`);
/** 음표의 기둥과 꼬리 (머리 동그라미는 칸) */
const noteStem = (x: number, y: number, h = 48) => line(`M${x + 15} ${y}L${x + 15} ${y - h}Q${x + 32} ${y - h + 6} ${x + 30} ${y - h + 24}`);
const T14: P[] = [[200, 186], [204, 226], [166, 254], [116, 242]];
const ARM14 = tube([[178, 150], [140, 148], [106, 118]], W(26), 0.6, 1);
const mer14: ArtPage = {
  id: 'mer14', name: '노래하는 인어', en: 'singing mermaid', cost: 4,
  key: ['peach', 'orange', 'pink', 'sky', 'yellow', 'blue'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('hair', 2, blob([[200, 24], [140, 28], [120, 84], [120, 134], [150, 156], [250, 156], [280, 134], [280, 84], [260, 28]]), 140, 114),
    fluke('fluke', 3, 116, 242, 0.9, 200),
    reg('top', 3, R(172, 128, 56, 66, 18), 200, 164),
    reg('tail', 4, tube(T14, W(58, 52, 40, 24)), sample(T14, 0.4).x, sample(T14, 0.4).y),
    reg('armL', 1, ARM14, 128, 140), reg('armR', 1, mir(ARM14), 272, 140),
    cir('head', 1, 200, 88, 44, chin(200, 88, 44)),
    reg('bang', 2, bang(200, 88, 44), ...bangAt(200, 88, 44)),
    cir('note1', 5, 332, 88, 15), cir('note2', 3, 322, 200, 15), cir('note3', 5, 360, 190, 15), cir('note4', 5, 62, 94, 15),
    reg('heart', 3, put(HEART, 54, 162, 1), 54, 160),
    reg('fish', 5, xf(FISH, 300, 258, 0.95), 294, 258),
  ],
  ink: singFace(200, 88, 44) + scales([[204, 222], [186, 244], [156, 252]]) + noteStem(332, 88) + noteStem(62, 94)
    + line('M337 200L337 150L375 140L375 190M337 162L375 152') + eye(280, 254, 3.4) + line('M332 250L340 244M332 258L342 258'),
};

const WEED15 = tube([[38, 276], [48, 238], [32, 202], [44, 168]], W(26, 26, 24, 20), 0, 1);
const ROOF15 = 'M56 174L110 98L164 174Q110 184 56 174Z';
const mer15: ArtPage = {
  id: 'mer15', name: '바닷속 성', en: 'castle under the sea', cost: 5,
  key: ['pink', 'purple', 'yellow', 'green', 'orange', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('weedL', 4, WEED15, 40, 226), reg('weedR', 4, mir(WEED15), 360, 226),
    reg('sand', 3, ground(258, 250), 200, 281),
    reg('towerL', 2, R(70, 168, 90, 98, 10), 110, 252), reg('towerR', 2, R(240, 168, 90, 98, 10), 290, 252),
    reg('roofL', 1, ROOF15, 110, 150), reg('roofR', 1, mir(ROOF15), 290, 150),
    reg('towerC', 1, R(150, 112, 100, 154, 10), 200, 191),
    reg('roofC', 2, 'M134 120L200 34L266 120Q200 132 134 120Z', 200, 94),
    reg('door', 5, 'M176 266L176 232A24 24 0 0 1 224 232L224 266Z', 200, 244),
    cir('winC', 3, 200, 156, 18),
    reg('winL', 3, R(94, 196, 32, 42, 15), 110, 217), reg('winR', 3, R(274, 196, 32, 42, 15), 290, 217),
    reg('fish', 5, xf(FISH, 66, 84, 0.95, 180, -1), 72, 84),
    cir('bubble1', 1, 338, 58, 20), cir('bubble2', 3, 360, 112, 15),
  ],
  ink: line('M200 34L200 14L222 21L200 28M110 98L110 80L128 86L110 92M290 98L290 80L308 86L290 92')
    + scales([[200, 74], [182, 102], [218, 102], [110, 136], [96, 160], [124, 160], [290, 136], [276, 160], [304, 160]], 7)
    + line('M200 138L200 174M182 156L218 156M110 196L110 238M290 196L290 238M200 208L200 266') + dot(192, 242, 3) + dot(208, 242, 3)
    + line('M160 226L170 226M230 196L240 196M80 244L90 244M310 244L320 244') + eye(86, 80, 3.4) + line('M34 78L26 72M34 86L24 86')
    + shine(338, 58, 20) + dot(130, 280) + dot(262, 282),
};

const T16: P[] = [[266, 188], [268, 228], [292, 256], [326, 250], [342, 214]];
const mer16: ArtPage = {
  id: 'mer16', name: '보물 상자와 인어', en: 'mermaid and treasure chest', cost: 5,
  key: ['peach', 'yellow', 'pink', 'purple', 'brown', 'sky'],
  regions: [
    reg('bg', 6, BG, 224, 36),
    reg('sand', 1, ground(262, 254), 220, 281),
    reg('lid', 5, 'M36 200L36 150Q36 112 100 112Q164 112 164 150L164 200Z', 100, 134),
    reg('gold', 2, 'M46 200C46 166 72 152 100 158C134 150 154 170 154 200Z', 76, 182),
    cir('gem', 4, 122, 180, 15),
    reg('chest', 5, R(30, 196, 140, 72, 12), 128, 242),
    reg('lock', 2, R(86, 206, 28, 32, 9), 100, 222),
    reg('pony', 2, blob([[280, 54], [306, 34], [342, 48], [360, 92], [352, 140], [330, 156], [320, 124], [324, 92], [306, 74]]), 339, 96),
    fluke('fluke', 4, 342, 214, 0.78, -88),
    reg('top', 4, R(240, 134, 52, 62, 18), 266, 168),
    reg('tail', 3, tube(T16, W(56, 52, 42, 30, 22)), sample(T16, 0.36).x, sample(T16, 0.36).y),
    reg('armL', 1, tube([[244, 152], [220, 156], [202, 132]], W(26), 0.6, 1), 221, 153),
    reg('armR', 1, tube([[288, 152], [304, 170], [298, 192]], W(26), 0.6, 1), 303, 172),
    cir('head', 1, 266, 96, 38, chin(266, 96, 38)),
    reg('bang', 2, bang(266, 96, 38), ...bangAt(266, 96, 38)),
    reg('heart', 3, put(HEART, 192, 102, 1.05), 192, 100),
    cir('bubble1', 3, 58, 56, 20), cir('bubble2', 4, 106, 78, 15),
  ],
  ink: face(266, 96, 38) + scales([[276, 236], [298, 252], [322, 246]], 7) + line('M290 56Q298 62 296 72')
    + line('M58 198L58 266M142 198L142 266') + dot(100, 218, 3.4) + line('M100 220L100 230')
    + line('M60 138L60 150M54 144L66 144M140 132L140 144M134 138L146 138') + shine(58, 56, 20) + shine(122, 180, 15),
};

/** 인어와 바다 친구들 (첫 장은 처음부터 있다) */
export const MERMAID_PAGES: ArtPage[] = [mer1, mer2, mer3, mer4, mer5, mer6, mer7, mer8, mer9, mer10, mer11, mer12, mer13, mer14, mer15, mer16];
