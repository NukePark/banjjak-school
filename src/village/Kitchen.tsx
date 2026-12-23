// 부엌: 요리를 골라 재료를 "딸기 세 개!" 세면서 넣고, 저어서 완성하고, 친구에게 준다 (마음 ❤이 많이 오른다)
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx, whenQuiet } from '../core/audio';
import { native } from '../core/korean';
import { mutate, state } from '../core/store';
import { ingredientPrompt, LINES } from '../content/lines';
import { charById, mouthOf } from '../characters';
import { Pic, SpeakerButton, StarIcon } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { confirmBuy, notEnough } from '../ui/shop';
import { confetti, toast } from '../ui/fx';
import { goVillage } from '../ui/router';
import { RECIPES, dishHearts, ingredientById, recipesOpen, type Recipe } from './data';
import { HeartGift, HeartsPill } from './hearts';
import { FriendStrip, PlaceTitle } from './parts';

/** 모자란 재료 (정원에서 딴 것이 먼저) */
const missing = (r: Recipe) => r.need.map(([id, n]) => [id, Math.max(0, n - (state.value.pantry[id] ?? 0))] as [string, number]).filter(([, n]) => n > 0);

export function Kitchen() {
  const s = state.value;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const open = recipesOpen(s.cooked);
  useEffect(() => { if (!recipe) say(LINES.villageKitchen); }, [!recipe]);

  const choose = (r: Recipe, locked: boolean) => {
    if (locked) { sfx.soft(); say(LINES.recipeLocked); return; }
    const lack = missing(r);
    const cost = lack.reduce((n, [id, k]) => n + ingredientById(id).cost * k, 0);
    const begin = () => {
      mutate((st) => {
        st.stars -= cost;
        for (const [id, n] of r.need) st.pantry[id] = Math.max(0, (st.pantry[id] ?? 0) - n);
      });
      setRecipe(r);
    };
    sfx.pop();
    if (!cost) return begin();
    if (s.stars < cost) return notEnough(cost);
    confirmBuy(
      <div class="lack"><Pic id={r.pic} size="lg" /><div class="lack-list">{lack.map(([id, n]) => <span key={id}>{Array.from({ length: n }, (_, k) => <Pic key={k} id={id} size="sm" />)}</span>)}</div></div>,
      cost, [r.name, LINES.missingIngredients], begin);
  };

  if (recipe) return <Cooking key={recipe.id} r={recipe} onEnd={() => setRecipe(null)} />;
  return (
    <>
      <PlaceTitle title="부엌" />
      <div class="recipes">
        {RECIPES.map((r, i) => {
          const locked = i >= open;
          const lack = new Map(missing(r));
          const cost = [...lack].reduce((n, [id, k]) => n + ingredientById(id).cost * k, 0);
          const made = s.cooked[r.id] ?? 0;
          return (
            <button key={r.id} class={`recipe ${locked ? 'locked' : ''}`} data-recipe={r.id} aria-label={r.name} onClick={() => choose(r, locked)}>
              <Pic id={locked ? 'lock' : r.pic} size="md" />
              <b>{locked ? '?' : r.name}</b>
              {!locked && <span class="needs">{r.need.map(([id, n]) => <span key={id} class={lack.has(id) ? 'lacking' : ''}><Pic id={id} size="sm" />{n}</span>)}</span>}
              {!locked && (cost ? <span class="cost"><StarIcon size={18} />{cost}</span> : <span class="ready">다 있어요!</span>)}
              {made > 0 && <span class="count">{made}</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Cooking({ r, onEnd }: { r: Recipe; onEnd: () => void }) {
  const [step, setStep] = useState(0);
  const [cnt, setCnt] = useState(0);
  const [stir, setStir] = useState(0);
  const [phase, setPhase] = useState<'put' | 'stir' | 'done' | 'fed'>('put');
  const [who, setWho] = useState<string | null>(null);
  const busy = useRef(false);
  const alive = useRef(true);
  const cooked = useRef(false);
  useEffect(() => () => {
    alive.current = false;
    // 만들다 말고 나가면 재료를 돌려준다 (별로 산 것도 재료로 남는다)
    if (!cooked.current) mutate((s) => { for (const [x, k] of r.need) s.pantry[x] = (s.pantry[x] ?? 0) + k; });
  }, []);
  const [id, n] = r.need[Math.min(step, r.need.length - 1)];
  const ing = ingredientById(id);
  const ask = () => say(...(step === 0 ? [LINES.letsCook] : []), ingredientPrompt(ing.name, ing.unit, n));
  useEffect(() => { if (phase === 'put') { busy.current = false; ask(); } }, [step]);

  const put = () => {
    if (busy.current || phase !== 'put') return;
    const c = cnt + 1;
    setCnt(c);
    sfx.pop();
    if (c < n) { say(native(c)); return; }
    busy.current = true;
    say(native(c), LINES.enough);
    setTimeout(() => whenQuiet(3000).then(() => {
      if (!alive.current) return;
      sfx.ok();
      if (step + 1 < r.need.length) { setCnt(0); setStep(step + 1); }
      else { setPhase('stir'); say(LINES.stirIt); }
    }), 500);
  };
  const doStir = () => {
    if (phase !== 'stir') return;
    const k = stir + 1;
    setStir(k);
    sfx.pop();
    if (k < 5) { say(native(k)); return; }
    const first = !state.value.cooked[r.id];
    const before = recipesOpen(state.value.cooked);
    cooked.current = true;
    mutate((s) => { s.cooked[r.id] = (s.cooked[r.id] ?? 0) + 1; });
    setPhase('done');
    sfx.win();
    confetti();
    if (first && before < RECIPES.length) toast('새 요리가 열렸어!');
    say(LINES.cookDone, r.name, ...(first && before < RECIPES.length ? [LINES.newRecipe] : []), LINES.whoEats);
  };
  const feed = (ch: string) => {
    if (phase !== 'done') return;
    setWho(ch);
    setPhase('fed');
    const h = dishHearts(r) + (charById(ch).fav.some((f) => f === r.pic || r.need.some(([x]) => x === f)) ? 2 : 0);
    mutate((s) => { s.hearts[ch] = (s.hearts[ch] ?? 0) + h; });
    setTimeout(() => { if (alive.current) { sfx.ok(); say(LINES.yummy); } }, 900);
  };

  const inPot = r.need.slice(0, step).flatMap(([x, k]) => Array(k).fill(x) as string[]).concat(phase === 'put' ? Array(cnt).fill(id) : phase === 'stir' ? Array(n).fill(id) : []);
  const mouth = who ? mouthOf(who) : null;
  return (
    <>
      <PlaceTitle title={r.name} back={onEnd} />
      <div class="stage kitchen" data-phase={phase}>
        {phase === 'put' && (
          <div class="qtext">
            <Pic id={id} size="sm" />
            <span><b class="target">{n}</b>{ing.unit} 넣어 봐!</span>
            <SpeakerButton onClick={ask} />
          </div>
        )}
        {phase === 'stir' && <div class="qtext">냄비를 콕콕 저어 보자!</div>}
        {phase === 'done' && <div class="qtext">누구한테 줄까?</div>}

        {(phase === 'put' || phase === 'stir') && (
          <div class="cookrow">
            {phase === 'put' && (
              <button class="ingredient" aria-label={ing.name} onClick={put}>
                <Pic id={id} size="lg" />
                <span class="putdots">{Array.from({ length: n }, (_, k) => <i key={k} class={k < cnt ? 'd' : ''} />)}</span>
              </button>
            )}
            <button class={`pot ${phase === 'stir' ? 'can' : ''}`} aria-label="냄비" onClick={phase === 'stir' ? doStir : put}>
              <svg viewBox="0 0 300 220" aria-hidden="true">
                <path d="M20 92H4M296 92H280" stroke="#a66ef0" stroke-width="16" stroke-linecap="round" />
                <path d="M24 80H276V150Q276 210 216 210H84Q24 210 24 150Z" fill="#ff8fc7" /><path d="M24 100H276V116H24Z" fill="#ffb8dc" />
                <ellipse cx="150" cy="80" rx="126" ry="32" fill="#c9578f" /><ellipse cx="150" cy="84" rx="112" ry="25" fill="#ffe3b0" />
              </svg>
              <span class={`inpot ${stir ? 'spin' : ''}`} key={stir}>{inPot.slice(-14).map((x, k) => <i key={k} style={`--a:${(k * 137) % 360}deg;--r:${20 + ((k * 53) % 60)}%`}><Pic id={x} size="sm" /></i>)}</span>
              {phase === 'stir' && <span class="spoon" key={'s' + stir}>🥄</span>}
            </button>
          </div>
        )}
        {phase === 'stir' && <span class="putdots big">{Array.from({ length: 5 }, (_, k) => <i key={k} class={k < stir ? 'd' : ''} />)}</span>}

        {phase === 'done' && (
          <>
            <div class="dish"><Pic id={r.pic} size="xl" /></div>
            <FriendStrip onPick={feed} />
          </>
        )}
        {phase === 'fed' && who && (
          <>
            <div class={`feedscene world-${charById(who).world}`}>
              <CharacterView ch={who} outfit={state.value.eq[who]} />
              <HeartsPill hearts={state.value.hearts[who] ?? 0} />
              <span class="feed-fly" style={`--mx:${(mouth!.x / 300) * 100}%;--my:${(mouth!.y / 420) * 100}%`}><Pic id={r.pic} size="lg" /></span>
              <span class="heart-burst" style={`left:${(mouth!.x / 300) * 100}%;top:${(mouth!.y / 420) * 100}%`}>
                {Array.from({ length: 6 }, (_, i) => <i key={i} style={`--i:${i}`}><Pic id="heart" size="sm" /></i>)}
              </span>
              <HeartGift ch={who} />
            </div>
            <div class="row">
              <button class="btn soft big-btn" onClick={goVillage}>마을로</button>
              <button class="btn go big-btn" onClick={onEnd}>또 만들기!</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
