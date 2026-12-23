// 동물 농장 데이터와 규칙: 알을 사서 품고(놀이를 해야 깨어남), 정원 열매를 먹여 키우고, 다 자라면 재주·선물.
// 동물을 늘리려면 여기 한 줄 + (새 그림이면) src/content/pictures.json 한 줄. 농장 자리(FARM_MAX)가 동물 수보다 적으면 안 된다(테스트로 막음).
import type { FarmEgg, FarmPet, FarmState } from '../core/store';
import { SEEDS } from './data';

/** 다 자란 동물이 누르면 보여 주는 재주 */
export type Trick = 'spin' | 'jump' | 'flip' | 'dance' | 'roll';

export interface FarmAnimal {
  id: string;
  /** 낱말 그림 id */
  pic: string;
  ko: string;
  en: string;
  /** 알 값 (별) */
  cost: number;
  /** 놀이를 몇 판 하면 알이 깨어나는지 */
  need: number;
  /** 제일 좋아하는 먹이 (정원 열매 id). 주면 두 배로 자란다 */
  fav: string;
  /** 알 색: [껍데기, 무늬] */
  egg: readonly [string, string];
  trick: Trick;
  /** 그림이 오른쪽을 보고 있는 동물 (걸을 때 방향을 맞추려고) */
  right?: boolean;
  /** 다 자라면 놀이 몇 판마다 주는 부엌 재료 (달걀·우유·치즈·꿀) */
  gives?: string;
  givesN?: number;
  /** 다 자라기 전의 모습과 이름 (병아리 → 닭) */
  baby?: { pic: string; ko: string; en: string; right?: boolean };
}

const EGGS = {
  cream: ['#fff3d1', '#ffd28a'], pink: ['#ffe1ee', '#ffaed3'], sky: ['#dff3ff', '#a5dbfa'], mint: ['#dcfaef', '#96e6c8'],
  lilac: ['#efe7ff', '#c4adfb'], peach: ['#ffe9df', '#ffb89e'], gold: ['#fff0b3', '#ffc533'],
} as const;
type Row = [id: string, pic: string, ko: string, en: string, cost: number, need: number, fav: string, egg: keyof typeof EGGS, trick: Trick, extra?: Partial<FarmAnimal>];

const ROWS: Row[] = [
  ['hen', 'hen', '닭', 'hen', 3, 1, 'corn', 'cream', 'dance', { gives: 'egg', givesN: 2, baby: { pic: 'chick', ko: '병아리', en: 'chick', right: true } }],
  ['duck', 'duck', '오리', 'duck', 3, 1, 'corn', 'sky', 'roll'],
  ['bunny', 'bunny', '토끼', 'rabbit', 4, 1, 'carrot', 'pink', 'jump'],
  ['cat', 'cat2', '고양이', 'cat', 5, 1, 'strawberry', 'peach', 'spin'],
  ['dog', 'dog2', '강아지', 'dog', 5, 1, 'apple', 'cream', 'roll'],
  ['pig', 'pig2', '돼지', 'pig', 6, 2, 'watermelon', 'pink', 'roll'],
  ['sheep', 'sheep', '양', 'sheep', 6, 2, 'grapes', 'lilac', 'jump'],
  ['rooster', 'rooster', '수탉', 'rooster', 6, 2, 'corn', 'peach', 'dance'],
  ['goose', 'goose', '거위', 'goose', 6, 2, 'tomato', 'sky', 'dance'],
  ['bee', 'bee', '꿀벌', 'bee', 8, 2, 'orange', 'gold', 'spin', { gives: 'honey', right: true }],
  ['goat', 'goat', '염소', 'goat', 8, 2, 'carrot', 'mint', 'jump', { gives: 'cheese' }],
  ['turtle', 'turtle', '거북이', 'turtle', 8, 2, 'strawberry', 'mint', 'spin'],
  ['cow', 'cow2', '소', 'cow', 10, 2, 'corn', 'sky', 'dance', { gives: 'milk', givesN: 2 }],
  ['hedgehog', 'hedgehog', '고슴도치', 'hedgehog', 10, 2, 'blueberry', 'peach', 'roll'],
  ['turkey', 'turkey', '칠면조', 'turkey', 10, 2, 'peach', 'cream', 'dance'],
  ['donkey', 'donkey', '당나귀', 'donkey', 12, 3, 'carrot', 'lilac', 'jump'],
  ['owl', 'owl', '부엉이', 'owl', 12, 3, 'cherry', 'lilac', 'flip'],
  ['horse', 'horse2', '말', 'horse', 15, 3, 'apple', 'peach', 'jump'],
  ['llama', 'llama', '라마', 'llama', 15, 3, 'banana', 'pink', 'dance'],
  ['deer', 'deer', '사슴', 'deer', 20, 3, 'lemon', 'mint', 'jump'],
  ['swan', 'swan', '백조', 'swan', 25, 3, 'mango', 'sky', 'spin'],
  ['peacock', 'peacock', '공작새', 'peacock', 30, 3, 'pineapple', 'gold', 'flip'],
];
export const FARM_ANIMALS: FarmAnimal[] = ROWS.map(([id, pic, ko, en, cost, need, fav, egg, trick, extra]) => ({ id, pic, ko, en, cost, need, fav, egg: EGGS[egg], trick, ...extra }));
const BY_ID = new Map(FARM_ANIMALS.map((a) => [a.id, a]));
export const farmAnimal = (id: string) => BY_ID.get(id);

/* ---------- 규칙 ---------- */

/** 둥지 수 (한꺼번에 품을 수 있는 알) */
export const NESTS = 3;
/** 농장 자리(동물 + 알): 처음 6, 별로 4자리씩 넓힌다 */
export const FARM_START = 6;
export const FARM_STEP = 4;
export const FARM_STEPS = [15, 30, 50, 70];
export const FARM_MAX = FARM_START + FARM_STEP * FARM_STEPS.length;
/** 다음에 넓히는 값 (다 넓혔으면 undefined) */
export const widenCost = (size: number): number | undefined => FARM_STEPS[Math.floor((size - FARM_START) / FARM_STEP)];
export const farmUsed = (f: FarmState) => f.pets.length + f.eggs.filter(Boolean).length;

/** 먹이: 정원에서 나는 열매. 모자라면 하나에 별 1개 */
export const FEEDS = SEEDS.filter((s) => s.kind === 'fruit');
export const FEED_COST = 1;
/** 먹은 양이 이만큼이면 어린이 / 다 자람 */
export const GROW_AT = [3, 8] as const;
export const STAGE_NAMES = ['아기', '어린이', '다 자람'] as const;
/** 자란 단계: 0 아기, 1 어린이, 2 다 자람 */
export const stageOf = (food: number) => GROW_AT.filter((g) => food >= g).length as 0 | 1 | 2;
/** 좋아하는 먹이는 두 배 */
export const feedPoints = (a: FarmAnimal, food: string) => (a.fav === food ? 2 : 1);
/** 놀이 한 판 사이에 먹는 횟수 (그 뒤엔 배불러서, 놀이를 하고 오면 다시 먹는다) */
export const MEALS = 2;
export const isFull = (p: FarmPet) => p.meals >= MEALS;
/** 다 자란 동물은 놀이 이만큼마다 선물(달걀·우유…)을 준다 */
export const PRODUCT_EVERY = 3;

export const eggReady = (e: FarmEgg | null) => !!e && e.grow >= (farmAnimal(e.a)?.need ?? 1);
export const productReady = (p: FarmPet) => !!farmAnimal(p.a)?.gives && stageOf(p.food) === 2 && p.prod >= PRODUCT_EVERY;
/** 지금 모습(그림·이름): 다 자라기 전에는 아기 모습 */
export const lookOf = (a: FarmAnimal, food: number): { pic: string; ko: string; en: string; right?: boolean } => (a.baby && stageOf(food) < 2 ? a.baby : a);

/** 먹이를 준 뒤의 동물 (상태는 바꾸지 않는다). 배부르면 null */
export function fed(p: FarmPet, food: string): (FarmPet & { grew: boolean }) | null {
  const a = farmAnimal(p.a);
  if (!a || isFull(p)) return null;
  const now = p.food + feedPoints(a, food);
  const grew = stageOf(now) > stageOf(p.food);
  // 막 다 자랐으면 다음 놀이 한 판 뒤에 첫 선물을 준다
  return { ...p, food: now, meals: p.meals + 1, prod: grew && stageOf(now) === 2 ? PRODUCT_EVERY - 1 : p.prod, grew };
}

/** 읽어 줄 이름 전부 (음성 파일 목록용) */
export const farmNames = () => FARM_ANIMALS.flatMap((a) => [{ ko: a.ko, en: a.en }, ...(a.baby ? [{ ko: a.baby.ko, en: a.baby.en }] : [])]);
/** 농장에서 쓰는 낱말 그림 id 전부 (자료 점검용) */
export const farmPics = () => new Set([...FARM_ANIMALS.flatMap((a) => [a.pic, a.fav, ...(a.gives ? [a.gives] : []), ...(a.baby ? [a.baby.pic] : [])]), ...FEEDS.map((f) => f.id)]);
