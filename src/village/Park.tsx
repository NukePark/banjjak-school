// 놀이공원: 별을 다섯 개씩 넣어 놀이 기구를 짓고, 다 지으면 탈 때마다 별(입장료)을 내고 친구들을 태운다
import type { ComponentChildren, VNode } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { hushSqueals, preloadSqueals, say, sfx } from '../core/audio';
import { sino } from '../core/korean';
import { mutate, state } from '../core/store';
import { LINES } from '../content/lines';
import { Pic, StarIcon } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { notEnough } from '../ui/shop';
import { confetti } from '../ui/fx';
import { PAY_STEP, RIDES, rideById, type Ride } from './data';
import { Drawing, PlaceTitle, myFriends } from './parts';

const built = (r: Ride) => (state.value.park[r.id] ?? 0) >= r.cost;
const RidePic = ({ r }: { r: Ride }) => (r.pic.startsWith('d-') ? <span class="ridepic"><Drawing id={r.pic.slice(2)} /></span> : <Pic id={r.pic} size="lg" />);

export function Park() {
  const s = state.value;
  const [ride, setRide] = useState<string | null>(null);
  useEffect(() => { if (!ride) say(LINES.villagePark); }, [!ride]);
  useEffect(() => { void preloadSqueals(); }, []);
  if (ride) return <RideView key={ride} r={rideById(ride)} back={() => setRide(null)} />;
  return (
    <>
      <PlaceTitle title="놀이공원" />
      <div class="rides">
        {RIDES.map((r) => {
          const paid = s.park[r.id] ?? 0, ok = built(r);
          return (
            <button key={r.id} class={`ridecard ${ok ? 'built' : ''}`} data-ride={r.id} aria-label={r.name} onClick={() => { sfx.pop(); setRide(r.id); }}>
              <RidePic r={r} />
              <b>{r.name}</b>
              {ok ? <span class="ready">타러 가기!</span> : <span class="paybar"><i style={`width:${(paid / r.cost) * 100}%`} /><em><StarIcon size={18} />{paid}/{r.cost}</em></span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

function RideView({ r, back }: { r: Ride; back: () => void }) {
  const s = state.value;
  const paid = s.park[r.id] ?? 0, ok = paid >= r.cost;
  const [run, setRun] = useState(false);
  const [shift, setShift] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, fn: () => void) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => {
    say(r.name, ...(ok ? [] : [LINES.buildIt]));
    return () => { timers.current.forEach(clearTimeout); hushSqueals(); };
  }, []);

  const pay = () => {
    const n = Math.min(PAY_STEP, r.cost - paid);
    if (s.stars < n) return notEnough(n);
    mutate((st) => { st.stars -= n; st.park[r.id] = (st.park[r.id] ?? 0) + n; });
    if (paid + n >= r.cost) { sfx.win(); confetti(80); say(r.name, LINES.rideDone); }
    else { sfx.hammer(); say(LINES.building); }
  };
  const start = async () => {
    if (run) return;
    // 탈 때마다 입장료를 낸다. 별이 모자라면 줄지 않는다
    if (state.value.stars < r.fee) return notEnough(r.fee);
    mutate((st) => { st.stars -= r.fee; });
    setRun(true);
    // 다섯부터 거꾸로 세고 발사 (소리는 RocketScene이 낸다)
    if (r.id === 'rocket') return;
    sfx.tune();
    if (r.id === 'fireworks') {
      say(LINES.tapSky);
      later(5200, () => sfx.squeal(2));
      later(6200, () => say(LINES.whee2));
    } else {
      say(LINES.rideGo);
      // 타는 동안 "꺄아~!" 소리가 네 번 난다 (가장 긴 소리가 1.6초라, 말과 겹치지 않게 사이를 둔다)
      const k = Math.floor(Math.random() * 3);
      later(2200, () => sfx.squeal(k));
      later(4000, () => sfx.squeal(k + 1));
      later(5900, () => say([LINES.whee, LINES.whee2, LINES.whee3][k]));
      later(7900, () => sfx.squeal(k + 2));
      later(9400, () => sfx.squeal(k));
    }
    later(11000, () => setRun(false));
  };
  const friends = myFriends();
  // 짓는 동안에는 아무도 타지 않는다 (반만 보이는 그림에 친구가 잘려 보이지 않게)
  const riders = !ok ? [] : Array.from({ length: Math.min(r.seats, friends.length) }, (_, i) => friends[(i + shift) % friends.length]);

  return (
    <>
      <PlaceTitle title={r.name} back={back} />
      <div class={`rideframe ${ok ? '' : 'site'}`}>
        <div class="ridebuild" style={ok ? undefined : `clip-path:inset(${100 - Math.max(6, (paid / r.cost) * 100)}% 0 0 0)`}>
          <RideScene key={riders.join()} id={r.id} riders={riders} run={run} onEnd={() => setRun(false)} />
        </div>
        {!ok && <div class="site-pic"><RidePic r={r} /></div>}
      </div>
      <div class="row ridebtns">
        {ok ? (
          <>
            {friends.length > 1 && <button class="btn soft big-btn" aria-label="친구 바꾸기" disabled={run} onClick={() => { setShift((x) => (x + Math.max(1, r.seats)) % friends.length); sfx.pop(); }}>🔄 친구 바꾸기</button>}
            <button class="btn go big-btn" data-fee={r.fee} disabled={run} onClick={start}>{r.id === 'rocket' ? '🚀 발사!' : r.id === 'fireworks' ? '🎆 시작!' : '🎵 출발!'} <span class="ridefee" aria-label={`별 ${r.fee}개`}><StarIcon size={26} />{r.fee}</span></button>
          </>
        ) : (
          <>
            <div class="progress wide" aria-label={`별 ${paid}개 / ${r.cost}개`}><i style={`width:${(paid / r.cost) * 100}%`} /><em>{paid} / {r.cost}</em></div>
            <button class="btn go big-btn" aria-label="별 넣기" onClick={pay}><StarIcon size={34} /> {Math.min(PAY_STEP, r.cost - paid)}개 넣기</button>
          </>
        )}
      </div>
    </>
  );
}

/* ---------------- 놀이 기구 장면 (800×500) ----------------
   움직이는 것(친구·칸)은 배우(Actor)로 두고, 매 프레임 자리만 바꾼다. */

interface Pose { x: number; y: number; r?: number; s?: number; z?: number; o?: number }
interface Actor { key: string; w: number; h: number; node: VNode; anchor?: 'bottom' | 'top' | 'center'; pose: (c: number, k: number) => Pose }
interface Scene { bg: string; back?: ComponentChildren; front?: ComponentChildren; actors: Actor[]; idle?: number }

const Rider = ({ ch }: { ch: string }) => <CharacterView ch={ch} outfit={state.value.eq[ch]} />;
const TAU = Math.PI * 2;

/** SVG 길을 따라가는 점. u = 0~1 (길 전체), 접선 각도도 돌려준다 */
function pathWalker(d: string) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const L = p.getTotalLength();
  const at = (u: number) => p.getPointAtLength((((u % 1) + 1) % 1) * L);
  return (u: number) => {
    const a = at(u), b = at(u + 4 / L);
    return { x: a.x, y: a.y, r: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  };
}

const Hills = () => (
  <>
    <circle cx="700" cy="80" r="42" fill="#ffe27a" /><g fill="#fff" opacity=".9"><ellipse cx="150" cy="80" rx="60" ry="20" /><circle cx="135" cy="68" r="24" /><circle cx="168" cy="64" r="28" /><ellipse cx="520" cy="60" rx="48" ry="16" /><circle cx="512" cy="50" r="20" /></g>
    <path d="M0 360Q200 270 420 350T800 330V500H0Z" fill="#c4ebb0" /><path d="M0 420Q260 370 520 420T800 405V500H0Z" fill="#a5dd95" />
  </>
);
/** 타는 열기구: 친구들이 잘 보이게 풍선과 바구니 사이를 띄운다 */
const BigBalloon = () => (
  <svg viewBox="0 0 100 135" aria-hidden="true">
    <path d="M50 3Q90 3 90 36Q90 57 63 71H37Q10 57 10 36Q10 3 50 3Z" fill="#ff8fc7" /><path d="M50 3Q28 18 30 43Q32 61 41 71H59Q68 61 70 43Q72 18 50 3Z" fill="#ffe27a" /><path d="M50 3Q43 30 47 71H53Q57 30 50 3Z" fill="#b48cff" />
    <path d="M37 71L29 112M63 71L71 112" stroke="#a0522d" stroke-width="1.6" /><rect x="35" y="69" width="30" height="4" rx="2" fill="#d6569c" />
    <path d="M26 108H74L70 128Q69 131 66 131H34Q31 131 30 128Z" fill="#d99a5b" /><path d="M27 114H73M29 121H71" stroke="#b87840" stroke-width="1.6" /><rect x="24" y="106" width="52" height="5" rx="2.5" fill="#b87840" />
  </svg>
);
/** 고르게 흩어진 별자리 (줄지어 보이지 않게) */
const scatter = (i: number) => ({ x: (0.5 + i * 0.7548776662) % 1, y: (0.5 + i * 0.569840291) % 1 });
const WAGON = ['#ff8fc7', '#b48cff', '#7fc4ff', '#ffc85c'];
const Cart = ({ ch, c }: { ch: string; c: string }) => (
  <span class="cart"><Rider ch={ch} />
    <svg viewBox="0 0 100 60" aria-hidden="true"><path d="M4 6H96L90 46Q89 50 84 50H16Q11 50 10 46Z" fill={c} /><path d="M4 6H96L95 16H5Z" fill="#fff" opacity=".7" /><circle cx="28" cy="50" r="9" fill="#5a4a8a" /><circle cx="72" cy="50" r="9" fill="#5a4a8a" /><circle cx="28" cy="50" r="3.5" fill="#fff" /><circle cx="72" cy="50" r="3.5" fill="#fff" /></svg></span>
);

function buildScene(id: string, riders: string[]): Scene {
  const n = riders.length;
  switch (id) {
    case 'slide': {
      const walk = pathWalker('M636 432L624 150L560 142C470 150 440 330 330 384Q280 408 170 408L150 440L620 446Z');
      return {
        bg: 'linear-gradient(#bfe6ff, #eaf8ff)', idle: 0.35,
        back: <><Hills /><path d="M600 440L590 150M664 440L650 150" stroke="#b48cff" stroke-width="12" stroke-linecap="round" />{[190, 230, 270, 310, 350, 390].map((y) => <path key={y} d={`M${594 + (y - 150) * 0.035} ${y}H${654 + (y - 150) * 0.045}`} stroke="#d9c2ff" stroke-width="9" stroke-linecap="round" />)}
          <path d="M540 156H660" stroke="#ff8fc7" stroke-width="16" stroke-linecap="round" /><path d="M560 150C470 158 440 338 330 392Q280 418 150 418" stroke="#ff8fc7" stroke-width="46" fill="none" stroke-linecap="round" /><path d="M560 146C470 154 440 334 330 388Q280 412 150 412" stroke="#ffd0e8" stroke-width="26" fill="none" stroke-linecap="round" />
          <path d="M520 160L548 60L660 60L664 150" fill="none" stroke="#b48cff" stroke-width="8" /><path d="M530 66L604 14L678 66Z" fill="#ffd84d" /></>,
        actors: riders.map((ch, i) => ({ key: ch, w: 92, h: 129, node: <Rider ch={ch} />, pose: (c) => { const p = walk(c / 7 + i / n); return { x: p.x, y: p.y + 6, z: 5 }; } })),
      };
    }
    case 'swing':
      return {
        bg: 'linear-gradient(#ffe3f1, #f3ecff)',
        back: <><Hills /><path d="M90 440L150 70M210 440L150 70M590 440L650 70M710 440L650 70" stroke="#b48cff" stroke-width="16" stroke-linecap="round" /><path d="M130 72H670" stroke="#ff8fc7" stroke-width="20" stroke-linecap="round" /></>,
        actors: [0, 1].map((i) => ({
          key: 'sw' + i, w: 130, h: 330, anchor: 'top' as const,
          node: <span class="swingset"><svg viewBox="0 0 130 330" aria-hidden="true"><path d="M34 0V300M96 0V300" stroke="#ffc85c" stroke-width="5" /></svg>{riders[i] && <Rider ch={riders[i]} />}<svg viewBox="0 0 130 330" aria-hidden="true"><rect x="22" y="296" width="86" height="14" rx="7" fill="#ff8fc7" /></svg></span>,
          pose: (c, k) => ({ x: 290 + i * 220, y: 78, r: Math.sin(c * 2.3 + i * 1.2) * (5 + 33 * k), z: 5 }),
        })),
      };
    case 'carousel':
      return {
        bg: 'linear-gradient(#ffd9ec, #fff3fa)', idle: 0.35,
        back: <><Hills /><ellipse cx="400" cy="428" rx="330" ry="58" fill="#e9d6ff" /><ellipse cx="400" cy="418" rx="330" ry="56" fill="#fff" /><ellipse cx="400" cy="416" rx="300" ry="46" fill="#ffd6ea" /></>,
        front: <><path d="M400 10L740 130H60Z" fill="#ff8fc7" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M400 10L${60 + i * 170 + 85} 130H${60 + i * 170}Z`} fill="#fff" opacity=".85" />)}{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${60 + i * 68} 128h68q0 34-34 34t-34-34Z`} fill={i % 2 ? '#ffd84d' : '#b48cff'} />)}<circle cx="400" cy="12" r="12" fill="#ffd84d" /></>,
        actors: [
          { key: 'pole', w: 90, h: 320, node: <svg viewBox="0 0 90 320" aria-hidden="true"><rect width="90" height="320" fill="#d9b3ff" /><path d="M0 40L90 0V40L0 80ZM0 140L90 100V140L0 180ZM0 240L90 200V240L0 280Z" fill="#fff" opacity=".7" /></svg>, pose: () => ({ x: 400, y: 436, z: 50 }) },
          ...Array.from({ length: 5 }, (_, i): Actor => ({
            key: 'h' + i, w: 150, h: 300,
            node: <span class="horse"><i class="hpole" />{riders[i] && <Rider ch={riders[i]} />}<Pic id="carouselhorse" size="lg" /></span>,
            pose: (c) => { const a = c * 0.8 + (i * TAU) / 5, d = Math.sin(a); return { x: 400 + Math.cos(a) * 245, y: 420 + d * 34 + Math.sin(c * 3 + i * 2) * 11, s: 0.82 + 0.18 * d, z: 50 + Math.round(d * 40) }; },
          })),
        ],
      };
    case 'train': {
      const y = 424;
      const at = (c: number, off: number) => 980 - ((((c * 150 - off) % 1560) + 1560) % 1560);
      return {
        bg: 'linear-gradient(#cfeaff, #fdf2ff)', idle: 0.3,
        back: <><Hills /><path d="M0 438H800" stroke="#a8754a" stroke-width="10" />{Array.from({ length: 17 }, (_, i) => <rect key={i} x={i * 50 + 4} y="440" width="26" height="14" rx="3" fill="#c79a6b" />)}</>,
        front: <><path d="M-10 500V300Q30 220 100 300V500Z" fill="#8fcf80" /><path d="M700 500V300Q770 220 820 300V500Z" fill="#8fcf80" /><g fill="#ff9fd0"><circle cx="40" cy="340" r="8" /><circle cx="70" cy="400" r="8" /><circle cx="755" cy="350" r="8" /><circle cx="780" cy="420" r="8" /></g></>,
        actors: [
          { key: 'loco', w: 170, h: 150, node: <Pic id="train" size="lg" />, pose: (c) => ({ x: at(c, 0), y: y + 22 + Math.sin(c * 14) * 1.5, z: 6 }) },
          ...riders.map((ch, i): Actor => ({ key: ch, w: 118, h: 170, node: <Cart ch={ch} c={WAGON[i % 4]} />, pose: (c) => ({ x: at(c, 150 + i * 126), y: y + 14 + Math.sin(c * 14 + i) * 1.5, z: 5 }) })),
        ],
      };
    }
    case 'balloon':
      return {
        bg: 'linear-gradient(#a9d8ff, #ffe6f4)', idle: 0.25,
        actors: [
          ...Array.from({ length: 6 }, (_, i): Actor => ({ key: 'c' + i, w: 150 + (i % 3) * 40, h: 110, anchor: 'center', node: <Pic id={i === 2 ? 'rainbow' : i === 5 ? 'bee' : 'cloud'} size="lg" />, pose: (c) => ({ x: 90 + ((i * 263) % 640), y: ((c * 70 + i * 110) % 640) - 70, z: i % 2 ? 1 : 9, o: 0.9 }) })),
          { key: 'bal', w: 340, h: 460, anchor: 'center', node: <span class="hotair"><span class="basketfriends">{riders.map((ch) => <Rider key={ch} ch={ch} />)}</span><BigBalloon /></span>, pose: (c, k) => ({ x: 400 + Math.sin(c * 0.7) * (14 + 60 * k), y: 252 + Math.sin(c * 1.4) * 14, r: Math.sin(c * 0.9) * 4, z: 5 }) },
        ],
      };
    case 'ship':
      return {
        bg: 'linear-gradient(#8f7bea, #ffc2dc 75%, #ffe3b8)',
        back: <><path d="M0 430Q100 405 200 430T400 430T600 430T800 430V500H0Z" fill="#7fc4ff" /><path d="M250 460L400 60L550 460" stroke="#ffd84d" stroke-width="20" fill="none" stroke-linejoin="round" /></>,
        front: <path d="M0 462Q100 438 200 462T400 462T600 462T800 462V500H0Z" fill="#5fb0ff" />,
        actors: [{
          key: 'ship', w: 460, h: 370, anchor: 'top',
          node: <span class="shipset"><span class="shipfriends">{riders.map((ch) => <Rider key={ch} ch={ch} />)}</span>
            <svg viewBox="0 0 460 370" aria-hidden="true"><path d="M230 0L60 262M230 0L400 262" stroke="#ffe9a8" stroke-width="9" /><circle cx="230" cy="4" r="14" fill="#ff6fae" /><path d="M6 226Q30 262 60 262H400Q430 262 454 226Q450 356 340 362H120Q10 356 6 226Z" fill="#ff8fc7" /><path d="M34 286H426" stroke="#fff" stroke-width="10" opacity=".8" />{[110, 170, 230, 290, 350].map((x) => <circle key={x} cx={x} cy="322" r="13" fill="#ffe27a" />)}</svg></span>,
          pose: (c, k) => ({ x: 400, y: 62, r: Math.sin(c * 1.9) * (4 + 40 * k), z: 5 }),
        }],
      };
    case 'ferris': {
      const R = 156, cx = 400, cy = 204;
      const cols = ['#ff8fc7', '#ffc85c', '#7fd6a0', '#7fc4ff', '#b48cff', '#ff9f8f', '#8fe0d0', '#ffd84d'];
      return {
        bg: 'linear-gradient(#ffc9e2, #fff0d9)', idle: 0.4,
        back: <><Hills /><path d="M400 204L290 480M400 204L510 480" stroke="#a66ef0" stroke-width="18" stroke-linecap="round" /></>,
        actors: [
          { key: 'wheel', w: 380, h: 380, anchor: 'center', node: <svg viewBox="-190 -190 380 380" aria-hidden="true"><circle r={R} fill="none" stroke="#b48cff" stroke-width="12" /><circle r="110" fill="none" stroke="#e0ccff" stroke-width="7" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M0 0L${Math.cos((i * TAU) / 8) * R} ${Math.sin((i * TAU) / 8) * R}`} stroke="#d1b3ff" stroke-width="7" />)}{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={Math.cos((i * TAU) / 24) * R} cy={Math.sin((i * TAU) / 24) * R} r="5" fill={i % 2 ? '#fff' : '#ffe27a'} />)}<circle r="24" fill="#ff8fc7" /><circle r="10" fill="#fff" /></svg>, pose: (c) => ({ x: cx, y: cy, r: ((c * 0.5) / TAU) * 360, z: 2 }) },
          ...cols.map((col, i): Actor => ({
            key: 'g' + i, w: 92, h: 116, anchor: 'top',
            node: <span class="gondola"><svg viewBox="0 0 92 116" aria-hidden="true"><path d="M46 0V22" stroke="#7d5ce0" stroke-width="5" /><path d="M8 30Q46 -2 84 30Z" fill={col} /><path d="M14 30V80M78 30V80" stroke={col} stroke-width="5" /></svg>{riders[i] && <Rider ch={riders[i]} />}<svg viewBox="0 0 92 116" aria-hidden="true"><path d="M6 74H86L78 110Q77 114 72 114H20Q15 114 14 110Z" fill={col} /><path d="M6 74H86L84 84H8Z" fill="#fff" opacity=".6" /></svg></span>,
            pose: (c) => { const a = c * 0.5 + (i * TAU) / 8; return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, r: Math.sin(c * 2 + i) * 3, z: 5 }; },
          })),
        ],
      };
    }
    case 'coaster': {
      const D = 'M70 400C70 180 150 60 240 100C330 140 300 392 400 392C530 392 540 130 440 130C340 130 350 392 480 398C620 404 590 170 670 160C760 150 760 420 700 440C660 452 160 452 110 440Q70 430 70 400Z';
      const walk = pathWalker(D);
      return {
        bg: 'linear-gradient(#bfe0ff, #ffeaf6)', idle: 0.3,
        back: <><Hills />{[110, 180, 250, 320, 480, 620, 690, 730].map((x, i) => <path key={i} d={`M${x} 470V${[230, 130, 130, 330, 410, 260, 180, 230][i]}`} stroke="#d9c2ff" stroke-width="7" />)}<path d={D} fill="none" stroke="#a66ef0" stroke-width="16" /><path d={D} fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 12" /></>,
        actors: riders.map((ch, i): Actor => ({ key: ch, w: 76, h: 108, node: <Cart ch={ch} c={WAGON[i % 4]} />, pose: (c) => { const p = walk(c / 9 - i * 0.043); return { ...p, z: 8 - i }; } })),
      };
    }
    default: // fireworks
      return {
        bg: 'linear-gradient(#1e1a4d, #4a3a9c 70%, #8f6bd0)', idle: 1,
        back: <>{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={scatter(i).x * 800} cy={scatter(i).y * 350} r={1.5 + (i % 3)} fill="#fff" opacity=".8" />)}<circle cx="690" cy="80" r="36" fill="#fff3c4" /><path d="M0 420Q200 360 420 410T800 390V500H0Z" fill="#3b2f7a" /></>,
        actors: riders.map((ch, i): Actor => ({ key: ch, w: 100, h: 140, node: <Rider ch={ch} />, pose: (c, k) => ({ x: 400 + (i - (n - 1) / 2) * 118, y: 486 - Math.abs(Math.sin(c * 3 + i)) * 16 * k, z: 5 }) })),
      };
  }
}

function RideScene({ id, riders, run, onEnd }: { id: string; riders: string[]; run: boolean; onEnd: () => void }) {
  if (id === 'rocket') return <RocketScene ch={riders[0]} run={run} onEnd={onEnd} />;
  return <ActorScene id={id} riders={riders} run={run} />;
}

function ActorScene({ id, riders, run }: { id: string; riders: string[]; run: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const running = useRef(run);
  running.current = run;
  const scene = useMemo(() => buildScene(id, riders), []);
  useEffect(() => {
    let raf = 0, last = performance.now(), clock = 1.5, k = 0;
    const idle = scene.idle ?? 1;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      // 출발·멈춤은 부드럽게
      k += ((running.current ? 1 : 0) - k) * Math.min(1, dt * 1.6);
      clock += dt * (idle + (1.5 - idle) * k);
      const el = box.current;
      if (el) {
        const f = el.clientWidth / 800;
        scene.actors.forEach((a, i) => {
          const d = els.current[i];
          if (!d) return;
          const p = a.pose(clock, k);
          const oy = a.anchor === 'top' ? 0 : a.anchor === 'center' ? 50 : 100;
          d.style.transform = `translate(${(p.x * f).toFixed(1)}px,${(p.y * f).toFixed(1)}px) translate(-50%,-${oy}%) rotate(${(p.r ?? 0).toFixed(1)}deg) scale(${(p.s ?? 1).toFixed(3)})`;
          d.style.zIndex = String(p.z ?? 5);
          if (p.o != null) d.style.opacity = String(p.o);
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  // 배우 그림은 한 번만 만든다 (매번 다시 그리면 느리다)
  const nodes = useMemo(() => scene.actors.map((a, i) => (
    <div key={a.key} class="actor" ref={(e) => { els.current[i] = e; }} style={`width:${a.w / 8}%;height:${a.h / 5}%;transform-origin:50% ${a.anchor === 'top' ? 0 : a.anchor === 'center' ? 50 : 100}%`}>{a.node}</div>
  )), []);
  return (
    <div class="ridescene" ref={box} style={`background:${scene.bg}`}>
      <svg class="layer" viewBox="0 0 800 500" aria-hidden="true">{scene.back}</svg>
      {nodes}
      {scene.front && <svg class="layer front" viewBox="0 0 800 500" aria-hidden="true">{scene.front}</svg>}
      {id === 'fireworks' && <Fireworks run={run} />}
    </div>
  );
}

/** 불꽃놀이: 하늘을 누르면 펑! 시작하면 저절로도 터진다 */
function Fireworks({ run }: { run: boolean }) {
  const [list, setList] = useState<{ k: number; x: number; y: number; c: string }[]>([]);
  const seq = useRef(0);
  const shoot = (x: number, y: number) => {
    const k = ++seq.current;
    setList((l) => [...l.slice(-9), { k, x, y, c: ['#ffe27a', '#ff8fc7', '#7fd6ff', '#9bf0b0', '#d1b3ff'][k % 5] }]);
    sfx.boom(k);
    setTimeout(() => setList((l) => l.filter((f) => f.k !== k)), 1700);
  };
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => shoot(12 + Math.random() * 76, 10 + Math.random() * 42), 750);
    return () => clearInterval(t);
  }, [run]);
  return (
    <div class="sky" onPointerDown={(e) => { const b = e.currentTarget.getBoundingClientRect(); shoot(((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100); }}>
      {list.map((f) => (
        <span key={f.k} class="burst" style={`left:${f.x}%;top:${f.y}%;--c:${f.c}`}>{Array.from({ length: 24 }, (_, i) => <i key={i} style={`--a:${i * 15}deg;--d:${[1, 0.68, 0.36][i % 3]}`} />)}</span>
      ))}
    </div>
  );
}

/** 로켓: 다섯부터 거꾸로 세고 발사 → 우주 → 낙하산으로 내려오기 */
function RocketScene({ ch, run, onEnd }: { ch?: string; run: boolean; onEnd: () => void }) {
  const [phase, setPhase] = useState<'wait' | 'up' | 'down'>('wait');
  const [num, setNum] = useState<number | null>(null);
  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      for (let n = 5; n >= 1 && alive; n--) {
        setNum(n);
        await Promise.all([say(sino(n)), wait(900)]);
      }
      if (!alive) return;
      setNum(null);
      setPhase('up');
      sfx.tune();
      say(LINES.liftoff);
      await wait(1900);
      if (!alive) return;
      sfx.squeal(1);
      await wait(2300);
      if (!alive) return;
      say(LINES.whee);
      setPhase('down');
      await wait(1700);
      if (!alive) return;
      sfx.squeal(2);
      await wait(2900);
      if (!alive) return;
      setPhase('wait');
      onEnd();
    })();
    return () => { alive = false; };
  }, [run]);
  return (
    <div class={`ridescene rocketscene ${phase}`}>
      <div class="space">{Array.from({ length: 26 }, (_, i) => <i key={i} style={`left:${scatter(i).x * 100}%;top:${scatter(i).y * 100}%;--s:${3 + (i % 4) * 2}px`} />)}<span class="sp1"><Pic id="planet" size="lg" /></span><span class="sp2"><Pic id="earth" size="lg" /></span><span class="sp3"><Pic id="fullmoon" size="md" /></span></div>
      <svg class="layer" viewBox="0 0 800 500" aria-hidden="true"><g class="ground"><path d="M0 420Q200 380 420 415T800 400V500H0Z" fill="#a5dd95" /><rect x="320" y="426" width="160" height="22" rx="8" fill="#b48cff" /></g></svg>
      <div class="rocketship">
        <svg class="chute" viewBox="0 0 200 120" aria-hidden="true"><path d="M6 80Q10 4 100 4T194 80Q170 64 147 80Q124 64 100 80Q76 64 53 80Q30 64 6 80Z" fill="#ff8fc7" /><path d="M6 80L92 120M194 80L108 120M53 80L96 120M147 80L104 120" stroke="#fff" stroke-width="2.5" /></svg>
        <svg viewBox="0 0 160 260" aria-hidden="true"><path class="flame" d="M56 214Q80 300 104 214Z" fill="#ffb347" /><path class="flame f2" d="M66 214Q80 264 94 214Z" fill="#fff3a8" /><path d="M36 150L8 214L44 204ZM124 150L152 214L116 204Z" fill="#ff6fae" /><path d="M80 4Q130 60 124 150L116 214H44L36 150Q30 60 80 4Z" fill="#fff" stroke="#e0d0ff" stroke-width="4" /><path d="M80 4Q108 34 118 76H42Q52 34 80 4Z" fill="#ff8fc7" /><path d="M42 188H118L116 214H44Z" fill="#b48cff" /><circle cx="80" cy="124" r="37" fill="#ffd84d" /></svg>
        <span class="porthole">{ch && <Rider ch={ch} />}</span>
      </div>
      {num && <div class="countdown" key={num}>{num}</div>}
    </div>
  );
}
