// 놀이공원 새 기구 10가지의 장면 (800×500). 도구와 규칙은 ride-kit.tsx, 이름·값은 data.ts의 RIDES.
// 그림은 모두 이 앱을 위해 새로 그린 것 (동물·과일 같은 작은 그림만 낱말 그림을 쓴다).
import { sfx } from '../core/audio';
import { Pic } from '../ui/bits';
import { Art, Face, Hills, Pal, Part, Rider, TAU, WAGON, pathWalker, scatter, track, type Actor, type Scene } from './ride-kit';

const deg = (rad: number) => (rad * 180) / Math.PI;
const mod = (a: number, b: number) => ((a % b) + b) % b;
/** 꽃줄 (놀이공원 위쪽 장식) */
const Bunting = ({ y = 18 }: { y?: number }) => (
  <>
    <path d={`M-10 ${y}Q200 ${y + 46} 400 ${y + 8}T810 ${y}`} stroke="#fff" stroke-width="4" fill="none" />
    {Array.from({ length: 15 }, (_, i) => {
      const x = 14 + i * 54, dip = x < 400 ? Math.sin((x / 400) * Math.PI) * 24 + (x / 400) * 8 : 8 - Math.sin(((x - 400) / 400) * Math.PI) * 18;
      return <path key={i} d={`M${x - 16} ${y + dip}h32l-16 30Z`} fill={WAGON[i % 4]} />;
    })}
  </>
);

/* ---------- 트램펄린: 콩콩 뛰다가 한 바퀴 돌기 ---------- */
function trampoline(riders: string[]): Scene {
  const n = riders.length, W = 134, H = 188, FLOOR = 402;
  // 세 번에 한 번, 다 올라갔을 때 공중제비
  const jump = riders.map(() => ({ at: -1, flip: false }));
  const hop = (c: number, k: number, i: number) => {
    const ph = (c * 2.3 + i * 1.05) / Math.PI, idx = Math.floor(ph), u = ph - idx;
    if (jump[i].at !== idx) jump[i] = { at: idx, flip: k > 0.85 && (idx + i) % 3 === 0 };
    return { u, h: (16 + (166 + (i % 2) * 22) * k) * 4 * u * (1 - u) };
  };
  const xOf = (i: number) => 400 + (i - (n - 1) / 2) * 178;
  return {
    bg: 'linear-gradient(#c4e6ff, #fff0fa)', idle: 0.9,
    back: <><Hills /><Bunting />
      {[[112, 408], [250, 446], [550, 446], [688, 408]].map(([x, y]) => <path key={x} d={`M${x} ${y}V${y + 48}`} stroke="#8f6be0" stroke-width="13" stroke-linecap="round" />)}
      <ellipse cx="400" cy="412" rx="330" ry="62" fill="#d6569c" /><ellipse cx="400" cy="402" rx="330" ry="62" fill="#ff8fc7" />
      {Array.from({ length: 28 }, (_, i) => { const a = (i * TAU) / 28; return <circle key={i} cx={400 + Math.cos(a) * 312} cy={402 + Math.sin(a) * 54} r="5" fill={i % 2 ? '#fff' : '#ffe27a'} />; })}
      <ellipse cx="400" cy="402" rx="292" ry="47" fill="#8f7bea" /><ellipse cx="400" cy="404" rx="280" ry="42" fill="#a795f2" /><path d="M130 404H670M400 362V446M210 376Q400 440 590 376M210 432Q400 370 590 432" stroke="#c6b9fb" stroke-width="3" fill="none" /></>,
    actors: riders.flatMap((ch, i): Actor[] => [
      { key: 'sh' + ch, w: 100, h: 20, anchor: 'center', node: <Art w={100} h={20}><ellipse cx="50" cy="10" rx="50" ry="10" fill="#5a45a8" /></Art>, pose: (c, k) => { const { h } = hop(c, k, i); return { x: xOf(i), y: FLOOR, s: 1 - h / 330, o: 0.42 - h / 900, z: 4 }; } },
      { key: ch, w: W, h: H, anchor: 'center', node: <Rider ch={ch} />, pose: (c, k) => {
        const { u, h } = hop(c, k, i), q = Math.max(0, 1 - h / 34) * (0.35 + 0.65 * k), sy = 1 - 0.17 * q;
        const e = u * u * (3 - 2 * u);
        return { x: xOf(i), y: FLOOR + 4 - h - (H / 2) * sy, r: Math.sin(c * 1.7 + i) * 5 * k + (jump[i].flip ? 360 * e : 0), sx: 1 + 0.12 * q, sy, z: 6 };
      } },
    ]),
  };
}

/* ---------- 회전 찻잔: 과일 찻잔이 저마다 빙글빙글 ---------- */
const CUPS: [string, string, string][] = [['#ff8fc7', '#d6569c', 'strawberry'], ['#ffc06a', '#e08a2e', 'orange'], ['#a9e29a', '#5fae5a', 'melon'], ['#c7a6ff', '#8f6be0', 'grapes'], ['#ffe27a', '#d9ab1e', 'lemon']];
function teacup(riders: string[]): Scene {
  const n = riders.length;
  const at = (c: number, i: number) => { const a = c * 0.6 + (i * TAU) / 5, d = Math.sin(a); return { x: 400 + Math.cos(a) * 252, y: 426 + d * 50, s: 0.86 + 0.18 * d, z: 100 + Math.round(d * 28) * 3 }; };
  const spin = (c: number, i: number) => c * 2.1 * (i % 2 ? -1 : 1) + i * 1.3;
  return {
    bg: 'linear-gradient(#ffd9ec, #f6ecff)', idle: 0.3,
    back: <><Hills /><Bunting /><ellipse cx="400" cy="436" rx="366" ry="64" fill="#c9a8ff" /><ellipse cx="400" cy="424" rx="366" ry="64" fill="#fff" /><ellipse cx="400" cy="422" rx="336" ry="54" fill="#ffd6ea" /><ellipse cx="400" cy="422" rx="150" ry="24" fill="#fff" opacity=".8" /></>,
    actors: [
      { key: 'pot', w: 180, h: 180, node: <Pic id="teapot" size="lg" />, pose: (c) => ({ x: 400, y: 432 + Math.sin(c * 2) * 3, z: 100 }) },
      ...CUPS.flatMap(([c1, c2, fruit], i): Actor[] => [
        { key: 'cup' + i, w: 176, h: 231, node: <>
          <Art w={160} h={210}><ellipse cx="80" cy="192" rx="76" ry="16" fill="#fff" /><ellipse cx="80" cy="189" rx="60" ry="10" fill={c2} opacity=".35" /></Art>
          {riders[i] ? <Part x={5} y={-24} w={90} h={96}><Rider ch={riders[i]} /></Part> : n > 0 && <Part x={17} y={6} w={66} h={50}><Pal i={i} /></Part>}
          <Art w={160} h={210}><path d="M16 100H144Q140 176 102 190H58Q20 176 16 100Z" fill={c1} /><path d="M118 100H144Q140 176 102 190H86Q118 170 118 100Z" fill={c2} opacity=".28" /><rect x="11" y="94" width="138" height="14" rx="7" fill="#fff" /></Art></>,
          pose: (c, k) => { const p = at(c, i); return { ...p, r: Math.sin(spin(c, i)) * (1 + 4 * k) }; } },
        // 손잡이와 과일 그림이 잔을 따라 돌아서 잔이 빙글빙글 도는 것처럼 보인다
        { key: 'ear' + i, w: 50, h: 68, anchor: 'center', node: <Art w={46} h={62}><path d="M4 12Q42 6 40 32Q38 56 4 50" stroke={c2} stroke-width="11" fill="none" stroke-linecap="round" /></Art>, pose: (c) => { const p = at(c, i), a = spin(c, i), cs = Math.cos(a); return { x: p.x + cs * 86 * p.s, y: p.y - 77 * p.s, s: p.s, sx: (cs < 0 ? -1 : 1) * Math.max(0.14, Math.abs(cs)), z: p.z + (Math.sin(a) > 0 ? 1 : -1) }; } },
        { key: 'fr' + i, w: 54, h: 54, anchor: 'center', node: <Pic id={fruit} size="lg" />, pose: (c) => { const p = at(c, i), a = spin(c, i) + Math.PI, sn = Math.sin(a); return { x: p.x + Math.cos(a) * 57 * p.s, y: p.y - 70 * p.s, s: p.s, sx: Math.max(0.05, sn), z: p.z + 1, o: sn > 0.05 ? 1 : 0 }; } },
      ]),
    ],
  };
}

/* ---------- 범퍼카: 통통 부딪히기 ---------- */
function bumper(riders: string[]): Scene {
  const n = riders.length;
  const X0 = 96, X1 = 704, Y0 = 318, Y1 = 474;
  const cars = [[190, 350, 0.9, 0.5], [600, 360, -0.8, 0.6], [270, 450, 0.7, -0.7], [560, 462, -0.9, -0.4]].map(([x, y, a, b]) => ({ x, y, vx: a * 200, vy: b * 110, face: a > 0 ? 1 : -1, hit: 0 }));
  let quiet = 0;
  return {
    bg: 'linear-gradient(#ffd0e8, #ffeef8)', idle: 1,
    back: <><rect y="0" width="800" height="236" fill="#cbb2ff" />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 100 - 25} width="50" height="236" fill="#d9c6ff" />)}<Bunting />
      {Array.from({ length: 7 }, (_, i) => <g key={i}><circle cx={70 + i * 110} cy="132" r="25" fill="#fff" opacity=".35" /><circle cx={70 + i * 110} cy="132" r="14" fill={['#ffe27a', '#ff8fc7', '#8fe0d0'][i % 3]} /></g>)}
      <path d="M0 236H800V500H0Z" fill="#8f7bea" /><path d="M60 236H740L800 420V500H0V420Z" fill="#a795f2" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${120 + i * 93} 236L${-60 + i * 153} 500`} stroke="#b9abf7" stroke-width="4" />)}<path d="M40 300H760M10 385H790" stroke="#b9abf7" stroke-width="4" />
      <rect y="214" width="800" height="30" rx="8" fill="#ff8fc7" /><path d="M0 229H800" stroke="#fff" stroke-width="6" stroke-dasharray="26 22" /></>,
    front: <><rect y="484" width="800" height="24" fill="#ff8fc7" /><path d="M0 492H800" stroke="#fff" stroke-width="5" stroke-dasharray="26 22" /></>,
    step: (dt, k) => {
      const go = dt * (0.05 + 1.05 * k);
      quiet -= dt;
      const bump = (a: (typeof cars)[number]) => { a.hit = 1; if (quiet < 0 && k > 0.3) { sfx.pop(); quiet = 0.45; } };
      for (const a of cars) {
        a.x += a.vx * go; a.y += a.vy * go; a.hit = Math.max(0, a.hit - dt * 2.4);
        if (a.x < X0 || a.x > X1) { a.vx = Math.abs(a.vx) * (a.x < X0 ? 1 : -1); a.x = Math.min(X1, Math.max(X0, a.x)); bump(a); }
        if (a.y < Y0 || a.y > Y1) { a.vy = Math.abs(a.vy) * (a.y < Y0 ? 1 : -1); a.y = Math.min(Y1, Math.max(Y0, a.y)); }
        // 달리는 쪽을 본다 (휙 뒤집히지 않고 부드럽게)
        a.face += (Math.sign(a.vx) - a.face) * Math.min(1, dt * 7);
      }
      // 서로 부딪히면 튕겨 나간다 (가로로 넓은 타원끼리)
      for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
        const a = cars[i], b = cars[j], dx = (b.x - a.x) / 150, dy = (b.y - a.y) / 52, d = Math.hypot(dx, dy) || 0.01;
        if (d >= 1) continue;
        const nx = dx / d, ny = dy / d, push = (1 - d) / 2;
        a.x -= nx * push * 150; b.x += nx * push * 150; a.y -= ny * push * 52; b.y += ny * push * 52;
        const rel = ((b.vx - a.vx) / 150) * nx + ((b.vy - a.vy) / 52) * ny;
        if (rel >= 0) continue;
        a.vx += rel * nx * 150; b.vx -= rel * nx * 150; a.vy += rel * ny * 52; b.vy -= rel * ny * 52;
        for (const v of [a, b]) { const sp = Math.hypot(v.vx, v.vy * 1.8) || 1; v.vx *= 235 / sp; v.vy *= 235 / sp; if (Math.abs(v.vx) < 60) v.vx = 60 * (Math.sign(v.vx) || 1); }
        bump(a); bump(b);
      }
    },
    actors: cars.map((car, i): Actor => ({
      key: 'car' + i, w: 168, h: 200, node: <>
        <Art w={168} h={200}><path d="M26 130V24" stroke="#8f6be0" stroke-width="5" /><path d="M26 24L60 35L26 47Z" fill="#ffd84d" /><ellipse cx="84" cy="192" rx="80" ry="9" fill="#5a45a8" opacity=".3" /></Art>
        {riders[i] ? <Part x={19} y={4} w={62} h={73}><Rider ch={riders[i]} /></Part> : n > 0 && <Part x={23} y={18} w={54} h={45}><Pal i={i} /></Part>}
        <Art w={168} h={200}><path d="M14 166Q10 112 34 108Q48 106 54 122H112Q120 108 138 114Q160 124 156 166Z" fill={WAGON[i]} /><path d="M22 140Q20 118 34 116Q44 115 48 130" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7" /><rect x="2" y="156" width="164" height="30" rx="15" fill="#5a4a8a" /><rect x="12" y="161" width="144" height="8" rx="4" fill="#8878c0" /><circle cx="146" cy="138" r="11" fill="#fff6c9" stroke="#fff" stroke-width="4" /><path d="M84 152l-13-12a8 8 0 0113-9a8 8 0 0113 9Z" fill="#fff" /></Art></>,
      pose: (c, k) => { const a = cars[i], s = 0.8 + ((a.y - Y0) / (Y1 - Y0)) * 0.24; return { x: a.x, y: a.y - Math.abs(Math.sin(c * 9 + i)) * 2 * k - a.hit * Math.abs(Math.sin(a.hit * 9)) * 14, r: Math.sin(a.hit * 14) * a.hit * 9, s, sx: (a.face < 0 ? -1 : 1) * Math.max(0.7, Math.abs(a.face)), z: Math.round(a.y) - 300 }; },
    })),
  };
}

/* ---------- 눈썰매: 울퉁불퉁 눈 언덕을 슝 ---------- */
function sled(riders: string[]): Scene {
  const P = 1000, SLOPE = 0.12;
  const bump = (x: number) => 34 * Math.sin((x / P) * TAU) + 19 * Math.sin((x / P) * 2 * TAU + 1.3);
  let run = 0; // 달린 거리
  /** 화면 x에서 눈 언덕의 높이 */
  const snow = (x: number) => 322 + bump(x + run) + SLOPE * x;
  const line = Array.from({ length: 94 }, (_, i) => `${i * 20} ${(322 + bump(i * 20) + SLOPE * i * 20).toFixed(1)}`).join('L');
  const side: [string, number, number][] = [['evergreen', 60, 190], ['snowman', 330, 104], ['evergreen', 520, 150], ['penguin', 700, 80], ['evergreen', 860, 210], ['xmastree', 1080, 190], ['penguin', 1290, 70]];
  return {
    bg: 'linear-gradient(#b7d9ff, #f2eaff)', idle: 1,
    back: <><circle cx="660" cy="86" r="40" fill="#fff3c4" /><path d="M-20 400L150 150L300 330L430 190L640 420Z" fill="#cdbdf5" /><path d="M150 150L106 215L136 205L156 226L178 202L203 216ZM430 190L392 230L418 224L436 240L456 222L472 230Z" fill="#fff" /><path d="M520 420L700 230L860 420Z" fill="#dccffa" /><path d="M700 230L664 268L692 262L712 278L738 270Z" fill="#fff" /></>,
    step: (dt, k) => { run += dt * (18 + 420 * k); },
    actors: [
      ...side.map(([pic, wx, size], i): Actor => ({ key: 'side' + i, w: size, h: size, node: <Pic id={pic} size="lg" />, pose: () => { const x = mod(wx - run, 1500) - 220; return { x, y: snow(x) + 12, z: 3 }; } })),
      { key: 'snow', w: 1880, h: 640, anchor: 'top', node: <Art w={1880} h={640}><path d={`M${line}V640H0Z`} fill="#fff" /><path d={`M${line}`} stroke="#cfe3ff" stroke-width="7" fill="none" /><path d={`M${line}`} transform="translate(0 46)" stroke="#e6f0ff" stroke-width="9" fill="none" /><path d={`M${line}`} transform="translate(0 100)" stroke="#eef4ff" stroke-width="12" fill="none" /></Art>, pose: () => { const o = mod(run, P); return { x: 940 - o, y: -SLOPE * o, z: 4 }; } },
      ...riders.map((ch, i): Actor => ({
        key: ch, w: 156, h: 196, node: <>
          <Part x={7} y={-6} w={80} h={89}><Rider ch={ch} /></Part>
          <Art w={156} h={196}><path d="M34 158V182M108 158V182" stroke="#8f6be0" stroke-width="7" /><path d="M10 186H122Q148 186 148 156" stroke="#8f6be0" stroke-width="8" fill="none" stroke-linecap="round" /><rect x="8" y="142" width="128" height="20" rx="10" fill={WAGON[i % 4]} /><path d="M18 149H124" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7" /></Art></>,
        pose: (_c, k) => {
          const x = 400 + ((riders.length - 1) / 2 - i) * 196, a = (snow(x + 8) - snow(x - 8)) / 16;
          const hop = Math.max(0, Math.sin(((x + run) / P) * TAU * 2 + 0.4)) ** 2 * 34 * k;
          return { x, y: snow(x) + 5 - hop, r: deg(Math.atan(a)) - hop * 0.25, z: 8 };
        },
      })),
      ...[0, 1, 2, 3].map((i): Actor => ({ key: 'puff' + i, w: 46, h: 46, anchor: 'center', node: <Art w={46} h={46}><circle cx="23" cy="23" r="22" fill="#fff" stroke="#dcebff" stroke-width="2" /></Art>, pose: (c, k) => { const u = mod(c * 1.6 + i / 4, 1), x = 400 - ((riders.length - 1) / 2) * 196 - 70 - u * 130; return { x, y: snow(x) - 4 - Math.sin(u * Math.PI) * 38, s: 0.4 + u * 0.8, o: (1 - u) * k, z: 9 }; } })),
      { key: 'flakes', w: 800, h: 1000, anchor: 'top', node: <Art w={800} h={1000}>{Array.from({ length: 36 }, (_, i) => { const p = scatter(i); return [0, 500].map((dy) => <circle key={i + '-' + dy} cx={p.x * 800} cy={p.y * 500 + dy} r={2.5 + (i % 3) * 1.6} fill="#fff" />); })}</Art>, pose: (c) => ({ x: 400, y: mod(c * 46, 500) - 500, z: 20, o: 0.9 }) },
    ],
  };
}

/* ---------- 잠수함: 바닷속 구경 ---------- */
const SWIM: [string, number, number, number, number][] = [['tropicalfish', 74, 96, 62, 0], ['turtle', 104, 402, 40, 420], ['jellyfish', 78, 150, 30, 700], ['fish', 66, 344, 74, 900], ['blowfish', 72, 70, 48, 520], ['tropicalfish', 58, 440, 84, 180], ['dolphin', 128, 90, 96, 1250]];
function submarine(riders: string[]): Scene {
  const n = riders.length;
  let run = 0;
  const sub = (c: number, k: number) => ({ x: 400 + Math.sin(c * 0.5) * 34 * k, y: 236 + Math.sin(c * 1.1) * (8 + 26 * k), r: Math.cos(c * 1.1) * (1.5 + 4 * k) });
  const floor: [string, number, number][] = [['coral', 80, 96], ['shell', 300, 58], ['coral', 560, 120], ['crab', 760, 70], ['chest', 980, 84], ['coral', 1130, 90], ['octopus', 1330, 96]];
  return {
    bg: 'linear-gradient(#8fdcff, #4f9fe8 70%, #3f7fd0)', idle: 1,
    back: <><path d="M90 0L10 500H150L190 0ZM330 0L300 500H420L420 0ZM600 0L650 500H800L700 0Z" fill="#fff" opacity=".13" /></>,
    step: (dt, k) => { run += dt * (26 + 170 * k); },
    actors: [
      { key: 'castle', w: 210, h: 210, node: <Pic id="castle" size="lg" />, pose: () => ({ x: 900 - mod(run * 0.35, 1100), y: 470, z: 1, o: 0.4 }) },
      { key: 'whale', w: 250, h: 250, anchor: 'center', node: <Pic id="whale" size="lg" />, pose: (c) => ({ x: 1100 - mod(run * 0.8 + 260, 1600), y: 130 + Math.sin(c * 0.8) * 14, z: 2, o: 0.75 }) },
      ...SWIM.map(([pic, size, y, v, off], i): Actor => ({ key: 'sw' + i, w: size, h: size, anchor: 'center', node: <Pic id={pic} size="lg" />, pose: (c) => ({ x: 900 - mod(run * (0.7 + v / 100) + off, 1400), y: y + Math.sin(c * 2 + i) * 12, r: Math.sin(c * 3 + i) * 6, z: i % 3 === 0 ? 9 : 3 }) })),
      { key: 'sand', w: 1760, h: 90, anchor: 'top', node: <Art w={1760} h={90}><path d={`M0 90V34${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `Q${i * 160 + 40} ${i % 2 ? 44 : 4} ${i * 160 + 80} 26T${i * 160 + 160} 34`).join('')}V90Z`} fill="#ffe3b0" /></Art>, pose: () => ({ x: 880 - mod(run, 320), y: 424, z: 5 }) },
      ...floor.map(([pic, wx, size], i): Actor => ({ key: 'fl' + i, w: size, h: size, node: <Pic id={pic} size="lg" />, pose: () => ({ x: mod(wx - run, 1500) - 200, y: 478, z: 6 }) })),
      { key: 'prop', w: 34, h: 124, anchor: 'center', node: <Art w={34} h={124}><ellipse cx="17" cy="32" rx="13" ry="31" fill="#ffd84d" /><ellipse cx="17" cy="92" rx="13" ry="31" fill="#ffc23d" /><circle cx="17" cy="62" r="11" fill="#d6569c" /></Art>, pose: (c, k) => { const p = sub(c, k), a = (p.r * Math.PI) / 180; return { x: p.x - 236 * Math.cos(a), y: p.y + 34 - 236 * Math.sin(a), r: p.r, sy: Math.cos(c * 7) || 0.05, z: 7 }; } },
      { key: 'sub', w: 470, h: 300, anchor: 'center', node: <>
        <Art w={470} h={300}><path d="M214 76V22H262" stroke="#8f6be0" stroke-width="16" fill="none" stroke-linejoin="round" stroke-linecap="round" /><circle cx="268" cy="22" r="13" fill="#cfeaff" stroke="#8f6be0" stroke-width="6" /><path d="M158 100Q160 56 200 56H284Q322 56 326 100Z" fill="#b48cff" /><path d="M10 120L62 150V220L10 250Q-4 184 10 120Z" fill="#b48cff" />
          <path d="M40 184Q44 88 200 84H320Q456 90 462 184Q456 278 320 284H200Q44 280 40 184Z" fill="#ff8fc7" /><path d="M48 214Q74 282 200 284H320Q434 280 456 214Q400 250 250 250T48 214Z" fill="#e06aa8" opacity=".6" /><path d="M96 124Q140 100 210 100H300" stroke="#fff" stroke-width="11" stroke-linecap="round" fill="none" opacity=".75" />
          {[136, 250, 364].map((x) => <circle key={x} cx={x} cy="182" r="55" fill="#ffd84d" />)}</Art>
        {[136, 250, 364].map((x, i) => <Part key={x} x={((x - 45) / 470) * 100} y={((182 - 45) / 300) * 100} w={(90 / 470) * 100} h={30} cls="subport">{riders[i] ? <Face ch={riders[i]} /> : n > 0 && <Pal i={i + 1} />}</Part>)}
        <Art w={470} h={300}>{[136, 250, 364].map((x) => <path key={x} d={`M${x - 30} 160Q${x - 22} 144 ${x - 6} 142`} stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85" />)}</Art></>, pose: (c, k) => ({ ...sub(c, k), z: 8 }) },
      ...Array.from({ length: 10 }, (_, i): Actor => ({ key: 'bub' + i, w: 16 + (i % 4) * 8, h: 16 + (i % 4) * 8, anchor: 'center', node: <Art w={40} h={40}><circle cx="20" cy="20" r="18" fill="#fff" opacity=".35" stroke="#fff" stroke-width="3" /><circle cx="13" cy="13" r="5" fill="#fff" /></Art>, pose: (c) => { const u = mod(c * (0.16 + (i % 3) * 0.05) + i * 0.137, 1); return { x: 60 + ((i * 173) % 700) + Math.sin(c * 2 + i) * 12, y: 480 - u * 520, z: i % 2 ? 10 : 4, o: 1 - u * 0.5 }; } })),
    ],
  };
}

/* ---------- 회전 그네: 돌수록 활짝 펴지는 그네 ---------- */
function chairswing(riders: string[]): Scene {
  const N = 6, L = 250;
  const rise = (k: number) => 26 * k;
  return {
    bg: 'linear-gradient(#bfe3ff, #ffe9f5)', idle: 0.45,
    back: <><Hills /><ellipse cx="400" cy="462" rx="150" ry="26" fill="#d6569c" /><ellipse cx="400" cy="452" rx="150" ry="26" fill="#ff8fc7" /><ellipse cx="400" cy="450" rx="118" ry="18" fill="#ffd0e8" /></>,
    actors: [
      { key: 'pole', w: 76, h: 400, node: <Art w={76} h={400}><rect x="10" width="56" height="400" rx="10" fill="#b48cff" /><path d="M10 60L66 24V60L10 96ZM10 160L66 124V160L10 196ZM10 260L66 224V260L10 296ZM10 360L66 324V360L10 396Z" fill="#fff" opacity=".75" /></Art>, pose: () => ({ x: 400, y: 456, z: 100 }) },
      ...Array.from({ length: N }, (_, i): Actor => ({
        key: 'ch' + i, w: 104, h: L, anchor: 'top', node: <>
          <Art w={104} h={L}><path d="M52 0L18 206M52 0L86 206" stroke="#ffd84d" stroke-width="4" /></Art>
          {riders[i] && <Part x={5} y={42} w={90} h={54}><Rider ch={riders[i]} /></Part>}
          <Art w={104} h={L}><rect x="8" y="204" width="88" height="13" rx="6.5" fill={WAGON[i % 4]} /><path d="M14 172H90" stroke={WAGON[i % 4]} stroke-width="7" stroke-linecap="round" /></Art></>,
        pose: (c, k) => {
          const a = c * 1.1 + (i * TAU) / N, sn = Math.sin(a), cs = Math.cos(a), out = 0.08 + 0.74 * k;
          return { x: 400 + cs * 158, y: 142 - rise(k) + sn * 20, r: -deg(Math.atan2(cs * Math.sin(out), Math.cos(out) + 0.3 * sn * Math.sin(out))), s: 0.88 + 0.14 * sn, z: 100 + Math.round(sn * 40) };
        },
      })),
      // 지붕의 전구도 같이 돈다
      { key: 'top', w: 420, h: 150, anchor: 'top', node: <Art w={420} h={150}><path d="M210 6L400 98H20Z" fill="#ff8fc7" /><path d="M210 6L305 98H242ZM210 6L178 98H115ZM210 6L60 98H20Z" fill="#fff" opacity=".85" /><circle cx="210" cy="10" r="10" fill="#ffd84d" /><rect x="10" y="94" width="400" height="30" rx="15" fill="#a66ef0" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${20 + i * 38} 122h38q0 22-19 22t-19-22Z`} fill={i % 2 ? '#ffd84d' : '#ffb3d9'} />)}</Art>, pose: (_c, k) => ({ x: 400, y: 32 - rise(k), z: 160 }) },
      ...Array.from({ length: 10 }, (_, i): Actor => ({ key: 'lamp' + i, w: 18, h: 18, anchor: 'center', node: <Art w={18} h={18}><circle cx="9" cy="9" r="9" fill={i % 2 ? '#fff' : '#ffe27a'} /></Art>, pose: (c, k) => { const a = c * 1.1 + (i * TAU) / 10, sn = Math.sin(a); return { x: 400 + Math.cos(a) * 190, y: 141 - rise(k), sx: Math.max(0.2, sn), o: sn > 0 ? 1 : 0, z: 161 }; } })),
    ],
  };
}

/* ---------- 빙글빙글 문어: 다리가 저마다 오르락내리락 ---------- */
function octoride(riders: string[]): Scene {
  const n = riders.length;
  const N = 6;
  const cup = (c: number, k: number, i: number) => {
    const a = c * 0.75 + (i * TAU) / N, sn = Math.sin(a), up = (0.5 + 0.5 * Math.sin(c * 2.2 + i * 2.1)) * (14 + 122 * k) * (1 - 0.75 * Math.max(0, sn)); // 앞으로 온 잔은 낮게 (문어 얼굴을 가리지 않게)
    return { a, sn, x: 400 + Math.cos(a) * 288, y: 430 + sn * 46 - up, s: 0.84 + 0.16 * sn, z: 100 + Math.round(sn * 26) * 3 };
  };
  return {
    bg: 'linear-gradient(#b9a4ff, #ffd3ea 80%)', idle: 0.35,
    back: <>{Array.from({ length: 20 }, (_, i) => <circle key={i} cx={scatter(i).x * 800} cy={scatter(i).y * 260} r={2 + (i % 3)} fill="#fff" opacity=".7" />)}<Bunting /><path d="M0 400Q200 350 420 392T800 380V500H0Z" fill="#c8b4ff" /><ellipse cx="400" cy="452" rx="240" ry="40" fill="#8f6be0" /><ellipse cx="400" cy="444" rx="240" ry="40" fill="#b79bff" /></>,
    actors: [
      { key: 'body', w: 300, h: 367, node: <Art w={270} h={330}>
        <path d="M36 170Q16 20 135 18Q254 20 234 170Q230 224 256 292Q262 322 230 318Q206 314 200 292Q194 322 166 322Q140 322 135 296Q130 322 104 322Q76 322 70 292Q64 314 40 318Q8 322 14 292Q40 224 36 170Z" fill="#ff8fc7" />
        <path d="M62 92Q74 46 118 36" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".6" />
        <circle cx="92" cy="150" r="24" fill="#fff" /><circle cx="178" cy="150" r="24" fill="#fff" /><circle cx="96" cy="153" r="14" fill="#3b2f7a" /><circle cx="174" cy="153" r="14" fill="#3b2f7a" /><circle cx="101" cy="147" r="5" fill="#fff" /><circle cx="179" cy="147" r="5" fill="#fff" />
        <circle cx="62" cy="186" r="15" fill="#ff6fa8" opacity=".55" /><circle cx="208" cy="186" r="15" fill="#ff6fa8" opacity=".55" /><path d="M112 184Q135 214 158 184Q135 192 112 184Z" fill="#b03a72" stroke="#b03a72" stroke-width="5" stroke-linejoin="round" />
        <path d="M135 26L92 2Q82 26 92 48ZM135 26L178 2Q188 26 178 48Z" fill="#ffd84d" /><circle cx="135" cy="26" r="13" fill="#ffb400" /></Art>, pose: (c, k) => ({ x: 400, y: 446, sx: 1 + Math.sin(c * 2.2) * 0.02 * (0.4 + k), sy: 1 - Math.sin(c * 2.2) * 0.03 * (0.4 + k), z: 100 }) },
      ...Array.from({ length: N }, (_, i) => i).flatMap((i): Actor[] => [
        { key: 'arm' + i, w: 220, h: 54, anchor: 'center', node: <Art w={220} h={54}><path d="M30 2Q120 -2 214 16Q222 27 214 38Q120 56 30 52Q2 50 2 27T30 2Z" fill="#ff8fc7" /><path d="M40 46Q120 50 214 34" stroke="#e56aa9" stroke-width="6" fill="none" stroke-linecap="round" />{[62, 94, 125, 154, 181].map((x, j) => <circle key={x} cx={x} cy="25" r={9 - j} fill="#ffd0e8" />)}</Art>, pose: (c, k) => {
          const p = cup(c, k, i), x0 = 400 + Math.cos(p.a) * 78, y0 = 362 + p.sn * 14, x1 = p.x, y1 = p.y - 26;
          return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: deg(Math.atan2(y1 - y0, x1 - x0)), sx: Math.max(0.2, Math.hypot(x1 - x0, y1 - y0) / 212), z: p.z - 1 };
        } },
        { key: 'cup' + i, w: 146, h: 190, node: <>
          {riders[i] ? <Part x={16} y={0} w={68} h={73}><Rider ch={riders[i]} /></Part> : n > 0 && <Part x={20} y={22} w={60} h={46}><Pal i={i} /></Part>}
          <Art w={146} h={190}><path d="M14 112H132Q130 176 98 184H48Q16 176 14 112Z" fill={WAGON[i % 4]} /><rect x="8" y="104" width="130" height="16" rx="8" fill="#fff" />{[40, 73, 106].map((x) => <circle key={x} cx={x} cy="146" r="8" fill="#fff" opacity=".7" />)}</Art></>, pose: (c, k) => { const p = cup(c, k, i); return { x: p.x, y: p.y, s: p.s, r: Math.cos(c * 2.2 + i * 2.1) * 7 * k, z: p.z }; } },
      ]),
    ],
  };
}

/* ---------- 첨벙 통나무 배: 작은 언덕, 큰 언덕, 첨벙! ---------- */
const FLUME = 'M-180 424L166 424C222 424 228 272 278 268C322 264 330 344 378 342C446 338 440 118 508 114C578 110 600 424 706 424L980 424';
/** 통나무가 있는 가로 자리 (출발하고 지난 초) */
const FLUME_OUT = track([[0, 112], [0.5, 112], [2.3, 278], [3.2, 378], [5.7, 500], [6.2, 522], [7.1, 706], [8.5, 960]]);
const FLUME_BACK = track([[8.5, -170], [10.6, 112]]);
const SPLASH = 7;
function flume(riders: string[]): Scene {
  // 길을 잘게 재어, 가로 자리마다 높이와 기울기를 찾는다
  const walk = pathWalker(FLUME), pts = Array.from({ length: 300 }, (_, i) => walk((i / 300) * 0.99));
  /** 통나무 앞뒤 끝이 둘 다 물길에 닿게 놓는다 (살짝 잠기게) */
  const at = (x: number) => {
    const i = Math.max(0, pts.findIndex((p) => p.x >= x)), a = pts[Math.max(0, i - 10)], b = pts[Math.min(pts.length - 1, i + 10)], r = Math.atan2(b.y - a.y, b.x - a.x);
    return { x: (a.x + b.x + 2 * pts[i].x) / 4 - Math.sin(r) * 20, y: (a.y + b.y + 2 * pts[i].y) / 4 + Math.cos(r) * 20, r: deg(r) };
  };
  const wet = (t: number) => (t > SPLASH ? t - SPLASH : -1);
  return {
    bg: 'linear-gradient(#bfe6ff, #fdf0ff)', idle: 1,
    back: <><Hills />{[238, 298, 352, 404, 446, 484, 534, 574, 612].map((x) => <path key={x} d={`M${x} ${(pts.find((p) => p.x >= x)?.y ?? 424) + 10}V480`} stroke="#c79a6b" stroke-width="11" />)}<path d="M238 400L298 340M446 330L534 240M446 420L574 300" stroke="#dcb384" stroke-width="7" />
      <path d={FLUME} transform="translate(0 12)" fill="none" stroke="#a8754a" stroke-width="34" /><path d={FLUME} transform="translate(0 8)" fill="none" stroke="#7fd3ff" stroke-width="22" /><path d={FLUME} transform="translate(0 4)" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="22 26" opacity=".8" /></>,
    front: <><path d="M0 446Q50 432 100 446T200 446T300 446T400 446T500 446T600 446T700 446T800 446V500H0Z" fill="#5fb8f5" /><path d="M0 470Q50 458 100 470T200 470T300 470T400 470T500 470T600 470T700 470T800 470V500H0Z" fill="#7fd3ff" /></>,
    actors: [
      { key: 'log', w: 214, h: 170, node: <>
        <Part x={2} y={0} w={96} h={82} cls="rowfriends">{riders.map((ch) => <Rider key={ch} ch={ch} />)}</Part>
        <Art w={214} h={170}><path d="M22 118H192Q210 118 210 140T192 162H22Q4 162 4 140T22 118Z" fill="#c98a55" /><path d="M40 130H150M64 150H176M30 144H46" stroke="#a86c3c" stroke-width="5" stroke-linecap="round" /><ellipse cx="194" cy="140" rx="15" ry="22" fill="#f2cf9f" /><ellipse cx="194" cy="140" rx="8" ry="13" fill="none" stroke="#c98a55" stroke-width="3" /><path d="M52 118q6-16 18-8q-4 8-18 8Z" fill="#7ddc94" /></Art></>,
        pose: (c, _k, t) => { const x = t < 8.5 ? FLUME_OUT(t) : FLUME_BACK(t), p = at(x), calm = Math.abs(p.r) < 2 ? 1 : 0; return { x: calm ? x : p.x, y: p.y + Math.sin(c * 2.4) * 3 * calm, r: p.r + Math.sin(c * 1.8) * 1.5 * calm, z: 10 }; } },
      // 첨벙! 물기둥과 물방울
      { key: 'wave', w: 300, h: 190, node: <Art w={300} h={190}><path d="M10 190Q-6 96 40 70Q54 112 74 96Q72 24 118 10Q122 66 150 60Q178 66 182 10Q228 24 226 96Q246 112 260 70Q306 96 290 190Z" fill="#7fd3ff" /><path d="M50 190Q44 130 76 128Q92 150 106 126Q112 84 150 88Q188 84 194 126Q208 150 224 128Q256 130 250 190Z" fill="#e3f6ff" /></Art>, pose: (_c, _k, t) => { const u = wet(t) / 1.1; return { x: 706, y: 456, sx: 0.7 + 0.5 * Math.min(1, Math.max(0, u)), sy: u < 0 || u > 1 ? 0.01 : Math.sin(Math.PI * Math.sqrt(u)), z: 12, o: u < 0 || u > 1 ? 0 : 0.95 }; } },
      ...Array.from({ length: 14 }, (_, i): Actor => ({ key: 'drop' + i, w: 15 + (i % 3) * 7, h: 15 + (i % 3) * 7, anchor: 'center', node: <Art w={20} h={20}><circle cx="10" cy="10" r="10" fill={i % 2 ? '#7fd3ff' : '#d6f1ff'} /></Art>, pose: (_c, _k, t) => { const u = wet(t), vx = (i - 6.5) * 40, vy = 420 + ((i * 97) % 190); return { x: 706 + vx * u, y: 440 - vy * u + 460 * u * u, z: 13, o: u < 0 || u > 1.5 ? 0 : 1 }; } })),
    ],
  };
}

/* ---------- 하늘 탑: 구름 위까지 올라갔다가 슝! ---------- */
const TOWER = track([[0, 0], [0.4, 0], [3.3, 1], [4.1, 1], [4.8, 0.06], [5.25, 0.26], [5.75, 0.14], [8.2, 1], [9, 1], [9.7, 0.04], [10.1, 0.14], [10.6, 0]]);
function tower(riders: string[]): Scene {
  const UP = 640; // 하늘이 내려가는 만큼
  const world = (t: number) => TOWER(t) * UP;
  const sky: [string, number, number, number][] = [['cloud', 130, -60, 170], ['cloud', 690, -190, 200], ['bee', 640, 20, 60], ['parrot', 170, -230, 84], ['cloud', 160, -400, 210], ['rainbow', 660, -430, 190], ['fullmoon', 690, -560, 90], ['glowstar', 120, -590, 66], ['glowstar', 250, -500, 44], ['sparkles', 545, -590, 66]];
  return {
    bg: '#7f6fd8', idle: 1,
    actors: [
      { key: 'sky', w: 800, h: 1160, node: <Art w={800} h={1160}><defs><linearGradient id="towerSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f6fd8" /><stop offset=".3" stop-color="#d9a8ee" /><stop offset=".6" stop-color="#bfe0ff" /><stop offset="1" stop-color="#e9f7ff" /></linearGradient></defs><rect width="800" height="1160" fill="url(#towerSky)" /><g transform="translate(0 660)"><Hills /><ellipse cx="400" cy="462" rx="190" ry="26" fill="#d6569c" /><ellipse cx="400" cy="452" rx="190" ry="26" fill="#ff8fc7" /></g></Art>, pose: (_c, _k, t) => ({ x: 400, y: 500 + world(t), z: 1 }) },
      ...sky.map(([pic, x, y, size], i): Actor => ({ key: 'sky' + i, w: size, h: size, anchor: 'center', node: <Pic id={pic} size="lg" />, pose: (c, _k, t) => ({ x: x + Math.sin(c * 0.8 + i) * 10, y: y + world(t), z: 2 }) })),
      { key: 'column', w: 130, h: 1080, node: <Art w={130} h={1080}><path d="M65 4L78 34L111 37L86 58L94 90L65 73L36 90L44 58L19 37L52 34Z" fill="#ffd84d" /><rect x="24" y="80" width="82" height="1000" rx="12" fill="#b48cff" /><rect x="40" y="96" width="50" height="984" fill="#cdb2ff" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M40 ${100 + i * 82}L90 ${182 + i * 82}M90 ${100 + i * 82}L40 ${182 + i * 82}`} stroke="#fff" stroke-width="6" />)}</Art>, pose: (_c, _k, t) => ({ x: 400, y: 452 + world(t), z: 3 }) },
      { key: 'seats', w: 470, h: 200, node: <>
        <Art w={470} h={200}><rect x="12" y="42" width="446" height="126" rx="26" fill="#d6569c" />{[0, 1, 2, 3].map((i) => <rect key={i} x={24 + i * 108} y="24" width="98" height="136" rx="22" fill={WAGON[i]} />)}</Art>
        {[0, 1, 2, 3].map((i) => riders[i] && <Part key={i} x={((24 + i * 108 - 4) / 470) * 100} y={4} w={(106 / 470) * 100} h={74}><Rider ch={riders[i]} /></Part>)}
        <Art w={470} h={200}><rect x="6" y="146" width="458" height="38" rx="19" fill="#ff8fc7" /><rect x="18" y="152" width="434" height="9" rx="4.5" fill="#fff" opacity=".7" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${34 + i * 108} 146V122Q${34 + i * 108} 110 ${48 + i * 108} 110H${98 + i * 108}Q${112 + i * 108} 110 ${112 + i * 108} 122V146`} stroke="#ffd84d" stroke-width="9" fill="none" />)}</Art></>,
        // 꼭대기에서는 두근두근 살짝 떨린다
        pose: (c, _k, t) => { const h = TOWER(t); return { x: 400 + (h > 0.985 ? Math.sin(t * 34) * 2 : 0), y: 446 - 176 * h + (t ? 0 : Math.sin(c * 1.6) * 3), z: 6 }; } },
    ],
  };
}

/* ---------- 유니콘 마차: 무지개 길을 다그닥다그닥 ---------- */
const BOW = ['#ff7fa8', '#ffb35c', '#ffe066', '#7ddc94', '#6fc6ff', '#b48cff'];
function unicart(riders: string[]): Scene {
  let run = 0;
  const wave = (x: number) => 14 * Math.sin((x / 800) * TAU);
  const road = (x: number) => 410 + wave(x + run);
  /** 둥실 떠오르는 높이 (마차와 유니콘이 같이) */
  const lift = (c: number, k: number) => 62 * k * (0.5 - 0.5 * Math.cos(c * 1.1));
  const line = (dy: number) => Array.from({ length: 86 }, (_, i) => `${i * 20} ${(30 + wave(i * 20) + dy).toFixed(1)}`).join('L');
  const horse = (c: number, k: number) => ({ x: 588, y: road(588) - lift(c, k) * 1.12 - Math.abs(Math.sin(c * 5)) * 11 * k });
  const leg = (dx: number, off: number, back: boolean): Actor => ({
    key: 'leg' + dx, w: 30, h: 92, anchor: 'top', node: <Art w={30} h={92}><path d="M3 4H27L23 76H7Z" fill={back ? '#e4d6fb' : '#fff'} /><path d="M5 70H25L27 90H3Z" fill={back ? '#c98ad6' : '#ff8fc7'} /></Art>,
    pose: (c, k) => { const p = horse(c, k); return { x: p.x + dx, y: p.y - 92, r: Math.sin(c * 5 + off) * (3 + 31 * k), z: back ? 9 : 11 }; },
  });
  return {
    bg: 'linear-gradient(#c3b0ff, #ffd6ec 70%, #fff3d9)', idle: 0.6,
    back: <><circle cx="660" cy="84" r="44" fill="#fff3c4" />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={scatter(i).x * 800} cy={scatter(i).y * 240} r={2 + (i % 3)} fill="#fff" opacity=".85" />)}</>,
    step: (dt, k) => { run += dt * (24 + 300 * k); },
    actors: [
      { key: 'far', w: 200, h: 200, node: <Pic id="castle" size="lg" />, pose: () => ({ x: 920 - mod(run * 0.22 + 200, 1050), y: 400, z: 1, o: 0.55 }) },
      ...[0, 1, 2, 3, 4].map((i): Actor => ({ key: 'cl' + i, w: 150 + (i % 3) * 40, h: 150 + (i % 3) * 40, anchor: 'center', node: <Pic id="cloud" size="lg" />, pose: () => ({ x: 940 - mod(run * (0.4 + (i % 2) * 0.25) + i * 260, 1100), y: 60 + ((i * 47) % 110), z: 2, o: 0.6 }) })),
      { key: 'road', w: 1700, h: 260, anchor: 'top', node: <Art w={1700} h={260}><path d={`M${line(60)}V260H0Z`} fill="#fff" opacity=".85" />{BOW.map((c, i) => <path key={c} d={`M${line(i * 11)}`} stroke={c} stroke-width="12.5" fill="none" />)}</Art>, pose: () => ({ x: 850 - mod(run, 800), y: 384, z: 4 }) },
      ...['star', 'heart', 'glowstar', 'sparkheart', 'star', 'heart'].map((pic, i): Actor => ({ key: 'tw' + i, w: 40, h: 40, anchor: 'center', node: <Pic id={pic} size="lg" />, pose: (c, k) => { const u = mod(c * 0.55 + i / 6, 1); return { x: 190 - u * 220, y: 372 - lift(c, k) + Math.sin(u * 7 + i) * 34 - u * 40, s: 1.1 - u * 0.6, r: u * 180, o: (1 - u) * (0.15 + 0.85 * k), z: 7 }; } })),
      { key: 'rope', w: 170, h: 40, anchor: 'center', node: <Art w={170} h={40}><path d="M4 26Q84 44 166 12" stroke="#d99a3d" stroke-width="7" fill="none" stroke-linecap="round" /></Art>, pose: (c, k) => { const p = horse(c, k); return { x: 442, y: (p.y - 96 + road(330) - lift(c, k) - 74) / 2, z: 12 }; } },
      leg(-62, 0.6, true), leg(56, 2.6, true),
      { key: 'horse', w: 270, h: 300, node: <Art w={270} h={300}>
        <path d="M44 150Q2 146 8 196Q12 226 0 240Q36 240 42 206Q46 184 56 176Z" fill="#b48cff" /><path d="M46 158Q18 158 24 200Q26 216 20 228Q42 220 46 196Z" fill="#ff8fc7" />
        <path d="M40 176Q40 142 84 142H146Q160 104 172 78L222 96Q214 150 204 184Q196 226 156 226H84Q40 224 40 176Z" fill="#fff" /><path d="M46 196Q60 226 92 226H156Q190 226 202 192Q170 210 120 210T46 196Z" fill="#eadffc" />
        <path d="M168 84Q172 44 208 42Q232 42 244 74L262 96Q268 116 246 118Q214 118 196 108Q172 104 168 84Z" fill="#fff" /><path d="M244 88L262 98Q266 114 246 116Q234 112 236 98Z" fill="#ffd0e8" /><circle cx="256" cy="102" r="3" fill="#b03a72" />
        <path d="M182 50L180 16L200 40Z" fill="#fff" /><path d="M186 44L185 26L195 40Z" fill="#ffb3d9" /><path d="M212 44L236 0L228 50Z" fill="#ffd84d" /><path d="M216 36L231 32M220 26L233 20" stroke="#e0a400" stroke-width="3" />
        <path d="M206 30Q172 26 166 62Q136 74 146 108Q122 122 138 150Q156 146 162 124Q182 112 176 88Q196 78 192 54Q206 48 206 30Z" fill="#ff8fc7" /><path d="M190 36Q172 48 174 66Q152 78 156 104Q140 120 146 138" stroke="#b48cff" stroke-width="9" fill="none" stroke-linecap="round" /><path d="M200 38Q186 50 186 64" stroke="#7fc4ff" stroke-width="7" fill="none" stroke-linecap="round" />
        <ellipse cx="220" cy="76" rx="8" ry="10" fill="#3b2f7a" /><circle cx="223" cy="72" r="3" fill="#fff" /><path d="M208 66Q214 58 224 60" stroke="#3b2f7a" stroke-width="3" fill="none" stroke-linecap="round" /><circle cx="214" cy="96" r="7" fill="#ff9fd0" opacity=".6" /><path d="M240 108Q246 112 252 109" stroke="#b03a72" stroke-width="3" fill="none" stroke-linecap="round" />
        <path d="M100 142Q98 186 108 226" stroke="#ffd84d" stroke-width="9" fill="none" /><path d="M98 190l-11-10a7 7 0 0111-8a7 7 0 0111 8Z" transform="translate(6 -4)" fill="#ff6fae" /></Art>, pose: (c, k) => { const p = horse(c, k); return { x: p.x + 14, y: p.y + 30, r: Math.sin(c * 5) * 2.4 * k, z: 10 }; } },
      leg(-36, 2.4, false), leg(34, 0.2, false),
      { key: 'coach', w: 300, h: 240, node: <>
        <Art w={300} h={240}><path d="M24 120Q-6 60 40 48Q66 44 60 72Q46 66 44 80Q46 112 70 120Z" fill="#ffd84d" /></Art>
        <Part x={12} y={-9} w={78} h={78} cls="rowfriends">{riders.map((ch) => <Rider key={ch} ch={ch} />)}</Part>
        <Art w={300} h={240}><path d="M20 112Q60 128 150 126T280 100Q296 196 226 200H88Q26 198 20 112Z" fill="#b48cff" /><path d="M20 112Q60 128 150 126T280 100L282 118Q240 142 150 144T22 132Z" fill="#ffd84d" /><path d="M150 190l-24-21a15 15 0 0124-18a15 15 0 0124 18Z" fill="#ff8fc7" />{[72, 228].map((x) => <circle key={x} cx={x} cy="166" r="9" fill="#fff" opacity=".8" />)}</Art></>, pose: (c, k) => ({ x: 236, y: road(236) - lift(c, k) + 4 + Math.sin(c * 5) * 2 * k, r: Math.sin(c * 1.1 + 0.6) * -3 * k, z: 14 }) },
      ...[164, 318].map((x, i): Actor => ({ key: 'wh' + i, w: 84, h: 84, anchor: 'center', node: <Art w={84} h={84}><circle cx="42" cy="42" r="36" fill="none" stroke="#ff8fc7" stroke-width="10" />{[0, 45, 90, 135].map((r) => <path key={r} d="M42 8V76" transform={`rotate(${r} 42 42)`} stroke="#ffd0e8" stroke-width="6" />)}<circle cx="42" cy="42" r="11" fill="#ffd84d" /></Art>, pose: (c, k) => ({ x, y: road(x) - lift(c, k) - 34, r: run * 1.5, z: 15 }) })),
    ],
  };
}

export const MORE_RIDES: Record<string, (riders: string[]) => Scene> = { trampoline, teacup, bumper, sled, submarine, chairswing, octoride, flume, tower, unicart };

/** "꺄아~!"가 나는 때와 신나는 말을 하는 때(밀리초). 떨어지는 때에 맞춰야 하는 기구만 적는다 (소리가 1.6초까지라 말과 겹치지 않게) */
export const YELL: Record<string, { squeal: number[]; say: number }> = {
  flume: { squeal: [2500, 6250], say: 8300 },
  tower: { squeal: [4100, 9000], say: 6100 },
};
