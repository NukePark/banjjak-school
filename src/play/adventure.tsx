// 모험 지도 화면: 길을 따라 칸을 하나씩. 마지막 칸은 보물 상자.
import { useEffect } from 'preact/hooks';
import { say, sfx } from '../core/audio';
import { addStars, mutate, state, type AdventureMap } from '../core/store';
import { LINES } from '../content/lines';
import { makeMap, mapKey } from '../games/map';
import { themeById, type LevelBase } from '../games/types';
import { gameOf, type AnyWorld } from '../games/worlds';
import { Chest } from '../ui/art';
import { Pic, StarIcon } from '../ui/bits';
import { IconMap, IconNext } from '../ui/icons';
import { CharacterView } from '../ui/CharacterView';
import { confetti, toast } from '../ui/fx';
import { play } from '../ui/router';

/** 칸 위치 (지도 너비·높이에 대한 %). 6칸 기준, 칸 수가 다르면 앞에서부터 쓴다 */
const SPOTS: [number, number][] = [[9, 76], [27, 44], [44, 74], [60, 40], [76, 70], [91, 34]];
/** 장식 위치 */
const DECO: [number, number, number][] = [[18, 14, 0], [38, 20, 1], [70, 12, 2], [52, 92, 3], [6, 30, 4], [86, 88, 5], [32, 92, 6]];
export const TREASURE_BONUS = 10;

function pathD(pts: [number, number][]) {
  // 1000×560 좌표로 부드러운 곡선
  const P = pts.map(([x, y]) => [x * 10, y * 5.6]);
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 1; i < P.length; i++) {
    const [x0, y0] = P[i - 1], [x1, y1] = P[i];
    const mx = (x0 + x1) / 2;
    d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
  }
  return d;
}

function TreasureOpen({ def, lv, map }: { def: AnyWorld; lv: LevelBase; map: AdventureMap }) {
  const key = mapKey(def.id, lv.n);
  // 다음 단계로 가 보자고 권한다 (아이는 단계를 고르지 않고 길만 따라가도 된다):
  // 자모·알파벳은 그 단계의 글자를 외웠을 때, 나머지는 지도를 두 장 끝냈을 때
  const nextLv = def.levels.find((l) => l.n === lv.n + 1);
  const offerNext = !!nextLv && (def.ready?.(lv) ?? map.made >= 1) && !def.locked?.(nextLv.n);
  useEffect(() => {
    if (map.rewarded) return;
    mutate((s) => { if (s.maps[key]) s.maps[key].rewarded = true; });
    addStars(TREASURE_BONUS);
    sfx.win();
    confetti(60);
    toast(`보물 상자! ⭐+${TREASURE_BONUS}`);
    say(LINES.treasureOpen, ...(offerNext ? [LINES.nextLevel] : []));
  }, []);
  const next = (up: boolean) => {
    mutate((s) => { s.maps[key] = makeMap(def, lv, map.made + 1, map); });
    if (up && nextLv) def.setLevel(nextLv.n);
    sfx.pop();
    say(LINES.newMap);
  };
  return (
    <div class="treasure-open">
      <Chest open />
      <h2>보물을 찾았어!</h2>
      <div class="sub">별 {TREASURE_BONUS}개를 더 받았어</div>
      <div class="row">
        <button class={`btn big-btn ${offerNext ? 'soft' : 'go'}`} onClick={() => next(false)}><IconMap /> 새 지도로 떠나기</button>
        {offerNext && <button class="btn go big-btn" onClick={() => next(true)}>{nextLv!.n}단계로 가기 <IconNext /></button>}
      </div>
    </div>
  );
}

export function AdventureMapView({ def, lv, map }: { def: AnyWorld; lv: LevelBase; map: AdventureMap }) {
  const s = state.value;
  const theme = themeById(map.theme);
  const spots = SPOTS.slice(SPOTS.length - map.nodes.length);
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const allDone = map.cleared >= map.nodes.length;
  useEffect(() => {
    if (!allDone && map.cleared === 0) say(LINES.letsAdventure);
    else if (!allDone && map.nodes[map.cleared] === def.treasure) say(LINES.treasureFound);
  }, [map.made]);

  return (
    <div class={`advmap theme-${theme.id}`} data-map={lv.n} data-world={def.id}>
      <svg class="advpath" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
        <path d={pathD(spots)} stroke="#fff" stroke-width="34" fill="none" stroke-linecap="round" opacity=".75" />
        <path d={pathD(spots)} stroke="#ff9fd0" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="2 26" />
      </svg>
      {DECO.map(([x, y, i]) => <span key={i} class="deco" style={`left:${x}%;top:${y}%`}><Pic id={theme.deco[i % theme.deco.length]} size="md" /></span>)}
      <div class="mapname">{theme.name} · {lv.n}단계</div>
      {map.nodes.map((id, k) => {
        const g = gameOf(def, id);
        const done = k < map.cleared;
        const cur = k === map.cleared;
        const treasure = id === def.treasure;
        const [x, y] = spots[k];
        return (
          <button
            key={k}
            class={`node ${done ? 'done' : ''} ${cur ? 'cur' : ''} ${k > map.cleared ? 'later' : ''} ${treasure ? 'treasure' : ''}`}
            style={`left:${x}%;top:${y}%;--c:${g.color}`}
            data-node={k}
            data-game={id}
            aria-label={treasure ? '보물 상자' : g.title}
            onClick={() => {
              if (k > map.cleared) { sfx.soft(); say(LINES.nextStop); return; }
              sfx.pop();
              play(def.id, id, lv.n, k);
            }}
          >
            {treasure ? <Chest open={done} /> : <Pic id={g.pic} size="md" />}
            {done && <span class="node-star"><StarIcon size={30} /></span>}
            <small>{treasure ? '보물 상자' : g.title}</small>
            {cur && !allDone && (
              <span class="node-me"><CharacterView ch={ch} outfit={s.eq[ch]} /></span>
            )}
          </button>
        );
      })}
      {allDone && <TreasureOpen def={def} lv={lv} map={map} />}
    </div>
  );
}
