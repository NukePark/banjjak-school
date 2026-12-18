// 오프라인 설치(서비스 워커)와 새 버전 알림.
// 아이가 노는 중에는 절대 새로고침하지 않는다. 새 버전은
//  1) 앱을 새로 켰을 때(첫 몇 초, 첫 화면) 바로 적용하거나
//  2) 부모 설정의 "새 버전 적용" 버튼, 또는
//  3) 앱이 오래(10분 이상) 꺼져 있다가 첫 화면으로 돌아왔을 때 적용한다.
import { signal } from '@preact/signals';
import { registerSW } from 'virtual:pwa-register';
import { route } from '../ui/router';

export const needRefresh = signal(false);
export const offlineReady = signal(localStorage.getItem('banjjak-offline') === '1');

let update: ((reload?: boolean) => Promise<void>) | null = null;
const bootAt = Date.now();
let hiddenAt = 0;

export function applyUpdate() {
  update?.(true);
}

export function initPwa() {
  if (!('serviceWorker' in navigator)) return;
  update = registerSW({
    immediate: true,
    onNeedRefresh() {
      needRefresh.value = true;
      // 막 켰을 때(5초 안, 첫 화면)라면 바로 적용
      if (Date.now() - bootAt < 5000 && route.value.name === 'home') applyUpdate();
    },
    onOfflineReady() {
      offlineReady.value = true;
      localStorage.setItem('banjjak-offline', '1');
    },
    onRegisteredSW(_url, reg) {
      // 앱으로 돌아올 때마다 새 버전 확인
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          hiddenAt = Date.now();
          return;
        }
        if (navigator.onLine) reg?.update().catch(() => {});
        if (needRefresh.value && hiddenAt && Date.now() - hiddenAt > 10 * 60 * 1000 && route.value.name === 'home') applyUpdate();
      });
    },
  });
}

/** 홈 화면에 추가해서 켰는가 */
export const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
