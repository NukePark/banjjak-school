// 친구 마을: 모은 별로 계속 할 거리가 있는 곳 (방 꾸미기·정원·부엌·스티커북·놀이공원·옷장)
import { say, sfx } from '../core/audio';
import { state } from '../core/store';
import { LINES } from '../content/lines';
import { charById } from '../characters';
import { Pic } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { go, goHome, type Place } from '../ui/router';
import { anyRipe } from './Garden';
import { RIDES, STICKER_PAGES } from './data';
import { giftWaiting } from './hearts';
import { PlaceTitle, useDance } from './parts';
import { freeGift } from './Stickers';

/** 마을에 가 볼 만한 새 일이 있는가 (첫 화면 단추의 반짝 표시) */
export const villageNews = () => anyRipe() || freeGift();

const SPOTS: { place: Place | 'closet'; name: string; pic: string; x: number; y: number; c: string }[] = [
  { place: 'room', name: '친구 방', pic: 'house', x: 17, y: 34, c: '#ff8fc7' },
  { place: 'garden', name: '정원', pic: 'sunflower', x: 50, y: 24, c: '#7fcf7a' },
  { place: 'kitchen', name: '부엌', pic: 'potoffood', x: 83, y: 34, c: '#ffb35c' },
  { place: 'stickers', name: '스티커북', pic: 'recipebook', x: 17, y: 76, c: '#7fb8ff' },
  { place: 'park', name: '놀이공원', pic: 'ferris', x: 83, y: 76, c: '#a66ef0' },
];

export function Village() {
  const s = state.value;
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const d = useDance(ch);
  const news: Partial<Record<Place | 'closet', boolean>> = { garden: anyRipe(), stickers: freeGift() };
  const note: Partial<Record<Place | 'closet', string>> = {
    stickers: `${s.stickers.length}/${STICKER_PAGES.reduce((n, p) => n + p.list.length, 0)}`,
    park: `${RIDES.filter((r) => (s.park[r.id] ?? 0) >= r.cost).length}/${RIDES.length}`,
  };
  return (
    <>
      <PlaceTitle title="친구 마을" back={goHome} />
      <div class="villagemap">
        <svg class="vm-bg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 250Q180 150 380 230T760 200T1000 240V600H0Z" fill="#d5f2c4" /><path d="M0 400Q260 300 520 380T1000 360V600H0Z" fill="#bde8ab" />
          <path d="M170 250Q300 420 500 420T830 250M500 420Q330 470 170 500M500 420Q660 470 830 500M500 420V190" stroke="#fff3d6" stroke-width="34" fill="none" stroke-linecap="round" /><path d="M170 250Q300 420 500 420T830 250M500 420Q330 470 170 500M500 420Q660 470 830 500M500 420V190" stroke="#f3d9a4" stroke-width="5" stroke-dasharray="3 22" fill="none" stroke-linecap="round" />
        </svg>
        {([['cloud', 34, 8], ['cloud', 68, 10], ['tree', 34, 47], ['tree', 68, 48], ['tulip', 36, 88], ['mushroom', 65, 90], ['rainbow', 6, 9], ['butterfly', 93, 12]] as const).map(([p, x, y], i) => <span key={i} class="deco" style={`left:${x}%;top:${y}%`}><Pic id={p} size="md" /></span>)}
        {SPOTS.map((p) => (
          <button key={p.place} class="spot" style={`left:${p.x}%;top:${p.y}%;--c:${p.c}`} data-place={p.place} aria-label={p.name}
            onClick={() => { sfx.pop(); go(p.place === 'closet' ? { name: 'closet' } : { name: 'place', place: p.place }); }}>
            <Pic id={p.pic} size="lg" />
            <b>{p.name}</b>
            {note[p.place] && <small>{note[p.place]}</small>}
            {news[p.place] && <span class="news">!</span>}
          </button>
        ))}
        <button class={`vm-me ${d.cls}`} aria-label={charById(ch).name} onClick={() => d.go()}>
          <CharacterView ch={ch} outfit={s.eq[ch]} />
          {giftWaiting(ch) && <span class="news">!</span>}
        </button>
      </div>
    </>
  );
}
export const enterVillage = () => { sfx.pop(); go({ name: 'village' }); say(villageNews() && anyRipe() ? LINES.ripeNow : LINES.welcomeVillage); };
