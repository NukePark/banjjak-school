// 화면 효과: 알림 말풍선(토스트), 꽃가루
import { signal } from '@preact/signals';
import { pick } from '../core/random';

export const toasts = signal<{ id: number; text: string }[]>([]);
let tid = 0;
export function toast(text: string) {
  const id = ++tid;
  toasts.value = [...toasts.value, { id, text }];
  setTimeout(() => (toasts.value = toasts.value.filter((t) => t.id !== id)), 1600);
}

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function confetti(n = 36) {
  if (reduceMotion()) return;
  const cs = ['#ff5c8a', '#ffc83d', '#2fb3c6', '#9b7ff0', '#33c597'];
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div');
    d.className = 'cf';
    d.style.left = Math.random() * 100 + 'vw';
    d.style.background = pick(cs);
    d.style.animationDelay = Math.random() * 0.5 + 's';
    d.style.animationDuration = 1.4 + Math.random() * 1.2 + 's';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3200);
  }
}

export function Toasts() {
  return (
    <>
      {toasts.value.map((t) => (
        <div class="toast" key={t.id} role="status">
          {t.text}
        </div>
      ))}
    </>
  );
}
