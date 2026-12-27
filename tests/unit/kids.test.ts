// 여러 아이: 기록이 섞이거나 사라지지 않는지 (저장소는 가짜로)
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ m: new Map<string, unknown>(), fail: 0 }));
vi.mock('idb-keyval', () => {
  const look = () => { if (db.fail > 0) { db.fail--; throw new Error('저장소가 아직 안 열림'); } };
  return {
    get: async (k: string) => { look(); return structuredClone(db.m.get(k)); },
    set: async (k: string, v: unknown) => { db.m.set(k, structuredClone(v)); },
    del: async (k: string) => { db.m.delete(k); },
    keys: async () => { look(); return [...db.m.keys()]; },
  };
});

let reloads = 0;
/** 앱을 새로 연 것처럼: 모든 파일을 처음부터 다시 읽는다 */
async function boot() {
  vi.resetModules();
  const kids = await import('../../src/core/kids');
  const store = await import('../../src/core/store');
  await kids.loadKids();
  return { ...kids, ...store };
}
const settle = () => new Promise((r) => setTimeout(r, 5));

beforeEach(() => {
  db.m.clear(); db.fail = 0; reloads = 0;
  const bag = new Map<string, string>();
  const ev = { addEventListener: () => {}, removeEventListener: () => {} };
  vi.stubGlobal('sessionStorage', { getItem: (k: string) => bag.get(k) ?? null, setItem: (k: string, v: string) => bag.set(k, v), removeItem: (k: string) => bag.delete(k) });
  vi.stubGlobal('document', { ...ev, visibilityState: 'visible' });
  vi.stubGlobal('window', { ...ev, scrollTo: () => {} });
  vi.stubGlobal('addEventListener', () => {});
  vi.stubGlobal('location', { reload: () => { reloads++; } });
});

/** 한 아이만 쓰던 때의 기록 (예전 저장 자리) */
const OLD = { v: 2, createdAt: '2026-12-18T00:00:00.000Z', setupDone: true, profile: { name: '하늘', writeName: '김하늘' }, stars: 321, earned: 900, own: ['mermaid', 'unicorn'], cur: 'unicorn', engV: 2, park: { slide: 10, ferris: 25 }, letters: { 'cons:ㄱ': { h: 'ooo', from: '2026-12-20', met: '2026-12-20', got: '2026-12-21' } }, days: { '2026-12-26': { plays: 7, stars: 40, sec: 900 } } };

describe('여러 아이', () => {
  it('아이가 하나면 예전과 같다: 고르는 화면 없이 예전 기록이 그대로 이어진다', async () => {
    db.m.set('banjjak-state', OLD);
    const a = await boot();
    expect(a.whoOpen.value).toBe(false);
    expect(a.state.value).toEqual(a.normalizeState(OLD));
    expect(a.state.value).toMatchObject(OLD);
    a.mutate((s) => { s.stars++; });
    await settle();
    expect(db.m.get('banjjak-state')).toMatchObject({ ...OLD, stars: 322 });
  });

  it('둘째를 더해도 첫째의 기록은 그대로이고, 둘째가 논 것은 둘째에게만 남는다', async () => {
    db.m.set('banjjak-state', OLD);
    let a = await boot();
    await a.addKid({ name: '바다', writeName: '', face: 'bear' });
    expect(reloads).toBe(1);
    const first = structuredClone(db.m.get('banjjak-state'));
    expect(first).toEqual(a.normalizeState(OLD));

    a = await boot();
    expect(a.whoOpen.value).toBe(true);
    expect(a.kidList().map((k) => [k.name, k.stars, k.face])).toEqual([['하늘', 321, 'rabbit'], ['바다', 5, 'bear']]);
    const second = a.kids.value[1].id;
    a.pickKid(second);
    expect(a.state.value).toMatchObject({ stars: 5, own: ['mermaid'], park: {}, letters: {}, days: {}, profile: { name: '바다' } });
    a.addStars(3);
    a.recordPlay('num-1-pop');
    await settle();
    expect(db.m.get('banjjak-state')).toEqual(first); // 첫째 자리는 손대지 않았다
    expect(db.m.get('banjjak-state:' + second)).toMatchObject({ stars: 8, done: { 'num-1-pop': 1 } });

    // 다시 열어 첫째를 고르면 하던 그대로
    a = await boot();
    expect(a.kidId.value).toBe(second); // 마지막으로 논 아이
    a.pickKid('main');
    expect(a.state.value).toEqual(first);
    a.addStars(1);
    await settle();
    expect(db.m.get('banjjak-state')).toMatchObject({ stars: 322 });
    expect(db.m.get('banjjak-state:' + second)).toMatchObject({ stars: 8 });
  });

  it('바꾸기 바로 전에 바뀐 것은 앞 아이의 자리에 저장된다', async () => {
    db.m.set('banjjak-state', OLD);
    db.m.set('banjjak-state:k1', { ...OLD, stars: 5, profile: { name: '바다', writeName: '' } });
    const a = await boot();
    a.mutate((s) => { s.stars = 400; }); // 아직 저장되기 전에
    a.pickKid('k1');
    await settle();
    expect(db.m.get('banjjak-state')).toMatchObject({ stars: 400, profile: { name: '하늘' } });
    expect(a.state.value).toMatchObject({ stars: 5, profile: { name: '바다' } });
  });

  it('아이 목록을 잃어버려도 기록이 있는 아이는 모두 나온다', async () => {
    db.m.set('banjjak-state', OLD);
    db.m.set('banjjak-state:k1', { ...OLD, profile: { name: '바다', writeName: '' } });
    db.m.set('banjjak-kids', { cur: '없는 아이', ids: ['없는 아이'] });
    const a = await boot();
    expect(a.kidList().map((k) => k.name).sort()).toEqual(['바다', '하늘']);
  });

  it('저장소가 늦게 열리면 기다렸다 읽고, 끝내 못 읽으면 빈 기록으로 덮어쓰지 않는다', async () => {
    db.m.set('banjjak-state', OLD);
    db.fail = 2;
    let a = await boot();
    expect(a.state.value.stars).toBe(321);
    db.fail = 99;
    a = await boot();
    expect(a.loadFailed.value).toBe(true);
    a.mutate((s) => { s.stars = 0; s.setupDone = true; });
    await a.flush();
    expect(db.m.get('banjjak-state')).toEqual(OLD);
  });

  it('한 아이를 빼면 그 아이의 기록만 지워지고, 하나뿐이면 뺄 수 없다', async () => {
    db.m.set('banjjak-state', OLD);
    db.m.set('banjjak-state:k1', { ...OLD, stars: 9, profile: { name: '바다', writeName: '' } });
    let a = await boot();
    a.pickKid('k1');
    await a.removeKid();
    await a.flush(); // 화면이 닫히며 한 번 더 저장하려 해도 되살아나지 않는다
    expect([...db.m.keys()].sort()).toEqual(['banjjak-kids', 'banjjak-state']);
    a = await boot();
    expect(a.whoOpen.value).toBe(false);
    expect(a.state.value).toMatchObject(OLD);
    await a.removeKid();
    expect(db.m.get('banjjak-state')).toMatchObject(OLD);
  });

  it('가져온 기록으로 새 아이를 더할 수 있다 (지금 아이의 것은 그대로)', async () => {
    db.m.set('banjjak-state', OLD);
    const a = await boot();
    await a.addKid({ name: '바다', writeName: '', face: 'fox' }, a.normalizeState({ ...OLD, stars: 77, profile: { name: '바다', writeName: '' } }));
    const b = await boot();
    expect(b.kidList().map((k) => [k.name, k.stars, k.face])).toEqual([['하늘', 321, 'rabbit'], ['바다', 77, 'fox']]);
  });
});
