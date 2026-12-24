// 동물 농장: 별로 알을 사서 둥지에 놓으면 놀이를 할 때마다 품어져 깨어난다(어떤 동물인지 미리 보이고, 겹치지 않는다).
// 정원에서 딴 열매를 먹이면 아기 → 어린이 → 다 자람. 다 자라면 재주를 부리고, 닭·소·염소·꿀벌은 부엌 재료를 선물한다.
// 별이 생기는 곳은 없다(쓰기만 한다). 동물·규칙은 farm-data.ts.
import { useEffect, useRef, useState } from 'preact/hooks';
import { en, say, sfx } from '../core/audio';
import { native } from '../core/korean';
import { mutate, state, type FarmPet } from '../core/store';
import { LINES } from '../content/lines';
import { Dialog, Pic, StarIcon, picUrl } from '../ui/bits';
import { ScrollY } from '../ui/scroll';
import { startDrag } from '../ui/drag';
import { confirmBuy, notEnough } from '../ui/shop';
import { closeModal, openModal } from '../ui/router';
import { confetti, toast } from '../ui/fx';
import { ingredientById, type Seed } from './data';
import {
  FARM_ANIMALS, FARM_STEP, FEEDS, FEED_COST, STAGE_NAMES, eggReady, farmAnimal, farmUsed, fed, feedPoints, isFull, lookOf, productReady, stageOf, widenCost,
  type FarmAnimal,
} from './farm-data';
import { PlaceTitle } from './parts';
import '../styles/farm.css';

/** 농장에 가 볼 일이 있는가: 깨어날 알이나 받을 선물 */
export const farmNews = () => {
  const f = state.value.farm;
  return f.eggs.some(eggReady) || f.pets.some(productReady);
};

const WAIT = [LINES.farmWait1, LINES.farmWait2, LINES.farmWait3];
/** 선물로 받는 부엌 재료 (바구니에 보여 줄 순서) */
const PRODUCTS = [...new Set(FARM_ANIMALS.flatMap((a) => (a.gives ? [a.gives] : [])))];

/* ================= 그림 ================= */

const EGG = 'M50 6C30 6 12 42 12 68C12 90 29 104 50 104C71 104 88 90 88 68C88 42 70 6 50 6Z';
const ZIG = 'L77 49L68 59L59 49L50 59L41 49L32 59L23 49Z';
const EGG_TOP = `M13.1 56C17.3 32.2 32.9 6 50 6C67.1 6 82.7 32.2 86.9 56${ZIG}`;
const EGG_BOTTOM = `M13.1 56C12.4 60.1 12 64.2 12 68C12 90 29 104 50 104C71 104 88 90 88 68C88 64.2 87.6 60.1 86.9 56${ZIG}`;

/** 알: 동물마다 색이 다르다. half = 깨진 위·아래 조각 */
function EggArt({ a, crack = false, half }: { a: FarmAnimal; crack?: boolean; half?: 'top' | 'bottom' }) {
  const [shell, spot] = a.egg;
  return (
    <svg class={`egg ${half ?? ''}`} viewBox="0 0 100 110" aria-hidden="true">
      <path d={half === 'top' ? EGG_TOP : half === 'bottom' ? EGG_BOTTOM : EGG} fill={shell} stroke={spot} stroke-width="3" stroke-linejoin="round" />
      {half !== 'bottom' && <><circle cx="61" cy="27" r="5.5" fill={spot} /><circle cx="39" cy="41" r="5" fill={spot} /><ellipse cx="33" cy="25" rx="5.5" ry="10" transform="rotate(-24 33 25)" fill="#fff" opacity=".7" /></>}
      {half !== 'top' && <><circle cx="66" cy="74" r="8" fill={spot} /><circle cx="31" cy="78" r="6" fill={spot} /><circle cx="50" cy="92" r="4.5" fill={spot} /><path d="M13.5 70C14 90 30 102.5 50 102.5C70 102.5 86 90 86.5 70C84 86 70 96 50 96C30 96 16 86 13.5 70Z" fill="#7a5a2a" opacity=".1" /></>}
      {crack && <path d="M23 49L32 59L41 49L50 59L59 49L68 59L77 49" fill="none" stroke="#b58a52" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />}
    </svg>
  );
}

const NestBack = () => (
  <svg class="nest-back" viewBox="0 0 160 150" aria-hidden="true"><ellipse cx="80" cy="113" rx="71" ry="23" fill="#c68f4f" /><ellipse cx="80" cy="113" rx="57" ry="15" fill="#9a693b" /></svg>
);
const NestFront = () => (
  <svg class="nest-front" viewBox="0 0 160 150" aria-hidden="true">
    <path d="M9 112Q10 148 80 148Q150 148 151 112Q124 131 80 131Q36 131 9 112Z" fill="#e6b267" />
    <path d="M24 127q14 10 30 12M54 134q16 7 36 5M100 139q18-1 32-13M40 141q20 5 44 3M112 129q10-3 22-11" stroke="#f9d999" stroke-width="3.5" stroke-linecap="round" fill="none" />
    <path d="M17 121q8 12 20 16M70 143q10 3 24 1M121 139q12-7 19-17" stroke="#bd8443" stroke-width="3" stroke-linecap="round" fill="none" />
    <path d="M9 113q-7-4-3-11M151 113q7-6 2-13M31 122q-9-7-5-14M130 122q9-8 4-15" stroke="#e6b267" stroke-width="4" stroke-linecap="round" fill="none" />
  </svg>
);

const Barn = () => (
  <svg class="barn" viewBox="0 0 220 190" aria-hidden="true">
    <ellipse cx="112" cy="183" rx="104" ry="6" fill="#3d7a3d" opacity=".18" />
    <path d="M30 98L52 52L110 22L168 52L190 98V182H30Z" fill="#ff9db8" />
    <path d="M62 50V182M158 50V182M46 70V182M174 70V182" stroke="#ffb7cb" stroke-width="3" />
    <path d="M30 150H190" stroke="#ffb7cb" stroke-width="3" />
    <path d="M15 101L44 45L110 9L176 45L205 101L186 105L164 60L110 32L56 60L34 105Z" fill="#a988f5" />
    <path d="M46 46L110 12L174 46" stroke="#cdbbff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="110" cy="70" r="18" fill="#fff" /><path d="M110 81C94 70 99 58 106.5 60.500Q110 62 110 65.500Q110 62 113.500 60.500C121 58 126 70 110 81Z" fill="#ff6fae" />
    <rect x="76" y="106" width="68" height="76" rx="9" fill="#fff" /><rect x="83" y="113" width="54" height="69" rx="4" fill="#ffd3e0" />
    <path d="M84 114L136 181M136 114L84 181" stroke="#fff" stroke-width="5" stroke-linecap="round" />
    <rect x="160" y="148" width="50" height="36" rx="11" fill="#ffdd85" /><path d="M172 149V183M185 149V183M198 149V183" stroke="#f0bf4c" stroke-width="3" stroke-linecap="round" />
  </svg>
);

const Cloud = ({ cls }: { cls: string }) => (
  <svg class={`cloud ${cls}`} viewBox="0 0 120 60" aria-hidden="true"><g fill="#fff"><circle cx="34" cy="36" r="20" /><circle cx="60" cy="26" r="24" /><circle cx="88" cy="38" r="18" /><rect x="18" y="36" width="86" height="20" rx="10" /></g></svg>
);

/** 다 자란 동물의 반짝 별 */
const Sparkle = () => (
  <svg class="fa-star" viewBox="0 0 28 28" aria-hidden="true"><path d="M14 1Q15.500 11.500 27 14Q15.500 16.500 14 27Q12.500 16.500 1 14Q12.500 11.500 14 1Z" fill="#ffd23d" stroke="#fff" stroke-width="2" stroke-linejoin="round" /></svg>
);

/** 그림 하나가 from에서 to로 날아간다 (먹이 → 동물, 선물 → 바구니) */
function fly(pic: string, from: Element | null | undefined, to: Element | null | undefined, delay = 0) {
  const src = picUrl(pic);
  if (!src || !from || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const img = document.createElement('img');
  img.src = src;
  img.className = 'farm-fly';
  img.style.left = `${a.left + a.width / 2}px`;
  img.style.top = `${a.top + a.height / 2}px`;
  document.body.appendChild(img);
  const done = () => img.remove();
  try {
    img.animate([
      { transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%, -50%) scale(1.1)', opacity: 1, offset: 0.12 },
      { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${Math.min(dy, 0) / 2 - 70}px)) scale(1.3)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.35)`, opacity: 0.7 },
    ], { duration: 560, delay, easing: 'cubic-bezier(.3, .1, .5, 1)', fill: 'both' }).onfinish = done;
  } catch { /* 움직임 없이 지운다 */ }
  setTimeout(done, 1000 + delay);
}

/* ================= 사기 ================= */

/** 농장 넓히기 (동물 + 알 자리 4개) */
function widen() {
  const cost = widenCost(state.value.farm.size);
  if (cost === undefined) return;
  if (state.value.stars < cost) return notEnough(cost);
  confirmBuy(<span class="farm widen-preview"><Pic id="footprints" size="lg" /><b>+{FARM_STEP}</b></span>, cost, LINES.farmMore, () => {
    if (state.value.stars < cost || widenCost(state.value.farm.size) !== cost) return;
    mutate((st) => { st.stars -= cost; st.farm.size += FARM_STEP; });
    sfx.win();
    confetti();
    say(LINES.farmWider);
  });
}

/** 알 가게이자 동물 도감: 어떤 동물의 알인지 다 보인다. 만난 동물은 ✓ (다시 살 수 없다) */
function EggShop({ nest }: { nest: number }) {
  const f = state.value.farm;
  const pick = (a: FarmAnimal) => {
    const now = state.value.farm;
    const pet = now.pets.find((p) => p.a === a.id);
    if (pet) { const l = lookOf(a, pet.food); sfx.pop(); return void say(l.ko, en(l.en)); }
    if (now.eggs.some((e) => e?.a === a.id)) { sfx.pop(); return void say(a.ko, LINES.farmInNest); }
    const slot = nest >= 0 && !now.eggs[nest] ? nest : now.eggs.findIndex((e) => !e);
    if (slot < 0) { sfx.pop(); return void say(LINES.farmNestsFull); }
    if (farmUsed(now) >= now.size) return widen();
    if (state.value.stars < a.cost) return notEnough(a.cost);
    confirmBuy(<span class="farm egg-preview"><EggArt a={a} /><Pic id={a.pic} size="lg" /></span>, a.cost, [a.ko, en(a.en), LINES.farmBuyEgg], () => {
      const st0 = state.value;
      if (st0.stars < a.cost || st0.farm.eggs[slot] || st0.farm.pets.some((p) => p.a === a.id) || st0.farm.eggs.some((e) => e?.a === a.id)) return;
      mutate((st) => { st.stars -= a.cost; st.farm.eggs[slot] = { a: a.id, grow: 0 }; });
      sfx.ok();
      say(LINES.farmEggIn);
    });
  };
  return (
    <Dialog>
      <div class="farm farm-shop">
        <h3>동물 친구들 <span class="sub">{f.pets.length} / {FARM_ANIMALS.length}</span></h3>
        <ScrollY class="tiles eggtiles">
          {FARM_ANIMALS.map((a) => {
            const pet = f.pets.find((p) => p.a === a.id);
            const warm = f.eggs.some((e) => e?.a === a.id);
            const l = pet ? lookOf(a, pet.food) : a;
            return (
              <button key={a.id} class={`tile ${pet ? 'met' : warm ? 'warm' : ''}`} data-item={`egg-${a.id}`} aria-label={pet ? l.ko : `${a.ko} 알`} onClick={() => pick(a)}>
                <span class="eggpic"><Pic id={l.pic} size="md" />{!pet && <EggArt a={a} />}</span>
                <span class="tname">{l.ko} <i>{l.en}</i></span>
                {pet ? <span class="check">✓</span> : warm ? <span class="warm-note">둥지에 있어요</span> : (
                  <span class="cost"><span class="need">{Array.from({ length: a.need }, (_, k) => <u key={k} />)}</span><StarIcon size={18} />{a.cost}</span>
                )}
              </button>
            );
          })}
        </ScrollY>
        <button class="btn soft" onClick={closeModal}>닫기</button>
      </div>
    </Dialog>
  );
}

/** 먹이 가게: 열매 하나에 별 1개. 우리 동물이 제일 좋아하는 먹이에는 하트 */
function FeedShop({ onBought }: { onBought: (id: string) => void }) {
  const favs = new Set(state.value.farm.pets.map((p) => farmAnimal(p.a)?.fav));
  const buy = (x: Seed) => {
    if (state.value.stars < FEED_COST) return notEnough(FEED_COST);
    confirmBuy(<span class="farm feed-preview"><Pic id={x.id} size="xl" /></span>, FEED_COST, [x.name, LINES.farmBuyFeed], () => {
      if (state.value.stars < FEED_COST) return;
      mutate((st) => { st.stars -= FEED_COST; st.pantry[x.id] = (st.pantry[x.id] ?? 0) + 1; });
      sfx.ok();
      onBought(x.id);
    });
  };
  return (
    <Dialog>
      <div class="farm farm-shop">
        <h3>무슨 먹이를 살까?</h3>
        <ScrollY class="tiles feedtiles">
          {FEEDS.map((x) => (
            <button key={x.id} class={`tile ${favs.has(x.id) ? 'fav' : ''}`} data-item={`feed-${x.id}`} aria-label={`${x.name} 먹이`} onClick={() => buy(x)}>
              <Pic id={x.id} size="md" />
              <span class="tname">{x.name}</span>
              <span class="cost"><StarIcon size={18} />{FEED_COST}</span>
              {favs.has(x.id) && <span class="favmark" aria-hidden="true">♥</span>}
            </button>
          ))}
        </ScrollY>
        <button class="btn soft" onClick={closeModal}>닫기</button>
      </div>
    </Dialog>
  );
}

/** 알 깨기: 흔들흔들하다가 톡! 껍데기가 벗겨지고 동물이 나온다. 한국어·영어 이름을 읽어 준다 */
function HatchDialog({ a }: { a: FarmAnimal }) {
  const [open, setOpen] = useState(false);
  const done = useRef(false);
  const l = lookOf(a, 0);
  const crack = () => {
    if (done.current) return;
    done.current = true;
    setOpen(true);
    sfx.win();
    confetti(60);
    say(LINES.farmHatched, l.ko, en(l.en));
  };
  useEffect(() => { const t = setTimeout(crack, 1300); return () => clearTimeout(t); }, []);
  return (
    <Dialog onBackdrop={() => (open ? closeModal() : crack())}>
      <div class={`farm hatch ${open ? 'open' : ''}`} onClick={crack}>
        <span class="hatch-glow" />
        <span class="hatch-animal"><Pic id={l.pic} size="xl" /></span>
        <EggArt a={a} half="bottom" /><EggArt a={a} half="top" />
      </div>
      <div class={`farm hatch-name ${open ? 'open' : ''}`}>
        <h3>{l.ko} <span class="sub">{l.en}</span></h3>
        <div class="row"><button class="btn go big-btn" aria-label="좋아!" onClick={closeModal}>⭕</button></div>
      </div>
    </Dialog>
  );
}

/* ================= 농장 ================= */

export function Farm() {
  const s = state.value;
  const f = s.farm;
  const [food, setFood] = useState('');
  /** 동물·둥지마다 잠깐 붙는 움직임 (깡충, 재주, 냠냠…) */
  const [fx, setFx] = useState<Record<string, string>>({});
  /** 이름표를 보여 주는 동물 */
  const [tag, setTag] = useState('');
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const root = useRef<HTMLDivElement>(null);
  const el = (q: string) => root.current?.querySelector(q);

  useEffect(() => {
    const now = state.value.farm;
    if (now.eggs.some(eggReady)) say(LINES.farmReady);
    else if (now.pets.some(productReady)) say(LINES.farmProduct);
    else if (!farmUsed(now)) say(LINES.villageFarm, LINES.farmStart);
    else say(LINES.villageFarm);
    const t = timers.current;
    return () => Object.values(t).forEach(clearTimeout);
  }, []);

  const act = (id: string, cls: string, ms: number) => {
    clearTimeout(timers.current[id]);
    setFx((v) => ({ ...v, [id]: '' }));
    requestAnimationFrame(() => setFx((v) => ({ ...v, [id]: cls })));
    timers.current[id] = setTimeout(() => setFx((v) => ({ ...v, [id]: '' })), ms);
  };
  const showTag = (id: string) => {
    clearTimeout(timers.current['#tag']);
    setTag(id);
    timers.current['#tag'] = setTimeout(() => setTag(''), 3000);
  };

  /** 고른 먹이 (다 떨어지면 고르지 않은 것으로) */
  const sel = food && s.pantry[food] > 0 ? food : '';
  const feeds = FEEDS.filter((x) => s.pantry[x.id] > 0);
  const products = PRODUCTS.filter((id) => s.pantry[id] > 0);
  const used = farmUsed(f);
  const cost = widenCost(f.size);
  const pets = f.pets.filter((p) => farmAnimal(p.a));

  /* ----- 둥지 ----- */
  const openShop = (nest: number) => {
    sfx.pop();
    say(state.value.farm.pets.length >= FARM_ANIMALS.length ? LINES.farmAllMet : LINES.farmPickEgg);
    openModal(<EggShop nest={nest} />);
  };
  const tapNest = (i: number) => {
    const e = f.eggs[i];
    const a = e ? farmAnimal(e.a) : undefined;
    if (!e || !a) {
      if (e) mutate((st) => { st.farm.eggs[i] = null; });
      // 자리가 없으면 먼저 농장을 넓힌다
      if (used >= f.size && cost !== undefined) return widen();
      return openShop(i);
    }
    if (!eggReady(e)) {
      const left = a.need - e.grow;
      sfx.pop();
      act(`nest${i}`, 'poke', 700);
      toast(`놀이 ${left}번 더!`);
      say(a.ko, WAIT[Math.min(left, WAIT.length) - 1]);
      return;
    }
    mutate((st) => {
      st.farm.eggs[i] = null;
      if (!st.farm.pets.some((p) => p.a === a.id)) st.farm.pets.push({ a: a.id, food: 0, meals: 0, prod: 0 });
    });
    sfx.pop();
    openModal(<HatchDialog key={a.id} a={a} />);
  };

  /* ----- 동물 ----- */
  const feed = (id: string, foodId: string) => {
    const a = farmAnimal(id);
    const cur = state.value.farm.pets.find((p) => p.a === id);
    const have = state.value.pantry[foodId] ?? 0;
    if (!a || !cur || have < 1) return;
    const next = fed(cur, foodId);
    if (!next) {
      sfx.pop();
      act(id, 'full', 900);
      say(LINES.farmTummy);
      return;
    }
    const { grew, ...pet } = next;
    mutate((st) => {
      if (have > 1) st.pantry[foodId] = have - 1;
      else delete st.pantry[foodId];
      st.farm.pets = st.farm.pets.map((p) => (p.a === id ? pet : p));
    });
    fly(foodId, el(`[data-food="${foodId}"]`), el(`[data-animal="${id}"] .fa-body`));
    if (have <= 1) setFood('');
    if (grew) {
      const grown = stageOf(pet.food) === 2;
      const l = lookOf(a, pet.food);
      act(id, 'eat grew', 1900);
      showTag(id);
      sfx.win();
      confetti(grown ? 50 : 20);
      say(...(grown ? [LINES.farmAdult, l.ko, en(l.en)] : [LINES.farmGrew]));
    } else {
      act(id, 'eat', 1300);
      sfx.ok();
      say(feedPoints(a, foodId) > 1 ? LINES.favorite : LINES.yummy);
    }
  };
  const collect = (p: FarmPet, a: FarmAnimal) => {
    const g = a.gives!, n = a.givesN ?? 1;
    if (!productReady(state.value.farm.pets.find((x) => x.a === p.a) ?? { ...p, prod: 0 })) return;
    mutate((st) => {
      st.farm.pets = st.farm.pets.map((x) => (x.a === p.a ? { ...x, prod: 0 } : x));
      st.pantry[g] = (st.pantry[g] ?? 0) + n;
    });
    for (let k = 0; k < n; k++) fly(g, el(`[data-animal="${p.a}"] .fa-body`), el('.farm-basket'), k * 240);
    act(p.a, 'gave', 1300);
    sfx.win();
    confetti(18);
    // 받은 것을 같이 세어 본다: 달걀! 하나, 둘
    say(ingredientById(g).name, ...Array.from({ length: n }, (_, k) => native(k + 1)));
  };
  const tapPet = (p: FarmPet) => {
    const a = farmAnimal(p.a);
    if (!a) return;
    if (productReady(p)) return collect(p, a);
    if (sel) return feed(p.a, sel);
    const l = lookOf(a, p.food);
    const grown = stageOf(p.food) === 2;
    sfx.pop();
    showTag(p.a);
    act(p.a, grown ? `trick-${a.trick}` : 'hop', grown ? 1500 : 700);
    say(l.ko, en(l.en));
  };

  /* ----- 먹이 ----- */
  const choose = (x: Seed) => {
    sfx.pop();
    if (sel === x.id) return setFood('');
    setFood(x.id);
    say(x.name, LINES.whoEats);
  };
  const openFeedShop = () => {
    sfx.pop();
    say(LINES.farmFeedShop);
    openModal(<FeedShop onBought={(id) => { setFood(id); say(LINES.whoEats); }} />);
  };

  return (
    <div class="farm" ref={root}>
      <PlaceTitle title="동물 농장">
        <button class="modetabs total farm-count" aria-label="동물 도감" onClick={() => openShop(-1)}><Pic id="footprints" size="sm" /> {pets.length} / {FARM_ANIMALS.length}</button>
      </PlaceTitle>
      <div class={`farm-scene ${sel ? 'feeding' : ''}`}>
        <div class="yard">
          <svg class="hills" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 96Q150 26 330 84T690 62T1000 88V200H0Z" fill="#c8efb4" /><path d="M0 146Q250 100 500 134T1000 124V200H0Z" fill="#9ddc8b" />
          </svg>
          <span class="sun"><Pic id="sun" size="md" /></span>
          <Cloud cls="c1" /><Cloud cls="c2" />
          <Barn />
          <div class="nests">
            {f.eggs.map((e, i) => {
              const a = e ? farmAnimal(e.a) : undefined;
              const ready = eggReady(e);
              return (
                <button key={i} class={`nest ${a ? (ready ? 'is-ready' : 'is-warm') : 'is-empty'} ${!used && i === 0 ? 'hint' : ''} ${fx[`nest${i}`] ?? ''}`} data-nest={i}
                  aria-label={a ? `${a.ko} 알 ${ready ? '깨어날 준비 끝' : '품는 중'}` : '빈 둥지'} onClick={() => tapNest(i)}>
                  <NestBack />
                  {a && <span class="nest-egg" key={a.id}><EggArt a={a} crack={ready} /></span>}
                  <NestFront />
                  {a && !ready && <span class="nest-dots"><Pic id={a.pic} size="sm" />{Array.from({ length: a.need }, (_, k) => <u key={k} class={k < e!.grow ? 'd' : ''} />)}</span>}
                  {a && ready && <span class="nest-tap"><Pic id="sparkles" size="sm" /></span>}
                  {!a && <span class="nest-plus">+</span>}
                </button>
              );
            })}
          </div>
          {cost !== undefined ? (
            <button class={`sign ${used >= f.size ? 'full' : ''}`} aria-label="농장 넓히기" onClick={() => { sfx.pop(); widen(); }}>
              <span class="board"><Pic id="footprints" size="sm" /><b>{used}/{f.size}</b></span>
              <span class="cost"><i>+{FARM_STEP}</i><StarIcon size={20} />{cost}</span>
            </button>
          ) : (
            <span class="sign" aria-label="농장 자리"><span class="board"><Pic id="footprints" size="sm" /><b>{used}/{f.size}</b></span></span>
          )}
        </div>
        <div class="fence" />
        <div class={`meadow ${pets.length > 14 ? 'many' : ''}`}>
          <span class="fdeco f1"><Pic id="tulip" size="sm" /></span><span class="fdeco f2"><Pic id="mushroom" size="sm" /></span>
          <span class="fdeco f3"><Pic id="daisy" size="sm" /></span><span class="fdeco fly"><Pic id="butterfly" size="sm" /></span>
          {pets.map((p, i) => {
            const a = farmAnimal(p.a)!;
            const stage = stageOf(p.food);
            const l = lookOf(a, p.food);
            const gift = productReady(p);
            const full = isFull(p);
            const face = l.right ? -1 : 1;
            return (
              <button key={p.a} class={`fa st-${stage} ${fx[p.a] ?? ''} ${full ? 'fullup' : 'want'} ${tag === p.a ? 'tagged' : ''} ${gift ? 'gift' : ''}`} data-animal={p.a} data-drop={p.a} data-stage={stage}
                aria-label={`${l.ko} ${STAGE_NAMES[stage]}`} onClick={() => tapPet(p)}
                style={`--up:${(i * 37) % 3};--w:${6 + ((i * 53) % 16)}px;--d:${7 + ((i * 29) % 8)}s;--dl:-${((i * 1.7) % 9).toFixed(1)}s;--fa:${-face};--fb:${face}`}>
                <span class="fa-shadow" />
                <span class="fa-walk"><span class="fa-turn"><span class="fa-act"><span class="fa-body"><Pic id={l.pic} size="md" /></span></span></span></span>
                {stage === 2 && <Sparkle />}
                {gift ? <span class="fa-gift"><Pic id={a.gives!} size="sm" /></span>
                  : !full && stage < 2 && <span class={`fa-wish ${sel === a.fav ? 'match' : ''}`}><Pic id={a.fav} size="sm" /></span>}
                <span class="fa-hearts" aria-hidden="true"><i style="--k:0" /><i style="--k:1" /><i style="--k:2" /></span>
                {tag === p.a && (
                  <span class="fa-tag">
                    <b>{l.ko}</b><i>{l.en}</i>
                    <span class="fa-pips">{[0, 1, 2].map((k) => <u key={k} class={k <= stage ? 'on' : ''} />)}</span>
                  </span>
                )}
              </button>
            );
          })}
          {!pets.length && <p class="empty-hint"><Pic id="hatchingchick" size="md" /><span>알이 깨어나면 여기서 뛰어놀아요</span></p>}
        </div>
        <div class="farm-bar">
          {(products.length > 0 || pets.some((p) => farmAnimal(p.a)?.gives)) && (
            <div class="farm-basket" aria-label="받은 선물">
              <Pic id="basket" size="sm" />
              {products.map((id) => <span key={id} class="have" data-have={id}><Pic id={id} size="sm" />{s.pantry[id]}</span>)}
            </div>
          )}
          <div class="foods" aria-label="먹이">
            {feeds.map((x) => (
              <button key={x.id} class={`farm-foodbtn ${sel === x.id ? 'on' : ''}`} data-food={x.id} aria-label={`${x.name} 먹이`} aria-pressed={sel === x.id}
                onPointerDown={(e) => startDrag(e as unknown as PointerEvent, { onTap: () => choose(x), onDrop: (t) => { const id = t?.dataset.drop; if (id) feed(id, x.id); } })}>
                <Pic id={x.id} size="sm" /><b>{s.pantry[x.id]}</b>
              </button>
            ))}
            {!feeds.length && <span class="sub small nofood">정원에서 딴 열매를 먹이로 줄 수 있어요</span>}
            <button class="farm-foodbtn buy" aria-label="먹이 사기" onClick={openFeedShop}><span class="fplus">+</span><span class="cost"><StarIcon size={20} />{FEED_COST}</span></button>
          </div>
        </div>
      </div>
    </div>
  );
}
