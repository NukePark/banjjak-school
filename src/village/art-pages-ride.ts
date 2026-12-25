// 색칠 그림 — 탈것 6장(자동차·버스·비행기·소방차·헬리콥터·잠수함). 모두 이 앱을 위해 새로 그린 것(400×300).
// 칸은 큼직하게(좁은 쪽이 30쯤), 손잡이·바퀴 가운데·무늬 같은 작은 것은 칠하지 않는 선(ink)으로 그린다.
// 점검: npx tsx scripts/art-check.ts src/village/art-pages-ride.ts

import { put, HEART, CLOUD, star, BG, ground, reg, cir, ell, box, eye, smile, line, dot, rays, type ArtPage } from './art-kit';

/* ----- 이 파일에서만 쓰는 도구 ----- */

/** 바퀴 가운데 (선) */
const hub = (x: number, y: number, r = 12) => `<circle cx="${x}" cy="${y}" r="${r}"/>` + dot(x, y, 3.4);
/** 동그라미 (선) */
const ring = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
/** 날아가는 새 (선) */
const bird = (x: number, y: number, w = 9) => line(`M${x - w * 2} ${y}Q${x - w} ${y - w} ${x} ${y}Q${x + w} ${y - w} ${x + w * 2} ${y}`);

/* ----- 1. 자동차 ----- */

const car: ArtPage = {
  id: 'ride1', name: '자동차', en: 'car', cost: 0,
  key: ['pink', 'purple', 'sky', 'gray', 'yellow', 'green'],
  regions: [
    reg('bg', 3, BG, 132, 38),
    cir('sun', 5, 62, 60, 26),
    reg('cloud', 1, put(CLOUD, 320, 62, 1.1), 320, 64),
    reg('ground', 6, ground(246, 240), 200, 278),
    reg('cabin', 2, 'M108 162C108 108 140 76 188 76L212 76C256 76 282 114 290 162Z', 198, 91),
    reg('winL', 3, 'M134 152L134 134Q136 108 164 106L184 106L184 152Z', 162, 130),
    reg('winR', 3, 'M202 152L202 106L218 106Q256 108 272 152Z', 226, 132),
    reg('body', 1, 'M86 234Q62 234 62 210L62 188Q62 158 94 156L300 156Q342 160 342 200L342 212Q342 234 320 234Z', 304, 182),
    reg('heart', 2, put(HEART, 202, 196, 0.95), 202, 194),
    cir('wheel1', 4, 126, 234, 30), cir('wheel2', 4, 278, 234, 30),
  ],
  ink: rays(62, 60, 33, 43, 8, Math.PI / 8) + hub(126, 234) + hub(278, 234)
    + `<ellipse cx="330" cy="186" rx="6" ry="9"/>` + line('M62 192L72 192M62 202L72 202')
    + line('M240 172L254 172') + line('M344 216L352 216M52 216L60 216')
    + ring(42, 226, 7) + ring(27, 210, 5)
    + line('M26 268L32 258L38 268M354 266L360 256L366 266M368 272L374 262L380 272')
    + bird(180, 44, 8) + bird(222, 30, 7),
};

/* ----- 2. 버스 ----- */

const bus: ArtPage = {
  id: 'ride2', name: '버스', en: 'bus', cost: 2,
  key: ['yellow', 'blue', 'gray', 'red', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 110, 50),
    cir('sun', 1, 56, 46, 22),
    reg('ground', 5, ground(250, 246), 200, 278),
    box('body', 1, 30, 84, 300, 152, 26, [130, 170]),
    reg('stripe', 4, 'M30 184L330 184L330 214L30 214Z', 160, 199),
    box('win1', 2, 46, 106, 46, 50, 9), box('win2', 2, 102, 106, 46, 50, 9), box('win3', 2, 158, 106, 46, 50, 9),
    box('door', 2, 216, 106, 46, 116, 9, [239, 140]),
    box('winF', 2, 274, 106, 42, 50, 9),
    cir('wheel1', 3, 88, 238, 28), cir('wheel2', 3, 292, 238, 28),
    cir('sign', 4, 362, 98, 22),
  ],
  ink: rays(56, 46, 28, 35, 8, Math.PI / 8) + hub(88, 238, 11) + hub(292, 238, 11)
    + line('M239 106L239 222') + line('M230 168L230 180M248 168L248 180')
    + ring(321, 170, 6) + line('M30 166L40 166M30 174L40 174')
    + line('M362 120L362 254') + line('M352 98L372 98')
    + line('M60 92L300 92')
    + bird(150, 42, 8) + bird(196, 56, 7) + bird(262, 40, 8),
};

/* ----- 3. 비행기 ----- */

const airplane: ArtPage = {
  id: 'ride3', name: '비행기', en: 'airplane', cost: 3,
  key: ['red', 'yellow', 'blue', 'pink', 'orange', 'sky'],
  regions: [
    reg('bg', 6, BG, 164, 78),
    cir('sun', 5, 344, 54, 24),
    reg('cloud1', 4, put(CLOUD, 50, 52, 0.8), 50, 54),
    reg('cloud2', 4, put(CLOUD, 76, 238, 1.1), 76, 240),
    reg('cloud3', 4, put(CLOUD, 326, 240, 1.1), 326, 242),
    reg('wingFar', 2, 'M214 112L186 62Q182 52 192 52L212 52Q220 52 226 60L262 112Z', 222, 86),
    reg('fin', 2, 'M100 134L88 76Q86 66 98 66L116 68Q126 70 132 78L166 118Z', 118, 94),
    reg('body', 1, 'M84 152C84 124 120 106 190 106L262 106C318 106 352 130 352 154C352 178 318 194 262 194L160 194C112 194 84 178 84 152Z', 296, 174),
    reg('cockpit', 3, 'M286 116C312 118 332 130 340 148L296 148Q286 148 286 138Z', 306, 134),
    cir('win1', 3, 152, 134, 15), cir('win2', 3, 194, 134, 15), cir('win3', 3, 236, 134, 15),
    ell('stab', 2, 118, 162, 30, 14),
    reg('wing', 2, 'M210 158L268 158Q278 160 272 170L214 246Q208 254 198 254L176 254Q164 252 168 242Z', 219, 200),
  ],
  ink: rays(344, 54, 30, 38, 8, Math.PI / 8)
    + line('M30 150L62 150M40 166L66 166M24 182L58 182')
    + bird(128, 40, 8) + bird(282, 62, 7),
};

/* ----- 4. 소방차 ----- */

const firetruck: ArtPage = {
  id: 'ride4', name: '소방차', en: 'fire truck', cost: 4,
  key: ['red', 'gray', 'yellow', 'sky', 'green', 'pink'],
  regions: [
    reg('bg', 4, BG, 120, 40),
    cir('sun', 3, 58, 52, 24),
    reg('cloud', 6, put(CLOUD, 196, 54, 1), 196, 56),
    reg('ground', 5, ground(250, 244), 200, 278),
    box('ladder', 2, 36, 104, 220, 32, 10, [146, 120]),
    reg('light', 3, 'M284 114L284 98Q284 80 302 80Q320 80 320 98L320 114Z', 302, 98),
    box('body', 1, 44, 134, 230, 94, 12, [222, 168]),
    box('cab', 1, 262, 110, 92, 118, 18, [338, 200]),
    box('window', 4, 284, 124, 56, 44, 10),
    cir('reel', 3, 126, 172, 26),
    cir('wheel1', 2, 104, 232, 28), cir('wheel2', 2, 304, 232, 28),
  ],
  ink: rays(58, 52, 30, 38, 8, Math.PI / 8) + hub(104, 232, 11) + hub(304, 232, 11)
    + line('M56 104L56 136M86 104L86 136M116 104L116 136M176 104L176 136M206 104L206 136M236 104L236 136')
    + ring(126, 172, 12) + line('M152 172L176 172L176 200')
    + line('M186 146L186 216M196 180L206 180')
    + line(star(298, 186, 11)) + ring(346, 178, 5) + line('M354 220L366 220M34 220L44 220')
    + line('M274 84L266 76M330 84L338 76M302 70L302 60'),
};

/* ----- 5. 헬리콥터 ----- */

const helicopter: ArtPage = {
  id: 'ride5', name: '헬리콥터', en: 'helicopter', cost: 4,
  key: ['purple', 'pink', 'yellow', 'gray', 'blue', 'sky'],
  regions: [
    reg('bg', 6, BG, 150, 236),
    cir('sun', 3, 352, 126, 22),
    reg('cloud1', 2, put(CLOUD, 72, 244, 1.05), 72, 246),
    reg('cloud2', 2, put(CLOUD, 346, 246, 0.85), 346, 248),
    reg('cloud3', 2, put(CLOUD, 54, 42, 0.8), 54, 44),
    box('rotor', 4, 112, 52, 240, 30, 15, [170, 67]),
    reg('fin', 2, 'M50 164L36 90Q34 76 46 76L66 78Q78 80 80 92L92 156Z', 64, 126),
    reg('boom', 1, 'M176 146L66 138Q54 138 54 150L54 158Q54 168 66 170L176 198Z', 110, 158),
    ell('body', 1, 232, 170, 78, 60, 0, [206, 202]),
    reg('window', 5, 'M238 122C278 122 296 150 298 176L250 176Q238 176 238 164Z', 264, 154),
    cir('port', 5, 196, 152, 17),
  ],
  ink: rays(352, 126, 28, 36, 8, Math.PI / 8)
    + line('M232 82L232 110') + dot(232, 67, 6)
    + ring(58, 97, 10) + dot(58, 97, 3.4)
    + line('M200 226L192 252M262 226L270 252M172 252L280 252Q292 252 296 242')
    + eye(262, 190, 4.5) + eye(286, 190, 4.5) + smile(274, 198, 7, 6)
    + bird(120, 110, 7),
};

/* ----- 6. 잠수함 ----- */

const FISH = 'M-28 0C-18 -18 8 -18 18 -4L32 -16L32 16L18 4C8 18 -18 18 -28 0Z';

const submarine: ArtPage = {
  id: 'ride6', name: '잠수함', en: 'submarine', cost: 5,
  key: ['orange', 'red', 'sky', 'yellow', 'green', 'blue'],
  regions: [
    reg('bg', 6, BG, 140, 36),
    ell('weed1', 5, 346, 222, 15, 42, -10, [344, 216]),
    ell('weed2', 5, 372, 236, 15, 34, 10, [373, 228]),
    reg('sand', 4, ground(254, 246), 200, 278),
    reg('fish', 4, put(FISH, 332, 60, 1.15), 326, 60),
    cir('bubble1', 3, 46, 78, 17), cir('bubble2', 3, 80, 42, 15),
    ell('bladeT', 2, 60, 136, 16, 28), ell('bladeB', 2, 60, 192, 16, 28),
    box('tower', 2, 162, 66, 76, 60, 14, [200, 86]),
    box('body', 1, 74, 108, 246, 112, 56, [150, 124]),
    cir('win1', 3, 134, 168, 21), cir('win2', 3, 188, 168, 21), cir('win3', 3, 242, 168, 21),
  ],
  ink: line('M216 66L216 40L238 40') + line('M238 34L238 46')
    + line('M62 164L74 164') + dot(62, 164, 4)
    + eye(280, 158, 5) + eye(302, 158, 5) + smile(291, 170, 8, 7)
    + line('M104 204L290 204')
    + dot(354, 60, 2.8) + ring(112, 28, 6) + ring(26, 116, 5) + ring(282, 92, 6) + ring(300, 72, 4)
    + line('M100 276Q110 262 120 276Z') + dot(160, 272) + dot(210, 278) + dot(250, 270) + dot(60, 274) + dot(300, 276),
};

/** 탈것 그림 (첫 장이 대표 그림) */
export const RIDE_PAGES: ArtPage[] = [car, bus, airplane, firetruck, helicopter, submarine];
