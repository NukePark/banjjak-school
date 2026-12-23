// 말하기 인식: 사파리의 webkitSpeechRecognition. 쓸 수 없거나 실패하면 false를 돌려
// 화면이 "말하고 ⭕ 누르기"로 바뀌게 한다.
import { setAudioSession } from './audio';
import { state } from './store';

type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void;
};
const SR = (window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec })
  .SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => Rec }).webkitSpeechRecognition;

let usable = !!SR;
export const micUsable = () => usable;
export const micStatus = () =>
  !SR ? 'none' : !usable ? 'blocked' : 'ok';

/** 말하기 판정 허용 오차 */
export const micTolerance = () => [0.45, 0.3, 0.15][state.value.settings.micLv] ?? 0.45;

/**
 * 한 번 듣는다. 들린 후보 문장들을 돌려준다(못 들었으면 빈 배열).
 * 마이크를 쓸 수 없으면 null (→ 직접 누르기 방식으로 바꿈)
 */
export function listenOnce(lang: 'ko-KR' | 'en-US'): Promise<string[] | null> {
  return new Promise((resolve) => {
    if (!SR || !usable) return resolve(null);
    let fin = false;
    const end = (v: string[] | null) => {
      if (fin) return;
      fin = true;
      clearTimeout(guard);
      setAudioSession('playback'); // 마이크 뒤에 말소리가 작아지지 않게
      resolve(v);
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
      end(a);
    };
    r.onerror = (e) => {
      // 권한 거부·오프라인 등 → 이번 실행 동안은 직접 누르기 방식
      if (/not-allowed|service-not-allowed|audio-capture|network/.test(e.error)) {
        usable = false;
        end(null);
      }
    };
    r.onend = () => end([]);
    const guard = setTimeout(() => {
      try { r.stop(); } catch { /* 없음 */ }
      setTimeout(() => end([]), 800);
    }, 8000);
    setAudioSession('auto'); // 마이크를 쓰는 동안만
    try {
      r.start();
    } catch {
      usable = false;
      end(null);
    }
  });
}
