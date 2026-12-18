// 소리: 미리 만든 음성 파일을 틀고, 없으면 기기 목소리(speechSynthesis)로 읽는다.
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

/** 말 조각: 문자열 = 한국어 문장, {en} = 영어, {tts} = 항상 기기 목소리 (아이 이름처럼 파일이 없는 말) */
export type Part = string | { en: string } | { tts: string; lang?: Lang };
export const en = (text: string): Part => ({ en: text });
export const tts = (text: string): Part => ({ tts: text });

export const hasClip = (lang: Lang, text: string) => clipId(lang, text) in clipGroup;

/* ---------- 음성 파일 재생 ---------- */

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

// 아이패드는 첫 터치 때 소리를 "허락"받아야 이후 자동 재생이 된다
const SILENT =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=';
let unlocked = false;
export function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  try {
    const a = audioEl();
    a.src = SILENT;
    a.play().catch(() => (unlocked = false));
  } catch {
    unlocked = false;
  }
  ctx();
  try {
    speechSynthesis.getVoices();
  } catch {
    /* 없음 */
  }
}

let lastUrl = '';
async function playClip(id: string, token: number): Promise<boolean> {
  const pack = await loadPack(clipGroup[id]);
  const pos = pack?.idx[id];
  if (!pack || !pos) return false;
  if (token !== speakToken) return true;
  const url = URL.createObjectURL(new Blob([new Uint8Array(pack.buf, pos[0], pos[1])], { type: 'audio/mpeg' }));
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = url;
  return new Promise((resolve) => {
    const a = audioEl();
    let fin = false;
    const done = () => {
      if (fin) return;
      fin = true;
      a.onended = a.onerror = a.onpause = null;
      clearTimeout(guard);
      resolve(true);
    };
    a.onended = done;
    a.onerror = done;
    a.onpause = done;
    a.src = url;
    a.playbackRate = Math.max(0.6, Math.min(1.3, state.value.settings.rate / 0.9));
    const guard = setTimeout(done, 8000);
    a.play().catch(done);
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
  const useClips = state.value.settings.voice === 'clips';
  for (const p of parts) {
    if (token !== speakToken) return;
    let lang: Lang = 'ko', text: string, forceTts = false;
    if (typeof p === 'string') text = p;
    else if ('en' in p) { lang = 'en'; text = p.en; }
    else { lang = p.lang ?? 'ko'; text = p.tts; forceTts = true; }
    if (!text) continue;
    const id = clipId(lang, text);
    const played = !forceTts && useClips && id in clipGroup && (await playClip(id, token));
    if (!played) {
      if (import.meta.env.DEV && !forceTts && !(id in clipGroup)) console.warn('[음성 파일 없음]', lang, text);
      await synth(text, lang, token);
    }
  }
}

/* ---------- 효과음 ---------- */

let AC: AudioContext | null = null;
function ctx() {
  try {
    AC ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch {
    AC = null;
  }
  return AC;
}
function tone(fs: number[], dur = 0.12, type: OscillatorType = 'sine') {
  if (!state.value.settings.sfx) return;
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
export const sfx = {
  ok: () => tone([660, 880, 1320]),
  /** 틀렸을 때: 부드럽게 (강한 "땡" 소리 없음) */
  soft: () => tone([440, 392], 0.14, 'sine'),
  pop: () => tone([950], 0.06),
  win: () => tone([523, 659, 784, 1047, 1319], 0.11),
};
