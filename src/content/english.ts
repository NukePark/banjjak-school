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

export type EnCategory = 'fruit' | 'animal' | 'sea' | 'food' | 'thing';
export interface EnWord { word: string; pic: string; ko: string; cat: EnCategory }

const W = (cat: EnCategory, list: [string, string, string][]): EnWord[] => list.map(([word, pic, ko]) => ({ word, pic, ko, cat }));

/** 영어 낱말 (그림 찾기·보고 말하기). 아이가 좋아하는 과일·동물 위주. 새 낱말은 여기 한 줄 + 그림 + npm run assets:audio */
export const ENGLISH_WORDS: EnWord[] = [
  ...W('fruit', [
    ['apple', 'apple', '사과'], ['banana', 'banana', '바나나'], ['grapes', 'grapes', '포도'], ['orange', 'orange', '오렌지'],
    ['strawberry', 'strawberry', '딸기'], ['watermelon', 'watermelon', '수박'], ['kiwi', 'kiwi', '키위'], ['peach', 'peach', '복숭아'],
    ['pear', 'pear', '배'], ['cherry', 'cherry', '체리'], ['lemon', 'lemon', '레몬'], ['pineapple', 'pineapple', '파인애플'],
    ['melon', 'melon', '멜론'], ['mango', 'mango', '망고'], ['blueberry', 'blueberry', '블루베리'], ['coconut', 'coconut', '코코넛'],
    ['tomato', 'tomato', '토마토'],
  ]),
  ...W('animal', [
    ['cat', 'cat', '고양이'], ['dog', 'dog', '강아지'], ['lion', 'lion', '사자'], ['pig', 'pig', '돼지'],
    ['rabbit', 'rabbit', '토끼'], ['bear', 'bear', '곰'], ['duck', 'duck', '오리'], ['elephant', 'elephant', '코끼리'],
    ['monkey', 'monkey', '원숭이'], ['cow', 'cow', '소'], ['horse', 'horse', '말'], ['tiger', 'tiger', '호랑이'],
    ['zebra', 'zebra', '얼룩말'], ['giraffe', 'giraffe', '기린'], ['panda', 'panda', '판다'], ['koala', 'koala', '코알라'],
    ['sheep', 'sheep', '양'], ['mouse', 'mouse', '쥐'], ['fox', 'fox', '여우'], ['frog', 'frog', '개구리'],
    ['owl', 'owl', '부엉이'], ['penguin', 'penguin', '펭귄'], ['chick', 'chick', '병아리'], ['snake', 'snake', '뱀'],
    ['kangaroo', 'kangaroo', '캥거루'], ['deer', 'deer', '사슴'], ['hedgehog', 'hedgehog', '고슴도치'], ['flamingo', 'flamingo', '홍학'],
    ['parrot', 'parrot', '앵무새'], ['snail', 'snail', '달팽이'], ['bee', 'bee', '벌'], ['ant', 'ant', '개미'],
    ['butterfly', 'butterfly', '나비'], ['ladybug', 'ladybug', '무당벌레'], ['hippo', 'hippo', '하마'],
  ]),
  ...W('sea', [
    ['fish', 'fish', '물고기'], ['whale', 'whale', '고래'], ['dolphin', 'dolphin', '돌고래'], ['octopus', 'octopus', '문어'],
    ['crab', 'crab', '게'], ['turtle', 'turtle', '거북'], ['shark', 'shark', '상어'], ['seal', 'seal', '물범'],
    ['jellyfish', 'jellyfish', '해파리'],
  ]),
  ...W('food', [
    ['cake', 'cake', '케이크'], ['cookie', 'cookie', '쿠키'], ['milk', 'milk', '우유'], ['egg', 'egg', '달걀'],
    ['bread', 'bread', '빵'], ['pizza', 'pizza', '피자'], ['ice cream', 'icecream', '아이스크림'], ['candy', 'candy', '사탕'],
    ['juice', 'juice', '주스'], ['cupcake', 'cupcake', '컵케이크'], ['doughnut', 'doughnut', '도넛'], ['cheese', 'cheese', '치즈'],
  ]),
  ...W('thing', [
    ['car', 'car', '자동차'], ['bus', 'bus', '버스'], ['train', 'train', '기차'], ['ball', 'ball', '공'],
    ['moon', 'moon', '달'], ['sun', 'sun', '해'], ['star', 'star', '별'], ['flower', 'flower', '꽃'],
    ['tree', 'tree', '나무'], ['house', 'house', '집'], ['umbrella', 'umbrella', '우산'], ['balloon', 'balloon', '풍선'],
    ['rainbow', 'rainbow', '무지개'], ['kite', 'kite', '연'],
  ]),
];
