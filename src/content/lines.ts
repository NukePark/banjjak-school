// 앱이 읽어 주는 고정 문장. 여기 있는 문장은 모두 미리 음성 파일로 만들어진다(npm run assets:audio).
// 새 문장을 말하게 하려면 코드에 직접 쓰지 말고 여기에 넣는다. (없는 문장은 기기 목소리로 읽음)
import { callName, counter } from '../core/korean';

export const LINES = {
  hello: '안녕!',
  whoPlays: '누가 놀까?',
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
  giveFood: '이거 줄까?',
  yummy: '냠냠, 맛있다! 고마워!',
  favorite: '우와, 내가 제일 좋아하는 거야!',
  onlyOne: '이건 하나만 고를 수 있어!',

  // 모험 지도
  letsAdventure: '모험을 떠나 볼까?',
  nextStop: '다음 칸으로 가 보자!',
  treasureFound: '보물 상자를 찾았어! 자물쇠를 열어 볼까?',
  treasureOpen: '우와! 보물을 찾았어!',
  newMap: '새 지도가 생겼어!',
  toMap: '지도로 돌아가자!',

  // 숫자 놀이
  catchFish: '물고기를 낚아 봐!',
  openShell: '조개를 열어 봐!',
  howManyPearls: '진주가 몇 개일까?',
  lookClosely: '잘 봐! 몇 개일까?',
  howMany: '몇 개일까? 하나씩 세어 봐!',
  missingNumber: '빈 칸에 들어갈 수를 찾아 봐!',
  orderSmallFirst: '작은 수부터 차례로 눌러 봐!',
  crocBig: '악어는 큰 수를 먹고 싶어! 더 큰 수는 어디 있을까?',
  crocSmall: '이번엔 작은 수를 먹고 싶대! 더 작은 수는 어디 있을까?',
  yum: '냠냠!',
  makeIt: '만들어 봐!',
  moreNeeded: '조금 더 담아 볼까?',
  tooMany: '너무 많아! 몇 개 꺼내 볼까?',
  tenMade: '짠! 하나가 열 개 모여서 십이 됐어!',
  hundredMade: '짠! 십이 열 개 모여서 백이 됐어!',
  memoryStart: '같은 수끼리 짝을 맞춰 봐!',
  lockQ: '자물쇠 번호를 맞춰 볼까?',
  lockOpen: '찰칵! 열렸다!',
  lockAgain: '번호를 다시 맞춰 볼까?',

  // 친구 마을
  welcomeVillage: '친구 마을에 온 걸 환영해! 어디로 갈까?',
  villageRoom: '친구 방이야! 예쁘게 꾸며 보자!',
  villageYard: '마당이야! 여기도 꾸며 보자!',
  villageGarden: '정원이야! 씨앗을 심어 볼까?',
  villageKitchen: '부엌이야! 무슨 요리를 만들까?',
  villageStickers: '스티커북이야! 스티커를 모아 보자!',
  villagePark: '놀이공원이야! 무엇을 만들까?',
  // 방 꾸미기
  putIt: '여기에 놓았어! 손가락으로 옮겨 봐!',
  wallDone: '우와, 벽이 바뀌었어!',
  floorDone: '우와, 바닥이 바뀌었어!',
  roomFull: '방이 꽉 찼어! 하나를 가방에 넣어 볼까?',
  backToBag: '가방에 쏙 넣었어!',
  // 정원
  pickSeed: '무슨 씨앗을 심을까?',
  planted: '씨앗을 심었어! 놀이를 하면 쑥쑥 자라!',
  harvest: '다 자랐어! 똑, 땄다!',
  ripeNow: '우와, 정원에 다 자란 게 있어!',
  morePlots: '밭을 더 만들까?',
  plotsAdded: '우와, 밭이 넓어졌어!',
  // 부엌
  missingIngredients: '모자란 재료를 사서 만들까?',
  letsCook: '맛있게 만들어 보자!',
  recipeLocked: '다른 요리를 먼저 만들면 열려!',
  enough: '딱 맞게 넣었어!',
  stirIt: '이제 냄비를 콕콕 눌러서 저어 보자!',
  cookDone: '짠! 완성!',
  whoEats: '누구한테 줄까?',
  newRecipe: '새 요리가 열렸어!',
  // 스티커
  openSticker: '봉투를 눌러서 열어 봐!',
  buySticker: '스티커 봉투를 살까?',
  gotSticker: '새 스티커야!',
  pageDone: '우와, 한 쪽을 다 모았어! 황금 동상을 받았어!',
  freeSticker: '오늘의 선물이야! 공짜 봉투를 열어 봐!',
  playFirst: '놀이를 한 판 하면 오늘의 선물을 줄게!',
  notYet: '아직 없는 스티커야!',
  // 놀이공원
  buildIt: '별을 넣어서 만들어 보자!',
  building: '뚝딱뚝딱!',
  rideDone: '우와, 완성! 이제 탈 수 있어!',
  rideGo: '출발! 신난다!',
  whee: '야호! 재미있다!',
  whee2: '우와! 신난다!',
  whee3: '꺄아! 재미있어!',
  liftoff: '발사!',
  tapSky: '하늘을 콕콕 눌러 봐!',
  // 마음 단계
  heartUp: '마음이 자랐어! 선물을 받아!',
  newDance: '새 춤을 배웠어!',
  talk1: '너랑 노는 게 정말 좋아!',
  talk2: '오늘도 와 줘서 고마워!',
  talk3: '우리 같이 춤출까?',
  talk4: '너는 내 소중한 친구야!',
  talk5: '내 방에 놀러 올래?',
  talk6: '정원에 꽃이 피었을까?',
  talk7: '맛있는 거 같이 먹자!',
  talk8: '너는 정말 멋져!',
  talk9: '우리는 단짝 친구야!',
  talk10: '세상에서 네가 제일 좋아!',

  // 한글·영어 나라 놀이
  findAll: '모두 찾아 봐!',
  firstVowelQ: '무슨 모음으로 시작할까?',
  firstLetterQ: '무슨 글자로 시작할까?',
  picStarts: '이 글자로 시작하는 그림을 찾아 봐!',
  findWord: '낱말을 찾아 봐!',
  findPicture: '그림을 찾아 봐!',
  missingLetter: '빈 칸에 들어갈 글자를 찾아 봐!',
  pairFind: '짝꿍 작은 글자를 찾아 봐!',
  pairFindBig: '짝꿍 큰 글자를 찾아 봐!',
  sameFind: '똑같은 글자를 찾아 봐!',
  abcIntro: '에이 비 씨 노래를 들어 보자!',
  abcDone: '잘 들었어! 글자를 콕 눌러 봐도 돼.',
  cookTarget: '이 글자를 만들어 보자!',
  cookPick: '자음 하나, 모음 하나를 냄비에 넣어 봐!',
  cookOther: '어, 다른 글자가 됐네! 다시 해 볼까?',
  buildWord: '글자를 차례로 놓아서 낱말을 만들어 봐!',
  whoseShadow: '누구의 그림자일까?',
  findKey: '열쇠를 찾아 봐!',
  memoryPairs: '짝꿍 카드를 찾아 봐!',
  nextLevel: '다음 단계로 가 볼까?',
  itIs: '이건',

  // 글자 외우기: 새 글자 만나기, 틀렸을 때 알려 주기, 글자 도감
  newLetter: '새 글자 친구를 만나 볼까?',
  tapLetter: '글자를 콕콕 누르면서 따라 말해 봐!',
  tapIt: '콕 눌러 봐!',
  thatsIt: '맞아!',
  whoRight: '이 글자의 이름은 뭘까? 누가 맞게 말하는지 잘 들어 봐!',
  whatLetter: '이 글자 이름이 뭘까? 크게 말해 보고 동그라미를 눌러!',
  newCard: '새 글자 카드를 받았어!',
  letterBook: '글자 도감이야! 글자를 모두 모아 보자!',
  letterNow: '지금 배우는 글자야!',
  letterNear: '거의 다 외웠어! 다른 날 또 맞히면 카드가 돼!',
  letterLater: '아직 못 만난 글자야!',

  // 첫 화면: 오늘의 모험, 도장, 다음 목표, 시간 약속
  todayAdventure: '오늘의 모험을 떠나자!',
  stampInfo: '놀이를 하면 날마다 도장을 하나씩 받아!',
  stampGot: '오늘의 도장을 받았어!',
  goalSave: '별을 모아서 만나러 가자!',
  goalReady: '우와, 별을 다 모았어! 만나러 가자!',
  restNow: '오늘은 여기까지! 내일 또 놀자.',
  restVillage: '친구 마을에서 조금만 놀다가 쉬자!',

  // 숫자 놀이 (세기·모으기)
  tapEach: '하나씩 콕콕 누르면서 세어 봐!',
  howManyAll: '모두 몇 개일까?',
  addQ: '모으면 모두 몇 개일까?',

  // 순서대로 쓰기
  watchFirst: '잘 봐! 이렇게 쓰는 거야.',
  strokeIt: '반짝이는 점에서 시작해서 따라 그려 봐!',

  // 동물 농장
  villageFarm: '동물 농장이야! 동물 친구들을 만나 보자!',
  farmStart: '둥지를 눌러서 알을 데려와 봐!',
  farmPickEgg: '무슨 알을 데려올까?',
  farmBuyEgg: '이 알을 데려올까?',
  farmEggIn: '알을 둥지에 놓았어! 놀이를 하면 알이 깨어나!',
  farmWait1: '놀이를 한 번 더 하면 알이 깨어나!',
  farmWait2: '놀이를 두 번 더 하면 알이 깨어나!',
  farmWait3: '놀이를 세 번 더 하면 알이 깨어나!',
  farmReady: '우와, 알이 흔들흔들해! 콕 눌러 봐!',
  farmHatched: '짠! 알에서 나왔어!',
  farmInNest: '둥지에서 기다리고 있어!',
  farmNestsFull: '둥지가 꽉 찼어! 알이 깨어나면 또 데려오자!',
  farmMore: '농장을 더 넓힐까?',
  farmWider: '우와, 농장이 넓어졌어!',
  farmFeedShop: '무슨 먹이를 살까?',
  farmBuyFeed: '이 먹이를 살까?',
  farmTummy: '배불러! 놀이하고 오면 또 먹을게!',
  farmGrew: '쑥쑥! 많이 컸어!',
  farmAdult: '우와, 다 자랐어!',
  farmProduct: '동물 친구가 선물을 준대! 콕 눌러 봐!',
  farmAllMet: '우와! 동물 친구를 모두 만났어!',

  // 음악실
  musicWelcome: '음악실이야! 신나게 연주해 보자!',
  musicBuyInst: '이 악기를 살까?',
  musicGotInst: '우와, 새 악기야! 콕콕 눌러 봐!',
  musicBuySong: '이 노래를 살까?',
  musicGotSong: '새 노래가 생겼어! 반짝이는 곳을 눌러 봐!',
  musicFollow: '반짝이는 곳을 따라 눌러 봐!',
  musicListen: '잘 들어 봐!',
  musicDrumAlong: '노래에 맞춰 북을 쳐 봐!',
  musicDone: '짝짝짝! 정말 멋진 연주였어!',

  // 색칠 공부
  villageArt: '색칠 공부야! 무슨 그림을 칠할까?',
  artPick: '색깔을 고르고 그림을 콕 눌러 봐!',
  artNumbers: '숫자와 같은 색으로 칠해 봐!',
  artHere: '여기는',
  artThisNum: '번 색으로 칠해 봐!',
  artBuyPage: '이 그림을 살까?',
  artNewPage: '새 그림이 생겼어! 예쁘게 칠해 보자!',
  artBuyPaint: '이 물감을 살까?',
  artNewPaint: '새 물감이 생겼어!',
  artEraser: '지우개야! 지울 곳을 눌러 봐!',
  artReset: '처음부터 다시 칠할까?',
  artAllDone: '우와, 다 칠했어! 정말 멋지다!',
  artNumberDone: '숫자대로 다 칠했어! 별 세 개를 받아!',
  artHang: '액자에 넣었어! 친구 방 가방에서 꺼내 걸어 봐!',
  artHangFirst: '빈칸 없이 다 칠하면 방에 걸 수 있어!',
  artHung: '벌써 액자에 넣었어! 친구 방에서 찾아 봐!',
} as const;

/** 맞혔을 때 칭찬 (하나를 골라 말함) */
export const PRAISE = ['최고야!', '잘했어!', '우와, 멋져!', '딩동댕!', '반짝반짝!', '정답이야!'] as const;

/** "별을 일곱 개 모았어!" (1~30) */
export const starsCollected = (n: number) => `별을 ${counter(n)} 개 모았어!`;
export const STARS_RANGE = 30;

/** 과일 바구니: "과일 일곱 개 담아 봐!" (1~20) */
export const fruitPrompt = (n: number) => `과일 ${counter(n)} 개 담아 봐!`;
export const FRUIT_RANGE = 20;

/** 아이 부르기: "하늘아," */
export const nameCallText = (name: string) => `${callName(name)},`;
/** 영어 이름 부르기: "Emma," */
export const nameCallTextEn = (name: string) => `${name},`;

/** 글자와 기억 그림 잇기: "기린 할 때 기역!" */
export const hookLine = (word: string, name: string) => `${word} 할 때 ${name}!`;

/** 정원: "놀이를 두 번 더 하면 다 자라!" (1~5) */
export const growMore = (n: number) => `놀이를 ${counter(n)} 번 더 하면 다 자라!`;
export const GROW_RANGE = 5;

/** 부엌: "딸기 세 개 넣어 봐!", "우유 두 컵 넣어 봐!" */
export const ingredientPrompt = (name: string, unit: string, n: number) => `${name} ${counter(n)} ${unit} 넣어 봐!`;

/** 캐릭터 인사 */
export const greeting = (who: string) => `안녕! 나는 ${who}. 같이 놀자!`;
