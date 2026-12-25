// 한국어 도우미: 받침·조사, 숫자 읽기(한자어·고유어), 자모 분해, 글자 조합.

const HANGUL_BASE = 0xac00;
const HANGUL_END = 11172;

/** 마지막 글자에 받침이 있는가 */
export function hasBatchim(w: string): boolean {
  const c = w.charCodeAt(w.length - 1) - HANGUL_BASE;
  return c >= 0 && c < HANGUL_END && c % 28 > 0;
}

/** 받침에 따라 조사 고르기: josa('사과','을','를') → '사과를' */
export const josa = (w: string, withB: string, without: string) => w + (hasBatchim(w) ? withB : without);

/** '으로/로' (ㄹ 받침은 '로') */
export function ro(w: string): string {
  const c = w.charCodeAt(w.length - 1) - HANGUL_BASE;
  return w + (c >= 0 && c < HANGUL_END && c % 28 > 0 && c % 28 !== 8 ? '으로' : '로');
}

/** 아이를 부르는 말: 하늘 → 하늘아, 지우 → 지우야, Emma → Emma */
export const callName = (name: string) => (/[a-z]$/i.test(name) ? name : josa(name || '친구', '아', '야'));

const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
/** 한자어 수: 36 → 삼십육 */
export function sino(n: number): string {
  if (!n) return '영';
  let s = '';
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
  if (h) s += (h > 1 ? D[h] : '') + '백';
  if (t) s += (t > 1 ? D[t] : '') + '십';
  if (o) s += D[o];
  return s;
}

const NO = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
const NT = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
/** 고유어 수: 36 → 서른여섯 (1~99) */
export const native = (n: number) => (n > 0 && n < 100 ? NT[Math.floor(n / 10)] + NO[n % 10] : '');

/** 세는 말 앞에 붙는 고유어 수: 4 → 네 (네 개), 20 → 스무 (스무 개), 21 → 스물한. "넷 개"가 되지 않게 단위 앞에는 이걸 쓴다 */
export function counter(n: number): string {
  if (n === 20) return '스무';
  const o = ['', '한', '두', '세', '네'][n % 10];
  return o ? native(n - (n % 10)) + o : native(n);
}

/** 백·십·낱개 설명 */
export function placeText(n: number): string {
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
  const a: string[] = [];
  if (h) a.push(`백 ${h}개`);
  if (t) a.push(`십 묶음 ${t}개`);
  if (o) a.push(`낱개 ${o}개`);
  return n >= 10 ? a.join(' · ') : '';
}

/** 초성 인덱스(0~18) + 중성 인덱스(0~20) → 글자 */
export const compose = (cho: number, jung: number, jong = 0) =>
  String.fromCharCode(HANGUL_BASE + (cho * 21 + jung) * 28 + jong);

/** 글자를 조합형 자모 문자열로: 말하기 판정에서 자모 단위로 비교 */
export function toJamo(s: string): string {
  let o = '';
  for (const ch of s) {
    const c = ch.charCodeAt(0) - HANGUL_BASE;
    if (c >= 0 && c < HANGUL_END) {
      o += String.fromCharCode(0x1100 + Math.floor(c / 588), 0x1161 + Math.floor((c % 588) / 28));
      const j = c % 28;
      if (j) o += String.fromCharCode(0x11a7 + j);
    } else o += ch;
  }
  return o;
}

export const normalize = (s: string) => String(s).toLowerCase().replace(/[^0-9a-z가-힣]/g, '');

export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const q = [i];
    for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[n];
}

/** 들린 후보(alts) 중 하나가 정답(targets) 중 하나와 자모 단위로 충분히 가까운가. tol = 허용 오차 비율 */
export function soundsLike(alts: string[], targets: string[], tol: number): boolean {
  const T = targets.filter(Boolean).map((t) => toJamo(normalize(t)));
  for (const a0 of alts) {
    const a = toJamo(normalize(a0));
    if (!a) continue;
    for (const t of T) {
      if (!t) continue;
      if (a.includes(t)) return true;
      if (levenshtein(a, t) / t.length <= tol) return true;
      for (let i = 0; i + t.length <= a.length; i++) if (levenshtein(a.substr(i, t.length), t) / t.length <= tol) return true;
    }
  }
  return false;
}

/** 숫자를 말했는가: 숫자로 받아 적혔거나, 한자어·고유어 읽기와 가까우면 정답 */
export function heardNumber(alts: string[], n: number, tol: number): boolean {
  for (const a of alts) {
    const ds = String(a).match(/\d+/g);
    if (ds && ds.some((d) => +d === n)) return true;
  }
  return soundsLike(alts, [sino(n), native(n)], Math.min(tol, 0.12));
}
