// 모험 지도 화면: 길을 따라 칸을 하나씩. 마지막 칸은 보물 상자.
import { useEffect } from 'preact/hooks';
import { say, sfx } from '../core/audio';
import { addStars, mutate, state, type AdventureMap } from '../core/store';
import { LINES } from '../content/lines';
import type { NumLevel } from '../content/numbers';
import { numGame } from '../games/num';
import { themeById } from '../games/num/common';
import { makeMap, mapKey, TREASURE } from '../games/num/map';
import { Pic, StarIcon } from '../ui/bits';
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

export function Chest({ open = false }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 120 100" class={`chest ${open ? 'open' : ''}`} aria-hidden="true">
      <defs>
        <linearGradient id="chestG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a3ff" /><stop offset="1" stop-color="#a66ef0" /></linearGradient>
      </defs>
      {open && <g class="chest-glow">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M60 46 L${30 + i * 15} 0`} stroke="#ffe27a" stroke-width="6" stroke-linecap="round" opacity=".8" />)}</g>}
      <rect x="12" y="46" width="96" height="48" rx="8" fill="url(#chestG)" stroke="#7d4cc9" stroke-width="4" />
      <g class="chest-lid">
        <path d="M12 48 Q12 14 60 14 Q108 14 108 48 Z" fill="#ff9fd0" stroke="#d1609e" stroke-width="4" stroke-linejoin="round" />
        <rect x="54" y="14" width="12" height="34" fill="#ffd23d" />
      </g>
      <rect x="54" y="46" width="12" height="48" fill="#ffd23d" />
      <rect x="50" y="54" width="20" height="18" rx="4" fill="#ffd23d" stroke="#d49a00" stroke-width="3" />
      {open && [20, 44, 76, 98].map((x, i) => <circle key={i} cx={x} cy={44 - (i % 2) * 8} r="7" fill={['#ff8fc7', '#7fd3ff', '#ffe27a', '#b48cff'][i]} />)}
    </svg>
  );
}

function TreasureOpen({ lv, map }: { lv: NumLevel; map: AdventureMap }) {
  const key = mapKey(lv);
  useEffect(() => {
    if (map.rewarded) return;
    mutate((s) => { if (s.maps[key]) s.maps[key].rewarded = true; });
    addStars(TREASURE_BONUS);
    sfx.win();
    confetti(60);
    toast(`보물 상자! ⭐+${TREASURE_BONUS}`);
    say(LINES.treasureOpen);
  }, []);
  const next = () => {
    mutate((s) => { s.maps[key] = makeMap(lv, map.made + 1, map); });
    sfx.pop();
    say(LINES.newMap);
  };
  return (
    <div class="treasure-open">
      <Chest open />
      <h2>보물을 찾았어!</h2>
      <div class="sub">별 {TREASURE_BONUS}개를 더 받았어</div>
      <button class="btn go big-btn" onClick={next}>🗺️ 새 지도로 떠나기</button>
    </div>
  );
}

export function AdventureMapView({ lv, map }: { lv: NumLevel; map: AdventureMap }) {
  const s = state.value;
  const theme = themeById(map.theme);
  const spots = SPOTS.slice(SPOTS.length - map.nodes.length);
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const allDone = map.cleared >= map.nodes.length;
  useEffect(() => {
    if (!allDone && map.cleared === 0) say(LINES.letsAdventure);
    else if (!allDone && map.nodes[map.cleared] === TREASURE) say(LINES.treasureFound);
  }, [map.made]);

  return (
    <div class={`advmap theme-${theme.id}`} data-map={lv.n}>
      <svg class="advpath" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
        <path d={pathD(spots)} stroke="#fff" stroke-width="34" fill="none" stroke-linecap="round" opacity=".75" />
        <path d={pathD(spots)} stroke="#ff9fd0" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="2 26" />
      </svg>
      {DECO.map(([x, y, i]) => <span key={i} class="deco" style={`left:${x}%;top:${y}%`}><Pic id={theme.deco[i % theme.deco.length]} size="md" /></span>)}
      <div class="mapname">{theme.name} · {lv.n}단계</div>
      {map.nodes.map((id, k) => {
        const g = numGame(id);
        const done = k < map.cleared;
        const cur = k === map.cleared;
        const treasure = id === TREASURE;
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
              play('num', id, lv.n, k);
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
      {allDone && <TreasureOpen lv={lv} map={map} />}
    </div>
  );
}
