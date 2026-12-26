// 소리: 미리 만든 음성 파일을 튼다. 부모 설정에서 "이 기기의 목소리"를 고르면 speechSynthesis로 읽는다.
// 음성 파일은 묶음(public/packs/audio-<묶음>.bin)으로 들어 있어서, 묶음을 읽어 두고 필요한 부분만 잘라 튼다.
// 효과음은 Web Audio로 직접 만든다.
import manifest from '../content/audio-manifest.json';
import { clipId, type Lang } from './hash';
import { state } from './store';

const clipGroup = manifest.clips as Record<string, string>;
const base = import.meta.env.BASE_URL;

type Pack = { buf: ArrayBuffer; idx: Record<string, [number, number]> };
const packs = new Map<string, Promise<Pack | null>>();
function loadPack(g: string): Promise<Pack | null> {
  let p = packs.get(g);
  if (!p) {
    p = Promise.all([
      fetch(`${base}packs/audio-${g}.bin`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))),
      fetch(`${base}packs/audio-${g}.json`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))),
    ])
      .then(([buf, idx]) => ({ buf, idx }))
      .catch((e) => {
        console.warn('음성 묶음을 못 읽음', g, e);
        packs.delete(g);
        return null;
      });
    packs.set(g, p);
  }
  return p;
}
/** 앱을 켤 때 음성 묶음을 미리 읽어 둔다 (첫 말이 늦지 않게) */
export function preloadVoice() {
  for (const g of new Set(Object.values(clipGroup))) loadPack(g);
}

/** 말 조각: 문자열 = 한국어 문장, {en} = 영어 */
export type Part = string | { en: string };
export const en = (text: string): Part => ({ en: text });

export const hasClip = (lang: Lang, text: string) => clipId(lang, text) in clipGroup;

/* ---------- 음성 파일 재생 ---------- */

/** mp3 묶음의 1초당 바이트 (gen-audio.ts의 40kbps 고정 비트레이트). 말 길이를 계산하는 데 쓴다 */
const BYTES_PER_SEC = 5000;

let el: HTMLAudioElement | null = null;
function audioEl() {
  if (!el) {
    el = new Audio();
    el.preload = 'auto';
    (el as HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean }).preservesPitch = true;
    (el as HTMLAudioElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
  }
  return el;
}

/**
 * 아이패드 소리 방식 정하기(사파리 16.4+). 마이크를 쓰는 동안 아이패드는 "통화용" 소리로 바꿔
 * 말·효과음이 작게 들린다. 마이크를 쓸 때만 'auto', 나머지는 늘 'playback'으로 되돌린다.
 */
function setAudioSession(type: 'playback' | 'auto') {
  try {
    const s = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (s && s.type !== type) s.type = type;
  } catch {
    /* 없음 */
  }
}

/** 마이크가 켜져 있는 동안: 그 마이크를 끄는 함수 (core/listen.ts가 넣는다) */
let micStop: (() => void) | null = null;
let micTimers: ReturnType<typeof setTimeout>[] = [];
export const micOn = () => !!micStop;
/** 마이크를 켜기 직전에 부른다 */
export function micStarted(stop: () => void) {
  micTimers.forEach(clearTimeout);
  micTimers = [];
  micStop = stop;
  setAudioSession('auto');
}
/**
 * 마이크가 꺼졌을 때 부른다. 소리 방식을 되돌리는 일이 한 번에 안 먹는 때가 있어(마이크가 완전히 꺼지기 전 등)
 * 조금 뒤에 두 번 더 확인한다. 효과음 쪽(AudioContext)도 멈춰 있으면 다시 깨운다.
 */
export function micEnded() {
  micStop = null;
  const back = () => {
    if (micStop) return;
    setAudioSession('playback');
    ctx();
  };
  back();
  micTimers.forEach(clearTimeout);
  micTimers = [setTimeout(back, 300), setTimeout(back, 1200)];
}
/**
 * 소리를 내기 직전에 부른다: 마이크가 아직 켜져 있으면 먼저 끄고(켜진 채로 내는 소리는 작게 들린다),
 * 소리 방식이 'playback'인지 다시 본다.
 */
function readyToPlay() {
  if (micStop) micStop();
  else setAudioSession('playback');
}

// 아이패드는 첫 터치 때 소리를 "허락"받아야 이후 자동 재생이 된다
const SILENT =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=';
let unlocked = false;
/** 소리 허락받기. 허락됐으면 true (허락될 때까지 터치마다 다시 부른다) */
export async function unlockAudio(): Promise<boolean> {
  if (unlocked) return true;
  setAudioSession('playback');
  ctx();
  try {
    speechSynthesis.getVoices();
  } catch {
    /* 없음 */
  }
  if (playing && el && !el.paused) return (unlocked = true); // 이미 소리가 나는 중이면 끊지 않는다
  try {
    const a = audioEl();
    a.src = SILENT;
    await a.play();
    unlocked = true;
  } catch (e) {
    // 바로 다른 말이 시작돼 끊긴 것(AbortError)은 허락된 것과 같다
    unlocked = (e as Error)?.name === 'AbortError' && !!playing;
  }
  return unlocked;
}

/** 지금 재생 중인 말. 멈출 때는 이 말의 것만 정리한다 */
let playing: { stop: () => void } | null = null;

/**
 * 여러 조각을 하나로 이어 붙여 한 번에 튼다.
 * (조각마다 따로 틀면 조각 사이에서 신호가 꼬여 뒤 조각—예: 자물쇠 번호—이 빠지는 일이 있었다)
 */
async function playClips(ids: string[], token: number): Promise<boolean> {
  const bytes: Uint8Array<ArrayBuffer>[] = [];
  for (const id of ids) {
    const pack = await loadPack(clipGroup[id]);
    const pos = pack?.idx[id];
    if (!pack || !pos) return false;
    bytes.push(new Uint8Array(pack.buf, pos[0], pos[1]));
  }
  if (token !== speakToken) return true;
  const rate = Math.max(0.6, Math.min(1.3, state.value.settings.rate / 0.9));
  const seconds = bytes.reduce((n, b) => n + b.length, 0) / BYTES_PER_SEC / rate;
  const url = URL.createObjectURL(new Blob(bytes, { type: 'audio/mpeg' }));
  return new Promise((resolve) => {
    const a = audioEl();
    let fin = false;
    const finish = () => {
      if (fin) return;
      fin = true;
      clearTimeout(guard);
      a.removeEventListener('ended', onEnded);
      a.removeEventListener('error', onError);
      a.removeEventListener('pause', onPause);
      if (playing === me) playing = null;
      URL.revokeObjectURL(url);
      resolve(true);
    };
    // 이 말이 걸린 동안의 신호만 본다 (앞서 끊은 말의 늦은 신호는 무시)
    const mine = () => a.src === url;
    const onEnded = () => { if (mine()) finish(); };
    const onError = () => { if (mine()) finish(); };
    // 전화·시리 등으로 아이패드가 멈춘 경우: 잠시 뒤에도 멈춰 있으면 끝난 것으로
    const onPause = () => setTimeout(() => { if (mine() && a.paused) finish(); }, 400);
    const me = { stop: finish };
    playing = me;
    a.addEventListener('ended', onEnded);
    a.addEventListener('error', onError);
    a.addEventListener('pause', onPause);
    // 끝났다는 신호가 안 와도 말 길이만큼 지나면 넘어간다
    const guard = setTimeout(finish, seconds * 1000 + 2500);
    readyToPlay();
    a.src = url;
    a.defaultPlaybackRate = rate;
    a.playbackRate = rate;
    a.play().catch(() => {
      if (fin) return;
      // 소리 방식이 막 바뀌는 중이면 한 번 실패할 수 있다 → 잠깐 뒤 한 번 더
      setTimeout(() => { if (!fin && mine()) a.play().catch(finish); }, 150);
    });
  });
}

/* ---------- 기기 목소리 ---------- */

let voices: SpeechSynthesisVoice[] = [];
const loadVoices = () => {
  try {
    voices = speechSynthesis.getVoices() || [];
  } catch {
    /* 없음 */
  }
};
if (typeof speechSynthesis !== 'undefined') {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}
function pickVoice(lang: Lang) {
  const vs = voices.filter((v) => (v.lang || '').toLowerCase().replace('_', '-').startsWith(lang));
  if (lang === 'en') {
    const us = vs.filter((v) => /en-us/i.test(v.lang.replace('_', '-')));
    if (us.length) return us.find((v) => /samantha|enhanced|premium|google/i.test(v.name)) || us[0];
  }
  return vs.find((v) => /yuna|enhanced|premium|siri|google/i.test(v.name)) || vs[0];
}

function synth(text: string, lang: Lang, token: number): Promise<void> {
  return new Promise((resolve) => {
    if (token !== speakToken || typeof speechSynthesis === 'undefined') return resolve();
    let fin = false;
    const done = () => {
      if (!fin) {
        fin = true;
        resolve();
      }
    };
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'en' ? 'en-US' : 'ko-KR';
      const v = pickVoice(lang);
      if (v) u.voice = v;
      u.rate = Math.max(0.5, Math.min(1.5, state.value.settings.rate * (lang === 'en' ? 0.95 : 1)));
      u.pitch = 1.12;
      u.onend = done;
      u.onerror = done;
      readyToPlay();
      speechSynthesis.speak(u);
      setTimeout(done, 1600 + text.length * 170);
    } catch {
      done();
    }
  });
}

/* ---------- 말하기 ---------- */

let speakToken = 0;

/** 지금 말하는 것을 멈춘다 */
export function hush() {
  speakToken++;
  speaking = false;
  playing?.stop();
  try {
    el?.pause();
  } catch {
    /* 없음 */
  }
  try {
    speechSynthesis.cancel();
  } catch {
    /* 없음 */
  }
}

/** 조각들을 차례로 읽는다. 새로 say를 부르면 앞의 말은 끊긴다. */
export async function say(...parts: Part[]): Promise<void> {
  // 화면 테스트가 "무슨 말을 했는지" 볼 수 있게 (window.__said = [] 를 만들어 두면 거기에 적는다)
  (globalThis as { __said?: string[] }).__said?.push(parts.map((p) => (typeof p === 'string' ? p : p.en)).join(' | '));
  hush();
  const token = speakToken;
  speaking = true;
  try {
    await sayParts(parts, token);
  } finally {
    if (token === speakToken) speaking = false;
  }
}

/** 지금 무언가 말하고 있는가 */
let speaking = false;
export const isSpeaking = () => speaking;

/**
 * 말이 끝날 때까지 기다린다 (최대 maxMs). 다음 문제로 넘어가기 전에 써서
 * 칭찬("○○야, 최고야!")이 다음 문제 안내에 끊기지 않게 한다.
 */
export function whenQuiet(maxMs = 4500): Promise<void> {
  return new Promise((resolve) => {
    const until = Date.now() + maxMs;
    const check = () => {
      if (!speaking || Date.now() >= until) resolve();
      else setTimeout(check, 100);
    };
    check();
  });
}

async function sayParts(parts: Part[], token: number) {
  const list = parts.map((p) => (typeof p === 'string' ? { lang: 'ko' as Lang, text: p } : { lang: 'en' as Lang, text: p.en })).filter((p) => p.text);
  if (state.value.settings.voice === 'clips') {
    // 문장 하나라도 파일이 없으면 전부 기기 목소리로 (한 번에 말하는 말은 늘 한 목소리로)
    const ids = list.map((p) => clipId(p.lang, p.text));
    const missing = list.filter((_, i) => !(ids[i] in clipGroup));
    if (import.meta.env.DEV && missing.length) console.warn('[음성 파일 없음]', missing);
    if (!missing.length && (!list.length || (await playClips(ids, token)))) return;
  }
  for (const p of list) {
    if (token !== speakToken) return;
    await synth(p.text, p.lang, token);
  }
}

/* ---------- 효과음 ---------- */

let AC: AudioContext | null = null;
function ctx() {
  try {
    AC ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    // 'suspended'뿐 아니라 아이패드의 'interrupted'(마이크·전화 뒤)에서도 다시 깨운다
    if (AC.state !== 'running' && AC.state !== 'closed') AC.resume().catch(() => { /* 없음 */ });
  } catch {
    AC = null;
  }
  return AC;
}
/** 음악실 악기(core/synth.ts)가 같은 AudioContext를 쓰게 내어 준다 (아이패드 소리 허락을 같이 쓴다) */
export const audioCtx = () => ctx();
function tone(fs: number[], dur = 0.12, type: OscillatorType = 'sine') {
  if (!state.value.settings.sfx) return;
  if (!micStop) setAudioSession('playback');
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime;
  fs.forEach((f, i) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.value = f;
    const s = t + i * dur;
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(0.2, s + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur * 1.7);
    o.connect(g);
    g.connect(ac.destination);
    o.start(s);
    o.stop(s + dur * 1.9);
  });
}
/* ---------- 놀이공원 "꺄아~!" ---------- */

/**
 * 놀이 기구를 탈 때 지르는 신난 소리. 기계로 만든 소리는 "꺄"처럼 들리지 않아(부모 제보),
 * 앱 목소리 모델이 실제로 "꺄아아!" 하고 지른 소리 세 가지를 파일로 넣었다(public/sfx/squeal-*.wav, scripts/make-squeal.py).
 */
const SQUEALS = 3;
const squealBuf: (AudioBuffer | null)[] = [];
let squealReady: Promise<void> | null = null;
/** 놀이공원에 들어갈 때 미리 읽어 둔다 (첫 소리가 늦지 않게) */
export function preloadSqueals(): Promise<void> {
  const ac = ctx();
  if (!ac) return Promise.resolve();
  squealReady ??= Promise.all(Array.from({ length: SQUEALS }, async (_, i) => {
    try {
      const r = await fetch(`${base}sfx/squeal-${i}.wav`);
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.arrayBuffer();
      // 오래된 사파리는 decodeAudioData가 Promise를 돌려주지 않는다
      squealBuf[i] = await new Promise<AudioBuffer>((ok, no) => { ac.decodeAudioData(data, ok, no)?.catch?.(no); });
    } catch (e) {
      console.warn('꺄아 소리를 못 읽음', i, e);
      squealBuf[i] = null;
    }
  })).then(() => {
    if (!squealBuf.some(Boolean)) squealReady = null; // 하나도 못 읽었으면 다음에 다시
  });
  return squealReady;
}
/** 지금 나는 중인 "꺄아" 소리 (화면을 나가면 끊는다) */
const squealing = new Set<AudioBufferSourceNode>();
/**
 * "꺄아~!" 한 번. k마다 다른 소리(셋 가운데 하나)이고, 같은 소리도 친구마다 목소리 높이가 조금씩 다르다.
 */
function squeal(k = 0) {
  if (!state.value.settings.sfx) return;
  if (!micStop) setAudioSession('playback');
  const ac = ctx();
  if (!ac) return;
  const i = ((Math.floor(k) % SQUEALS) + SQUEALS) % SQUEALS;
  const asked = ac.currentTime;
  preloadSqueals().then(() => {
    const buf = squealBuf[i] ?? squealBuf.find(Boolean);
    // 읽느라 늦어졌으면 내지 않는다 (엉뚱한 때에 나오지 않게)
    if (!buf || ac.currentTime - asked > 0.6 || !state.value.settings.sfx) return;
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = buf;
    src.playbackRate.value = [1, 1.06, 0.95, 1.03][Math.floor(Math.random() * 4)];
    g.gain.value = 1.3;
    src.connect(g);
    g.connect(ac.destination);
    squealing.add(src);
    src.onended = () => { squealing.delete(src); try { g.disconnect(); } catch { /* 없음 */ } };
    src.start();
  });
}
/** 나는 중인 "꺄아" 소리를 끊는다 (놀이 기구에서 나갈 때) */
export function hushSqueals() {
  for (const s of squealing) { try { s.stop(); } catch { /* 없음 */ } }
  squealing.clear();
}
export const sfx = {
  ok: () => tone([660, 880, 1320]),
  /** 틀렸을 때: 부드럽게 (강한 "땡" 소리 없음) */
  soft: () => tone([440, 392], 0.14, 'sine'),
  pop: () => tone([950], 0.06),
  win: () => tone([523, 659, 784, 1047, 1319], 0.11),
  /** 놀이공원 짓기: 뚝딱뚝딱 */
  hammer: () => tone([320, 480, 320, 480], 0.09, 'triangle'),
  /** 놀이 기구를 탈 때: "꺄아~!" (k마다 다른 소리) */
  squeal,
  /** 놀이 기구 출발 가락 */
  tune: () => tone([523, 659, 784, 659, 880, 784, 1047, 784, 880, 1047, 1175, 1319], 0.17),
  /** 불꽃놀이 펑 (매번 다른 높이) */
  boom: (k: number) => tone([[392, 784], [440, 880], [523, 1047], [587, 1175]][k % 4], 0.09, 'triangle'),
};
