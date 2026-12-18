// 옷장: 친구 고르기 · 색깔(부위마다 하나) · 장식(자리마다 하나) · 간식 주기
import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { say, sfx } from '../core/audio';
import { josa } from '../core/korean';
import { mutate, state } from '../core/store';
import { LINES } from '../content/lines';
import { CHARACTERS, charById, charGreeting, colorById, iconValue, mouthOf, type CharDef } from '../characters';
import { ACCESSORIES, COLORS, FOODS, PART_NAMES, SLOTS, colorItemId, type AccDef, type FoodDef, type Part, type Slot } from '../characters/items';
import { BackButton, Dialog, Pic, StarIcon } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { PartIcon } from '../ui/PartIcon';
import { closeModal, goHome, openModal } from '../ui/router';
import { confetti, toast } from '../ui/fx';

type Tab = 'color' | Slot | 'food';

function confirmBuy(preview: ComponentChildren, cost: number, line: string, yes: () => void) {
  say(line);
  openModal(
    <Dialog>
      <div class="buy-preview">{preview}</div>
      <div class="buy-cost"><StarIcon size={34} /> {cost}</div>
      <div class="row">
        <button class="btn soft big-btn" aria-label="아니" onClick={closeModal}>✕</button>
        <button class="btn go big-btn" aria-label="응!" onClick={() => { closeModal(); yes(); }}>⭕</button>
      </div>
    </Dialog>,
  );
}

function notEnough(cost: number) {
  sfx.soft();
  toast(`별 ${cost}개가 필요해!`);
  say(LINES.needMoreStars);
}

/** 아이템 칸 하나 */
function Tile({ icon, label, worn, owned, cost, onClick, data }: { icon: ComponentChildren; label: string; worn?: boolean; owned: boolean; cost?: number; onClick: () => void; data?: string }) {
  return (
    <button class={`tile ${worn ? 'worn' : ''} ${owned ? '' : 'locked'}`} aria-label={label} aria-pressed={worn} data-item={data} onClick={onClick}>
      <span class="tile-icon">{icon}</span>
      <span class="tname">{label}</span>
      {worn ? <span class="check" aria-hidden="true">✓</span> : !owned && cost != null ? <span class="cost"><StarIcon size={16} />{cost}</span> : null}
    </button>
  );
}

/** "하나만 고르기" 묶음: 지금 입은 것 하나에만 체크 */
function OneTray({ icon, title, children }: { icon: ComponentChildren; title: string; children: ComponentChildren }) {
  return (
    <section class="tray">
      <div class="tray-head" onClick={() => say(LINES.onlyOne)}>
        <span class="tray-icon">{icon}</span>
        <b>{title}</b>
        <span class="one" aria-label="하나만 고를 수 있어요"><i />하나만</span>
      </div>
      <div class="tiles">{children}</div>
    </section>
  );
}

export function Closet() {
  const s = state.value;
  const [view, setView] = useState<string>(s.cur);
  const [tab, setTab] = useState<Tab>('color');
  const [feed, setFeed] = useState<{ pic: string; key: number; fav: boolean } | null>(null);
  const feedKey = useRef(0);
  const ch = charById(view);
  const owned = s.own.includes(ch.id);
  const outfit = s.eq[ch.id] ?? { slots: {}, col: {} };
  const hearts = s.hearts[ch.id] ?? 0;

  const setOutfit = (fn: (o: { slots: Record<string, string | undefined>; col: Record<string, string | undefined> }) => void) =>
    mutate((st) => {
      const o = (st.eq[ch.id] ??= { slots: {}, col: {} });
      fn(o as never);
    });

  const meet = () => {
    if (s.stars < ch.cost) return notEnough(ch.cost);
    confirmBuy(<div class="mini-char"><CharacterView ch={ch.id} /></div>, ch.cost, LINES.meetFriend, () => {
      mutate((st) => { st.stars -= ch.cost; st.own.push(ch.id); st.cur = ch.id; });
      sfx.win();
      confetti();
      say(charGreeting(ch));
    });
  };

  /** 색 고르기 (산 적 없으면 사기) */
  const pickColor = (part: Part, colorId: string | null) => {
    if (!colorId) { setOutfit((o) => { delete o.col[part]; }); sfx.pop(); return; }
    const c = colorById(colorId)!;
    const id = colorItemId(part, colorId);
    const wear = () => { setOutfit((o) => { o.col[part] = colorId; }); };
    if (s.own.includes(id)) { wear(); sfx.pop(); return; }
    if (s.stars < c.cost) return notEnough(c.cost);
    confirmBuy(<PartIcon part={part} value={iconValue(c.value)} size={140} />, c.cost, LINES.buyIt, () => {
      mutate((st) => { st.stars -= c.cost; st.own.push(id); });
      wear();
      sfx.win();
      confetti(20);
      say(LINES.wearIt);
    });
  };

  const pickAcc = (slot: Slot, acc: AccDef | null) => {
    if (!acc) { setOutfit((o) => { delete o.slots[slot]; }); sfx.pop(); return; }
    const wear = () => setOutfit((o) => { o.slots[slot] = acc.id; });
    if (s.own.includes(acc.id)) {
      if (outfit.slots[slot] === acc.id) setOutfit((o) => { delete o.slots[slot]; });
      else wear();
      sfx.pop();
      return;
    }
    if (s.stars < acc.cost) return notEnough(acc.cost);
    confirmBuy(<AccIcon acc={acc} size="xl" />, acc.cost, LINES.buyIt, () => {
      mutate((st) => { st.stars -= acc.cost; st.own.push(acc.id); });
      wear();
      sfx.win();
      confetti(20);
      say(LINES.wearIt);
    });
  };

  const giveFood = (f: FoodDef) => {
    if (s.stars < f.cost) return notEnough(f.cost);
    confirmBuy(<Pic id={f.pic} size="xl" />, f.cost, LINES.giveFood, () => {
      const fav = ch.fav.includes(f.id);
      mutate((st) => {
        st.stars -= f.cost;
        st.hearts[ch.id] = (st.hearts[ch.id] ?? 0) + (fav ? 2 : 1);
      });
      setFeed({ pic: f.pic, key: ++feedKey.current, fav });
      sfx.pop();
      setTimeout(() => { sfx.ok(); say(fav ? LINES.favorite : LINES.yummy); }, 900);
      setTimeout(() => setFeed(null), 2600);
    });
  };

  const mouth = mouthOf(ch.id);
  const tabs: { id: Tab; icon: ComponentChildren; name: string }[] = [
    { id: 'color', icon: <PartIcon part={(Object.keys(ch.parts)[0] as Part) ?? 'hair'} value={iconValue('grad:rainbow')} size={40} />, name: '색깔' },
    ...SLOTS.map((sl) => ({ id: sl.id as Tab, icon: <Pic id={sl.pic} size="sm" />, name: sl.name })),
    { id: 'food', icon: <Pic id="strawberry" size="sm" />, name: '간식' },
  ];

  return (
    <>
      <div class="wtitle">
        <BackButton onClick={goHome} />
        <h2>옷장</h2>
      </div>
      <div class="friends">
        {CHARACTERS.map((c) => {
          const own = s.own.includes(c.id);
          return (
            <button key={c.id} class={`friend ${c.id === ch.id ? 'on' : ''} ${own ? '' : 'lock'} ${s.cur === c.id ? 'cur' : ''}`} aria-label={c.name} onClick={() => { setView(c.id); sfx.pop(); }}>
              <span class={`friend-bg world-${c.world}`}><CharacterView ch={c.id} outfit={own ? s.eq[c.id] : undefined} /></span>
              {!own && <span class="friend-cost"><StarIcon size={16} />{c.cost}</span>}
            </button>
          );
        })}
      </div>
      <div class="closet">
        <div class={`scene world-${ch.world}`}>
          <CharacterView ch={ch.id} outfit={owned ? outfit : undefined} />
          {owned && <div class="hearts-pill" aria-label={`마음 ${hearts}`}><Pic id="heart" size="sm" /> {hearts}</div>}
          {feed && (
            <>
              <span key={feed.key} class="feed-fly" style={`--mx:${(mouth.x / 300) * 100}%;--my:${(mouth.y / 420) * 100}%`}><Pic id={feed.pic} size="md" /></span>
              <span key={'h' + feed.key} class="heart-burst" style={`left:${(mouth.x / 300) * 100}%;top:${(mouth.y / 420) * 100}%`}>
                {Array.from({ length: feed.fav ? 6 : 3 }, (_, i) => <i key={i} style={`--i:${i}`}><Pic id="heart" size="sm" /></i>)}
              </span>
            </>
          )}
          {owned && s.cur !== ch.id && (
            <button class="btn go playwith" onClick={() => { mutate((st) => (st.cur = ch.id)); sfx.ok(); toast(`${josa(ch.name, '이랑', '랑')} 놀자!`); say(LINES.letsPlay); }}>
              이 친구랑 놀래!
            </button>
          )}
          {owned && s.cur === ch.id && <div class="nowbadge"><Pic id="heart" size="sm" /> 같이 노는 중</div>}
        </div>
        <div class="wardrobe">
          {owned ? (
            <>
              <div class="cattabs" role="tablist">
                {tabs.map((t) => (
                  <button key={t.id} role="tab" aria-selected={tab === t.id} aria-label={t.name} class={`cattab ${tab === t.id ? 'on' : ''}`} onClick={() => { setTab(t.id); sfx.pop(); }}>
                    {t.icon}<small>{t.name}</small>
                  </button>
                ))}
              </div>
              <div class="trays">
                {tab === 'color' && (Object.entries(ch.parts) as [Part, string][]).map(([part, def]) => (
                  <OneTray key={part} icon={<PartIcon part={part} value={def} size={40} />} title={PART_NAMES[part]}>
                    <Tile icon={<PartIcon part={part} value={def} />} label="원래 색" owned worn={!outfit.col[part]} onClick={() => pickColor(part, null)} />
                    {COLORS.map((c) => (
                      <Tile key={c.id} data={colorItemId(part, c.id)} icon={<PartIcon part={part} value={iconValue(c.value)} />} label={c.name}
                        owned={s.own.includes(colorItemId(part, c.id))} cost={c.cost} worn={outfit.col[part] === c.id} onClick={() => pickColor(part, c.id)} />
                    ))}
                  </OneTray>
                ))}
                {tab !== 'color' && tab !== 'food' && (() => {
                  const sl = SLOTS.find((x) => x.id === tab)!;
                  return (
                    <OneTray icon={<Pic id={sl.pic} size="sm" />} title={sl.name}>
                      <Tile icon={<span class="none-icon">∅</span>} label="없음" owned worn={!outfit.slots[sl.id]} onClick={() => pickAcc(sl.id, null)} />
                      {ACCESSORIES.filter((a) => a.slot === sl.id).map((a) => (
                        <Tile key={a.id} data={a.id} icon={<AccIcon acc={a} />} label={a.name} owned={s.own.includes(a.id)} cost={a.cost}
                          worn={outfit.slots[sl.id] === a.id} onClick={() => pickAcc(sl.id, a)} />
                      ))}
                    </OneTray>
                  );
                })()}
                {tab === 'food' && (
                  <section class="tray">
                    <div class="tray-head"><span class="tray-icon"><Pic id="strawberry" size="sm" /></span><b>간식 주기</b><span class="sub small">줄 때마다 별을 써요</span></div>
                    <div class="tiles">
                      {FOODS.map((f) => (
                        <button key={f.id} class={`tile food ${ch.fav.includes(f.id) ? 'fav' : ''}`} aria-label={f.name} data-item={'food-' + f.id} onClick={() => giveFood(f)}>
                          <span class="tile-icon"><Pic id={f.pic} size="md" /></span>
                          <span class="tname">{f.name}</span>
                          <span class="cost"><StarIcon size={16} />{f.cost}</span>
                          {ch.fav.includes(f.id) && <span class="fav-badge"><Pic id="heart" size="sm" /></span>}
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </>
          ) : (
            <MeetPanel ch={ch} stars={s.stars} onMeet={meet} />
          )}
        </div>
      </div>
    </>
  );
}

function MeetPanel({ ch, stars, onMeet }: { ch: CharDef; stars: number; onMeet: () => void }) {
  const need = Math.max(0, ch.cost - stars);
  return (
    <div class="stage short meet">
      <div class="qtext">{josa(ch.name, '을', '를')} 만나려면</div>
      <div class="buy-cost"><StarIcon size={40} /> {ch.cost}</div>
      <div class="progress" aria-label={`별 ${stars}개 / ${ch.cost}개`}><i style={`width:${Math.min(100, (stars / ch.cost) * 100)}%`} /></div>
      <button class="btn go big-btn" onClick={onMeet}>{need ? `별 ${need}개 더 모으자` : '친구 만나기'}</button>
    </div>
  );
}

function AccIcon({ acc, size = 'md' }: { acc: AccDef; size?: 'md' | 'xl' }) {
  if (acc.pic) return <Pic id={acc.pic} size={size} />;
  const px = size === 'xl' ? 160 : 60;
  return <svg viewBox="-60 -60 120 120" width={px} height={px} aria-hidden="true" dangerouslySetInnerHTML={{ __html: acc.draw! }} />;
}
