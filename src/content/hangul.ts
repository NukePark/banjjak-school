// 한글 나라 데이터. pic은 public/img/words/<pic>.svg (src/content/pictures.json 참고)

export interface Jamo {
  ch: string;      // ㄱ
  name: string;    // 기역
  word: string;    // 기차
  pic: string;     // train
  idx: number;     // 초성 또는 중성 인덱스 (글자 조합용)
}

export const CONSONANTS: Jamo[] = [
  { ch: 'ㄱ', name: '기역', word: '기차', pic: 'train', idx: 0 },
  { ch: 'ㄴ', name: '니은', word: '나비', pic: 'butterfly', idx: 2 },
  { ch: 'ㄷ', name: '디귿', word: '돼지', pic: 'pig', idx: 3 },
  { ch: 'ㄹ', name: '리을', word: '라면', pic: 'ramen', idx: 5 },
  { ch: 'ㅁ', name: '미음', word: '문어', pic: 'octopus', idx: 6 },
  { ch: 'ㅂ', name: '비읍', word: '바나나', pic: 'banana', idx: 7 },
  { ch: 'ㅅ', name: '시옷', word: '사과', pic: 'apple', idx: 9 },
  { ch: 'ㅇ', name: '이응', word: '오리', pic: 'duck', idx: 11 },
  { ch: 'ㅈ', name: '지읒', word: '자동차', pic: 'car', idx: 12 },
  { ch: 'ㅊ', name: '치읓', word: '치즈', pic: 'cheese', idx: 14 },
  { ch: 'ㅋ', name: '키읔', word: '코끼리', pic: 'elephant', idx: 15 },
  { ch: 'ㅌ', name: '티읕', word: '토끼', pic: 'rabbit', idx: 16 },
  { ch: 'ㅍ', name: '피읖', word: '포도', pic: 'grapes', idx: 17 },
  { ch: 'ㅎ', name: '히읗', word: '하마', pic: 'hippo', idx: 18 },
];

export const VOWELS: Jamo[] = [
  { ch: 'ㅏ', name: '아', word: '아이스크림', pic: 'icecream', idx: 0 },
  { ch: 'ㅑ', name: '야', word: '야구공', pic: 'baseball', idx: 2 },
  { ch: 'ㅓ', name: '어', word: '어항', pic: 'fishbowl', idx: 4 },
  { ch: 'ㅕ', name: '여', word: '여우', pic: 'fox', idx: 6 },
  { ch: 'ㅗ', name: '오', word: '오이', pic: 'cucumber', idx: 8 },
  { ch: 'ㅛ', name: '요', word: '요요', pic: 'yoyo', idx: 12 },
  { ch: 'ㅜ', name: '우', word: '우유', pic: 'milk', idx: 13 },
  { ch: 'ㅠ', name: '유', word: '유령', pic: 'ghost', idx: 17 },
  { ch: 'ㅡ', name: '으', word: '으르렁 사자', pic: 'lion', idx: 18 },
  { ch: 'ㅣ', name: '이', word: '이빨', pic: 'tooth', idx: 20 },
];

/** 받침 없는 글자: 자음 c번 + 모음 v번 */
export { compose } from '../core/korean';
import { compose } from '../core/korean';
export const syllable = (c: number, v: number) => compose(CONSONANTS[c].idx, VOWELS[v].idx);

/** 첫소리 찾기: 낱말, 그림, 첫 자음(CONSONANTS 인덱스) */
export interface FirstSound { word: string; pic: string; cons: number }
export const FIRST_SOUNDS: FirstSound[] = [
  ...CONSONANTS.map((c, i) => ({ word: c.word, pic: c.pic, cons: i })),
  { word: '고양이', pic: 'cat', cons: 0 },
  { word: '나무', pic: 'tree', cons: 1 },
  { word: '다람쥐', pic: 'chipmunk', cons: 2 },
  { word: '물고기', pic: 'fish', cons: 4 },
  { word: '버스', pic: 'bus', cons: 5 },
  { word: '수박', pic: 'watermelon', cons: 6 },
  { word: '우산', pic: 'umbrella', cons: 7 },
  { word: '토마토', pic: 'tomato', cons: 11 },
  { word: '피자', pic: 'pizza', cons: 12 },
  { word: '호랑이', pic: 'tiger', cons: 13 },
];

/** 그림 보고 말하기 낱말 */
export interface Word { word: string; pic: string }
export const KOREAN_WORDS: Word[] = [
  { word: '사과', pic: 'apple' }, { word: '바나나', pic: 'banana' }, { word: '포도', pic: 'grapes' },
  { word: '딸기', pic: 'strawberry' }, { word: '수박', pic: 'watermelon' }, { word: '토끼', pic: 'rabbit' },
  { word: '오리', pic: 'duck' }, { word: '나비', pic: 'butterfly' }, { word: '하마', pic: 'hippo' },
  { word: '사자', pic: 'lion' }, { word: '고양이', pic: 'cat' }, { word: '강아지', pic: 'dog' },
  { word: '물고기', pic: 'fish' }, { word: '기차', pic: 'train' }, { word: '우유', pic: 'milk' },
  { word: '치즈', pic: 'cheese' }, { word: '별', pic: 'star' }, { word: '꽃', pic: 'flower' },
  { word: '달', pic: 'moon' }, { word: '자동차', pic: 'car' },
];
