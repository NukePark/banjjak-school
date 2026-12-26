// 미리 음성 파일로 만들 문장 전체 목록. 데이터에서 자동으로 뽑는다.
// scripts/gen-audio.ts 가 이 목록으로 assets/audio/*.mp3 를 만든다.
// 아이 이름은 흔한 이름 목록(names.ts)을 통째로 만들어 두고, 실제 이름은 기기에만 있다.
import type { Lang } from '../core/hash';
import { sino, native } from '../core/korean';
import { HOOKS } from './hooks';
import { hookLine, LINES, PRAISE, starsCollected, STARS_RANGE, fruitPrompt, FRUIT_RANGE } from './lines';
import { CONSONANTS, VOWELS, FIRST_SOUNDS, KOREAN_WORDS, syllable } from './hangul';
import { ALPHABET, ENGLISH_WORDS } from './english';
import { letterSpeech, symSpeech } from './sym';
import { CHARACTERS, charGreeting } from '../characters';
import { FOODS } from '../characters/items';
import { CALL_NAMES, EN_NAMES } from './names';
import { nameCallText, nameCallTextEn, growMore, GROW_RANGE, ingredientPrompt } from './lines';
import { ALL_ROOM_ITEMS, PET_ITEMS, FLOORS, FRIEND_GIFT_NAMES, ingredientById, INGREDIENTS, RECIPES, RIDES, SEEDS, STICKER_PAGES, WALLS } from '../village/data';
import { farmNames } from '../village/farm-data';
import { INSTRUMENTS, SONGS } from '../village/music-data';
import { ALL_PAINTS, ART_GROUPS, ART_PAGES } from '../village/art-pages';

/** 음성 묶음 파일 단위: 안내 문장 / 숫자 / 한글 낱말 / 영어 / 친구 마을 / 아이 이름 */
export type AudioGroup = 'lines' | 'num' | 'ko' | 'en' | 'vill' | 'name';
export interface CatalogEntry { lang: Lang; text: string; group: AudioGroup }

export { letterSpeech };

export function speechCatalog(): CatalogEntry[] {
  const out = new Map<string, CatalogEntry>();
  const add = (group: AudioGroup, text: string, lang: Lang = 'ko') => {
    const k = lang + '|' + text;
    if (!out.has(k)) out.set(k, { lang, text, group });
  };
  Object.values(LINES).forEach((t) => add('lines', t));
  PRAISE.forEach((t) => add('lines', t));
  for (let n = 1; n <= STARS_RANGE; n++) add('lines', starsCollected(n));
  for (let n = 1; n <= FRUIT_RANGE; n++) add('lines', fruitPrompt(n));
  CHARACTERS.forEach((c) => add('lines', charGreeting(c)));
  for (let n = 0; n <= 999; n++) add('num', sino(n));
  for (let n = 1; n <= 99; n++) add('num', native(n));
  for (const j of [...CONSONANTS, ...VOWELS]) { add('ko', j.name); add('ko', j.word); }
  CONSONANTS.forEach((_, c) => VOWELS.forEach((_, v) => add('ko', syllable(c, v))));
  FIRST_SOUNDS.forEach((f) => add('ko', f.word));
  KOREAN_WORDS.forEach((w) => add('ko', w.word));
  ALPHABET.forEach((a) => { add('en', letterSpeech(a.L), 'en'); add('en', a.word, 'en'); });
  ENGLISH_WORDS.forEach((w) => add('en', w.word, 'en'));
  // 한글·영어 단계에서 나오는 글자·낱말 (낱말 만들기의 글자 블록 포함)
  symSpeech().forEach((e) => add(e.lang === 'en' ? 'en' : 'ko', e.text, e.lang));
  // 기억 그림: "기린 할 때 기역!" / 영어 낱말(뱀 S처럼 카드 낱말과 다른 것)
  for (const j of [...CONSONANTS, ...VOWELS]) add('ko', hookLine(HOOKS[j.ch].word, j.name));
  ALPHABET.forEach((a) => [a.L, a.L.toLowerCase()].forEach((c) => add('en', HOOKS[c].word, 'en')));
  // 친구 마을
  const vill = (t: string, lang: Lang = 'ko') => add('vill', t, lang);
  CHARACTERS.forEach((c) => vill(c.name));
  Object.values(FRIEND_GIFT_NAMES).forEach((t) => vill(t));
  [...ALL_ROOM_ITEMS, ...PET_ITEMS, ...WALLS, ...FLOORS, ...SEEDS, ...INGREDIENTS, ...RECIPES, ...RIDES, ...STICKER_PAGES, ...FOODS].forEach((x) => vill(x.name));
  for (let n = 1; n <= GROW_RANGE; n++) vill(growMore(n));
  RECIPES.forEach((r) => r.need.forEach(([id, n]) => { const g = ingredientById(id); vill(ingredientPrompt(g.name, g.unit, n)); }));
  STICKER_PAGES.forEach((p) => p.list.forEach((s) => { vill(s.ko); vill(s.en, 'en'); }));
  farmNames().forEach((a) => { vill(a.ko); vill(a.en, 'en'); });
  [...INSTRUMENTS, ...SONGS].forEach((x) => vill(x.name)); // 음악실 악기·노래 이름
  [...ART_PAGES, ...ALL_PAINTS].forEach((x) => { vill(x.name); vill(x.en, 'en'); }); // 색칠 공부 그림·색깔·물감 이름
  ART_GROUPS.forEach((g) => vill(g.name)); // 그림 묶음 이름
  CALL_NAMES.forEach((n) => add('name', nameCallText(n)));
  EN_NAMES.forEach((n) => add('name', nameCallTextEn(n), 'en'));
  return [...out.values()];
}
