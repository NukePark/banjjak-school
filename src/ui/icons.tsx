// 선으로 그린 작은 아이콘 (그림 문자 대신: 기기마다 모양이 달라지지 않게)
import type { ComponentChildren } from 'preact';

const I = ({ size = 28, children, fill = false }: { size?: number; children: ComponentChildren; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={fill ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{children}</svg>
);
type P = { size?: number };

export const IconLock = ({ size }: P) => <I size={size}><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor" /><path d="M8 11V8a4 4 0 018 0v3" /></I>;
export const IconBack = ({ size }: P) => <I size={size}><path d="M14.500 5.500L8 12l6.500 6.500" /></I>;
export const IconNext = ({ size }: P) => <I size={size}><path d="M9.500 5.500L16 12l-6.500 6.500" /></I>;
export const IconCheck = ({ size }: P) => <I size={size}><path d="M5 12.500l4.500 4.500L19 7.500" /></I>;
export const IconClose = ({ size }: P) => <I size={size}><path d="M6 6l12 12M18 6L6 18" /></I>;
export const IconAgain = ({ size }: P) => <I size={size}><path d="M19.500 12a7.500 7.500 0 11-2.400-5.500" /><path d="M19.500 4v4.500H15" /></I>;
export const IconGrid = ({ size }: P) => <I size={size} fill><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></I>;
export const IconMap = ({ size }: P) => <I size={size}><path d="M3.500 6.500l5.500-2 6 2 5.500-2v13l-5.500 2-6-2-5.500 2z" /><path d="M9 4.500v13M15 6.500v13" /></I>;
export const IconPlay = ({ size }: P) => <I size={size} fill><path d="M8 5.500v13l11-6.500z" /></I>;
export const IconHeart = ({ size }: P) => <I size={size} fill><path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0112 7.200 4.300 4.300 0 0119.500 10c0 5.400-7.500 10-7.500 10z" /></I>;
export const IconEraser = ({ size }: P) => <I size={size}><path d="M4 16.500l9-9 5.500 5.500-6 6H7z" /><path d="M10 10.500l5.500 5.500M4 20h16" /></I>;
export const IconUndo = ({ size }: P) => <I size={size}><path d="M8.500 8H15a4.500 4.500 0 010 9H9" /><path d="M11.500 4.500L8 8l3.500 3.500" /></I>;
export const IconChart = ({ size }: P) => <I size={size}><path d="M4 20V10M10 20V4M16 20v-7M21 20H3" /></I>;
export const IconClock = ({ size }: P) => <I size={size}><circle cx="12" cy="12" r="8.500" /><path d="M12 7.500V12l3 2" /></I>;
/** 맨 앞으로 / 맨 뒤로: 겹친 네모 둘 중 칠해진 쪽이 고른 물건 */
export const IconFront = ({ size }: P) => <I size={size}><rect x="3.500" y="3.500" width="12" height="12" rx="3" /><rect x="8.500" y="8.500" width="12" height="12" rx="3" fill="currentColor" /></I>;
export const IconBehind = ({ size }: P) => <I size={size}><rect x="3.500" y="3.500" width="12" height="12" rx="3" fill="currentColor" stroke="none" opacity=".55" /><rect x="8.500" y="8.500" width="12" height="12" rx="3" fill="#fff" /></I>;
export const IconDown = ({ size }: P) => <I size={size}><path d="M5.500 9.500L12 16l6.500-6.500" /></I>;
export const IconUp = ({ size }: P) => <I size={size}><path d="M5.500 14.500L12 8l6.500 6.500" /></I>;
