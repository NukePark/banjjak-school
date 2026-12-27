// 한 기기에서 여러 아이: 아이마다 기록을 따로 저장한다.
//  - 첫째 아이의 기록은 예전부터 쓰던 자리(banjjak-state)에 그대로 있다. 옮기지 않는다 (옮기다 잃어버릴 일이 없게).
//  - 둘째부터는 banjjak-state:<아이 id>. 순서와 마지막으로 논 아이는 banjjak-kids에 적는다.
//  - 아이를 바꾸는 것은 앱을 막 연 "누가 놀까?" 화면에서만 한다. 다른 곳에서 바꾸려면 앱을 다시 연다(restart).
//    놀이가 남긴 타이머나 고르던 악기·물감이 다른 아이에게 넘어가지 않게 하려는 것.
import { signal } from '@preact/signals';
import { del, get, keys, set } from 'idb-keyval';
import type { CharId, Outfit } from '../characters';
import { goHome, modal, route } from '../ui/router';
import { defaults, flush, freeze, loadFailed, normalizeState, openSlot, startSaving, state, STATE_KEY, type State } from './store';
import { flushUsage } from './usage';

export interface Kid { id: string; name: string; face: string; ch: CharId; outfit?: Outfit; stars: number }

/** 첫째 아이의 id (예전 저장 자리) */
export const FIRST = 'main';
export const MAX_KIDS = 6;
/** 아이마다 고르는 동물 얼굴 (글을 못 읽어도 자기 것을 알아보게) */
export const FACES = ['rabbit', 'bear', 'panda', 'koala', 'tiger', 'fox', 'frog', 'cat', 'dog', 'pig', 'lion', 'frontchick'];

const ROSTER = 'banjjak-kids';
/** 다시 연 뒤에 할 일 (한 번 읽고 지운다) */
const NEXT = 'banjjak-next';
const keyOf = (id: string) => (id === FIRST ? STATE_KEY : `${STATE_KEY}:${id}`);
const idOf = (key: unknown) => (key === STATE_KEY ? FIRST : typeof key === 'string' && key.startsWith(STATE_KEY + ':') ? key.slice(STATE_KEY.length + 1) : '');

/** 이 기기의 아이들 (순서대로) */
export const kids = signal<Kid[]>([]);
/** 지금 노는 아이의 id */
export const kidId = signal(FIRST);
/** "누가 놀까?" 화면이 열려 있는가 */
export const whoOpen = signal(false);
/** 다시 연 뒤 부모 화면으로 바로 갈 것인가 */
export const openParent = signal(false);

let saved = new Map<string, State>();
const cardOf = (id: string, s: State, i: number): Kid => ({ id, name: s.profile.name.trim(), face: FACES.includes(s.face) ? s.face : FACES[i % FACES.length], ch: s.own.includes(s.cur) ? s.cur : 'mermaid', outfit: s.eq[s.cur], stars: s.stars });
/** 아이 목록. 지금 아이는 방금 바뀐 것(이름·별)까지 보여 준다 */
export const kidList = () => kids.value.map((k, i) => (k.id === kidId.value ? cardOf(k.id, state.value, i) : k));
const saveRoster = (cur: string, ids = kids.value.map((k) => k.id)) => set(ROSTER, { cur, ids });

/** 읽기에 실패하면 잠깐 쉬었다 다시 (앱을 막 켰을 때 저장소가 늦게 열리는 일이 있다) */
async function tryRead<T>(fn: () => Promise<T>): Promise<T> {
  for (let n = 0; ; n++) {
    try { return await fn(); } catch (e) {
      if (n >= 3) throw e;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
}

/** 앱을 켤 때 한 번: 아이들의 기록을 읽고, 둘 이상이면 "누가 놀까?"를 연다 */
export async function loadKids() {
  try {
    const { roster, found } = await tryRead(async () => {
      const ids = (await keys()).map(idOf).filter(Boolean);
      const found = new Map<string, unknown>();
      for (const id of ids) found.set(id, await get(keyOf(id)));
      return { roster: (await get(ROSTER)) as { cur?: string; ids?: string[] } | undefined, found };
    });
    // 순서는 적어 둔 대로. 목록에 없어도 기록이 있으면 뒤에 붙인다 (목록을 잃어버려도 아이는 사라지지 않는다)
    const listed = (Array.isArray(roster?.ids) ? roster.ids : [FIRST]).filter((id) => found.has(id));
    const ids = [...new Set([...listed, ...found.keys()])];
    if (!ids.length) ids.push(FIRST);
    saved = new Map(ids.map((id) => [id, normalizeState(found.get(id))]));
    kids.value = ids.map((id, i) => cardOf(id, saved.get(id)!, i));
    kidId.value = roster?.cur && ids.includes(roster.cur) ? roster.cur : ids[0];
    openSlot(keyOf(kidId.value), saved.get(kidId.value)!);
  } catch (e) {
    // 기록이 있는데 못 읽은 것일 수 있다 → 빈 기록으로 덮어쓰지 않게 저장을 막는다
    console.warn('기록을 못 읽음', e);
    freeze();
    loadFailed.value = true;
  }
  const next = sessionStorage.getItem(NEXT);
  sessionStorage.removeItem(NEXT);
  openParent.value = next === 'parent';
  whoOpen.value = kids.value.length > 1 && !next;
  startSaving();
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    // 한참(10분) 뒤에 다시 열면 다른 아이일 수 있다. 하던 놀이는 끊지 않는다
    if (kids.value.length > 1 && hiddenAt && Date.now() - hiddenAt > 10 * 60_000 && !whoOpen.value && !modal.value && route.value.name !== 'play') void askWho();
  });
}

/** "누가 놀까?"에서 아이를 골랐다 */
export function pickKid(id: string) {
  const s = saved.get(id);
  if (!whoOpen.value || !s) return;
  if (id !== kidId.value) {
    openSlot(keyOf(id), s);
    kidId.value = id;
    void saveRoster(id);
  }
  whoOpen.value = false;
}

/** 지금 아이의 기록을 다 저장하고 앱을 다시 연다 */
async function restart(next = '') {
  goHome(); // 하던 화면을 정리한다 (부엌은 만들다 만 재료를 돌려준다)
  await new Promise((r) => setTimeout(r, 80));
  flushUsage();
  await flush();
  if (next) sessionStorage.setItem(NEXT, next);
  location.reload();
}
/** "누가 놀까?"로 */
export const askWho = () => restart();
/** 부모 화면에서 다른 아이 보기 */
export async function viewKid(id: string) {
  await saveRoster(id);
  await restart('parent');
}

/** 새 아이가 고를 얼굴: 아직 아무도 안 쓰는 것 */
export const freeFace = () => FACES.find((f) => !kidList().some((k) => k.face === f)) ?? FACES[0];

/** 아이를 더한다. from이 있으면 가져온 기록으로 시작한다. 지금 아이의 기록은 건드리지 않는다 */
export async function addKid(who: { name: string; writeName: string; face: string }, from?: State) {
  if (kids.value.length >= MAX_KIDS) return;
  const id = 'k' + Date.now().toString(36);
  const now = state.value.settings;
  const s: State = from
    ? { ...from, setupDone: true, face: who.face }
    // 목소리·판정·시간 약속은 지금 아이의 설정을 물려받는다
    : { ...defaults(), setupDone: true, profile: { name: who.name.trim(), writeName: who.writeName.trim() }, face: who.face, settings: { ...now, unlockAll: false, extra: { day: '', min: 0 } } };
  await set(keyOf(id), s);
  await saveRoster(kidId.value, [...kids.value.map((k) => k.id), id]);
  await askWho();
}

/** 지금 아이를 이 기기에서 뺀다 (기록도 지운다). 아이가 하나뿐이면 하지 않는다 */
export async function removeKid() {
  const rest = kids.value.map((k) => k.id).filter((id) => id !== kidId.value);
  if (!rest.length) return;
  goHome();
  await new Promise((r) => setTimeout(r, 80));
  await flush();
  freeze(); // 지운 뒤에 다시 저장되지 않게
  await saveRoster(rest[0], rest);
  await del(keyOf(kidId.value));
  location.reload();
}
