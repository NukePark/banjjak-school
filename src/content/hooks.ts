// 기억 그림: 글자 모양이 그대로 그림의 일부가 되는 그림 (ㄱ = 기린의 목, C = 웅크린 고양이).
// 글자 획(play/writing/strokes.ts)을 굵은 관처럼 그리고, 그 뒤(back)와 앞(front)에 장식을 얹는다.
// 그래서 글자 모양은 늘 정확하고, 그림은 글자와 같은 100×100 칸에 그린다(위로 12, 옆으로 8까지는 나가도 된다).
// 모두 이 앱을 위해 새로 그린 것이다. 점검: npx tsx scripts/hook-check.ts → .cache/hook-shots/*.png
import { JAMO_STROKES, LOWER_STROKES, UPPER_STROKES } from '../play/writing/strokes';

export interface Hook {
  /** 그림이 나타내는 낱말: 한글은 그 낱말, 영어는 영어 낱말 */
  word: string;
  /** 획의 색 (획마다 다르면 배열) */
  tube: string | string[];
  /** 글자 획을 다르게 그릴 때 (화면 글꼴과 쓰기 획의 모양이 다른 ㅈ·ㅊ) */
  strokes?: string[];
  back?: string;
  front?: string;
  /** 그림 전체를 옮기고 줄이기 (큰 글자 그림을 작은 글자에 다시 쓸 때) */
  fit?: string;
}

const INK = '#4a3a6b';
/* ---------- 그리는 도구 ---------- */
const c = (x: number, y: number, r: number, fill: string, w = 2.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
const o = (x: number, y: number, rx: number, ry: number, fill: string, w = 2.4, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
const p = (d: string, fill: string, w = 2.4) => `<path d="${d}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`;
const l = (d: string, color = INK, w = 2.4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye = (x: number, y: number, r = 2.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.36}" fill="#fff"/>`;
const eyes = (x1: number, x2: number, y: number, r = 2.6) => eye(x1, y, r) + eye(x2, y, r);
const smile = (x: number, y: number, w = 5) => l(`M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}`, INK, 2);
const blush = (x1: number, x2: number, y: number) => o(x1, y, 3, 2, '#ff9db8', 0) + o(x2, y, 3, 2, '#ff9db8', 0);
const leaf = (x: number, y: number, rot = 0, fill = '#5fcf7a') => `<g transform="translate(${x} ${y}) rotate(${rot})">${p('M0 0 Q8 -9 18 -4 Q12 6 0 0Z', fill, 2)}</g>`;
/** 동글동글한 얼굴 하나 */
const face = (x: number, y: number, r: number, fill: string, k = 1) => c(x, y, r, fill) + eyes(x - r * 0.38, x + r * 0.38, y - r * 0.02, 2.2 * k) + smile(x, y + r * 0.36, r * 0.26) + blush(x - r * 0.62, x + r * 0.62, y + r * 0.34);
const drop = (x: number, y: number, s = 1) => `<path d="M${x} ${y} q${4 * s} ${6 * s} 0 ${9 * s} q${-4 * s} ${-3 * s} 0 ${-9 * s}Z" fill="#6cc7ff"/>`;
const note = (x: number, y: number, color = '#8f6bf2') => `<g fill="${color}"><ellipse cx="${x}" cy="${y}" rx="4" ry="3"/><rect x="${x + 2.4}" y="${y - 13}" width="2.2" height="13"/><path d="M${x + 2.4} ${y - 13} q8 1 7 8 q-2 -4 -7 -4Z"/></g>`;
const kiwi = (x: number, y: number, r: number) => c(x, y, r, '#b98a55') + c(x, y, r * 0.78, '#8fd14f', 0) + c(x, y, r * 0.28, '#f3ffd6', 0) + Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<circle cx="${(x + Math.cos(a) * r * 0.48).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.48).toFixed(1)}" r="1" fill="${INK}"/>`; }).join('');
const peanut = (x: number, y: number, rot: number) => `<g transform="translate(${x} ${y}) rotate(${rot})">${p('M-11 0 C-11 -8 -3 -8 0 -5 C4 -9 12 -8 12 0 C12 8 4 9 0 5 C-3 8 -11 8 -11 0Z', '#efc27e')}${eyes(4, 9, -1, 1.5)}${l('M-7 -2 L-5 2 M-3 -1 L-2 2', '#b98a45', 1.4)}</g>`;
const grape = (pts: [number, number][], r = 5.6) => pts.map(([x, y]) => c(x, y, r, '#a06be8', 2) + `<circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.3" fill="#e6d3ff"/>`).join('');
const crown = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-14 0 L-16 -14 L-7 -7 L0 -17 L7 -7 L16 -14 L14 0Z', '#ffcf3d')}<circle cx="0" cy="-4" r="2.4" fill="#ff6fa8"/></g>`;

/* ---------- 한글 자음 ---------- */

const CONS_HOOKS: Record<string, Hook> = {
  ㄱ: {
    word: '기린', tube: '#ffd257',
    back: l('M58 22 V8 M68 22 V6', '#c98b3a', 4) + c(58, 7, 3.4, '#8a5a2b', 2) + c(68, 5, 3.4, '#8a5a2b', 2) + o(84, 20, 9, 4.6, '#ffd257', 2.4, -28) + p('M52 96 Q58 84 64 92 Q72 80 80 92 Q88 84 94 96Z', '#8fdc8f'),
    front: eye(42, 23.5, 3) + l('M21 30 Q26 33 31 31', INK, 2) + c(22, 24, 1.3, INK, 0) + [[74, 40, 4], [72, 54, 3.6], [76, 66, 4], [56, 27, 3]].map(([x, y, r]) => c(x, y, r, '#d8923a', 0)).join(''),
  },
  ㄴ: {
    word: '너구리', tube: '#b7a1c9',
    back: p('M16 14 L14 -2 L27 5Z', '#8d76a6') + p('M41 14 L43 -2 L30 5Z', '#8d76a6'),
    front: l('M56 68.5 V79.5', '#6d568a', 5) + l('M67 68.5 V79.5', '#6d568a', 5) + c(28, 16, 15, '#cdbbe0') + o(21, 16, 6, 5, '#6d568a', 0, 20) + o(35, 16, 6, 5, '#6d568a', 0, -20) + `<circle cx="21.5" cy="16" r="2.6" fill="#fff"/><circle cx="34.5" cy="16" r="2.6" fill="#fff"/>` + eye(21.8, 16, 1.7) + eye(34.2, 16, 1.7) + o(28, 22, 2.6, 2, INK, 0) + smile(28, 24, 3),
  },
  ㄷ: {
    word: '동굴', tube: '#b0987f',
    back: p('M4 92 Q-2 40 20 14 Q50 -6 88 10 Q96 18 90 34 L90 66 Q98 84 92 92Z', '#d9c8b2') + p('M30 30 H90 V70 H30Z', '#51426f', 0) + p('M10 92 Q14 82 20 92Z M72 92 Q78 80 84 92Z', '#8fdc8f', 1.6),
    front: `<circle cx="50" cy="49" r="6" fill="#fff"/><circle cx="66" cy="49" r="6" fill="#fff"/>` + eye(51, 50, 3) + eye(67, 50, 3) + l('M54 60 Q58 63 62 60', '#fff', 2),
  },
  ㄹ: {
    word: '라면', tube: '#ffd86b',
    back: l('M66 20 L98 -4 M70 26 L102 6', '#b9743a', 4) + p('M6 76 H96 Q92 102 51 102 Q10 102 6 76Z', '#ff7a7a') + l('M14 85 Q51 92 88 85', '#ffd3d3', 3),
    front: c(20, 74, 6, '#fff', 2) + l('M17.5 74 q2.5 -3 5 0', '#ff6fa8', 1.8) + p('M84 66 h10 v10 h-10Z', '#3f7d5a', 2) + l('M34 12 q-4 -5 0 -10 M46 12 q-4 -5 0 -10', '#cfc6e8', 2.6),
  },
  ㅁ: {
    word: '문', tube: '#e58a4e',
    back: p('M26 24 H74 V76 H26Z', '#ffe3b8', 0) + p('M14 84 H86 V92 H14Z', '#8fdc8f') + l('M50 32 V70', '#eebf86', 2),
    front: c(63, 54, 4, '#ffcf3d', 2) + p('M39 44 q-6 -7 -8 0 q1 5 8 9 q7 -4 8 -9 q-2 -7 -8 0Z', '#ff8fb8', 2) + l('M14 14 q36 -18 72 0', '#ff8fb8', 3) + c(14, 14, 3, '#ffcf3d', 2) + c(86, 14, 3, '#ffcf3d', 2) + c(50, 5, 3, '#ffcf3d', 2),
  },
  ㅂ: {
    word: '바구니', tube: '#d99a56',
    back: p('M28 50 H72 V78 H28Z', '#f5d09a', 0) + l('M39 52 V78 M50 52 V78 M61 52 V78 M28 64 H72', '#d9a765', 2.4) + c(41, 36, 9, '#ff6b6b') + leaf(41, 27, -20) + c(59, 38, 8.6, '#ffb347') + grape([[50, 26], [56, 24], [52, 19]], 4),
    front: c(28, 18, 4, '#ff8fb8', 2) + c(72, 18, 4, '#ff8fb8', 2) + eyes(44, 56, 64, 2.4) + smile(50, 68, 3.6),
  },
  ㅅ: {
    word: '산', tube: '#3fae78',
    back: c(84, 14, 9, '#ffd34d') + p('M50 14 Q46 56 10 90 H92 Q60 62 50 14Z', '#a5e3b0'),
    front: p('M41 25 Q41 12 50 12 Q59 12 59 25 L57 36 L52 29 L47 37 L43 30Z', '#fff', 2) + eyes(43, 57, 76, 2.6) + smile(50, 81, 4) + blush(37, 63, 82),
  },
  ㅇ: {
    word: '오렌지', tube: '#ff9a2e',
    back: c(50, 50, 28, '#ffc470', 0) + l('M50 22 V10', '#7a5a34', 4) + leaf(51, 14, 0),
    front: eyes(41, 59, 48, 3) + smile(50, 56, 5) + blush(34, 66, 57),
  },
  ㅈ: {
    word: '집', tube: '#ff6f6f', strokes: ['M22 26 H78', 'M50 26 Q46 58 20 80', 'M49 46 Q58 66 80 80'],
    back: p('M62 22 V4 H74 V22Z', '#c98b6a') + l('M68 0 q-5 -5 0 -9', '#cfc6e8', 3) + p('M50 34 L28 72 V96 H72 V72Z', '#ffedc9'),
    front: p('M44 96 V82 Q50 74 56 82 V96Z', '#b9743a', 2) + c(53, 88, 1.2, '#ffcf3d', 0) + p('M45 60 h10 v9 h-10Z', '#9fe0ff', 1.8) + l('M50 60 v9', INK, 1.4) + p('M30 18 q4 -8 10 -2 q4 0 6 4 h-14Z', '#8fc7ff', 2) + eye(37, 17, 1.2),
  },
  ㅊ: {
    word: '치마', tube: '#ff7ab5', strokes: ['M42 10 H58', 'M20 38 H80', 'M50 38 Q46 64 22 84', 'M49 56 Q59 74 78 84'],
    back: c(38, 24, 6, '#7a4f3a') + c(62, 24, 6, '#7a4f3a') + c(50, 20, 14, '#ffe0c4') + l('M42 88 V98 M58 88 V98', '#ffe0c4', 5) + p('M50 42 Q44 70 14 90 Q50 98 86 90 Q58 74 50 42Z', '#ffc2dd'),
    front: c(18, 38, 4.6, '#ffe0c4') + c(82, 38, 4.6, '#ffe0c4') + eyes(45, 55, 21, 2.2) + smile(50, 26, 3) + blush(41, 59, 26) + [[44, 80], [56, 84], [50, 70]].map(([x, y]) => c(x, y, 2.6, '#fff', 0)).join(''),
  },
  ㅋ: {
    word: '코끼리', tube: '#8db4ea',
    back: o(8, 40, 14, 20, '#b9d2f5') + c(34, 38, 26, '#a9c6f0') + p('M10 92 V62 H54 V92 H40 V78 H26 V92Z', '#a9c6f0'),
    front: eye(48, 37.5, 3.2) + o(12, 42, 7, 12, '#ffc9dc', 0) + l('M68 58 h12 M68 66 h12', '#5f86bf', 2) + drop(70, 88) + drop(79, 90, 0.8) + blush(36, 36, 47) + l('M40 57 Q46 61 52 58', INK, 2),
  },
  ㅌ: {
    word: '터널', tube: '#9a8bb8',
    back: p('M2 92 Q-4 30 26 10 Q60 -8 92 12 V92Z', '#9fdf9f') + p('M28 26 H92 V76 H28Z', '#51426f', 0),
    front: p('M58 34 H78 Q92 36 92 50 V62 H58Z', '#ff6b6b') + p('M64 39 h10 v9 h-10Z', '#bfeaff', 1.8) + c(88, 54, 3, '#ffe066', 1.8) + c(66, 64, 5, '#4a3a6b', 0) + c(82, 64, 5, '#4a3a6b', 0) + c(66, 64, 1.8, '#fff', 0) + c(82, 64, 1.8, '#fff', 0) + c(12, 26, 3, '#fff', 0) + c(20, 88, 3, '#ff8fb8', 0),
  },
  ㅍ: {
    word: '피아노', tube: '#574a86',
    back: p('M18 26 H82 V74 H18Z', '#fff') + l('M28 28 V72 M50 28 V72 M72 28 V72', '#c9bfe6', 2) + l('M26 82 V96 M74 82 V96', '#574a86', 6),
    front: note(16, 14, '#ff6fa8') + note(48, 10, '#33b7f0') + note(80, 14, '#ffb52e') + c(43, 73, 2.6, '#fff', 0) + c(57, 73, 2.6, '#fff', 0) + l('M47 76 q3 3 6 0', '#fff', 2),
  },
  ㅎ: {
    word: '할아버지', tube: '#7f6fd0',
    back: p('M36 32 V12 Q50 4 64 12 V32Z', '#a99cf0') + c(50, 64, 18, '#ffe0c4', 0),
    front: eyes(43, 57, 60, 2.2) + `<g fill="none" stroke="${INK}" stroke-width="1.8"><circle cx="43" cy="60" r="5"/><circle cx="57" cy="60" r="5"/><path d="M48 60h4"/></g>` + p('M50 67 Q42 64 37 71 Q44 76 50 71 Q56 76 63 71 Q58 64 50 67Z', '#fff', 1.8) + p('M38 79 Q50 102 62 79 Q50 86 38 79Z', '#fff', 2),
  },
};

/* ---------- 한글 모음 ---------- */

/** 서 있는 사람: 머리 + 신발 */
const VOWEL_HOOKS: Record<string, Hook> = {
  ㅏ: {
    word: '아빠', tube: '#4fb0f5',
    back: l('M44 84 L36 94 M44 84 L52 94', INK, 5),
    front: c(44, 14, 15, '#ffe0c4') + p('M29 13 Q30 -4 44 -3 Q59 -4 59 13 Q52 4 44 6 Q34 5 29 13Z', '#6b4a35') + eyes(39, 50, 15, 2.2) + smile(45, 20, 3.6) + p('M44 32 l-4 5 l4 12 l4 -12Z', '#ff6b6b', 2) + c(74, 50, 5, '#ffe0c4') + l('M76 45 V30', '#b3a9d6', 1.6) + c(76, 22, 9, '#ff8fb8'),
  },
  ㅑ: {
    word: '야구', tube: '#ff8a5c',
    back: l('M44 84 L36 94 M44 84 L52 94', INK, 5) + p('M74 40 L86 -4 Q92 -8 95 -2 L80 42Z', '#d9a05e'),
    front: c(44, 15, 14, '#ffe0c4') + p('M29 11 Q31 -4 45 -3 Q58 -3 59 9 L70 12 Q58 15 29 11Z', '#3f8fe0') + eyes(41, 51, 17, 2.2) + smile(47, 22, 3) + c(75, 39, 5, '#ffe0c4') + c(76, 62, 8, '#fff') + l('M71 57 q4 5 0 10 M81 57 q-4 5 0 10', '#ff5a5a', 1.8),
  },
  ㅓ: {
    word: '엄마', tube: '#ff7ab5',
    back: p('M38 10 Q34 38 42 42 H70 Q78 36 74 10Z', '#8a5a3a') + l('M50 88 V96 M62 88 V96', '#ffe0c4', 5) + p('M56 52 L38 88 H74Z', '#ffc2dd'),
    front: c(56, 14, 14, '#ffe0c4') + p('M41 14 Q42 -4 56 -3 Q71 -4 71 14 Q64 3 56 5 Q48 3 41 14Z', '#8a5a3a') + eyes(50, 61, 15, 2.2) + smile(55, 20, 3.6) + blush(47, 65, 21) + c(24, 50, 5, '#ffe0c4') + p('M18 38 q-5 -7 -8 0 q1 5 8 9 q7 -4 8 -9 q-3 -7 -8 0Z', '#ff5f8f', 2),
  },
  ㅕ: {
    word: '여우', tube: '#ff9648',
    back: p('M58 80 Q92 88 92 58 Q80 62 74 70 Q68 74 58 70Z', '#ff9648') + p('M92 58 Q82 62 79 70 Q90 72 92 58Z', '#fff', 1.6) + p('M42 10 L40 -10 L54 0Z', '#ff9648') + p('M70 10 L72 -10 L58 0Z', '#ff9648'),
    front: p('M38 8 Q56 -6 74 8 Q74 22 56 31 Q38 22 38 8Z', '#ffab66') + p('M42 17 Q50 14 56 24 Q62 14 70 17 Q66 25 56 31 Q46 25 42 17Z', '#fff', 0) + eyes(49, 63, 12, 2.4) + o(56, 25, 3, 2.2, INK, 0) + c(25, 38, 4.4, '#fff') + c(25, 62, 4.4, '#fff'),
  },
  ㅗ: {
    word: '오리', tube: ['#ffd23d', '#5cc4ff'],
    back: p('M46 58 Q46 40 62 44 Q78 44 92 32 Q92 60 70 62 H50Z', '#ffe07a'),
    front: c(48, 22, 14, '#ffd23d') + p('M35 20 Q22 18 18 25 Q24 32 36 28Z', '#ff8f3d') + eye(44, 19, 2.8) + l('M66 50 q8 4 14 -4', '#d9a51e', 2.4) + l('M14 78 q8 -5 16 0 t16 0 t16 0 t16 0', '#8fd6ff', 3.4),
  },
  ㅛ: {
    word: '요트', tube: ['#b9743a', '#b9743a', '#ffffff'],
    back: p('M42 6 L42 50 L8 50Z', '#ff8fb8') + p('M66 2 L66 50 L96 50Z', '#8f7bf5') + p('M16 64 H84 Q80 86 50 86 Q20 86 16 64Z', '#ff6b6b'),
    front: c(38, 75, 3.6, '#fff', 2) + c(50, 75, 3.6, '#fff', 2) + c(62, 75, 3.6, '#fff', 2) + l('M4 92 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0', '#5cc4ff', 4),
  },
  ㅜ: {
    word: '우산', tube: ['#ff6fa8', '#b98552'],
    back: p('M14 40 Q16 0 50 0 Q84 0 86 40Z', '#ffa9cd') + p('M37 40 Q38 6 50 0 Q62 6 63 40Z', '#fff0f7') + l('M50 0 V-7', INK, 3),
    front: l('M50 80 Q50 92 40 91 Q33 90 34 84', '#b98552', 5) + drop(20, 54, 1.2) + drop(78, 52, 1.2) + drop(30, 70) + drop(70, 72),
  },
  ㅠ: {
    word: '유니콘', tube: '#e3d0ff',
    back: l('M84 40 Q98 44 94 66', '#ff8fb8', 5) + l('M84 42 Q92 50 86 68', '#7fd3ff', 5) + p('M9 10 L10 -13 L23 6Z', '#ffcf3d') + l('M10 -2 l8 -2', '#e59a00', 1.6),
    front: p('M18 46 Q4 34 0 24 Q-2 14 8 12 Q14 0 26 4 Q36 12 32 46Z', '#efe2ff') + p('M22 2 Q36 0 37 14 Q42 22 38 32 Q32 26 32 16 Q28 8 22 2Z', '#ff8fb8', 2) + eye(18, 17, 2.8) + l('M3 25 q3 3 6 1', INK, 1.8) + c(38, 80, 5, '#ffcf3d', 2) + c(62, 80, 5, '#ffcf3d', 2),
  },
  ㅡ: {
    word: '으쌰', tube: '#9aa6c4',
    back: l('M34 54 L42 72 M66 54 L58 72', '#ffe0c4', 6),
    front: p('M6 32 h10 v36 h-10Z', '#ff6b8f') + p('M84 32 h10 v36 h-10Z', '#ff6b8f') + p('M18 38 h6 v24 h-6Z', '#ffcf3d', 2) + p('M76 38 h6 v24 h-6Z', '#ffcf3d', 2) + c(34, 50, 4.6, '#ffe0c4') + c(66, 50, 4.6, '#ffe0c4') + c(50, 78, 16, '#ffe0c4') + l('M34 72 Q50 62 66 72', '#ff6b6b', 5) + l('M41 77 l5 2 l-5 2 M59 77 l-5 2 l5 2', INK, 2.2) + o(50, 87, 3.4, 2.4, '#ff6b6b', 1.8) + l('M22 14 L26 22 M50 8 V18 M78 14 L74 22', '#ffb52e', 3),
  },
  ㅣ: {
    word: '인어', tube: '#3fcfb4',
    back: p('M36 6 Q30 40 36 50 H64 Q70 40 64 6Z', '#a06be8') + p('M50 84 Q34 84 28 100 Q42 98 50 92 Q58 98 72 100 Q66 84 50 84Z', '#7fe6d2'),
    front: c(50, 14, 14, '#ffe0c4') + p('M35 15 Q35 -4 50 -4 Q65 -4 65 15 Q58 4 50 6 Q42 4 35 15Z', '#a06be8') + eyes(45, 56, 15, 2.2) + smile(50.5, 20, 3) + blush(41, 60, 20) + l('M44 40 Q36 46 38 54 M56 40 Q64 46 62 54', '#ffe0c4', 5) + c(46, 40, 3.4, '#ff8fb8', 1.6) + c(54, 40, 3.4, '#ff8fb8', 1.6) + l('M46 62 q4 3 8 0 M46 70 q4 3 8 0', '#1f9a83', 1.8) + c(78, 30, 3, '#bfeaff', 1.4) + c(84, 18, 4.4, '#bfeaff', 1.4),
  },
};

/* ---------- 영어 큰 글자 ---------- */

const UPPER_HOOKS: Record<string, Hook> = {
  A: {
    word: 'apple', tube: '#c98b52',
    back: c(34, 14, 16, '#8fdc8f') + c(66, 13, 16, '#8fdc8f') + c(50, 3, 14, '#8fdc8f') + c(26, 12, 4, '#ff5f5f', 2) + c(74, 8, 4, '#ff5f5f', 2),
    front: c(50, 47, 9.6, '#ff5f5f') + leaf(50, 38, -20) + eyes(47, 53, 46, 1.6) + smile(50, 50, 2.4) + c(50, 78, 8, '#ff5f5f') + leaf(50, 71, -20),
  },
  B: {
    word: 'bear', tube: '#b57f52',
    back: c(36, 6, 8, '#b57f52') + c(56, 7, 7, '#b57f52') + p('M30 16 H52 C74 16 74 50 52 50 H30Z M30 50 H56 C80 50 80 84 56 84 H30Z', '#ecc9a0', 0) + o(40, 92, 9, 5, '#b57f52') + o(64, 92, 9, 5, '#b57f52'),
    front: eye(50, 30, 3) + o(69, 35, 4.4, 3.6, INK, 0) + l('M60 42 Q64 45 68 42', INK, 2) + blush(53, 53, 39) + o(52, 67, 9, 9, '#fff1dc', 0),
  },
  C: {
    word: 'cat', tube: '#ffad57',
    back: p('M62 18 L62 2 L72 11Z', '#ffad57') + p('M88 18 L89 2 L79 11Z', '#ffad57'),
    front: l('M36 19 l5 9 M25 38 l10 4 M25 58 l10 -3 M36 78 l5 -8', '#d9762a', 3.4) + c(75, 24, 15, '#ffc686') + l('M67 23 q3 3 6 0 M78 23 q3 3 6 0', INK, 2.2) + o(75.5, 28.5, 2, 1.5, '#ff6f91', 0) + smile(75.5, 30, 2.6) + l('M60 27 h-6 M60 31 l-6 2 M91 27 h6 M91 31 l6 2', INK, 1.4) + c(71, 71, 5.4, '#fff'),
  },
  D: {
    word: 'dog', tube: '#d29a62',
    back: p('M30 16 H44 C84 16 84 84 44 84 H30Z', '#f6dcb8', 0) + l('M28 80 Q8 80 10 62', '#d29a62', 7) + o(42, 92, 9, 5, '#d29a62') + o(64, 90, 9, 5, '#d29a62'),
    front: c(38, 14, 15, '#e8b98a') + o(25, 16, 6, 11, '#9a6236', 2.2, 12) + o(50, 18, 8, 6, '#fff1dc', 2) + o(55, 15, 3.2, 2.6, INK, 0) + eye(41, 10, 2.4) + l('M46 22 q4 3 7 0', INK, 1.8) + p('M28 30 Q38 36 50 30 L49 35 Q38 41 28 35Z', '#ff6b6b', 1.8) + c(39, 39, 3, '#ffcf3d', 1.6),
  },
  E: {
    word: 'egg', tube: '#a98bff',
    front: o(52, 33, 8.4, 10.4, '#fff3d6') + eyes(49, 55, 33, 1.7) + smile(52, 37, 2.2) + p('M44 77 Q43 62 52 62 Q61 62 60 77Z', '#ffe066') + eyes(49, 55, 68, 1.7) + p('M50 71 h4 l-2 3Z', '#ff8f3d', 1) + p('M42 70 l4 3 l3 -3 l3 3 l3 -3 l3 3 l4 -3 Q62 82 52 82 Q42 82 42 70Z', '#fff3d6', 2),
  },
  F: {
    word: 'fish', tube: ['#3fbf8a', '#ff9a4d', '#5cb8ff'],
    back: p('M36 16 L22 4 V28Z', '#ffc08a') + p('M36 50 L22 40 V60Z', '#a9dcff') + p('M10 92 Q30 84 50 92 Q70 98 92 90 V98 H10Z', '#ffe3a8', 1.6),
    front: p('M48 10 q8 -12 16 0Z', '#ffc08a', 2) + eye(69, 14, 2.8) + l('M73 20 q-3 2 -6 0', INK, 1.8) + p('M42 44 q7 -10 14 0Z', '#a9dcff', 2) + eye(61, 48, 2.6) + c(86, 12, 3, '#d6f1ff', 1.4) + c(92, 2, 4, '#d6f1ff', 1.4) + c(80, 44, 3, '#d6f1ff', 1.4),
  },
  G: {
    word: 'grapes', tube: '#5fbf6a',
    front: leaf(70, 22, -30) + leaf(64, 16, -100) + grape([[44, 62], [54, 62], [64, 62], [49, 70], [59, 70], [54, 78]]) + eyes(51, 57, 66, 1.5) + smile(54, 69, 2),
  },
  H: {
    word: 'horse', tube: '#c98b62',
    back: l('M28 16 Q14 12 12 34', '#7a4a2e', 8) + l('M24 18 Q20 22 22 36', '#7a4a2e', 5),
    front: p('M64 14 Q66 0 78 0 Q84 4 96 16 Q98 26 88 26 L70 26Z', '#dda27a') + p('M68 2 L66 -10 L76 -2Z', '#dda27a', 2) + l('M64 6 Q58 16 62 28 M62 20 Q58 28 62 42', '#7a4a2e', 5) + eye(78, 10, 2.6) + c(92, 19, 1.4, INK, 0) + l('M22 84 h12 M66 84 h12', '#5b3a26', 7),
  },
  I: {
    word: 'ice cream', tube: '#9fdcff',
    back: c(38, 7, 10, '#ff9fc6') + c(62, 7, 10, '#a5e8c4') + c(50, -1, 11, '#fff1b8'),
    front: eyes(46, 54, -1, 1.8) + smile(50, 3, 2.6) + l('M68 -2 L76 -12', '#c98b52', 4) + l('M44 30 v14', '#fff', 3),
  },
  J: {
    word: 'juice', tube: '#ff6f8f',
    back: p('M14 46 H80 L72 98 H22Z', '#ffc65c') + p('M12 40 H82 V48 H12Z', '#fff3d6', 2),
    front: l('M57 24 h10 M57 34 h10 M56 58 h12 M56 68 h12', '#fff', 3) + c(18, 36, 10, '#ffa53d') + c(18, 36, 6.6, '#ffd08a', 0) + l('M18 30 v12 M12 36 h12', '#ffa53d', 1.6),
  },
  K: {
    word: 'kiwi', tube: '#a5774a',
    back: leaf(32, 14, -150) + leaf(28, 60, 170),
    front: kiwi(78, 12, 12) + kiwi(80, 86, 12) + eyes(27, 33, 40, 1.8) + smile(30, 45, 2.4),
  },
  L: {
    word: 'lion', tube: '#ffc65c',
    back: l('M70 84 Q90 84 90 66', '#ffc65c', 6) + c(90, 62, 7, '#c9722e') + Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return c(+(32 + Math.cos(a) * 16).toFixed(1), +(12 + Math.sin(a) * 16).toFixed(1), 7, '#d9822e'); }).join(''),
    front: c(32, 12, 14.5, '#ffd98a') + eyes(27, 38, 10, 2.3) + o(32.5, 15.5, 3, 2.2, INK, 0) + smile(32.5, 18, 3.4) + l('M62 78 v12 M70 78 v12', '#d9822e', 2),
  },
  M: {
    word: 'monkey', tube: '#a9744f',
    back: c(36, 34, 6.4, '#e8bd94') + c(64, 34, 6.4, '#e8bd94'),
    front: c(50, 34, 13, '#a9744f') + o(50, 37, 9.6, 8.6, '#f3d3ae', 0) + eyes(46, 54, 33, 2.1) + smile(50, 39, 3.4) + c(24, 11, 5.4, '#f3d3ae') + c(76, 11, 5.4, '#f3d3ae') + p('M40 78 Q50 92 62 78 Q60 96 48 94 Q40 90 40 78Z', '#ffe066', 2),
  },
  N: {
    word: 'nut', tube: '#cf9a5e',
    front: peanut(56, 32, 57) + peanut(44, 74, 20) + peanut(82, 4, -10) + l('M66 14 l4 6 M62 18 l3 5', '#ffb52e', 2),
  },
  O: {
    word: 'orange', tube: '#ff9a2e',
    back: o(50, 50, 26, 34, '#ffc470', 0) + l('M50 16 V4', '#7a5a34', 4) + leaf(51, 8, 0),
    front: eyes(41, 59, 46, 3) + smile(50, 55, 5) + blush(35, 65, 57),
  },
  P: {
    word: 'pig', tube: '#ff9dbd',
    back: p('M34 14 L28 -4 L46 8Z', '#ff9dbd') + p('M30 16 H54 C78 16 78 52 54 52 H30Z', '#ffd0df', 0) + l('M26 66 q-12 -4 -8 6 q6 6 2 10', '#ff9dbd', 4) + o(30, 92, 9, 5, '#ff9dbd'),
    front: eye(50, 28, 3) + o(70, 36, 8, 7, '#ffb7cd') + c(68, 36, 1.6, INK, 0) + c(73, 36, 1.6, INK, 0) + blush(46, 46, 38) + l('M54 44 q4 3 8 1', INK, 2),
  },
  Q: {
    word: 'queen', tube: '#8a5bd8',
    back: o(50, 50, 26, 34, '#ffe0c4', 0),
    front: crown(50, 16, 1.25) + eyes(42, 58, 46, 2.8) + smile(50, 56, 5) + blush(36, 64, 56) + p('M80 90 l-9 -1 l3 9Z M80 90 l3 9 l7 -5Z', '#ff8fb8', 1.8) + c(80, 90, 2.6, '#ffcf3d', 1.4),
  },
  R: {
    word: 'rabbit', tube: '#ffb3d1',
    back: o(34, 3, 5.6, 14, '#ffb3d1', 2.4, -12) + o(50, 3, 5.6, 14, '#ffb3d1', 2.4, 10) + o(34, 2, 2.4, 9, '#fff', 0, -12) + o(50, 2, 2.4, 9, '#fff', 0, 10) + p('M30 16 H54 C78 16 78 50 54 50 H30Z', '#fff', 0) + c(18, 72, 8, '#fff'),
    front: eye(50, 29, 3) + o(71, 33, 3, 2.4, '#ff5f8f', 0) + l('M60 41 q4 3 8 0', INK, 2) + blush(50, 50, 39) + o(80, 90, 10, 5, '#fff'),
  },
  S: {
    word: 'snake', tube: '#62cf8a',
    front: l('M88 20 L97 17 M88 20 L97 24', '#ff5f6f', 2.4) + o(76, 20, 14, 10.5, '#8fe3a8') + eye(77, 16, 2.8) + l('M78 25 q5 1 8 -2', INK, 1.8) + [[40, 21], [33, 38], [50, 49], [66, 60], [62, 78], [42, 82]].map(([x, y]) => c(x, y, 2.8, '#ffe066', 0)).join('') + c(27, 68, 3.6, '#ffe066', 2),
  },
  T: {
    word: 'tiger', tube: '#e8762a',
    back: c(22, 14, 9, '#ffb04d') + c(78, 14, 9, '#ffb04d') + o(50, 48, 40, 40, '#ffc06a') + l('M10 46 h12 M12 58 h10 M90 46 h-12 M88 58 h-10', '#7a3f1a', 4),
    front: eyes(33, 67, 40, 4) + o(42, 74, 10, 8, '#fff', 2) + o(58, 74, 10, 8, '#fff', 2) + p('M44 64 H56 L50 71Z', '#ff6f91', 2) + l('M38 16 v7 M62 16 v7', '#7a3f1a', 3),
  },
  U: {
    word: 'umbrella', tube: '#8f6bf2',
    back: p('M28 18 V60 C28 90 72 90 72 60 V18Z', '#d9caff', 0) + p('M40 18 Q38 70 50 82 Q62 70 60 18Z', '#ffc2dd', 0),
    front: l('M50 74 V8 Q50 -4 60 -3 Q68 -1 65 7', '#b98552', 5) + drop(37, 24, 1.2) + drop(62, 28, 1.2) + drop(18, 0, 1.2) + drop(82, 2, 1.2) + drop(38, 46) + l('M50 84 V94', INK, 3) + eyes(42, 58, 62, 2.2) + smile(50, 66, 3.2),
  },
  V: {
    word: 'violin', tube: ['#c9763a', '#e8d2a8'], strokes: ['M24 16 L50 84', 'M76 16 L50 84'],
    back: c(36, 48, 14, '#e39a55') + c(46, 72, 17, '#e39a55') + note(6, 44, '#ff6fa8') + note(88, 60, '#33b7f0'),
    front: l('M24 14 L48 80', '#fff3d6', 1.4) + l('M27 13 L51 79', '#fff3d6', 1.4) + c(22, 10, 5, '#8a4a22') + l('M82 18 L57 86', '#b9743a', 2.4) + l('M28 46 l5 -2 M34 62 l5 -2', INK, 1.8),
  },
  W: {
    word: 'watermelon', tube: '#ff6b7a',
    back: p('M18 16 L34 84 L50 20Z', '#ff9aa5', 0) + p('M50 20 L66 84 L82 16Z', '#ff9aa5', 0),
    front: l('M14 9 Q32 0 48 11', '#3fae6a', 9) + l('M52 11 Q68 0 86 9', '#3fae6a', 9) + [[34, 26], [31, 40], [37, 46], [66, 26], [63, 44], [69, 40]].map(([x, y]) => o(x, y, 1.6, 2.6, INK, 0)).join(''),
  },
  X: {
    word: 'fox', tube: '#ff8f4d',
    back: p('M80 76 Q104 70 100 44 Q88 48 84 60Z', '#ff8f4d') + p('M100 44 Q92 47 88 55 Q98 58 100 44Z', '#fff', 1.6) + p('M34 42 L32 20 L46 32Z', '#ff8f4d') + p('M66 42 L68 20 L54 32Z', '#ff8f4d'),
    front: p('M30 42 Q50 26 70 42 Q70 56 50 66 Q30 56 30 42Z', '#ffab66') + p('M35 51 Q44 48 50 58 Q56 48 65 51 Q60 60 50 66 Q40 60 35 51Z', '#fff', 0) + eyes(42, 58, 46, 2.6) + o(50, 59, 3, 2.2, INK, 0) + [[26, 16], [74, 16], [26, 84], [74, 84]].map(([x, y]) => c(x, y, 5.4, '#5b3a4a')).join(''),
  },
  Y: {
    word: 'yo-yo', tube: '#5cb8ff',
    front: o(24, 8, 6, 9, '#ffe0c4', 2.4, -30) + o(76, 8, 6, 9, '#ffe0c4', 2.4, 30) + c(50, 86, 15, '#ff7ab5') + c(50, 86, 9, '#ffc2dd', 0) + eyes(46, 54, 85, 1.8) + smile(50, 89, 2.6) + l('M28 80 q-6 6 0 12 M72 80 q6 6 0 12', '#ffb52e', 3),
  },
  Z: {
    word: 'zebra', tube: '#ffffff',
    back: l('M76 84 Q94 82 92 66', INK, 4) + c(92, 62, 4.6, INK, 0) + p('M30 10 L28 -6 L40 4Z', '#fff'),
    front: l('M44 11 v10 M54 11 v10 M63 12 v9 M62 27 l8 7 M53 39 l8 7 M44 51 l8 7 M35 63 l8 7 M42 79 v10 M53 79 v10 M64 79 v10', INK, 3.4) + p('M40 10 Q34 2 24 6 Q8 14 6 24 Q8 32 18 30 L38 28Z', '#fff') + o(11, 24, 6, 5, '#b9aecb', 0) + eye(26, 14, 2.6) + l('M34 6 v8 M30 25 v4', INK, 3) + c(9, 22, 1.2, INK, 0),
  },
};

/* ---------- 영어 작은 글자 ---------- */

/** 큰 글자와 모양이 같은 글자는 큰 글자 그림을 줄여서 쓴다 */
const small = (L: string): Hook => ({ ...UPPER_HOOKS[L], strokes: UPPER_HOOKS[L].strokes ?? UPPER_STROKES[L], fit: 'translate(11 19) scale(.78)' });

const LOWER_HOOKS: Record<string, Hook> = {
  a: {
    word: 'apple', tube: '#ff5f5f',
    back: c(50, 56, 15, '#ffc2c2', 0) + l('M50 40 V28', '#7a5a34', 4) + leaf(51, 32, 0),
    front: eyes(44, 55, 55, 2.4) + smile(49.5, 60, 3.4),
  },
  b: {
    word: 'bear', tube: '#b57f52',
    back: c(25, 4, 6, '#b57f52') + c(43, 4, 6, '#b57f52') + c(51, 56, 15, '#fff1dc', 0) + o(36, 80, 8, 4.4, '#b57f52') + o(58, 80, 8, 4.4, '#b57f52'),
    front: c(34, 13, 14, '#cf9a6a') + eyes(31, 41, 11, 2.1) + o(39, 18, 6, 4.6, '#fff1dc', 1.6) + o(40, 16.5, 2.4, 1.8, INK, 0) + p('M50 60 q-5 -6 -7 0 q1 4 7 8 q6 -4 7 -8 q-2 -6 -7 0Z', '#ff8fb8', 1.8),
  },
  c: small('C'),
  d: {
    word: 'dog', tube: '#d29a62',
    back: c(49, 56, 15, '#fff1dc', 0) + l('M68 70 Q88 72 86 54', '#d29a62', 6) + o(42, 80, 8, 4.4, '#d29a62') + o(64, 80, 8, 4.4, '#d29a62'),
    front: c(64, 13, 14, '#e8b98a') + o(75, 15, 5.4, 10, '#9a6236', 2.2, -12) + o(54, 17, 7, 5.4, '#fff1dc', 1.8) + o(50, 14.5, 2.8, 2.2, INK, 0) + eye(62, 9, 2.3) + p('M54 27 Q64 33 74 27 L73 32 Q64 38 55 32Z', '#ff6b6b', 1.6),
  },
  e: {
    word: 'egg', tube: '#ffc94d',
    back: p('M42 86 v10 M42 96 l-6 3 M42 96 l5 3 M58 86 v10 M58 96 l-5 3 M58 96 l6 3', 'none', 3) + p('M50 14 C76 14 86 52 80 70 Q72 90 50 90 Q28 90 20 70 C14 52 24 14 50 14Z', '#fff3d6'),
    front: l('M30 27 l7 6 l6 -6 l7 6 l7 -6 l6 6 l7 -6', INK, 2.2) + eyes(43, 57, 41.5, 2.4) + p('M46.5 45 h7 l-3.5 5Z', '#ff8f3d', 1.6),
  },
  f: {
    word: 'fish', tube: ['#3fbf8a', '#ff9a4d'],
    back: p('M34 40 L18 28 V52Z', '#ffc08a') + p('M20 80 Q44 74 72 80 V88 H20Z', '#ffe3a8', 1.6),
    front: p('M46 34 q7 -10 13 0Z', '#ffc08a', 2) + eye(58, 38.5, 2.6) + c(74, 34, 3, '#d6f1ff', 1.4) + c(80, 24, 4, '#d6f1ff', 1.4),
  },
  g: {
    word: 'grapes', tube: '#5fbf6a',
    front: leaf(66, 38, -40) + leaf(64, 36, -120) + grape([[42, 50], [51, 50], [60, 50], [46.5, 57], [55.5, 57], [51, 64]], 5) + eyes(48.5, 54.5, 54, 1.4) + smile(51.5, 57, 1.8),
  },
  h: {
    word: 'horse', tube: '#c98b62',
    back: l('M66 52 Q84 50 84 74', '#7a4a2e', 7) + l('M40 8 Q48 20 42 40', '#7a4a2e', 6),
    front: p('M42 12 Q40 -4 28 -4 Q22 0 8 12 Q6 22 16 22 L36 22Z', '#dda27a') + p('M38 -2 L40 -12 L30 -5Z', '#dda27a', 2) + eye(27, 6, 2.5) + c(12, 15, 1.4, INK, 0) + l('M28 73 h12 M60 73 h12', '#5b3a26', 7),
  },
  i: {
    word: 'ice cream', tube: ['#ff9fc6', '#ff4f6f'],
    back: p('M34 46 H66 L50 94Z', '#f0c07a') + l('M40 52 L54 78 M60 52 L46 78', '#d99a4a', 2) + c(50, 38, 17, '#ffc6de'),
    front: eyes(40, 60, 38, 2.2) + l('M50 18 Q54 8 60 8', '#5fbf6a', 2.6),
  },
  j: {
    word: 'juice', tube: ['#ff6f8f', '#ff9a2e'],
    back: p('M12 62 H78 L70 100 H20Z', '#ffc65c') + p('M10 56 H80 V64 H10Z', '#fff3d6', 2),
    front: l('M49 48 h10 M49 72 h10', '#fff', 3) + leaf(56, 17, -10),
  },
  k: {
    word: 'kiwi', tube: '#a5774a',
    back: leaf(36, 14, -20) + leaf(32, 30, 170),
    front: kiwi(70, 36, 11) + kiwi(72, 78, 11),
  },
  l: {
    word: 'lion', tube: '#ffc65c',
    back: l('M52 68 Q76 72 76 52', '#ffc65c', 6) + c(76, 48, 6.4, '#c9722e') + Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return c(+(50 + Math.cos(a) * 14).toFixed(1), +(14 + Math.sin(a) * 14).toFixed(1), 6.4, '#d9822e'); }).join('') + o(42, 80, 8, 4.4, '#ffc65c') + o(58, 80, 8, 4.4, '#ffc65c'),
    front: c(50, 14, 13, '#ffd98a') + eyes(45, 55, 12, 2.2) + o(50, 17, 2.8, 2, INK, 0) + smile(50, 19, 3),
  },
  m: {
    word: 'monkey', tube: '#a9744f',
    back: c(34, 24, 6.4, '#e8bd94') + c(66, 24, 6.4, '#e8bd94'),
    front: c(50, 24, 15, '#a9744f') + o(50, 27, 11, 10, '#f3d3ae', 0) + eyes(45, 55, 23, 2.3) + smile(50, 30, 4) + o(24, 79, 6, 4, '#f3d3ae', 2) + o(50, 79, 6, 4, '#f3d3ae', 2) + o(76, 79, 6, 4, '#f3d3ae', 2),
  },
  n: {
    word: 'nut', tube: '#cf9a5e',
    front: peanut(50, 66, 90) + peanut(50, 26, 8) + l('M36 18 l-5 -5 M50 12 v-7 M64 18 l5 -5', '#ffb52e', 2.6),
  },
  o: small('O'),
  p: {
    word: 'pig', tube: '#ff9dbd',
    back: c(50, 56, 15, '#ffd0df', 0) + p('M36 44 L32 26 L48 38Z', '#ff9dbd') + l('M30 74 q-12 -4 -8 5 q5 6 1 9', '#ff9dbd', 4),
    front: eye(48, 52, 2.6) + o(65, 58, 7, 6, '#ffb7cd') + c(63, 58, 1.5, INK, 0) + c(67.5, 58, 1.5, INK, 0) + l('M48 64 q3 3 7 1', INK, 1.8),
  },
  q: {
    word: 'queen', tube: '#8a5bd8',
    back: c(50, 56, 15, '#ffe0c4', 0),
    front: crown(49, 38, 1) + eyes(44, 55, 54, 2.3) + smile(49.5, 60, 3.2) + p('M66 88 l-10 -5 v11Z M66 88 l10 -5 v11Z', '#ff8fb8', 1.8) + c(66, 88, 3, '#ffcf3d', 1.4),
  },
  r: {
    word: 'rabbit', tube: '#ffb3d1',
    back: o(32, 22, 5, 15, '#ffb3d1', 2.4, -8) + o(32, 22, 2.2, 10, '#fff', 0, -8) + o(42, 80, 10, 4.6, '#fff'),
    front: c(38, 46, 14, '#fff') + eyes(33, 43, 45, 2.2) + o(38, 50, 2.4, 1.8, '#ff5f8f', 0) + smile(38, 52, 3) + blush(29, 47, 51),
  },
  s: small('S'),
  t: {
    word: 'tiger', tube: '#ff9f43',
    back: c(36, 4, 5.4, '#ff9f43') + c(56, 4, 5.4, '#ff9f43'),
    front: c(46, 14, 13, '#ffc06a') + eyes(41, 51, 13, 2.2) + o(46, 18, 2.8, 2, '#ff6f91', 0) + smile(46, 20, 3) + l('M42 3 v4 M50 3 v4', '#7a3f1a', 2.4) + c(30, 40, 5, '#fff') + c(62, 40, 5, '#fff') + l('M41 50 h10 M41 58 h10 M54 64 l3 8', '#7a3f1a', 3),
  },
  u: {
    word: 'umbrella', tube: '#8f6bf2',
    back: p('M34 42 V58 C34 76 66 76 66 58 V42Z', '#d9caff', 0),
    front: l('M50 66 V18 Q50 8 58 9 Q65 11 62 18', '#b98552', 4.4) + drop(41, 44) + drop(58, 46) + drop(24, 18, 1.2) + drop(78, 16, 1.2) + drop(80, 40),
  },
  v: small('V'), w: small('W'), x: small('X'),
  y: {
    word: 'yo-yo', tube: '#5cb8ff',
    front: o(30, 32, 5, 8, '#ffe0c4', 2.4, -30) + o(70, 32, 5, 8, '#ffe0c4', 2.4, 30) + c(26, 86, 12, '#ff7ab5') + c(26, 86, 7, '#ffc2dd', 0) + eyes(23, 29, 85, 1.6) + smile(26, 88, 2.2),
  },
  z: small('Z'),
};

export const HOOKS: Record<string, Hook> = { ...CONS_HOOKS, ...VOWEL_HOOKS, ...UPPER_HOOKS, ...LOWER_HOOKS };
const STROKES: Record<string, string[]> = { ...JAMO_STROKES, ...UPPER_STROKES, ...LOWER_STROKES };

/** 그림 전체의 SVG 속 내용. 글자 관은 어두운 테두리 + 색 */
export function hookSvg(ch: string): string {
  const h = HOOKS[ch];
  if (!h) return '';
  const strokes = h.strokes ?? STROKES[ch];
  const color = (i: number) => (Array.isArray(h.tube) ? h.tube[i] ?? h.tube[h.tube.length - 1] : h.tube);
  const line = (d: string, col: string, w: number) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body = `${h.back ?? ''}${strokes.map((d) => line(d, INK, 15.5)).join('')}${strokes.map((d, i) => line(d, color(i), 10.5)).join('')}${h.front ?? ''}`;
  return h.fit ? `<g transform="${h.fit}">${body}</g>` : body;
}
export const HOOK_VIEW = '-10 -15 120 120';
