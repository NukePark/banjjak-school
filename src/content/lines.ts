// 앱이 읽어 주는 고정 문장. 여기 있는 문장은 모두 미리 음성 파일로 만들어진다(npm run assets:audio).
// 새 문장을 말하게 하려면 코드에 직접 쓰지 말고 여기에 넣는다. (없는 문장은 기기 목소리로 읽음)
import { native } from '../core/korean';

export const LINES = {
  hello: '안녕!',
  letsStudy: '오늘도 같이 공부하자!',
  starsForClothes: '별을 모으면 예쁜 옷을 살 수 있어!',
  welcomeNum: '숫자 나라에 온 걸 환영해!',
  welcomeKor: '한글 나라에 온 걸 환영해!',
  welcomeEng: '영어 나라에 온 걸 환영해!',
  welcomeCloset: '옷장에 왔어! 예쁘게 꾸며 볼까?',
  locked: '앞 단계를 조금 더 하면 열려!',

  tryAgain: '다시 해 볼까?',
  whereIs: '어디 있을까?',
  hereItIs: '여기 있어!',
  findIt: '찾아 봐!',
  answerIs: '정답은',
  countFish: '물고기가 몇 마리일까? 하나씩 세어 봐!',
  countBlocks: '모두 몇일까? 십 묶음부터 세어 봐!',
  whatsNext: '그 다음은?',
  nextIs: '다음은',
  readNumber: '이 수를 읽어 볼까?',
  traceIt: '따라 써 볼까?',
  writeIt: '잘 듣고 써 볼까?',
  writeShow: '이렇게 쓰는 거야. 따라 써 볼까?',
  traceToEnd: '끝까지 따라 써 볼까?',
  writeAgain: '다시 한 번 써 볼까?',
  triedHard: '열심히 썼어! 다음 거 해 보자.',
  writeFirst: '먼저 써 봐!',
  okNextTime: '괜찮아! 다음에 또 해 보자.',

  pressMic: '마이크를 누르고 말해 봐!',
  sayAndTap: '크게 말해 보고 동그라미를 눌러!',
  sayOnceMore: '한 번 더 말해 볼까?',
  louder: '잘 안 들렸어. 조금 더 크게!',
  listenTogether: '잘했어! 정답을 같이 들어 보자.',

  vowelFind: '소리 모음을 찾아 봐!',
  firstSoundQ: '무슨 자음으로 시작할까?',
  firstSoundIs: '첫소리는',
  traceName: '이름을 따라 써 볼까?',
  nameFading: '점선이 흐려졌어. 할 수 있어!',
  nameAlone: '거의 혼자 써 봐!',
  pickJamo: '자음 하나, 모음 하나를 골라 봐!',
  madeFive: '글자 다섯 개 만들었어!',

  whatPicture: '무슨 그림일까?',
  traceEn: '따라 써 봐!',

  wow: '우와!',
  allSeen: '다 봤어! 잘했어!',
  greatJob: '정말 잘했어!',
  needMoreStars: '별을 조금 더 모아 오자!',
  buyIt: '이거 살까?',
  meetFriend: '이 친구를 만날까?',
  letsPlay: '같이 놀자!',
  wearIt: '짠! 예쁘다!',
} as const;

/** 맞혔을 때 칭찬 (하나를 골라 말함) */
export const PRAISE = ['최고야!', '잘했어!', '우와, 멋져!', '딩동댕!', '반짝반짝!', '정답이야!'] as const;

/** "별을 일곱 개 모았어!" (1~30) */
export const starsCollected = (n: number) => `별을 ${native(n)} 개 모았어!`;
export const STARS_RANGE = 30;

/** 캐릭터 인사 */
export const greeting = (who: string) => `안녕! 나는 ${who}. 같이 놀자!`;
