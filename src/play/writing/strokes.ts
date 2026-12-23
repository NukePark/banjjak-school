// 획순 데이터: 숫자 0~9, 한글 자음 14·모음 10, 알파벳 대문자·소문자.
// 글자마다 100×100 칸 안에 획을 "쓰는 순서대로" 적는다. 획 하나는 SVG path(d)이고, 쓰는 방향대로 그린다.
// 받침 없는 글자(가, 노…)는 자음 + 모음 획을 자리에 맞게 줄여서 합친다(composeSyllable).
// 새 글자를 늘리려면 여기에 한 줄 추가. 모양은 tests/unit/strokes.test.ts 가 기본 점검을 한다.

/** 동그라미: 위에서 시작해 왼쪽으로(시계 반대 방향) 한 바퀴 */
const ring = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${cx} ${cy - ry} C${cx - rx * 1.32} ${cy - ry} ${cx - rx * 1.32} ${cy + ry} ${cx} ${cy + ry} C${cx + rx * 1.32} ${cy + ry} ${cx + rx * 1.32} ${cy - ry} ${cx} ${cy - ry}`;
/** 점: 살짝 누르기만 해도 되는 아주 짧은 획 */
const dot = (x: number, y: number) => `M${x} ${y} L${x + 0.6} ${y + 0.6}`;

export const DIGIT_STROKES: Record<string, string[]> = {
  '0': [ring(50, 50, 24, 34)],
  '1': ['M36 32 L52 16 V84'],
  '2': ['M30 34 C30 10 70 10 70 34 C70 52 42 64 28 84 H74'],
  '3': ['M30 24 C46 8 72 16 68 36 C66 48 54 50 46 50 C60 50 74 56 72 70 C70 90 40 88 28 76'],
  '4': ['M46 16 L24 62 H80', 'M64 20 V86'],
  '5': ['M36 18 V46 C50 36 74 44 72 64 C70 86 40 88 28 76', 'M36 18 H72'],
  '6': ['M66 18 C40 26 28 50 30 66 C32 88 68 88 70 66 C72 46 42 44 31 62'],
  '7': ['M28 20 H72 L44 86'],
  '8': ['M68 30 C62 10 32 12 32 30 C32 48 70 50 70 70 C70 90 30 90 30 70 C30 50 64 48 68 30'],
  '9': ['M68 36 C66 12 30 14 30 36 C30 56 64 56 68 36 V86'],
};

export const JAMO_STROKES: Record<string, string[]> = {
  ㄱ: ['M24 26 H74 V80'],
  ㄴ: ['M28 22 V74 H78'],
  ㄷ: ['M26 26 H76', 'M26 26 V74 H78'],
  ㄹ: ['M24 22 H74 V48', 'M24 48 H74', 'M24 48 V76 H78'],
  ㅁ: ['M26 24 V76', 'M26 24 H74 V76', 'M26 76 H74'],
  ㅂ: ['M28 22 V78', 'M72 22 V78', 'M28 50 H72', 'M28 78 H72'],
  ㅅ: ['M50 22 Q46 56 22 78', 'M46 44 Q58 64 80 78'],
  ㅇ: [ring(50, 50, 28)],
  ㅈ: ['M24 26 H74 Q56 60 24 80', 'M55 54 Q64 68 80 80'],
  ㅊ: ['M42 14 H58', 'M24 34 H74 Q56 64 24 84', 'M55 59 Q64 73 80 84'],
  ㅋ: ['M24 24 H74 V80', 'M24 50 H74'],
  ㅌ: ['M26 24 H76', 'M26 50 H74', 'M26 24 V76 H78'],
  ㅍ: ['M22 26 H78', 'M38 26 V74', 'M62 26 V74', 'M20 74 H80'],
  ㅎ: ['M42 14 H58', 'M24 32 H76', ring(50, 64, 18)],
  ㅏ: ['M44 16 V84', 'M44 50 H70'],
  ㅑ: ['M44 16 V84', 'M44 38 H70', 'M44 62 H70'],
  ㅓ: ['M28 50 H56', 'M56 16 V84'],
  ㅕ: ['M28 38 H56', 'M28 62 H56', 'M56 16 V84'],
  ㅗ: ['M50 28 V62', 'M18 62 H82'],
  ㅛ: ['M38 28 V62', 'M62 28 V62', 'M18 62 H82'],
  ㅜ: ['M18 40 H82', 'M50 40 V78'],
  ㅠ: ['M18 40 H82', 'M38 40 V76', 'M62 40 V76'],
  ㅡ: ['M16 50 H84'],
  ㅣ: ['M50 14 V86'],
};

export const UPPER_STROKES: Record<string, string[]> = {
  A: ['M50 16 L24 84', 'M50 16 L76 84', 'M34 60 H66'],
  B: ['M30 16 V84', 'M30 16 H52 C74 16 74 50 52 50 H30', 'M30 50 H56 C80 50 80 84 56 84 H30'],
  C: ['M72 30 C60 10 26 14 26 50 C26 86 60 90 72 70'],
  D: ['M30 16 V84', 'M30 16 H44 C84 16 84 84 44 84 H30'],
  E: ['M32 16 V84', 'M32 16 H72', 'M32 50 H66', 'M32 84 H72'],
  F: ['M32 16 V84', 'M32 16 H72', 'M32 50 H64'],
  G: ['M72 30 C60 10 26 14 26 50 C26 86 62 90 74 68 V54 H54'],
  H: ['M28 16 V84', 'M72 16 V84', 'M28 50 H72'],
  I: ['M50 16 V84', 'M36 16 H64', 'M36 84 H64'],
  J: ['M62 16 V66 C62 90 32 90 30 68', 'M46 16 H78'],
  K: ['M30 16 V84', 'M72 16 L30 54', 'M44 42 L74 84'],
  L: ['M32 16 V84 H72'],
  M: ['M24 16 V84', 'M24 16 L50 62 L76 16', 'M76 16 V84'],
  N: ['M28 16 V84', 'M28 16 L72 84', 'M72 16 V84'],
  O: [ring(50, 50, 26, 34)],
  P: ['M30 16 V84', 'M30 16 H54 C78 16 78 52 54 52 H30'],
  Q: [ring(50, 50, 26, 34), 'M58 66 L78 88'],
  R: ['M30 16 V84', 'M30 16 H54 C78 16 78 50 54 50 H30', 'M50 50 L74 84'],
  S: ['M70 28 C62 10 30 12 30 32 C30 50 70 50 70 68 C70 90 34 90 28 72'],
  T: ['M24 16 H76', 'M50 16 V84'],
  U: ['M28 16 V60 C28 90 72 90 72 60 V16'],
  V: ['M24 16 L50 84 L76 16'],
  W: ['M18 16 L34 84 L50 36 L66 84 L82 16'],
  X: ['M26 16 L74 84', 'M74 16 L26 84'],
  Y: ['M26 16 L50 50', 'M74 16 L50 50 V84'],
  Z: ['M26 16 H74 L26 84 H76'],
};

/** 소문자: 기준선 72, 작은 글자 높이 40~72, 올라가는 획 12, 내려가는 획 92 (굵게 칠해도 칸 안에 들어오게) */
const bowl = 'M66 50 C58 38 34 40 34 56 C34 74 58 76 66 62';
export const LOWER_STROKES: Record<string, string[]> = {
  a: [bowl, 'M66 40 V72'],
  b: ['M34 12 V72', 'M34 52 C42 38 68 40 68 56 C68 74 42 76 34 62'],
  c: ['M66 48 C56 36 34 40 34 56 C34 74 56 76 66 64'],
  d: [bowl, 'M66 12 V72'],
  e: ['M36 56 H66 C66 38 34 36 34 56 C34 76 58 76 66 66'],
  f: ['M64 18 C54 8 44 14 44 28 V72', 'M32 40 H58'],
  g: [bowl, 'M66 40 V78 C66 94 42 94 35 84'],
  h: ['M34 12 V72', 'M34 52 C44 36 66 38 66 54 V72'],
  i: ['M50 40 V72', dot(50, 24)],
  j: ['M54 40 V78 C54 94 36 94 31 84', dot(54, 24)],
  k: ['M34 12 V72', 'M64 40 L34 60', 'M44 54 L66 72'],
  l: ['M50 12 V72'],
  m: ['M24 40 V72', 'M24 50 C30 38 50 38 50 52 V72', 'M50 50 C56 38 76 38 76 52 V72'],
  n: ['M34 40 V72', 'M34 52 C44 36 66 38 66 54 V72'],
  o: [ring(50, 56, 17, 16)],
  p: ['M34 40 V92', 'M34 52 C42 38 68 40 68 56 C68 74 42 76 34 62'],
  q: [bowl, 'M66 40 V92'],
  r: ['M38 40 V72', 'M38 54 C44 42 56 38 66 44'],
  s: ['M64 46 C58 38 36 38 36 48 C36 58 64 54 64 64 C64 76 40 74 34 66'],
  t: ['M46 18 V62 C46 74 58 74 64 68', 'M32 40 H60'],
  u: ['M34 40 V58 C34 76 58 76 66 60', 'M66 40 V72'],
  v: ['M30 40 L50 72 L70 40'],
  w: ['M22 40 L36 72 L50 46 L64 72 L78 40'],
  x: ['M32 40 L68 72', 'M68 40 L32 72'],
  y: ['M32 40 L50 70', 'M68 40 L46 80 C42 90 34 92 28 87'],
  z: ['M32 40 H68 L32 72 H68'],
};

/* ---------- 받침 없는 글자: 자음 + 모음 ---------- */

const HANGUL_BASE = 0xac00;
const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
/** path의 좌표를 (x·sx+dx, y·sy+dy)로 옮긴다. 이 파일에서 쓰는 명령(M L H V C Q)만 다룬다 */
export function transformPath(d: string, sx: number, sy: number, dx: number, dy: number): string {
  const f = (v: number) => +v.toFixed(1);
  return d.replace(/([MLHVCQ])([^MLHVCQ]*)/g, (_, c: string, rest: string) => {
    const n = rest.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (c === 'H') return `H${n.map((v) => f(v * sx + dx)).join(' ')}`;
    if (c === 'V') return `V${n.map((v) => f(v * sy + dy)).join(' ')}`;
    return c + n.map((v, i) => (i % 2 === 0 ? f(v * sx + dx) : f(v * sy + dy))).join(' ');
  });
}

/** 자음 자리: [가로 배율, 세로 배율, 가로 옮김, 세로 옮김] */
type Box = [number, number, number, number];
/**
 * 글자 안에서의 모음 모양과 그때 자음이 들어갈 자리.
 * 옆으로 붙는 모음(ㅏㅑㅓㅕㅣ)은 자음이 왼쪽에 길쭉하게, 아래로 붙는 모음(ㅗㅛㅜㅠㅡ)은 자음이 위에 납작하게 들어간다.
 */
const IN_SYLLABLE: Record<string, { side: boolean; box: Box; v: string[] }> = {
  ㅏ: { side: true, box: [0.6, 0.7, 0, 13], v: ['M70 12 V88', 'M70 48 H88'] },
  ㅑ: { side: true, box: [0.6, 0.7, 0, 13], v: ['M70 12 V88', 'M70 37 H88', 'M70 59 H88'] },
  ㅓ: { side: true, box: [0.54, 0.7, 6, 13], v: ['M61 48 H79', 'M79 12 V88'] },
  ㅕ: { side: true, box: [0.54, 0.7, 6, 13], v: ['M61 37 H79', 'M61 59 H79', 'M79 12 V88'] },
  ㅣ: { side: true, box: [0.62, 0.7, 5, 13], v: ['M78 12 V88'] },
  ㅗ: { side: false, box: [0.7, 0.58, 15, 3], v: ['M50 62 V80', 'M14 80 H86'] },
  ㅛ: { side: false, box: [0.7, 0.58, 15, 3], v: ['M39 62 V80', 'M61 62 V80', 'M14 80 H86'] },
  ㅜ: { side: false, box: [0.7, 0.58, 15, 3], v: ['M14 62 H86', 'M50 62 V88'] },
  ㅠ: { side: false, box: [0.7, 0.58, 15, 3], v: ['M14 62 H86', 'M39 62 V86', 'M61 62 V86'] },
  ㅡ: { side: false, box: [0.7, 0.66, 15, 6], v: ['M14 78 H86'] },
};
/** 옆으로 붙는 모음 앞에서는 ㄱ·ㅋ의 세로획을 왼쪽 아래로 삐친다 (가, 거, 기 / 카, 커, 키) */
const SIDE_FORM: Record<string, string[]> = {
  ㄱ: ['M24 26 H74 Q72 60 40 82'],
  ㅋ: ['M24 24 H74 Q72 58 42 80', 'M24 50 H67'],
};

function composeSyllable(ch: string): string[] | undefined {
  const code = ch.charCodeAt(0) - HANGUL_BASE;
  if (ch.length !== 1 || !(code >= 0 && code < 11172) || code % 28 !== 0) return undefined; // 받침 있는 글자는 없음
  const c = CHO[Math.floor(code / 588)], v = JUNG[Math.floor((code % 588) / 28)];
  const place = IN_SYLLABLE[v];
  const cs = (place?.side ? SIDE_FORM[c] : undefined) ?? JAMO_STROKES[c];
  if (!cs || !place) return undefined;
  const [sx, sy, dx, dy] = place.box;
  return [...cs.map((d) => transformPath(d, sx, sy, dx, dy)), ...place.v];
}

const cache = new Map<string, string[] | undefined>();
/** 글자의 획 목록 (없으면 undefined → 점선 따라 쓰기로) */
export function strokesOf(ch: string): string[] | undefined {
  if (!cache.has(ch)) cache.set(ch, DIGIT_STROKES[ch] ?? JAMO_STROKES[ch] ?? UPPER_STROKES[ch] ?? LOWER_STROKES[ch] ?? composeSyllable(ch));
  return cache.get(ch);
}
export const hasStrokes = (chars: string[]) => chars.every((c) => !!strokesOf(c));
