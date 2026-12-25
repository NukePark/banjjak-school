// 색칠 그림을 그리는 도구: 그림 한 장의 모양(타입)과, 칸·선을 만드는 작은 함수들.
// 그림 파일(art-pages*.ts)이 같이 쓴다. 그림 크기는 400×300.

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
export const f = (n: number) => +n.toFixed(1);
export const C = (cx: number, cy: number, r: number) => `M${f(cx - r)} ${cy}A${r} ${r} 0 1 0 ${f(cx + r)} ${cy}A${r} ${r} 0 1 0 ${f(cx - r)} ${cy}Z`;
/** 타원 (rot: 시계 방향으로 기울인 각도) */
export const E = (cx: number, cy: number, rx: number, ry: number, rot = 0) => {
  const a = (rot * Math.PI) / 180, dx = rx * Math.cos(a), dy = rx * Math.sin(a);
  return `M${f(cx - dx)} ${f(cy - dy)}A${rx} ${ry} ${rot} 1 0 ${f(cx + dx)} ${f(cy + dy)}A${rx} ${ry} ${rot} 1 0 ${f(cx - dx)} ${f(cy - dy)}Z`;
};
/** 둥근 네모 */
export const R = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}L${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}L${x + w} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}L${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z`;
/** (0,0)을 가운데로 그린 모양을 옮기고 키운다 (M·L·C·Q만 쓴 길) */
export const put = (tpl: string, cx: number, cy: number, s = 1) => {
  let i = 0;
  return tpl.replace(/-?\d+(\.\d+)?/g, (m) => String(f((i++ % 2 ? cy : cx) + s * +m)));
};
export const HEART = 'M0 19C-32 -2 -25 -22 -11 -22C-4 -22 0 -17 0 -12C0 -17 4 -22 11 -22C25 -22 32 -2 0 19Z';
export const CLOUD = 'M-25 24C-47 24 -50 -3 -28 -7C-26 -30 10 -32 17 -11C40 -17 50 17 27 24Z';
export const FLAME = 'M0 -17C11 -4 11 9 0 11C-11 9 -11 -4 0 -17Z';
export const star = (cx: number, cy: number, R0: number, inner = 0.52) => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? R0 * inner : R0;
    p.push(`${f(cx + Math.cos(a) * q)} ${f(cy + Math.sin(a) * q)}`);
  }
  return `M${p.join('L')}Z`;
};
/** 꽃잎이 n장인 꽃 (둥근 꽃잎이 이어진 한 칸) */
export const bloom = (cx: number, cy: number, r0: number, n = 5) => {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2 - Math.PI / n;
    return [f(cx + Math.cos(a) * r0), f(cy + Math.sin(a) * r0)];
  });
  const rho = f(r0 * Math.sin(Math.PI / n) * 1.12);
  return `M${pts[0][0]} ${pts[0][1]}` + pts.map((_, i) => { const q = pts[(i + 1) % n]; return `A${rho} ${rho} 0 1 1 ${q[0]} ${q[1]}`; }).join('') + 'Z';
};
/** 좌우로 뒤집기 (x = 200 기준) */
export const mir = (d: string) =>
  d.replace(/([MLCQAZ])([^MLCQAZ]*)/g, (_, c: string, rest: string) => {
    const v = rest.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (c === 'A') return `A${v[0]} ${v[1]} ${-v[2]} ${v[3]} ${1 - v[4]} ${f(ART_W - v[5])} ${v[6]}`;
    return c + v.map((x, i) => (i % 2 ? x : f(ART_W - x))).join(' ');
  });

export const BG = R(8, 8, 384, 284, 20);
/** 바탕 아래쪽의 땅 (y0: 양 끝 높이, ym: 가운데로 당기는 높이) */
export const ground = (y0: number, ym: number) => `M8 ${y0}Q200 ${ym} 392 ${y0}L392 272Q392 292 372 292L28 292Q8 292 8 272Z`;

export const reg = (id: string, n: number, d: string, x: number, y: number): ArtRegion => ({ id, n, d, at: [x, y] });
export const cir = (id: string, n: number, cx: number, cy: number, r: number, at?: [number, number]): ArtRegion => ({ id, n, d: C(cx, cy, r), at: at ?? [cx, cy] });
export const ell = (id: string, n: number, cx: number, cy: number, rx: number, ry: number, rot = 0, at?: [number, number]): ArtRegion => ({ id, n, d: E(cx, cy, rx, ry, rot), at: at ?? [cx, cy] });
export const box = (id: string, n: number, x: number, y: number, w: number, h: number, r: number, at?: [number, number]): ArtRegion => ({ id, n, d: R(x, y, w, h, r), at: at ?? [x + w / 2, y + h / 2] });
/** 좌우 짝: 왼쪽 칸과 그 거울상 */
export const pair = (id: string, n: number, d: string, x: number, y: number, n2 = n): ArtRegion[] => [reg(id + 'L', n, d, x, y), reg(id + 'R', n2, mir(d), ART_W - x, y)];

/* ----- 선(ink) 만들기 ----- */
export const eye = (x: number, y: number, r = 5.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.34)}" fill="#fff" stroke="none"/>`;
export const smile = (x: number, y: number, w: number, dip = w * 0.9) => `<path d="M${x - w} ${y}Q${x} ${f(y + dip)} ${x + w} ${y}"/>`;
export const line = (d: string) => `<path d="${d}"/>`;
export const dot = (x: number, y: number, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
/** 해님의 햇살 */
export const rays = (cx: number, cy: number, r1: number, r2: number, n = 8, from = 0) =>
  line(Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n + from;
    return `M${f(cx + Math.cos(a) * r1)} ${f(cy + Math.sin(a) * r1)}L${f(cx + Math.cos(a) * r2)} ${f(cy + Math.sin(a) * r2)}`;
  }).join(''));
