// 화면 이동 (주소창을 쓰지 않는 홈 화면 앱이라 상태로만 관리)
import { signal } from '@preact/signals';
import { hush } from '../core/audio';

export type World = 'num' | 'kor' | 'eng';
export type Route =
  | { name: 'home' }
  | { name: 'world'; world: World }
  | { name: 'play'; world: World; act: string; lv?: number; nonce: number }
  | { name: 'closet' };

export const route = signal<Route>({ name: 'home' });

export function go(r: Route) {
  hush();
  closeModal();
  route.value = r;
  window.scrollTo(0, 0);
}
export const goHome = () => go({ name: 'home' });
export const goWorld = (world: World) => go({ name: 'world', world });
export const play = (world: World, act: string, lv?: number) =>
  go({ name: 'play', world, act, lv, nonce: Date.now() });

/* ---------- 대화창 (한 번에 하나) ---------- */
import type { VNode } from 'preact';
export const modal = signal<VNode | null>(null);
export const openModal = (v: VNode) => (modal.value = v);
export function closeModal() {
  modal.value = null;
}
