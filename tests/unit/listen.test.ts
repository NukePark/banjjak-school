// 말하기(마이크): 마이크가 켜져 있는 동안 아이패드는 소리를 작게 낸다.
// 부모 제보 "말하기 뒤에 소리가 작아질 때가 있다"가 다시 생기지 않게,
// 마이크를 끄고 소리 방식을 'playback'으로 되돌린 다음에야 다음 소리가 나오는지 본다.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** 사파리의 webkitSpeechRecognition 흉내: 끄면(abort/stop) 조금 뒤에 onend가 온다 */
class FakeRec {
  static last: FakeRec | null = null;
  lang = ''; interimResults = false; maxAlternatives = 1; continuous = false;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  running = false;
  aborted = 0;
  constructor() { FakeRec.last = this; }
  start() { this.running = true; }
  private finish() { if (!this.running) return; this.running = false; setTimeout(() => this.onend?.(), 120); }
  stop() { this.finish(); }
  abort() { this.aborted++; this.finish(); }
  hear(...alts: string[]) { this.onresult?.({ results: [alts.map((transcript) => ({ transcript }))] }); }
}

let session: { type: string };
let listen: typeof import('../../src/core/listen');
let audio: typeof import('../../src/core/audio');
let store: typeof import('../../src/core/store');

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  FakeRec.last = null;
  session = { type: 'playback' };
  vi.stubGlobal('window', { webkitSpeechRecognition: FakeRec });
  vi.stubGlobal('navigator', { audioSession: session });
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
  vi.stubGlobal('speechSynthesis', { speak: vi.fn(), cancel: vi.fn(), getVoices: () => [] });
  listen = await import('../../src/core/listen');
  audio = await import('../../src/core/audio');
  store = await import('../../src/core/store');
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('말하기 뒤 소리 방식', () => {
  it('듣는 동안만 auto, 결과가 나오면 마이크를 끄고 다 꺼진 뒤에 playback으로 되돌리고 나서 결과를 준다', async () => {
    let got: unknown;
    listen.listenOnce('ko-KR').then((v) => { got = v; });
    const r = FakeRec.last!;
    expect(session.type).toBe('auto');
    expect(audio.micOn()).toBe(true);
    r.hear('사과', '사가');
    await vi.advanceTimersByTimeAsync(0);
    expect(r.aborted).toBe(1); // 결과가 나오자마자 마이크를 끈다
    expect(got).toBeUndefined(); // 아직 다 꺼지지 않았다 → 칭찬 소리는 기다린다
    await vi.advanceTimersByTimeAsync(130);
    expect(got).toEqual(['사과', '사가']);
    expect(session.type).toBe('playback');
    expect(audio.micOn()).toBe(false);
  });

  it('꺼졌다는 신호가 안 와도 0.6초 뒤에는 넘어간다', async () => {
    let got: unknown;
    listen.listenOnce('en-US').then((v) => { got = v; });
    const r = FakeRec.last!;
    r.onend = null; // 신호가 안 오는 기기
    r.hear('apple');
    await vi.advanceTimersByTimeAsync(650);
    expect(got).toEqual(['apple']);
    expect(session.type).toBe('playback');
  });

  it('되돌리기가 한 번 안 먹어도 조금 뒤에 다시 되돌린다', async () => {
    listen.listenOnce('ko-KR');
    FakeRec.last!.hear('나비');
    await vi.advanceTimersByTimeAsync(130);
    session.type = 'auto'; // 아이패드가 뒤늦게 바꿔 놓은 경우
    await vi.advanceTimersByTimeAsync(400);
    expect(session.type).toBe('playback');
  });

  it('아무 말도 안 하면 8초 뒤에 마이크를 끄고 빈 결과', async () => {
    let got: unknown;
    listen.listenOnce('ko-KR').then((v) => { got = v; });
    await vi.advanceTimersByTimeAsync(8200);
    expect(got).toEqual([]);
    expect(FakeRec.last!.running).toBe(false);
    expect(session.type).toBe('playback');
  });

  it('듣는 도중에 화면을 나가면 바로 마이크를 끄고 stopped', async () => {
    let got: unknown;
    listen.listenOnce('ko-KR').then((v) => { got = v; });
    listen.stopListening();
    await vi.advanceTimersByTimeAsync(0);
    expect(got).toBe('stopped');
    expect(FakeRec.last!.running).toBe(false);
    expect(session.type).toBe('playback');
  });

  it('듣는 도중에 앱이 말을 시작하면(정답 듣기) 먼저 마이크를 끈다', async () => {
    store.state.value.settings.voice = 'device';
    let got: unknown;
    listen.listenOnce('ko-KR').then((v) => { got = v; });
    expect(session.type).toBe('auto');
    audio.say('사과');
    await vi.advanceTimersByTimeAsync(0);
    expect(got).toBe('stopped');
    expect(FakeRec.last!.running).toBe(false);
    expect(session.type).toBe('playback');
    expect((speechSynthesis.speak as ReturnType<typeof vi.fn>).mock.calls.length).toBe(1);
  });

  it('권한이 없으면 null(→ 말하고 ⭕ 누르기), 그 뒤로는 마이크를 쓰지 않는다', async () => {
    let got: unknown = 0;
    listen.listenOnce('ko-KR').then((v) => { got = v; });
    FakeRec.last!.onerror?.({ error: 'not-allowed' });
    await vi.advanceTimersByTimeAsync(700);
    expect(got).toBeNull();
    expect(session.type).toBe('playback');
    expect(listen.micUsable()).toBe(false);
  });

  it('부모 설정에서 마이크를 끄면 쓰지 않는다', async () => {
    store.state.value.settings.mic = false;
    expect(listen.micUsable()).toBe(false);
    expect(listen.micStatus()).toBe('off');
    expect(await listen.listenOnce('ko-KR')).toBeNull();
    expect(FakeRec.last).toBeNull();
    expect(session.type).toBe('playback');
  });
});
