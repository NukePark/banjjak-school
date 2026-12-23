// 화면 효과: 알림 말풍선(토스트), 꽃가루, 날아가는 별, 같이 노는 친구의 기분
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
  const cs = ['#ff5fa2', '#ffc533', '#33b7f0', '#8f6bf2', '#2ecf9f', '#ff8a65'];
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div');
    d.className = i % 3 ? 'cf' : 'cf round';
    d.style.left = Math.random() * 100 + 'vw';
    d.style.background = pick(cs);
    d.style.animationDelay = Math.random() * 0.5 + 's';
    d.style.animationDuration = 1.4 + Math.random() * 1.2 + 's';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3200);
  }
}

/* ---------- 날아가는 별: 방금 누른 자리에서 별 주머니로 ---------- */

let lastTap = { x: 400, y: 300 };
if (typeof addEventListener !== 'undefined') addEventListener('pointerdown', (e) => { lastTap = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });

const STAR = '<svg viewBox="0 0 40 40" width="44" height="44"><polygon points="20,3 24.7,14.5 37,15.4 27.6,23.4 30.6,35.6 20,29 9.4,35.6 12.4,23.4 3,15.4 15.3,14.5" fill="#ffc83d" stroke="#e59d00" stroke-width="2" stroke-linejoin="round"/></svg>';
export function flyStars(n = 1) {
  const to = document.querySelector('.starpill')?.getBoundingClientRect();
  if (!to || reduceMotion()) return;
  for (let i = 0; i < Math.min(n, 6); i++) {
    const d = document.createElement('div');
    d.className = 'flystar';
    d.innerHTML = STAR;
    document.body.appendChild(d);
    const x0 = lastTap.x - 22 + (i ? (Math.random() - 0.5) * 80 : 0), y0 = lastTap.y - 22;
    const x1 = to.left + 14, y1 = to.top + 6;
    const a = d.animate?.(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(.4) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${x0}px, ${y0 - 60}px) scale(1.3) rotate(40deg)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${x1}px, ${y1}px) scale(.7) rotate(300deg)`, opacity: 1 },
      ],
      { duration: 850, delay: i * 90, easing: 'cubic-bezier(.5, 0, .3, 1)', fill: 'both' },
    );
    if (a) a.onfinish = () => d.remove();
    setTimeout(() => d.remove(), 1600);
  }
}

/* ---------- 같이 노는 친구의 기분 (놀이 화면 구석에서 맞히면 폴짝, 틀리면 갸웃) ---------- */

export const mood = signal<'' | 'happy' | 'oops'>('');
let moodTimer: ReturnType<typeof setTimeout> | undefined;
export function feel(m: 'happy' | 'oops') {
  clearTimeout(moodTimer);
  mood.value = '';
  requestAnimationFrame(() => (mood.value = m));
  moodTimer = setTimeout(() => (mood.value = ''), 1500);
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
