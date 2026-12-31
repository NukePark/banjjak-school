// 놀이 기구 장면을 만드는 공통 도구 (장면 크기 800×500)
// 움직이는 것(친구·칸)은 배우(Actor)로 두고, 매 프레임 자리만 바꾼다.
import type { ComponentChildren, VNode } from 'preact';
import { charById } from '../characters';
import { state } from '../core/store';
import { Pic } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';

/** 자리: x·y(장면 좌표), r(도), s(크기), sx·sy(가로·세로로만 늘리기), z(앞뒤), o(투명도) */
export interface Pose { x: number; y: number; r?: number; s?: number; sx?: number; sy?: number; z?: number; o?: number }
/** pose(c, k, t): c = 흐르는 시계(타는 동안 빨라진다), k = 0 쉬는 중 ~ 1 타는 중, t = 출발하고 지난 초(쉬는 중에는 0) */
export interface Actor { key: string; w: number; h: number; node: VNode; anchor?: 'bottom' | 'top' | 'center'; pose: (c: number, k: number, t: number) => Pose }
/** step: 배우 자리를 정하기 전에 프레임마다 한 번 (부딪히기·달린 거리처럼 쌓이는 것) */
export interface Scene { bg: string; back?: ComponentChildren; front?: ComponentChildren; actors: Actor[]; idle?: number; step?: (dt: number, k: number, t: number) => void }

export const Rider = ({ ch }: { ch: string }) => <CharacterView ch={ch} outfit={state.value.eq[ch]} />;
export const TAU = Math.PI * 2;

/** 배우 안의 작은 칸 (%, 배우 크기 기준) */
export const Part = ({ x, y, w, h, cls = '', children }: { x: number; y: number; w: number; h: number; cls?: string; children: ComponentChildren }) => (
  <span class={`ridepart ${cls}`} style={`left:${x}%;top:${y}%;width:${w}%;height:${h}%`}>{children}</span>
);
/** 배우 크기에 꽉 차는 그림 (w×h는 배우 크기와 같게) */
export const Art = ({ w, h, children }: { w: number; h: number; children: ComponentChildren }) => (
  <svg class="rideart" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">{children}</svg>
);
/** 동그란 창에 얼굴이 가운데 오게 (친구마다 얼굴 자리가 다르다) */
export const Face = ({ ch }: { ch: string }) => {
  const f = charById(ch).anchors.face;
  return <span class="portface" style={`left:${50 - (f.x / 300) * 190}%;top:${44 - (f.y / 300) * 190}%`}><Rider ch={ch} /></span>;
};
/** 같이 탈 친구가 모자랄 때 대신 타는 동물들 */
const PALS = ['bear', 'rabbit', 'panda', 'frog', 'koala', 'tiger'];
export const Pal = ({ i }: { i: number }) => <Pic id={PALS[i % PALS.length]} size="lg" />;

/** 시각표 [초, 값]을 부드럽게 잇는다 (값이 넘치지 않는 3차 곡선) */
export function track(keys: [number, number][]) {
  const d = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0]));
  const m = keys.map((_, i) => (i === 0 || i === keys.length - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (t: number) => {
    if (t <= keys[0][0]) return keys[0][1];
    const i = keys.findIndex((k) => t < k[0]) - 1;
    if (i < 0) return keys[keys.length - 1][1];
    const [t0, a] = keys[i], [t1, b] = keys[i + 1], h = t1 - t0, u = (t - t0) / h;
    return a * (1 + 2 * u) * (1 - u) ** 2 + m[i] * h * u * (1 - u) ** 2 + b * u * u * (3 - 2 * u) + m[i + 1] * h * u * u * (u - 1);
  };
}

/** SVG 길을 따라가는 점. u = 0~1 (길 전체), 접선 각도도 돌려준다 */
export function pathWalker(d: string) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const L = p.getTotalLength();
  const at = (u: number) => p.getPointAtLength((((u % 1) + 1) % 1) * L);
  return (u: number) => {
    const a = at(u), b = at(u + 4 / L);
    return { x: a.x, y: a.y, r: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  };
}

export const Hills = () => (
  <>
    <circle cx="700" cy="80" r="42" fill="#ffe27a" /><g fill="#fff" opacity=".9"><ellipse cx="150" cy="80" rx="60" ry="20" /><circle cx="135" cy="68" r="24" /><circle cx="168" cy="64" r="28" /><ellipse cx="520" cy="60" rx="48" ry="16" /><circle cx="512" cy="50" r="20" /></g>
    <path d="M0 360Q200 270 420 350T800 330V500H0Z" fill="#c4ebb0" /><path d="M0 420Q260 370 520 420T800 405V500H0Z" fill="#a5dd95" />
  </>
);
/** 고르게 흩어진 별자리 (줄지어 보이지 않게) */
export const scatter = (i: number) => ({ x: (0.5 + i * 0.7548776662) % 1, y: (0.5 + i * 0.569840291) % 1 });
export const WAGON = ['#ff8fc7', '#b48cff', '#7fc4ff', '#ffc85c'];
export const Cart = ({ ch, c }: { ch: string; c: string }) => (
  <span class="cart"><Rider ch={ch} />
    <svg viewBox="0 0 100 60" aria-hidden="true"><path d="M4 6H96L90 46Q89 50 84 50H16Q11 50 10 46Z" fill={c} /><path d="M4 6H96L95 16H5Z" fill="#fff" opacity=".7" /><circle cx="28" cy="50" r="9" fill="#5a4a8a" /><circle cx="72" cy="50" r="9" fill="#5a4a8a" /><circle cx="28" cy="50" r="3.5" fill="#fff" /><circle cx="72" cy="50" r="3.5" fill="#fff" /></svg></span>
);
/** 무지개 색 */
export const BOW = ['#ff7fa8', '#ffb35c', '#ffe066', '#7ddc94', '#6fc6ff', '#b48cff'];
export const deg = (rad: number) => (rad * 180) / Math.PI;
export const mod = (a: number, b: number) => ((a % b) + b) % b;
/** 꽃줄 (놀이공원 위쪽 장식) */
export const Bunting = ({ y = 18 }: { y?: number }) => (
  <>
    <path d={`M-10 ${y}Q200 ${y + 46} 400 ${y + 8}T810 ${y}`} stroke="#fff" stroke-width="4" fill="none" />
    {Array.from({ length: 15 }, (_, i) => {
      const x = 14 + i * 54, dip = x < 400 ? Math.sin((x / 400) * Math.PI) * 24 + (x / 400) * 8 : 8 - Math.sin(((x - 400) / 400) * Math.PI) * 18;
      return <path key={i} d={`M${x - 16} ${y + dip}h32l-16 30Z`} fill={WAGON[i % 4]} />;
    })}
  </>
);
