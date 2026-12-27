// 진행 기록 저장: 기기 안(IndexedDB)에만 저장한다. 아이 이름도 여기에만 있다.
import { signal } from '@preact/signals';
import { set } from 'idb-keyval';
import type { CharId, Outfit } from '../characters';
import { LEGACY } from '../characters/items';
import { ENG_LEVEL_FROM_V1 } from '../content/sym';

export interface Settings {
  /** 말 빠르기 0.6~1.2 */
  rate: number;
  /** 말하기 판정 0 너그럽게 / 1 보통 / 2 정확하게 */
  micLv: number;
  /** 말하기 놀이에서 마이크 쓰기. 끄면 늘 "말하고 ⭕ 누르기" */
  mic: boolean;
  /** 쓰기 판정 0 너그럽게 / 1 보통 / 2 정확하게 */
  writeLv: number;
  /** 숫자 6·7단계 바로 열기 */
  unlockAll: boolean;
  /** 읽어 주는 목소리: 미리 만든 음성 파일 / 기기 목소리 */
  voice: 'clips' | 'device';
  /** 효과음 */
  sfx: boolean;
  /** 시간 약속: 하루에 놀이하는 시간(분). 0이면 정하지 않음 */
  dailyMin: number;
  /** 오늘만 더 놀기로 한 시간 (날짜, 분) */
  extra: { day: string; min: number };
}

export interface State {
  v: 2;
  createdAt: string;
  setupDone: boolean;
  profile: { name: string; writeName: string };
  /** 아이를 나타내는 동물 얼굴 그림 (아이가 둘 이상일 때 고르는 화면. 빈칸이면 순서대로) */
  face: string;
  settings: Settings;
  stars: number;
  /** 지금까지 모은 별 (쓴 별 포함) */
  earned: number;
  numLv: number;
  /** 한글·영어 나라에서 보고 있는 단계 */
  korLv: number;
  engLv: number;
  /** 영어 단계 번호의 판(2 = 큰 글자 7단계 + 작은 글자 4단계 + 낱말 3단계). 옛 기록을 옮길 때 본다 */
  engV: number;
  /** 마지막으로 놀이를 끝낸 나라 (오늘의 모험이 나라를 번갈아 권하는 데 쓴다) */
  lastWorld: string;
  /** 놀이별 끝낸 횟수 */
  done: Record<string, number>;
  /** 가진 캐릭터·아이템 id */
  own: string[];
  cur: CharId;
  /** 친구마다 입은 것 */
  eq: Record<string, Outfit>;
  /** 친구마다 마음(간식을 주면 올라감) */
  hearts: Record<string, number>;
  /** 문제 단위 기록: 'num:36', 'cons:ㄱ', 'en:A' → 맞힘/틀림 (맞춤 출제·부모 화면용) */
  stats: Record<string, { ok: number; miss: number; last: number }>;
  /** 글자 외우기 기록: 'cons:ㄱ', 'vow:ㅏ', 'en:A', 'enl:a' (core/letters.ts) */
  letters: Record<string, LetterRec>;
  /** 날짜별 기록 */
  days: Record<string, { plays: number; stars: number; sec?: number }>;
  /** 모험 지도 (키: 'num-3' = 숫자 나라 3단계) */
  maps: Record<string, AdventureMap>;

  /* ----- 친구 마을 ----- */
  /** 사 두고 아직 안 놓은 방 물건 수 */
  bag: Record<string, number>;
  /** 친구마다 방·마당 꾸민 것 */
  homes: Record<string, Partial<Record<SpaceKind, Space>>>;
  /** 정원: 밭 칸 (비었으면 null) */
  plots: (Plot | null)[];
  /** 부엌 재료 (정원에서 딴 것) */
  pantry: Record<string, number>;
  /** 요리마다 만든 횟수 */
  cooked: Record<string, number>;
  /** 모은 스티커 id */
  stickers: string[];
  /** 놀이 기구마다 넣은 별 (값만큼 차면 완성) */
  park: Record<string, number>;
  /** 친구마다 선물을 받은 마음 단계 */
  heartLv: Record<string, number>;
  /** 오늘의 선물(공짜 스티커)을 받은 날짜 */
  giftDay: string;
  /** 음악실: 별로 산 악기·노래, 노래마다 끝까지 따라 친 횟수 */
  music: MusicState;
  /** 동물 농장: 넓이(동물+알 자리), 둥지의 알, 깨어난 동물 */
  farm: FarmState;
  /** 색칠 공부: 산 그림·특별 물감, 그림마다 칠한 색, 숫자대로 다 칠해 별을 받은 그림 */
  art: ArtState;
}

/**
 * 글자 하나를 외운 정도. h = 이름을 묻는 문제의 최근 결과(o 첫 번에 맞힘 / x 틀림, 여덟 개까지),
 * from = 지금 이어서 맞히고 있는 것의 첫날, met = 마지막으로 "만나기"를 한 날, got = 글자 카드를 받은 날
 */
export interface LetterRec { h: string; from: string; met: string; got: string }
function normalizeLetters(raw: unknown): State['letters'] {
  const out: State['letters'] = {};
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  for (const [k, v] of Object.entries(raw && typeof raw === 'object' ? raw : {})) {
    if (!v || typeof v !== 'object') continue;
    const r = v as Partial<LetterRec>;
    out[k] = { h: str(r.h).replace(/[^ox]/g, '').slice(-8), from: str(r.from), met: str(r.met), got: str(r.got) };
  }
  return out;
}

/** 색칠 공부: pages·paints = 별로 산 그림·특별 물감 id(공짜인 것은 적지 않는다), col = 그림마다 칸에 칠한 물감 id, bonus = 숫자대로 다 칠해 별을 받은 그림 id */
export interface ArtState { pages: string[]; paints: string[]; col: Record<string, Record<string, string>>; bonus: string[] }
function normalizeArt(raw: unknown): ArtState {
  const a = (raw && typeof raw === 'object' ? raw : {}) as Partial<ArtState>;
  const ids = (v: unknown) => [...new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])];
  const col: ArtState['col'] = {};
  for (const [k, v] of Object.entries(a.col && typeof a.col === 'object' ? a.col : {})) if (v && typeof v === 'object') col[k] = { ...v };
  return { pages: ids(a.pages), paints: ids(a.paints), col, bonus: ids(a.bonus) };
}

/** 둥지의 알: a = 동물 id, grow = 품은 뒤 끝낸 놀이 수 */
export interface FarmEgg { a: string; grow: number }
/** 농장 동물: food = 먹은 양(자람), meals = 이번 놀이 뒤 먹은 횟수(배부름), prod = 선물(달걀·우유…)까지 센 놀이 수 */
export interface FarmPet { a: string; food: number; meals: number; prod: number }
export interface FarmState { size: number; eggs: (FarmEgg | null)[]; pets: FarmPet[] }
const FARM_SIZE = 6, FARM_NESTS = 3;
const num0 = (v: unknown) => (typeof v === 'number' && v > 0 ? Math.floor(v) : 0);
function normalizeFarm(raw: unknown): FarmState {
  const f = (raw && typeof raw === 'object' ? raw : {}) as Partial<FarmState>;
  const seen = new Set<string>();
  const fresh = (x: unknown): x is { a: string } => !!x && typeof (x as FarmEgg).a === 'string' && !seen.has((x as FarmEgg).a) && !!seen.add((x as FarmEgg).a);
  const pets = (Array.isArray(f.pets) ? f.pets : []).filter(fresh).map((p) => ({ a: p.a, food: num0(p.food), meals: num0(p.meals), prod: num0(p.prod) }));
  const eggs = Array.from({ length: FARM_NESTS }, (_, i) => { const e = Array.isArray(f.eggs) ? f.eggs[i] : null; return fresh(e) ? { a: e.a, grow: num0(e.grow) } : null; });
  return { size: Math.max(FARM_SIZE, num0(f.size)), eggs, pets };
}

export type SpaceKind = 'room' | 'yard';
/** 놓은 물건 하나: x, y는 화면 안 위치(%), s는 크기 배율, f는 좌우 뒤집기, z는 앞뒤 순서(클수록 앞. 놓거나 옮길 때마다 맨 앞이 된다) */
export interface Placed { k: number; id: string; x: number; y: number; s: number; f?: boolean; z?: number }
export interface Space { wall?: string; floor?: string; me?: { x: number; y: number; z?: number }; items: Placed[] }
export interface Plot { seed: string; grow: number }
/** 음악실: inst·songs = 산 악기·노래 id(공짜인 것은 적지 않는다), done = 노래마다 끝까지 따라 친 횟수 */
export interface MusicState { inst: string[]; songs: string[]; done: Record<string, number> }
function normalizeMusic(raw: unknown): MusicState {
  const m = (raw && typeof raw === 'object' ? raw : {}) as Partial<MusicState>;
  const ids = (v: unknown) => [...new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])];
  return { inst: ids(m.inst), songs: ids(m.songs), done: { ...(m.done && typeof m.done === 'object' ? m.done : {}) } };
}

export interface AdventureMap {
  /** 칸마다 놀이 id. 마지막 칸은 보물 상자(자물쇠) */
  nodes: string[];
  /** 칸마다 문제 수 */
  counts: number[];
  /** 끝낸 칸 수 */
  cleared: number;
  theme: string;
  /** 이 단계에서 몇 번째 지도인지 (0부터) */
  made: number;
  /** 보물 상자 보상을 받았는가 */
  rewarded: boolean;
}

/** 첫째 아이의 저장 자리. 둘째부터는 뒤에 id가 붙는다 (core/kids.ts) */
export const STATE_KEY = 'banjjak-state';

export function defaults(): State {
  return {
    v: 2,
    createdAt: new Date().toISOString(),
    setupDone: false,
    profile: { name: '', writeName: '' },
    face: '',
    settings: { rate: 0.9, micLv: 0, mic: true, writeLv: 0, unlockAll: false, voice: 'clips', sfx: true, dailyMin: 0, extra: { day: '', min: 0 } },
    stars: 5,
    earned: 0,
    numLv: 1,
    korLv: 1,
    engLv: 1,
    engV: 2,
    lastWorld: '',
    done: {},
    own: ['mermaid'],
    cur: 'mermaid',
    eq: {},
    hearts: {},
    stats: {},
    letters: {},
    days: {},
    maps: {},
    bag: {},
    homes: {},
    plots: Array(6).fill(null),
    pantry: {},
    cooked: {},
    stickers: [],
    park: {},
    heartLv: {},
    giftDay: '',
    music: normalizeMusic(null),
    farm: normalizeFarm(null),
    art: normalizeArt(null),
  };
}

/** 저장된 값(옛 버전·가져온 파일 포함)을 지금 형식에 맞춘다 */
export function normalizeState(raw: unknown): State {
  const d = defaults();
  if (!raw || typeof raw !== 'object') return d;
  const o = raw as Partial<State>;
  const own = (Array.isArray(o.own) && o.own.length ? o.own : d.own).map((id) => LEGACY[id] ?? id);
  const eng = migrateEng(o);
  return {
    ...d,
    ...o,
    ...eng,
    v: 2,
    profile: { ...d.profile, ...(o.profile ?? {}) },
    face: typeof o.face === 'string' ? o.face : '',
    settings: { ...d.settings, ...(o.settings ?? {}) },
    eq: migrateEq(o.eq),
    hearts: { ...(o.hearts ?? {}) },
    done: eng.done,
    own: [...new Set(own)],
    stats: { ...(o.stats ?? {}) },
    letters: normalizeLetters(o.letters),
    days: { ...(o.days ?? {}) },
    maps: eng.maps,
    bag: { ...(o.bag ?? {}) },
    homes: { ...(o.homes ?? {}) },
    plots: Array.isArray(o.plots) && o.plots.length >= d.plots.length ? o.plots : d.plots,
    pantry: { ...(o.pantry ?? {}) },
    cooked: { ...(o.cooked ?? {}) },
    stickers: Array.isArray(o.stickers) ? [...new Set(o.stickers)] : [],
    park: { ...(o.park ?? {}) },
    heartLv: { ...(o.heartLv ?? {}) },
    giftDay: typeof o.giftDay === 'string' ? o.giftDay : '',
    music: normalizeMusic(o.music),
    farm: normalizeFarm(o.farm),
    art: normalizeArt(o.art),
  };
}

/**
 * 영어 단계 번호 옮기기: 알파벳을 4단계(여섯 글자씩)에서 큰 글자 7단계 + 작은 글자 4단계로 잘게 나누면서 번호가 바뀌었다.
 * 지금 단계·모험 지도·놀이 횟수의 옛 번호를 새 번호로 옮긴다(알파벳은 같은 글자가 처음 나오는 쉬운 쪽으로).
 * 옛 번호에 딸린 것 중 새 번호가 없는 것은 없다(옛 1~7 모두 옮길 곳이 있다). 글자마다의 기록(stats)은 그대로 쓴다.
 */
function migrateEng(o: Partial<State>): Pick<State, 'engLv' | 'engV' | 'done' | 'maps'> {
  const done = { ...(o.done ?? {}) }, maps = { ...(o.maps ?? {}) };
  const lv = typeof o.engLv === 'number' && o.engLv >= 1 ? Math.floor(o.engLv) : 1;
  if (o.engV === 2) return { engLv: lv, engV: 2, done, maps };
  const to = (n: number) => ENG_LEVEL_FROM_V1[n] ?? n;
  const moved = <T,>(src: Record<string, T>, re: RegExp): Record<string, T> => {
    const out: Record<string, T> = {};
    for (const k of Object.keys(src)) {
      const m = re.exec(k);
      out[m ? `eng-${to(+m[1])}${m[2]}` : k] = src[k];
    }
    return out;
  };
  return { engLv: to(lv), engV: 2, done: moved(done, /^eng-(\d+)(-.*)$/), maps: moved(maps, /^eng-(\d+)()$/) };
}

/** v1 옷장 형식({acc:[], col:{'--tail': 'm-t1'}})을 새 형식({slots, col})으로 */
function migrateEq(eq: unknown): Record<string, Outfit> {
  const out: Record<string, Outfit> = {};
  if (!eq || typeof eq !== 'object') return out;
  for (const [ch, v] of Object.entries(eq as Record<string, Record<string, unknown>>)) {
    if (v && 'slots' in v) { out[ch] = { slots: { ...(v.slots as object) }, col: { ...(v.col as object) } }; continue; }
    const o: Outfit = { slots: {}, col: {} };
    for (const old of (v?.acc as string[] | undefined) ?? []) {
      const id = LEGACY[old];
      if (id) o.slots[id.split('-')[0] as keyof Outfit['slots']] = id;
    }
    for (const old of Object.values((v?.col as Record<string, string> | undefined) ?? {})) {
      const m = /^col-([a-z]+)-([a-z]+)$/.exec(LEGACY[old] ?? '');
      if (m) (o.col as Record<string, string>)[m[1]] = m[2];
    }
    out[ch] = o;
  }
  return out;
}

export const state = signal<State>(defaults());
/** 별 알약이 통통 튀는 효과용 */
export const starBump = signal(0);

// 바뀔 때마다 곧바로 저장한다 (앱을 바로 닫아도 남게). 같은 순간의 여러 변경은 한 번에.
let queued = false;
/** 지금 아이의 저장 자리 */
let slot = STATE_KEY;
/** 저장을 막았는가 (기록을 못 읽었거나, 막 지웠을 때) */
let frozen = false;
export const freeze = () => { frozen = true; };
/** 기록을 읽지 못했는가 (처음 실행 화면이 새 기록을 만들지 않게) */
export const loadFailed = signal(false);
/** 다른 아이의 기록으로 바꿔 끼운다. 앞 아이의 것은 앞 아이의 자리에 먼저 저장한다 */
export function openSlot(key: string, s: State) {
  if (queued) void flush();
  slot = key;
  state.value = s;
}
function persistSoon() {
  if (queued) return;
  queued = true;
  queueMicrotask(() => {
    queued = false;
    flush();
  });
}
export async function flush() {
  if (frozen) return;
  try {
    await set(slot, state.value);
  } catch (e) {
    console.warn('저장 실패', e);
  }
}

/** 기록을 읽은 뒤 한 번 (core/kids.ts) */
export function startSaving() {
  // 저장소가 자동으로 지워지지 않게 요청 (홈 화면 앱은 대부분 허용됨)
  navigator.storage?.persist?.().catch(() => { /* 무시 */ });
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

/** 놀이 하나를 끝냈을 때 (정원의 식물도 한 칸씩 자란다) */
export function recordPlay(key: string) {
  mutate((s) => {
    s.done[key] = (s.done[key] || 0) + 1;
    const t = (s.days[today()] ??= { plays: 0, stars: 0 });
    t.plays++;
    for (const p of s.plots) if (p) p.grow++;
    // 동물 농장: 알은 한 칸 더 품고, 동물은 다시 배가 고파지고, 선물까지 한 판 가까워진다
    for (const e of s.farm.eggs) if (e) e.grow++;
    for (const p of s.farm.pets) { p.meals = 0; p.prod++; }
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

export const childName = () => state.value.profile.name.trim() || '친구';

/* ---------- 기록 내보내기 / 가져오기 ---------- */

/** 아이마다 파일 이름이 다르게 이름을 넣는다 (파일 이름에 못 쓰는 글자는 뺀다) */
export function exportFileName() {
  const name = state.value.profile.name.trim().replace(/[^\p{L}\p{N}]+/gu, '');
  return `banjjak-record-${name ? name + '-' : ''}${today()}.json`;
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
  const face = state.value.face;
  state.value = normalizeState({ ...s, face: face || s.face });
  persistSoon();
}

export function resetState() {
  const { profile, face } = state.value;
  state.value = { ...defaults(), setupDone: true, profile, face };
  persistSoon();
}
