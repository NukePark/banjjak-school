// 캐릭터 12종: 모두 이 앱을 위해 새로 디자인한 친구들 (다른 회사 캐릭터를 닮게 그리지 않는다)
// 새 친구를 늘리려면: draw.ts에 몸 그림 + 여기 CHARACTERS에 한 줄 (부위 색, 아이템 위치)
import { josa } from '../core/korean';
import { greeting } from '../content/lines';
import { BODIES } from './draw';
import { accById, COLORS, type Part, type Slot } from './items';

export type CharId = string;
type AnchorSlot = Exclude<Slot, 'effect'>;
/** 아이템 위치: 가운데 x, y와 크기 s (300×420 그림 기준) */
export interface Anchor { x: number; y: number; s: number }

export interface CharDef {
  id: CharId;
  name: string;
  cost: number;
  /** 배경 세계 */
  world: string;
  /** 색을 바꿀 수 있는 부위와 원래 색 */
  parts: Partial<Record<Part, string>>;
  anchors: Record<AnchorSlot, Anchor>;
  /** 제일 좋아하는 간식 (주면 마음이 두 배) */
  fav: string[];
}

const girlAnchors: Record<AnchorSlot, Anchor> = {
  head: { x: 150, y: 50, s: 76 }, hair: { x: 190, y: 82, s: 34 }, face: { x: 150, y: 108, s: 76 }, neck: { x: 150, y: 158, s: 50 },
  hand: { x: 194, y: 236, s: 62 }, back: { x: 150, y: 200, s: 150 }, pet: { x: 250, y: 356, s: 82 },
};

export const CHARACTERS: CharDef[] = [
  { id: 'mermaid', name: '인어', cost: 0, world: 'sea', fav: ['strawberry', 'shavedice'], parts: { hair: '#c98a4b', tail: '#b06ad9', top: '#ff8fc7' },
    anchors: { head: { x: 150, y: 44, s: 74 }, hair: { x: 190, y: 78, s: 34 }, face: { x: 150, y: 102, s: 74 }, neck: { x: 150, y: 152, s: 50 }, hand: { x: 198, y: 222, s: 62 }, back: { x: 150, y: 190, s: 150 }, pet: { x: 248, y: 350, s: 84 } } },
  { id: 'unicorn', name: '유니콘', cost: 15, world: 'sky', fav: ['carrot', 'apple'], parts: { mane: '#ff8fc7', horn: '#ffc83d' },
    anchors: { head: { x: 116, y: 96, s: 60 }, hair: { x: 134, y: 120, s: 30 }, face: { x: 92, y: 148, s: 62 }, neck: { x: 122, y: 200, s: 50 }, hand: { x: 46, y: 214, s: 56 }, back: { x: 178, y: 226, s: 150 }, pet: { x: 262, y: 362, s: 78 } } },
  { id: 'fairy', name: '눈꽃 요정', cost: 30, world: 'snow', fav: ['icecream2', 'blueberry'], parts: { hair: '#b9a0e6', dress: '#8fe0d0', wing: '#e2f5ff' },
    anchors: { head: { x: 150, y: 48, s: 72 }, hair: { x: 188, y: 84, s: 32 }, face: { x: 150, y: 108, s: 72 }, neck: { x: 150, y: 158, s: 48 }, hand: { x: 192, y: 234, s: 62 }, back: { x: 150, y: 196, s: 150 }, pet: { x: 250, y: 356, s: 80 } } },
  { id: 'princess', name: '별 공주', cost: 50, world: 'night', fav: ['cake', 'peach'], parts: { hair: '#ffd36b', dress: '#ff9ccf' }, anchors: girlAnchors },
  { id: 'bunny', name: '토끼 제빵사', cost: 70, world: 'bakery', fav: ['carrot', 'croissant'], parts: { hair: '#a8754a', dress: '#ffd0e6', apron: '#ff6fae' }, anchors: girlAnchors },
  { id: 'dragon', name: '아기 용', cost: 90, world: 'candy', fav: ['chocolate', 'mango'], parts: { fur: '#8fd6b5', horn: '#ffd84d', wing: '#ffb3d9' },
    anchors: { head: { x: 150, y: 72, s: 78 }, hair: { x: 204, y: 104, s: 32 }, face: { x: 150, y: 150, s: 94 }, neck: { x: 150, y: 222, s: 56 }, hand: { x: 216, y: 282, s: 60 }, back: { x: 150, y: 222, s: 160 }, pet: { x: 256, y: 370, s: 74 } } },
  { id: 'cat', name: '고양이 마법사', cost: 110, world: 'magic', fav: ['milk', 'sushi'], parts: { hair: '#3d3a72', cape: '#9b6cf0', dress: '#ff9ccf' }, anchors: girlAnchors },
  { id: 'flower', name: '꽃 요정', cost: 130, world: 'garden', fav: ['honey', 'cherry'], parts: { hair: '#e38bb5', dress: '#ffb3d9', wing: '#9be3a6' }, anchors: girlAnchors },
  { id: 'sheep', name: '구름 양', cost: 160, world: 'cloud', fav: ['melon', 'cookie'], parts: { fur: '#fdf8ff' },
    anchors: { head: { x: 150, y: 66, s: 74 }, hair: { x: 186, y: 98, s: 30 }, face: { x: 150, y: 162, s: 80 }, neck: { x: 150, y: 214, s: 52 }, hand: { x: 222, y: 272, s: 58 }, back: { x: 150, y: 244, s: 160 }, pet: { x: 256, y: 372, s: 72 } } },
  { id: 'penguin', name: '펭귄 탐험가', cost: 190, world: 'ice', fav: ['riceball', 'shavedice'], parts: { fur: '#4a5fa8', scarf: '#ff6fae' },
    anchors: { head: { x: 150, y: 112, s: 70 }, hair: { x: 184, y: 140, s: 30 }, face: { x: 150, y: 160, s: 80 }, neck: { x: 150, y: 222, s: 56 }, hand: { x: 240, y: 290, s: 58 }, back: { x: 150, y: 244, s: 170 }, pet: { x: 60, y: 372, s: 72 } } },
  { id: 'whale', name: '무지개 고래', cost: 230, world: 'ocean', fav: ['blueberry', 'watermelon'], parts: { fur: '#8fc9ff' },
    anchors: { head: { x: 150, y: 128, s: 66 }, hair: { x: 196, y: 162, s: 32 }, face: { x: 118, y: 222, s: 78 }, neck: { x: 120, y: 262, s: 46 }, hand: { x: 250, y: 286, s: 56 }, back: { x: 160, y: 204, s: 160 }, pet: { x: 60, y: 362, s: 74 } } },
  { id: 'squirrel', name: '다람쥐 기사', cost: 270, world: 'forest', fav: ['nut', 'pancakes'], parts: { fur: '#d98a4b', cape: '#b06ad9' },
    anchors: { head: { x: 150, y: 78, s: 72 }, hair: { x: 190, y: 104, s: 30 }, face: { x: 150, y: 140, s: 78 }, neck: { x: 150, y: 196, s: 50 }, hand: { x: 98, y: 262, s: 58 }, back: { x: 150, y: 224, s: 150 }, pet: { x: 62, y: 368, s: 72 } } },
];
export const charById = (id: string) => CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
export const charGreeting = (c: CharDef) => greeting(josa(c.name, '이야', '야'));

/** 입은 것: 자리마다 장식 하나, 부위마다 색 하나 */
export interface Outfit {
  slots: Partial<Record<Slot, string>>;
  col: Partial<Record<Part, string>>;
}
export const emptyOutfit = (): Outfit => ({ slots: {}, col: {} });

/* ---------- 그리기 ---------- */

const GRADIENTS: Record<string, string[]> = {
  gold: ['#fff1a8', '#ffd23d', '#e0a400'],
  silver: ['#ffffff', '#d9dde8', '#a9b0c4'],
  cotton: ['#ffb3d9', '#ffe3f1', '#a9d8ff'],
  sunset: ['#ffe27a', '#ff9fb0', '#a66ef0'],
  ocean: ['#7fe3d0', '#5fb0ff', '#7d5ce0'],
  rainbow: ['#ff7fbf', '#ffd36b', '#7fe3a0', '#6fd6ff', '#b28cff'],
  galaxy: ['#2b2a6b', '#7d4cc9', '#ff7fbf', '#2b2a6b'],
};
const gradDefs = (gid: string) =>
  `<defs>${Object.entries(GRADIENTS).map(([k, stops]) => `<linearGradient id="${gid}-${k}" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')}</defs>`;

/** 색 값 → CSS (그라데이션은 이 그림 안의 id로) */
export const colorCss = (value: string, gid: string) => (value.startsWith('grad:') ? `url(#${gid}-${value.slice(5)})` : value);
export const colorById = (id: string) => COLORS.find((c) => c.id === id);
/** 부위 그림(PartIcon)에 넘길 값: 그라데이션이면 'stops:색1,색2,…' */
export const iconValue = (value: string) => (value.startsWith('grad:') ? 'stops:' + GRADIENTS[value.slice(5)].join(',') : value);

/** 반짝이 효과 자리 */
const FX_SPOTS: [number, number][] = [[40, 60], [262, 70], [26, 200], [276, 190], [60, 330], [250, 300], [150, 24]];

let gidSeq = 0;
type PicUrl = (id: string) => string | undefined;

function placePic(url: string | undefined, a: Anchor, extra = '') {
  if (!url) return '';
  return `<image href="${url}" x="${(a.x - a.s / 2).toFixed(1)}" y="${(a.y - a.s / 2).toFixed(1)}" width="${a.s}" height="${a.s}" ${extra}/>`;
}

function placeAcc(id: string | undefined, a: Anchor, pic: PicUrl, slot: Slot): string {
  if (!id) return '';
  const acc = accById(id);
  if (!acc) return '';
  if (acc.draw) return `<g transform="translate(${a.x} ${a.y}) scale(${(a.s / 100).toFixed(3)})">${acc.draw}</g>`;
  const url = pic(acc.pic!);
  if (slot === 'back' && acc.pic === 'wing') {
    // 날개는 양쪽으로
    const w = a.s * 0.62;
    return `<image href="${url}" x="${a.x}" y="${a.y - w / 2 - 20}" width="${w}" height="${w}"/><image href="${url}" x="${-a.x}" y="${a.y - w / 2 - 20}" width="${w}" height="${w}" transform="scale(-1 1)"/>`;
  }
  if (slot === 'back' && acc.pic === 'rainbow') return placePic(url, { x: a.x, y: a.y - 70, s: a.s * 1.6 }, 'opacity=".9"');
  return placePic(url, a, slot === 'pet' ? 'class="pet-img"' : '');
}

/** 캐릭터 SVG 안쪽 내용과 색 변수 */
export function drawCharacter(ch: CharId, outfit: Outfit, pic: PicUrl): { inner: string; style: string } {
  const c = charById(ch);
  const gid = `g${++gidSeq}`;
  const vars: string[] = [];
  for (const [part, def] of Object.entries(c.parts)) {
    const chosen = outfit.col[part as Part];
    const col = chosen ? colorById(chosen) : undefined;
    vars.push(`--${part}:${col ? colorCss(col.value, gid) : def}`);
  }
  const s = outfit.slots;
  const A = c.anchors;
  const fx = s.effect ? accById(s.effect) : undefined;
  const fxBehind = fx?.pic === 'milkyway' ? placePic(pic('milkyway'), { x: 150, y: 150, s: 300 }, 'opacity=".85"') : '';
  const fxFront = fx && fx.pic !== 'milkyway'
    ? FX_SPOTS.map(([x, y], i) => placePic(pic(fx.pic ?? ''), { x, y, s: i % 2 ? 30 : 40 }, `class="fx-img" style="animation-delay:-${i * 0.6}s"`)).join('')
    : '';
  const inner = [
    gradDefs(gid),
    fxBehind,
    placeAcc(s.back, A.back, pic, 'back'),
    BODIES[c.id](gid),
    placeAcc(s.neck, A.neck, pic, 'neck'),
    placeAcc(s.face, A.face, pic, 'face'),
    placeAcc(s.hair, A.hair, pic, 'hair'),
    placeAcc(s.head, A.head, pic, 'head'),
    placeAcc(s.hand, A.hand, pic, 'hand'),
    placeAcc(s.pet, A.pet, pic, 'pet'),
    fxFront,
  ].join('');
  return { inner, style: vars.join(';') };
}

/** 먹이 줄 때 입 위치 (300×420 기준) */
export const mouthOf = (ch: CharId) => {
  const f = charById(ch).anchors.face;
  return { x: f.x, y: f.y + f.s * 0.3 };
};
