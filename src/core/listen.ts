// 말하기 인식: 사파리의 webkitSpeechRecognition. 쓸 수 없거나 실패하면 null을 돌려
// 화면이 "말하고 ⭕ 누르기"로 바뀌게 한다.
import { micEnded, micStarted } from './audio';
import { state } from './store';

type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort?(): void;
};
const W = (typeof window === 'undefined' ? {} : window) as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
const SR = W.SpeechRecognition || W.webkitSpeechRecognition;

let usable = !!SR;
/** 부모 설정에서 마이크를 꺼 두었으면 늘 "말하고 ⭕ 누르기" */
const allowed = () => state.value.settings.mic !== false;
export const micUsable = () => usable && allowed();
export const micStatus = () =>
  !SR ? 'none' : !usable ? 'blocked' : !allowed() ? 'off' : 'ok';

/** 말하기 판정 허용 오차 */
export const micTolerance = () => [0.45, 0.3, 0.15][state.value.settings.micLv] ?? 0.45;

/** 지금 듣는 중이면 그만 듣는다 (화면을 나갈 때) */
let stopNow: (() => void) | null = null;
export const stopListening = () => stopNow?.();

/**
 * 한 번 듣는다. 들린 후보 문장들을 돌려준다(못 들었으면 빈 배열).
 * 마이크를 쓸 수 없으면 null (→ 직접 누르기 방식으로 바꿈).
 * 듣는 도중에 앱이 말을 시작하거나(정답 듣기 등) 화면을 나가면 마이크를 끄고 'stopped'.
 *
 * 마이크가 켜져 있는 동안 아이패드는 소리를 작게 낸다. 그래서 결과가 나오면 곧바로 마이크를 끄고,
 * 다 꺼진 것(onend)을 확인한 다음에 소리 방식을 되돌리고 결과를 돌려준다(→ 그 뒤의 칭찬이 작게 나오지 않게).
 */
export function listenOnce(lang: 'ko-KR' | 'en-US'): Promise<string[] | null | 'stopped'> {
  return new Promise((resolve) => {
    if (!SR || !micUsable()) return resolve(null);
    let fin = false;
    let out: string[] | null | 'stopped' = [];
    let closing: ReturnType<typeof setTimeout> | undefined;
    const kill = () => {
      try { (r.abort ?? r.stop).call(r); } catch { /* 없음 */ }
    };
    const end = () => {
      if (fin) return;
      fin = true;
      clearTimeout(guard);
      clearTimeout(closing);
      if (stopNow === stop) stopNow = null;
      micEnded();
      resolve(out);
    };
    /** 결과를 정하고 마이크를 끈다. 다 꺼졌다는 신호(onend)가 늦으면 0.6초만 기다린다 */
    const close = (v: string[] | null | 'stopped', wait = 600) => {
      if (fin || closing !== undefined) return;
      out = v;
      kill();
      closing = setTimeout(end, wait);
    };
    /** 앱이 말을 시작하거나 화면을 나갈 때: 기다리지 않고 바로 끝낸다 */
    const stop = () => {
      if (fin) return;
      if (closing === undefined) out = 'stopped';
      kill();
      end();
    };
    let r: Rec;
    try {
      r = new SR();
    } catch {
      usable = false;
      return resolve(null);
    }
    r.lang = lang;
    r.interimResults = false;
    r.maxAlternatives = 5;
    r.continuous = false;
    r.onresult = (e) => {
      const a: string[] = [];
      for (const rs of Array.from(e.results)) for (const alt of Array.from(rs)) a.push(alt.transcript);
      close(a);
    };
    r.onerror = (e) => {
      // 권한 거부·오프라인 등 → 이번 실행 동안은 직접 누르기 방식
      if (/not-allowed|service-not-allowed|audio-capture|network/.test(e.error)) {
        usable = false;
        close(null);
      }
    };
    r.onend = end;
    const guard = setTimeout(() => close([], 800), 8000);
    stopNow = stop;
    micStarted(stop); // 마이크를 쓰는 동안만 소리 방식을 바꾼다
    try {
      r.start();
    } catch {
      usable = false;
      out = null;
      end();
    }
  });
}
