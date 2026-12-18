// 숫자 나라: 단계 고르기 + 모험 지도(기본) + 놀이 고르기(자유)
import { useEffect, useState } from 'preact/hooks';
import { say } from '../core/audio';
import { mutate, state } from '../core/store';
import { LINES } from '../content/lines';
import { NUM_LEVELS, UNLOCK_PLAYS } from '../content/numbers';
import { NUM_GAMES, numGame } from '../games/num';
import { THEMES, themeById } from '../games/num/common';
import { makeMap, mapKey } from '../games/num/map';
import { BackButton, Pic } from '../ui/bits';
import { goHome, goWorld, play } from '../ui/router';
import { toast } from '../ui/fx';
import { pick } from '../core/random';
import { AdventureMapView } from './adventure';

const levelDoneKey = (n: number) => 'numL' + n;
export const levelOpen = (n: number) =>
  state.value.settings.unlockAll || n <= 5 || (state.value.done[levelDoneKey(n - 1)] || 0) >= UNLOCK_PLAYS;

const tab = { value: 'map' as 'map' | 'free' };

export function NumWorld() {
  const s = state.value;
  const lv = NUM_LEVELS.find((l) => l.n === s.numLv) ?? NUM_LEVELS[0];
  const [mode, setMode] = useState(tab.value);
  const setTab = (m: 'map' | 'free') => { tab.value = m; setMode(m); };
  const key = mapKey(lv);
  const map = s.maps[key];
  useEffect(() => {
    // 이 단계의 첫 지도
    if (!map) mutate((st) => { st.maps[key] ??= makeMap(lv, 0); });
  }, [key, !!map]);
  return (
    <>
      <div class="wtitle">
        <BackButton onClick={goHome} />
        <h2>숫자 나라</h2>
        <div class="modetabs">
          <button class={`modetab ${mode === 'map' ? 'on' : ''}`} onClick={() => setTab('map')}><Pic id="castle" size="sm" /> 모험 지도</button>
          <button class={`modetab ${mode === 'free' ? 'on' : ''}`} onClick={() => setTab('free')}><Pic id="cards" size="sm" /> 놀이 고르기</button>
        </div>
      </div>
      <div class="levels">
        {NUM_LEVELS.map((l) => {
          const open = levelOpen(l.n);
          return (
            <button key={l.n} class={`lv ${l.n === lv.n ? 'on' : ''} ${open ? '' : 'lock'}`}
              onClick={() => {
                if (!open) {
                  toast(`${l.n - 1}단계 놀이를 ${UNLOCK_PLAYS}번 하면 열려요`);
                  say(LINES.locked);
                  return;
                }
                mutate((st) => (st.numLv = l.n));
              }}>
              {open ? '' : '🔒 '}{l.n}단계<small>{l.name}</small>
            </button>
          );
        })}
      </div>
      {mode === 'map' ? (
        map ? <AdventureMapView lv={lv} map={map} /> : null
      ) : (
        <>
          <p class="lvnote">{lv.note}</p>
          <div class="acts">
            {NUM_GAMES.filter((g) => !g.ok || g.ok(lv)).map((g) => (
              <button key={g.id} class="act" style={`--c:${g.color}`} onClick={() => play('num', g.id, lv.n)}>
                <Pic id={g.pic} size="sm" />
                <b>{g.title}</b>
                <small>{g.desc}</small>
                <span class="cnt">{'★'.repeat(Math.min(5, s.done[`num-${lv.n}-${g.id}`] || 0))}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/** 놀이 화면 (모험 지도 칸이면 node가 있다) */
export function NumPlay({ act, lvN, node }: { act: string; lvN: number; node?: number }) {
  const lv = NUM_LEVELS.find((l) => l.n === lvN) ?? NUM_LEVELS[0];
  const g = numGame(act);
  const key = mapKey(lv);
  const map = node != null ? state.value.maps[key] : undefined;
  const [theme] = useState(() => (map ? themeById(map.theme) : pick(THEMES)));
  const [count] = useState(() => (map ? map.counts[node!] ?? 4 : 5));
  const onFinish = () =>
    mutate((s) => {
      s.done[levelDoneKey(lv.n)] = (s.done[levelDoneKey(lv.n)] || 0) + 1;
      const m = s.maps[key];
      if (node != null && m && m.cleared === node) m.cleared++;
    });
  const back = () => goWorld('num');
  return (
    <g.Play
      lv={lv}
      count={count}
      theme={theme}
      playKey={`num-${lv.n}-${g.id}`}
      back={back}
      again={() => play('num', act, lv.n)}
      onFinish={onFinish}
      toMap={node != null ? () => { goWorld('num'); say(LINES.nextStop); } : undefined}
    />
  );
}
