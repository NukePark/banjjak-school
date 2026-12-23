// 음악실 자료: 음(도레미…), 악기, 노래.
// 노래는 모두 저작권이 끝난 옛 가락(전래 동요·고전)만 골라 계이름을 직접 옮겨 적었다. 가사는 쓰지 않는다.
// 새 노래를 늘리려면 SONGS에 한 줄 (악보는 도=C … 높은 도=c, 흰 건반 여덟 개 안에서만).

/** 건반 하나: semi = 가운데 도에서 반음 수, c·d·l = 기본·진한·연한 색 */
export interface NoteDef { name: string; semi: number; c: string; d: string; l: string }
export const NOTES: NoteDef[] = [
  { name: '도', semi: 0, c: '#ff6b7d', d: '#df4560', l: '#ffd0d6' },
  { name: '레', semi: 2, c: '#ff9a47', d: '#e57a25', l: '#ffe0c4' },
  { name: '미', semi: 4, c: '#ffc62e', d: '#e0a000', l: '#fff1bf' },
  { name: '파', semi: 5, c: '#48cf8c', d: '#27ab6a', l: '#cdf5e0' },
  { name: '솔', semi: 7, c: '#33b7f0', d: '#1492cc', l: '#cfeeff' },
  { name: '라', semi: 9, c: '#5f86f7', d: '#3e63d6', l: '#d5e0ff' },
  { name: '시', semi: 11, c: '#a06ff5', d: '#7d4ad6', l: '#e6d8ff' },
  { name: '도', semi: 12, c: '#ff6fb5', d: '#de4a94', l: '#ffd6ea' },
];
/** 피아노의 검은 건반: after = 왼쪽 흰 건반 번호 */
export const SHARPS = [{ semi: 1, after: 0 }, { semi: 3, after: 1 }, { semi: 6, after: 3 }, { semi: 8, after: 4 }, { semi: 10, after: 5 }];
/** 반음 수 → 주파수 (가운데 도 = 261.63Hz) */
export const freqOf = (semi: number) => 261.6256 * 2 ** (semi / 12);

export type InstId = 'xylo' | 'piano' | 'bell' | 'drum' | 'cat';
export interface Instrument { id: InstId; name: string; cost: number }
export const INSTRUMENTS: Instrument[] = [
  { id: 'xylo', name: '실로폰', cost: 0 },
  { id: 'piano', name: '피아노', cost: 10 },
  { id: 'bell', name: '무지개 종', cost: 15 },
  { id: 'drum', name: '둥둥 북', cost: 15 },
  { id: 'cat', name: '고양이 건반', cost: 20 },
];
export const DRUM_PADS = [
  { id: 'kick', name: '큰북' }, { id: 'snare', name: '작은북' }, { id: 'tom', name: '탐탐' },
  { id: 'cymbal', name: '심벌즈' }, { id: 'triangle', name: '트라이앵글' }, { id: 'tamb', name: '탬버린' },
] as const;

/** 노래의 음 하나: n = NOTES 번호(0~7), d = 길이(박) */
export interface SongNote { n: number; d: number }
export interface Song { id: string; name: string; pic: string; cost: number; bpm: number; notes: SongNote[] }

const LETTERS = 'CDEFGABc';
/** 악보 읽기: 'C D E2 G. A/' — 글자 = 음, 숫자 = 박 수, '.' = 한 박 반, '/' = 반 박 */
export function parseSong(src: string): SongNote[] {
  return src.trim().split(/\s+/).map((tok) => {
    const m = /^([CDEFGABc])([2-4./])?$/.exec(tok);
    if (!m) throw new Error(`악보를 읽을 수 없음: ${tok}`);
    return { n: LETTERS.indexOf(m[1]), d: m[2] === '/' ? 0.5 : m[2] === '.' ? 1.5 : m[2] ? Number(m[2]) : 1 };
  });
}
const song = (id: string, name: string, pic: string, cost: number, bpm: number, src: string): Song => ({ id, name, pic, cost, bpm, notes: parseSong(src) });

export const SONGS: Song[] = [
  // 프랑스 옛 가락 "Ah! vous dirai-je, maman" (18세기)
  song('twinkle', '작은 별', 'star', 0, 104, 'C C G G A A G2 F F E E D D C2 G G F F E E D2 G G F F E E D2 C C G G A A G2 F F E E D D C2'),
  // 미국 옛 동요 "Mary Had a Little Lamb" (1830년대)
  song('plane', '비행기', 'airplane', 6, 112, 'E D C D E E E2 D D D2 E G G2 E D C D E E E E D D E D C4'),
  // 독일 전래 동요 "Hänschen klein" (19세기)
  song('butterfly', '나비야', 'butterfly', 6, 112, 'G E E2 F D D2 C D E F G G G2 G E E E F D D D C E G G E E E2 D D D D D E F2 E E E E E F G2 G E E E F D D D C E G G C C C2'),
  // 영국 전래 동요 "London Bridge"
  song('london', '런던 다리', 'castle', 7, 112, 'G. A/ G F E F G2 D E F2 E F G2 G. A/ G F E F G2 D2 G2 E C3'),
  // 프랑스 전래 동요 "Frère Jacques" (낮은 솔은 가운데 솔로 옮김)
  song('dingdong', '딩 댕 동', 'bell', 7, 112, 'C D E C C D E C E F G2 E F G2 G/ A/ G/ F/ E C G/ A/ G/ F/ E C C G C2 C G C2'),
  // 제임스 피어폰트 "Jingle Bells" (1857) 후렴
  song('jingle', '징글 벨', 'sled', 8, 126, 'E E E2 E E E2 E G C. D/ E4 F F F. F/ F E E E/ E/ E D D E D2 G2 E E E2 E E E2 E G C. D/ E4 F F F. F/ F E E E/ E/ G G F D C4'),
  // 베토벤 교향곡 9번 "환희의 송가" (1824)
  song('joy', '기쁨의 노래', 'sun', 8, 116, 'E E F G G F E D C C D E E. D/ D2 E E F G G F E D C C D E D. C/ C2'),
];

/** 가졌는가: 값이 0인 것은 처음부터 있다 */
export const hasInst = (m: { inst: string[] }, id: string) => INSTRUMENTS.some((i) => i.id === id && (i.cost === 0 || m.inst.includes(id)));
export const hasSong = (m: { songs: string[] }, id: string) => SONGS.some((s) => s.id === id && (s.cost === 0 || m.songs.includes(id)));
export const songCount = (m: { songs: string[] }) => SONGS.filter((s) => hasSong(m, s.id)).length;
