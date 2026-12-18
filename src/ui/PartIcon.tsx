// 부위 그림: "민트 꼬리"를 글 대신 민트색 꼬리 그림으로 보여 준다 (글을 못 읽는 아이용)
import type { Part } from '../characters/items';

const SHAPES: Record<Part, (f: string) => string> = {
  hair: (f) => `<path d="M12 30Q10 6 30 6Q50 6 48 30Q52 46 48 56L12 56Q8 46 12 30Z" fill="${f}"/><circle cx="30" cy="31" r="13" fill="#ffe1cc"/><path d="M17 29Q19 14 30 14Q41 14 43 29Q36 21 30 23Q24 21 17 29Z" fill="${f}"/><circle cx="25" cy="33" r="1.8" fill="#2b2452"/><circle cx="35" cy="33" r="1.8" fill="#2b2452"/>`,
  tail: (f) => `<path d="M23 2Q17 26 27 40L33 40Q43 26 37 2Z" fill="${f}"/><path d="M30 36Q14 40 5 57Q22 55 30 46Q38 55 55 57Q46 40 30 36Z" fill="${f}"/><path d="M25 12q5 5 10 0M25 22q5 5 10 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`,
  top: (f) => `<path d="M18 8L6 20L13 28L18 24L18 54L42 54L42 24L47 28L54 20L42 8Q30 16 18 8Z" fill="${f}"/>`,
  dress: (f) => `<path d="M23 5Q30 10 37 5L41 20L53 54Q30 60 7 54L19 20Z" fill="${f}"/><path d="M14 46Q30 52 46 46" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>`,
  mane: (f) => `<path d="M18 4Q46 2 42 20Q54 30 40 40Q48 54 30 57Q34 44 27 38Q12 30 22 20Q10 14 18 4Z" fill="${f}"/>`,
  horn: (f) => `<path d="M21 57L30 3L39 57Z" fill="${f}"/><path d="M24 44L37 40M26 32L35 29M28 20L33 18" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
  wing: (f) => `<ellipse cx="19" cy="28" rx="13" ry="24" transform="rotate(-24 19 28)" fill="${f}"/><ellipse cx="41" cy="28" rx="13" ry="24" transform="rotate(24 41 28)" fill="${f}"/>`,
  fur: (f) => `<path d="M10 22L14 4L26 14Z M50 22L46 4L34 14Z" fill="${f}"/><circle cx="30" cy="34" r="22" fill="${f}"/><circle cx="23" cy="32" r="2.5" fill="#2b2452"/><circle cx="37" cy="32" r="2.5" fill="#2b2452"/><ellipse cx="30" cy="40" rx="4" ry="3" fill="#ff8fb1"/>`,
  scarf: (f) => `<path d="M6 16Q30 30 54 16L54 30Q30 44 6 30Z" fill="${f}"/><rect x="36" y="32" width="12" height="26" rx="4" fill="${f}"/>`,
  apron: (f) => `<path d="M16 12L44 12L48 56L12 56Z" fill="${f}"/><path d="M16 12Q30 2 44 12" stroke="${f}" stroke-width="4" fill="none"/><circle cx="30" cy="34" r="6" fill="#fff" opacity=".8"/>`,
  cape: (f) => `<path d="M18 5Q30 1 42 5L57 55Q30 61 3 55Z" fill="${f}"/><circle cx="30" cy="9" r="4" fill="#ffd23d"/>`,
};

let seq = 0;
/** value: '#rrggbb' 또는 'grad:색1,색2,…' 형태의 그라데이션 색 목록 */
export function PartIcon({ part, value, size = 56 }: { part: Part; value: string; size?: number }) {
  let fill = value, defs = '';
  if (value.startsWith('stops:')) {
    const id = `pi${++seq}`;
    const stops = value.slice(6).split(',');
    defs = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
    fill = `url(#${id})`;
  }
  return (
    <svg class="part-icon" viewBox="0 0 60 60" width={size} height={size} aria-hidden="true" style="overflow:visible"
      dangerouslySetInnerHTML={{ __html: `${defs}<g stroke="#cdbdf0" stroke-width="1.6" paint-order="stroke">${SHAPES[part](fill)}</g>` }} />
  );
}
