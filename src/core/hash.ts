/** FNV-1a 32비트: 음성 파일 이름(문장 → 8자리 16진수). 앱과 생성 스크립트가 같이 쓴다. */
export function fnv1a(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export type Lang = 'ko' | 'en';
export const clipId = (lang: Lang, text: string) => fnv1a(lang + '|' + text.trim());
