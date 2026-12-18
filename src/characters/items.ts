// 꾸미기 아이템 데이터. 그림만 있으면 한 줄로 늘릴 수 있다.
//  - 색깔: 부위(꼬리·머리카락·드레스…)마다 하나만. 한 번 사면 그 부위가 있는 모든 친구에게 쓸 수 있다.
//  - 장식: 자리(모자·머리핀·얼굴·목·손·등·동물 친구·반짝이)마다 하나만. 모든 친구가 같이 쓴다.
//  - 간식: 살 때마다 별을 쓰고 친구에게 먹인다 (친구 마음 ❤ 올라감)

export type Slot = 'head' | 'hair' | 'face' | 'neck' | 'hand' | 'back' | 'pet' | 'effect';
export type Part = 'hair' | 'tail' | 'top' | 'dress' | 'mane' | 'horn' | 'wing' | 'fur' | 'scarf' | 'apron' | 'cape';

export const SLOTS: { id: Slot; name: string; pic: string }[] = [
  { id: 'head', name: '모자·왕관', pic: 'crown' },
  { id: 'hair', name: '머리핀', pic: 'ribbon' },
  { id: 'face', name: '얼굴', pic: 'glasses' },
  { id: 'neck', name: '목걸이', pic: 'gem' },
  { id: 'hand', name: '손에 들기', pic: 'wand' },
  { id: 'back', name: '등', pic: 'wing' },
  { id: 'pet', name: '동물 친구', pic: 'footprints' },
  { id: 'effect', name: '반짝이', pic: 'sparkles' },
];

export const PART_NAMES: Record<Part, string> = {
  hair: '머리카락', tail: '꼬리', top: '윗옷', dress: '옷', mane: '갈기', horn: '뿔', wing: '날개', fur: '몸 색', scarf: '목도리', apron: '앞치마', cape: '망토',
};

/* ---------- 색깔 ---------- */

export interface ColorDef { id: string; name: string; value: string; cost: number }
/** grad:xxx 는 그라데이션 (render.ts의 GRADIENTS) */
export const COLORS: ColorDef[] = [
  { id: 'pink', name: '분홍', value: '#ff9ccf', cost: 2 },
  { id: 'hotpink', name: '진분홍', value: '#ff5c9e', cost: 2 },
  { id: 'lavender', name: '연보라', value: '#c9a7ff', cost: 2 },
  { id: 'purple', name: '보라', value: '#9b6cf0', cost: 2 },
  { id: 'mint', name: '민트', value: '#4fd1b5', cost: 2 },
  { id: 'sky', name: '하늘', value: '#7cc8ff', cost: 2 },
  { id: 'blue', name: '파랑', value: '#5b7cff', cost: 2 },
  { id: 'yellow', name: '노랑', value: '#ffd84d', cost: 2 },
  { id: 'orange', name: '주황', value: '#ffa45c', cost: 2 },
  { id: 'red', name: '빨강', value: '#ff6b7a', cost: 2 },
  { id: 'green', name: '초록', value: '#72cf6a', cost: 2 },
  { id: 'white', name: '하양', value: '#fbf8ff', cost: 2 },
  { id: 'brown', name: '갈색', value: '#a8754a', cost: 2 },
  { id: 'night', name: '밤하늘', value: '#3d3a72', cost: 2 },
  { id: 'gold', name: '금빛', value: 'grad:gold', cost: 4 },
  { id: 'silver', name: '은빛', value: 'grad:silver', cost: 4 },
  { id: 'cotton', name: '솜사탕', value: 'grad:cotton', cost: 5 },
  { id: 'sunset', name: '노을', value: 'grad:sunset', cost: 5 },
  { id: 'ocean', name: '바다', value: 'grad:ocean', cost: 5 },
  { id: 'rainbow', name: '무지개', value: 'grad:rainbow', cost: 6 },
  { id: 'galaxy', name: '은하수', value: 'grad:galaxy', cost: 8 },
];
export const colorItemId = (part: Part, color: string) => `col-${part}-${color}`;
export function parseColorItem(id: string): { part: Part; color: ColorDef } | null {
  const m = /^col-([a-z]+)-([a-z]+)$/.exec(id);
  const color = m && COLORS.find((c) => c.id === m[2]);
  return m && color ? { part: m[1] as Part, color } : null;
}

/* ---------- 장식 ---------- */

export interface AccDef {
  id: string;
  slot: Slot;
  name: string;
  cost: number;
  /** 낱말 그림(Fluent) id. 없으면 draw로 직접 그린 그림 */
  pic?: string;
  /** 직접 그린 그림: 가운데 (0,0), 크기 100 기준 */
  draw?: string;
}

/** 장식 값: 표에 적은 값의 1/3 (최소 2). 2026-12-18 부모 요청으로 낮춤 */
export const price = (base: number) => Math.max(2, Math.round(base / 3));
const A = (slot: Slot, list: [string, string, number, string?][]): AccDef[] =>
  list.map(([id, name, cost, pic]) => ({ id: `${slot}-${id}`, slot, name, cost: price(cost), pic: pic ?? id }));

const starPts = (R: number, r: number, cx = 0, cy = 0) => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? r : R;
    p.push((cx + Math.cos(a) * q).toFixed(1) + ',' + (cy + Math.sin(a) * q).toFixed(1));
  }
  return p.join(' ');
};
const flower5 = (x: number, y: number, s: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="7" ry="11" transform="rotate(${a}) translate(0 -9)" fill="${c}"/>`).join('')}<circle r="6" fill="#ffd34d"/></g>`;

/** 직접 그린 장식 */
const DRAWN_BASE: AccDef[] = [
  { id: 'head-tiara', slot: 'head', name: '보석 티아라', cost: 25, draw: `<path d="M-40 20L-34 -6L-18 10L0 -22L18 10L34 -6L40 20Z" fill="#e9e4ff" stroke="#b9a6e8" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-6" r="7" fill="#ff6fae"/><circle cx="-24" cy="8" r="4" fill="#7fd3ff"/><circle cx="24" cy="8" r="4" fill="#7fd3ff"/>` },
  { id: 'head-flowercrown', slot: 'head', name: '꽃 화관', cost: 18, draw: [[-40, 14, '#ff5c8a'], [-20, 4, '#ffb62e'], [0, 0, '#9b7ff0'], [20, 4, '#4fc0d8'], [40, 14, '#ff8fc7']].map(([x, y, c]) => flower5(x as number, y as number, 0.75, c as string)).join('') },
  { id: 'head-startiara', slot: 'head', name: '별 티아라', cost: 30, draw: `<path d="M-42 22Q0 2 42 22" stroke="#ffd23d" stroke-width="6" fill="none"/><polygon points="${starPts(20, 9, 0, -2)}" fill="#ffe27a" stroke="#f0a800" stroke-width="3" stroke-linejoin="round"/><polygon points="${starPts(9, 4, -28, 10)}" fill="#ff9fd0"/><polygon points="${starPts(9, 4, 28, 10)}" fill="#ff9fd0"/>` },
  { id: 'head-catband', slot: 'head', name: '고양이 귀', cost: 14, draw: `<path d="M-44 24Q0 -4 44 24" stroke="#ff8fc7" stroke-width="7" fill="none"/><path d="M-40 18L-34 -26L-10 8Z M40 18L34 -26L10 8Z" fill="#ff8fc7"/><path d="M-33 8L-30 -14L-18 4Z M33 8L30 -14L18 4Z" fill="#fff"/>` },
  { id: 'head-bunnyband', slot: 'head', name: '토끼 귀', cost: 14, draw: `<path d="M-44 30Q0 2 44 30" stroke="#ffffff" stroke-width="7" fill="none"/><ellipse cx="-16" cy="-22" rx="11" ry="34" transform="rotate(-12 -16 -22)" fill="#fff" stroke="#f0d9e8" stroke-width="3"/><ellipse cx="-16" cy="-20" rx="5" ry="24" transform="rotate(-12 -16 -20)" fill="#ffc2dc"/><ellipse cx="16" cy="-22" rx="11" ry="34" transform="rotate(12 16 -22)" fill="#fff" stroke="#f0d9e8" stroke-width="3"/><ellipse cx="16" cy="-20" rx="5" ry="24" transform="rotate(12 16 -20)" fill="#ffc2dc"/>` },
  { id: 'head-witchhat', slot: 'head', name: '마법사 모자', cost: 22, draw: `<ellipse cx="0" cy="24" rx="50" ry="12" fill="#7d5ce0"/><path d="M-30 22Q-6 -10 10 -46Q14 -20 30 22Z" fill="#9b6cf0"/><path d="M-28 16Q0 8 28 16" stroke="#ffd23d" stroke-width="6" fill="none"/><polygon points="${starPts(8, 3.5, 4, -8)}" fill="#ffe27a"/>` },
  { id: 'head-chefhat', slot: 'head', name: '요리사 모자', cost: 16, draw: `<rect x="-26" y="2" width="52" height="24" rx="6" fill="#fff" stroke="#e8e0f5" stroke-width="3"/><circle cx="-18" cy="-8" r="18" fill="#fff"/><circle cx="18" cy="-8" r="18" fill="#fff"/><circle cx="0" cy="-20" r="22" fill="#fff"/>` },
  { id: 'head-halo', slot: 'head', name: '천사 고리', cost: 40, draw: `<ellipse cx="0" cy="-6" rx="36" ry="11" fill="none" stroke="#ffe27a" stroke-width="9"/><ellipse cx="0" cy="-6" rx="36" ry="11" fill="none" stroke="#fff6c4" stroke-width="3"/>` },
  { id: 'head-partyhat', slot: 'head', name: '파티 모자', cost: 10, draw: `<path d="M-26 28L0 -40L26 28Z" fill="#ff8fc7"/><path d="M-18 8L18 8M-10 -12L10 -12" stroke="#fff" stroke-width="6"/><circle cx="0" cy="-42" r="9" fill="#ffd23d"/>` },
  { id: 'face-hearts', slot: 'face', name: '하트 볼', cost: 6, draw: [-40, 40].map((x) => `<path d="M${x} 30c-6-8-18-2-10 8l10 8 10-8c8-10-4-16-10-8z" fill="#ff5c8a"/>`).join('') },
  { id: 'face-stars', slot: 'face', name: '별 볼', cost: 6, draw: [-40, 40].map((x) => `<polygon points="${starPts(9, 4, x, 32)}" fill="#ffd23d"/>`).join('') },
  { id: 'face-blush', slot: 'face', name: '발그레 볼', cost: 3, draw: [-38, 38].map((x) => `<ellipse cx="${x}" cy="30" rx="13" ry="8" fill="#ff6fae" opacity=".55"/>`).join('') },
  { id: 'neck-pearl', slot: 'neck', name: '진주 목걸이', cost: 10, draw: Array.from({ length: 11 }, (_, k) => { const x = -40 + k * 8; return `<circle cx="${x}" cy="${(-6 + (x * x) / 90).toFixed(1)}" r="5" fill="#fff" stroke="#e2d8f5" stroke-width="1.5"/>`; }).join('') },
  { id: 'neck-pendant', slot: 'neck', name: '하트 보석 목걸이', cost: 18, draw: `<path d="M-34 -10Q0 30 34 -10" stroke="#ffd23d" stroke-width="3" fill="none"/><path d="M0 34c-10-12-28-2-16 12l16 14 16-14c12-14-6-24-16-12z" fill="#ff6fae" stroke="#fff" stroke-width="2"/>` },
  { id: 'neck-bowtie', slot: 'neck', name: '나비 리본', cost: 7, draw: `<path d="M0 0L-28 -16L-28 16Z M0 0L28 -16L28 16Z" fill="#9b6cf0"/><circle r="7" fill="#7d4cc9"/>` },
  { id: 'neck-lei', slot: 'neck', name: '꽃 목걸이', cost: 12, draw: Array.from({ length: 7 }, (_, k) => { const x = -42 + k * 14; return flower5(x, -4 + (x * x) / 80, 0.55, ['#ff8fc7', '#ffd84d', '#c9a7ff'][k % 3]); }).join('') },
  { id: 'back-cape', slot: 'back', name: '별 망토', cost: 15, draw: `<path d="M-30 -40Q0 -48 30 -40L54 50Q0 66 -54 50Z" fill="#c9a7ff" opacity=".95"/><polygon points="${starPts(8, 3.5, -24, 24)}" fill="#ffe27a"/><polygon points="${starPts(6, 3, 20, 34)}" fill="#ffe27a"/>` },
  { id: 'back-butterfly', slot: 'back', name: '나비 날개', cost: 30, draw: `<path d="M0 0Q-60 -70 -62 -10Q-60 20 0 4Z M0 0Q60 -70 62 -10Q60 20 0 4Z" fill="#ff9fd0" stroke="#fff" stroke-width="3"/><path d="M0 6Q-44 20 -40 50Q-20 50 0 10Z M0 6Q44 20 40 50Q20 50 0 10Z" fill="#c9a7ff" stroke="#fff" stroke-width="3"/><circle cx="-36" cy="-20" r="8" fill="#fff" opacity=".7"/><circle cx="36" cy="-20" r="8" fill="#fff" opacity=".7"/>` },
  { id: 'back-fairy', slot: 'back', name: '요정 날개', cost: 30, draw: `<ellipse cx="-30" cy="-10" rx="22" ry="44" transform="rotate(-30 -30 -10)" fill="#e2f5ff" fill-opacity=".85" stroke="#9fd8ff" stroke-width="3"/><ellipse cx="30" cy="-10" rx="22" ry="44" transform="rotate(30 30 -10)" fill="#e2f5ff" fill-opacity=".85" stroke="#9fd8ff" stroke-width="3"/><ellipse cx="-24" cy="30" rx="14" ry="26" transform="rotate(-50 -24 30)" fill="#ffe2f4" fill-opacity=".85" stroke="#ffb3d9" stroke-width="3"/><ellipse cx="24" cy="30" rx="14" ry="26" transform="rotate(50 24 30)" fill="#ffe2f4" fill-opacity=".85" stroke="#ffb3d9" stroke-width="3"/>` },
  { id: 'hand-starwand', slot: 'hand', name: '별 요술봉', cost: 8, draw: `<path d="M-14 40L14 -20" stroke="#c9a2ff" stroke-width="7" stroke-linecap="round"/><polygon points="${starPts(22, 9, 16, -28)}" fill="#ffd36b" stroke="#f0a800" stroke-width="3" stroke-linejoin="round"/>` },
];

const DRAWN: AccDef[] = DRAWN_BASE.map((d) => ({ ...d, cost: price(d.cost) }));

export const ACCESSORIES: AccDef[] = [
  ...A('head', [['crown', '왕관', 15], ['womanshat', '꽃 모자', 10], ['tophat', '마술 모자', 12], ['cap', '야구 모자', 8], ['gradcap', '졸업 모자', 20]]),
  ...DRAWN.filter((d) => d.slot === 'head'),
  ...A('hair', [['ribbon', '리본', 5], ['hibiscus', '꽃 핀', 4], ['flower', '벚꽃 핀', 4], ['rose', '장미 핀', 5], ['tulip', '튤립 핀', 4], ['sunflower', '해바라기 핀', 5], ['daisy', '하얀 꽃 핀', 4], ['butterfly', '나비 핀', 6], ['star', '별 핀', 5], ['glowstar', '반짝 별 핀', 8], ['gem', '보석 핀', 12], ['clover', '네잎클로버 핀', 6], ['strawberry', '딸기 핀', 5], ['cherry', '체리 핀', 5], ['moon', '달 핀', 7], ['snowflake', '눈꽃 핀', 6], ['maple', '단풍잎 핀', 5], ['sparkheart', '반짝 하트 핀', 8]]),
  ...A('face', [['glasses', '동그란 안경', 8], ['sunglasses', '선글라스', 10]]),
  ...DRAWN.filter((d) => d.slot === 'face'),
  ...DRAWN.filter((d) => d.slot === 'neck'),
  ...A('neck', [['scarf', '목도리', 8], ['bell', '방울', 6], ['medal', '금메달', 15], ['heartribbon', '하트 리본', 10]]),
  ...DRAWN.filter((d) => d.slot === 'hand'),
  ...A('hand', [['wand', '요술봉', 8], ['umbrella', '우산', 8], ['balloon', '풍선', 5], ['lollipop', '막대사탕', 4], ['icecream', '아이스크림', 6], ['teddy', '곰 인형', 15], ['bouquet', '꽃다발', 12], ['sunflower', '해바라기', 6], ['kite', '연', 10], ['crystalball', '수정 구슬', 20], ['paintbrush', '붓', 8], ['mirror', '거울', 10], ['handbag', '가방', 14], ['purse', '작은 지갑', 12], ['loveletter', '편지', 9], ['sparkler', '불꽃 막대', 12], ['bubbletea', '버블티', 7]]),
  ...A('back', [['wing', '천사 날개', 25], ['backpack', '책가방', 10], ['rainbow', '무지개', 35]]),
  ...DRAWN.filter((d) => d.slot === 'back'),
  ...A('pet', [
    ['chick', '병아리', 15], ['frontchick', '아기 병아리', 15], ['hatchingchick', '알 병아리', 18], ['bunny', '토끼', 20], ['cat', '고양이', 20, 'cat2'], ['blackcat', '까만 고양이', 22],
    ['dog', '강아지', 20, 'dog2'], ['poodle', '푸들', 25], ['hamster', '햄스터', 18], ['hedgehog', '고슴도치', 22], ['mouse', '생쥐', 15, 'mouse2'], ['chipmunk', '다람쥐', 20],
    ['fox', '여우', 28], ['raccoon', '너구리', 30], ['panda', '판다', 40], ['koala', '코알라', 40], ['sheep', '양', 25], ['deer', '사슴', 35],
    ['penguin', '펭귄', 30], ['seal', '물범', 30], ['dolphin', '돌고래', 35], ['turtle', '거북이', 25], ['octopus', '문어', 30], ['crab', '게', 18],
    ['tropicalfish', '열대어', 15], ['blowfish', '복어', 20], ['whale', '고래', 60], ['owl', '부엉이', 30], ['parrot', '앵무새', 30], ['flamingo', '홍학', 35],
    ['swan', '백조', 40], ['peacock', '공작', 60], ['dove', '비둘기', 20], ['ladybug', '무당벌레', 10], ['bee', '꿀벌', 12], ['snail', '달팽이', 10],
    ['frog', '개구리', 15], ['otter', '수달', 40], ['sloth', '나무늘보', 45], ['llama', '라마', 50], ['monkey', '원숭이', 30, 'monkey2'], ['kangaroo', '캥거루', 45],
    ['zebra', '얼룩말', 45], ['giraffe', '기린', 50], ['elephant', '코끼리', 55], ['lion', '사자', 50], ['tiger', '호랑이', 50, 'tiger2'], ['polarbear', '북극곰', 60],
    ['unicornpet', '아기 유니콘', 80], ['dinosaur', '아기 공룡', 80], ['trex', '티라노', 100],
  ]),
  ...A('effect', [['bubbles', '물방울', 5], ['snowflake', '눈 내리기', 8], ['sparkles', '반짝반짝', 8], ['twohearts', '하트 둥실', 12], ['glowstar', '별 반짝', 10], ['notes', '노래 음표', 12], ['flower', '꽃잎 날리기', 12], ['balloon', '풍선 둥실', 15], ['confetti', '꽃가루', 15], ['butterfly', '나비 날기', 20], ['shootingstar', '별똥별', 25], ['fireworks', '불꽃놀이', 40], ['milkyway', '은하수', 60]]),
];

/* ---------- 간식 ---------- */

export interface FoodDef { id: string; name: string; pic: string; cost: number }
export const FOODS: FoodDef[] = [
  ['strawberry', '딸기', 1], ['apple', '사과', 1], ['nut', '땅콩', 1], ['banana', '바나나', 1], ['grapes', '포도', 1], ['peach', '복숭아', 1], ['cherry', '체리', 1],
  ['blueberry', '블루베리', 1], ['orange', '귤', 1], ['kiwi', '키위', 1], ['carrot', '당근', 1], ['watermelon', '수박', 2], ['melon', '멜론', 2],
  ['mango', '망고', 2], ['pineapple', '파인애플', 2], ['milk', '우유', 1], ['lollipop', '막대사탕', 1], ['candy', '사탕', 1], ['cookie', '쿠키', 2],
  ['doughnut', '도넛', 2], ['cupcake', '컵케이크', 2], ['icecream2', '아이스크림', 2], ['shavedice', '빙수', 2], ['chocolate', '초콜릿', 2], ['honey', '꿀', 2],
  ['bubbletea', '버블티', 2], ['pancakes', '팬케이크', 2], ['waffle', '와플', 2], ['croissant', '크루아상', 2], ['riceball', '주먹밥', 2], ['sushi', '초밥', 2],
  ['shortcake', '조각 케이크', 2], ['cake', '생일 케이크', 3],
].map(([id, name, cost]) => ({ id: id as string, name: name as string, pic: id as string, cost: cost as number }));

export const accById = (id: string) => ACCESSORIES.find((a) => a.id === id);
export const foodById = (id: string) => FOODS.find((f) => f.id === id);

/** 장식 그림 id 중 pictures.json에 더해야 하는 것 (Fluent 이름) */
export const EXTRA_PICTURES: Record<string, string> = {
  womanshat: 'Womans hat', tophat: 'Top hat', cap: 'Billed cap', gradcap: 'Graduation cap', glasses: 'Glasses', sunglasses: 'Sunglasses',
  sparkheart: 'Sparkling heart', maple: 'Maple leaf', bell: 'Bell', medal: 'Sports medal', heartribbon: 'Heart with ribbon', teddy: 'Teddy bear',
  bouquet: 'Bouquet', crystalball: 'Crystal ball', paintbrush: 'Paintbrush', mirror: 'Mirror', handbag: 'Handbag', purse: 'Purse', loveletter: 'Love letter',
  sparkler: 'Sparkler', backpack: 'Backpack', frontchick: 'Front-facing baby chick', hatchingchick: 'Hatching chick', cat2: 'Cat', blackcat: 'Black cat',
  dog2: 'Dog', poodle: 'Poodle', raccoon: 'Raccoon', tropicalfish: 'Tropical fish', blowfish: 'Blowfish', dove: 'Dove', otter: 'Otter', sloth: 'Sloth',
  llama: 'Llama', polarbear: 'Polar bear', unicornpet: 'Unicorn', trex: 'T-rex', twohearts: 'Two hearts', notes: 'Musical notes', confetti: 'Confetti ball',
  shootingstar: 'Shooting star', fireworks: 'Fireworks', milkyway: 'Milky way', pancakes: 'Pancakes', waffle: 'Waffle', croissant: 'Croissant',
  riceball: 'Rice ball', sushi: 'Sushi', tiger2: 'Tiger', monkey2: 'Monkey', mouse2: 'Mouse',
};

/** v1에서 산 아이템 → 새 아이템 id */
export const LEGACY: Record<string, string> = {
  'm-crown': 'head-crown', 'm-flower': 'hair-hibiscus', 'm-pearl': 'neck-pearl', 'm-star': 'hair-star', 'm-wand': 'hand-starwand', 'm-fish': 'pet-tropicalfish', 'm-bub': 'effect-bubbles',
  'u-wing': 'back-wing', 'u-crown': 'head-flowercrown', 'u-bow': 'hair-ribbon', 'u-blank': 'neck-heartribbon', 'u-spark': 'effect-sparkles',
  'f-tiara': 'hair-snowflake', 'f-wand': 'hand-starwand', 'f-scarf': 'neck-scarf', 'f-muff': 'face-blush', 'f-bunny': 'pet-bunny', 'f-snow': 'effect-snowflake',
  'm-t1': 'col-tail-mint', 'm-t2': 'col-tail-sky', 'm-t3': 'col-tail-pink', 'm-t4': 'col-tail-rainbow', 'm-h1': 'col-hair-pink', 'm-h2': 'col-hair-yellow', 'm-h3': 'col-hair-blue', 'm-o1': 'col-top-yellow',
  'u-m1': 'col-mane-rainbow', 'u-m2': 'col-mane-lavender', 'u-m3': 'col-mane-sky', 'u-h1': 'col-horn-pink',
  'f-d1': 'col-dress-pink', 'f-d2': 'col-dress-sky', 'f-d3': 'col-dress-yellow', 'f-h1': 'col-hair-brown', 'f-h2': 'col-hair-pink',
};
