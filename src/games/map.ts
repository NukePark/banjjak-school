// 모험 지도 만들기 (모든 나라 공통): 서로 다른 종류의 놀이 다섯 칸 + 마지막 보물 상자
import { pick, randInt, shuffle } from '../core/random';
import type { AdventureMap } from '../core/store';
import { THEMES, type GameDef, type LevelBase, type WorldDef } from './types';

export const mapKey = (world: string, n: number) => `${world}-${n}`;

/** 이 단계에서 할 수 있는 놀이 */
export const gamesFor = <L extends LevelBase>(def: WorldDef<L>, lv: L): GameDef<L>[] => def.games.filter((g) => !g.ok || g.ok(lv));

/** 새 지도. made = 이 단계에서 몇 번째 지도인지 (첫 지도는 '배우기'로 시작) */
export function makeMap<L extends LevelBase>(def: WorldDef<L>, lv: L, made: number, prev?: AdventureMap): AdventureMap {
  const avail = gamesFor(def, lv).filter((g) => g.id !== def.learn && g.id !== def.treasure && !g.freeOnly);
  // 지난 지도에 있던 놀이는 되도록 피해서 매번 다르게
  const recent = new Set(prev?.nodes ?? []);
  const chosen: string[] = [];
  const recipe = typeof def.recipe === 'function' ? def.recipe(lv) : def.recipe;
  recipe.forEach((kinds) => {
    // 묶음 안의 종류는 한데 모아 고른다
    const left = avail.filter((g) => kinds.includes(g.kind) && !chosen.includes(g.id));
    const fresh = left.filter((g) => !recent.has(g.id));
    const from = fresh.length ? fresh : left;
    if (!from.length) return;
    chosen.push(pick(from).id);
  });
  // 종류가 모자라 칸이 덜 찼으면 남은 놀이로 채운다 (지난 지도에 없던 것부터)
  for (const g of [...shuffle(avail.filter((x) => !recent.has(x.id))), ...shuffle(avail)]) {
    if (chosen.length >= recipe.length) break;
    if (!chosen.includes(g.id)) chosen.push(g.id);
  }
  // 말하기·쓰기는 첫 칸에 오지 않게 따로 끼워 넣는다
  const hard = chosen.filter((id) => avail.find((g) => g.id === id)?.kind === 'produce');
  let nodes = shuffle(chosen.filter((id) => !hard.includes(id)));
  for (const id of hard) nodes.splice(randInt(Math.min(1, nodes.length), nodes.length), 0, id);
  if (made === 0 && def.games.some((g) => g.id === def.learn)) nodes = [def.learn, ...nodes.slice(0, recipe.length - 1)];
  nodes.push(def.treasure);
  return {
    nodes,
    counts: nodes.map((id) => (id === def.treasure ? 3 : pick([3, 4, 4, 5]))),
    cleared: 0,
    theme: THEMES[(made + lv.n) % THEMES.length].id,
    made,
    rewarded: false,
  };
}
