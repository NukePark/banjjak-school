// 한글·영어 놀이 등록부: 새 놀이는 여기에 한 줄 추가하면 모험 지도·놀이 고르기에 함께 나온다.
// 놀이는 단계 종류(모음·자음·글자·낱말·알파벳)를 보고 스스로 모습을 바꾼다. ok가 있으면 그 단계에서만 나온다.
import { Builder, NameWrite } from '../../play/hangul';
import { isLetterLevel } from '../../core/letters';
import { hasPics, picFaces, type SymGame } from './common';
import { buildable, SymCook, SymWordBuild } from './build';
import { SymHunt, SymOrder } from './find';
import { SymFishing, SymKeys, SymLearn, SymListen, SymWho } from './listen';
import { SymFirst, SymPairs, SymPic, SymSame, SymShadow } from './match';
import { SymAbc } from './abc';
import { SymMemory } from './memory';
import { strokeable, SymSpeak, SymStroke, SymTrace, traceable } from './produce';

export const SYM_GAMES: SymGame[] = [
  { id: 'learn', title: '배우기', desc: '보고 들어요', pic: 'books', color: '#2fb3c6', kind: 'learn', Play: SymLearn },
  { id: 'listen', title: '듣고 찾기', desc: '잘 듣고 고르기', pic: 'balloon', color: '#ff5c8a', kind: 'listen', Play: SymListen },
  { id: 'fishing', title: '낚시 놀이', desc: '헤엄치는 물고기 낚기', pic: 'fishingpole', color: '#ff6fae', kind: 'listen', Play: SymFishing },
  { id: 'who', title: '누가 맞을까?', desc: '글자 이름 맞히기', pic: 'rabbit', color: '#f0a800', kind: 'listen', ok: isLetterLevel, Play: SymWho },
  { id: 'first', title: '첫소리 찾기', desc: '그림의 첫 글자', pic: 'ear', color: '#33c597', kind: 'match', ok: (lv) => hasPics(lv, 3), Play: SymFirst },
  { id: 'pic', title: '그림 찾기', desc: '글자에 맞는 그림', pic: 'picture', color: '#f0a800', kind: 'match', ok: (lv) => hasPics(lv) && !picFaces(lv), Play: SymPic },
  { id: 'same', title: '똑같은 글자', desc: '같은 모양 찾기', pic: 'twohearts', color: '#e05a9a', kind: 'match', ok: (lv) => lv.kind === 'letter' && !lv.lower, Play: SymSame },
  { id: 'pairs', title: '큰 글자 작은 글자', desc: '짝꿍 글자 찾기', pic: 'twohearts', color: '#e05a9a', kind: 'match', ok: (lv) => lv.kind === 'letter' && !!lv.lower, Play: SymPairs },
  { id: 'hunt', title: '모두 찾기', desc: '같은 글자 다 찾기', pic: 'sparkles', color: '#9b7ff0', kind: 'find', ok: (lv) => !picFaces(lv), Play: SymHunt },
  { id: 'order', title: '순서 기차', desc: '빈 칸에 맞는 글자', pic: 'train', color: '#b46cf0', kind: 'order', ok: (lv) => (lv.order?.length ?? 0) >= 4, Play: SymOrder },
  { id: 'cook', title: '글자 요리', desc: '자음 + 모음 = 글자', pic: 'potoffood', color: '#ff8f5c', kind: 'build', ok: (lv) => !!lv.cook, Play: SymCook },
  { id: 'build', title: '낱말 만들기', desc: '글자 블록 놓기', pic: 'puzzle', color: '#ff8f5c', kind: 'build', ok: (lv) => lv.lang === 'ko' && lv.kind === 'word' && lv.syms.filter(buildable).length >= 4, Play: SymWordBuild },
  { id: 'abc', title: 'ABC 노래', desc: '듣고 눌러 보기', pic: 'notes', color: '#5b8def', kind: 'fun', ok: (lv) => lv.kind === 'letter', Play: SymAbc },
  { id: 'memory', title: '기억 카드', desc: '짝꿍 카드 찾기', pic: 'cards', color: '#e05a9a', kind: 'fun', Play: SymMemory },
  { id: 'shadow', title: '그림자 맞히기', desc: '누구의 그림자일까?', pic: 'crystalball', color: '#7d5ce0', kind: 'fun', ok: (lv) => hasPics(lv), Play: SymShadow },
  { id: 'speak', title: '말하기', desc: '그림 보고 말하기', pic: 'mic', color: '#33c597', kind: 'produce', ok: (lv) => hasPics(lv, 3), Play: SymSpeak },
  { id: 'stroke', title: '순서대로 쓰기', desc: '획을 하나씩 따라 쓰기', pic: 'crayon', color: '#ff6f9c', kind: 'produce', ok: strokeable, Play: SymStroke },
  { id: 'trace', title: '따라 쓰기', desc: '점선 따라 쓰기', pic: 'pencil', color: '#1d7a93', kind: 'produce', ok: traceable, Play: SymTrace },
  { id: 'keys', title: '열쇠 찾기', desc: '보물 상자 열기', pic: 'key', color: '#d49a00', kind: 'treasure', Play: SymKeys },
];

export const KOR_GAMES: SymGame[] = [
  ...SYM_GAMES,
  { id: 'make', title: '글자 만들기', desc: '자음 + 모음 눌러 보기', pic: 'abacus', color: '#f0a800', kind: 'build', freeOnly: true, Play: Builder },
  { id: 'name', title: '내 이름 쓰기', desc: '이름 연습', pic: 'loveletter', color: '#e0457a', kind: 'produce', freeOnly: true, Play: NameWrite },
];
export const ENG_GAMES: SymGame[] = SYM_GAMES;
