// 첫 화면: 같이 노는 친구, 오늘의 모험(가장 큰 단추), 세 나라, 친구 마을·옷장, 도장과 다음 목표
import { sfx, say } from '../core/audio';
import { callName } from '../core/korean';
import { nameCall } from '../core/name';
import { guideLevel, nextWorld } from '../core/letters';
import { pick } from '../core/random';
import { childName, state, today } from '../core/store';
import { stampDays, timeUp } from '../core/usage';
import { LINES } from '../content/lines';
import { CHARACTERS, charById } from '../characters';
import { mapKey } from '../games/map';
import { curLevel, gameOf, WORLD_IDS, worldDef } from '../games/worlds';
import { CharacterView } from '../ui/CharacterView';
import { Dialog, Pic, StarIcon } from '../ui/bits';
import { IconPlay } from '../ui/icons';
import { openMap } from '../play/world';
import { closeModal, go, goWorld, openModal, type World } from '../ui/router';
import { RIDES } from '../village/data';
import { HeartGift } from '../village/hearts';
import { talkLine, useDance } from '../village/parts';
import { enterVillage, villageNews } from '../village/Village';

const WORLD_FACE: Record<World, { big: string; cls: string }> = {
  num: { big: '1 2 3', cls: 'w-num' },
  kor: { big: '가 나 다', cls: 'w-kor' },
  eng: { big: 'A B C', cls: 'w-eng' },
};

/** 오늘의 모험: 지금 외우는 글자의 나라를 먼저 권하고 숫자 나라와 번갈아 간다. 한글·영어는 아직 못 외운 첫 단계로 데려간다 */
function nextAdventure() {
  const world = nextWorld();
  const def = worldDef(world);
  const n = world === 'num' ? def.level() : guideLevel(world, def.level());
  const lv = def.levels.find((l) => l.n === n) ?? curLevel(def);
  const map = state.value.maps[mapKey(world, lv.n)];
  const node = map && map.cleared < map.nodes.length ? gameOf(def, map.nodes[map.cleared]) : undefined;
  return { world, def, lv, pic: node?.pic ?? 'castle' };
}

/** 지금 지도에서 끝낸 칸 (나라 단추의 점) */
function Pips({ world }: { world: World }) {
  const def = worldDef(world);
  const map = state.value.maps[mapKey(world, curLevel(def).n)];
  const n = map?.nodes.length ?? 6, done = map?.cleared ?? 0;
  return <span class="pips" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} class={i < done ? 'd' : ''} />)}</span>;
}

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const WEEK = ['월', '화', '수', '목', '금', '토', '일'];

/** 이번 주 도장 (누르면 이번 달 달력) */
function Stamps() {
  const got = new Set(stampDays());
  const now = new Date();
  const mon = new Date(now);
  mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const days = WEEK.map((w, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return { w, key: ymd(d) }; });
  return (
    <button class="stamps" aria-label={`도장 ${got.size}개`} onClick={() => { sfx.pop(); say(LINES.stampInfo); openModal(<Calendar />); }}>
      <Pic id="medal" size="sm" />
      <span class="days">
        {days.map((d) => <span key={d.key} class={`day ${got.has(d.key) ? 'on' : ''} ${d.key === today() ? 'today' : ''}`}>{got.has(d.key) ? '★' : d.w}</span>)}
      </span>
    </button>
  );
}

function Calendar() {
  const got = new Set(stampDays());
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const len = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return (
    <Dialog>
      <h3>{now.getMonth() + 1}월의 도장 · 모두 {got.size}개</h3>
      <div class="cal">
        {WEEK.map((w) => <span key={w} class="head">{w}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={'o' + i} class="off" />)}
        {Array.from({ length: len }, (_, i) => {
          const key = ymd(new Date(now.getFullYear(), now.getMonth(), i + 1));
          return <span key={key} class={`${got.has(key) ? 'on' : ''} ${key === today() ? 'today' : ''}`}>{got.has(key) ? '★' : i + 1}</span>;
        })}
      </div>
      <div class="row"><button class="btn go big-btn" aria-label="좋아!" onClick={closeModal}>⭕</button></div>
    </Dialog>
  );
}

/** 다음 목표: 아직 못 만난 친구 → 아직 못 지은 놀이 기구. 별이 얼마나 모였는지 막대로 */
function Goal() {
  const s = state.value;
  const friend = CHARACTERS.find((c) => !s.own.includes(c.id));
  const ride = RIDES.find((r) => (s.park[r.id] ?? 0) < r.cost);
  const g = friend ? { name: friend.name, cost: friend.cost, have: s.stars, to: () => go({ name: 'closet' }) }
    : ride ? { name: ride.name, cost: ride.cost, have: (s.park[ride.id] ?? 0) + s.stars, to: () => go({ name: 'place', place: 'park' }) } : null;
  if (!g) return null;
  const ready = g.have >= g.cost;
  return (
    <button class={`goal ${ready ? 'ready' : ''}`} aria-label={`다음 목표 ${g.name}`} onClick={() => { sfx.pop(); g.to(); say(ready ? LINES.goalReady : LINES.goalSave); }}>
      {friend ? <span class={`goal-char world-${friend.world}`}><CharacterView ch={friend.id} /></span> : <Pic id={ride!.pic.startsWith('d-') ? 'ferris' : ride!.pic} size="sm" />}
      <span class="goal-body">
        <b>{g.name} <StarIcon size={20} /> {Math.min(g.have, g.cost)} / {g.cost}</b>
        <span class="meter"><i style={`width:${Math.min(100, (g.have / g.cost) * 100)}%`} /></span>
      </span>
    </button>
  );
}

export function Home() {
  const s = state.value;
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const c = charById(ch);
  const d = useDance(ch);
  const adv = nextAdventure();
  const rest = timeUp();
  const tapChar = () => {
    d.go(false);
    const line = pick([talkLine(ch), LINES.letsStudy, LINES.starsForClothes, talkLine(ch)]);
    if (line === LINES.hello) say(...nameCall(), line);
    else say(line);
  };
  const enter = (w: World) => { sfx.pop(); goWorld(w); if (!timeUp()) say(worldDef(w).welcome); };
  return (
    <div class="hero">
      <div class={`scene world-${c.world}`}>
        <button class="scene-tap" onClick={tapChar} aria-label={`${c.name}에게 말 걸기`}>
          <div class="hello">{rest ? '오늘은 여기까지! 내일 또 놀자' : `${callName(childName())}, 오늘은 뭐 할까?`}</div>
          <span class={`home-char ${d.cls}`}><CharacterView ch={ch} outfit={s.eq[ch]} /></span>
        </button>
        <HeartGift ch={ch} />
      </div>
      <div class="home-side">
        <button class="adv-cta" aria-label="오늘의 모험" onClick={() => { sfx.pop(); adv.def.setLevel(adv.lv.n); openMap(adv.world); goWorld(adv.world); if (!timeUp()) say(LINES.todayAdventure); }}>
          <span class="adv-pic"><Pic id={rest ? 'fullmoon' : adv.pic} size="md" /></span>
          <span class="adv-text"><b>오늘의 모험</b><span>{adv.def.title} · {adv.lv.n}단계</span></span>
          <span class="adv-go"><IconPlay size={40} /></span>
        </button>
        <div class="worlds">
          {WORLD_IDS.map((w) => (
            <button key={w} class={`world ${WORLD_FACE[w].cls}`} onClick={() => enter(w)}>
              <b>{WORLD_FACE[w].big}</b>
              <span>{worldDef(w).title}<Pips world={w} /></span>
            </button>
          ))}
        </div>
        <div class="home-row">
          <button class="world w-village" aria-label="친구 마을" onClick={enterVillage}>
            <span class="vill-text"><b>친구 마을</b><span>방 · 농장 · 색칠 · 음악</span></span>
            <span class="vill-pics"><Pic id="house" size="md" /><Pic id="ferris" size="md" /></span>
            {villageNews() && <span class="news">!</span>}
          </button>
          <button class="world w-closet" onClick={() => { sfx.pop(); go({ name: 'closet' }); say(LINES.welcomeCloset); }}>
            <b>옷장</b><span>별로 꾸미기</span>
          </button>
        </div>
        <div class="home-strip">
          <Stamps />
          <Goal />
        </div>
      </div>
    </div>
  );
}
