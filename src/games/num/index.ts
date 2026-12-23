// 숫자 놀이 등록부: 새 놀이는 여기에 한 줄 추가하면 모험 지도·놀이 고르기에 함께 나온다
import type { NumGame } from './common';
import { Bubble, Count, Dict, Learn, Next, Speak, Stroke, Trace } from './classic';
import { Fishing } from './fishing';
import { Flash, Shells } from './shells';
import { CrocGame, Order, Train } from './sequence';
import { Basket } from './basket';
import { Lock, Memory } from './puzzles';
import { AddUp, TapCount } from './more';

export const NUM_GAMES: NumGame[] = [
  { id: 'learn', title: '배우기', desc: '수를 보고 들어요', pic: 'abacus', color: '#2fb3c6', kind: 'learn', Play: Learn },
  { id: 'fishing', title: '숫자 낚시', desc: '헤엄치는 물고기 낚기', pic: 'fishingpole', color: '#ff6fae', kind: 'listen', Play: Fishing },
  { id: 'bubble', title: '풍선 터뜨리기', desc: '듣고 맞는 수 찾기', pic: 'balloon', color: '#ff5c8a', kind: 'listen', Play: Bubble },
  { id: 'count', title: '세어 보기', desc: '몇 개인지 세기', pic: 'strawberry', color: '#f0a800', kind: 'count', Play: Count },
  { id: 'tap', title: '콕콕 세기', desc: '하나씩 누르며 세기', pic: 'ladybug', color: '#33c597', kind: 'count', ok: (lv) => lv.n <= 2, Play: TapCount },
  { id: 'add', title: '모으기', desc: '모으면 모두 몇 개?', pic: 'gift', color: '#2c9fe6', kind: 'build', ok: (lv) => lv.n <= 2, Play: AddUp },
  { id: 'shells', title: '조개 열기', desc: '진주가 몇 개일까?', pic: 'oyster', color: '#c27ef0', kind: 'count', ok: (lv) => lv.n <= 4, Play: Shells },
  { id: 'flash', title: '반짝 세기', desc: '잠깐 보고 맞히기', pic: 'sparkles', color: '#9b7ff0', kind: 'count', ok: (lv) => lv.n <= 2, Play: Flash },
  { id: 'basket', title: '과일 바구니', desc: '수만큼 담기 · 백 만들기', pic: 'basket', color: '#ff8f5c', kind: 'build', Play: Basket },
  { id: 'next', title: '다음 수는?', desc: '순서 맞히기', pic: 'footprints', color: '#8d6ff0', kind: 'order', Play: Next },
  { id: 'train', title: '숫자 기차', desc: '빈 칸에 끌어다 놓기', pic: 'train', color: '#b46cf0', kind: 'order', Play: Train },
  { id: 'order', title: '순서대로 콕콕', desc: '작은 수부터 누르기', pic: 'balloon', color: '#ff7aa2', kind: 'order', Play: Order },
  { id: 'croc', title: '악어 입', desc: '큰 수, 작은 수', pic: 'croc', color: '#7d5ce0', kind: 'order', Play: CrocGame },
  { id: 'memory', title: '기억 카드', desc: '숫자와 개수 짝 맞추기', pic: 'cards', color: '#e05a9a', kind: 'fun', Play: Memory },
  { id: 'lock', title: '자물쇠 열기', desc: '듣고 번호 맞추기', pic: 'lock', color: '#d49a00', kind: 'fun', Play: Lock },
  { id: 'speak', title: '보고 말하기', desc: '수를 소리 내 읽기', pic: 'mic', color: '#33c597', kind: 'produce', Play: Speak },
  { id: 'stroke', title: '순서대로 쓰기', desc: '획을 하나씩 따라 쓰기', pic: 'crayon', color: '#a66ef0', kind: 'produce', Play: Stroke },
  { id: 'trace', title: '따라 쓰기', desc: '점선 따라 쓰기', pic: 'pencil', color: '#ff6f9c', kind: 'produce', Play: Trace },
  { id: 'dict', title: '듣고 쓰기', desc: '불러 주는 수 쓰기', pic: 'ear', color: '#1d7a93', kind: 'produce', Play: Dict },
];

export const numGame = (id: string) => NUM_GAMES.find((g) => g.id === id) ?? NUM_GAMES[1];
