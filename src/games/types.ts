// 나라(숫자·한글·영어) 공통 놀이 틀: 단계, 놀이 정의, 나라 정의
import type { FunctionComponent } from 'preact';
import type { World } from '../ui/router';

/** 테마: 배경과 세는 물건이 매번 바뀐다 (같은 놀이도 조금씩 다르게) */
export interface Theme {
  id: 'sea' | 'sky' | 'forest' | 'candy';
  name: string;
  /** 세는 물건 그림들 */
  objs: string[];
  /** 지도 장식 그림 */
  deco: string[];
}
export const THEMES: Theme[] = [
  { id: 'sea', name: '분홍 바다', objs: ['fishbowl', 'shell', 'crab', 'dolphin', 'octopus'], deco: ['shell', 'bubbles', 'fishbowl', 'crab', 'dolphin', 'octopus', 'jellyfish'] },
  { id: 'sky', name: '무지개 하늘', objs: ['balloon', 'star', 'butterfly', 'glowstar'], deco: ['rainbow', 'cloud', 'balloon', 'sparkles', 'kite', 'glowstar', 'butterfly'] },
  { id: 'forest', name: '보라 숲', objs: ['mushroom', 'strawberry', 'flower', 'tulip', 'ladybug'], deco: ['tree', 'mushroom', 'tulip', 'rabbit', 'hedgehog', 'clover', 'flower'] },
  { id: 'candy', name: '사탕 나라', objs: ['candy', 'lollipop', 'cupcake', 'doughnut', 'cherry'], deco: ['lollipop', 'cupcake', 'candy', 'cake', 'icecream', 'cookie', 'doughnut'] },
];
export const themeById = (id: string) => THEMES.find((t) => t.id === id) ?? THEMES[0];

/**
 * 놀이 종류. 모험 지도는 종류가 겹치지 않게 칸을 고른다.
 * learn 배우기 / listen 듣고 찾기 / count 세기 / match 그림·글자 잇기 / find 찾기 / order 순서 /
 * build 만들기 / fun 기억·그림자 / produce 말하기·쓰기 / treasure 보물 상자
 */
export type GameKind = 'learn' | 'listen' | 'count' | 'match' | 'find' | 'order' | 'build' | 'fun' | 'produce' | 'treasure';

export interface LevelBase {
  n: number;
  name: string;
  note: string;
}

export interface GameProps<L = LevelBase> {
  lv: L;
  /** 문제 수 (모험 지도에서는 3~5) */
  count: number;
  theme: Theme;
  playKey: string;
  back: () => void;
  again: () => void;
  onFinish: () => void;
  /** 모험 지도에서 왔으면 끝난 뒤 지도로 */
  toMap?: () => void;
}

export interface GameDef<L = LevelBase> {
  id: string;
  title: string;
  desc: string;
  pic: string;
  color: string;
  kind: GameKind;
  /** 이 단계에서 할 수 있는 놀이인가 */
  ok?: (lv: L) => boolean;
  /** 놀이 고르기에만 나오고 모험 지도에는 넣지 않는다 */
  freeOnly?: boolean;
  Play: FunctionComponent<GameProps<L>>;
}

export interface WorldDef<L extends LevelBase = LevelBase> {
  id: World;
  title: string;
  /** 단계 단추에 보여 줄 짧은 표시 (글을 못 읽는 아이용: 'ㄱ', 'A' 같은 것) */
  badge: (lv: L) => string;
  levels: L[];
  games: GameDef<L>[];
  /** 첫 지도의 첫 칸 (배우기) */
  learn: string;
  /** 마지막 칸(보물 상자)의 놀이 */
  treasure: string;
  /** 지도 한 장: 묶음마다 그 종류들 가운데 놀이 하나씩. 마지막 묶음(말하기·쓰기)은 첫 칸에 오지 않는다 */
  recipe: GameKind[][] | ((lv: L) => GameKind[][]);
  /** 다음 단계로 가자고 권해도 되는가. 없으면 이 단계의 지도를 두 장 끝냈을 때 */
  ready?: (lv: L) => boolean | undefined;
  /** 저장된 단계 번호 읽기·쓰기 */
  level: () => number;
  setLevel: (n: number) => void;
  /** 잠긴 단계인가 (잠겼으면 안내 글) */
  locked?: (n: number) => string | null;
  /** 들어올 때 하는 말 */
  welcome: string;
}
