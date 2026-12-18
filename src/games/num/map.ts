// 모험 지도 만들기: 단계마다 칸 5개(서로 다른 종류의 놀이) + 마지막 보물 상자
import { pick, randInt, shuffle } from '../../core/random';
import type { AdventureMap } from '../../core/store';
import type { NumLevel } from '../../content/numbers';
import { NUM_GAMES } from './index';
import { THEMES, type GameKind } from './common';

export const TREASURE = 'lock';
export const mapKey = (lv: NumLevel) => `num-${lv.n}`;

/** 새 지도. made = 이 단계에서 몇 번째 지도인지 (첫 지도는 '배우기'로 시작) */
export function makeMap(lv: NumLevel, made: number, prev?: AdventureMap): AdventureMap {
  const avail = NUM_GAMES.filter((g) => g.id !== 'learn' && g.id !== TREASURE && (!g.ok || g.ok(lv)));
  const byKind = (k: GameKind) => avail.filter((g) => g.kind === k);
  // 지난 지도에 있던 놀이는 되도록 피해서 매번 다르게
  const recent = new Set(prev?.nodes ?? []);
  const fresh = <T extends { id: string }>(list: T[]) => {
    const f = list.filter((g) => !recent.has(g.id));
    return f.length ? f : list;
  };
  const chosen: string[] = [];
  const take = (list: { id: string }[]) => {
    const c = fresh(list.filter((g) => !chosen.includes(g.id)));
    if (c.length) chosen.push(pick(c).id);
  };
  take(byKind('listen'));
  take([...byKind('count'), ...byKind('build')]);
  take(byKind('order'));
  take([...byKind('fun'), ...byKind('build'), ...byKind('order'), ...byKind('listen')]);
  take(byKind('produce'));
  // 말하기·쓰기는 첫 칸이 아니게
  let nodes = shuffle(chosen.slice(0, 4));
  const produce = chosen.slice(4);
  nodes.splice(randInt(1, nodes.length), 0, ...produce);
  if (made === 0) nodes = ['learn', ...nodes.slice(0, 4)];
  nodes.push(TREASURE);
  return {
    nodes,
    counts: nodes.map((id) => (id === TREASURE ? 3 : pick([3, 4, 4, 5]))),
    cleared: 0,
    theme: THEMES[(made + lv.n) % THEMES.length].id,
    made,
    rewarded: false,
  };
}
