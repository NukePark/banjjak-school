// 색칠 공부 — 요정 도안 12장. 모두 이 앱을 위해 새로 그린 것(400×300).
// 그리는 법은 art-pages.ts와 같다: 칠하는 칸(regions) + 칠하지 않는 선(ink).
// 점검: npx tsx scripts/art-check.ts src/village/art-pages-fairy.ts

import { f, C, R, put, HEART, CLOUD, star, bloom, mir, BG, ground, reg, cir, ell, box, pair, eye, smile, line, dot, rays, type ArtPage, type ArtRegion } from './art-kit';

/* ----- 이 파일에서만 쓰는 도구 ----- */

/** 길의 점을 모두 옮긴다 (M·L·C·Q·A). flip: 좌우를 뒤집는 변환일 때 */
const mapPath = (d: string, fx: (x: number) => number, fy: (y: number) => number, flip = false, s = 1) =>
  d.replace(/([MLCQAZ])([^MLCQAZ]*)/g, (_, c: string, rest: string) => {
    const v = rest.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (c === 'Z') return 'Z';
    if (c === 'A') return `A${f(v[0] * s)} ${f(v[1] * s)} ${flip ? -v[2] : v[2]} ${v[3]} ${flip ? 1 - v[4] : v[4]} ${f(fx(v[5]))} ${f(fy(v[6]))}`;
    return c + v.map((x, i) => f(i % 2 ? fy(x) : fx(x))).join(' ');
  });
/** x = cx 기준으로 좌우 뒤집기 */
const flipAt = (d: string, cx: number) => mapPath(d, (x) => 2 * cx - x, (y) => y, true);
/** 좌우 짝 (x = cx 기준) */
const pairAt = (id: string, n: number, d: string, x: number, y: number, cx: number, n2 = n): ArtRegion[] =>
  [reg(id + 'L', n, d, x, y), reg(id + 'R', n2, flipAt(d, cx), 2 * cx - x, y)];

/** 앞머리 선이 있는 얼굴: 아래는 둥글고, 위는 앞머리 모양으로 파인다 (그 위로 머리카락 칸이 보인다) */
const face = (cx: number, cy: number, r: number) =>
  `M${f(cx - r)} ${cy}Q${f(cx - 0.55 * r)} ${f(cy - 0.95 * r)} ${f(cx + 0.15 * r)} ${f(cy - 0.55 * r)}Q${f(cx + 0.7 * r)} ${f(cy - 0.75 * r)} ${f(cx + r)} ${cy}A${r} ${r} 0 0 1 ${f(cx - r)} ${cy}Z`;
/** 어깨 아래까지 내려오는 긴 머리 (얼굴 뒤에 그린다) */
const hairLong = (cx: number, cy: number, r: number) =>
  `M${cx} ${f(cy - 1.68 * r)}C${f(cx - 1.23 * r)} ${f(cy - 1.68 * r)} ${f(cx - 1.59 * r)} ${f(cy - 0.64 * r)} ${f(cx - 1.5 * r)} ${f(cy + 0.36 * r)}`
  + `C${f(cx - 1.45 * r)} ${f(cy + 1.05 * r)} ${f(cx - 1.23 * r)} ${f(cy + 1.45 * r)} ${f(cx - 0.82 * r)} ${f(cy + 1.5 * r)}L${f(cx + 0.82 * r)} ${f(cy + 1.5 * r)}`
  + `C${f(cx + 1.23 * r)} ${f(cy + 1.45 * r)} ${f(cx + 1.45 * r)} ${f(cy + 1.05 * r)} ${f(cx + 1.5 * r)} ${f(cy + 0.36 * r)}C${f(cx + 1.59 * r)} ${f(cy - 0.64 * r)} ${f(cx + 1.23 * r)} ${f(cy - 1.68 * r)} ${cx} ${f(cy - 1.68 * r)}Z`;
/** 턱까지 오는 단발머리 */
const hairBob = (cx: number, cy: number, r: number) =>
  `M${cx} ${f(cy - 1.6 * r)}C${f(cx - 1.2 * r)} ${f(cy - 1.6 * r)} ${f(cx - 1.42 * r)} ${f(cy - 0.6 * r)} ${f(cx - 1.34 * r)} ${f(cy + 0.3 * r)}`
  + `C${f(cx - 1.3 * r)} ${f(cy + 0.8 * r)} ${f(cx - 1.1 * r)} ${f(cy + 1.08 * r)} ${f(cx - 0.8 * r)} ${f(cy + 1.05 * r)}L${f(cx + 0.8 * r)} ${f(cy + 1.05 * r)}`
  + `C${f(cx + 1.1 * r)} ${f(cy + 1.08 * r)} ${f(cx + 1.3 * r)} ${f(cy + 0.8 * r)} ${f(cx + 1.34 * r)} ${f(cy + 0.3 * r)}C${f(cx + 1.42 * r)} ${f(cy - 0.6 * r)} ${f(cx + 1.2 * r)} ${f(cy - 1.6 * r)} ${cx} ${f(cy - 1.6 * r)}Z`;

/** 반짝이 (십자 모양 선) */
const spark = (x: number, y: number, r = 6) => `<path d="M${x} ${y - r}L${x} ${y + r}M${x - r} ${y}L${x + r} ${y}"/>`;
/** 볼의 빗금 두 줄 */
const blush = (x: number, y: number) => `<path d="M${x - 5} ${y + 3}L${x - 2} ${y - 3}M${x + 2} ${y + 3}L${x + 5} ${y - 3}"/>`;
/** 눈 두 개 + 웃는 입 */
const faceInk = (cx: number, y: number, gap: number, r = 5, mouth = 11) =>
  eye(cx - gap, y, r) + eye(cx + gap, y, r) + smile(cx, y + mouth, r * 1.4, r * 1.3);
/** 눈송이 (선) */
const flake = (cx: number, cy: number, R0: number) =>
  line(Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const P = (d: number, off = 0, len = 0) => `${f(cx + Math.cos(a) * d + Math.cos(a + off) * len)} ${f(cy + Math.sin(a) * d + Math.sin(a + off) * len)}`;
    return `M${P(0)}L${P(R0)}M${P(R0 * 0.55)}L${P(R0 * 0.55, Math.PI / 3.4, R0 * 0.3)}M${P(R0 * 0.55)}L${P(R0 * 0.55, -Math.PI / 3.4, R0 * 0.3)}`;
  }).join(''));
/** 깃대와 세모 깃발 (선) */
const flag = (x: number, y: number, h = 20) => line(`M${x} ${y}L${x} ${y - h}L${x + 22} ${f(y - h + 7)}L${x} ${f(y - h + 14)}`);
/** 작은 하트 (선) */
const miniHeart = (x: number, y: number, s = 0.3) => line(put(HEART, x, y, s));

/* ----- 그림들 ----- */

// 1. 요술봉을 든 요정 (대표 도안): 보라색 긴 머리, 분홍 종 모양 원피스, 하늘색·보라색 날개
const fay1: ArtPage = {
  id: 'fay1', name: '요술봉 요정', en: 'fairy with a wand', cost: 0,
  key: ['pink', 'purple', 'sky', 'yellow', 'peach', 'lime'],
  regions: [
    reg('bg', 6, BG, 30, 150),
    reg('heart1', 1, put(HEART, 54, 46, 1.05), 54, 44),
    ...pair('wingU', 3, 'M194 160C170 84 84 44 62 92C46 134 116 172 194 168Z', 102, 108),
    ...pair('wingD', 2, 'M194 168C140 160 84 180 96 222C106 256 170 244 196 196Z', 122, 214),
    reg('hair', 2, hairLong(200, 96, 44), 200, 42),
    box('legL', 5, 163, 212, 30, 62, 13, [178, 250]),
    box('legR', 5, 207, 212, 30, 62, 13, [222, 250]),
    reg('dress', 1, 'M178 134L222 134C226 170 244 200 258 224Q200 246 142 224C156 200 174 170 178 134Z', 200, 190),
    ell('armL', 5, 160, 168, 15, 28, 30),
    ell('armR', 5, 244, 142, 26, 15, -31),
    reg('face', 5, face(200, 96, 44), 200, 126),
    reg('wand', 4, star(310, 56, 27), 310, 58),
    reg('star', 4, star(60, 240, 26), 60, 242),
    reg('heart2', 1, put(HEART, 344, 240, 1.1), 344, 238),
  ],
  ink: faceInk(200, 96, 17, 5.5, 10) + blush(170, 110) + blush(230, 110)
    + line('M257 138L301 70') + spark(350, 96, 6) + spark(274, 30, 5) + spark(352, 30, 4)
    + line('M150 215Q163 226 176 219Q188 230 200 223Q212 230 224 219Q237 226 250 215')
    + line('M163 262Q178 268 193 262M207 262Q222 268 237 262')
    + line('M130 138Q104 128 80 104') + line(mir('M130 138Q104 128 80 104')),
};

// 2. 날아가는 요정: 주황 머리, 보라 원피스, 분홍 날개, 별가루
const fay2: ArtPage = {
  id: 'fay2', name: '날아가는 요정', en: 'flying fairy', cost: 2,
  key: ['purple', 'pink', 'yellow', 'orange', 'peach', 'sky'],
  regions: [
    reg('bg', 6, BG, 252, 276),
    reg('star1', 3, star(58, 70, 27), 58, 72),
    reg('star2', 3, star(60, 242, 26), 60, 244),
    reg('star3', 3, star(346, 236, 28), 346, 238),
    reg('heart', 2, put(HEART, 104, 50, 1.0), 104, 48),
    reg('wingB', 2, 'M226 150C190 120 140 92 110 104C88 116 112 146 150 154C180 160 206 158 226 150Z', 140, 128),
    reg('wingA', 2, 'M240 148C236 100 216 40 176 34C146 32 150 80 172 110C190 132 216 146 240 148Z', 184, 74),
    ell('legA', 5, 126, 196, 30, 15, -10, [120, 196]),
    ell('legB', 5, 140, 226, 30, 15, -40, [132, 233]),
    reg('dress', 1, 'M263 134L277 163C252 192 216 222 182 234Q141 207 148 158C188 152 232 146 263 134Z', 204, 186),
    ell('arm', 5, 300, 172, 30, 15, 10),
    reg('lock', 4, 'M258 78C222 64 192 86 182 120C204 110 226 120 240 142C254 130 262 104 258 78Z', 220, 100),
    cir('hair', 4, 290, 104, 50, [288, 70]),
    reg('face', 5, face(294, 116, 40), 294, 143),
  ],
  ink: faceInk(296, 114, 14, 5, 10) + blush(270, 126) + blush(318, 126)
    + spark(84, 184, 7) + dot(60, 168, 3) + spark(40, 142, 5) + dot(96, 150, 3)
    + spark(112, 252, 6) + dot(88, 226, 3) + dot(150, 258, 3) + spark(196, 266, 5) + spark(290, 246, 6) + dot(310, 206, 3)
    + spark(356, 150, 6) + dot(370, 110, 3),
};

// 3. 버섯 위에 앉은 요정: 노란 단발에 동그란 머리 두 개, 보라 원피스, 분홍 날개
const fay3: ArtPage = {
  id: 'fay3', name: '버섯 위의 요정', en: 'fairy on a mushroom', cost: 2,
  key: ['pink', 'purple', 'yellow', 'peach', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 34, 40),
    reg('ground', 5, ground(264, 252), 48, 278),
    box('stem', 4, 156, 228, 88, 58, 22, [200, 264]),
    reg('cap', 1, 'M56 230C56 126 344 126 344 230Q200 254 56 230Z', 142, 204),
    cir('spot1', 3, 92, 210, 18), cir('spot2', 3, 308, 210, 18), cir('spot3', 3, 270, 190, 15),
    ...pair('wing', 1, 'M192 134C160 62 92 42 78 88C70 130 130 150 192 142Z', 116, 98),
    reg('hair', 3, hairBob(200, 80, 36), 200, 38),
    cir('bunL', 3, 158, 36, 17), cir('bunR', 3, 242, 36, 17),
    box('legL', 4, 164, 160, 30, 58, 13, [179, 196]),
    box('legR', 4, 206, 160, 30, 58, 13, [221, 196]),
    reg('dress', 2, 'M182 112L218 112C226 136 250 156 264 170Q200 188 136 170C150 156 174 136 182 112Z', 200, 152),
    ell('armL', 4, 158, 146, 15, 25, 30), ell('armR', 4, 242, 146, 15, 25, -30),
    reg('face', 4, face(200, 80, 36), 200, 104),
  ],
  ink: faceInk(200, 80, 14, 4.8, 9) + blush(176, 92) + blush(224, 92)
    + line('M164 209Q179 215 194 209M206 209Q221 215 236 209')
    + line('M28 268L34 256L40 268M352 270L358 258L364 270M100 272L106 262L112 272M290 274L296 264L302 274'),
};

// 4. 튤립 안의 꽃 요정
const fay4: ArtPage = {
  id: 'fay4', name: '튤립 속 꽃 요정', en: 'flower fairy in a tulip', cost: 3,
  key: ['pink', 'purple', 'yellow', 'green', 'peach', 'sky'],
  regions: [
    reg('bg', 6, BG, 34, 40),
    reg('heart', 1, put(HEART, 52, 200, 1.15), 52, 198),
    reg('ground', 4, ground(268, 256), 44, 280),
    box('stem', 4, 185, 224, 30, 62, 8, [200, 258]),
    ...pair('leaf', 4, 'M190 278C150 280 112 256 102 222C144 218 180 240 190 268Z', 144, 248),
    ...pair('wing', 1, 'M150 150C116 56 40 36 28 84C22 124 84 146 150 152Z', 70, 96),
    ...pair('side', 2, 'M200 238C136 238 92 200 98 146L104 92C134 102 160 124 172 150L200 238Z', 122, 160),
    reg('hair', 3, hairBob(200, 90, 38), 190, 46),
    reg('face', 5, face(200, 90, 38), 200, 111),
    reg('hat', 2, bloom(244, 46, 17), 244, 46),
    reg('front', 1, 'M200 240C156 240 136 200 144 156C160 136 182 124 200 124C218 124 240 136 256 156C264 200 244 240 200 240Z', 200, 198),
    cir('handL', 5, 162, 148, 15), cir('handR', 5, 238, 148, 15),
    reg('flower', 3, bloom(346, 210, 19), 346, 210),
  ],
  ink: faceInk(200, 86, 14, 4.8, 9)
    + line('M176 176Q170 204 184 230') + line(mir('M176 176Q170 204 184 230'))
    + line('M118 230Q150 242 182 266') + line(mir('M118 230Q150 242 182 266'))
    + line('M346 240L346 262') + spark(32, 150, 5) + spark(352, 150, 6) + spark(200, 20, 4),
};

// 5. 눈꽃 요정: 방울 달린 털모자, 보라 외투, 벙어리장갑, 장화
const fay5: ArtPage = {
  id: 'fay5', name: '눈꽃 요정', en: 'snowflake fairy', cost: 3,
  key: ['purple', 'pink', 'sky', 'blue', 'peach', 'yellow'],
  regions: [
    reg('bg', 4, BG, 30, 150),
    reg('ground', 3, ground(262, 250), 60, 278),
    ...pair('wing', 3, 'M186 190C160 110 86 96 72 136C64 176 120 196 186 196Z', 102, 148),
    box('bootL', 2, 164, 250, 32, 38, 12, [180, 273]),
    box('bootR', 2, 204, 250, 32, 38, 12, [220, 273]),
    reg('coat', 1, 'M176 158L224 158C240 168 262 190 272 206L252 226L232 206L244 244L156 244L168 206L148 226L128 206C138 190 160 168 176 158Z', 200, 212),
    box('hem', 3, 148, 230, 104, 28, 14, [200, 244]),
    cir('mittenL', 2, 138, 218, 16), cir('mittenR', 2, 262, 218, 16),
    cir('puffL', 6, 150, 162, 20, [146, 166]), cir('puffR', 6, 250, 162, 20, [254, 166]),
    cir('face', 5, 200, 124, 40, [200, 153]),
    reg('hat', 2, 'M154 92C154 34 246 34 246 92Z', 200, 68),
    box('brim', 3, 146, 82, 108, 28, 14, [200, 96]),
    cir('pompom', 6, 200, 36, 16),
  ],
  ink: faceInk(200, 126, 15, 5, 10) + blush(172, 140) + blush(228, 140)
    + dot(200, 176, 3.2) + dot(200, 192, 3.2)
    + flake(342, 62, 36) + flake(56, 58, 28) + flake(50, 196, 15) + flake(352, 176, 17)
    + dot(110, 44, 3) + dot(290, 30, 3) + dot(300, 96, 3) + dot(104, 92, 3) + dot(330, 226, 3) + dot(90, 230, 3),
};

// 6. 나뭇잎 위에서 자는 아기 요정
const fay6: ArtPage = {
  id: 'fay6', name: '잠자는 아기 요정', en: 'sleeping baby fairy', cost: 3,
  key: ['green', 'pink', 'yellow', 'peach', 'purple', 'blue'],
  regions: [
    reg('bg', 6, BG, 200, 280),
    cir('moon', 3, 334, 60, 30, [334, 76]),
    reg('star1', 3, star(58, 62, 27), 58, 64),
    reg('star2', 3, star(214, 46, 26), 214, 48),
    reg('star3', 3, star(352, 256, 26), 352, 258),
    reg('leaf', 1, 'M24 200C80 128 300 120 376 172C330 284 100 292 24 200Z', 344, 180),
    reg('wingA', 3, 'M232 148C222 96 262 70 288 92C306 112 282 138 250 148Z', 262, 112),
    reg('wingB', 3, 'M262 150C284 110 330 108 338 136C340 158 306 164 276 158Z', 308, 138),
    reg('blanket', 2, 'M150 156C196 130 292 138 320 176C324 206 290 222 240 222C196 222 164 208 150 194Z', 250, 184),
    cir('hair', 5, 126, 154, 50, [126, 120]),
    reg('face', 4, face(130, 164, 40), 130, 190),
    cir('hand', 4, 180, 184, 15),
  ],
  ink: smile(113, 164, 7, 7) + smile(147, 164, 7, 7) + smile(130, 175, 5, 4) + blush(104, 178) + blush(156, 178)
    + line('M126 104C120 92 132 84 138 94')
    + line('M150 96L164 96L150 112L164 112') + line('M174 66L192 66L174 86L192 86')
    + smile(324, 54, 4, 4) + smile(344, 54, 4, 4) + smile(334, 62, 5, 4)
    + line('M36 204Q70 230 112 240') + line('M374 172C386 164 384 150 372 148')
    + miniHeart(204, 164, 0.32) + miniHeart(216, 202, 0.32) + miniHeart(290, 172, 0.32) + miniHeart(284, 204, 0.32),
};

// 7. 별 요정 얼굴: 분홍 양갈래 머리, 별 머리핀
const fay7: ArtPage = {
  id: 'fay7', name: '별 요정 얼굴', en: 'star fairy face', cost: 3,
  key: ['pink', 'yellow', 'purple', 'peach', 'blue'],
  regions: [
    reg('bg', 5, BG, 200, 30),
    reg('star1', 2, star(52, 56, 27), 52, 58),
    reg('star2', 2, star(348, 56, 27), 348, 58),
    reg('dress', 3, 'M100 290C100 226 300 226 300 290Z', 150, 270),
    ...pair('tail', 1, 'M118 118C66 92 22 134 34 190C42 230 76 254 104 238C86 216 92 184 122 168Z', 72, 172),
    reg('hair', 1, 'M200 50C132 50 106 100 114 166L286 166C294 100 268 50 200 50Z', 190, 82),
    reg('face', 4, face(200, 166, 88), 200, 230),
    cir('bobL', 2, 112, 124, 16), cir('bobR', 2, 288, 124, 16),
    reg('pin', 2, star(252, 92, 27), 252, 94),
    cir('cheekL', 1, 144, 206, 16), cir('cheekR', 1, 256, 206, 16),
  ],
  ink: `<ellipse cx="166" cy="174" rx="10" ry="13" fill="currentColor" stroke="none"/><circle cx="162" cy="168" r="4" fill="#fff" stroke="none"/>`
    + `<ellipse cx="234" cy="174" rx="10" ry="13" fill="currentColor" stroke="none"/><circle cx="230" cy="168" r="4" fill="#fff" stroke="none"/>`
    + line('M152 164L144 158M156 158L150 150M248 164L256 158M244 158L250 150')
    + smile(200, 200, 12, 11)
    + line('M50 158Q46 194 66 222') + line(mir('M50 158Q46 194 66 222'))
    + line('M164 254L200 274L236 254')
    + spark(118, 34, 6) + spark(290, 30, 5) + spark(30, 110, 5) + spark(372, 120, 6),
};

// 8. 나비와 요정: 주황 곱슬머리 요정이 손을 뻗고, 큰 나비가 날아온다
const BF = 304;
const fay8: ArtPage = {
  id: 'fay8', name: '나비와 요정', en: 'fairy and butterfly', cost: 4,
  key: ['pink', 'purple', 'yellow', 'orange', 'peach', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 30),
    reg('heart', 1, put(HEART, 50, 52, 1.1), 50, 50),
    reg('wingL', 3, 'M96 244C60 196 14 206 18 242C22 272 62 282 100 266Z', 50, 242),
    reg('wingR', 3, 'M184 252C214 208 272 212 276 246C278 274 232 286 186 270Z', 248, 254),
    reg('dress', 2, 'M66 290C66 222 214 222 214 290Z', 140, 268),
    reg('hair', 4, bloom(140, 150, 50, 9), 140, 94),
    ell('arm', 5, 216, 224, 36, 16, 130),
    reg('face', 5, face(140, 150, 50), 140, 186),
    cir('cheekL', 1, 108, 170, 14), cir('cheekR', 1, 172, 170, 14),
    ...pairAt('bfU', 1, 'M301 112C288 56 228 40 220 78C216 108 262 122 301 118Z', 262, 88, BF),
    ...pairAt('bfD', 2, 'M301 120C262 118 234 138 242 164C250 186 292 172 302 132Z', 268, 146, BF),
    reg('flower', 3, bloom(344, 240, 19), 344, 240),
  ],
  ink: faceInk(140, 150, 18, 6, 12)
    + `<ellipse cx="${BF}" cy="122" rx="6.5" ry="26" fill="currentColor" stroke="none"/><circle cx="${BF}" cy="90" r="8" fill="currentColor" stroke="none"/>`
    + line('M300 84Q294 66 282 62M308 84Q314 66 326 62') + dot(282, 62, 3.6) + dot(326, 62, 3.6)
    + line('M112 244Q140 258 168 244')
    + spark(214, 56, 6) + spark(380, 196, 5) + spark(40, 130, 5) + spark(296, 216, 5),
};

// 9. 드레스 입은 공주: 갈색 머리, 왕관, 보라색 종 모양 치마
const fay9: ArtPage = {
  id: 'fay9', name: '드레스 입은 공주', en: 'princess in a dress', cost: 4,
  key: ['purple', 'pink', 'yellow', 'brown', 'peach', 'sky'],
  regions: [
    reg('bg', 6, BG, 30, 130),
    reg('heart1', 2, put(HEART, 60, 70, 1.15), 60, 68),
    reg('heart2', 2, put(HEART, 340, 70, 1.15), 340, 68),
    reg('star1', 3, star(48, 190, 26), 48, 192),
    reg('star2', 3, star(352, 190, 26), 352, 192),
    reg('hair', 4, 'M200 48C146 48 128 80 130 114C132 140 146 150 164 146L236 146C254 150 268 140 270 114C272 80 254 48 200 48Z', 147, 110),
    reg('skirt', 1, 'M178 168C124 178 96 226 88 268Q200 290 312 268C304 226 276 178 222 168Z', 114, 246),
    reg('panel', 2, 'M200 170C186 204 172 244 166 274Q200 282 234 274C228 244 214 204 200 170Z', 200, 250),
    reg('bodice', 2, 'M180 126L220 126L226 172L174 172Z', 200, 152),
    ell('armL', 5, 154, 172, 15, 28, 35, [150, 178]), ell('armR', 5, 246, 172, 15, 28, -35, [250, 178]),
    cir('sleeveL', 1, 170, 140, 16), cir('sleeveR', 1, 230, 140, 16),
    reg('face', 5, face(200, 96, 36), 200, 120),
    reg('crown', 3, 'M168 60L168 22L186 40L200 16L214 40L232 22L232 60Z', 200, 46),
  ],
  ink: faceInk(200, 94, 13, 4.6, 9)
    + dot(168, 20, 4) + dot(200, 14, 4) + dot(232, 20, 4)
    + line('M158 194Q142 230 140 270') + line(mir('M158 194Q142 230 140 270'))
    + miniHeart(200, 206, 0.3) + miniHeart(200, 226, 0.3),
};

// 10. 버섯 집
const fay10: ArtPage = {
  id: 'fay10', name: '버섯 집', en: 'mushroom house', cost: 4,
  key: ['red', 'yellow', 'peach', 'brown', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 30),
    cir('sun', 2, 58, 56, 26),
    reg('ground', 5, ground(254, 240), 80, 278),
    box('chimney', 4, 246, 44, 32, 56, 6, [262, 60]),
    reg('wall', 3, 'M128 176C122 220 118 250 124 272L276 272C282 250 278 220 272 176Z', 148, 232),
    reg('cap', 1, 'M52 170C52 40 348 40 348 170Q200 196 52 170Z', 160, 100),
    cir('spot1', 2, 118, 138, 19), cir('spot2', 2, 204, 116, 19), cir('spot3', 2, 286, 140, 19),
    reg('door', 4, 'M176 272L176 228Q176 202 200 202Q224 202 224 228L224 272Z', 200, 240),
    cir('window', 2, 252, 226, 17),
    reg('flower1', 1, bloom(44, 234, 17), 44, 234),
    reg('flower2', 1, bloom(356, 234, 17), 356, 234),
  ],
  ink: rays(58, 56, 33, 42, 8, Math.PI / 8) + dot(214, 244, 3.2)
    + line('M252 209L252 243M235 226L269 226')
    + line('M262 36C254 28 270 22 262 14')
    + line('M44 259L44 272M356 259L356 272')
    + line('M176 284L192 284M208 288L224 288M150 282L158 282') + line('M92 262L98 250L104 262M300 264L306 252L312 264'),
};

// 11. 왕관과 요술봉, 보석
const fay11: ArtPage = {
  id: 'fay11', name: '왕관과 요술봉', en: 'crown and magic wand', cost: 5,
  key: ['yellow', 'pink', 'purple', 'red', 'sky', 'blue'],
  regions: [
    reg('bg', 5, BG, 226, 44),
    box('pillow', 3, 36, 206, 232, 62, 28, [64, 246]),
    reg('crown', 1, 'M62 196L50 96L104 146L150 76L196 146L250 96L238 196Z', 150, 150),
    box('band', 2, 56, 188, 188, 36, 12, [96, 206]),
    cir('tipL', 3, 50, 92, 15), cir('tipR', 3, 250, 92, 15), cir('tipC', 4, 150, 70, 16),
    ell('gem', 6, 150, 206, 22, 15),
    box('handle', 2, 289, 100, 30, 170, 15, [304, 189]),
    reg('wand', 1, star(304, 70, 38), 304, 72),
    reg('diamond', 6, 'M322 232L336 212L372 212L386 232L354 272Z', 354, 236),
    reg('heart', 4, put(HEART, 356, 160, 1.15), 356, 158),
  ],
  ink: line('M289 150L319 138M289 180L319 168M289 216L319 204M289 246L319 234')
    + line('M322 232L386 232M336 212L346 232L354 272M372 212L362 232L354 272')
    + dot(74, 206, 3.2) + dot(118, 206, 3.2) + dot(182, 206, 3.2) + dot(204, 206, 3.2) + dot(226, 206, 3.2)
    + line('M100 246Q150 258 200 246')
    + spark(26, 150, 6) + spark(272, 168, 5) + spark(364, 40, 6) + spark(96, 44, 5) + spark(30, 40, 4) + spark(250, 284, 4),
};

// 12. 언덕 위의 성: 분홍 벽, 보라 지붕, 하트 창문, 깃발
const fay12: ArtPage = {
  id: 'fay12', name: '요정의 성', en: 'fairy castle', cost: 5,
  key: ['pink', 'purple', 'yellow', 'sky', 'green', 'brown'],
  regions: [
    reg('bg', 4, BG, 28, 120),
    cir('sun', 3, 42, 46, 20),
    reg('cloud', 1, put(CLOUD, 352, 44, 0.7), 352, 46),
    reg('hill', 5, ground(262, 160), 84, 268),
    reg('road', 3, 'M182 230C178 250 160 272 148 290L252 290C240 272 222 250 218 230Z', 200, 266),
    reg('wall', 1, 'M110 230L110 134L138 134L138 146L152 146L152 134L170 134L170 146L230 146L230 134L248 134L248 146L262 146L262 134L290 134L290 230Z', 150, 206),
    box('towerL', 1, 64, 106, 60, 124, 6, [94, 200]),
    box('towerR', 1, 276, 106, 60, 124, 6, [306, 200]),
    ...pair('roof', 2, 'M54 110L94 44L134 110Z', 94, 90),
    box('towerC', 1, 170, 92, 60, 60, 6, [200, 126]),
    reg('roofC', 2, 'M160 96L200 32L240 96Z', 200, 78),
    reg('door', 6, 'M176 230L176 196Q176 172 200 172Q224 172 224 196L224 230Z', 200, 206),
    reg('heartL', 3, put(HEART, 94, 152, 0.95), 94, 150),
    reg('heartR', 3, put(HEART, 306, 152, 0.95), 306, 150),
    cir('bushL', 5, 38, 240, 24), cir('bushR', 5, 362, 240, 24),
  ],
  ink: rays(42, 46, 25, 31, 8, Math.PI / 8) + flag(200, 32) + flag(94, 44) + flag(306, 44)
    + dot(214, 208, 3.2)
    + line('M142 186L142 174Q142 164 150 164Q158 164 158 174L158 186Z') + line(mir('M142 186L142 174Q142 164 150 164Q158 164 158 174L158 186Z')),
};

/** 요정 도안 (첫 장은 처음부터 있다) */
export const FAIRY_PAGES: ArtPage[] = [fay1, fay2, fay3, fay4, fay5, fay6, fay7, fay8, fay9, fay10, fay11, fay12];
