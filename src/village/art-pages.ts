// 색칠 공부 데이터: 색깔·특별 물감·선 그림. 그림은 모두 이 앱을 위해 새로 그린 것(400×300).
// 그림 한 장 = 칠하는 칸(regions, 앞의 칸 위에 뒤의 칸이 겹쳐 그려진다) + 칠하지 않는 선(ink: 눈·입 등).
// 칸마다 숫자(1~6)가 있고, key[숫자-1]이 "숫자대로" 놀이에서 그 숫자의 색이다.
// 그림을 늘리려면 PAGES에 하나 추가 → npm run assets:audio (이름을 읽어 주려면)

/* ================= 색깔과 물감 ================= */

export interface Paint {
  id: string;
  name: string;
  en: string;
  /** 0 = 처음부터 있는 색 */
  cost: number;
  /** 단색 */
  hex?: string;
  /** 무늬·그라데이션: <defs>에 넣을 SVG를 만든다 (id는 그림마다 다르게 붙인다) */
  def?: (id: string) => string;
}

/** 처음부터 있는 색 12가지 */
export const ART_COLORS: Paint[] = [
  { id: 'red', name: '빨강', en: 'red', cost: 0, hex: '#ff5a6e' },
  { id: 'orange', name: '주황', en: 'orange', cost: 0, hex: '#ff9a3d' },
  { id: 'yellow', name: '노랑', en: 'yellow', cost: 0, hex: '#ffd83d' },
  { id: 'lime', name: '연두', en: 'light green', cost: 0, hex: '#a8e063' },
  { id: 'green', name: '초록', en: 'green', cost: 0, hex: '#3fbf6f' },
  { id: 'sky', name: '하늘색', en: 'sky blue', cost: 0, hex: '#7fd6ff' },
  { id: 'blue', name: '파랑', en: 'blue', cost: 0, hex: '#4d86f0' },
  { id: 'purple', name: '보라', en: 'purple', cost: 0, hex: '#a474f2' },
  { id: 'pink', name: '분홍', en: 'pink', cost: 0, hex: '#ff8fc7' },
  { id: 'peach', name: '살구색', en: 'peach', cost: 0, hex: '#ffd0a8' },
  { id: 'brown', name: '갈색', en: 'brown', cost: 0, hex: '#b9814f' },
  { id: 'gray', name: '회색', en: 'gray', cost: 0, hex: '#bcb7cc' },
];

const grad = (stops: [number, string][], x2 = 1, y2 = 1) => (id: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const pat = (size: number, body: string, rotate = 0) => (id: string) =>
  `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"${rotate ? ` patternTransform="rotate(${rotate})"` : ''}>${body}</pattern>`;
const sparkle = (x: number, y: number, r: number, c = '#fff') =>
  `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const miniHeart = (x: number, y: number, s: number, c: string) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6C-10 -1 -8 -8 -3 -8C-1 -8 0 -6 0 -5C0 -6 1 -8 3 -8C8 -8 10 -1 0 6Z" fill="${c}"/>`;
const miniStar = (x: number, y: number, R: number, c: string) => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? R * 0.48 : R;
    p.push(`${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`);
  }
  return `<polygon points="${p.join(' ')}" fill="${c}"/>`;
};
const miniFlower = (x: number, y: number, c: string) =>
  `<g transform="translate(${x} ${y})" fill="${c}"><circle cy="-4.6" r="3.4"/><circle cx="4.4" cy="-1.4" r="3.4"/><circle cx="2.7" cy="3.7" r="3.4"/><circle cx="-2.7" cy="3.7" r="3.4"/><circle cx="-4.4" cy="-1.4" r="3.4"/><circle r="2.6" fill="#ffd83d"/></g>`;

/** 별로 사는 특별 물감 (한 번 사면 늘 쓸 수 있다) */
export const ART_PAINTS: Paint[] = [
  { id: 'dots', name: '물방울 무늬', en: 'polka dots', cost: 4, def: pat(26, `<rect width="26" height="26" fill="#ff8fc7"/><circle cx="6.5" cy="6.5" r="4.2" fill="#fff"/><circle cx="19.5" cy="19.5" r="4.2" fill="#fff"/>`) },
  { id: 'stripes', name: '줄무늬', en: 'stripes', cost: 4, def: pat(20, `<rect width="20" height="20" fill="#fff"/><rect width="10" height="20" fill="#b79bff"/>`, 45) },
  { id: 'checks', name: '체크 무늬', en: 'checks', cost: 4, def: pat(24, `<rect width="24" height="24" fill="#fff"/><rect width="12" height="24" fill="#5cc8f5" opacity=".55"/><rect width="24" height="12" fill="#5cc8f5" opacity=".55"/>`) },
  { id: 'gold', name: '금색', en: 'gold', cost: 5, def: grad([[0, '#fff6c2'], [0.35, '#ffd23d'], [0.6, '#f2a900'], [0.8, '#ffe27a'], [1, '#f5b400']]) },
  { id: 'silver', name: '은색', en: 'silver', cost: 5, def: grad([[0, '#ffffff'], [0.35, '#d5d9e6'], [0.6, '#a3abc2'], [0.8, '#f0f2f8'], [1, '#b9c0d4']]) },
  { id: 'hearts', name: '하트 무늬', en: 'hearts', cost: 6, def: pat(30, `<rect width="30" height="30" fill="#ffe1ef"/>${miniHeart(8, 9, 0.9, '#ff5fa2')}${miniHeart(23, 24, 0.9, '#ff9fd0')}`) },
  { id: 'stars', name: '별 무늬', en: 'stars', cost: 6, def: pat(32, `<rect width="32" height="32" fill="#8f6bf2"/>${miniStar(8, 9, 6.5, '#ffe27a')}${miniStar(24, 25, 6.5, '#fff')}`) },
  { id: 'flowers', name: '꽃무늬', en: 'flowers', cost: 6, def: pat(34, `<rect width="34" height="34" fill="#d8f7d0"/>${miniFlower(9, 9, '#ff8fc7')}${miniFlower(26, 26, '#b48cff')}`) },
  { id: 'sunset', name: '노을', en: 'sunset', cost: 6, def: grad([[0, '#8f7bea'], [0.5, '#ff8fc0'], [1, '#ffd98a']], 0, 1) },
  { id: 'ocean', name: '바다', en: 'ocean', cost: 6, def: grad([[0, '#8ff5dc'], [0.5, '#4fb8f2'], [1, '#7d6ff0']], 0, 1) },
  { id: 'rainbow', name: '무지개', en: 'rainbow', cost: 8, def: grad([[0, '#ff6b81'], [0.2, '#ffa64d'], [0.4, '#ffe14d'], [0.6, '#6fdc8c'], [0.8, '#5cb8ff'], [1, '#b58cff']], 1, 0.35) },
  { id: 'glitter', name: '반짝이', en: 'glitter', cost: 8, def: pat(40, `<rect width="40" height="40" fill="#f59ae0"/>${sparkle(10, 11, 7)}${sparkle(30, 29, 8)}${sparkle(31, 8, 3.5, '#fff7b0')}${sparkle(9, 32, 3.5, '#fff7b0')}<circle cx="20" cy="20" r="1.6" fill="#fff"/><circle cx="21" cy="3" r="1.3" fill="#fff"/><circle cx="3" cy="21" r="1.3" fill="#fff"/><circle cx="38" cy="19" r="1.2" fill="#fff7b0"/><circle cx="19" cy="38" r="1.2" fill="#fff7b0"/>`) },
];

export const ALL_PAINTS = [...ART_COLORS, ...ART_PAINTS];
const PAINT_MAP = new Map(ALL_PAINTS.map((p) => [p.id, p]));
export const paintById = (id: string | undefined) => (id ? PAINT_MAP.get(id) : undefined);

/* ================= 그림 ================= */

export interface ArtRegion {
  id: string;
  /** 숫자대로 칠할 때의 숫자 (1~6) */
  n: number;
  /** 닫힌 길 */
  d: string;
  /** 숫자를 적는 자리 (칸에서 보이는 곳) */
  at: [number, number];
}
export interface ArtPage {
  id: string;
  name: string;
  en: string;
  /** 0 = 처음부터 있는 그림 */
  cost: number;
  /** 숫자 1, 2, 3…의 색 (ART_COLORS의 id) */
  key: string[];
  regions: ArtRegion[];
  /** 칠하지 않는 선 (눈·입·무늬). 선 색은 currentColor */
  ink: string;
}

export const ART_W = 400;
export const ART_H = 300;
/** 선 색: 진한 자두색 */
export const ART_INK = '#4b2e6e';

/* ----- 모양 만들기 ----- */
const f = (n: number) => +n.toFixed(1);
const C = (cx: number, cy: number, r: number) => `M${f(cx - r)} ${cy}A${r} ${r} 0 1 0 ${f(cx + r)} ${cy}A${r} ${r} 0 1 0 ${f(cx - r)} ${cy}Z`;
/** 타원 (rot: 시계 방향으로 기울인 각도) */
const E = (cx: number, cy: number, rx: number, ry: number, rot = 0) => {
  const a = (rot * Math.PI) / 180, dx = rx * Math.cos(a), dy = rx * Math.sin(a);
  return `M${f(cx - dx)} ${f(cy - dy)}A${rx} ${ry} ${rot} 1 0 ${f(cx + dx)} ${f(cy + dy)}A${rx} ${ry} ${rot} 1 0 ${f(cx - dx)} ${f(cy - dy)}Z`;
};
/** 둥근 네모 */
const R = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}L${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}L${x + w} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}L${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z`;
/** (0,0)을 가운데로 그린 모양을 옮기고 키운다 (M·L·C·Q만 쓴 길) */
const put = (tpl: string, cx: number, cy: number, s = 1) => {
  let i = 0;
  return tpl.replace(/-?\d+(\.\d+)?/g, (m) => String(f((i++ % 2 ? cy : cx) + s * +m)));
};
const HEART = 'M0 19C-32 -2 -25 -22 -11 -22C-4 -22 0 -17 0 -12C0 -17 4 -22 11 -22C25 -22 32 -2 0 19Z';
const CLOUD = 'M-25 24C-47 24 -50 -3 -28 -7C-26 -30 10 -32 17 -11C40 -17 50 17 27 24Z';
const FLAME = 'M0 -17C11 -4 11 9 0 11C-11 9 -11 -4 0 -17Z';
const star = (cx: number, cy: number, R0: number, inner = 0.52) => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? R0 * inner : R0;
    p.push(`${f(cx + Math.cos(a) * q)} ${f(cy + Math.sin(a) * q)}`);
  }
  return `M${p.join('L')}Z`;
};
/** 꽃잎이 n장인 꽃 (둥근 꽃잎이 이어진 한 칸) */
const bloom = (cx: number, cy: number, r0: number, n = 5) => {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2 - Math.PI / n;
    return [f(cx + Math.cos(a) * r0), f(cy + Math.sin(a) * r0)];
  });
  const rho = f(r0 * Math.sin(Math.PI / n) * 1.12);
  return `M${pts[0][0]} ${pts[0][1]}` + pts.map((_, i) => { const q = pts[(i + 1) % n]; return `A${rho} ${rho} 0 1 1 ${q[0]} ${q[1]}`; }).join('') + 'Z';
};
/** 좌우로 뒤집기 (x = 200 기준) */
const mir = (d: string) =>
  d.replace(/([MLCQAZ])([^MLCQAZ]*)/g, (_, c: string, rest: string) => {
    const v = rest.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (c === 'A') return `A${v[0]} ${v[1]} ${-v[2]} ${v[3]} ${1 - v[4]} ${f(ART_W - v[5])} ${v[6]}`;
    return c + v.map((x, i) => (i % 2 ? x : f(ART_W - x))).join(' ');
  });

const BG = R(8, 8, 384, 284, 20);
/** 바탕 아래쪽의 땅 (y0: 양 끝 높이, ym: 가운데로 당기는 높이) */
const ground = (y0: number, ym: number) => `M8 ${y0}Q200 ${ym} 392 ${y0}L392 272Q392 292 372 292L28 292Q8 292 8 272Z`;

const reg = (id: string, n: number, d: string, x: number, y: number): ArtRegion => ({ id, n, d, at: [x, y] });
const cir = (id: string, n: number, cx: number, cy: number, r: number, at?: [number, number]): ArtRegion => ({ id, n, d: C(cx, cy, r), at: at ?? [cx, cy] });
const ell = (id: string, n: number, cx: number, cy: number, rx: number, ry: number, rot = 0, at?: [number, number]): ArtRegion => ({ id, n, d: E(cx, cy, rx, ry, rot), at: at ?? [cx, cy] });
const box = (id: string, n: number, x: number, y: number, w: number, h: number, r: number, at?: [number, number]): ArtRegion => ({ id, n, d: R(x, y, w, h, r), at: at ?? [x + w / 2, y + h / 2] });
/** 좌우 짝: 왼쪽 칸과 그 거울상 */
const pair = (id: string, n: number, d: string, x: number, y: number, n2 = n): ArtRegion[] => [reg(id + 'L', n, d, x, y), reg(id + 'R', n2, mir(d), ART_W - x, y)];

/* ----- 선(ink) 만들기 ----- */
const eye = (x: number, y: number, r = 5.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.34)}" fill="#fff" stroke="none"/>`;
const smile = (x: number, y: number, w: number, dip = w * 0.9) => `<path d="M${x - w} ${y}Q${x} ${f(y + dip)} ${x + w} ${y}"/>`;
const line = (d: string) => `<path d="${d}"/>`;
const dot = (x: number, y: number, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
/** 해님의 햇살 */
const rays = (cx: number, cy: number, r1: number, r2: number, n = 8, from = 0) =>
  line(Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n + from;
    return `M${f(cx + Math.cos(a) * r1)} ${f(cy + Math.sin(a) * r1)}L${f(cx + Math.cos(a) * r2)} ${f(cy + Math.sin(a) * r2)}`;
  }).join(''));

/* ----- 그림들 ----- */

const butterfly: ArtPage = {
  id: 'butterfly', name: '나비', en: 'butterfly', cost: 0,
  key: ['pink', 'purple', 'yellow', 'brown', 'peach', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    ...pair('wingU', 1, 'M196 152C162 52 58 28 48 94C42 150 120 174 196 160Z', 152, 128),
    ...pair('wingD', 2, 'M196 164C130 160 76 194 94 238C110 274 186 246 198 182Z', 160, 196),
    cir('spotUL', 3, 104, 96, 25), cir('spotUR', 3, 296, 96, 25),
    cir('spotDL', 3, 126, 220, 16), cir('spotDR', 3, 274, 220, 16),
    ell('body', 4, 200, 172, 15, 64, 0, [200, 196]),
    cir('head', 5, 200, 92, 23, [200, 79]),
  ],
  ink: line('M191 72C186 52 176 40 162 38M209 72C214 52 224 40 238 38') + dot(162, 38, 4.5) + dot(238, 38, 4.5)
    + eye(192, 92, 3.4) + eye(208, 92, 3.4) + smile(200, 100, 6, 5)
    + line('M186.5 148Q200 155 213.5 148M185.5 172Q200 179 214.5 172'),
};

const PETALS = [0, 1, 2, 3, 4, 5].map((i) => {
  const a = (Math.PI / 3) * i - Math.PI / 2;
  return { x: 200 + Math.cos(a) * 46, y: 112 + Math.sin(a) * 46, lx: 200 + Math.cos(a) * 58, ly: 112 + Math.sin(a) * 58 };
});
const flower: ArtPage = {
  id: 'flower', name: '꽃', en: 'flower', cost: 0,
  key: ['pink', 'purple', 'yellow', 'green', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    cir('sun', 3, 334, 64, 30),
    box('stem', 4, 191, 150, 18, 118, 9, [200, 212]),
    reg('ground', 5, ground(256, 234), 56, 276),
    ...pair('leaf', 4, 'M193 240C148 242 114 216 106 186C148 178 186 202 193 230Z', 146, 212),
    ...PETALS.map((p, i) => cir('petal' + (i + 1), i % 2 ? 2 : 1, f(p.x), f(p.y), 34, [f(p.lx), f(p.ly)])),
    cir('center', 3, 200, 112, 31, [200, 96]),
  ],
  ink: rays(334, 64, 38, 49, 8, Math.PI / 8) + eye(189, 110, 4.2) + eye(211, 110, 4.2) + smile(200, 120, 9, 8)
    + line('M150 198Q168 204 184 220M250 198Q232 204 216 220'),
};

const fish: ArtPage = {
  id: 'fish', name: '물고기', en: 'fish', cost: 0,
  key: ['pink', 'purple', 'yellow', 'blue', 'peach', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('sand', 5, ground(266, 250), 330, 278),
    reg('tail', 3, 'M278 150C306 110 346 88 364 96C352 132 352 168 364 204C346 212 306 190 278 150Z', 334, 150),
    reg('finT', 3, 'M144 100C150 26 240 26 262 104Z', 204, 58),
    reg('finB', 3, 'M166 210C170 268 230 268 236 208Z', 201, 240),
    ell('body', 1, 190, 150, 105, 70, 0, [170, 112]),
    reg('head', 2, 'M140 88.4A105 70 0 0 0 140 211.6Q166 150 140 88.4Z', 129, 192),
    reg('finS', 3, 'M172 160C204 146 220 178 194 196C178 192 168 176 172 160Z', 192, 174),
    cir('spot1', 2, 226, 118, 16), cir('spot2', 2, 256, 152, 16), cir('spot3', 2, 228, 188, 15),
    cir('bubble1', 4, 62, 92, 17), cir('bubble2', 4, 92, 52, 14),
  ],
  ink: `<circle cx="122" cy="134" r="11" fill="#fff"/>` + eye(120, 135, 5.5) + smile(108, 164, 9, 8)
    + line('M57 86Q60 82 65 83M88 48Q91 45 95 46') + line('M340 132L352 126M338 150L354 150M340 168L352 174'),
};

const icecream: ArtPage = {
  id: 'icecream', name: '아이스크림', en: 'ice cream', cost: 3,
  key: ['pink', 'yellow', 'purple', 'brown', 'red', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('cone', 4, 'M146 160L254 160L207 282Q200 292 193 282Z', 200, 246),
    reg('scoop1', 1, 'M132 160C132 98 268 98 268 160Q268 178 250 170Q240 190 224 172Q210 192 194 172Q180 190 164 170Q136 180 132 160Z', 150, 150),
    ell('scoop2', 2, 200, 116, 50, 40, 0, [200, 132]),
    cir('scoop3', 3, 200, 76, 33, [200, 80]),
    cir('cherry', 5, 200, 38, 15),
    reg('heart1', 5, put(HEART, 72, 100, 1.2), 72, 98),
    reg('heart2', 5, put(HEART, 334, 214, 1.1), 334, 212),
    reg('star1', 2, star(330, 88, 28), 330, 90),
    reg('star2', 2, star(70, 216, 26), 70, 218),
  ],
  ink: line('M204 24Q208 13 220 14') + line('M170 174L212 258M194 176L226 232M218 176L238 204M230 174L188 258M206 176L174 232M182 176L162 204')
    + line('M178 104L184 96M214 98L222 102M196 122L204 118M172 126L176 134M226 124L222 132M190 62L196 68M210 84L216 78'),
};

const strawberry: ArtPage = {
  id: 'strawberry', name: '딸기', en: 'strawberry', cost: 3,
  key: ['red', 'green', 'pink', 'yellow', 'sky'],
  regions: [
    reg('bg', 5, BG, 36, 36),
    reg('body', 1, 'M200 278C120 252 76 172 104 120C124 86 168 90 200 108C232 90 276 86 296 120C324 172 280 252 200 278Z', 200, 232),
    reg('stem', 2, 'M190 60C190 46 186 36 178 30C186 18 202 20 206 32C210 42 211 50 211 60Z', 196, 36),
    reg('leaf', 2, 'M200 122C184 132 164 134 146 126C158 116 168 106 178 100C162 96 148 88 142 74C160 72 178 76 190 88C190 74 194 60 200 50C206 60 210 74 210 88C222 76 240 72 258 74C252 88 238 96 222 100C232 106 242 116 254 126C236 134 216 132 200 122Z', 200, 100),
    cir('cheekL', 3, 148, 190, 15), cir('cheekR', 3, 252, 190, 15),
    reg('flower1', 3, bloom(62, 236, 17), 62, 215),
    cir('center1', 4, 62, 236, 12),
    reg('flower2', 3, bloom(338, 236, 17), 338, 215),
    cir('center2', 4, 338, 236, 12),
    reg('heart1', 1, put(HEART, 66, 84, 1.15), 66, 82),
    reg('heart2', 1, put(HEART, 334, 84, 1.15), 334, 82),
  ],
  ink: eye(174, 172, 6) + eye(226, 172, 6) + smile(200, 186, 11, 11)
    + [[132, 150], [268, 150], [200, 148], [120, 196], [280, 196], [156, 232], [244, 232], [166, 136], [234, 136], [200, 258]]
      .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4.4" fill="currentColor" stroke="none"/>`).join(''),
};

const cat: ArtPage = {
  id: 'cat', name: '고양이', en: 'cat', cost: 3,
  key: ['orange', 'pink', 'yellow', 'red', 'purple', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    ...pair('ear', 1, 'M94 132L98 46Q100 32 113 39L188 86Z', 108, 60),
    ell('head', 1, 200, 160, 118, 96, 0, [200, 126]),
    cir('cheekL', 2, 126, 192, 21), cir('cheekR', 2, 274, 192, 21),
    reg('nose', 4, 'M184 178Q200 170 216 178Q212 196 200 199Q188 196 184 178Z', 200, 185),
    ...pair('bow', 5, 'M197 262L148 236Q138 262 148 288Z', 162, 262),
    cir('knot', 2, 200, 262, 15),
    cir('yarn', 3, 346, 240, 30),
    reg('heart', 4, put(HEART, 62, 74, 1.15), 62, 72),
  ],
  ink: `<ellipse cx="154" cy="150" rx="11" ry="14" fill="currentColor" stroke="none"/><circle cx="150" cy="144" r="4.2" fill="#fff" stroke="none"/>`
    + `<ellipse cx="246" cy="150" rx="11" ry="14" fill="currentColor" stroke="none"/><circle cx="242" cy="144" r="4.2" fill="#fff" stroke="none"/>`
    + line('M200 199L200 208M200 208Q190 220 178 211M200 208Q210 220 222 211')
    + line('M100 180L60 170M100 196L58 200M300 180L340 170M300 196L342 200')
    + line('M116 90L118 62L138 74M284 90L282 62L262 74')
    + line('M184 78L188 98M200 74L200 98M216 78L212 98')
    + line('M326 230Q346 214 368 228M322 246Q346 232 372 248M334 262Q350 254 364 262'),
};

const bunny: ArtPage = {
  id: 'bunny', name: '토끼', en: 'rabbit', cost: 4,
  key: ['peach', 'pink', 'orange', 'green', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('ground', 5, ground(262, 242), 52, 278),
    reg('heart', 2, put(HEART, 64, 70, 1.15), 64, 68),
    ell('earL', 1, 150, 78, 27, 54, -9, [143, 38]),
    ell('earR', 1, 210, 78, 27, 54, 9, [217, 38]),
    ell('innerL', 2, 151, 86, 12, 34, -9, [151, 80]),
    ell('innerR', 2, 209, 86, 12, 34, 9, [209, 80]),
    ell('body', 1, 180, 250, 64, 40, 0, [128, 252]),
    ell('tummy', 2, 180, 258, 36, 27),
    ell('head', 1, 180, 152, 82, 66, 0, [180, 114]),
    cir('cheekL', 2, 130, 172, 16), cir('cheekR', 2, 230, 172, 16),
    reg('carrot', 3, 'M296 202C310 184 348 186 352 208C356 234 336 268 320 286C304 264 284 228 296 202Z', 322, 226),
    reg('leaf', 4, 'M322 196C304 178 300 152 314 140C322 148 326 158 325 170C332 152 346 144 358 150C358 168 346 186 328 196Z', 334, 168),
  ],
  ink: eye(156, 148, 6.5) + eye(204, 148, 6.5)
    + `<path d="M180 172C172 166 174 160 177 160C179 160 180 162 180 163C180 162 181 160 183 160C186 160 188 166 180 172Z" fill="currentColor"/>`
    + line('M180 172Q180 184 168 182M180 172Q180 184 192 182') + line('M306 222L320 228M314 248L328 250'),
};

const BANDS = [176, 146, 116, 86, 56];
const rainbow: ArtPage = {
  id: 'rainbow', name: '무지개', en: 'rainbow', cost: 4,
  key: ['red', 'yellow', 'green', 'purple', 'pink', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 30),
    ...BANDS.slice(0, 4).map((r, i) => {
      const q = BANDS[i + 1];
      return reg('band' + (i + 1), i + 1, `M${200 - r} 240A${r} ${r} 0 0 1 ${200 + r} 240L${200 + q} 240A${q} ${q} 0 0 0 ${200 - q} 240Z`, 200, 240 - (r + q) / 2);
    }),
    reg('cloudL', 5, put(CLOUD, 84, 246, 1.4), 60, 258),
    reg('cloudR', 5, put(CLOUD, 316, 246, 1.4), 340, 258),
    reg('heart', 1, put(HEART, 200, 226, 1.1), 200, 224),
    cir('sun', 2, 54, 56, 27),
    reg('star', 2, star(346, 56, 28), 346, 58),
  ],
  ink: rays(54, 56, 34, 43, 8, Math.PI / 8) + eye(74, 244, 3.6) + eye(94, 244, 3.6) + smile(84, 252, 6, 5) + eye(306, 244, 3.6) + eye(326, 244, 3.6) + smile(316, 252, 6, 5),
};

const cake: ArtPage = {
  id: 'cake', name: '케이크', en: 'cake', cost: 4,
  key: ['pink', 'peach', 'purple', 'yellow', 'red', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    ell('plate', 3, 200, 268, 162, 17, 0, [328, 270]),
    box('tier1', 2, 88, 174, 224, 92, 16, [170, 250]),
    reg('cream1', 1, 'M88 190Q88 174 104 174L296 174Q312 174 312 190L312 206Q300 230 284 206Q270 230 256 206Q242 230 228 206Q214 230 200 206Q186 230 172 206Q158 230 144 206Q130 230 116 206Q102 230 88 206Z', 107, 192),
    cir('berry1', 5, 140, 242, 14), cir('berry2', 5, 200, 244, 14), cir('berry3', 5, 260, 242, 14),
    box('tier2', 2, 128, 106, 144, 74, 14, [200, 162]),
    reg('cream2', 1, 'M128 120Q128 106 142 106L258 106Q272 106 272 120L272 132Q260 154 248 132Q236 154 224 132Q212 154 200 132Q188 154 176 132Q164 154 152 132Q140 154 128 132Z', 200, 124),
    box('candle1', 3, 154, 62, 20, 50, 7, [164, 84]),
    box('candle2', 3, 190, 52, 20, 60, 7, [200, 78]),
    box('candle3', 3, 226, 62, 20, 50, 7, [236, 84]),
    reg('flame1', 4, put(FLAME, 164, 44, 1.25), 164, 45),
    reg('flame2', 4, put(FLAME, 200, 34, 1.25), 200, 35),
    reg('flame3', 4, put(FLAME, 236, 44, 1.25), 236, 45),
  ],
  ink: line('M154 78L174 86M154 94L174 102M190 70L210 78M190 86L210 94M226 78L246 86M226 94L246 102'),
};

const house: ArtPage = {
  id: 'house', name: '집', en: 'house', cost: 5,
  key: ['red', 'yellow', 'brown', 'blue', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 34),
    cir('sun', 2, 62, 62, 28),
    reg('ground', 5, ground(250, 232), 56, 276),
    box('trunk', 3, 341, 206, 18, 56, 6, [350, 244]),
    cir('crown', 5, 350, 178, 34),
    box('chimney', 3, 246, 66, 30, 60, 5, [261, 84]),
    box('wall', 2, 112, 146, 176, 120, 8, [200, 172]),
    reg('roof', 1, 'M90 152Q84 152 90 146L194 60Q200 55 206 60L310 146Q316 152 310 152Z', 164, 128),
    reg('door', 3, 'M179 266L179 222Q179 200 200 200Q221 200 221 222L221 266Z', 200, 240),
    box('winL', 4, 128, 176, 40, 40, 7), box('winR', 4, 232, 176, 40, 40, 7),
    cir('attic', 4, 200, 112, 16),
  ],
  ink: rays(62, 62, 35, 45, 8, Math.PI / 8) + dot(213, 238, 3.2) + line('M148 176L148 216M128 196L168 196M252 176L252 216M232 196L272 196M200 96L200 128M184 112L216 112'),
};

const turtle: ArtPage = {
  id: 'turtle', name: '거북이', en: 'turtle', cost: 5,
  key: ['green', 'lime', 'yellow', 'brown', 'pink', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 34),
    cir('sun', 3, 64, 62, 28),
    reg('ground', 3, ground(252, 238), 52, 278),
    reg('tail', 2, 'M112 204L66 218Q56 230 70 236L112 236Z', 88, 226),
    box('legL', 2, 122, 220, 42, 50, 17, [143, 254]),
    box('legR', 2, 236, 220, 42, 50, 17, [257, 254]),
    ell('head', 2, 326, 186, 40, 35, 0, [332, 209]),
    reg('shell', 1, 'M100 214C100 78 300 78 300 214Z', 164, 148),
    cir('spot1', 3, 200, 160, 25), cir('spot2', 3, 146, 184, 17), cir('spot3', 3, 254, 184, 17),
    box('rim', 4, 90, 204, 220, 26, 13, [200, 217]),
    reg('flower', 5, bloom(346, 258, 15), 346, 239),
    cir('center', 3, 346, 258, 11),
  ],
  ink: rays(64, 62, 35, 45, 8, Math.PI / 8) + eye(338, 176, 5.5) + smile(344, 192, 8, 7) + line('M130 262L130 268M143 264L143 270M156 262L156 268M244 262L244 268M257 264L257 270M270 262L270 268'),
};

const rocket: ArtPage = {
  id: 'rocket', name: '로켓', en: 'rocket', cost: 5,
  key: ['red', 'gray', 'sky', 'yellow', 'orange', 'blue'],
  regions: [
    reg('bg', 6, BG, 36, 150),
    ...pair('fin', 1, 'M156 146C118 168 102 214 110 254L158 220Z', 130, 206),
    reg('flame', 5, 'M170 222C158 254 186 264 200 288C214 264 242 254 230 222Z', 200, 252),
    reg('body', 2, 'M200 22C246 58 258 128 248 212L152 212C142 128 154 58 200 22Z', 200, 184),
    reg('nose', 1, 'M200 22C220.7 38.2 234.5 61.3 242.6 90L157.4 90C165.5 61.3 179.3 38.2 200 22Z', 200, 66),
    cir('window', 3, 200, 132, 28),
    box('engine', 1, 148, 204, 104, 24, 9, [200, 216]),
    cir('planet', 5, 72, 76, 30, [72, 62]),
    cir('moon', 3, 332, 222, 25),
    reg('star1', 4, star(330, 70, 27), 330, 72),
    reg('star2', 4, star(70, 220, 24), 70, 222),
  ],
  ink: `<ellipse cx="72" cy="80" rx="46" ry="10" transform="rotate(-18 72 80)"/>` + line('M184 122Q190 112 202 110') + line('M324 214Q328 210 333 211M338 230Q341 228 344 230')
    + [[120, 40], [286, 140], [300, 262], [112, 150]].map(([x, y]) => `<path d="M${x} ${y - 7}L${x} ${y + 7}M${x - 7} ${y}L${x + 7} ${y}"/>`).join(''),
};

const tree: ArtPage = {
  id: 'tree', name: '크리스마스트리', en: 'Christmas tree', cost: 5,
  key: ['green', 'yellow', 'red', 'brown', 'sky', 'blue'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('ground', 5, ground(256, 240), 150, 278),
    box('trunk', 4, 185, 234, 30, 40, 5, [200, 262]),
    reg('tier3', 1, 'M104 246Q98 246 102 240L196 148Q200 144 204 148L298 240Q302 246 296 246Z', 200, 226),
    reg('tier2', 1, 'M122 192Q116 192 120 186L196 100Q200 96 204 100L280 186Q284 192 278 192Z', 200, 172),
    reg('tier1', 1, 'M142 138Q136 138 140 132L196 62Q200 57 204 62L260 132Q264 138 258 138Z', 200, 98),
    reg('star', 2, star(200, 42, 25), 200, 44),
    cir('ball1', 3, 200, 122, 13), cir('ball2', 2, 168, 170, 13), cir('ball3', 5, 232, 170, 13),
    cir('ball4', 3, 152, 226, 13), cir('ball5', 2, 248, 226, 13),
    box('gift1', 3, 50, 228, 56, 46, 7, [64, 262]),
    box('gift2', 2, 296, 220, 62, 54, 7, [312, 258]),
  ],
  ink: line('M78 228L78 274M50 250L106 250M78 228C64 210 54 224 78 228C92 210 102 224 78 228') + line('M327 220L327 274M296 246L358 246M327 220C312 200 300 216 327 220C342 200 354 216 327 220')
    + [[70, 60], [330, 74], [96, 130], [320, 150], [52, 170]].map(([x, y]) => `<path d="M${x} ${y - 6}L${x} ${y + 6}M${x - 6} ${y}L${x + 6} ${y}"/>`).join(''),
};

const balloon: ArtPage = {
  id: 'balloon', name: '열기구', en: 'hot air balloon', cost: 6,
  key: ['pink', 'purple', 'yellow', 'brown', 'red', 'sky'],
  regions: [
    reg('bg', 6, BG, 32, 142),
    cir('sun', 3, 58, 58, 26),
    reg('cloud1', 2, put(CLOUD, 76, 236, 1.25), 76, 238),
    reg('cloud2', 2, put(CLOUD, 336, 250, 1.0), 336, 252),
    ell('mini', 1, 336, 122, 30, 36),
    reg('outer', 1, 'M200 22C296 22 338 92 322 146C310 186 262 208 238 228L162 228C138 208 90 186 78 146C62 92 104 22 200 22Z', 104, 124),
    reg('mid', 2, 'M200 22C150 36 84 130 176 228L224 228C316 130 250 36 200 22Z', 148, 150),
    reg('center', 3, 'M200 22C180 40 158 130 190 228L210 228C242 130 220 40 200 22Z', 200, 174),
    reg('heart', 5, put(HEART, 200, 112, 0.85), 200, 110),
    box('band', 5, 156, 220, 88, 20, 8, [200, 230]),
    box('basket', 4, 174, 256, 52, 30, 9, [200, 271]),
  ],
  ink: rays(58, 58, 33, 42, 8, Math.PI / 8) + line('M166 240L180 256M234 240L220 256') + line('M326 156L329 172M346 156L343 172M327 172L345 172L343 184L329 184Z')
    + line('M318 108Q336 118 354 108'),
};

const unicorn: ArtPage = {
  id: 'unicorn', name: '유니콘', en: 'unicorn', cost: 8,
  key: ['pink', 'purple', 'sky', 'yellow', 'peach', 'lime'],
  regions: [
    reg('bg', 6, BG, 36, 150),
    reg('star1', 4, star(58, 58, 25), 58, 60),
    reg('star2', 4, star(340, 62, 27), 340, 64),
    reg('heart1', 1, put(HEART, 332, 150, 1.05), 332, 148),
    reg('heart2', 2, put(HEART, 318, 236, 1.25), 318, 234),
    cir('mane1', 1, 122, 124, 36, [102, 112]), cir('mane2', 2, 100, 176, 36, [84, 176]),
    cir('mane3', 3, 104, 232, 35, [88, 238]), cir('mane4', 1, 136, 266, 24, [128, 272]),
    reg('horn', 4, 'M206 14Q210 14 212 20L232 96L180 96L200 20Q202 14 206 14Z', 206, 56),
    ell('earL', 5, 150, 84, 17, 34, -24, [143, 70]),
    ell('earR', 5, 262, 84, 17, 34, 24, [269, 70]),
    ell('head', 5, 206, 168, 76, 90, 0, [226, 126]),
    reg('bang', 2, 'M150 126C130 96 160 66 194 80C218 62 252 80 246 106C224 96 186 100 150 126Z', 190, 96),
    ell('muzzle', 1, 206, 228, 48, 31, 0, [206, 216]),
    cir('cheekL', 1, 150, 192, 13), cir('cheekR', 1, 262, 192, 13),
  ],
  ink: eye(174, 160, 8) + eye(238, 160, 8) + line('M162 150L154 144M166 146L160 138M250 150L258 144M246 146L252 138')
    + `<ellipse cx="193" cy="230" rx="3.4" ry="5" fill="currentColor" stroke="none"/><ellipse cx="219" cy="230" rx="3.4" ry="5" fill="currentColor" stroke="none"/>`
    + smile(206, 242, 10, 7) + line('M194 44L220 52M188 70L226 78') + line('M149 68L154 92M263 68L258 92'),
};

/** 그림 목록 (앞의 세 장은 처음부터 있다) */
export const ART_PAGES: ArtPage[] = [butterfly, flower, fish, icecream, strawberry, cat, bunny, rainbow, cake, house, turtle, rocket, tree, balloon, unicorn];
const PAGE_MAP = new Map(ART_PAGES.map((p) => [p.id, p]));
export const artPage = (id: string) => PAGE_MAP.get(id);

/** "숫자대로" 놀이에서 다 칠해졌는가: 모든 칸이 제 숫자의 색 */
export const numberDone = (page: ArtPage, colors: Record<string, string> = {}) => page.regions.every((r) => colors[r.id] === page.key[r.n - 1]);
/** 빈칸 없이 다 칠했는가 */
export const allColored = (page: ArtPage, colors: Record<string, string> = {}) => page.regions.every((r) => !!paintById(colors[r.id]));
/** 다 칠해서 받는 별 (숫자대로, 그림마다 한 번) */
export const ART_BONUS = 3;
/** 방에 거는 액자의 물건 id */
export const artFrameId = (pageId: string) => `art-${pageId}`;
