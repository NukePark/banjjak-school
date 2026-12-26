// 나라 화면(숫자·한글·영어 공통): 단계 고르기 + 모험 지도(기본) + 놀이 고르기(자유), 그리고 놀이 한 판
import { useEffect, useState } from 'preact/hooks';
import { say } from '../core/audio';
import { pick } from '../core/random';
import { newCards } from '../core/letters';
import { mutate, state } from '../core/store';
import { LINES } from '../content/lines';
import { gamesFor, makeMap, mapKey } from '../games/map';
import { THEMES, themeById } from '../games/types';
import { curLevel, gameOf, worldDef } from '../games/worlds';
import { BackButton, Pic } from '../ui/bits';
import { toast } from '../ui/fx';
import { IconLock } from '../ui/icons';
import { ScrollX } from '../ui/scroll';
import { goHome, goWorld, play, type World } from '../ui/router';
import { AdventureMapView } from './adventure';
import { LetterBook } from './letterbook';
import { timeUp } from '../core/usage';
import { CharacterView } from '../ui/CharacterView';
import { go } from '../ui/router';
import { useDance } from '../village/parts';

/** 나라마다 마지막에 보던 탭 (지도 / 놀이 고르기 / 글자 도감) */
type Tab = 'map' | 'free' | 'book';
const tabs: Partial<Record<World, Tab>> = {};

/** 다음에 그 나라에 들어가면 모험 지도가 보이게 (오늘의 모험) */
export const openMap = (world: World) => { tabs[world] = 'map'; };

export function WorldScreen({ world }: { world: World }) {
  const def = worldDef(world);
  const s = state.value;
  const [rest] = useState(timeUp);
  const lv = curLevel(def);
  const [mode, setMode] = useState(tabs[world] ?? 'map');
  const setTab = (m: Tab) => { tabs[world] = m; setMode(m); };
  const key = mapKey(world, lv.n);
  const map = s.maps[key];
  useEffect(() => {
    // 이 단계의 첫 지도
    if (!map) mutate((st) => { st.maps[key] ??= makeMap(def, lv, 0); });
  }, [key, !!map]);
  if (rest) return <Rest />;
  return (
    <div class={`worldscreen w-${world}`}>
      <div class="wtitle">
        <BackButton onClick={goHome} />
        <h2>{def.title}</h2>
        <div class={`modetabs ${world === 'num' ? '' : 'three'}`}>
          <button class={`modetab ${mode === 'map' ? 'on' : ''}`} onClick={() => setTab('map')}><Pic id="castle" size="sm" /> 모험 지도</button>
          <button class={`modetab ${mode === 'free' ? 'on' : ''}`} onClick={() => setTab('free')}><Pic id="cards" size="sm" /> 놀이 고르기</button>
          {world !== 'num' && <button class={`modetab ${mode === 'book' ? 'on' : ''}`} onClick={() => setTab('book')}><Pic id="books" size="sm" /> 글자 도감</button>}
        </div>
      </div>
      {mode !== 'book' && <ScrollX class="levels">
        {def.levels.map((l) => {
          const why = def.locked?.(l.n) ?? null;
          const stars = Math.min(3, s.maps[mapKey(world, l.n)]?.made ?? 0);
          return (
            <button key={l.n} class={`lv ${l.n === lv.n ? 'on' : ''} ${why ? 'lock' : ''}`} aria-label={`${l.n}단계 ${l.name}`}
              onClick={() => {
                if (why) {
                  toast(why);
                  say(LINES.locked);
                  return;
                }
                def.setLevel(l.n);
              }}>
              <b class="lv-badge lt">{why ? <IconLock /> : def.badge(l)}</b>
              <span class="lv-text">{l.n}단계<small>{l.name}</small></span>
              {stars > 0 && <i class="lv-stars">{'★'.repeat(stars)}</i>}
            </button>
          );
        })}
      </ScrollX>}
      {mode === 'book' && world !== 'num' ? <LetterBook world={world} /> : mode === 'map' ? (
        map ? <AdventureMapView def={def} lv={lv} map={map} /> : null
      ) : (
        <>
          <p class="lvnote">{lv.note}</p>
          <div class="acts">
            {gamesFor(def, lv).map((g) => (
              <button key={g.id} class="act" style={`--c:${g.color}`} onClick={() => play(world, g.id, lv.n)}>
                <Pic id={g.pic} size="sm" />
                <b>{g.title}</b>
                <small>{g.desc}</small>
                <span class="cnt">{'★'.repeat(Math.min(5, s.done[`${world}-${lv.n}-${g.id}`] || 0))}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** 시간 약속을 다 썼을 때: 친구가 "오늘은 여기까지" 하고 친구 마을만 열어 둔다 */
function Rest() {
  const s = state.value;
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const d = useDance(ch);
  useEffect(() => { say(LINES.restNow, LINES.restVillage); }, []);
  return (
    <div class="stage">
      <div class="rest">
        <button class={`rest-char ${d.cls}`} aria-label="친구" onClick={() => d.go()}><CharacterView ch={ch} outfit={s.eq[ch]} /></button>
        <h2 class="ph">오늘은 여기까지!</h2>
        <div class="sub">내일 또 놀자. 친구 마을에서 조금만 놀다가 쉬어요.</div>
        <div class="row">
          <button class="btn soft big-btn" onClick={goHome}>처음으로</button>
          <button class="btn go big-btn" onClick={() => go({ name: 'village' })}><Pic id="house" size="sm" /> 친구 마을</button>
        </div>
      </div>
    </div>
  );
}

/** 놀이 화면 (모험 지도 칸이면 node가 있다) */
export function WorldPlay({ world, act, lvN, node }: { world: World; act: string; lvN: number; node?: number }) {
  const def = worldDef(world);
  const lv = def.levels.find((l) => l.n === lvN) ?? curLevel(def);
  const g = gameOf(def, act);
  const key = mapKey(world, lv.n);
  const map = node != null ? state.value.maps[key] : undefined;
  const [theme] = useState(() => (map ? themeById(map.theme) : pick(THEMES)));
  const [count] = useState(() => (map ? map.counts[node!] ?? 4 : 5));
  // 새 놀이를 시작할 때만 시간 약속을 본다 (하던 놀이는 끝까지)
  const [rest] = useState(timeUp);
  useState(() => { newCards.value = []; }); // 새로 받은 글자 카드는 판마다 새로 센다
  const onFinish = () =>
    mutate((s) => {
      const k = `${world}L${lv.n}`;
      s.done[k] = (s.done[k] || 0) + 1;
      s.lastWorld = world;
      const m = s.maps[key];
      if (node != null && m && m.cleared === node) m.cleared++;
    });
  if (rest) return <Rest />;
  return (
    <g.Play
      lv={lv}
      count={count}
      theme={theme}
      playKey={`${world}-${lv.n}-${g.id}`}
      back={() => goWorld(world)}
      again={() => play(world, act, lv.n)}
      onFinish={onFinish}
      toMap={node != null ? () => { goWorld(world); say(LINES.nextStop); } : undefined}
    />
  );
}
