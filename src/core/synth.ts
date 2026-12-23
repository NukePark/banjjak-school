// 음악실 악기 소리: Web Audio로 직접 만든다 (소리 파일이 없어 오프라인에서도 되고 용량도 들지 않는다).
// 앱의 AudioContext를 같이 쓴다 → 아이패드의 "첫 터치 때 소리 허락"을 그대로 따른다.
import { audioCtx } from './audio';

export type Timbre = 'xylo' | 'piano' | 'bell' | 'cat';
export type DrumId = 'kick' | 'snare' | 'tom' | 'cymbal' | 'triangle' | 'tamb';

const C4 = 261.6256;
const hz = (semi: number) => C4 * 2 ** (semi / 12);

interface Bus { ac: AudioContext; out: GainNode; noise: AudioBuffer }
let bus: Bus | null = null;
function getBus(): Bus | null {
  const ac = audioCtx();
  if (!ac) return null;
  // 전화·시리 뒤에 멈춰 있으면 다시 깨운다
  if (ac.state !== 'running') { try { ac.resume()?.catch?.(() => {}); } catch { /* 없음 */ } }
  if (!bus || bus.ac !== ac) {
    const out = ac.createGain();
    out.gain.value = 0.85;
    // 여러 손가락으로 한꺼번에 눌러도 소리가 깨지지 않게
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
    out.connect(comp);
    comp.connect(ac.destination);
    const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    bus = { ac, out, noise };
  }
  return bus;
}

/* 울리는 소리 목록: 너무 많아지면 가장 오래된 것부터 부드럽게 끈다 */
const MAX_VOICES = 16;
let live: { g: GainNode; end: number }[] = [];
function voice(b: Bus, t: number, dur: number): GainNode {
  const now = b.ac.currentTime;
  live = live.filter((v) => v.end > now);
  while (live.length >= MAX_VOICES) fade(b, live.shift()!.g);
  const g = b.ac.createGain();
  g.connect(b.out);
  live.push({ g, end: t + dur + 0.1 });
  // 다 울리면 연결을 끊는다
  setTimeout(() => { try { g.disconnect(); } catch { /* 없음 */ } }, (t - now + dur + 0.3) * 1000);
  return g;
}
const fade = (b: Bus, g: GainNode) => g.gain.setTargetAtTime(0, b.ac.currentTime, 0.02);

/** 지금 울리는 소리와 예약해 둔 소리를 모두 부드럽게 끈다 (화면을 나갈 때, 미리 듣기를 멈출 때) */
export function stopAll() {
  if (!bus) return;
  for (const v of live) fade(bus, v.g);
  live = [];
}

/** 음 하나: 딸깍 소리가 나지 않게 아주 작은 값에서 올렸다가 내린다. env = [시각, 크기] 목록 */
function osc(b: Bus, dest: AudioNode, type: OscillatorType, f: number, t: number, peak: number, attack: number, decay: number) {
  const o = b.ac.createOscillator(), g = b.ac.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + attack + decay + 0.05);
  return o;
}
function noise(b: Bus, dest: AudioNode, kind: BiquadFilterType, f: number, t: number, peak: number, decay: number, q = 0.8) {
  const s = b.ac.createBufferSource(), flt = b.ac.createBiquadFilter(), g = b.ac.createGain();
  s.buffer = b.noise;
  s.loop = true;
  flt.type = kind;
  flt.frequency.value = f;
  flt.Q.value = q;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  s.connect(flt);
  flt.connect(g);
  g.connect(dest);
  s.start(t, Math.random() * 0.5);
  s.stop(t + decay + 0.05);
}

/**
 * 악기로 음 하나를 낸다. semi = 가운데 도에서 반음 수, delay = 몇 초 뒤에(가락을 미리 줄 세울 때)
 */
export function playNote(timbre: Timbre, semi: number, delay = 0) {
  const b = getBus();
  if (!b) return;
  const t = b.ac.currentTime + delay;
  switch (timbre) {
    case 'xylo': { // 실로폰: 한 옥타브 위, 또랑또랑하고 빨리 사라진다
      const f = hz(semi + 12), v = voice(b, t, 0.7);
      osc(b, v, 'sine', f, t, 0.5, 0.002, 0.6);
      osc(b, v, 'sine', f * 3, t, 0.13, 0.002, 0.16);
      osc(b, v, 'triangle', f * 4.02, t, 0.06, 0.001, 0.05);
      break;
    }
    case 'piano': { // 피아노: 부드럽고 길게
      const f = hz(semi), v = voice(b, t, 1.7);
      const o = b.ac.createOscillator(), o2 = b.ac.createOscillator(), g = b.ac.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      o2.type = 'triangle'; o2.frequency.value = f * 1.003;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.34, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.13, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g); o2.connect(g); g.connect(v);
      o.start(t); o2.start(t); o.stop(t + 1.65); o2.stop(t + 1.65);
      osc(b, v, 'sine', f * 2, t, 0.12, 0.004, 0.8);
      osc(b, v, 'sine', f * 3, t, 0.045, 0.004, 0.4);
      break;
    }
    case 'bell': { // 종: 배음이 조금 어긋나 있고 오래 울린다
      const f = hz(semi + 12), v = voice(b, t, 2.2);
      osc(b, v, 'sine', f, t, 0.32, 0.003, 2.0);
      osc(b, v, 'sine', f * 2.0, t, 0.17, 0.003, 1.4);
      osc(b, v, 'sine', f * 2.76, t, 0.11, 0.002, 0.9);
      osc(b, v, 'sine', f * 5.4, t, 0.05, 0.002, 0.4);
      osc(b, v, 'sine', f * 0.5, t, 0.07, 0.01, 2.1);
      break;
    }
    case 'cat': { // 고양이: "야옹" — 음이 살짝 올라갔다 내려오고 입 모양(필터)이 바뀐다
      const f = hz(semi + 12), v = voice(b, t, 0.6);
      const o = b.ac.createOscillator(), bp = b.ac.createBiquadFilter(), lp = b.ac.createBiquadFilter(), g = b.ac.createGain(), body = b.ac.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * 0.84, t);
      o.frequency.linearRampToValueAtTime(f, t + 0.07);
      o.frequency.setValueAtTime(f, t + 0.28);
      o.frequency.linearRampToValueAtTime(f * 0.86, t + 0.5);
      bp.type = 'bandpass'; bp.Q.value = 4;
      bp.frequency.setValueAtTime(900, t);
      bp.frequency.linearRampToValueAtTime(2300, t + 0.13);
      bp.frequency.linearRampToValueAtTime(850, t + 0.46);
      lp.type = 'lowpass'; lp.frequency.value = 1100;
      body.gain.value = 0.22;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.75, t + 0.04);
      g.gain.setValueAtTime(0.75, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
      o.connect(bp); bp.connect(g);
      o.connect(lp); lp.connect(body); body.connect(g);
      g.connect(v);
      o.start(t); o.stop(t + 0.56);
      break;
    }
  }
}

/** 북·심벌즈 같은 타악기 */
export function playDrum(id: DrumId, delay = 0) {
  const b = getBus();
  if (!b) return;
  const t = b.ac.currentTime + delay;
  const sweep = (v: AudioNode, from: number, to: number, time: number, peak: number, decay: number) => {
    const o = osc(b, v, 'sine', from, t, peak, 0.003, decay);
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + time);
  };
  switch (id) {
    case 'kick': { const v = voice(b, t, 0.45); sweep(v, 165, 48, 0.14, 0.95, 0.4); noise(b, v, 'lowpass', 900, t, 0.2, 0.03); break; }
    case 'tom': { const v = voice(b, t, 0.4); sweep(v, 270, 135, 0.18, 0.7, 0.34); noise(b, v, 'lowpass', 1200, t, 0.12, 0.05); break; }
    case 'snare': { const v = voice(b, t, 0.3); noise(b, v, 'highpass', 1500, t, 0.5, 0.2); sweep(v, 220, 160, 0.08, 0.4, 0.11); break; }
    case 'cymbal': { const v = voice(b, t, 1.0); noise(b, v, 'highpass', 5500, t, 0.3, 0.9); noise(b, v, 'bandpass', 9000, t, 0.16, 0.5, 2); break; }
    case 'triangle': {
      const v = voice(b, t, 1.7);
      osc(b, v, 'sine', 2217, t, 0.13, 0.002, 1.6); osc(b, v, 'sine', 4480, t, 0.16, 0.002, 1.3);
      osc(b, v, 'sine', 5920, t, 0.08, 0.002, 0.9); osc(b, v, 'sine', 8372, t, 0.04, 0.002, 0.5);
      break;
    }
    case 'tamb': {
      const v = voice(b, t, 0.4);
      noise(b, v, 'bandpass', 7500, t, 0.3, 0.09, 1.2); noise(b, v, 'bandpass', 8200, t + 0.07, 0.22, 0.17, 1.2);
      osc(b, v, 'sine', 6200, t, 0.04, 0.002, 0.25);
      break;
    }
  }
}

/** 악기 맛보기 (살지 물어볼 때, 새로 골랐을 때): 도미솔도 또는 북 가락 */
export function riff(inst: Timbre | 'drum') {
  if (inst === 'drum') {
    (['kick', 'snare', 'kick', 'kick', 'snare', 'cymbal'] as DrumId[]).forEach((d, i) => playDrum(d, [0, 0.2, 0.4, 0.5, 0.6, 0.8][i]));
    return;
  }
  [0, 4, 7, 12].forEach((s, i) => playNote(inst, s, i * (inst === 'cat' ? 0.3 : 0.14)));
}

/** 노래를 끝까지 쳤을 때: 올라가는 가락 + 화음 */
export function fanfare(timbre: Timbre) {
  const tb = timbre === 'cat' ? 'xylo' : timbre;
  [0, 4, 7, 12].forEach((s, i) => playNote(tb, s, i * 0.11));
  [0, 4, 7, 12].forEach((s) => playNote(tb, s, 0.55));
}
