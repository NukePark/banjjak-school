// 색칠 그림: 바다 친구 6장(게, 불가사리, 해파리, 복어, 물개, 조개와 진주). 모두 이 앱을 위해 새로 그린 것(400×300).
// 그리는 법은 art-pages.ts와 같다: 칠하는 칸(regions) + 칠하지 않는 선(ink).
// 칸은 큼직하게(좁은 쪽이 30쯤), 눈·입·가시 같은 작은 것은 선(ink)으로 그린다.
// 점검: npx tsx scripts/art-check.ts src/village/art-pages-sea.ts

import { f, put, HEART, CLOUD, star, mir, BG, ground, reg, cir, ell, eye, smile, line, dot, rays, type ArtPage, type ArtRegion } from './art-kit';

/* ----- 이 파일에서만 쓰는 도구 (art-pages-mermaid.ts와 같은 방식) ----- */

type P = [number, number];
const RAD = Math.PI / 180;

/** 점들을 느슨하게 잇는 닫힌 곡선 (이웃한 점의 가운데를 지난다) */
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
/** 선 위의 한 곳 (t: 0~1, off: 가는 방향의 오른쪽으로 떨어진 거리) */
const sample = (pts: P[], t: number, off = 0): P => {
  const s = spline(pts), n = s.length, i = Math.min(n - 1, Math.max(0, Math.round(t * (n - 1))));
  const q0 = s[Math.max(0, i - 1)], q1 = s[Math.min(n - 1, i + 1)];
  const len = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, tx = (q1[0] - q0[0]) / len, ty = (q1[1] - q0[1]) / len;
  return [f(s[i][0] - ty * off), f(s[i][1] + tx * off)];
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
/** 통통한 줄기 (다리·촉수·물풀): 가운데 선과 굵기 */
const tube = (pts: P[], w: (t: number) => number, cap0 = 0, cap1 = 0) => band(pts, (t) => -w(t) / 2, (t) => w(t) / 2, 0, 1, cap0, cap1);
/** (0,0)을 가운데로 그린 모양을 돌리고 키워서 옮긴다 (M·L·C·Q만 쓴 길, 숫자는 빈칸으로 띄운다) */
const xf = (tpl: string, cx: number, cy: number, s = 1, rot = 0) => {
  const co = Math.cos(rot * RAD) * s, si = Math.sin(rot * RAD) * s;
  return tpl.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, xs: string, ys: string) => `${f(cx + +xs * co - +ys * si)} ${f(cy + +xs * si + +ys * co)}`);
};
/** 방향(도)과 거리로 점 찍기 */
const polar = (cx: number, cy: number, r: number, deg: number): P => [f(cx + Math.cos(deg * RAD) * r), f(cy + Math.sin(deg * RAD) * r)];
/** 물방울·진주의 반짝임 */
const shine = (x: number, y: number, r: number) => line(`M${f(x - r * 0.5)} ${f(y - r * 0.15)}Q${f(x - r * 0.4)} ${f(y - r * 0.5)} ${f(x - r * 0.05)} ${f(y - r * 0.55)}`);
/** 흰 눈알 + 눈동자 */
const bigEye = (x: number, y: number, r: number, px = x, py = y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>` + eye(px, py, f(r * 0.48));
/** 물결: 위쪽이 올록볼록한 바다 (아래는 그림 끝까지) */
const waves = (y: number, amp: number, n: number) => {
  const w = 384 / n;
  let d = `M8 ${y}`;
  for (let i = 0; i < n; i++) d += `Q${f(8 + w * (i + 0.5))} ${y - amp} ${f(8 + w * (i + 1))} ${y}`;
  return d + 'L392 272Q392 292 372 292L28 292Q8 292 8 272Z';
};
/** 부채꼴 조개껍데기의 가장자리 점들: (cx, cy)가 밑동 */
const fanPts = (cx: number, cy: number, r: number, n: number, a0: number, a1: number): P[] =>
  Array.from({ length: n + 1 }, (_, i) => polar(cx, cy, r, a0 + ((a1 - a0) * i) / n));
/** 부채꼴 조개껍데기 (올록볼록한 가장자리) */
const fan = (cx: number, cy: number, r: number, n: number, a0 = 200, a1 = 340) => {
  const p = fanPts(cx, cy, r, n, a0, a1);
  const rho = f(Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) * 0.6);
  return `M${cx} ${cy}L${p[0][0]} ${p[0][1]}` + p.slice(1).map((q) => `A${rho} ${rho} 0 0 1 ${q[0]} ${q[1]}`).join('') + 'Z';
};
const fanRibs = (cx: number, cy: number, r: number, n: number, a0 = 200, a1 = 340, from = 0.3) =>
  line(fanPts(cx, cy, r, n, a0, a1).slice(1, -1).map(([x, y]) => `M${f(cx + (x - cx) * from)} ${f(cy + (y - cy) * from)}L${f(cx + (x - cx) * 0.93)} ${f(cy + (y - cy) * 0.93)}`).join(''));
/** 꼬리지느러미: (0,0)이 몸과 만나는 곳, 오른쪽으로 펼쳐진다 */
const FLUKE = 'M0 -12C14 -16 24 -42 54 -44C58 -28 50 -10 38 0C50 10 58 28 54 44C24 42 14 16 0 12Z';
/** 산호: (0,56)이 밑동, 위로 손가락 세 개 */
const CORAL = 'M-15 56L-15 6C-42 2 -54 -24 -48 -48C-46 -62 -24 -62 -24 -46C-24 -32 -20 -24 -13 -22L-13 -56C-13 -76 13 -76 13 -56L13 -22C20 -24 24 -32 24 -46C24 -62 46 -62 48 -48C54 -24 42 2 15 6L15 56Z';

/* ----- 1. 게 ----- */

/** 집게: 동그라미에서 한 입 베어 낸 모양 (dir: 벌어진 쪽, gap: 벌어진 각도의 반) */
const claw = (cx: number, cy: number, r: number, dir: number, gap: number) => {
  const a = polar(cx, cy, r, dir - gap), b = polar(cx, cy, r, dir + gap), c = polar(cx, cy, r * 0.12, dir + 180);
  return `M${c[0]} ${c[1]}L${a[0]} ${a[1]}A${r} ${r} 0 1 0 ${b[0]} ${b[1]}Z`;
};
const CLAW_AT = polar(70, 100, 16, 128);
/** 왼쪽 다리 세 개 (오른쪽은 거울상): 위에서부터 */
const CRAB_LEG: P[][] = [
  [[138, 188], [100, 194], [68, 222]],
  [[144, 204], [112, 224], [94, 254]],
  [[162, 214], [142, 242], [138, 268]],
];
const CRAB_LEGS = CRAB_LEG.flatMap((pts, i) => {
  const d = tube(pts, W(24), 0, 1), at = sample(pts, 0.78);
  return [reg('legL' + (i + 1), 2, d, at[0], at[1]), reg('legR' + (i + 1), 2, mir(d), f(400 - at[0]), at[1])];
});
const CRAB_ARM = tube([[142, 158], [110, 146], [90, 126]], W(27));

const crab: ArtPage = {
  id: 'sea1', name: '게', en: 'crab', cost: 2,
  key: ['red', 'orange', 'pink', 'yellow', 'purple', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 150),
    reg('sand', 4, ground(260, 250), 200, 278),
    reg('heart', 3, put(HEART, 200, 40, 0.95), 200, 38),
    reg('shell', 3, fan(344, 284, 42, 4, 200, 340), 344, 260),
    reg('star', 5, star(54, 264, 27), 54, 266),
    ...CRAB_LEGS,
    reg('armL', 2, CRAB_ARM, 110, 144), reg('armR', 2, mir(CRAB_ARM), 290, 144),
    reg('clawL', 1, claw(70, 100, 37, -55, 24), CLAW_AT[0], CLAW_AT[1]),
    reg('clawR', 1, mir(claw(70, 100, 37, -55, 24)), f(400 - CLAW_AT[0]), CLAW_AT[1]),
    ell('body', 1, 200, 178, 86, 58, 0, [200, 146]),
    cir('cheekL', 3, 146, 184, 14.5), cir('cheekR', 3, 254, 184, 14.5),
  ],
  ink: line('M178 123L172 100M222 123L228 100') + bigEye(170, 86, 15, 172, 87) + bigEye(230, 86, 15, 228, 87)
    + smile(200, 180, 17, 15) + fanRibs(344, 284, 42, 4, 200, 340, 0.35)
    + line('M176 216Q184 222 192 216M208 216Q216 222 224 216') + dot(104, 276) + dot(250, 280) + dot(300, 272),
};

/* ----- 2. 불가사리 ----- */

/** 둥글둥글한 별: 뾰족한 끝(R0)과 오목한 곳(r0)을 번갈아 느슨하게 잇는다 */
const softStar = (cx: number, cy: number, R0: number, r0: number, rot = 0) =>
  blob(Array.from({ length: 10 }, (_, i) => polar(cx, cy, i % 2 ? r0 : R0, rot - 90 + 36 * i)));
const SF: P = [200, 158];
const SF_SPOTS = [0, 1, 2, 3, 4].map((i) => polar(SF[0], SF[1], 80, -90 + 72 * i));

const starfish: ArtPage = {
  id: 'sea2', name: '불가사리', en: 'starfish', cost: 2,
  key: ['pink', 'yellow', 'purple', 'green', 'orange', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 150),
    reg('coral', 3, xf(CORAL, 60, 222, 0.75), 60, 250),
    reg('weed', 4, tube([[350, 276], [340, 234], [356, 198], [344, 160]], W(28, 28, 26, 22), 0, 1), 348, 216),
    reg('sand', 2, ground(266, 258), 200, 280),
    reg('body', 1, softStar(SF[0], SF[1], 150, 52), 200, 124),
    ...SF_SPOTS.map(([x, y], i) => cir('spot' + (i + 1), 2, x, y, 14.5)),
    reg('baby', 5, softStar(338, 62, 44, 17, 14), 338, 62),
    cir('bubble1', 3, 54, 58, 20), cir('bubble2', 5, 100, 36, 15),
  ],
  ink: eye(184, 152, 6.5) + eye(216, 152, 6.5) + smile(200, 164, 11, 10)
    + line('M162 166L172 166M228 166L238 166') + shine(54, 58, 20)
    + [0, 1, 2, 3, 4].map((i) => dot(...polar(SF[0], SF[1], 104, -90 + 72 * i), 3)).join('')
    + dot(332, 60, 2.4) + dot(344, 60, 2.4) + smile(338, 66, 4, 3)
    + [[46, 196], [74, 206], [60, 226]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2"/>`).join(''),
};

/* ----- 3. 해파리 ----- */

/** 촉수 네 개: 번갈아 반대로 구불거린다 */
const TENT = [128, 176, 224, 272].map((x, i) => {
  const s = i % 2 ? -1 : 1;
  return [[x, 160], [x - 9 * s, 196], [x + 9 * s, 232], [x - 4 * s, 264]] as P[];
});

const jellyfish: ArtPage = {
  id: 'sea3', name: '해파리', en: 'jellyfish', cost: 3,
  key: ['purple', 'pink', 'yellow', 'sky', 'blue'],
  regions: [
    reg('bg', 5, BG, 36, 36),
    ...TENT.map((pts, i) => reg('tent' + (i + 1), i % 2 ? 2 : 1, tube(pts, W(28, 28, 26, 24), 0, 1), ...sample(pts, 0.62))),
    reg('dome', 1, 'M92 170C92 14 308 14 308 170Z', 200, 106),
    reg('rim', 2, 'M84 166Q84 150 100 150L300 150Q316 150 316 166Q287 200 258 174Q229 200 200 174Q171 200 142 174Q113 200 84 166Z', 229, 167),
    cir('spot1', 3, 200, 76, 15), cir('spot2', 3, 150, 98, 14.5), cir('spot3', 3, 250, 98, 14.5),
    cir('cheekL', 2, 146, 136, 14), cir('cheekR', 2, 254, 136, 14),
    reg('star1', 3, star(52, 64, 27), 52, 66),
    reg('star2', 3, star(348, 226, 27), 348, 228),
    cir('bubble1', 4, 344, 62, 20), cir('bubble2', 4, 358, 114, 15), cir('bubble3', 4, 52, 198, 19),
  ],
  ink: eye(176, 124, 6) + eye(224, 124, 6) + smile(200, 132, 10, 9)
    + shine(344, 62, 20) + shine(52, 198, 19) + shine(358, 114, 15),
};

/* ----- 4. 복어 ----- */

const PF: P = [192, 150];
/** 가시: 몸 둘레의 작은 세모 (선) */
const spikes = (angs: number[]) => line(angs.map((a) => {
  const p = polar(PF[0], PF[1], 89, a - 5), q = polar(PF[0], PF[1], 104, a), r = polar(PF[0], PF[1], 89, a + 5);
  return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}L${r[0]} ${r[1]}`;
}).join(''));

const puffer: ArtPage = {
  id: 'sea4', name: '복어', en: 'puffer fish', cost: 3,
  key: ['yellow', 'peach', 'orange', 'pink', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('weed', 5, tube([[46, 278], [56, 238], [40, 204], [52, 168]], W(28, 28, 26, 22), 0, 1), 47, 222),
    reg('coral', 4, xf(CORAL, 346, 228, 0.8), 346, 222),
    reg('sand', 2, ground(266, 258), 200, 280),
    reg('finTop', 3, 'M150 80C160 10 236 10 246 84Z', 198, 46),
    reg('tail', 3, 'M262 150C290 120 316 104 338 108C330 136 330 164 338 192C316 196 290 180 262 150Z', 312, 150),
    cir('body', 1, PF[0], PF[1], 86, [192, 92]),
    reg('belly', 2, 'M111 184Q192 214 273 184A86 86 0 0 1 111 184Z', 192, 220),
    ell('finSide', 3, 240, 172, 26, 16, 28),
    cir('cheekL', 4, 128, 158, 14), cir('cheekR', 4, 214, 146, 14),
    cir('bubble1', 4, 78, 112, 17), cir('bubble2', 3, 54, 68, 20), cir('bubble3', 4, 98, 40, 15),
  ],
  ink: spikes([36, 58, 80, 102, 124, 146, 168, 190, 212, 231, 320])
    + bigEye(148, 124, 15, 146, 125) + bigEye(196, 120, 15, 194, 121)
    + `<ellipse cx="170" cy="158" rx="9" ry="7"/>`
    + line('M300 138L322 130M300 150L326 150M300 162L322 170') + line('M186 40L190 56M206 38L206 56M224 46L220 60')
    + shine(54, 68, 20) + shine(78, 112, 17)
    + [[322, 198], [370, 200], [346, 250]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2"/>`).join(''),
};

/* ----- 5. 물개 ----- */

/** 물개의 등뼈: 꼬리(오른쪽)에서 목까지 */
const SEAL: P[] = [[312, 234], [266, 238], [216, 222], [186, 174], [172, 124]];
const sealW = W(30, 60, 80, 70, 58);

const seal: ArtPage = {
  id: 'sea5', name: '물개', en: 'seal', cost: 4,
  key: ['gray', 'peach', 'pink', 'yellow', 'blue', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 150),
    cir('sun', 4, 336, 58, 27),
    reg('cloud', 2, put(CLOUD, 232, 58, 1.05), 232, 60),
    reg('sea', 5, waves(238, 12, 6), 30, 262),
    reg('island', 4, 'M44 272Q52 230 200 226Q348 230 356 272Q356 292 336 292L64 292Q44 292 44 272Z', 290, 276),
    reg('star', 3, star(92, 262, 25), 92, 264),
    reg('tail', 1, xf(FLUKE, 312, 234, 0.72, -16), ...polar(312, 234, 19, -16)),
    reg('body', 1, tube(SEAL, sealW), ...sample(SEAL, 0.4, 12)),
    reg('belly', 2, band(SEAL, (t) => -sealW(t) / 2, (t) => -sealW(t) * 0.1, 0.3, 0.95), ...sample(SEAL, 0.68, -sealW(0.68) * 0.28)),
    ell('flipper', 1, 224, 258, 36, 15, 10),
    cir('head', 1, 164, 100, 40, [182, 118]),
    ell('muzzle', 2, 138, 104, 23, 18),
    cir('ball', 3, 116, 54, 27),
  ],
  ink: rays(336, 58, 34, 44, 8, Math.PI / 8) + eye(174, 90, 6) + dot(121, 97, 4.5)
    + line('M126 108Q134 117 146 110') + line('M146 100L164 96M148 108L166 112')
    + line('M96 36Q116 46 140 40M90 58Q116 66 142 62') + line('M200 262L192 268M208 266L202 272')
    + line('M20 262Q28 256 36 262M364 262Q372 256 380 262'),
};

/* ----- 6. 조개와 진주 ----- */

const CLAM_P = fanPts(200, 206, 140, 5, 205, 335);
const CLAM_RHO = f(Math.hypot(CLAM_P[1][0] - CLAM_P[0][0], CLAM_P[1][1] - CLAM_P[0][1]) * 0.6);
/** 윗껍데기의 한 쪽 (부채꼴 다섯 쪽) */
const CLAM_TOP = [0, 1, 2, 3, 4].map((i): ArtRegion => {
  const a = CLAM_P[i], b = CLAM_P[i + 1];
  return reg('top' + (i + 1), i % 2 ? 2 : 1, `M200 206L${a[0]} ${a[1]}A${CLAM_RHO} ${CLAM_RHO} 0 0 1 ${b[0]} ${b[1]}Z`, ...polar(200, 206, 100, 205 + 26 * (i + 0.5)));
});

const clam: ArtPage = {
  id: 'sea6', name: '조개와 진주', en: 'clam with a pearl', cost: 4,
  key: ['purple', 'pink', 'peach', 'gray', 'yellow', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 150),
    reg('sand', 5, ground(264, 256), 44, 281),
    reg('inside', 3, 'M60 200L73.1 146.8L200 206L326.9 146.8L340 200Q200 236 60 200Z', 106, 186),
    ...CLAM_TOP,
    cir('pearl', 4, 200, 188, 36, [200, 184]),
    reg('bottom', 1, 'M60 200Q200 236 340 200C340 250 278 272 200 272C122 272 60 250 60 200Z', 118, 238),
    cir('bubble1', 2, 52, 58, 20), cir('bubble2', 4, 92, 36, 15),
    reg('star', 5, star(346, 64, 27), 346, 66),
  ],
  ink: eye(176, 240, 5.5) + eye(224, 240, 5.5) + smile(200, 248, 9, 8) + line('M152 250L162 250M238 250L248 250')
    + shine(200, 188, 36) + shine(52, 58, 20)
    + line('M300 268Q308 262 316 268M82 272Q90 266 98 272') + dot(350, 276) + dot(366, 262),
};

/** 바다 친구 */
export const SEA_PAGES: ArtPage[] = [crab, starfish, jellyfish, puffer, seal, clam];
