// 친구 마을: 모은 별로 계속 할 거리가 있는 곳 (방 꾸미기·정원·부엌·스티커북·놀이공원·옷장)
import { say, sfx } from '../core/audio';
import { state } from '../core/store';
import { LINES } from '../content/lines';
import { charById } from '../characters';
import { Pic } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { go, goHome, type Place } from '../ui/router';
import { anyRipe } from './Garden';
import { farmNews } from './Farm';
import { RIDES, STICKER_PAGES } from './data';
import { giftWaiting } from './hearts';
import { PlaceTitle, useDance } from './parts';
import { freeGift } from './Stickers';

/** 마을에 가 볼 만한 새 일이 있는가 (첫 화면 단추의 반짝 표시) */
export const villageNews = () => anyRipe() || freeGift() || farmNews();

/** 마을 지도: 가운데 친구를 여덟 곳이 둘러싼다 (3×3 칸) */
const SPOTS: { place: Place; name: string; pic: string; c: string }[] = [
  { place: 'room', name: '친구 방', pic: 'house', c: '#ff8fc7' },
  { place: 'garden', name: '정원', pic: 'sunflower', c: '#7fcf7a' },
  { place: 'kitchen', name: '부엌', pic: 'potoffood', c: '#ffb35c' },
  { place: 'farm', name: '동물 농장', pic: 'hatchingchick', c: '#f0b400' },
  { place: 'art', name: '색칠 공부', pic: 'palette', c: '#33b7f0' },
  { place: 'stickers', name: '스티커북', pic: 'recipebook', c: '#7fb8ff' },
  { place: 'music', name: '음악실', pic: 'piano', c: '#ff8a65' },
  { place: 'park', name: '놀이공원', pic: 'ferris', c: '#a66ef0' },
];

export function Village() {
  const s = state.value;
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const d = useDance(ch);
  const news: Partial<Record<Place, boolean>> = { garden: anyRipe(), stickers: freeGift(), farm: farmNews() };
  const note: Partial<Record<Place, string>> = {
    stickers: `${s.stickers.length}/${STICKER_PAGES.reduce((n, p) => n + p.list.length, 0)}`,
    park: `${RIDES.filter((r) => (s.park[r.id] ?? 0) >= r.cost).length}/${RIDES.length}`,
  };
  return (
    <>
      <PlaceTitle title="친구 마을" back={goHome} />
      <div class="villagemap">
        <svg class="vm-bg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 250Q180 150 380 230T760 200T1000 240V600H0Z" fill="#d5f2c4" /><path d="M0 400Q260 300 520 380T1000 360V600H0Z" fill="#bde8ab" />
          <circle cx="500" cy="330" r="210" fill="#fff6dc" opacity=".8" />
        </svg>
        {([['cloud', 30, 5], ['cloud', 72, 6], ['rainbow', 5, 6], ['butterfly', 95, 8]] as const).map(([p, x, y], i) => <span key={i} class="deco" style={`left:${x}%;top:${y}%`}><Pic id={p} size="md" /></span>)}
        {SPOTS.map((p, i) => (
          <>
            {i === 4 && (
              <button key="me" class={`vm-me ${d.cls}`} aria-label={charById(ch).name} onClick={() => d.go()}>
                <CharacterView ch={ch} outfit={s.eq[ch]} />
                {giftWaiting(ch) && <span class="news">!</span>}
              </button>
            )}
            <button key={p.place} class="spot" style={`--c:${p.c}`} data-place={p.place} aria-label={p.name}
              onClick={() => { sfx.pop(); go({ name: 'place', place: p.place }); }}>
              <Pic id={p.pic} size="lg" />
              <b>{p.name}</b>
              {note[p.place] && <small>{note[p.place]}</small>}
              {news[p.place] && <span class="news">!</span>}
            </button>
          </>
        ))}
      </div>
    </>
  );
}
export const enterVillage = () => { sfx.pop(); go({ name: 'village' }); say(villageNews() && anyRipe() ? LINES.ripeNow : LINES.welcomeVillage); };
