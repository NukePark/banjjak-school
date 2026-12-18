// 숫자 놀이 공통: 놀이 정의 형식, 테마, 문제 수 고르기, 세기 그림
import type { FunctionComponent } from 'preact';
import { pickNumbers } from '../../core/adaptive';
import { randInt, shuffle } from '../../core/random';
import type { NumLevel } from '../../content/numbers';
import { Pic } from '../../ui/bits';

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

export type GameKind = 'learn' | 'listen' | 'count' | 'order' | 'build' | 'fun' | 'produce';

export interface GameProps {
  lv: NumLevel;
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

export interface NumGame {
  id: string;
  title: string;
  desc: string;
  pic: string;
  color: string;
  kind: GameKind;
  /** 이 단계에서 할 수 있는 놀이인가 */
  ok?: (lv: NumLevel) => boolean;
  Play: FunctionComponent<GameProps>;
}

/** 이 단계의 문제 수 k개 (맞춤 출제). 5단계(100 알아보기)는 100을 자주 넣는다 */
export function numsFor(lv: NumLevel, k: number, filter?: (n: number) => boolean): number[] {
  const ns = pickNumbers(lv.lo, lv.hi, k, filter);
  if (lv.n === 5 && !ns.includes(100) && Math.random() < 0.6 && (!filter || filter(100))) ns[randInt(0, ns.length - 1)] = 100;
  return shuffle(ns);
}

/** 그림 n개를 5개씩 줄 지어 (10개마다 칸을 띄워) 세기 쉽게 */
export function Things({ n, pic, size = 'sm' }: { n: number; pic: string; size?: 'sm' | 'md' }) {
  const groups: number[] = [];
  for (let left = n; left > 0; left -= 10) groups.push(Math.min(10, left));
  return (
    <div class="things" aria-label={`${n}개`}>
      {groups.map((g, gi) => (
        <div class="things-ten" key={gi}>
          {Array.from({ length: g }, (_, k) => <Pic key={k} id={pic} size={size} />)}
        </div>
      ))}
    </div>
  );
}

/** 열 칸 상자 (5×2) 여러 개 */
export function TenFrames({ n, pic }: { n: number; pic: string }) {
  const frames = Math.max(1, Math.ceil(n / 10));
  return (
    <div class="tenframes" aria-label={`${n}개`}>
      {Array.from({ length: frames }, (_, f) => (
        <div class="tenframe" key={f}>
          {Array.from({ length: 10 }, (_, k) => (
            <span key={k} class="tf-cell">{f * 10 + k < n ? <Pic id={pic} size="sm" /> : null}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
