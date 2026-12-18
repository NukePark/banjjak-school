// 영어 나라 데이터
export interface Letter { L: string; word: string; pic: string; ko: string }

export const ALPHABET: Letter[] = [
  { L: 'A', word: 'apple', pic: 'apple', ko: '사과' },
  { L: 'B', word: 'bear', pic: 'bear', ko: '곰' },
  { L: 'C', word: 'cat', pic: 'cat', ko: '고양이' },
  { L: 'D', word: 'dog', pic: 'dog', ko: '강아지' },
  { L: 'E', word: 'egg', pic: 'egg', ko: '달걀' },
  { L: 'F', word: 'fish', pic: 'fish', ko: '물고기' },
  { L: 'G', word: 'grapes', pic: 'grapes', ko: '포도' },
  { L: 'H', word: 'horse', pic: 'horse', ko: '말' },
  { L: 'I', word: 'ice cream', pic: 'icecream', ko: '아이스크림' },
  { L: 'J', word: 'juice', pic: 'juice', ko: '주스' },
  { L: 'K', word: 'kiwi', pic: 'kiwi', ko: '키위' },
  { L: 'L', word: 'lion', pic: 'lion', ko: '사자' },
  { L: 'M', word: 'monkey', pic: 'monkey', ko: '원숭이' },
  { L: 'N', word: 'nut', pic: 'nut', ko: '땅콩' },
  { L: 'O', word: 'orange', pic: 'orange', ko: '오렌지' },
  { L: 'P', word: 'pig', pic: 'pig', ko: '돼지' },
  { L: 'Q', word: 'queen', pic: 'crown', ko: '여왕' },
  { L: 'R', word: 'rabbit', pic: 'rabbit', ko: '토끼' },
  { L: 'S', word: 'strawberry', pic: 'strawberry', ko: '딸기' },
  { L: 'T', word: 'tiger', pic: 'tiger', ko: '호랑이' },
  { L: 'U', word: 'umbrella', pic: 'umbrella', ko: '우산' },
  { L: 'V', word: 'violin', pic: 'violin', ko: '바이올린' },
  { L: 'W', word: 'watermelon', pic: 'watermelon', ko: '수박' },
  { L: 'X', word: 'fox', pic: 'fox', ko: '여우 (끝소리 x)' },
  { L: 'Y', word: 'yo-yo', pic: 'yoyo', ko: '요요' },
  { L: 'Z', word: 'zebra', pic: 'zebra', ko: '얼룩말' },
];

export interface EnWord { word: string; pic: string }
export const ENGLISH_WORDS: EnWord[] = [
  { word: 'apple', pic: 'apple' }, { word: 'banana', pic: 'banana' }, { word: 'grapes', pic: 'grapes' },
  { word: 'orange', pic: 'orange' }, { word: 'strawberry', pic: 'strawberry' }, { word: 'watermelon', pic: 'watermelon' },
  { word: 'cat', pic: 'cat' }, { word: 'dog', pic: 'dog' }, { word: 'fish', pic: 'fish' },
  { word: 'lion', pic: 'lion' }, { word: 'pig', pic: 'pig' }, { word: 'rabbit', pic: 'rabbit' },
  { word: 'bear', pic: 'bear' }, { word: 'duck', pic: 'duck' }, { word: 'elephant', pic: 'elephant' },
  { word: 'monkey', pic: 'monkey' }, { word: 'cow', pic: 'cow' }, { word: 'horse', pic: 'horse' },
];
