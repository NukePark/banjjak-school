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
    const u = () => unlockAudio();
    addEventListener('pointerdown', u, { once: true, capture: true });
    return () => removeEventListener('pointerdown', u, { capture: true });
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
