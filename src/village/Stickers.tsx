// 스티커북: 봉투를 사면 그 쪽에서 "아직 없는" 스티커 한 장 (중복·꽝 없음). 누르면 한국어·영어 이름을 읽는다.
// 한 쪽을 다 모으면 방에 놓는 황금 동상. 하루에 한 번, 놀이를 한 판 하면 공짜 봉투.
import { useEffect, useState } from 'preact/hooks';
import { en, say, sfx } from '../core/audio';
import { pick } from '../core/random';
import { mutate, state, today } from '../core/store';
import { LINES } from '../content/lines';
import { Dialog, Pic, StarIcon } from '../ui/bits';
import { ScrollX } from '../ui/scroll';
import { confirmBuy, notEnough } from '../ui/shop';
import { closeModal, openModal } from '../ui/router';
import { confetti } from '../ui/fx';
import { STICKER_COST, STICKER_PAGES, roomItem, trophyId, type Sticker, type StickerPage } from './data';
import { ItemArt, PlaceTitle } from './parts';

const lacking = (p: StickerPage) => p.list.filter((x) => !state.value.stickers.includes(x.id));
export const freeGift = () => {
  const s = state.value;
  return s.giftDay !== today() && (s.days[today()]?.plays ?? 0) > 0 && STICKER_PAGES.some((p) => lacking(p).length);
};
export const Envelope = ({ gold = false }: { gold?: boolean }) => (
  <svg class="envelope" viewBox="0 0 120 90" aria-hidden="true">
    <rect x="4" y="8" width="112" height="76" rx="10" fill={gold ? '#ffd23d' : '#ff9fd0'} /><path d="M6 14L60 54L114 14" fill={gold ? '#ffe98f' : '#ffc9e6'} stroke="#fff" stroke-width="4" stroke-linejoin="round" />
    <path d="M60 40C52 28 36 38 46 52L60 66L74 52C84 38 68 28 60 40Z" fill={gold ? '#ff6fae' : '#a66ef0'} stroke="#fff" stroke-width="3" />
  </svg>
);

let lastPage = 0;
export function Stickers() {
  const s = state.value;
  const [pi, setPi] = useState(lastPage);
  const [fresh, setFresh] = useState('');
  const page = STICKER_PAGES[pi];
  const left = lacking(page).length;
  const gift = freeGift();
  useEffect(() => { say(gift ? LINES.freeSticker : LINES.villageStickers); }, []);
  const turn = (i: number) => { lastPage = i; setPi(i); setFresh(''); sfx.pop(); say(STICKER_PAGES[i].name); };

  /** 봉투 하나 열기: 스티커는 바로 저장하고, 보여 주기는 봉투를 눌렀을 때 */
  const open = (free: boolean) => {
    const from = lacking(page).length ? page : STICKER_PAGES.find((p) => lacking(p).length);
    if (!from) return;
    const got = pick(lacking(from));
    const full = lacking(from).length === 1;
    mutate((st) => {
      if (free) st.giftDay = today();
      else st.stars -= STICKER_COST;
      st.stickers.push(got.id);
      if (full) { const t = trophyId(from.id); st.bag[t] = (st.bag[t] ?? 0) + 1; }
    });
    if (from !== page) setPi(STICKER_PAGES.indexOf(from));
    say(LINES.openSticker);
    openModal(<OpenDialog key={got.id} got={got} gold={free} full={full ? from : null} onShown={() => setFresh(got.id)} />);
  };
  const buy = () => {
    if (s.stars < STICKER_COST) return notEnough(STICKER_COST);
    confirmBuy(<Envelope />, STICKER_COST, LINES.buySticker, () => open(false));
  };

  return (
    <>
      <PlaceTitle title="스티커북"><div class="modetabs total"><Pic id="ribbon" size="sm" /> {s.stickers.length} / {STICKER_PAGES.reduce((n, p) => n + p.list.length, 0)}</div></PlaceTitle>
      <ScrollX class="pagetabs">
        {STICKER_PAGES.map((p, i) => {
          const have = p.list.length - lacking(p).length;
          return (
            <button key={p.id} class={`pagetab ${i === pi ? 'on' : ''} ${have === p.list.length ? 'full' : ''}`} aria-label={p.name} onClick={() => turn(i)}>
              <Pic id={p.emblem} size="sm" /><small>{have}/{p.list.length}</small>
            </button>
          );
        })}
      </ScrollX>
      <div class="album" style={`--pg:${page.bg}`}>
        <div class="album-head">
          <h3>{page.name}</h3>
          {gift && <button class="btn gift-env" aria-label="오늘의 선물" onClick={() => open(true)}><Envelope gold /> 오늘의 선물!</button>}
          {left > 0 ? <button class="btn go" aria-label="스티커 봉투 사기" onClick={buy}><Envelope /> <StarIcon size={26} />{STICKER_COST}</button>
            : <span class="album-done"><ItemArt item={roomItem(trophyId(page.id))!} /> 다 모았어!</span>}
        </div>
        <div class="stickers">
          {page.list.map((x) => {
            const own = s.stickers.includes(x.id);
            return (
              <button key={x.id} class={`sticker ${own ? 'own' : ''} ${x.id === fresh ? 'fresh' : ''}`} aria-label={own ? x.ko : '아직 없는 스티커'}
                onClick={() => { sfx.pop(); if (own) say(x.ko, en(x.en)); else say(LINES.notYet); }}>
                <Pic id={x.pic} size="lg" />
                {own && <small>{x.ko}<br /><i>{x.en}</i></small>}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

function OpenDialog({ got, gold, full, onShown }: { got: Sticker; gold: boolean; full: StickerPage | null; onShown: () => void }) {
  const [shown, setShown] = useState(false);
  const show = () => {
    if (shown) return;
    setShown(true);
    onShown();
    sfx.win();
    confetti(full ? 70 : 24);
    say(LINES.gotSticker, got.ko, en(got.en), ...(full ? [LINES.pageDone] : []));
  };
  return (
    <Dialog onBackdrop={() => (shown ? closeModal() : show())}>
      {shown ? (
        <>
          <div class="newsticker"><Pic id={got.pic} size="xl" /></div>
          <h3>{got.ko} <span class="sub">{got.en}</span></h3>
          {full && <div class="album-done big"><ItemArt item={roomItem(trophyId(full.id))!} /> 황금 동상이 가방에 들어갔어!</div>}
          <div class="row"><button class="btn go big-btn" aria-label="좋아!" onClick={closeModal}>⭕</button></div>
        </>
      ) : (
        <button class="openenv" aria-label="봉투 열기" onClick={show}><Envelope gold={gold} /></button>
      )}
    </Dialog>
  );
}
