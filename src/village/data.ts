// 친구 마을 데이터: 방 꾸미기 물건·벽지·바닥, 씨앗, 요리, 스티커, 놀이 기구, 마음 단계.
// 물건을 늘리려면 여기 한 줄 + (새 그림이면) src/content/pictures.json 한 줄 + npm run assets:images && npm run assets:audio
import { ACCESSORIES } from '../characters/items';
import { DRAWINGS } from './drawings';
import { artPage } from './art-pages';

/* ================= 방 꾸미기 ================= */

export type RoomTab = 'furniture' | 'toy' | 'outdoor' | 'nature';
export interface RoomItem {
  id: string;
  name: string;
  cost: number;
  tab: RoomTab;
  /** 낱말 그림 id (없으면 draw) */
  pic?: string;
  /** 직접 그린 그림 (0 0 100 100) */
  draw?: string;
  /** 처음 놓일 때 크기: 방 너비의 % */
  w: number;
  /** 처음 놓일 높이 (%): 벽에 거는 것은 위쪽 */
  y?: number;
  /** 바닥에 깔리는 것 (늘 맨 뒤에 그림) */
  flat?: boolean;
  /** 황금 받침대 위에 올려 보여 주는 것 (스티커 한 쪽을 다 모은 선물) */
  stand?: boolean;
  /** 살 수 없고 선물로만 받는 것 */
  gift?: boolean;
}
type Row = [id: string, name: string, cost: number, w: number, extra?: Partial<RoomItem>];
/** 낱말 그림으로 된 물건. pic이 id와 다르면 extra.pic */
const P = (tab: RoomTab, rows: Row[]): RoomItem[] => rows.map(([id, name, cost, w, extra]) => ({ id, name, cost, tab, w, pic: id, ...extra }));
/** 직접 그린 물건 (drawings.ts) */
const D = (tab: RoomTab, rows: Row[]): RoomItem[] => rows.map(([id, name, cost, w, extra]) => ({ id: 'd-' + id, name, cost, tab, w, draw: DRAWINGS[id], ...extra }));

export const SHOP_ITEMS: RoomItem[] = [
  ...D('furniture', [
    ['bed', '공주 침대', 12, 34], ['shellbed', '조개 침대', 15, 32], ['cloudsofa', '구름 소파', 8, 28],
    ['rug', '동그란 양탄자', 4, 38, { flat: true, y: 82 }], ['rainbowrug', '무지개 양탄자', 6, 40, { flat: true, y: 82 }],
    ['curtain', '커튼 창문', 6, 24, { y: 30 }], ['shelf', '책장', 7, 22], ['wardrobe', '옷장', 8, 24], ['vanity', '화장대', 10, 22],
    ['starlamp', '별 조명', 5, 14], ['garland', '깃발 장식', 4, 42, { y: 12 }], ['lights', '꼬마전구', 6, 44, { y: 12 }],
    ['table', '간식 탁자', 6, 22], ['aquarium', '어항', 8, 20], ['cushion', '하트 방석', 3, 14], ['playtent', '놀이 텐트', 9, 28],
  ]),
  ...P('furniture', [
    ['bedsimple', '침대', 6, 26], ['couch', '소파', 6, 26], ['chair', '의자', 3, 16], ['window', '창문', 4, 18, { y: 30 }], ['door', '문', 4, 20],
    ['bathtub', '욕조', 7, 24], ['toilet', '변기', 3, 14], ['television', '텔레비전', 7, 18], ['picture', '그림 액자', 4, 15, { y: 28 }],
    ['mantelclock', '시계', 4, 13], ['mirror', '거울', 5, 15, { y: 34 }], ['candle', '촛불', 2, 9], ['lantern', '등불', 3, 12, { y: 16 }],
    ['mirrorball', '반짝 공', 6, 14, { y: 14 }], ['telephone', '전화기', 3, 11], ['radio', '라디오', 4, 12], ['teapot', '찻주전자', 3, 11],
    ['books', '책', 2, 12], ['pottedplant', '화분', 3, 13],
  ]),
  ...P('toy', [
    ['teddy', '곰 인형', 5, 14], ['nestingdolls', '인형', 4, 13], ['robot', '로봇', 6, 14], ['carouselhorse', '흔들 목마', 8, 20],
    ['train', '기차', 5, 18], ['racingcar', '경주차', 5, 16], ['rocket', '로켓', 6, 16], ['balloon', '풍선', 2, 12, { y: 26 }],
    ['kite', '연', 4, 15, { y: 26 }], ['ball', '공', 2, 9], ['basketball', '농구공', 2, 9], ['yoyo', '요요', 2, 8], ['gamedie', '주사위', 2, 8],
    ['puzzle', '퍼즐', 3, 10], ['crayon', '크레용', 2, 9], ['palette', '물감', 3, 12], ['piano', '피아노', 8, 20], ['guitar', '기타', 5, 16],
    ['drum', '북', 4, 14], ['violin', '바이올린', 5, 14], ['trumpet', '나팔', 4, 13], ['accordion', '아코디언', 5, 13], ['maracas', '마라카스', 3, 11],
    ['telescope', '망원경', 6, 16], ['crystalball', '수정 구슬', 6, 11], ['globe', '지구본', 5, 12], ['trophy', '우승컵', 8, 12],
    ['cake', '케이크', 4, 13], ['gift', '선물 상자', 3, 12], ['party', '폭죽', 3, 12],
  ]),
  ...D('outdoor', [
    ['swing', '그네', 10, 28], ['seesaw', '시소', 9, 30], ['fence', '울타리', 3, 26], ['pond', '연못', 8, 34, { flat: true, y: 80 }],
    ['bridge', '무지개 다리', 12, 36], ['sandbox', '모래 놀이터', 6, 26], ['mushhouse', '버섯 집', 15, 32], ['lamppost', '가로등', 5, 14],
  ]),
  ...P('outdoor', [
    ['slide', '미끄럼틀', 10, 28], ['fountain', '분수', 12, 26], ['parasol', '파라솔', 5, 22], ['house', '집', 12, 30], ['hut', '오두막', 10, 28],
    ['castle', '성', 20, 36], ['circus', '서커스 천막', 14, 32], ['postbox', '우체통', 3, 13], ['campfire', '모닥불', 3, 13], ['snowman', '눈사람', 5, 18],
    ['sled', '썰매', 4, 16], ['sailboat', '돛단배', 8, 22], ['canoe', '나룻배', 5, 20], ['bicycle', '자전거', 6, 20], ['scooter', '킥보드', 4, 14],
    ['car', '자동차', 7, 20], ['tractor', '트랙터', 7, 22], ['helicopter', '헬리콥터', 9, 22, { y: 24 }], ['ufo', '비행접시', 9, 20, { y: 22 }],
    ['pumpkinlamp', '호박 등불', 4, 13],
  ]),
  ...P('nature', [
    ['tree', '나무', 4, 24], ['evergreen', '전나무', 4, 22], ['palm', '야자나무', 5, 24], ['xmastree', '반짝 트리', 10, 26], ['wishtree', '소원 나무', 7, 22],
    ['cactus', '선인장', 3, 13], ['sunflower', '해바라기', 3, 13], ['tulip', '튤립', 2, 11], ['rose', '장미', 3, 11], ['hyacinth', '히아신스', 3, 11],
    ['lotus', '연꽃', 3, 12], ['hibiscus', '하와이 꽃', 2, 10], ['daisy', '하얀 꽃', 2, 10], ['mushroom', '버섯', 2, 11], ['clover', '네잎클로버', 2, 9],
    ['rock', '바위', 2, 14], ['log', '통나무', 2, 14], ['nest', '둥지', 4, 14], ['butterfly', '나비', 3, 10, { y: 34 }], ['rainbow', '무지개', 8, 30, { y: 26 }],
    ['sun', '해', 5, 16, { y: 16 }], ['cloud', '구름', 3, 20, { y: 18 }], ['fullmoon', '보름달', 5, 15, { y: 16 }], ['glowstar', '반짝 별', 3, 10, { y: 16 }],
    ['snowflake', '눈꽃', 2, 9, { y: 18 }], ['shell', '소라', 2, 10], ['coral', '산호', 3, 13],
  ]),
];

/* ---------- 벽지·바닥 (한 번 사면 모든 방에서) ---------- */
export interface Surface { id: string; name: string; cost: number; css: string }
const tile = (size: number, svg: string, bg: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'>${svg}</svg>`)}") 0 0/${size}px ${size}px, ${bg}`;
const heartP = (x: number, y: number, s: number, c: string) => `<path transform='translate(${x} ${y}) scale(${s})' d='M0 6C-8-6-20 2-12 12L0 24 12 12C20 2 8-6 0 6Z' fill='${c}'/>`;
const starP = (x: number, y: number, s: number, c: string) => `<path transform='translate(${x} ${y}) scale(${s})' d='M0-10L3-3 10-3 4.5 2 7 9 0 5-7 9-4.5 2-10-3-3-3Z' fill='${c}'/>`;
const flowerP = (x: number, y: number, s: number, c: string) => `<g transform='translate(${x} ${y}) scale(${s})' fill='${c}'><circle cy='-6' r='4.5'/><circle cx='5.7' cy='-1.9' r='4.5'/><circle cx='3.5' cy='4.9' r='4.5'/><circle cx='-3.5' cy='4.9' r='4.5'/><circle cx='-5.7' cy='-1.9' r='4.5'/><circle r='3.5' fill='#ffd84d'/></g>`;
const cloudP = (x: number, y: number, s: number) => `<g transform='translate(${x} ${y}) scale(${s})' fill='#fff'><circle r='7'/><circle cx='9' cy='-3' r='8'/><circle cx='18' cy='0' r='7'/><rect x='-3' y='1' width='24' height='6' rx='3'/></g>`;

export const WALLS: Surface[] = [
  { id: 'pink', name: '분홍 벽지', cost: 0, css: 'linear-gradient(#ffe9f4, #ffd6ea)' },
  { id: 'sky', name: '파란 하늘', cost: 0, css: `${tile(190, cloudP(8, 16, 0.6) + cloudP(34, 44, 0.45), 'linear-gradient(#a9dcff, #e6f6ff)')}` },
  { id: 'heart', name: '하트 벽지', cost: 6, css: tile(76, heartP(16, 6, 0.6, '#ff9fd0') + heartP(45, 34, 0.45, '#ffc2e0'), '#fff0f8') },
  { id: 'star', name: '별 벽지', cost: 6, css: tile(80, starP(15, 16, 1, '#ffd84d') + starP(45, 44, 0.7, '#fff'), '#c9b3ff') },
  { id: 'flower', name: '꽃 벽지', cost: 6, css: tile(80, flowerP(15, 16, 0.9, '#ff9fd0') + flowerP(45, 45, 0.7, '#c9a7ff'), '#f3fff0') },
  { id: 'stripe', name: '줄무늬 벽지', cost: 5, css: 'repeating-linear-gradient(90deg, #ffe3f1 0 28px, #fff 28px 56px)' },
  { id: 'mint', name: '민트 벽지', cost: 5, css: tile(56, "<circle cx='15' cy='15' r='6' fill='#fff'/><circle cx='45' cy='45' r='6' fill='#fff'/>", '#b8f0df') },
  { id: 'berry', name: '딸기 벽지', cost: 8, css: tile(84, `<g transform='translate(18 20)'><path d='M-9-4Q0-10 9-4 9 6 0 13-9 6-9-4Z' fill='#ff6b8a'/><path d='M-6-7L0-3 6-7 0-11Z' fill='#5fc06a'/></g><g transform='translate(46 48) scale(.7)'><path d='M-9-4Q0-10 9-4 9 6 0 13-9 6-9-4Z' fill='#ff8fa8'/><path d='M-6-7L0-3 6-7 0-11Z' fill='#5fc06a'/></g>`, '#fff6e6') },
  { id: 'rainbow', name: '무지개 벽지', cost: 10, css: 'linear-gradient(#ffc2dc, #ffe3b8 25%, #fff7b8 45%, #c8f2cf 65%, #c0e3ff 82%, #dcccff)' },
  { id: 'sunset', name: '노을 하늘', cost: 8, css: 'linear-gradient(#8f7bea, #ff9fc4 55%, #ffd9a0)' },
  { id: 'night', name: '밤하늘', cost: 10, css: tile(130, starP(10, 12, 0.35, '#fff') + starP(40, 26, 0.5, '#ffe27a') + starP(22, 48, 0.3, '#fff') + starP(52, 52, 0.25, '#fff'), 'linear-gradient(#231f54, #5a45a8)') },
  { id: 'undersea', name: '바닷속', cost: 10, css: tile(110, "<g fill='none' stroke='#fff' stroke-opacity='.55' stroke-width='1.5'><circle cx='14' cy='18' r='5'/><circle cx='26' cy='38' r='3'/><circle cx='48' cy='12' r='3.5'/><circle cx='46' cy='48' r='6'/></g>", 'linear-gradient(#8fe0ec, #3b8fd0)') },
  { id: 'candy', name: '사탕 벽지', cost: 8, css: 'repeating-linear-gradient(45deg, #ffd0e8 0 22px, #fff 22px 34px, #d9c2ff 34px 56px, #fff 56px 68px)' },
  { id: 'snow', name: '눈 오는 하늘', cost: 8, css: tile(90, "<g fill='#fff'><circle cx='10' cy='12' r='2.5'/><circle cx='34' cy='24' r='3.5'/><circle cx='52' cy='8' r='2'/><circle cx='18' cy='44' r='3'/><circle cx='48' cy='50' r='2.5'/></g>", 'linear-gradient(#a9c4f5, #e9e9ff)') },
];
export const FLOORS: Surface[] = [
  { id: 'wood', name: '나무 바닥', cost: 0, css: 'repeating-linear-gradient(90deg, transparent 0 78px, #d9a56a 78px 81px), linear-gradient(#f2cb98, #e6b47a)' },
  { id: 'grass', name: '잔디', cost: 0, css: tile(70, "<g stroke='#5fb85f' stroke-width='2' stroke-linecap='round' fill='none'><path d='M12 20q-2-6-5-8M12 20q0-7 1-10M12 20q2-6 5-8M42 50q-2-6-5-8M42 50q0-7 1-10M42 50q2-6 5-8'/></g>", 'linear-gradient(#a6e39a, #7fcf7a)') },
  { id: 'carpet', name: '분홍 카펫', cost: 5, css: tile(40, "<circle cx='15' cy='15' r='4' fill='#ffc2e0'/><circle cx='45' cy='45' r='4' fill='#ffc2e0'/>", '#ff9fcb') },
  { id: 'check', name: '체크 바닥', cost: 5, css: 'conic-gradient(#fff 25%, #e4d3ff 0 50%, #fff 0 75%, #e4d3ff 0) 0 0/72px 72px' },
  { id: 'cloud', name: '구름 바닥', cost: 8, css: tile(120, cloudP(8, 20, 0.9) + cloudP(30, 48, 0.7), 'linear-gradient(#d9ecff, #f3e9ff)') },
  { id: 'sand', name: '모래밭', cost: 5, css: tile(60, "<g fill='#e0b970'><circle cx='10' cy='14' r='1.5'/><circle cx='32' cy='30' r='1.5'/><circle cx='50' cy='10' r='1.5'/><circle cx='18' cy='48' r='1.5'/></g>", 'linear-gradient(#ffe9b8, #f7d794)') },
  { id: 'flowerfield', name: '꽃밭', cost: 10, css: tile(84, flowerP(12, 14, 0.8, '#ff8fc7') + flowerP(42, 24, 0.7, '#fff') + flowerP(24, 46, 0.8, '#b48cff'), '#8ad68a') },
  { id: 'snowfield', name: '눈밭', cost: 6, css: 'radial-gradient(ellipse at 20% 0, #fff 0 30%, transparent 31%), radial-gradient(ellipse at 75% 10%, #fff 0 34%, transparent 35%), linear-gradient(#f4f8ff, #d6e4ff)' },
  { id: 'candyfloor', name: '초콜릿 바닥', cost: 8, css: 'repeating-linear-gradient(90deg, #6e4030 0 3px, transparent 3px 70px), repeating-linear-gradient(0deg, #6e4030 0 3px, transparent 3px 50px), linear-gradient(#a8694a, #8f553a)' },
  { id: 'starfloor', name: '별빛 바닥', cost: 10, css: tile(90, starP(14, 14, 0.6, '#ffe27a') + starP(44, 42, 0.8, '#ffc2e0'), 'linear-gradient(#7d5ce0, #4a3a9c)') },
];
export const wallById = (id?: string) => WALLS.find((w) => w.id === id);
export const floorById = (id?: string) => FLOORS.find((f) => f.id === id);

/* ================= 정원 ================= */

export interface Seed {
  id: string;
  name: string;
  cost: number;
  /** 놀이를 몇 판 하면 다 자라는지 (1~2판. 부모 제보 "기다리는 게 지루하다"로 3~4판짜리를 없앰) */
  need: number;
  /** 거두는 개수 */
  gives: number;
  /** 열매 = 부엌 재료로, 꽃 = 방에 놓는 꽃으로 */
  kind: 'fruit' | 'flower';
}
export const SEEDS: Seed[] = [
  ...([['strawberry', '딸기', 1, 1, 3], ['carrot', '당근', 1, 1, 3], ['tomato', '토마토', 1, 1, 4], ['apple', '사과', 2, 1, 4], ['orange', '오렌지', 2, 1, 4],
    ['grapes', '포도', 2, 1, 4], ['blueberry', '블루베리', 2, 1, 4], ['cherry', '체리', 2, 2, 5], ['peach', '복숭아', 2, 2, 5], ['lemon', '레몬', 2, 2, 5],
    ['corn', '옥수수', 2, 2, 5], ['banana', '바나나', 3, 2, 5], ['watermelon', '수박', 3, 2, 5], ['mango', '망고', 3, 2, 5], ['pineapple', '파인애플', 3, 2, 5]] as const)
    .map(([id, name, cost, need, gives]) => ({ id, name, cost, need, gives, kind: 'fruit' as const })),
  ...([['tulip', '튤립', 1, 1, 2], ['daisy', '하얀 꽃', 1, 1, 2], ['sunflower', '해바라기', 2, 1, 2], ['hibiscus', '하와이 꽃', 2, 1, 3], ['rose', '장미', 2, 2, 3], ['hyacinth', '히아신스', 2, 2, 3], ['lotus', '연꽃', 3, 2, 3]] as const)
    .map(([id, name, cost, need, gives]) => ({ id, name, cost, need, gives, kind: 'flower' as const })),
];
export const seedById = (id: string) => SEEDS.find((s) => s.id === id);
/** 밭 칸: 처음 6칸, 별로 3칸씩 늘린다 */
export const PLOTS_START = 6;
export const PLOT_STEPS = [15, 30];
export const PLOTS_MAX = PLOTS_START + PLOT_STEPS.length * 3;

/* ================= 부엌 ================= */

export interface Ingredient { id: string; name: string; unit: string; cost: number }
/** 재료와 세는 말 (딸기 세 개, 우유 두 컵…). 모자라면 별로 산다 */
export const INGREDIENTS: Ingredient[] = [
  ...SEEDS.filter((s) => s.kind === 'fruit').map((s) => ({ id: s.id, name: s.name, unit: s.id === 'grapes' ? '송이' : '개', cost: 1 })),
  { id: 'milk', name: '우유', unit: '컵', cost: 1 }, { id: 'egg', name: '달걀', unit: '개', cost: 1 }, { id: 'bread', name: '빵', unit: '개', cost: 1 },
  { id: 'cheese', name: '치즈', unit: '장', cost: 1 }, { id: 'honey', name: '꿀', unit: '숟가락', cost: 1 }, { id: 'chocolate', name: '초콜릿', unit: '개', cost: 1 },
  { id: 'cookedrice', name: '밥', unit: '그릇', cost: 1 },
];
export const ingredientById = (id: string) => INGREDIENTS.find((i) => i.id === id)!;

export interface Recipe { id: string; name: string; pic: string; need: [string, number][] }
export const RECIPES: Recipe[] = [
  { id: 'berrymilk', name: '딸기 우유', pic: 'cupstraw', need: [['strawberry', 3], ['milk', 1]] },
  { id: 'fruitstick', name: '과일 꼬치', pic: 'dango', need: [['strawberry', 2], ['grapes', 1], ['orange', 2]] },
  { id: 'pancakes', name: '팬케이크', pic: 'pancakes', need: [['egg', 2], ['milk', 1], ['honey', 1]] },
  { id: 'juice', name: '과일 주스', pic: 'tropicaldrink', need: [['apple', 2], ['orange', 3]] },
  { id: 'riceball', name: '주먹밥', pic: 'riceball', need: [['cookedrice', 2], ['carrot', 1]] },
  { id: 'salad', name: '샐러드', pic: 'salad', need: [['tomato', 3], ['carrot', 2], ['corn', 1]] },
  { id: 'sandwich', name: '샌드위치', pic: 'sandwich', need: [['bread', 2], ['tomato', 2], ['cheese', 1]] },
  { id: 'icecream', name: '아이스크림', pic: 'icecream2', need: [['milk', 3], ['cherry', 2]] },
  { id: 'pizza', name: '피자', pic: 'pizza', need: [['tomato', 4], ['cheese', 3], ['bread', 1]] },
  { id: 'pie', name: '블루베리 파이', pic: 'pie', need: [['blueberry', 5], ['egg', 1], ['honey', 1]] },
  { id: 'curry', name: '카레', pic: 'curry', need: [['cookedrice', 1], ['carrot', 3], ['tomato', 2]] },
  { id: 'shavedice', name: '빙수', pic: 'shavedice', need: [['watermelon', 3], ['milk', 2], ['strawberry', 4]] },
  { id: 'soup', name: '옥수수 수프', pic: 'potoffood', need: [['corn', 4], ['milk', 2], ['carrot', 1]] },
  { id: 'cupcake', name: '컵케이크', pic: 'cupcake', need: [['chocolate', 2], ['egg', 2], ['cherry', 1]] },
  { id: 'spaghetti', name: '스파게티', pic: 'spaghetti', need: [['tomato', 5], ['cheese', 2]] },
  { id: 'doughnut', name: '도넛', pic: 'doughnut', need: [['egg', 2], ['milk', 1], ['chocolate', 3]] },
  { id: 'pudding', name: '망고 푸딩', pic: 'custard', need: [['mango', 3], ['egg', 3], ['milk', 1]] },
  { id: 'shortcake', name: '딸기 케이크', pic: 'shortcake', need: [['strawberry', 5], ['egg', 3], ['milk', 2]] },
  { id: 'fruitcake', name: '과일 케이크', pic: 'cake', need: [['peach', 2], ['banana', 2], ['pineapple', 1], ['egg', 3]] },
];
/** 요리책: 처음엔 4가지, 새 요리를 할 때마다 하나씩 더 열린다 */
export const recipesOpen = (cooked: Record<string, number>) => 4 + Object.keys(cooked).filter((k) => cooked[k] > 0).length;
/** 요리를 주면 오르는 마음 */
export const dishHearts = (r: Recipe) => 3 + r.need.length;

/* ================= 스티커북 ================= */

export interface Sticker { id: string; pic: string; ko: string; en: string }
export interface StickerPage { id: string; name: string; emblem: string; bg: string; list: Sticker[] }
export const STICKER_COST = 4;
const S = (id: string, name: string, emblem: string, bg: string, rows: [string, string, string][]): StickerPage => ({
  id, name, emblem, bg, list: rows.map(([pic, ko, en]) => ({ id: `${id}-${pic}`, pic, ko, en })),
});
export const STICKER_PAGES: StickerPage[] = [
  S('fruit', '과일 가게', 'strawberry', '#ffe3ec', [['strawberry', '딸기', 'strawberry'], ['apple', '사과', 'apple'], ['banana', '바나나', 'banana'], ['grapes', '포도', 'grapes'], ['peach', '복숭아', 'peach'], ['cherry', '체리', 'cherry'], ['watermelon', '수박', 'watermelon'], ['pineapple', '파인애플', 'pineapple'], ['lemon', '레몬', 'lemon'], ['kiwi', '키위', 'kiwi'], ['blueberry', '블루베리', 'blueberry'], ['mango', '망고', 'mango']]),
  S('sea', '바다 친구들', 'dolphin', '#d6f1ff', [['dolphin', '돌고래', 'dolphin'], ['whale', '고래', 'whale'], ['octopus', '문어', 'octopus'], ['crab', '게', 'crab'], ['turtle', '거북이', 'turtle'], ['jellyfish', '해파리', 'jellyfish'], ['shark', '상어', 'shark'], ['seal', '물범', 'seal'], ['shrimp', '새우', 'shrimp'], ['lobster', '바닷가재', 'lobster'], ['squid', '오징어', 'squid'], ['coral', '산호', 'coral']]),
  S('forest', '숲속 친구들', 'fox', '#e3f7d8', [['fox', '여우', 'fox'], ['hedgehog', '고슴도치', 'hedgehog'], ['deer', '사슴', 'deer'], ['bear', '곰', 'bear'], ['owl', '부엉이', 'owl'], ['bunny', '토끼', 'rabbit'], ['raccoon', '너구리', 'raccoon'], ['chipmunk', '다람쥐', 'chipmunk'], ['wolf', '늑대', 'wolf'], ['beaver', '비버', 'beaver'], ['badger', '오소리', 'badger'], ['skunk', '스컹크', 'skunk']]),
  S('flower', '꽃과 풀', 'tulip', '#ffe9f7', [['tulip', '튤립', 'tulip'], ['rose', '장미', 'rose'], ['sunflower', '해바라기', 'sunflower'], ['flower', '벚꽃', 'cherry blossom'], ['lotus', '연꽃', 'lotus'], ['hyacinth', '히아신스', 'hyacinth'], ['bouquet', '꽃다발', 'bouquet'], ['clover', '네잎클로버', 'clover'], ['mushroom', '버섯', 'mushroom'], ['cactus', '선인장', 'cactus'], ['maple', '단풍잎', 'maple leaf'], ['tree', '나무', 'tree']]),
  S('farm', '농장 친구들', 'chick', '#fff4cf', [['chick', '병아리', 'chick'], ['cow', '소', 'cow'], ['pig', '돼지', 'pig'], ['sheep', '양', 'sheep'], ['goat', '염소', 'goat'], ['horse', '말', 'horse'], ['rooster', '수탉', 'rooster'], ['duck', '오리', 'duck'], ['goose', '거위', 'goose'], ['turkey', '칠면조', 'turkey'], ['donkey', '당나귀', 'donkey'], ['tractor', '트랙터', 'tractor']]),
  S('jungle', '정글 친구들', 'lion', '#dff5c9', [['lion', '사자', 'lion'], ['tiger', '호랑이', 'tiger'], ['elephant', '코끼리', 'elephant'], ['giraffe', '기린', 'giraffe'], ['zebra', '얼룩말', 'zebra'], ['hippo', '하마', 'hippo'], ['rhino', '코뿔소', 'rhino'], ['gorilla', '고릴라', 'gorilla'], ['monkey', '원숭이', 'monkey'], ['leopard', '표범', 'leopard'], ['parrot', '앵무새', 'parrot'], ['camel', '낙타', 'camel']]),
  S('snack', '간식 가게', 'cupcake', '#ffe6d6', [['icecream2', '아이스크림', 'ice cream'], ['cake', '케이크', 'cake'], ['cookie', '쿠키', 'cookie'], ['doughnut', '도넛', 'doughnut'], ['cupcake', '컵케이크', 'cupcake'], ['candy', '사탕', 'candy'], ['lollipop', '막대사탕', 'lollipop'], ['chocolate', '초콜릿', 'chocolate'], ['pizza', '피자', 'pizza'], ['pancakes', '팬케이크', 'pancake'], ['waffle', '와플', 'waffle'], ['popcorn', '팝콘', 'popcorn']]),
  S('dressup', '멋쟁이 옷장', 'dress', '#f1e3ff', [['dress', '원피스', 'dress'], ['ribbon', '리본', 'ribbon'], ['balletshoes', '발레 신발', 'ballet shoes'], ['glasses', '안경', 'glasses'], ['womanshat', '모자', 'hat'], ['handbag', '가방', 'bag'], ['socks', '양말', 'socks'], ['jeans', '청바지', 'jeans'], ['tshirt', '티셔츠', 'T-shirt'], ['shoes', '구두', 'shoes'], ['gem', '보석', 'jewel'], ['umbrella', '우산', 'umbrella']]),
  S('story', '이야기 나라', 'unicornpet', '#e9e0ff', [['unicornpet', '유니콘', 'unicorn'], ['castle', '성', 'castle'], ['crown', '왕관', 'crown'], ['ring', '반지', 'ring'], ['wand', '요술봉', 'magic wand'], ['dragon', '용', 'dragon'], ['ghost', '유령', 'ghost'], ['phoenix', '불새', 'phoenix'], ['dinosaur', '공룡', 'dinosaur'], ['trex', '티라노', 'T-rex'], ['mammoth', '매머드', 'mammoth'], ['volcano', '화산', 'volcano']]),
  S('space', '우주 여행', 'rocket', '#dcdcff', [['rocket', '로켓', 'rocket'], ['planet', '행성', 'planet'], ['comet', '혜성', 'comet'], ['alien', '외계인', 'alien'], ['ufo', '비행접시', 'UFO'], ['moon', '달', 'moon'], ['star', '별', 'star'], ['satellite', '인공위성', 'satellite'], ['robot', '로봇', 'robot'], ['telescope', '망원경', 'telescope'], ['shootingstar', '별똥별', 'shooting star'], ['earth', '지구', 'earth']]),
  S('ride', '탈것 가게', 'car', '#d9efff', [['car', '자동차', 'car'], ['bus', '버스', 'bus'], ['taxi', '택시', 'taxi'], ['fireengine', '소방차', 'fire truck'], ['policecar', '경찰차', 'police car'], ['ambulance', '구급차', 'ambulance'], ['helicopter', '헬리콥터', 'helicopter'], ['airplane', '비행기', 'airplane'], ['sailboat', '돛단배', 'sailboat'], ['bullettrain', '고속 열차', 'fast train'], ['racingcar', '경주차', 'racing car'], ['bicycle', '자전거', 'bicycle']]),
  S('music', '음악대', 'guitar', '#ffefd0', [['violin', '바이올린', 'violin'], ['guitar', '기타', 'guitar'], ['drum', '북', 'drum'], ['trumpet', '나팔', 'trumpet'], ['saxophone', '색소폰', 'saxophone'], ['flute', '피리', 'flute'], ['accordion', '아코디언', 'accordion'], ['banjo', '밴조', 'banjo'], ['maracas', '마라카스', 'maracas'], ['piano', '피아노', 'piano'], ['mic', '마이크', 'microphone'], ['bell', '종', 'bell']]),
  S('bug', '작은 친구들', 'ladybug', '#e6fbe0', [['butterfly', '나비', 'butterfly'], ['bee', '꿀벌', 'bee'], ['ladybug', '무당벌레', 'ladybug'], ['ant', '개미', 'ant'], ['snail', '달팽이', 'snail'], ['beetle', '딱정벌레', 'beetle'], ['spider', '거미', 'spider'], ['caterpillar', '애벌레', 'caterpillar'], ['cricket', '귀뚜라미', 'cricket'], ['worm', '지렁이', 'worm'], ['frog', '개구리', 'frog'], ['lizard', '도마뱀', 'lizard']]),
  S('winter', '겨울 나라', 'snowman', '#e3efff', [['snowman', '눈사람', 'snowman'], ['penguin', '펭귄', 'penguin'], ['polarbear', '북극곰', 'polar bear'], ['snowflake', '눈꽃', 'snowflake'], ['sled', '썰매', 'sled'], ['iceskate', '스케이트', 'ice skate'], ['scarf', '목도리', 'scarf'], ['gloves', '장갑', 'gloves'], ['xmastree', '트리', 'Christmas tree'], ['gift', '선물', 'gift'], ['cocoa', '코코아', 'hot cocoa'], ['skis', '스키', 'ski']]),
];
/** 한 쪽을 다 모으면 받는 황금 동상 (방에 놓기) */
export const trophyId = (pageId: string) => `trophy-${pageId}`;
const TROPHIES: RoomItem[] = STICKER_PAGES.map((p) => ({ id: trophyId(p.id), name: `${p.name} 동상`, cost: 0, tab: 'toy', pic: p.emblem, w: 18, stand: true, gift: true }));

/* ================= 놀이공원 ================= */

/** cost = 짓는 데 드는 별(다섯 개씩 넣는다), fee = 한 번 탈 때마다 내는 별(입장료) */
export interface Ride { id: string; name: string; cost: number; fee: number; pic: string; seats: number }
// 2026-12-25 부모 요청: 짓는 값을 크게 낮추고(모두 610 → 200), 대신 탈 때마다 별 1~2개를 낸다(별이 계속 쓰인다).
// 값을 낮추기 전에 넣어 둔 별은 그대로 센다(새 값을 넘으면 다 지은 것).
// 2026-12-27 부모 요청: 기구를 10가지 더해 20가지로. 새 기구는 모두 별 20개(그림은 rides-more.tsx). 이미 지은 기구의 값은 올리지 않는다(다시 덜 지은 것이 되므로).
export const RIDES: Ride[] = [
  { id: 'slide', name: '미끄럼틀', cost: 10, fee: 1, pic: 'slide', seats: 3 },
  { id: 'swing', name: '그네', cost: 10, fee: 1, pic: 'd-swing', seats: 2 },
  { id: 'carousel', name: '회전목마', cost: 15, fee: 1, pic: 'carouselhorse', seats: 5 },
  { id: 'train', name: '꼬마 기차', cost: 15, fee: 1, pic: 'train', seats: 4 },
  { id: 'balloon', name: '열기구', cost: 20, fee: 1, pic: 'd-hotair', seats: 2 },
  { id: 'ship', name: '흔들 배', cost: 20, fee: 1, pic: 'sailboat', seats: 4 },
  { id: 'trampoline', name: '트램펄린', cost: 20, fee: 1, pic: 'd-trampoline', seats: 3 },
  { id: 'teacup', name: '회전 찻잔', cost: 20, fee: 1, pic: 'd-teacup', seats: 5 },
  { id: 'bumper', name: '범퍼카', cost: 20, fee: 1, pic: 'd-bumper', seats: 4 },
  { id: 'sled', name: '눈썰매', cost: 20, fee: 1, pic: 'sled', seats: 3 },
  { id: 'submarine', name: '잠수함', cost: 20, fee: 1, pic: 'd-submarine', seats: 3 },
  { id: 'seesaw', name: '시소', cost: 20, fee: 1, pic: 'd-seesaw', seats: 4 },
  { id: 'ballpit', name: '공 풀장', cost: 20, fee: 1, pic: 'd-ballpit', seats: 4 },
  { id: 'swanboat', name: '백조 배', cost: 20, fee: 1, pic: 'd-swanboat', seats: 6 },
  { id: 'frogride', name: '폴짝 개구리', cost: 20, fee: 1, pic: 'd-frogride', seats: 3 },
  { id: 'dino', name: '아기 공룡 타기', cost: 20, fee: 1, pic: 'd-dino', seats: 3 },
  { id: 'chairswing', name: '회전 그네', cost: 20, fee: 2, pic: 'd-chairswing', seats: 6 },
  { id: 'octoride', name: '빙글빙글 문어', cost: 20, fee: 2, pic: 'd-octoride', seats: 6 },
  { id: 'flume', name: '첨벙 통나무 배', cost: 20, fee: 2, pic: 'd-flume', seats: 3 },
  { id: 'tower', name: '하늘 탑', cost: 20, fee: 2, pic: 'd-tower', seats: 4 },
  { id: 'unicart', name: '유니콘 마차', cost: 20, fee: 2, pic: 'd-unicart', seats: 3 },
  { id: 'carpet', name: '마법 양탄자', cost: 20, fee: 2, pic: 'd-carpet', seats: 4 },
  { id: 'whalespout', name: '고래 분수', cost: 20, fee: 2, pic: 'd-whalespout', seats: 3 },
  { id: 'disco', name: '통통 접시', cost: 20, fee: 2, pic: 'd-disco', seats: 6 },
  { id: 'loopring', name: '무지개 고리', cost: 20, fee: 2, pic: 'd-loopring', seats: 4 },
  { id: 'planes', name: '꼬마 비행기', cost: 20, fee: 2, pic: 'd-planes', seats: 3 },
  { id: 'ferris', name: '대관람차', cost: 25, fee: 2, pic: 'ferris', seats: 8 },
  { id: 'rocket', name: '우주 로켓', cost: 25, fee: 2, pic: 'rocket', seats: 1 },
  { id: 'coaster', name: '롤러코스터', cost: 30, fee: 2, pic: 'rollercoaster', seats: 4 },
  { id: 'fireworks', name: '불꽃놀이', cost: 30, fee: 2, pic: 'fireworks', seats: 5 },
];
export const rideById = (id: string) => RIDES.find((r) => r.id === id) ?? RIDES[0];
/** 한 번에 넣는 별 */
export const PAY_STEP = 5;

/* ================= 마음 단계 ================= */

/** 마음 ❤이 이만큼 모이면 1·2·3…단계 */
export const HEART_STEPS = [5, 15, 30, 50, 75, 105, 140, 180, 225, 275];
export const heartLevel = (hearts: number) => HEART_STEPS.filter((h) => hearts >= h).length;
/** 단계 선물: 3단계 친구 액자, 6단계 친구 인형, 10단계 친구 황금 동상, 나머지는 방 물건 하나 */
export const FRIEND_GIFTS: Record<number, 'frame' | 'doll' | 'statue'> = { 3: 'frame', 6: 'doll', 10: 'statue' };
export const FRIEND_GIFT_NAMES = { frame: '액자', doll: '인형', statue: '황금 동상' } as const;
/** 춤: 1·2·4·6·8단계에서 하나씩 열린다 */
export const DANCE_AT = [0, 1, 2, 4, 6, 8];
export const dancesFor = (level: number) => DANCE_AT.filter((l) => level >= l).length;

/* ================= 찾기 ================= */

/** 옷장에서 산 동물 친구는 방에도 데려올 수 있다 */
export const PET_ITEMS: RoomItem[] = ACCESSORIES.filter((a) => a.slot === 'pet').map((a) => ({ id: a.id, name: a.name, cost: a.cost, tab: 'nature', pic: a.pic, w: 15 }));
/** 방에서 빼도 가방에 넣지 않는 것 (동물·놀러 온 친구는 언제든 다시 부를 수 있다) */
export const isGuest = (id: string) => id.startsWith('pet-') || id.startsWith('visit-');
const ITEM_MAP = new Map([...SHOP_ITEMS, ...TROPHIES, ...PET_ITEMS].map((i) => [i.id, i]));
export const roomItem = (id: string): RoomItem | undefined => {
  const it = ITEM_MAP.get(id);
  if (it) return it;
  // 놀러 온 친구
  if (id.startsWith('visit-')) return { id, name: '', cost: 0, tab: 'toy', w: 24 };
  // 색칠 공부에서 만든 액자: art-butterfly
  const art = id.startsWith('art-') ? artPage(id.slice(4)) : undefined;
  if (art) return { id, name: art.name, cost: 0, tab: 'toy', w: 24, y: 30, gift: true };
  // 친구 선물: friend-frame-mermaid
  const m = /^friend-(frame|doll|statue)-([a-z]+)$/.exec(id);
  if (!m) return undefined;
  const kind = m[1] as 'frame' | 'doll' | 'statue';
  return { id, name: FRIEND_GIFT_NAMES[kind], cost: 0, tab: 'toy', w: kind === 'frame' ? 18 : 17, y: kind === 'frame' ? 30 : undefined, gift: true };
};
export const ALL_ROOM_ITEMS = [...SHOP_ITEMS, ...TROPHIES];

/** 마을에서 쓰는 낱말 그림 id 전부 (자료 점검용) */
export const villagePics = () => new Set([
  ...ALL_ROOM_ITEMS.flatMap((i) => (i.pic ? [i.pic] : [])),
  ...SEEDS.map((s) => s.id), ...INGREDIENTS.map((i) => i.id), ...RECIPES.map((r) => r.pic),
  ...STICKER_PAGES.flatMap((p) => [p.emblem, ...p.list.map((s) => s.pic)]),
  ...RIDES.map((r) => r.pic).filter((p) => !p.startsWith('d-')),
]);
