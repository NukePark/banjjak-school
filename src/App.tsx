import { useEffect, useState } from 'preact/hooks';
import { childName, starBump, state } from './core/store';
import { unlockAudio } from './core/audio';
import { goHome, modal, route } from './ui/router';
import { Toasts } from './ui/fx';
import { IconGear, IconHome, StarIcon } from './ui/bits';
import { Home } from './screens/Home';
import { Closet } from './screens/Closet';
import { FirstRun } from './screens/FirstRun';
import { openParentGate } from './screens/Settings';
import { Village } from './village/Village';
import { Room } from './village/Room';
import { Garden } from './village/Garden';
import { Kitchen } from './village/Kitchen';
import { Stickers } from './village/Stickers';
import { Park } from './village/Park';
import { NumPlay, NumWorld } from './play/numbers';
import { KorPlay, KorWorld } from './play/hangul';
import { EngPlay, EngWorld } from './play/english';

function StarPill() {
  const [bump, setBump] = useState(false);
  const n = starBump.value;
  useEffect(() => {
    if (!n) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 500);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div class={`starpill ${bump ? 'bump' : ''}`} aria-label={`별 ${state.value.stars}개`}>
      <StarIcon size={30} />
      <span>{state.value.stars}</span>
    </div>
  );
}

function Screen() {
  const r = route.value;
  switch (r.name) {
    case 'home': return <Home />;
    case 'closet': return <Closet />;
    case 'village': return <Village />;
    case 'place':
      switch (r.place) {
        case 'room': return <Room />;
        case 'garden': return <Garden />;
        case 'kitchen': return <Kitchen />;
        case 'stickers': return <Stickers />;
        case 'park': return <Park />;
      }
    case 'world':
      return r.world === 'num' ? <NumWorld /> : r.world === 'kor' ? <KorWorld /> : <EngWorld />;
    case 'play':
      if (r.world === 'num') return <NumPlay key={r.nonce} act={r.act} lvN={r.lv ?? 1} node={r.node} />;
      if (r.world === 'kor') return <KorPlay key={r.nonce} act={r.act} />;
      return <EngPlay key={r.nonce} act={r.act} />;
  }
}

export function App() {
  useEffect(() => {
    // 아이패드는 손을 "뗄 때"부터 소리를 허락하기도 한다 → 허락될 때까지 터치마다 다시
    const evs = ['pointerdown', 'pointerup', 'click'] as const;
    const off = () => evs.forEach((e) => removeEventListener(e, u, { capture: true }));
    const u = () => { unlockAudio().then((ok) => ok && off()); };
    evs.forEach((e) => addEventListener(e, u, { capture: true }));
    return off;
  }, []);

  if (!state.value.setupDone) return <FirstRun />;
  const name = state.value.profile.name;
  return (
    <>
      <header>
        <button class="ib" aria-label="처음 화면" onClick={goHome}><IconHome /></button>
        <h1>{name ? `${childName()}의 반짝 학교` : '반짝 학교'}</h1>
        <StarPill />
        <button class="ib" aria-label="부모 설정" onClick={openParentGate}><IconGear /></button>
      </header>
      <main>
        <Screen />
      </main>
      {modal.value}
      <Toasts />
    </>
  );
}
