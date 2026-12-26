// 한글 나라·영어 나라 단계. 한 번에 조금씩(글자 4~6개) 배우고, 앞 단계 글자는 보기로 다시 나온다.
// 놀이들은 "글자(Sym)" 하나의 모양·읽기·대표 그림만 알면 되게 만들어서, 단계를 여기 데이터로만 늘릴 수 있다.
import type { Part } from '../core/audio';
import type { LevelBase } from '../games/types';
import { CONSONANTS, VOWELS, FIRST_SOUNDS, syllable, type Jamo } from './hangul';
import { ALPHABET, ENGLISH_WORDS, type EnWord } from './english';

export interface Sym {
  /** 기록 이름: 'cons:ㄱ', 'vow:ㅏ', 'syl:가', 'koword:나비', 'en:A', 'enword:apple' */
  key: string;
  /** 화면에 보이는 글자·낱말 */
  text: string;
  /** 읽어 주는 말 */
  say: Part[];
  /** 짝이 되는 그림: 자모·알파벳·글자의 대표 낱말, 낱말이면 그 그림 */
  pic?: string;
  /** 그림의 낱말과 읽기 */
  word?: string;
  wordSay?: Part[];
  /** 영어 낱말의 뜻 */
  ko?: string;
  /** 짝 글자: 작은 글자 단계에서만 있다 (작은 글자 a의 짝은 큰 글자 A) */
  pair?: string;
}

/** 그림 한 장과 그 그림의 답이 되는 글자 (첫소리 찾기·그림 찾기에 쓴다) */
export interface PicItem { pic: string; word: string; wordSay: Part[]; sym: Sym }

export type SymKind = 'vowel' | 'cons' | 'syllable' | 'word' | 'letter';
export interface SymLevel extends LevelBase {
  lang: 'ko' | 'en';
  kind: SymKind;
  /** 단계 단추 표시 */
  badge: string;
  /** 영어 알파벳의 작은 글자 단계 (큰 글자를 다 배운 뒤) */
  lower?: boolean;
  /** 이 단계에서 배우는 것 */
  syms: Sym[];
  /** 보기로 섞어 낼 것 (이 단계 + 앞 단계) */
  pool: Sym[];
  /** 그림 문제에 쓸 그림들 */
  pics: PicItem[];
  /** 새 글자를 배우는 순서 (비슷하게 생긴 글자가 한꺼번에 나오지 않게). 없으면 syms 순서 */
  intro?: Sym[];
  /** 순서가 있는 글자 줄 (가나다·ABC 순서 놀이). 앞 단계 글자부터 이 단계까지 */
  order?: Sym[];
  /** 글자 요리에 쓸 재료: 자음·모음 번호(CONSONANTS, VOWELS) */
  cook?: { cons: number[]; vows: number[] };
}

const en = (text: string): Part => ({ en: text });
/** 영어 알파벳 한 글자 읽기 ("A.") */
export const letterSpeech = (L: string) => L.toUpperCase() + '.';

/* ================= 한글 ================= */

const jamoSym = (j: Jamo, kind: 'cons' | 'vow'): Sym => ({ key: `${kind}:${j.ch}`, text: j.ch, say: [j.name], pic: j.pic, word: j.word, wordSay: [j.word] });
export const VOWEL_SYMS = VOWELS.map((j) => jamoSym(j, 'vow'));
export const CONS_SYMS = CONSONANTS.map((j) => jamoSym(j, 'cons'));

/** 글자(받침 없는)와 그 글자로 시작하는 낱말 */
const SYL_WORDS: Record<string, [word: string, pic: string]> = {
  가: ['가방', 'backpack'], 나: ['나비', 'butterfly'], 다: ['다람쥐', 'chipmunk'], 라: ['라면', 'ramen'], 마: ['마이크', 'mic'],
  바: ['바나나', 'banana'], 사: ['사과', 'apple'], 아: ['아이스크림', 'icecream'], 자: ['자동차', 'car'], 차: ['차', 'tea'],
  카: ['카메라', 'camera'], 파: ['파인애플', 'pineapple'], 하: ['하마', 'hippo'],
  고: ['고양이', 'cat'], 노: ['노래', 'notes'], 도: ['도넛', 'doughnut'], 로: ['로봇', 'robot'], 모: ['모자', 'womanshat'],
  보: ['보석', 'gem'], 소: ['소', 'cow'], 오: ['오리', 'duck'], 조: ['조개', 'shell'], 초: ['초콜릿', 'chocolate'],
  코: ['코끼리', 'elephant'], 토: ['토끼', 'rabbit'], 포: ['포도', 'grapes'], 호: ['호랑이', 'tiger'],
  구: ['구름', 'cloud'], 무: ['무지개', 'rainbow'], 부: ['부엉이', 'owl'], 수: ['수박', 'watermelon'], 우: ['우유', 'milk'],
  주: ['주스', 'juice'], 쿠: ['쿠키', 'cookie'], 푸: ['푸딩', 'custard'],
  기: ['기차', 'train'], 리: ['리본', 'ribbon'], 미: ['미끄럼틀', 'slide'], 비: ['비행기', 'airplane'], 시: ['시계', 'mantelclock'],
  이: ['이빨', 'tooth'], 지: ['지구', 'earth'], 치: ['치즈', 'cheese'], 키: ['키위', 'kiwi'], 티: ['티셔츠', 'tshirt'], 피: ['피자', 'pizza'],
  거: ['거북', 'turtle'], 너: ['너구리', 'raccoon'], 버: ['버스', 'bus'], 어: ['어항', 'fishbowl'],
  여: ['여우', 'fox'], 야: ['야구공', 'baseball'], 요: ['요요', 'yoyo'], 유: ['유령', 'ghost'],
  드: ['드럼', 'drum'], 스: ['스키', 'skis'], 크: ['크레용', 'crayon'], 트: ['트랙터', 'tractor'],
};
const sylSym = (s: string): Sym => {
  const w = SYL_WORDS[s];
  return { key: `syl:${s}`, text: s, say: [s], ...(w ? { pic: w[1], word: w[0], wordSay: [w[0]] } : {}) };
};
const syls = (text: string) => [...text.replace(/\s/g, '')].map(sylSym);

/** 받침 없는 낱말 (낱말 만들기·읽기) */
const KO_WORDS: [string, string][] = [
  ['나비', 'butterfly'], ['오리', 'duck'], ['기차', 'train'], ['포도', 'grapes'], ['우유', 'milk'], ['사자', 'lion'], ['하마', 'hippo'],
  ['치즈', 'cheese'], ['모자', 'womanshat'], ['나무', 'tree'], ['버스', 'bus'], ['피자', 'pizza'], ['바나나', 'banana'], ['토마토', 'tomato'],
  ['여우', 'fox'], ['오이', 'cucumber'], ['요요', 'yoyo'], ['기타', 'guitar'], ['피아노', 'piano'], ['라디오', 'radio'], ['거미', 'spider'],
  ['지구', 'earth'], ['소', 'cow'], ['주스', 'juice'], ['토끼', 'rabbit'], ['고래', 'whale'], ['개구리', 'frog'], ['배', 'pear'],
  ['게', 'crab'], ['해', 'sun'], ['돼지', 'pig'], ['사과', 'apple'], ['코끼리', 'elephant'], ['무지개', 'rainbow'], ['해바라기', 'sunflower'],
  ['구두', 'shoes'], ['바지', 'jeans'], ['의자', 'chair'], ['시계', 'mantelclock'], ['케이크', 'cake'], ['쿠키', 'cookie'], ['체리', 'cherry'],
  ['키위', 'kiwi'], ['너구리', 'raccoon'], ['거위', 'goose'], ['새우', 'shrimp'], ['조개', 'shell'], ['개미', 'ant'], ['차', 'car'],
];
const wordSym = ([w, pic]: [string, string]): Sym => ({ key: `koword:${w}`, text: w, say: [w], pic, word: w, wordSay: [w] });
export const KO_WORD_SYMS = KO_WORDS.map(wordSym);

const picsOf = (syms: Sym[]): PicItem[] => syms.filter((s) => s.pic).map((s) => ({ pic: s.pic!, word: s.word!, wordSay: s.wordSay!, sym: s }));
const consPics = (from: number, to: number): PicItem[] => [
  ...picsOf(CONS_SYMS.slice(from, to)),
  ...FIRST_SOUNDS.slice(CONSONANTS.length).filter((f) => f.cons >= from && f.cons < to).map((f) => ({ pic: f.pic, word: f.word, wordSay: [f.word] as Part[], sym: CONS_SYMS[f.cons] })),
];
/** 쉬운 모음(ㅏㅓㅗㅜㅣ)의 번호: 자음 단계의 글자 요리에 쓴다 */
const EASY_VOWS = [0, 2, 4, 6, 9];
/** 글자들을 만드는 데 드는 자음·모음 번호 */
function cookOf(text: string): { cons: number[]; vows: number[] } {
  const cons = new Set<number>(), vows = new Set<number>();
  for (const ch of text) {
    for (let c = 0; c < CONSONANTS.length; c++) for (let v = 0; v < VOWELS.length; v++) if (syllable(c, v) === ch) { cons.add(c); vows.add(v); }
  }
  return { cons: [...cons], vows: [...vows] };
}

const SYL_A = '가나다라마바사아자차카타파하';
const SYL_O = '고노도로모보소오조초코토포호구무부수우주쿠푸';
const SYL_I = '기리미비시이지치키티피거너버어여야요유드스크트';

/** 자모를 글자로 골라 온다 */
const jamos = (text: string): Sym[] => text.split(' ').map((t) => [...VOWEL_SYMS, ...CONS_SYMS].find((s) => s.text === t)!);
type KoRow = Omit<SymLevel, 'lang' | 'pool' | 'pics'> & { pics?: PicItem[] };
const KO_ROWS: KoRow[] = [
  // 모음은 쉬운 다섯 개(ㅏㅓㅗㅜㅣ)를 먼저. ㅏ와 ㅑ, ㅗ와 ㅛ처럼 모양과 소리가 비슷한 짝은 나중에 (한꺼번에 배우면 섞인다)
  { n: 1, name: 'ㅏ ㅓ ㅗ ㅜ ㅣ', badge: 'ㅏ', kind: 'vowel', note: '모음 다섯 개: 아, 어, 오, 우, 이', syms: jamos('ㅏ ㅓ ㅗ ㅜ ㅣ'), intro: jamos('ㅏ ㅗ ㅣ ㅓ ㅜ'), order: jamos('ㅏ ㅓ ㅗ ㅜ ㅣ') },
  { n: 2, name: 'ㅑ ㅕ ㅛ ㅠ ㅡ', badge: 'ㅑ', kind: 'vowel', note: '모음 다섯 개: 야, 여, 요, 유, 으', syms: jamos('ㅑ ㅕ ㅛ ㅠ ㅡ'), intro: jamos('ㅑ ㅛ ㅡ ㅕ ㅠ'), order: VOWEL_SYMS },
  { n: 3, name: 'ㄱ ㄴ ㄷ ㄹ ㅁ', badge: 'ㄱ', kind: 'cons', note: '자음 다섯 개: 기역, 니은, 디귿, 리을, 미음', syms: CONS_SYMS.slice(0, 5), intro: jamos('ㄱ ㅁ ㄴ ㄹ ㄷ'), order: CONS_SYMS.slice(0, 5), pics: consPics(0, 5), cook: { cons: [0, 1, 2, 3, 4], vows: EASY_VOWS } },
  { n: 4, name: 'ㅂ ㅅ ㅇ ㅈ', badge: 'ㅂ', kind: 'cons', note: '자음 네 개: 비읍, 시옷, 이응, 지읒', syms: CONS_SYMS.slice(5, 9), intro: jamos('ㅂ ㅅ ㅇ ㅈ'), order: CONS_SYMS.slice(0, 9), pics: consPics(5, 9), cook: { cons: [5, 6, 7, 8], vows: EASY_VOWS } },
  { n: 5, name: 'ㅊ ㅋ ㅌ ㅍ ㅎ', badge: 'ㅎ', kind: 'cons', note: '자음 다섯 개: 치읓, 키읔, 티읕, 피읖, 히읗', syms: CONS_SYMS.slice(9), intro: jamos('ㅋ ㅎ ㅍ ㅊ ㅌ'), order: CONS_SYMS, pics: consPics(9, 14), cook: { cons: [9, 10, 11, 12, 13], vows: EASY_VOWS } },
  { n: 6, name: '가 나 다', badge: '가', kind: 'syllable', note: '자음에 ㅏ를 붙인 글자: 가, 나, 다 … 하', syms: syls(SYL_A), order: syls(SYL_A), cook: cookOf(SYL_A) },
  { n: 7, name: '고 노 도', badge: '고', kind: 'syllable', note: 'ㅗ와 ㅜ가 붙은 글자: 고, 노, 도, 구, 무 …', syms: syls(SYL_O), cook: cookOf(SYL_O) },
  { n: 8, name: '기 니 디', badge: '기', kind: 'syllable', note: 'ㅣ, ㅓ, ㅡ가 붙은 글자: 기, 리, 미, 거, 너 …', syms: syls(SYL_I), cook: cookOf(SYL_I) },
  { n: 9, name: '낱말', badge: '나비', kind: 'word', note: '받침 없는 낱말을 읽고 만들어요: 나비, 오리, 기차 …', syms: KO_WORD_SYMS },
];

function withPools<T extends { kind: SymKind; lower?: boolean; syms: Sym[]; pics?: PicItem[] }>(rows: T[], lang: 'ko' | 'en'): (T & { lang: 'ko' | 'en'; pool: Sym[]; pics: PicItem[] })[] {
  return rows.map((r, i) => {
    // 보기는 같은 종류의 앞 단계까지 (모음 문제에 자음이 섞이지 않게, 작은 글자 문제에 큰 글자가 섞이지 않게)
    const seen = rows.slice(0, i + 1).filter((x) => x.kind === r.kind && !x.lower === !r.lower).flatMap((x) => x.syms);
    const pool = [...new Map(seen.map((s) => [s.text, s])).values()];
    return { ...r, lang, pool, pics: r.pics ?? picsOf(r.syms) };
  });
}
export const KOR_LEVELS: SymLevel[] = withPools(KO_ROWS, 'ko');

/* ================= 영어 ================= */

const enWordPic = (w: EnWord, sym: Sym): PicItem => ({ pic: w.pic, word: w.word, wordSay: [en(w.word)], sym });
/** 큰 글자 (A~Z). 처음에는 큰 글자만 배운다 */
export const LETTER_SYMS: Sym[] = ALPHABET.map((a) => ({
  key: `en:${a.L}`, text: a.L, say: [en(letterSpeech(a.L))], pic: a.pic, word: a.word, wordSay: [en(a.word)], ko: a.ko,
}));
/** 작은 글자 (a~z). 짝(pair)은 이미 아는 큰 글자 */
export const LOWER_SYMS: Sym[] = LETTER_SYMS.map((s) => ({ ...s, key: `enl:${s.text.toLowerCase()}`, text: s.text.toLowerCase(), pair: s.text }));
const letterPics = (from: number, to: number, syms: Sym[]): PicItem[] => {
  const out = picsOf(syms.slice(from, to).filter((s) => s.text.toUpperCase() !== 'X')); // fox는 x로 끝나는 낱말이라 첫 글자 문제에서 뺀다
  for (const w of ENGLISH_WORDS) {
    const i = ALPHABET.findIndex((a) => a.L === w.word[0].toUpperCase());
    if (i >= from && i < to && !out.some((p) => p.pic === w.pic)) out.push(enWordPic(w, syms[i]));
  }
  return out;
};
const enWordSym = (w: EnWord): Sym => ({ key: `enword:${w.word}`, text: w.word, say: [en(w.word)], pic: w.pic, word: w.word, wordSay: [en(w.word)], ko: w.ko });
const wordsIn = (...cats: EnWord['cat'][]) => ENGLISH_WORDS.filter((w) => cats.includes(w.cat)).map(enWordSym);

type EnRow = Omit<SymLevel, 'lang' | 'pool' | 'pics'> & { pics?: PicItem[] };
/**
 * 알파벳 단계: 큰 글자를 서너 개씩(7단계) → 작은 글자를 여섯 개쯤씩(4단계).
 * (부모 제보 "알파벳을 아직 잘 못한다": 한 번에 여섯 글자씩, 큰 글자·작은 글자를 섞어 내던 것을 나눴다)
 */
const UPPER_STEPS = [[0, 4], [4, 8], [8, 12], [12, 16], [16, 20], [20, 23], [23, 26]];
const LOWER_STEPS = [[0, 6], [6, 12], [12, 18], [18, 26]];
/** 단계 안에서 배우는 순서: 헷갈리는 짝(E·F, M·N, b·d, p·q…)을 떼어 놓는다 */
const INTRO = 'ABCD EGHF IKJL MOPN QRST UWV XYZ abcefd ghikjl moprnq stuxwyzv'.split(' ');
const letterRow = (n: number, from: number, to: number, lower = false): EnRow => {
  const syms = lower ? LOWER_SYMS : LETTER_SYMS;
  const first = syms[from].text, last = syms[to - 1].text;
  return {
    n, name: syms.slice(from, to).map((s) => s.text).join(' '), badge: first, kind: 'letter', ...(lower ? { lower: true } : {}),
    note: lower ? `작은 글자 ${first}부터 ${last}까지 (큰 글자 ${first.toUpperCase()}~${last.toUpperCase()}의 짝꿍)` : `큰 글자 ${syms.slice(from, to).map((s) => s.text).join(', ')}`,
    syms: syms.slice(from, to), intro: [...INTRO[n - 1]].map((ch) => syms.find((s) => s.text === ch)!), order: syms.slice(0, to), pics: letterPics(from, to, syms),
  };
};
const LETTER_ROWS = [...UPPER_STEPS.map(([a, b], i) => letterRow(i + 1, a, b)), ...LOWER_STEPS.map(([a, b], i) => letterRow(UPPER_STEPS.length + i + 1, a, b, true))];
/** 영어 낱말 단계의 첫 번호 */
const W0 = LETTER_ROWS.length + 1;
const EN_ROWS: EnRow[] = [
  ...LETTER_ROWS,
  { n: W0, name: '과일 · 음식', badge: 'apple', kind: 'word', note: '과일과 먹을 것의 영어 이름', syms: wordsIn('fruit', 'food') },
  { n: W0 + 1, name: '동물', badge: 'cat', kind: 'word', note: '동물의 영어 이름', syms: wordsIn('animal') },
  { n: W0 + 2, name: '바다 · 탈것 · 하늘', badge: 'fish', kind: 'word', note: '바다 친구, 탈것, 하늘과 땅의 영어 이름', syms: wordsIn('sea', 'thing') },
];
/**
 * 예전 단계 번호(알파벳 4단계 + 낱말 3단계) → 지금 번호. 저장된 기록을 옮길 때 쓴다.
 * 알파벳은 같은 글자가 처음 나오는 단계로(더 쉬운 쪽으로), 낱말 단계는 그대로 낱말 단계로.
 */
export const ENG_LEVEL_FROM_V1: Record<number, number> = { 1: 1, 2: 2, 3: 4, 4: 5, 5: W0, 6: W0 + 1, 7: W0 + 2 };
export const ENG_LEVELS: SymLevel[] = withPools(EN_ROWS, 'en').map((l) =>
  // 영어 낱말 단계의 "첫 글자 찾기": 그림 → 알파벳
  l.kind === 'word' ? { ...l, pics: l.syms.map((s) => ({ pic: s.pic!, word: s.word!, wordSay: s.wordSay!, sym: s })) } : l,
);

/** 모든 단계에서 읽어 주는 말 (음성 파일 목록용) */
export function symSpeech(): { text: string; lang: 'ko' | 'en' }[] {
  const out: { text: string; lang: 'ko' | 'en' }[] = [];
  const add = (parts?: Part[]) => parts?.forEach((p) => out.push(typeof p === 'string' ? { text: p, lang: 'ko' } : { text: p.en, lang: 'en' }));
  for (const lv of [...KOR_LEVELS, ...ENG_LEVELS]) {
    for (const s of [...lv.syms, ...(lv.order ?? [])]) { add(s.say); add(s.wordSay); }
    for (const p of lv.pics) { add(p.wordSay); add(p.sym.say); }
    // 낱말 만들기: 글자 블록을 놓을 때마다 그 글자를 읽어 준다
    if (lv.lang === 'ko' && lv.kind === 'word') for (const s of lv.syms) add([...s.text]);
  }
  return out;
}

/** 단계에서 쓰는 그림 id 전부 (자료 점검용) */
export const symPics = () => new Set([...KOR_LEVELS, ...ENG_LEVELS].flatMap((lv) => [...lv.syms.flatMap((s) => (s.pic ? [s.pic] : [])), ...lv.pics.map((p) => p.pic)]));
