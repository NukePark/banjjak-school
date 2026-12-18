// 미리 음성 파일로 만들 문장 전체 목록. 데이터에서 자동으로 뽑는다.
// scripts/gen-audio.ts 가 이 목록으로 public/audio/*.mp3 를 만든다.
// 아이 이름이 들어간 말은 여기 넣지 않는다(기기 목소리로 읽음).
import type { Lang } from '../core/hash';
import { sino, native } from '../core/korean';
import { LINES, PRAISE, starsCollected, STARS_RANGE } from './lines';
import { CONSONANTS, VOWELS, FIRST_SOUNDS, KOREAN_WORDS, syllable } from './hangul';
import { ALPHABET, ENGLISH_WORDS } from './english';
import { CHARACTERS, charGreeting } from '../characters';

export interface CatalogEntry { lang: Lang; text: string }

/** 영어 알파벳 한 글자 읽기 ("A.") */
export const letterSpeech = (L: string) => L.toUpperCase() + '.';

export function speechCatalog(): CatalogEntry[] {
  const ko = new Set<string>();
  const en = new Set<string>();
  Object.values(LINES).forEach((t) => ko.add(t));
  PRAISE.forEach((t) => ko.add(t));
  for (let n = 1; n <= STARS_RANGE; n++) ko.add(starsCollected(n));
  for (let n = 0; n <= 999; n++) ko.add(sino(n));
  for (let n = 1; n <= 99; n++) ko.add(native(n));
  for (const j of [...CONSONANTS, ...VOWELS]) { ko.add(j.name); ko.add(j.word); }
  CONSONANTS.forEach((_, c) => VOWELS.forEach((_, v) => ko.add(syllable(c, v))));
  FIRST_SOUNDS.forEach((f) => ko.add(f.word));
  KOREAN_WORDS.forEach((w) => ko.add(w.word));
  CHARACTERS.forEach((c) => ko.add(charGreeting(c)));
  ALPHABET.forEach((a) => { en.add(letterSpeech(a.L)); en.add(a.word); });
  ENGLISH_WORDS.forEach((w) => en.add(w.word));
  return [...[...ko].map((text) => ({ lang: 'ko' as const, text })), ...[...en].map((text) => ({ lang: 'en' as const, text }))];
}
