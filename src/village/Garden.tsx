// 정원: 씨앗을 사서 심으면 놀이 한 판마다 한 칸씩 자란다. 다 자라면 따서 열매는 부엌 재료로, 꽃은 방 꾸미기로
import { useEffect, useState } from 'preact/hooks';
import { say, sfx } from '../core/audio';
import { native } from '../core/korean';
import { mutate, state, type Plot } from '../core/store';
import { growMore, LINES } from '../content/lines';
import { Dialog, Pic, StarIcon } from '../ui/bits';
import { ScrollY } from '../ui/scroll';
import { confirmBuy, notEnough } from '../ui/shop';
import { closeModal, openModal } from '../ui/router';
import { confetti, toast } from '../ui/fx';
import { PLOT_STEPS, PLOTS_MAX, PLOTS_START, SEEDS, seedById, type Seed } from './data';
import { PlaceTitle } from './parts';

export const isRipe = (p: Plot | null) => !!p && p.grow >= (seedById(p.seed)?.need ?? 1);
export const anyRipe = () => state.value.plots.some(isRipe);

/** 자라는 모습: 씨앗 → 새싹 → 줄기 → 열매·꽃 */
function PlantArt({ seed, grow }: { seed: Seed; grow: number }) {
  if (grow >= seed.need) {
    if (seed.kind === 'flower') return <span class="plant ripe flower">{[0, 1, 2].map((i) => <Pic key={i} id={seed.id} size="md" />)}</span>;
    return (
      <span class="plant ripe fruit">
        <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M46 96V60H54V96Z" fill="#a8754a" /><circle cx="30" cy="50" r="22" fill="#6fcf7c" /><circle cx="70" cy="50" r="22" fill="#6fcf7c" /><circle cx="50" cy="32" r="26" fill="#7fdc8b" /><circle cx="50" cy="56" r="20" fill="#7fdc8b" /></svg>
        {[0, 1, 2].map((i) => <Pic key={i} id={seed.id} size="sm" />)}
      </span>
    );
  }
  const stage = grow === 0 ? 0 : grow / seed.need < 0.6 ? 1 : 2;
  return (
    <span class={`plant stage-${stage}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {stage === 0 && <><path d="M50 88V74" stroke="#5fb85f" stroke-width="5" stroke-linecap="round" /><path d="M50 76Q38 74 36 64Q48 62 50 76Z M50 76Q62 74 64 64Q52 62 50 76Z" fill="#7fdc8b" /></>}
        {stage === 1 && <><path d="M50 90V44" stroke="#5fb85f" stroke-width="6" stroke-linecap="round" /><path d="M50 74Q28 72 24 54Q46 50 50 74Z M50 66Q72 64 76 46Q54 42 50 66Z M50 48Q40 38 50 26Q60 38 50 48Z" fill="#7fdc8b" /></>}
        {stage === 2 && <><path d="M50 92V26" stroke="#5fb85f" stroke-width="7" stroke-linecap="round" /><path d="M50 78Q22 76 16 56Q44 50 50 78Z M50 70Q78 68 84 48Q56 42 50 70Z M50 52Q30 50 26 34Q48 30 50 52Z M50 46Q70 44 74 28Q52 24 50 46Z" fill="#6fcf7c" /><circle cx="50" cy="20" r="11" fill="#ff9fd0" /><path d="M40 24Q50 34 60 24L56 32H44Z" fill="#5fb85f" /></>}
      </svg>
    </span>
  );
}

export function Garden() {
  const s = state.value;
  // 방금 딴 밭(칸 번호 → 딴 것). 따는 동안에도 다른 밭을 바로 딸 수 있다(부모 제보: 하나 딸 때마다 기다려야 해서 지루하다)
  const [got, setGot] = useState<Record<number, { seed: Seed; n: number; t: number }>>({});
  useEffect(() => { say(anyRipe() ? LINES.ripeNow : LINES.villageGarden); }, []);

  const plant = (i: number, seed: Seed) => {
    if (state.value.stars < seed.cost) return notEnough(seed.cost);
    closeModal();
    mutate((st) => { st.stars -= seed.cost; st.plots[i] = { seed: seed.id, grow: 0 }; });
    sfx.ok();
    say(seed.name, LINES.planted);
  };
  const tapPlot = (i: number) => {
    const p = s.plots[i];
    if (!p) {
      say(LINES.pickSeed);
      sfx.pop();
      openModal(<SeedShop onPick={(seed) => plant(i, seed)} />);
      return;
    }
    const seed = seedById(p.seed);
    if (!seed) return mutate((st) => { st.plots[i] = null; });
    if (!isRipe(p)) {
      sfx.pop();
      const left = seed.need - p.grow;
      toast(`놀이 ${left}번 더!`);
      say(seed.name, growMore(left));
      return;
    }
    mutate((st) => {
      st.plots[i] = null;
      const box = seed.kind === 'fruit' ? st.pantry : st.bag;
      box[seed.id] = (box[seed.id] ?? 0) + seed.gives;
    });
    const t = Date.now();
    setGot((g) => ({ ...g, [i]: { seed, n: seed.gives, t } }));
    sfx.win();
    confetti(14);
    // 딴 것을 같이 세어 본다: 하나, 둘, 셋… (다른 밭을 바로 따면 그 밭 것을 센다)
    say(LINES.harvest, ...Array.from({ length: seed.gives }, (_, k) => native(k + 1)));
    setTimeout(() => setGot((g) => { if (g[i]?.t !== t) return g; const { [i]: _gone, ...rest } = g; return rest; }), 1500);
  };
  const more = () => {
    const cost = PLOT_STEPS[(s.plots.length - PLOTS_START) / 3];
    if (s.stars < cost) return notEnough(cost);
    confirmBuy(<Pic id="seedling" size="xl" />, cost, LINES.morePlots, () => {
      mutate((st) => { st.stars -= cost; st.plots.push(null, null, null); });
      sfx.win();
      confetti();
      say(LINES.plotsAdded);
    });
  };
  const basket = SEEDS.filter((x) => x.kind === 'fruit' && s.pantry[x.id]);

  return (
    <>
      <PlaceTitle title="정원" />
      <div class="gardenscene">
        <div class="garden-sun"><Pic id="sun" size="md" /></div>
        <div class="basketbar" aria-label="딴 열매">
          <Pic id="basket" size="sm" />
          {basket.length ? basket.map((x) => <span key={x.id} class="have"><Pic id={x.id} size="sm" />{s.pantry[x.id]}</span>) : <span class="sub small">열매를 따면 여기에 모여요</span>}
        </div>
        <div class="plots">
          {s.plots.map((p, i) => {
            const seed = p && seedById(p.seed);
            const ripe = isRipe(p);
            return (
              <button key={i} class={`plot ${ripe ? 'ripe' : ''} ${p ? '' : 'empty'}`} data-plot={i} aria-label={seed ? `${seed.name} ${ripe ? '다 자람' : '자라는 중'}` : '빈 밭'} onClick={() => tapPlot(i)}>
                <span class="soil" />
                {seed ? <PlantArt seed={seed} grow={p!.grow} /> : got[i] ? (
                  <span class="picked" key={got[i].t}>{Array.from({ length: got[i].n }, (_, k) => <i key={k} style={`--i:${k}`}><Pic id={got[i].seed.id} size="sm" /></i>)}</span>
                ) : <span class="plus">+</span>}
                {seed && !ripe && (
                  <span class="growdots"><Pic id={seed.id} size="sm" />{Array.from({ length: seed.need }, (_, k) => <i key={k} class={k < p!.grow ? 'd' : ''} />)}</span>
                )}
              </button>
            );
          })}
          {s.plots.length < PLOTS_MAX && (
            <button class="plot more" aria-label="밭 더 만들기" onClick={more}><span class="plus">+3</span><span class="cost"><StarIcon size={24} />{PLOT_STEPS[(s.plots.length - PLOTS_START) / 3]}</span></button>
          )}
        </div>
      </div>
    </>
  );
}

function SeedShop({ onPick }: { onPick: (s: Seed) => void }) {
  return (
    <Dialog>
      <h3>무슨 씨앗을 심을까?</h3>
      <ScrollY class="tiles seedtiles">
        {SEEDS.map((x) => (
          <button key={x.id} class="tile" data-item={`seed-${x.id}`} aria-label={`${x.name} 씨앗`} onClick={() => onPick(x)}>
            <Pic id={x.id} size="md" />
            <span class="tname">{x.name}</span>
            <span class="growdots static">{Array.from({ length: x.need }, (_, k) => <i key={k} />)}</span>
            <span class="cost"><StarIcon size={16} />{x.cost}</span>
          </button>
        ))}
      </ScrollY>
      <button class="btn soft" onClick={closeModal}>닫기</button>
    </Dialog>
  );
}
