// 말하기 재생기: 앞말을 끊고 들어온 말도 끝까지(뒤 조각까지) 나와야 한다.
// 부모 제보 "자물쇠 문제에서 처음에 숫자를 안 말할 때가 있다"가 다시 생기지 않게 막는다.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import manifest from '../../src/content/audio-manifest.json';
import { clipId } from '../../src/core/hash';
import { LINES } from '../../src/content/lines';
import { sino } from '../../src/core/korean';

const root = path.resolve(import.meta.dirname, '../..');
const BPS = 5000;
const bytes = (text: string) => fs.statSync(path.join(root, 'assets/audio', clipId('ko', text) + '.mp3')).size;

/** 사파리의 <audio>처럼 동작하는 가짜: 새 소리를 걸면 아직 안 울린 옛 신호는 사라진다 */
const urls = new Map<string, number>();
let heard: { size: number; at: number }[] = [];
class FakeAudio extends EventTarget {
  paused = true;
  playbackRate = 1;
  defaultPlaybackRate = 1;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onpause: (() => void) | null = null;
  private url = '';
  private timers: ReturnType<typeof setTimeout>[] = [];
  private clear() { this.timers.forEach(clearTimeout); this.timers = []; }
  private fire(type: 'ended' | 'pause') { this.dispatchEvent(new Event(type)); this[`on${type}`]?.(); }
  get src() { return this.url; }
  set src(u: string) { this.clear(); this.url = u; this.paused = true; }
  play() {
    const size = urls.get(this.url);
    this.paused = false;
    if (size != null) {
      this.timers.push(setTimeout(() => {
        heard.push({ size, at: Date.now() });
        this.paused = true;
        this.fire('ended');
      }, (size / BPS / this.playbackRate) * 1000));
    }
    return Promise.resolve();
  }
  pause() {
    if (this.paused) return;
    this.clear();
    this.paused = true;
    this.timers.push(setTimeout(() => this.fire('pause'), 0));
  }
}

let audio: typeof import('../../src/core/audio');
beforeEach(async () => {
  vi.useFakeTimers();
  heard = [];
  let n = 0;
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: (b: Blob) => { const u = `blob:${++n}`; urls.set(u, b.size); return u; }, revokeObjectURL: () => {} }));
  // 묶음 대신 원본 mp3를 이어 붙여 준다
  vi.stubGlobal('fetch', async (u: string) => {
    const g = /audio-(\w+)\.(bin|json)/.exec(u)!;
    const ids = Object.entries(manifest.clips as Record<string, string>).filter(([, x]) => x === g[1]).map(([id]) => id);
    let pos = 0;
    const idx = Object.fromEntries(ids.map((id) => { const len = fs.statSync(path.join(root, 'assets/audio', id + '.mp3')).size; const r = [id, [pos, len]]; pos += len; return r; }));
    return { ok: true, json: async () => idx, arrayBuffer: async () => new ArrayBuffer(pos) };
  });
  vi.resetModules();
  audio = await import(process.env.AUDIO_UNDER_TEST ?? '../../src/core/audio');
  audio.preloadVoice();
  await vi.advanceTimersByTimeAsync(10);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('말 이어 말하기', () => {
  it('자물쇠: 조금 전에 끊긴 말이 있어도 "안내 + 숫자"가 끝까지 나온다', async () => {
    const need = bytes(LINES.lockQ) + bytes(sino(7));
    const lost: number[] = [];
    for (let gap = 0; gap <= 8400; gap += 200) {
      // 말을 하다가 다른 것을 눌러 끊기고(0.3초), gap ms 뒤에 자물쇠 문제가 나온다
      audio.say(LINES.treasureFound);
      await vi.advanceTimersByTimeAsync(300);
      audio.say(LINES.treasureFound);
      await vi.advanceTimersByTimeAsync(gap);
      heard = [];
      audio.say(LINES.lockQ, sino(7));
      await vi.advanceTimersByTimeAsync((need / BPS) * 1000 + 700);
      if (heard.reduce((a, h) => a + h.size, 0) !== need) lost.push(gap);
      await vi.advanceTimersByTimeAsync(20_000);
    }
    expect(lost).toEqual([]);
  });

  it('말이 끝날 때까지는 말하는 중(isSpeaking)이고, 끝나면 바로 풀린다', async () => {
    const need = bytes(LINES.lockQ) + bytes(sino(7));
    audio.say(LINES.lockQ, sino(7));
    await vi.advanceTimersByTimeAsync((need / BPS) * 1000 - 200);
    expect(audio.isSpeaking()).toBe(true);
    await vi.advanceTimersByTimeAsync(300);
    expect(audio.isSpeaking()).toBe(false);
  });
});
