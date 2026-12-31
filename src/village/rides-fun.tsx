// 2026-12-31에 더한 놀이 기구 10가지의 장면 (800×500). 도구와 규칙은 ride-kit.tsx, 이름·값은 data.ts의 RIDES.
// 그림은 모두 이 앱을 위해 새로 그린 것 (동물·나무 같은 작은 그림만 낱말 그림을 쓴다).
import { sfx } from '../core/audio';
import { Pic } from '../ui/bits';
import { Art, BOW, Bunting, Cart, Hills, Pal, Part, Rider, TAU, WAGON, deg, mod, scatter, track, type Actor, type Pose, type Scene } from './ride-kit';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rad = (d: number) => (d * Math.PI) / 180;

/* ---------- 시소: 쿵덕쿵덕, 꼭대기에서 폴짝 ---------- */
function seesaw(riders: string[]): Scene {
  // 양쪽에 번갈아 앉는다. 한쪽이 모자라면 동물이 대신 앉아 짝을 맞춘다
  const n = riders.length, SEAT = [-250, 250, -142, 142], seats = n ? SEAT.slice(0, n + (n % 2)) : [];
  const PX = 400, PY = 362, wave = (c: number) => Math.sin(c * 2.1);
  const tilt = (c: number, k: number) => wave(c) * (3 + 13.5 * k);
  return {
    bg: 'linear-gradient(#bfe6ff, #fff0fa)', idle: 0.7,
    back: <><Hills /><Bunting />
      {[128, 672].map((x) => <g key={x}><ellipse cx={x} cy="474" rx="46" ry="15" fill="#6b5aa0" /><ellipse cx={x} cy="468" rx="46" ry="15" fill="#8878c0" /><ellipse cx={x} cy="467" rx="22" ry="6" fill="#6b5aa0" /></g>)}
      <path d="M400 340L462 480H338Z" fill="#b48cff" stroke="#b48cff" stroke-width="14" stroke-linejoin="round" /><path d="M400 466l-24-21a15 15 0 0124-18a15 15 0 0124 18Z" fill="#fff" opacity=".85" /></>,
    actors: [
      { key: 'plank', w: 640, h: 120, anchor: 'center', node: <Art w={640} h={120}>
        {SEAT.map((d, i) => { const x = 320 + d - Math.sign(d) * 50; return <path key={d} d={`M${x} 52V14M${x - 14} 14H${x + 14}`} stroke={WAGON[i]} stroke-width="9" stroke-linecap="round" />; })}
        <rect x="4" y="48" width="632" height="26" rx="13" fill="#ff8fc7" /><path d="M20 55H620" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7" /><circle cx="320" cy="61" r="19" fill="#ffd84d" /><circle cx="320" cy="61" r="8" fill="#fff" /></Art>, pose: (c, k) => ({ x: PX, y: PY, r: tilt(c, k), z: 7 }) },
      ...seats.map((d, i): Actor => ({
        key: 'seat' + i, w: 114, h: 160, node: riders[i] ? <Rider ch={riders[i]} /> : <Part x={8} y={38} w={84} h={60}><Pal i={i} /></Part>,
        pose: (c, k) => {
          const a = rad(tilt(c, k)), up = -wave(c) * Math.sign(d), hop = 74 * k * clamp((up - 0.5) / 0.5) ** 2;
          return { x: PX + d * Math.cos(a), y: PY + d * Math.sin(a) + 4 - hop, r: deg(a) * 0.55 + Math.sin(c * 6 + i) * hop * 0.07, z: 6 };
        },
      })),
      // 쿵! 내려앉을 때 별이 톡톡
      ...[-1, 1].flatMap((side) => [0, 1, 2].map((j): Actor => ({ key: `st${side}${j}`, w: 40, h: 40, anchor: 'center', node: <Pic id={j === 1 ? 'sparkheart' : 'glowstar'} size="lg" />, pose: (c, k) => { const u = clamp((wave(c) * side - 0.86) / 0.14); return { x: PX + side * 272 + (j - 1) * 62 * (0.5 + u * 0.6), y: 446 - u * (52 + (j === 1 ? 26 : 0)), s: 0.5 + u * 0.6, o: u * k, z: 5 }; } }))),
      ...[0, 1].map((i): Actor => ({ key: 'fly' + i, w: 54, h: 54, anchor: 'center', node: <Pic id="butterfly" size="lg" />, pose: (c) => ({ x: 400 + Math.cos(c * 0.5 + i * 3) * 300, y: 130 + Math.sin(c * 1.3 + i * 2) * 34, r: Math.sin(c * 2 + i) * 12, sx: 0.7 + 0.3 * Math.sin(c * 9 + i), z: 3 }) })),
    ],
  };
}

/* ---------- 공 풀장: 풍덩, 색깔 공이 와르르 ---------- */
const BALLS = ['#ff8fc7', '#ffd84d', '#7fc4ff', '#7ddc94', '#b48cff', '#ff9f8f'];
const Ball = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => <><circle cx={x} cy={y} r={r} fill={c} /><circle cx={x - r * 0.32} cy={y - r * 0.36} r={r * 0.26} fill="#fff" opacity=".75" /></>;
function ballpit(riders: string[]): Scene {
  const n = riders.length, xOf = (i: number) => 400 + (i - (n - 1) / 2) * 156;
  const land = riders.map(() => 0);
  let quiet = 0;
  const hop = (c: number, i: number) => { const ph = (c * 2 + i * 1.3) / Math.PI, idx = Math.floor(ph); return { idx, u: ph - idx }; };
  const row = (y: number, r: number, gap: number, off: number, seed: number) => Array.from({ length: Math.ceil(800 / gap) + 2 }, (_, i) => <Ball key={i} x={off + i * gap} y={y + ((i * 7 + seed) % 5) * 2} r={r} c={BALLS[(i * 5 + seed + (i % 3)) % 6]} />);
  return {
    bg: 'linear-gradient(#ffe3f2, #efe6ff)', idle: 0.8,
    back: <><Bunting />
      <rect x="120" y="226" width="560" height="180" fill="#d9c6ff" />{Array.from({ length: 7 }, (_, i) => <rect key={i} x={128 + i * 81} y="196" width="54" height="50" rx="12" fill="#d9c6ff" />)}
      <path d="M340 400V312Q340 256 400 256T460 312V400Z" fill="#b99af5" /><path d="M362 400V318Q362 280 400 280T438 318V400Z" fill="#a27fe8" />
      {([[72, '#ff8fc7'], [728, '#7fc4ff']] as [number, string][]).map(([x, c]) => <g key={x}><rect x={x - 58} y="170" width="116" height="250" rx="22" fill="#fff" /><path d={`M${x - 58} 240h116M${x - 58} 310h116`} stroke="#f0e4ff" stroke-width="10" /><path d={`M${x} 62L${x + 74} 180H${x - 74}Z`} fill={c} stroke={c} stroke-width="12" stroke-linejoin="round" /><circle cx={x} cy="58" r="13" fill="#ffd84d" /><circle cx={x} cy="224" r="22" fill="#cfeaff" /></g>)}
      <ellipse cx="400" cy="392" rx="420" ry="46" fill="#b48cff" />{row(368, 22, 38, -8, 2)}{row(386, 23, 40, -26, 4)}</>,
    // 물에 풍덩 빠지듯 공 속에 내려앉을 때 통!
    step: (dt, k) => { quiet -= dt; if (k > 0.6 && quiet < 0 && land.some((v) => v > 0)) { sfx.pop(); quiet = 0.7; } land.fill(0); },
    actors: [
      ...riders.map((ch, i): Actor => {
        let last = -1;
        return { key: ch, w: 130, h: 182, node: <Rider ch={ch} />, pose: (c, k) => {
          const { idx, u } = hop(c, i);
          if (last !== idx) { land[i] = 1; last = idx; }
          return { x: xOf(i), y: 478 - 4 * u * (1 - u) * (16 + 196 * k), r: Math.sin(c * 1.6 + i * 2) * (3 + 7 * k), z: 6 };
        } };
      }),
      ...riders.flatMap((ch, i) => [0, 1, 2, 3, 4].map((j): Actor => ({ key: ch + j, w: 42, h: 42, anchor: 'center', node: <Art w={42} h={42}><Ball x={21} y={21} r={20} c={BALLS[(i * 2 + j) % 6]} /></Art>, pose: (c, k) => {
        const v = Math.min(1, hop(c, i).u * (1.12 + (j % 3) * 0.1));
        return { x: xOf(i) + (j - 2) * (26 + 34 * v), y: 412 - 4 * v * (1 - v) * (70 + ((j * 53 + i * 31) % 90)) * k, r: v * 200, z: j % 2 ? 7 : 5 };
      } }))),
      { key: 'pool', w: 840, h: 160, anchor: 'top', node: <Art w={840} h={160}><rect y="60" width="840" height="100" fill="#b48cff" />{row(26, 24, 42, 4, 1)}{row(50, 25, 43, -14, 3)}{row(76, 25, 43, 8, 0)}
        <path d="M0 78Q210 112 420 112T840 78V160H0Z" fill="#ff8fc7" /><path d="M0 84Q210 118 420 118T840 84" stroke="#ffd0e8" stroke-width="13" fill="none" />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={60 + i * 90} cy={138 - Math.abs(i - 4) * 3} r="10" fill={i % 2 ? '#ffe27a' : '#fff'} />)}</Art>, pose: (c, k) => ({ x: 400, y: 368 + Math.sin(c * 4) * 2.5 * k, z: 9 }) },
    ],
  };
}

/* ---------- 백조 배: 분수 둘레를 동동 ---------- */
function swanboat(riders: string[]): Scene {
  const N = 3, HUE: [string, string][] = [['#ff8fc7', '#ffd0e8'], ['#b48cff', '#e2d3ff'], ['#6fb8ff', '#cfe8ff']];
  const at = (c: number, i: number) => { const a = c * 0.6 + (i * TAU) / N + 0.5, sn = Math.sin(a); return { sn, x: 400 + Math.cos(a) * 262, y: 420 + sn * 60, s: 0.86 + 0.16 * sn, z: 100 + Math.round(sn * 40) }; };
  const JET = 11;
  return {
    bg: 'linear-gradient(#c9ecff, #fdf0ff 60%)', idle: 0.4,
    back: <><Hills /><path d="M-10 332Q400 286 810 332V500H-10Z" fill="#8fd9f7" /><path d="M-10 332Q400 286 810 332" stroke="#f5e3bd" stroke-width="16" fill="none" />
      <g stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65" fill="none"><path d="M70 378q18-9 36 0t36 0M610 366q18-9 36 0t36 0M300 478q18-9 36 0t36 0M660 470q18-9 36 0t36 0M110 462q14-7 28 0" /></g></>,
    actors: [
      ...[['tree', 70, 330, 150], ['tree', 742, 332, 170]].map(([pic, x, y, s]): Actor => ({ key: `${pic}${x}`, w: Number(s), h: Number(s), node: <Pic id={String(pic)} size="lg" />, pose: () => ({ x: Number(x), y: Number(y), z: 2 }) })),
      { key: 'fountain', w: 190, h: 190, node: <Pic id="fountain" size="lg" />, pose: () => ({ x: 400, y: 432, z: 100 }) },
      ...Array.from({ length: JET }, (_, i): Actor => ({ key: 'jet' + i, w: 17, h: 17, anchor: 'center', node: <Art w={20} h={20}><circle cx="10" cy="10" r="9" fill={i % 2 ? '#fff' : '#bfeaff'} /></Art>, pose: (c, k) => { const u = mod(c * 0.9 + i / JET, 1), vx = ((i * 5) % JET) - (JET - 1) / 2; return { x: 400 + vx * 24 * u, y: 262 - 4 * u * (1 - u) * (20 + 92 * k) + u * u * 116, s: 0.7 + u * 0.5, o: 0.95 - u * 0.6, z: 101 }; } })),
      ...HUE.map(([c1, c2], i): Actor => ({
        key: 'swan' + i, w: 270, h: 226, node: <>
          <Art w={270} h={226}><ellipse cx="128" cy="208" rx="132" ry="13" fill="#fff" opacity=".6" /><path d="M30 132Q-4 108 8 66Q24 92 44 92Q44 74 58 62Q62 108 74 136Z" fill="#fff" /><path d="M16 84Q30 116 60 128" stroke={c2} stroke-width="6" fill="none" stroke-linecap="round" /></Art>
          <Part x={16} y={17} w={56} h={62} cls="rowfriends">{riders.filter((_, j) => j % N === i).map((ch) => <Rider key={ch} ch={ch} />)}</Part>
          <Art w={270} h={226}><path d="M200 168Q250 146 232 98Q214 66 226 44" stroke={c2} stroke-width="33" fill="none" stroke-linecap="round" /><path d="M200 168Q250 146 232 98Q214 66 226 44" stroke="#fff" stroke-width="26" fill="none" stroke-linecap="round" />
            <circle cx="228" cy="42" r="21" fill="#fff" /><path d="M244 34L269 46L243 54Z" fill="#ff9f43" stroke="#ff9f43" stroke-width="3" stroke-linejoin="round" /><circle cx="235" cy="38" r="4" fill="#3b2f7a" /><circle cx="222" cy="49" r="5" fill="#ff9fd0" opacity=".7" /><path d="M212 24L210 4L221 13L229 0L236 13L247 6L243 26Z" fill="#ffd84d" />
            <path d="M18 142Q24 130 40 132Q110 146 196 132Q232 128 234 152Q234 206 176 210H80Q20 208 18 142Z" fill="#fff" /><path d="M20 168Q34 208 80 210H176Q226 206 233 164Q200 188 128 188T20 168Z" fill={c2} />
            <path d="M58 146Q120 138 150 158Q146 190 104 188Q64 186 58 146Z" fill={c1} /><path d="M68 152Q112 148 136 162M78 166Q108 162 126 174" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85" /><path d="M186 178l-14-12a9 9 0 0114-11a9 9 0 0114 11Z" fill={c1} /></Art></>,
        // 앞쪽에서는 왼쪽으로, 뒤쪽에서는 오른쪽으로 간다. 양 끝에서 스르르 돈다
        pose: (c, k) => { const p = at(c, i), f = clamp(-p.sn * 3, -1, 1); return { x: p.x, y: p.y + Math.sin(c * 2.4 + i) * 3, s: p.s, sx: (f < 0 ? -1 : 1) * Math.max(0.3, Math.abs(f)), r: Math.sin(c * 2 + i * 2) * (1 + 2.5 * k), z: p.z }; },
      })),
      ...[0, 1, 2, 3].map((i): Actor => ({ key: 'duck' + i, w: i ? 40 : 58, h: i ? 40 : 58, node: <Pic id="duck" size="lg" />, pose: (c) => ({ x: 880 - mod(c * 46 + 420 - i * 50, 980), y: 494 + Math.sin(c * 5 + i) * 2, r: Math.sin(c * 5 + i) * 4, z: 160 }) })),
      ...[[60, 470], [742, 414], [250, 366]].map(([x, y], i): Actor => ({ key: 'lotus' + i, w: 60, h: 60, node: <Pic id="lotus" size="lg" />, pose: (c) => ({ x, y: y + Math.sin(c * 1.6 + i) * 2, z: 90 + i }) })),
    ],
  };
}

/* ---------- 폴짝 개구리: 연잎에서 연잎으로 ---------- */
function frogride(riders: string[]): Scene {
  const GAP = 222, X0 = 196, LAG = [0, 0.1, 0.2], PADS = 7, W = 214, H = 270;
  const SKIN: [string, string, string][] = [['#8fdc7a', '#62b954', '#dcf8c8'], ['#ff9fd0', '#e56aa9', '#ffe3f1'], ['#b79bff', '#8f6be0', '#ebe0ff']];
  let p = 0.05; // 지나온 연잎 수 (모두 연잎에 앉아 있을 때만 멈춘다)
  /** 개구리 i: 앉아 있다가(0~0.34) 다음 연잎으로 뛴다 */
  const frog = (i: number) => { const q = p + LAG[i], m = Math.floor(q), u = q - m, v = clamp((u - 0.34) / 0.66); return { u, v, x: X0 + GAP * (i + m + v - p) }; };
  const pose = (i: number, k: number): Pose => {
    const { u, v, x } = frog(i), air = v > 0 && v < 1;
    const q = Math.max(clamp(1 - u / 0.14), u < 0.34 ? clamp((u - 0.2) / 0.12) : 0) * clamp(k * 3);
    return { x, y: 440 - 4 * v * (1 - v) * 150, r: air ? -20 * Math.sin(v * TAU) : 0, sx: 1 + 0.07 * q, sy: 1 - 0.13 * q };
  };
  return {
    bg: 'linear-gradient(#bfeaff, #e9fbef 46%, #7fd3ee 47%, #5fb8e6)', idle: 1,
    back: <><circle cx="690" cy="76" r="40" fill="#ffe27a" /><path d="M0 236V170Q60 110 130 168Q190 96 280 166Q360 108 440 170Q520 100 610 168Q700 104 800 172V236Z" fill="#a5dd95" /><path d="M0 236V196Q100 150 210 200T430 196T640 200T800 190V236Z" fill="#8fcf80" /></>,
    step: (dt, k) => { const f = mod(p, 1), rest = f > 0.02 && f < 0.12; if (k > 0.12) p += dt * (0.3 + 0.72 * k); else if (!rest) p += dt * 0.55; },
    actors: [
      ...Array.from({ length: PADS }, (_, j) => j).flatMap((j): Actor[] => {
        const x = () => X0 + GAP * (mod(j - p + 1.6, PADS) - 1.6);
        return [
          { key: 'pad' + j, w: 196, h: 74, anchor: 'center', node: <Art w={196} h={74}><ellipse cx="98" cy="42" rx="98" ry="31" fill="#fff" opacity=".45" /><path d="M98 36L190 22Q200 62 98 66Q2 64 4 36Q6 8 98 8Q150 8 176 14Z" fill="#5fc06a" /><path d="M98 36L30 18M98 36L18 44M98 36L62 60M98 36L132 60M98 36L92 10" stroke="#8fe08f" stroke-width="4" stroke-linecap="round" /></Art>, pose: (c) => ({ x: x(), y: 440 + Math.sin(c * 1.8 + j) * 2, z: 3 }) },
          { key: 'reed' + j, w: 70, h: 70, node: <Pic id={j % 2 ? 'lotus' : 'hibiscus'} size="lg" />, pose: () => ({ x: x() + GAP / 2, y: j % 2 ? 352 : 492, s: j % 2 ? 0.75 : 1, z: j % 2 ? 2 : 12 }) },
        ];
      }),
      ...riders.flatMap((ch, i): Actor[] => {
        const [c1, c2, c3] = SKIN[i % 3];
        return [
          { key: 'sh' + ch, w: 130, h: 24, anchor: 'center', node: <Art w={130} h={24}><ellipse cx="65" cy="12" rx="64" ry="12" fill="#2f6f8f" /></Art>, pose: () => { const f = frog(i), h = 4 * f.v * (1 - f.v); return { x: f.x, y: 440, s: 1 - h * 0.45, o: 0.3 - h * 0.12, z: 4 }; } },
          { key: 'kick' + ch, w: W, h: H, node: <Art w={W} h={H}><path d="M52 226Q14 232 -6 262M-6 262l-20-6M-6 262l-12 12" stroke={c2} stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round" /><path d="M150 236Q178 246 196 240" stroke={c2} stroke-width="13" fill="none" stroke-linecap="round" /></Art>, pose: (_c, k) => { const { v } = frog(i); return { ...pose(i, k), o: v > 0.02 && v < 0.8 ? 1 : 0, z: 5 }; } },
          { key: ch, w: W, h: H, node: <>
            <Part x={13} y={14} w={49} h={56}><Rider ch={ch} /></Part>
            <Art w={W} h={H}><path d="M20 230Q16 176 82 172Q106 168 122 178Q150 160 186 180Q208 198 198 224Q186 250 140 252H54Q22 252 20 230Z" fill={c1} /><path d="M84 251Q150 256 197 224Q186 250 140 252Z" fill={c3} stroke={c3} stroke-width="4" /><circle cx="66" cy="190" r="7" fill={c2} opacity=".6" /><circle cx="92" cy="184" r="5" fill={c2} opacity=".6" /><circle cx="100" cy="206" r="6" fill={c2} opacity=".6" />
              {[140, 180].map((x) => <g key={x}><circle cx={x} cy="168" r="20" fill={c1} /><circle cx={x} cy="167" r="14" fill="#fff" /><circle cx={x + 3} cy="167" r="8" fill="#2b2452" /><circle cx={x + 6} cy="163" r="3" fill="#fff" /></g>)}
              <path d="M134 208Q164 230 194 206" stroke="#7a3b5e" stroke-width="5" fill="none" stroke-linecap="round" /><circle cx="130" cy="202" r="7" fill="#ff6fa8" opacity=".5" /><circle cx="196" cy="198" r="6" fill="#ff6fa8" opacity=".5" /></Art></>, pose: (_c, k) => ({ ...pose(i, k), z: 6 }) },
          { key: 'fold' + ch, w: W, h: H, node: <Art w={W} h={H}><ellipse cx="56" cy="230" rx="33" ry="25" fill={c2} /><path d="M34 260H84M150 244Q150 260 172 260" stroke={c2} stroke-width="14" fill="none" stroke-linecap="round" /></Art>, pose: (_c, k) => { const { v } = frog(i); return { ...pose(i, k), o: v > 0.02 && v < 0.8 ? 0 : 1, z: 7 }; } },
        ];
      }),
      ...[0, 1].map((i): Actor => ({ key: 'bug' + i, w: 46, h: 46, anchor: 'center', node: <Pic id={i ? 'ladybug' : 'butterfly'} size="lg" />, pose: (c) => ({ x: 860 - mod(c * (36 + i * 18) + i * 420, 940), y: 96 + i * 50 + Math.sin(c * 2 + i) * 22, z: 2 }) })),
    ],
  };
}

/* ---------- 아기 공룡 타기: 쿵쿵 산책 ---------- */
function dino(riders: string[]): Scene {
  let run = 0;
  const SKIN = '#8fd8bf', DARK = '#62b79a', BX = 372, GROUND = 462;
  const step = (c: number) => c * 3.1;
  /** 걸을 때마다 몸이 들썩 */
  const bob = (c: number, k: number) => -Math.abs(Math.sin(step(c))) * 11 * k - Math.sin(c * 1.6) * 2;
  const leg = (dx: number, off: number, back: boolean): Actor => ({
    key: 'leg' + dx, w: 74, h: 142, anchor: 'top', node: <Art w={74} h={142}><path d="M8 6H66L60 120Q60 138 37 138T12 120Z" fill={back ? DARK : SKIN} /><g fill="#fff">{[22, 37, 52].map((x) => <circle key={x} cx={x} cy="131" r="7" />)}</g></Art>,
    pose: (c, k) => { const s = Math.sin(step(c) + off); return { x: BX + dx, y: GROUND - 136 + bob(c, k) * 0.4 - Math.max(0, Math.cos(step(c) + off)) * 13 * k, r: s * 19 * k, z: back ? 6 : 10 }; },
  });
  const spine = (x: number, y: number, r: number, s = 1) => <path d="M-13 6L0 -20L13 6Z" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="#ff8fc7" stroke="#ff8fc7" stroke-width="5" stroke-linejoin="round" />;
  return {
    bg: 'linear-gradient(#ffd3b8, #ffe9d6 55%, #fff6df)', idle: 0.8,
    back: <><circle cx="120" cy="90" r="40" fill="#fff3b8" /><path d="M-10 420L170 250L330 420Z" fill="#e6c6e8" /><path d="M560 420L760 270L900 420Z" fill="#e6c6e8" /><path d="M-10 440Q200 370 420 410T810 390V500H-10Z" fill="#bfe3a0" /></>,
    step: (dt, k) => { run += dt * 150 * k; },
    actors: [
      { key: 'volcano', w: 240, h: 240, node: <Pic id="volcano" size="lg" />, pose: () => ({ x: 694, y: 424, z: 1, o: 0.85 }) },
      ...['heart', 'star', 'sparkheart', 'heart', 'star', 'twohearts'].map((pic, i): Actor => ({ key: 'pop' + i, w: 36, h: 36, anchor: 'center', node: <Pic id={pic} size="lg" />, pose: (c, k) => { const u = mod(c * 0.5 + i / 6, 1); return { x: 694 + (((i * 3) % 6) - 2.5) * 56 * u, y: 214 - 4 * u * (1 - u) * 130 + u * 70, s: 0.5 + u * 0.7, o: (u < 0.85 ? 1 : (1 - u) / 0.15) * k, z: 2 }; } })),
      { key: 'ground', w: 1700, h: 90, anchor: 'top', node: <Art w={1700} h={90}><rect y="8" width="1700" height="90" fill="#a5dd95" />{Array.from({ length: 17 }, (_, i) => <g key={i}><path d={`M${i * 100 + 6} 14q8-16 12 0q6-18 14 0`} stroke="#6fc06a" stroke-width="6" fill="none" stroke-linecap="round" /><ellipse cx={i * 100 + 66} cy={i % 2 ? 50 : 34} rx="20" ry="6" fill="#8fcf80" /></g>)}</Art>, pose: () => ({ x: 850 - mod(run, 200), y: 446, z: 4 }) },
      ...[['palm', 60, 210, 3], ['cactus', 420, 90, 3], ['palm', 700, 170, 3], ['hut', 960, 130, 3], ['palm', 1180, 230, 3]].map(([pic, wx, size, z], i): Actor => ({ key: 'side' + i, w: Number(size), h: Number(size), node: <Pic id={String(pic)} size="lg" />, pose: () => ({ x: mod(Number(wx) - run * 0.7, 1320) - 160, y: 456, z: Number(z) }) })),
      leg(-104, 2.4, true), leg(116, 0.6, true),
      { key: 'tail', w: 460, h: 170, anchor: 'center', node: <Art w={460} h={170}><path d="M240 34Q130 60 22 14Q8 10 14 26Q70 138 240 142Z" fill={SKIN} />{spine(64, 26, 12, 0.7)}{spine(116, 38, 8, 0.85)}{spine(170, 40, -4)}</Art>, pose: (c, k) => ({ x: BX - 142, y: 300 + bob(c, k), r: Math.sin(step(c) * 0.5) * (3 + 7 * k), z: 7 }) },
      { key: 'neck', w: 300, h: 300, node: <Art w={300} h={300}>{spine(100, 214, -76)}{spine(114, 160, -72)}{spine(132, 108, -62)}{spine(160, 62, -34, 0.9)}
        <path d="M96 300Q100 180 132 112Q150 50 212 46Q280 46 286 90Q286 124 234 126Q206 128 202 152Q196 230 190 262Q180 300 140 300Z" fill={SKIN} /><path d="M286 88Q286 124 234 126Q212 127 206 142Q218 112 286 88Z" fill="#c9f2e2" />
        <circle cx="216" cy="78" r="13" fill="#fff" /><circle cx="219" cy="79" r="8" fill="#2b2452" /><circle cx="222" cy="75" r="3" fill="#fff" /><circle cx="272" cy="76" r="3.5" fill={DARK} /><circle cx="232" cy="102" r="8" fill="#ff8fa8" opacity=".6" /><path d="M244 104Q262 108 276 96" stroke="#2f7a63" stroke-width="4" fill="none" stroke-linecap="round" />
        <g transform="translate(196 44)">{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={Math.cos(rad(r)) * 13} cy={Math.sin(rad(r)) * 13} r="9" fill="#ff8fc7" />)}<circle r="8" fill="#ffe27a" /></g></Art>, pose: (c, k) => ({ x: BX + 134, y: 346 + bob(c, k), r: Math.sin(step(c) * 0.5 + 0.8) * (2 + 5 * k) + 2, z: 8 }) },
      { key: 'body', w: 420, h: 360, node: <>
        <Part x={13} y={0} w={74} h={46} cls="rowfriends">{riders.map((ch) => <Rider key={ch} ch={ch} />)}</Part>
        <Art w={420} h={360}><path d="M20 254Q22 164 130 156H296Q398 166 400 262Q398 344 304 350H116Q22 342 20 254Z" fill={SKIN} /><path d="M84 326Q210 338 336 326Q326 350 304 350H116Q94 350 84 326Z" fill="#c9f2e2" />
          <path d="M104 146H316Q330 146 332 160L342 236Q210 262 78 236L88 160Q90 146 104 146Z" fill="#b48cff" /><path d="M80 226Q210 252 340 226L342 240Q210 266 78 240Z" fill="#ffd84d" />{[120, 165, 210, 255, 300].map((x, i) => <circle key={x} cx={x} cy={194 + (i % 2) * 6} r="10" fill={i % 2 ? '#fff' : '#ff8fc7'} />)}
          <g fill={DARK} opacity=".55"><circle cx="56" cy="250" r="12" /><circle cx="370" cy="262" r="12" /><circle cx="352" cy="292" r="8" /><circle cx="78" cy="286" r="8" /></g></Art></>, pose: (c, k) => ({ x: BX, y: 388 + bob(c, k), r: Math.sin(step(c)) * 1.2 * k, z: 9 }) },
      leg(-128, 0, false), leg(98, 3.0, false),
      // 뒤따라오는 꼬마 공룡
      { key: 'baby', w: 86, h: 86, node: <Pic id="trex" size="lg" />, pose: (c, k) => ({ x: 66, y: 478 - Math.abs(Math.sin(c * 4.6)) * 24 * k, sx: -1, r: Math.sin(c * 4.6) * 6 * k, z: 12 }) },
    ],
  };
}

/* ---------- 마법 양탄자: 별밤을 너울너울 ---------- */
function carpet(riders: string[]): Scene {
  const n = riders.length, STRIPS = 13, GAP = 40;
  let run = 0;
  /** 가로 자리 x에서 양탄자의 높이: 물결 + 오르내림 + 기울기 */
  const cloth = (x: number, c: number, k: number) => 344 + Math.sin(c * 2.7 - (x - 400) * 0.0135) * (5 + 17 * k) + Math.sin(c * 0.95) * (8 + 44 * k) - (x - 400) * Math.cos(c * 0.95) * 0.13 * k;
  const slope = (x: number, c: number, k: number) => deg(Math.atan((cloth(x + 6, c, k) - cloth(x - 6, c, k)) / 12));
  const Dome = ({ x, w, h }: { x: number; w: number; h: number }) => <><rect x={x - w / 2} y={260 - h} width={w} height={h} /><path d={`M${x - w * 0.62} ${262 - h}Q${x - w * 0.86} ${262 - h - w * 0.62} ${x} ${262 - h - w * 1.25}Q${x + w * 0.86} ${262 - h - w * 0.62} ${x + w * 0.62} ${262 - h}Z`} /><circle cx={x} cy={258 - h - w * 1.28} r={w * 0.09} /></>;
  return {
    bg: 'linear-gradient(#2b2470, #6a4cc0 60%, #e79ad8)', idle: 0.6,
    back: <>{Array.from({ length: 36 }, (_, i) => <circle key={i} cx={scatter(i).x * 800} cy={scatter(i).y * 330} r={1.5 + (i % 3)} fill="#fff" opacity=".85" />)}<path d="M150 36A52 52 0 1 0 192 122A42 42 0 1 1 150 36Z" fill="#fff3b8" /></>,
    step: (dt, k) => { run += dt * (22 + 230 * k); },
    actors: [
      // 멀리 지나가는 둥근 지붕 마을
      ...[0, 1].map((i): Actor => ({ key: 'town' + i, w: 760, h: 260, node: <Art w={760} h={260}><g fill="#4f3aa8"><Dome x={380} w={110} h={96} /><Dome x={270} w={62} h={70} /><Dome x={490} w={62} h={70} /><Dome x={120} w={76} h={44} /><Dome x={640} w={84} h={52} /><rect x="60" y="216" width="640" height="50" /></g><g fill="#ffe27a">{[120, 270, 350, 410, 490, 640].map((x) => <path key={x} d={`M${x - 8} 250V228a8 8 0 0116 0V250Z`} />)}</g></Art>, pose: () => ({ x: 1180 - mod(run * 0.35 + i * 800, 1600), y: 504, z: 1, o: 0.9 }) })),
      ...[0, 1, 2, 3].map((i): Actor => ({ key: 'cl' + i, w: 150 + (i % 2) * 60, h: 150 + (i % 2) * 60, anchor: 'center', node: <Pic id="cloud" size="lg" />, pose: () => ({ x: 960 - mod(run * (0.7 + (i % 2) * 0.5) + i * 300, 1140), y: [150, 430, 90, 470][i], z: i % 2 ? 12 : 2, o: i % 2 ? 0.75 : 0.45 }) })),
      ...Array.from({ length: STRIPS }, (_, j): Actor => {
        const x = 400 + (j - (STRIPS - 1) / 2) * GAP, end = j === 0 ? -1 : j === STRIPS - 1 ? 1 : 0;
        return { key: 'strip' + j, w: 48, h: 92, anchor: 'center', node: <Art w={48} h={92}>
          {end !== 0 && [10, 28, 46, 64, 82].map((y) => <path key={y} d={`M${24 + end * 20} ${y}q${end * 12} 3 ${end * 22} 0`} stroke="#ffd84d" stroke-width="7" stroke-linecap="round" fill="none" />)}
          <rect width="48" height="92" rx={end ? 6 : 0} fill={j % 2 ? '#ff6fae' : '#ff8fc7'} /><rect y="5" width="48" height="8" fill="#ffd84d" /><rect y="79" width="48" height="8" fill="#ffd84d" /><path d={j % 2 ? 'M24 28L38 46L24 64L10 46Z' : 'M24 36L32 46L24 56L16 46Z'} fill={j % 2 ? '#ffe27a' : '#b48cff'} /></Art>, pose: (c, k) => ({ x, y: cloth(x, c, k), r: slope(x, c, k), z: 5 }) };
      }),
      ...riders.map((ch, i): Actor => { const x = 400 + (i - (n - 1) / 2) * 112; return { key: ch, w: 116, h: 162, node: <Rider ch={ch} />, pose: (c, k) => ({ x, y: cloth(x, c, k) + 14, r: slope(x, c, k) * 0.7, z: 8 }) }; }),
      ...['glowstar', 'sparkles', 'star', 'glowstar', 'sparkles', 'star', 'glowstar'].map((pic, i): Actor => ({ key: 'dust' + i, w: 38, h: 38, anchor: 'center', node: <Pic id={pic} size="lg" />, pose: (c, k) => { const u = mod(c * 0.6 + i / 7, 1); return { x: 140 - u * 180, y: cloth(140, c - u * 0.5, k) + Math.sin(u * 8 + i) * 30, s: 1.1 - u * 0.6, r: u * 160, o: (1 - u) * (0.25 + 0.75 * k), z: 6 }; } })),
      { key: 'comet', w: 150, h: 50, anchor: 'center', node: <Art w={150} h={50}><path d="M30 14L146 24L30 36Z" fill="#fff3b8" opacity=".55" /><path d="M28 2L34 17L50 18L38 28L42 44L28 35L14 44L18 28L6 18L22 17Z" fill="#ffe27a" /></Art>, pose: (c) => { const u = mod(c * 0.16, 1) * 3; return { x: 860 - u * 460, y: 30 + u * 130, r: -16, o: u < 1 ? Math.sin(u * Math.PI) : 0, z: 1 }; } },
    ],
  };
}

/* ---------- 고래 분수: 물기둥을 타고 쑤욱 ---------- */
function whalespout(riders: string[]): Scene {
  const n = riders.length, TALL = 240, COLS = [-1, 0, 1];
  // 친구가 하나면 가운데, 둘이면 양쪽 물기둥에
  const order = n === 1 ? [1, 0, 2] : n === 2 ? [0, 2, 1] : [0, 1, 2];
  const sit = (col: number) => riders[order.indexOf(col)];
  const breathe = (c: number) => Math.sin(c * 1.5) * 4;
  const spout = (c: number, k: number, i: number) => { const h = 14 + k * (10 + 140 * (0.5 + 0.5 * Math.sin(c * 1.9 + i * 2.1))); return { x: 400 + COLS[i] * (152 + h * 0.12), base: 330 + Math.abs(COLS[i]) * 16 + breathe(c), h, r: COLS[i] * h * 0.028 }; };
  const Sea = ({ c }: { c: string }) => <Art w={1000} h={120}><path d={`M0 20${Array.from({ length: 10 }, () => 'q25 -20 50 0t50 0').join('')}V120H0Z`} fill={c} /></Art>;
  return {
    bg: 'linear-gradient(#a9dcff, #fdeaf6 78%)', idle: 0.8,
    back: <><circle cx="690" cy="78" r="40" fill="#ffe27a" /><g fill="#fff" opacity=".9"><ellipse cx="130" cy="96" rx="62" ry="20" /><circle cx="112" cy="82" r="24" /><circle cx="148" cy="78" r="28" /></g><rect y="392" width="800" height="110" fill="#8fdcff" /></>,
    actors: [
      { key: 'bow', w: 720, h: 360, node: <Art w={720} h={360}>{BOW.map((c, i) => <path key={c} d={`M${14 + i * 15} 360A${346 - i * 15} ${346 - i * 15} 0 0 1 ${706 - i * 15} 360`} stroke={c} stroke-width="15.5" fill="none" />)}</Art>, pose: (_c, k) => ({ x: 400, y: 404, o: k * 0.6, z: 1 }) },
      ...[0, 1].map((i): Actor => ({ key: 'dol' + i, w: 120, h: 120, anchor: 'center', node: <Pic id="dolphin" size="lg" />, pose: (c, k) => { const u = mod(c * 0.28 + i * 0.5, 1), v = clamp(u * 2.2), side = i ? 1 : -1; return { x: 400 + side * 322 + (0.5 - v) * 130, y: 500 - Math.sin(v * Math.PI) * 210 * k, r: (0.5 - v) * -80, z: 3 }; } })),
      { key: 'fluke', w: 190, h: 170, node: <Art w={190} h={170}><path d="M78 170Q84 112 70 84Q20 86 4 22Q60 14 94 58Q130 12 186 22Q172 86 120 84Q108 112 116 170Z" fill="#8f9cf0" /></Art>, pose: (c, k) => ({ x: 668, y: 470, r: 12 + Math.sin(c * 2.2) * (4 + 9 * k), z: 3 }) },
      { key: 'whale', w: 520, h: 190, node: <Art w={520} h={190}><path d="M10 190Q14 20 260 18Q506 20 510 190Z" fill="#9aa8ff" /><path d="M60 190Q84 128 260 126T460 190Z" fill="#e9ecff" />{[150, 205, 260, 315, 370].map((x) => <path key={x} d={`M${x} 190Q${260 + (x - 260) * 0.94} 160 ${260 + (x - 260) * 0.86} 138`} stroke="#c9d0ff" stroke-width="5" fill="none" />)}
        {[112, 408].map((x) => <g key={x}><circle cx={x} cy="106" r="16" fill="#2b2452" /><circle cx={x + 5} cy="100" r="5.5" fill="#fff" /></g>)}<circle cx="84" cy="134" r="15" fill="#ff8fc7" opacity=".65" /><circle cx="436" cy="134" r="15" fill="#ff8fc7" opacity=".65" /><path d="M176 108Q260 150 344 108" stroke="#5a5fc0" stroke-width="7" fill="none" stroke-linecap="round" /><path d="M96 62Q150 36 210 32" stroke="#fff" stroke-width="11" stroke-linecap="round" fill="none" opacity=".55" /></Art>, pose: (c) => ({ x: 400, y: 500 + breathe(c), z: 6 }) },
      ...COLS.flatMap((_, i): Actor[] => {
        const ch = sit(i), top = (c: number, k: number) => { const s = spout(c, k, i); return { x: s.x + Math.sin(rad(s.r)) * s.h, y: s.base - Math.cos(rad(s.r)) * s.h, r: s.r }; };
        return [
          { key: 'col' + i, w: 88, h: TALL, node: <Art w={88} h={TALL}><path d={`M22 ${TALL}Q30 120 6 0H82Q58 120 66 ${TALL}Z`} fill="#7fd0ff" /><path d={`M36 ${TALL}Q40 120 26 0H40Q48 120 46 ${TALL}ZM56 ${TALL}Q54 120 62 0H70Q58 120 60 ${TALL}Z`} fill="#fff" opacity=".75" /></Art>, pose: (c, k) => { const s = spout(c, k, i); return { x: s.x, y: s.base, r: s.r, sy: s.h / TALL, z: 7 }; } },
          { key: 'ring' + i, w: 148, h: 176, node: (ch || n > 0) ? <>
            <Art w={148} h={176}><ellipse cx="74" cy="138" rx="70" ry="24" fill={WAGON[i]} /><ellipse cx="74" cy="132" rx="42" ry="11" fill="#6b5aa0" opacity=".45" /></Art>
            {ch ? <Part x={16} y={9} w={68} h={80}><Rider ch={ch} /></Part> : <Part x={22} y={42} w={56} h={47}><Pal i={i + 3} /></Part>}
            <Art w={148} h={176}><path d="M4 138A70 24 0 0 0 144 138Q144 172 74 174T4 138Z" fill={WAGON[i]} /><path d="M4 138A70 24 0 0 0 144 138Q138 160 74 162T4 138Z" fill="#fff" opacity=".45" />{[36, 74, 112].map((x) => <circle key={x} cx={x} cy={x === 74 ? 168 : 163} r="5" fill="#fff" />)}</Art></> : <></>, pose: (c, k) => { const p = top(c, k); return { x: p.x, y: p.y + 22 + Math.sin(c * 5 + i) * 3 * k, r: p.r + Math.sin(c * 2.6 + i) * 5 * k, z: 9 }; } },
          { key: 'foam' + i, w: 150, h: 54, anchor: 'center', node: <Art w={150} h={54}><g fill="#fff"><circle cx="24" cy="30" r="20" /><circle cx="54" cy="24" r="22" /><circle cx="90" cy="25" r="23" /><circle cx="124" cy="31" r="20" /></g><g fill="#d6f1ff"><circle cx="38" cy="38" r="12" /><circle cx="74" cy="40" r="13" /><circle cx="110" cy="39" r="12" /></g></Art>, pose: (c, k) => { const p = top(c, k); return { x: p.x, y: p.y + 20, r: p.r, s: 0.72 + 0.3 * k + Math.sin(c * 7 + i) * 0.03, z: 10 }; } },
          ...[0, 1, 2, 3, 4].map((j): Actor => ({ key: `dr${i}${j}`, w: 18, h: 18, anchor: 'center', node: <Art w={20} h={20}><circle cx="10" cy="10" r="9" fill={j % 2 ? '#fff' : '#7fd0ff'} /></Art>, pose: (c, k) => { const u = mod(c * 0.85 + j / 5 + i * 0.13, 1), p = top(c, k), dir = j % 2 ? 1 : -1; return { x: p.x + dir * (46 + 74 * u), y: p.y + 6 - 60 * u + 230 * u * u, s: 1.1 - u * 0.4, o: k * (1 - u * 0.7), z: 11 }; } })),
        ];
      }),
      { key: 'sea1', w: 1000, h: 120, anchor: 'top', node: <Sea c="#6fc6f7" />, pose: (c) => ({ x: 450 - mod(c * 22, 100), y: 452, z: 14 }) },
      { key: 'sea2', w: 1000, h: 120, anchor: 'top', node: <Sea c="#8fdcff" />, pose: (c) => ({ x: 350 + mod(c * 30, 100), y: 474, z: 15 }) },
    ],
  };
}

/* ---------- 통통 접시: 기우뚱 도는 접시 위에서 춤추기 ---------- */
function disco(riders: string[]): Scene {
  const n = riders.length, CX = 400, CY = 356;
  const tilt = (c: number, k: number) => Math.sin(c * 1.25) * (1.5 + 10 * k);
  const up = (c: number, k: number) => Math.abs(Math.sin(c * 3.2)) * 22 * k;
  const plate = (c: number, k: number, z: number): Pose => ({ x: CX, y: CY - up(c, k), r: tilt(c, k), z });
  /** 접시 위의 자리(가운데에서 dx, dy)를 화면 자리로 */
  const on = (c: number, k: number, dx: number, dy: number) => { const a = rad(tilt(c, k)); return { x: CX + dx * Math.cos(a) - dy * Math.sin(a), y: CY - up(c, k) + dx * Math.sin(a) + dy * Math.cos(a) }; };
  const turn = (c: number) => c * 0.85;
  return {
    bg: 'linear-gradient(#4a35a0, #a466d8 65%, #ff9fd0)', idle: 0.4,
    back: <>{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={scatter(i).x * 800} cy={scatter(i).y * 380} r={5 + (i % 4) * 3} fill={['#ff8fc7', '#ffe27a', '#8fe0d0', '#9fd0ff'][i % 4]} opacity=".32" />)}<ellipse cx="400" cy="482" rx="270" ry="28" fill="#5a3fb0" /><ellipse cx="400" cy="474" rx="230" ry="22" fill="#7a5cd0" /></>,
    actors: [
      ...['#ff8fc7', '#ffe27a', '#8fe0d0', '#9fd0ff'].map((col, i): Actor => ({ key: 'beam' + i, w: 210, h: 560, anchor: 'top', node: <Art w={210} h={560}><path d="M97 0H113L210 560H0Z" fill={col} opacity=".5" /></Art>, pose: (c, k) => ({ x: 130 + i * 180, y: -14, r: Math.sin(c * 1.4 + i * 1.7) * (10 + 20 * k), o: 0.3 + 0.35 * k * (0.5 + 0.5 * Math.sin(c * 5 + i * 2)), z: 1 }) })),
      { key: 'mirror', w: 116, h: 116, anchor: 'center', node: <Pic id="mirrorball" size="lg" />, pose: (c, k) => ({ x: 400, y: 62, r: Math.sin(c * 1.8) * (4 + 8 * k), s: 1 + Math.sin(c * 6.4) * 0.04 * k, z: 2 }) },
      ...[0, 1].map((i): Actor => ({ key: 'spk' + i, w: 104, h: 170, node: <Art w={104} h={170}><rect width="104" height="170" rx="20" fill="#3b2f7a" /><circle cx="52" cy="46" r="26" fill="#ff8fc7" /><circle cx="52" cy="46" r="11" fill="#3b2f7a" /><circle cx="52" cy="116" r="38" fill="#ffd84d" /><circle cx="52" cy="116" r="17" fill="#3b2f7a" /></Art>, pose: (c, k) => { const b = Math.abs(Math.sin(c * 6.4)) * k; return { x: i ? 734 : 66, y: 484, sx: 1 + b * 0.05, sy: 1 + b * 0.08, z: 3 }; } })),
      { key: 'spring', w: 120, h: 100, node: <Art w={120} h={100}><path d="M20 96L100 82L20 66L100 50L20 34L100 18L40 4" stroke="#ffd84d" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" /></Art>, pose: (c, k) => ({ x: 400, y: 478, sy: 0.62 + up(c, k) / 100, z: 3 }) },
      { key: 'bowl', w: 660, h: 220, anchor: 'center', node: <Art w={660} h={220}><ellipse cx="330" cy="82" rx="324" ry="74" fill="#ffd0e8" /><ellipse cx="330" cy="90" rx="306" ry="66" fill="#d977b5" /><ellipse cx="330" cy="112" rx="276" ry="54" fill="#ffe3f1" /><ellipse cx="330" cy="112" rx="180" ry="34" fill="#fff" /><ellipse cx="330" cy="112" rx="92" ry="17" fill="#ffc2e0" /></Art>, pose: (c, k) => plate(c, k, 4) },
      ...Array.from({ length: 6 }, (_, i): Actor => ({ key: 'dot' + i, w: 58, h: 20, anchor: 'center', node: <Art w={58} h={20}><ellipse cx="29" cy="10" rx="28" ry="9" fill={WAGON[i % 4]} /></Art>, pose: (c, k) => { const a = turn(c) + ((i + 0.5) * TAU) / 6; return { ...on(c, k, Math.cos(a) * 224, 2 + Math.sin(a) * 42), r: tilt(c, k), z: 5 }; } })),
      ...riders.map((ch, i): Actor => ({ key: ch, w: 110, h: 154, node: <Rider ch={ch} />, pose: (c, k) => {
        const a = turn(c) + (i * TAU) / n, sn = Math.sin(a), hop = Math.abs(Math.sin(c * 3.2 + 0.5 + i * 0.7)) * (4 + 54 * k), p = on(c, k, Math.cos(a) * 214, 4 + sn * 38);
        return { x: p.x, y: p.y - hop, r: tilt(c, k) * 0.6 + Math.sin(c * 3.2 + i * 1.4) * 10 * k, s: 0.95 + 0.08 * sn, z: 30 + Math.round(sn * 20) };
      } })),
      { key: 'rim', w: 660, h: 220, anchor: 'center', node: <Art w={660} h={220}><path d="M6 82A324 74 0 0 0 654 82Q640 160 560 178Q330 222 100 178Q20 160 6 82Z" fill="#ff8fc7" /><path d="M6 82A324 74 0 0 0 654 82" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" /><path d="M60 158Q330 230 600 158" stroke="#d6569c" stroke-width="7" fill="none" opacity=".6" /></Art>, pose: (c, k) => plate(c, k, 60) },
      // 테두리 전구가 돌아서 접시가 도는 것처럼 보인다
      ...Array.from({ length: 14 }, (_, i): Actor => ({ key: 'lamp' + i, w: 26, h: 26, anchor: 'center', node: <Art w={26} h={26}><circle cx="13" cy="13" r="12" fill={['#ffe27a', '#fff', '#8fe0d0'][i % 3]} /></Art>, pose: (c, k) => { const a = turn(c) + (i * TAU) / 14, sn = Math.sin(a); return { ...on(c, k, Math.cos(a) * 300, -28 + sn * 74 + 30), sx: Math.max(0.25, sn), o: sn > 0.04 ? 1 : 0, z: 61 }; } })),
      ...['sparkheart', 'star', 'twohearts', 'glowstar'].map((pic, i): Actor => ({ key: 'note' + i, w: 44, h: 44, anchor: 'center', node: <Pic id={pic} size="lg" />, pose: (c, k) => { const u = mod(c * 0.4 + i / 4, 1), s = i % 2 ? 1 : -1; return { x: 400 + s * (330 - u * 60) + Math.sin(u * 9) * 16, y: 320 - u * 250, s: 0.7 + u * 0.4, r: Math.sin(u * 9) * 16, o: Math.sin(u * Math.PI) * k, z: 62 }; } })),
    ],
  };
}

/* ---------- 무지개 고리: 왔다 갔다 하다가 한 바퀴 빙글! ---------- */
const LOOP = track([[0, 0], [0.4, 0], [1.2, -42], [2.2, 78], [3.3, -112], [4.5, 142], [5.8, -166], [7.2, 180], [8.3, 555], [9.3, 915], [10.2, 1062], [10.7, 1080]]);
function loopring(riders: string[]): Scene {
  const n = riders.length, CX = 400, CY = 244, R = 162;
  const bulbs = (odd: number) => <Art w={440} h={440}>{Array.from({ length: 12 }, (_, i) => { const a = ((i * 2 + odd) * TAU) / 24; return <circle key={i} cx={220 + Math.cos(a) * 209} cy={220 + Math.sin(a) * 209} r="6.5" fill={odd ? '#fff' : '#ffe27a'} />; })}</Art>;
  return {
    bg: 'linear-gradient(#c9b8ff, #ffe0f0 75%)', idle: 0.9,
    back: <><Hills /><path d="M214 330L128 484M586 330L672 484" stroke="#8f6be0" stroke-width="22" stroke-linecap="round" /><path d="M170 408L232 360M630 408L568 360" stroke="#b79bff" stroke-width="11" stroke-linecap="round" />
      <circle cx={CX} cy={CY} r="209" fill="none" stroke="#8f6be0" stroke-width="20" />{BOW.map((c, i) => <circle key={c} cx={CX} cy={CY} r={196 - i * 5.8} fill="none" stroke={c} stroke-width="6.4" />)}<circle cx={CX} cy={CY} r={R + 1} fill="none" stroke="#fff" stroke-width="5" />
      <rect x="250" y="446" width="300" height="42" rx="20" fill="#ff8fc7" /><path d="M272 458H528" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7" /></>,
    actors: [
      ...[0, 1].map((odd): Actor => ({ key: 'bulb' + odd, w: 440, h: 440, anchor: 'center', node: bulbs(odd), pose: (c) => ({ x: CX, y: CY, o: Math.sin(c * 3.4) > 0 === !!odd ? 1 : 0.35, z: 2 }) })),
      { key: 'hub', w: 96, h: 96, anchor: 'center', node: <Pic id="glowstar" size="lg" />, pose: (c, k, t) => ({ x: CX, y: CY, r: -LOOP(t) * 0.5 + Math.sin(c) * 8, s: 0.8 + Math.sin(c * 3) * 0.05 + 0.12 * k, o: 0.9, z: 2 }) },
      ...riders.map((ch, i): Actor => ({ key: ch, w: 80, h: 114, node: <Cart ch={ch} c={WAGON[i % 4]} />, pose: (c, k, t) => { const a = LOOP(t) + Math.sin(c * 1.4) * 5 * (1 - k) + (i - (n - 1) / 2) * 29; return { x: CX + Math.sin(rad(a)) * R, y: CY + Math.cos(rad(a)) * R, r: -a, z: 6 + i }; } })),
    ],
  };
}

/* ---------- 꼬마 비행기: 무지개 연기를 그리며 공중제비 ---------- */
function planes(riders: string[]): Scene {
  const n = riders.length, SPIN = 1.7, RAD = 96;
  const COL: [string, string][] = [['#ff8fc7', '#d6569c'], ['#ffc85c', '#e59a2b'], ['#8fb8ff', '#5f86e0']];
  let run = 0;
  const speed = (k: number) => 40 + 300 * k;
  const xOf = (i: number) => 400 + ((n - 1) / 2 - i) * 218;
  /** 비행기 i의 자리. 다 같이 나란히 공중제비를 세 번 돈다 (따로 돌면 서로 겹친다) */
  const fly = (i: number, c: number, k: number, t: number) => {
    const s = [1.8, 4.4, 7.7].map((b) => (t - b - i * 0.1) / SPIN).find((u) => u > 0 && u < 1) ?? 0;
    const a = TAU * s * s * (3 - 2 * s), y0 = 336 + Math.sin(c * 1.3 + i * 1.4) * (9 + 12 * k);
    return { x: xOf(i) + Math.sin(a) * RAD, y: y0 - (1 - Math.cos(a)) * RAD, r: -deg(a) + (s ? 0 : Math.cos(c * 1.3 + i * 1.4) * -5 * k) };
  };
  const PUFFS = 8;
  return {
    bg: 'linear-gradient(#9fd4ff, #e6f4ff 70%, #fff3fa)', idle: 0.7,
    back: <><circle cx="112" cy="84" r="42" fill="#ffe27a" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M112 28V14" transform={`rotate(${i * 30} 112 84)`} stroke="#ffe27a" stroke-width="7" stroke-linecap="round" />)}</>,
    step: (dt, k) => { run += dt * speed(k); },
    actors: [
      ...[0, 1, 2, 3, 4].map((i): Actor => ({ key: 'cl' + i, w: 150 + (i % 3) * 40, h: 150 + (i % 3) * 40, anchor: 'center', node: <Pic id="cloud" size="lg" />, pose: () => ({ x: 960 - mod(run * (0.35 + (i % 3) * 0.25) + i * 250, 1160), y: [120, 250, 70, 210, 160][i], z: 2, o: 0.75 }) })),
      { key: 'land', w: 1600, h: 80, anchor: 'top', node: <Art w={1600} h={80}><path d={`M0 30${[0, 1, 2, 3].map(() => 'q100 -36 200 0t200 0').join('')}V80H0Z`} fill="#a5dd95" /></Art>, pose: () => ({ x: 800 - mod(run * 0.6, 400), y: 442, z: 3 }) },
      ...[['tree', 40, 70], ['house', 320, 76], ['tree', 520, 60], ['ferris', 760, 100], ['castle', 1060, 96], ['tree', 1240, 74]].map(([pic, wx, size], i): Actor => ({ key: 'low' + i, w: Number(size), h: Number(size), node: <Pic id={String(pic)} size="lg" />, pose: () => ({ x: mod(Number(wx) - run * 0.6, 1360) - 120, y: 482, z: 4 }) })),
      // 지나온 자리에 무지개 연기가 남는다
      ...riders.flatMap((_, i) => Array.from({ length: PUFFS }, (_, j): Actor => ({ key: `puff${i}-${j}`, w: 40, h: 40, anchor: 'center', node: <Art w={40} h={40}><circle cx="20" cy="20" r="19" fill={BOW[j % 6]} /></Art>, pose: (c, k, t) => { const ago = 0.05 + j * 0.075, p = fly(i, c - ago * 1.5, k, Math.max(0, t - ago)), a = rad(p.r); return { x: p.x - Math.cos(a) * 88 - speed(k) * ago * 0.7, y: p.y + 12 - Math.sin(a) * 88, s: 0.62 + j * 0.09, o: k * (1 - j / (PUFFS + 1)) * 0.85, z: 6 }; } }))),
      ...riders.flatMap((ch, i): Actor[] => {
        const [c1, c2] = COL[i % 3];
        return [
          { key: 'prop' + i, w: 18, h: 86, anchor: 'center', node: <Art w={18} h={86}><ellipse cx="9" cy="22" rx="7" ry="21" fill="#8f6be0" /><ellipse cx="9" cy="64" rx="7" ry="21" fill="#a98cf0" /><circle cx="9" cy="43" r="8" fill="#ffd84d" /></Art>, pose: (c, k, t) => { const p = fly(i, c, k, t), a = rad(p.r); return { x: p.x + Math.cos(a) * 101 - Math.sin(a) * 24, y: p.y + Math.sin(a) * 101 + Math.cos(a) * 24, r: p.r, sy: Math.cos(c * 11 + i) || 0.05, z: 10 }; } },
          { key: ch, w: 210, h: 190, anchor: 'center', node: <>
            <Art w={210} h={190}><path d="M22 102L10 52Q8 44 18 44H34Q42 44 46 52L70 100Z" fill={c2} /></Art>
            <Part x={27} y={-4} w={45} h={70}><Rider ch={ch} /></Part>
            <Art w={210} h={190}><path d="M12 104Q12 92 28 92H150Q196 94 200 120Q196 148 150 152H78Q18 146 12 104Z" fill={c1} /><path d="M20 124Q34 146 78 152H150Q190 148 199 126Q160 138 110 138T20 124Z" fill={c2} opacity=".55" /><path d="M58 92H140Q138 80 122 80H76Q60 80 58 92Z" fill="#fff" opacity=".75" />
              <path d="M66 122H140Q152 122 146 132L132 160Q128 168 118 168H88Q78 168 74 160L62 134Q58 122 66 122Z" fill={c2} /><path d="M74 130H136" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7" /><circle cx="170" cy="116" r="9" fill="#fff" /><path d="M106 154l-10-9a6 6 0 0110-8a6 6 0 0110 8Z" fill="#fff" /></Art></>, pose: (c, k, t) => ({ ...fly(i, c, k, t), z: 9 }) },
        ];
      }),
    ],
  };
}

export const FUN_RIDES: Record<string, (riders: string[]) => Scene> = { seesaw, ballpit, swanboat, frogride, dino, carpet, whalespout, disco, loopring, planes };
