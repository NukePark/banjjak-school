// 소리: 미리 만든 음성 파일(public/audio)을 틀고, 없으면 기기 목소리(speechSynthesis)로 읽는다.
// 효과음은 Web Audio로 직접 만든다.
import manifest from '../content/audio-manifest.json';
import { clipId, type Lang } from './hash';
import { state } from './store';

const clips = new Set<string>(manifest.clips);
const base = import.meta.env.BASE_URL;

/** 말 조각: 문자열 = 한국어 문장, {en} = 영어, {tts} = 항상 기기 목소리 (아이 이름처럼 파일이 없는 말) */
export type Part = string | { en: string } | { tts: string; lang?: Lang };
export const en = (text: string): Part => ({ en: text });
export const tts = (text: string): Part => ({ tts: text });

export const hasClip = (lang: Lang, text: string) => clips.has(clipId(lang, text));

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

function playClip(id: string, token: number): Promise<void> {
  return new Promise((resolve) => {
    if (token !== speakToken) return resolve();
    const a = audioEl();
    let fin = false;
    const done = () => {
      if (fin) return;
      fin = true;
      a.onended = a.onerror = a.onpause = null;
      clearTimeout(guard);
      resolve();
    };
    a.onended = done;
    a.onerror = done;
    a.onpause = done;
    a.src = `${base}audio/${id}.mp3`;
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
  const useClips = state.value.settings.voice === 'clips';
  for (const p of parts) {
    if (token !== speakToken) return;
    let lang: Lang = 'ko', text: string, forceTts = false;
    if (typeof p === 'string') text = p;
    else if ('en' in p) { lang = 'en'; text = p.en; }
    else { lang = p.lang ?? 'ko'; text = p.tts; forceTts = true; }
    if (!text) continue;
    const id = clipId(lang, text);
    if (!forceTts && useClips && clips.has(id)) await playClip(id, token);
    else {
      if (import.meta.env.DEV && !forceTts && !clips.has(id)) console.warn('[음성 파일 없음]', lang, text);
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
