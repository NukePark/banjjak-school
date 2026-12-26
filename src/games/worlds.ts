// 세 나라(숫자·한글·영어)의 정의: 단계, 놀이, 지도 한 장의 구성
import { isLetterLevel, levelLearned } from '../core/letters';
import { mutate, state } from '../core/store';
import { LINES } from '../content/lines';
import { NUM_LEVELS, UNLOCK_PLAYS, type NumLevel } from '../content/numbers';
import { ENG_LEVELS, KOR_LEVELS, type SymLevel } from '../content/sym';
import type { World } from '../ui/router';
import { NUM_GAMES } from './num';
import { ENG_GAMES, KOR_GAMES } from './sym';
import type { GameDef, GameKind, LevelBase, WorldDef } from './types';

const NUM_BADGE: Record<number, string> = { 1: '10', 2: '20', 3: '50', 4: '99', 5: '100', 6: '199', 7: '999' };
/** 한글·영어 지도 한 장: 듣기 → 그림·글자 잇기 → 찾기·순서·만들기 → 기억·그림자 → 말하기·쓰기 */
const SYM_RECIPE: GameKind[][] = [['listen'], ['match'], ['find', 'order', 'build'], ['fun', 'match', 'build', 'order'], ['produce']];
/** 자모·알파벳 단계: 찍어서는 풀 수 없는 놀이(말하기·쓰기)를 두 칸 넣는다 */
const LETTER_RECIPE: GameKind[][] = [['listen'], ['match', 'find', 'order'], ['produce'], ['listen', 'fun', 'build', 'match'], ['produce']];
const symRecipe = (lv: SymLevel) => (isLetterLevel(lv) ? LETTER_RECIPE : SYM_RECIPE);
/** 자모·알파벳 단계는 글자를 외웠을 때만 다음 단계를 권한다 */
const symReady = (lv: SymLevel) => (isLetterLevel(lv) ? levelLearned(lv) : undefined);

export const NUM_WORLD: WorldDef<NumLevel> = {
  id: 'num', title: '숫자 나라', badge: (lv) => NUM_BADGE[lv.n] ?? String(lv.hi),
  levels: NUM_LEVELS, games: NUM_GAMES, learn: 'learn', treasure: 'lock',
  recipe: [['listen'], ['count', 'build'], ['order'], ['fun', 'build', 'order', 'listen'], ['produce']],
  level: () => state.value.numLv, setLevel: (n) => mutate((s) => { s.numLv = n; }),
  // 6·7단계(세 자리 수)는 앞 단계를 두 번 끝내야 열린다
  locked: (n) => (state.value.settings.unlockAll || n <= 5 || (state.value.done['numL' + (n - 1)] || 0) >= UNLOCK_PLAYS ? null : `${n - 1}단계 놀이를 ${UNLOCK_PLAYS}번 하면 열려요`),
  welcome: LINES.welcomeNum,
};
export const KOR_WORLD: WorldDef<SymLevel> = {
  id: 'kor', title: '한글 나라', badge: (lv) => lv.badge,
  levels: KOR_LEVELS, games: KOR_GAMES, learn: 'learn', treasure: 'keys', recipe: symRecipe, ready: symReady,
  level: () => state.value.korLv, setLevel: (n) => mutate((s) => { s.korLv = n; }),
  welcome: LINES.welcomeKor,
};
export const ENG_WORLD: WorldDef<SymLevel> = {
  id: 'eng', title: '영어 나라', badge: (lv) => lv.badge,
  levels: ENG_LEVELS, games: ENG_GAMES, learn: 'learn', treasure: 'keys', recipe: symRecipe, ready: symReady,
  level: () => state.value.engLv, setLevel: (n) => mutate((s) => { s.engLv = n; }),
  welcome: LINES.welcomeEng,
};

/** 화면 쪽에서는 단계의 속 내용을 몰라도 되게 넓은 형식으로 돌려준다 */
export type AnyWorld = WorldDef<LevelBase>;
const WORLDS = { num: NUM_WORLD, kor: KOR_WORLD, eng: ENG_WORLD } as unknown as Record<World, AnyWorld>;
export const worldDef = (w: World): AnyWorld => WORLDS[w];
export const WORLD_IDS: World[] = ['num', 'kor', 'eng'];
export const curLevel = (def: AnyWorld) => def.levels.find((l) => l.n === def.level()) ?? def.levels[0];
/** 지도·기록에 남아 있는 놀이 id가 없어졌으면 다른 놀이로 */
export const gameOf = (def: AnyWorld, id: string): GameDef<LevelBase> =>
  def.games.find((g) => g.id === id) ?? def.games.find((g) => g.id !== def.learn && !g.freeOnly) ?? def.games[0];
