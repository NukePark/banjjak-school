// 숫자 그림 도우미: 물고기 세기, 백·십·낱개 블록, 헷갈리기 쉬운 보기
import { placeText } from '../core/korean';
import { randInt, shuffle } from '../core/random';

/* ---------- 그림 ---------- */

const FISH_COLORS = ['#ff9f43', '#ff6f9c', '#5fb0ff', '#9b7ff0', '#33c597'];
const Fish = ({ c }: { c: string }) => (
  <svg class="fish" viewBox="0 0 60 40" aria-hidden="true">
    <path d="M6 20Q22 2 42 14L56 4L53 20L56 36L42 26Q22 38 6 20Z" fill={c} />
    <path d="M30 11L35 20L30 29" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7" />
    <circle cx="16" cy="17" r="3.2" fill="#2b2452" />
    <circle cx="17" cy="16" r="1" fill="#fff" />
  </svg>
);
/** 물고기 n마리 (5마리씩 색을 바꿔 세기 쉽게) */
export const Pond = ({ n }: { n: number }) => (
  <div class="pond" aria-label={`물고기 ${n}마리`}>
    {Array.from({ length: n }, (_, k) => <Fish key={k} c={FISH_COLORS[Math.floor(k / 5) % 5]} />)}
  </div>
);

/** 백 판·십 막대·낱개 블록 */
export function Blocks({ n }: { n: number }) {
  const c = 14, h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
  const rects: preact.JSX.Element[] = [];
  let x = 0, key = 0;
  const cell = (px: number, py: number, col: string) => rects.push(<rect key={key++} x={px} y={py} width={c - 2} height={c - 2} rx="3" fill={col} />);
  for (let k = 0; k < h; k++) { for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) cell(x + i * c, j * c, '#ff8fb1'); x += 10 * c + 14; }
  for (let k = 0; k < t; k++) { for (let j = 0; j < 10; j++) cell(x, j * c, '#4fc0d8'); x += c + 8; }
  if (o) { for (let j = 0; j < o; j++) cell(x, (9 - j) * c, '#ffc83d'); x += c; }
  return (
    <svg class="blocks" viewBox={`-4 -4 ${Math.max(x, c) + 8} ${10 * c + 8}`} aria-label={placeText(n)}>
      {rects}
    </svg>
  );
}

/** 헷갈리기 쉬운 보기 (±1, ±10, 자리 바꾼 수) */
export function numChoices(n: number, lo: number, hi: number, k = 4): number[] {
  const set = new Set([n]);
  const rev = n >= 10 && n < 100 && n % 10 ? (n % 10) * 10 + Math.floor(n / 10) : -1;
  for (const c of shuffle([n + 1, n - 1, n + 10, n - 10, rev, n + 2, n - 2, n + 100, n - 100])) {
    if (set.size >= k) break;
    if (c > 0 && c !== n && c >= lo - 10 && c <= hi + 10 && c < 1000) set.add(c);
  }
  let g = 0;
  while (set.size < k && g++ < 200) set.add(randInt(lo, hi));
  return shuffle([...set]);
}

