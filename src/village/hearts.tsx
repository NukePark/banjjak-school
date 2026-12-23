// 마음 단계: 간식·요리를 주면 마음 ❤이 오르고, 단계마다 선물(방 물건·친구 액자·인형·동상)과 새 춤·새 말이 열린다
import { say, sfx } from '../core/audio';
import { pick } from '../core/random';
import { mutate, state } from '../core/store';
import { LINES } from '../content/lines';
import { charById } from '../characters';
import { Dialog, Pic } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { closeModal, openModal } from '../ui/router';
import { confetti } from '../ui/fx';
import { DANCE_AT, FRIEND_GIFTS, HEART_STEPS, SHOP_ITEMS, heartLevel, roomItem } from './data';
import { ItemArt, useDance } from './parts';

/** 마음 수 + 다음 단계까지 막대 */
export function HeartsPill({ hearts }: { hearts: number }) {
  const lv = heartLevel(hearts);
  const from = lv ? HEART_STEPS[lv - 1] : 0, to = HEART_STEPS[lv];
  const pct = to ? ((hearts - from) / (to - from)) * 100 : 100;
  return (
    <div class="hearts-pill" aria-label={`마음 ${hearts}, ${lv}단계`}>
      <Pic id="heart" size="sm" /> {hearts}
      <span class="heart-bar"><i style={`width:${pct}%`} /></span>
      {to && <Pic id="gift" size="sm" />}
    </div>
  );
}

/** 아직 안 받은 단계 선물이 있는가 */
export const giftWaiting = (ch: string) => heartLevel(state.value.hearts[ch] ?? 0) > (state.value.heartLv[ch] ?? 0);

/** 선물 상자 버튼: 받을 단계 선물이 있을 때만 나온다 */
export function HeartGift({ ch }: { ch: string }) {
  if (!giftWaiting(ch)) return null;
  return (
    <button class="gift-btn" aria-label="마음 선물 받기" onClick={() => openHeartGift(ch)}><Pic id="gift" size="md" /></button>
  );
}

export function openHeartGift(ch: string) {
  const lv = (state.value.heartLv[ch] ?? 0) + 1;
  const kind = FRIEND_GIFTS[lv];
  // 아직 가져 본 적 없는 물건을 먼저 준다
  const placed = new Set(Object.values(state.value.homes).flatMap((h) => Object.values(h).flatMap((sp) => sp.items.map((i) => i.id))));
  const fresh = SHOP_ITEMS.filter((i) => !(i.id in state.value.bag) && !placed.has(i.id));
  const id = kind ? `friend-${kind}-${ch}` : pick(fresh.length ? fresh : SHOP_ITEMS).id;
  mutate((s) => {
    s.heartLv[ch] = lv;
    s.bag[id] = (s.bag[id] ?? 0) + 1;
  });
  sfx.win();
  confetti(50);
  const it = roomItem(id)!;
  say(LINES.heartUp, ...(kind ? [charById(ch).name, it.name] : [it.name]), ...(DANCE_AT.includes(lv) ? [LINES.newDance] : []));
  openModal(<GiftDialog key={`${ch}-${lv}`} ch={ch} id={id} lv={lv} />);
}

function GiftDialog({ ch, id, lv }: { ch: string; id: string; lv: number }) {
  const d = useDance(ch);
  return (
    <Dialog>
      <h3>마음 {lv}단계! <Pic id="heart" size="sm" /></h3>
      <div class="gift-dlg">
        <button class={`gift-char ${d.cls}`} aria-label={charById(ch).name} onClick={() => d.go()}><CharacterView ch={ch} outfit={state.value.eq[ch]} /></button>
        <div class="gift-item"><ItemArt item={roomItem(id)!} /><small>{roomItem(id)!.name}</small></div>
      </div>
      <div class="row">
        <button class="btn go big-btn" aria-label="좋아!" onClick={() => { closeModal(); if (giftWaiting(ch)) openHeartGift(ch); }}>⭕</button>
      </div>
    </Dialog>
  );
}
