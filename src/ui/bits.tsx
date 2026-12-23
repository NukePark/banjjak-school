// 작은 공통 부품
import type { ComponentChildren } from 'preact';
import { signal } from '@preact/signals';
import { closeModal } from './router';

const base = import.meta.env.BASE_URL;

/** 낱말 그림 묶음(public/packs/words.json)을 읽어 그림마다 주소를 만들어 둔다 */
const picUrls = signal<Record<string, string>>({});
/** 실물 사진 묶음(public/packs/photos.bin): 낱말 배우기에서 그림 대신 */
const photoUrls = signal<Record<string, string>>({});
export async function loadPictures() {
  try {
    const r = await fetch(`${base}packs/words.json`);
    const svgs: Record<string, string> = await r.json();
    const urls: Record<string, string> = {};
    for (const [id, svg] of Object.entries(svgs)) urls[id] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    picUrls.value = urls;
  } catch (e) {
    console.warn('그림 묶음을 못 읽음', e);
  }
  loadPhotos();
}
async function loadPhotos() {
  try {
    const [ix, bin] = await Promise.all([
      fetch(`${base}packs/photos.json`).then((r) => (r.ok ? r.json() : null)),
      fetch(`${base}packs/photos.bin`).then((r) => (r.ok ? r.arrayBuffer() : null)),
    ]);
    if (!ix || !bin) return;
    const urls: Record<string, string> = {};
    for (const [id, [off, len]] of Object.entries(ix as Record<string, [number, number]>))
      urls[id] = URL.createObjectURL(new Blob([new Uint8Array(bin, off, len)], { type: 'image/jpeg' }));
    photoUrls.value = urls;
  } catch {
    /* 사진이 없으면 그림으로 */
  }
}

/** 그림 주소 (캐릭터 SVG 안에 넣을 때) */
export const picUrl = (id: string): string | undefined => picUrls.value[id];

/** 낱말 그림 */
export function Pic({ id, size = 'md', alt = '', photo = false }: { id: string; size?: 'sm' | 'md' | 'lg' | 'xl'; alt?: string; photo?: boolean }) {
  const ph = photo ? photoUrls.value[id] : undefined;
  if (ph) return <img class={`pic photo pic-${size}`} src={ph} alt={alt} draggable={false} />;
  const src = picUrls.value[id];
  if (!src) return <span class={`pic pic-${size}`} role="img" aria-label={alt} />;
  return <img class={`pic pic-${size}`} src={src} alt={alt} draggable={false} />;
}

export const IconSpeaker = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" />
    <path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>
);
export const IconMic = () => (
  <svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
    <path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M8.5 21h7" />
  </svg>
);
export const IconHome = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" />
  </svg>
);
export const IconGear = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3.5" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
  </svg>
);
export function StarIcon({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <polygon points="20,3 24.7,14.5 37,15.4 27.6,23.4 30.6,35.6 20,29 9.4,35.6 12.4,23.4 3,15.4 15.3,14.5" fill="#ffc83d" stroke="#e59d00" stroke-width="2" stroke-linejoin="round" />
    </svg>
  );
}

export function SpeakerButton({ onClick, label = '다시 듣기' }: { onClick: () => void; label?: string }) {
  return (
    <button class="spk" aria-label={label} onClick={onClick}>
      <IconSpeaker />
    </button>
  );
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button class="back" aria-label="뒤로" onClick={onClick}>
      <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500" /></svg>
    </button>
  );
}

/** 대화창 틀 */
export function Dialog({ children, onBackdrop = closeModal }: { children: ComponentChildren; onBackdrop?: () => void }) {
  return (
    <div class="ov" onClick={(e) => e.target === e.currentTarget && onBackdrop()}>
      <div class="dlg" role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
}
