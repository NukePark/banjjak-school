// 친구 마을 공통 부품: 방 물건 그림, 친구 고르기 줄, 뒤로 가기 제목, 춤추는 친구
import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { say, sfx } from '../core/audio';
import { pick } from '../core/random';
import { state } from '../core/store';
import { LINES } from '../content/lines';
import { CHARACTERS, charById } from '../characters';
import { BackButton, Pic } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { goVillage } from '../ui/router';
import { ScrollX } from '../ui/scroll';
import { DRAWINGS } from './drawings';
import { ArtFrame } from './art-view';
import { dancesFor, heartLevel, roomItem, type Ride, type RoomItem } from './data';

/** 직접 그린 그림 */
export const Drawing = ({ id }: { id: string }) => (
  <svg class="item-svg" viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DRAWINGS[id] }} />
);

/** 놀이 기구 그림 (직접 그린 것은 d-로 시작) */
export const RidePic = ({ r }: { r: Ride }) => (r.pic.startsWith('d-') ? <span class="ridepic"><Drawing id={r.pic.slice(2)} /></span> : <Pic id={r.pic} size="lg" />);

const Pedestal = () => (
  <svg class="item-svg pedestal" viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="goldG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8" /><stop offset=".5" stop-color="#ffd23d" /><stop offset="1" stop-color="#e0a400" /></linearGradient></defs>
    <circle cx="50" cy="38" r="37" fill="#fff3b8" opacity=".6" />
    <path d="M24 70H76L82 80H18Z" fill="url(#goldG)" /><rect x="22" y="80" width="56" height="11" fill="#ffe27a" /><rect x="14" y="90" width="72" height="8" rx="3" fill="url(#goldG)" />
  </svg>
);

/** 방 물건 그림 (어디서나 정사각형 칸에 꽉 차게) */
export function ItemArt({ item }: { item: RoomItem }) {
  const friend = /^friend-(frame|doll|statue)-([a-z]+)$/.exec(item.id);
  if (friend) return <span class={`item-art friend-item ${friend[1]}`}>{friend[1] === 'statue' && <Pedestal />}<CharacterView ch={friend[2]} outfit={state.value.eq[friend[2]]} /></span>;
  if (item.id.startsWith('art-')) return <span class="item-art"><ArtFrame id={item.id.slice(4)} /></span>;
  if (item.id.startsWith('visit-')) return <span class="item-art friend-item visit"><CharacterView ch={item.id.slice(6)} outfit={state.value.eq[item.id.slice(6)]} /></span>;
  if (item.stand) return <span class="item-art on-stand"><Pedestal /><Pic id={item.pic!} size="md" /></span>;
  if (item.pic) return <span class="item-art"><Pic id={item.pic} size="md" /></span>;
  return <span class="item-art"><svg class="item-svg" viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: item.draw! }} /></span>;
}
export const ItemArtById = ({ id }: { id: string }) => { const it = roomItem(id); return it ? <ItemArt item={it} /> : null; };

/** 장소 화면 제목 줄 */
export function PlaceTitle({ title, back = goVillage, children }: { title: string; back?: () => void; children?: ComponentChildren }) {
  return (
    <div class="wtitle">
      <BackButton onClick={back} />
      <h2>{title}</h2>
      {children}
    </div>
  );
}

/** 만난 친구들 (id 목록). 같이 노는 친구가 맨 앞 */
export const myFriends = () => {
  const s = state.value;
  const own = CHARACTERS.filter((c) => s.own.includes(c.id)).map((c) => c.id);
  return own.includes(s.cur) ? [s.cur, ...own.filter((c) => c !== s.cur)] : own;
};

/** 친구 고르기 줄 */
export function FriendStrip({ cur, onPick, badge }: { cur?: string; onPick: (id: string) => void; badge?: (id: string) => ComponentChildren }) {
  const s = state.value;
  return (
    <ScrollX class="friends">
      {CHARACTERS.filter((c) => s.own.includes(c.id)).map((c) => (
        <button key={c.id} class={`friend ${c.id === cur ? 'on' : ''}`} aria-label={c.name} onClick={() => { sfx.pop(); onPick(c.id); }}>
          <span class={`friend-bg world-${c.world}`}><CharacterView ch={c.id} outfit={s.eq[c.id]} /></span>
          {badge?.(c.id)}
        </button>
      ))}
    </ScrollX>
  );
}

const TALK = [LINES.talk1, LINES.talk2, LINES.talk3, LINES.talk4, LINES.talk5, LINES.talk6, LINES.talk7, LINES.talk8, LINES.talk9, LINES.talk10];
/** 누르면 하는 말: 마음 단계만큼 늘어난다 */
export const talkLine = (ch: string) => pick([LINES.hello, ...TALK.slice(0, heartLevel(state.value.hearts[ch] ?? 0))]);

/** 누르면 춤추는 친구. 마음 단계가 오르면 춤이 늘어난다 */
export function useDance(ch: string) {
  const [dance, setDance] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const go = (line = true) => {
    const n = dancesFor(heartLevel(state.value.hearts[ch] ?? 0));
    setDance(0);
    clearTimeout(timer.current);
    requestAnimationFrame(() => setDance(1 + Math.floor(Math.random() * n)));
    timer.current = setTimeout(() => setDance(0), 2600);
    sfx.pop();
    if (line) say(talkLine(ch));
  };
  return { cls: dance ? `dance dance-${dance}` : '', go };
}

export const friendName = (id: string) => charById(id).name;
