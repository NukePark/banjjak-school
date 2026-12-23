// 사용 시간 기록과 시간 약속, 오늘의 도장.
//  - 화면이 켜져 있고 최근에 손을 댄 동안만 시간을 잰다 (켜 놓고 자리를 비운 시간은 빼려고)
//  - 기록은 자주 저장하지 않고, 화면을 옮기거나 앱이 가려질 때 한꺼번에 더한다 (놀이 중에 화면이 다시 그려지지 않게)
import { signal } from '@preact/signals';
import { mutate, state, today } from './store';

let pending = 0;
let lastTouch = 0;

/** 모아 둔 시간을 기록에 더한다 */
export function flushUsage() {
  const sec = Math.round(pending);
  if (sec < 1) return;
  pending -= sec;
  mutate((s) => {
    const t = (s.days[today()] ??= { plays: 0, stars: 0 });
    t.sec = (t.sec ?? 0) + sec;
  });
}

/** 앱을 켤 때 한 번. 돌려주는 함수로 멈춘다 */
export function trackUsage() {
  const touch = () => { lastTouch = Date.now(); };
  const tick = setInterval(() => {
    if (document.visibilityState === 'visible' && Date.now() - lastTouch < 90_000) pending += 1;
    if (pending >= 60) flushUsage();
  }, 1000);
  const hidden = () => { if (document.visibilityState === 'hidden') flushUsage(); };
  addEventListener('pointerdown', touch, { capture: true, passive: true });
  document.addEventListener('visibilitychange', hidden);
  return () => {
    clearInterval(tick);
    removeEventListener('pointerdown', touch, { capture: true });
    document.removeEventListener('visibilitychange', hidden);
  };
}

/** 오늘 쓴 시간(초). 아직 기록에 더하지 않은 시간 포함 */
export const usedToday = () => (state.value.days[today()]?.sec ?? 0) + pending;

/** 오늘 놀 수 있는 시간(분). 0이면 정하지 않음 */
export function limitToday(): number {
  const { dailyMin, extra } = state.value.settings;
  if (!dailyMin) return 0;
  return dailyMin + (extra?.day === today() ? extra.min : 0);
}
/** 시간 약속을 다 썼는가 (새 놀이를 시작할 때만 본다. 하던 놀이는 끝까지 한다) */
export const timeUp = () => { const m = limitToday(); return m > 0 && usedToday() >= m * 60; };

/** 방금 끝낸 놀이로 오늘의 도장을 받았는가 (끝 화면에 보여 준다) */
export const stampedNow = signal(false);

/** 도장을 받은 날들 (놀이를 한 판이라도 끝낸 날) */
export const stampDays = () => Object.keys(state.value.days).filter((d) => (state.value.days[d].plays ?? 0) > 0);
