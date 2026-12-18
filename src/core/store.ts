// 진행 기록 저장: 기기 안(IndexedDB)에만 저장한다. 아이 이름도 여기에만 있다.
import { signal } from '@preact/signals';
import { get, set } from 'idb-keyval';
import type { CharId, Outfit } from '../characters';

export interface Settings {
  /** 말 빠르기 0.6~1.2 */
  rate: number;
  /** 말하기 판정 0 너그럽게 / 1 보통 / 2 정확하게 */
  micLv: number;
  /** 쓰기 판정 0 너그럽게 / 1 보통 / 2 정확하게 */
  writeLv: number;
  /** 숫자 6·7단계 바로 열기 */
  unlockAll: boolean;
  /** 읽어 주는 목소리: 미리 만든 음성 파일 / 기기 목소리 */
  voice: 'clips' | 'device';
  /** 효과음 */
  sfx: boolean;
}

export interface State {
  v: 2;
  createdAt: string;
  setupDone: boolean;
  profile: { name: string; writeName: string };
  settings: Settings;
  stars: number;
  /** 지금까지 모은 별 (쓴 별 포함) */
  earned: number;
  numLv: number;
  /** 놀이별 끝낸 횟수 */
  done: Record<string, number>;
  /** 가진 캐릭터·아이템 id */
  own: string[];
  cur: CharId;
  eq: Record<string, Outfit>;
  /** 문제 단위 기록: 'num:36', 'cons:ㄱ', 'en:A' → 맞힘/틀림 (맞춤 출제·부모 화면용) */
  stats: Record<string, { ok: number; miss: number; last: number }>;
  /** 날짜별 기록 */
  days: Record<string, { plays: number; stars: number }>;
}

const KEY = 'banjjak-state';

export function defaults(): State {
  return {
    v: 2,
    createdAt: new Date().toISOString(),
    setupDone: false,
    profile: { name: '', writeName: '' },
    settings: { rate: 0.9, micLv: 0, writeLv: 0, unlockAll: false, voice: 'clips', sfx: true },
    stars: 5,
    earned: 0,
    numLv: 1,
    done: {},
    own: ['mermaid'],
    cur: 'mermaid',
    eq: { mermaid: { acc: [], col: {} }, unicorn: { acc: [], col: {} }, fairy: { acc: [], col: {} } },
    stats: {},
    days: {},
  };
}

/** 저장된 값(옛 버전·가져온 파일 포함)을 지금 형식에 맞춘다 */
export function normalizeState(raw: unknown): State {
  const d = defaults();
  if (!raw || typeof raw !== 'object') return d;
  const o = raw as Partial<State>;
  return {
    ...d,
    ...o,
    v: 2,
    profile: { ...d.profile, ...(o.profile ?? {}) },
    settings: { ...d.settings, ...(o.settings ?? {}) },
    eq: { ...d.eq, ...(o.eq ?? {}) },
    done: { ...(o.done ?? {}) },
    own: Array.isArray(o.own) && o.own.length ? o.own : d.own,
    stats: { ...(o.stats ?? {}) },
    days: { ...(o.days ?? {}) },
  };
}

export const state = signal<State>(defaults());
/** 별 알약이 통통 튀는 효과용 */
export const starBump = signal(0);

let timer: ReturnType<typeof setTimeout> | undefined;
function persistSoon() {
  clearTimeout(timer);
  timer = setTimeout(flush, 250);
}
export async function flush() {
  clearTimeout(timer);
  try {
    await set(KEY, state.value);
  } catch (e) {
    console.warn('저장 실패', e);
  }
}

export async function loadState() {
  try {
    state.value = normalizeState(await get(KEY));
  } catch {
    state.value = defaults();
  }
  // 저장소가 자동으로 지워지지 않게 요청 (홈 화면 앱은 대부분 허용됨)
  try {
    await navigator.storage?.persist?.();
  } catch {
    /* 무시 */
  }
  addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
  addEventListener('pagehide', () => flush());
}

/** 상태 바꾸기: 복사본을 고쳐서 바꿔 끼운다 */
export function mutate(fn: (s: State) => void) {
  const n = structuredClone(state.value);
  fn(n);
  state.value = n;
  persistSoon();
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function addStars(n: number) {
  mutate((s) => {
    s.stars += n;
    s.earned += n;
    const t = (s.days[today()] ??= { plays: 0, stars: 0 });
    t.stars += n;
  });
  starBump.value++;
}

/** 놀이 하나를 끝냈을 때 */
export function recordPlay(key: string) {
  mutate((s) => {
    s.done[key] = (s.done[key] || 0) + 1;
    const t = (s.days[today()] ??= { plays: 0, stars: 0 });
    t.plays++;
  });
}

/** 문제 하나의 결과 (첫 시도에 맞혔는가) */
export function recordAnswer(itemKey: string | undefined, ok: boolean) {
  if (!itemKey) return;
  mutate((s) => {
    const r = (s.stats[itemKey] ??= { ok: 0, miss: 0, last: 0 });
    if (ok) r.ok++;
    else r.miss++;
    r.last = Date.now();
  });
}

export const childName = () => state.value.profile.name || '친구';

/* ---------- 기록 내보내기 / 가져오기 ---------- */

export function exportFileName() {
  return `banjjak-record-${today()}.json`;
}

export async function exportRecord(): Promise<'shared' | 'downloaded'> {
  await flush();
  const json = JSON.stringify({ app: 'banjjak-school', exportedAt: new Date().toISOString(), state: state.value }, null, 1);
  const file = new File([json], exportFileName(), { type: 'application/json' });
  // 아이패드: 공유 시트 → "파일에 저장"
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: '반짝 학교 기록' });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'shared';
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'downloaded';
}

/** 가져올 파일을 읽어서 확인만 한다 (바꾸기는 replaceState) */
export async function readRecordFile(f: File): Promise<State> {
  const data = JSON.parse(await f.text());
  const raw = data?.app === 'banjjak-school' ? data.state : data;
  if (!raw || typeof raw !== 'object' || !('stars' in raw)) throw new Error('반짝 학교 기록 파일이 아니에요.');
  return normalizeState(raw);
}

export function replaceState(s: State) {
  state.value = normalizeState(s);
  persistSoon();
}

export function resetState() {
  const keepProfile = state.value.profile;
  state.value = { ...defaults(), setupDone: true, profile: keepProfile };
  persistSoon();
}
