// 숫자 놀이 공통: 놀이 정의 형식, 테마, 문제 수 고르기, 세기 그림
import { pickNumbers } from '../../core/adaptive';
import { randInt, shuffle } from '../../core/random';
import type { NumLevel } from '../../content/numbers';
import { Pic } from '../../ui/bits';
import { THEMES, themeById, type GameDef, type GameKind, type GameProps as GP, type Theme } from '../types';

export { THEMES, themeById };
export type { GameKind, Theme };
export type GameProps = GP<NumLevel>;
export type NumGame = GameDef<NumLevel>;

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
