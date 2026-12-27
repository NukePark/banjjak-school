import { useEffect, useState } from 'preact/hooks';
import { childName, starBump, state } from './core/store';
import { unlockAudio } from './core/audio';
import { goHome, modal, route, type Route } from './ui/router';
import { Toasts } from './ui/fx';
import { PageMore } from './ui/scroll';
import { IconGear, IconHome, Pic, StarIcon } from './ui/bits';
import { trackUsage } from './core/usage';
import { askWho, kidId, kidList, openParent, whoOpen } from './core/kids';
import { Home } from './screens/Home';
import { Closet } from './screens/Closet';
import { FirstRun } from './screens/FirstRun';
import { openParentDialog, openParentGate } from './screens/Settings';
import { Who } from './screens/Who';
import { Village } from './village/Village';
import { Room } from './village/Room';
import { Garden } from './village/Garden';
import { Kitchen } from './village/Kitchen';
import { Stickers } from './village/Stickers';
import { Park } from './village/Park';
import { Farm } from './village/Farm';
import { Music } from './village/Music';
import { Art } from './village/Art';
import { WorldPlay, WorldScreen } from './play/world';
import { worldDef } from './games/worlds';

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
        case 'farm': return <Farm />;
        case 'music': return <Music />;
        case 'art': return <Art />;
      }
    case 'world': return <WorldScreen key={r.world} world={r.world} />;
    case 'play': return <WorldPlay key={r.nonce} world={r.world} act={r.act} lvN={r.lv ?? worldDef(r.world).level()} node={r.node} />;
  }
}

/** 아이가 둘 이상이면 지금 아이의 얼굴: 누르면 "누가 놀까?" (놀이 중에는 잘못 눌러 끊기지 않게 별로 둔다) */
function KidButton() {
  const me = kidList().find((k) => k.id === kidId.value);
  if (!me || kidList().length < 2 || route.value.name === 'play') return <span class="logo-star" aria-hidden="true"><StarIcon size={34} /></span>;
  return <button class="ib kidbtn" aria-label="다른 아이로 바꾸기" onClick={() => void askWho()}><Pic id={me.face} size="sm" /></button>;
}

/** 화면이 바뀔 때마다 새로 떠오르게 하는 이름 */
const screenKey = (r: Route) => (r.name === 'play' ? 'play' + r.nonce : r.name === 'world' ? 'world-' + r.world : r.name === 'place' ? 'place-' + r.place : r.name);

export function App() {
  useEffect(() => trackUsage(), []);
  useEffect(() => {
    // 아이패드는 손을 "뗄 때"부터 소리를 허락하기도 한다 → 허락될 때까지 터치마다 다시
    const evs = ['pointerdown', 'pointerup', 'click'] as const;
    const off = () => evs.forEach((e) => removeEventListener(e, u, { capture: true }));
    const u = () => { unlockAudio().then((ok) => ok && off()); };
    evs.forEach((e) => addEventListener(e, u, { capture: true }));
    return off;
  }, []);

  // 부모 화면에서 다른 아이를 골라 다시 열었으면 부모 화면으로 이어서
  useEffect(() => { if (openParent.value) { openParent.value = false; openParentDialog(true); } }, []);

  if (whoOpen.value) return <Who />;
  if (!state.value.setupDone) return <FirstRun />;
  const name = state.value.profile.name;
  return (
    <>
      <header>
        <button class="ib" aria-label="처음 화면" onClick={goHome}><IconHome /></button>
        <KidButton />
        <h1>{name ? `${childName()}의 반짝 학교` : '반짝 학교'}</h1>
        <StarPill />
        <button class="ib quiet" aria-label="부모 설정" onClick={openParentGate}><IconGear /></button>
      </header>
      <main>
        <div class="screen" key={screenKey(route.value)}><Screen /></div>
      </main>
      {modal.value}
      <PageMore hidden={!!modal.value} passive={route.value.name === 'play'} />
      <Toasts />
    </>
  );
}
