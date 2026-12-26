// 색칠 그림 — 여러 가지 6장(눈사람·선물 상자·풍선·곰 인형·달과 별·우산). 모두 이 앱을 위해 새로 그린 것(400×300).
// 칸은 큼직하게(좁은 쪽이 30쯤), 눈·단추·끈·빗방울 같은 작은 것은 칠하지 않는 선(ink)으로 그린다.
// 점검: npx tsx scripts/art-check.ts src/village/art-pages-etc.ts

import { f, R, put, HEART, CLOUD, FLAME, star, BG, ground, reg, cir, ell, box, eye, smile, line, dot, type ArtPage, type ArtRegion } from './art-kit';

/* ----- 이 파일에서만 쓰는 도구 ----- */

/** (0,0)을 가운데로 그린 모양을 키우고, 돌리고(시계 방향), 옮긴다 (M·L·C·Q만 쓴 길) */
const tf = (tpl: string, cx: number, cy: number, s = 1, rot = 0) => {
  const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  return tpl.replace(/(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)/g, (_, xs: string, ys: string) => {
    const x = +xs * s, y = +ys * s;
    return `${f(cx + x * c - y * sn)} ${f(cy + x * sn + y * c)}`;
  });
};
/** tf와 같은 방식으로 옮긴 모양을 칸으로 (ax, ay: 옮기기 전의 숫자 자리) */
const part = (id: string, n: number, tpl: string, cx: number, cy: number, s: number, rot: number, ax: number, ay: number): ArtRegion => {
  const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  return reg(id, n, tf(tpl, cx, cy, s, rot), f(cx + s * (ax * c - ay * sn)), f(cy + s * (ax * sn + ay * c)));
};
/** 반짝 (선) */
const twinkle = (pts: number[][], r = 7) => pts.map(([x, y]) => `<path d="M${x} ${y - r}L${x} ${y + r}M${x - r} ${y}L${x + r} ${y}"/>`).join('');
/** 눈송이 (선) */
const flake = (pts: number[][], r = 7) => pts.map(([x, y]) => `<path d="M${x} ${y - r}L${x} ${y + r}M${f(x - r * 0.87)} ${f(y - r / 2)}L${f(x + r * 0.87)} ${f(y + r / 2)}M${f(x - r * 0.87)} ${f(y + r / 2)}L${f(x + r * 0.87)} ${f(y - r / 2)}"/>`).join('');
const blob = (cx: number, cy: number, rx: number, ry: number) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="currentColor" stroke="none"/>`;
const ring = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
/** 작은 빗방울 (선) */
const drip = (pts: number[][], s = 0.6) => pts.map(([x, y]) => line(put(FLAME, x, y, s))).join('');
/** 선물 끈과 리본 (선): 네모(x, y, w, h)에 십자 끈 + 위에 작은 리본 */
const ribbon = (x: number, y: number, w: number, h: number) => {
  const mx = x + w / 2, my = y + h * 0.45;
  return line(`M${mx} ${y}L${mx} ${y + h}M${x} ${f(my)}L${x + w} ${f(my)}M${mx} ${y}C${mx - 16} ${y - 20} ${mx - 26} ${y - 4} ${mx} ${y}C${mx + 16} ${y - 20} ${mx + 26} ${y - 4} ${mx} ${y}`);
};

/* ----- 1. 눈사람 ----- */

// 모자: 머리 위 (198, 82)에 왼쪽으로 살짝 기울여 얹는다
const HAT: [number, number, number, number] = [198, 82, 1, -10];

const snowman: ArtPage = {
  id: 'etc1', name: '눈사람', en: 'snowman', cost: 0,
  key: ['white', 'pink', 'purple', 'orange', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('treeL', 5, 'M52 146L80 198L68 198L92 258L12 258L36 198L24 198Z', 52, 232),
    reg('treeR', 5, 'M346 152L374 202L362 202L386 258L306 258L330 202L318 202Z', 346, 230),
    reg('ground', 1, ground(250, 238), 112, 272),
    cir('body', 1, 200, 218, 58, [176, 238]),
    box('scarfEnd', 2, 228, 166, 30, 58, 12, [243, 206]),
    cir('head', 1, 200, 124, 44, [170, 134]),
    reg('scarf', 2, 'M160 152Q200 170 240 152Q250 164 244 178Q200 198 156 178Q150 164 160 152Z', 180, 172),
    reg('nose', 4, 'M198 115Q222 117 240 129Q222 140 198 143Q190 129 198 115Z', 209, 129),
    cir('mittenL', 2, 88, 156, 18), cir('mittenR', 2, 310, 138, 18),
    part('crown', 3, 'M-32 -12L-32 -48Q-32 -58 -22 -58L22 -58Q32 -58 32 -48L32 -12Z', ...HAT, 0, -46),
    part('band', 2, R(-32, -34, 64, 24, 2), ...HAT, 12, -23),
    part('brim', 3, R(-50, -12, 100, 25, 12), ...HAT, -30, 0.5),
  ],
  ink: eye(184, 106, 5.5) + eye(216, 106, 5.5)
    + dot(180, 145, 3) + dot(189, 151, 3) + dot(200, 153, 3) + dot(211, 151, 3) + dot(220, 145, 3)
    + dot(200, 208, 4.5) + dot(200, 230, 4.5) + dot(200, 252, 4.5)
    + line('M142 212L100.5 169M124 193L112 196M258 212L299.6 152.7M277 185L290 188')
    + line('M234 204L252 204M236 216L236 208M243 216L243 208M250 216L250 208')
    + line('M40 208Q52 215 64 208M32 238Q52 247 72 238M334 212Q346 219 358 212M328 240Q346 248 364 240')
    + flake([[118, 46], [292, 40], [352, 96], [36, 104], [268, 96], [128, 108], [376, 40]], 7)
    + dot(84, 60, 3) + dot(322, 68, 3) + dot(150, 30, 3) + dot(240, 60, 3) + dot(84, 112, 3) + dot(372, 150, 3),
};

/* ----- 2. 선물 상자 ----- */

const gift: ArtPage = {
  id: 'etc2', name: '선물 상자', en: 'gift box', cost: 2,
  key: ['pink', 'purple', 'yellow', 'red', 'peach', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('star', 3, star(62, 82, 29), 62, 84),
    reg('heart', 4, put(HEART, 338, 84, 1.25), 338, 82),
    reg('floor', 5, ground(240, 232), 200, 280),
    box('giftL', 4, 26, 190, 72, 68, 8, [44, 240]),
    box('giftR', 2, 304, 202, 68, 58, 8, [321, 244]),
    box('body', 1, 112, 152, 176, 116, 10, [146, 246]),
    box('ribbon', 3, 182, 152, 36, 116, 3, [200, 244]),
    box('lid', 2, 98, 118, 204, 40, 10, [138, 138]),
    box('lidRibbon', 3, 180, 118, 40, 40, 3, [200, 142]),
    reg('bowL', 3, 'M200 112C178 66 116 60 124 96C128 124 178 122 200 112Z', 154, 96),
    reg('bowR', 3, 'M200 112C222 66 284 60 276 96C272 124 222 122 200 112Z', 246, 96),
    ell('knot', 3, 200, 108, 17, 15),
  ],
  ink: eye(150, 196, 6) + eye(250, 196, 6) + smile(200, 200, 9, 8) + ring(132, 212, 6) + ring(268, 212, 6)
    + line('M186 104Q164 98 148 84M214 104Q236 98 252 84')
    + ribbon(26, 190, 72, 68) + ribbon(304, 202, 68, 58)
    + line('M120 62Q128 54 136 62Q144 70 152 62M262 50Q270 42 278 50Q286 58 294 50')
    + twinkle([[108, 98], [40, 150], [200, 36], [372, 176]], 7)
    + ring(92, 44, 5) + ring(308, 34, 5) + ring(150, 30, 4),
};

/* ----- 3. 풍선 ----- */

/** 풍선 꼭지 (선): 풍선 아래 끝 (x, y)에 작은 세모 */
const tie = (x: number, y: number) => `M${x} ${y}L${x - 5} ${y + 8}L${x + 5} ${y + 8}Z`;

const balloons: ArtPage = {
  id: 'etc3', name: '풍선', en: 'balloons', cost: 3,
  key: ['pink', 'purple', 'yellow', 'red', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('ground', 5, ground(258, 248), 60, 278),
    ell('b3', 2, 200, 66, 40, 50, 0, [200, 92]),
    ell('b2', 3, 128, 84, 40, 50, -12),
    part('b4', 4, HEART, 274, 84, 1.9, 10, 0, -1),
    ell('b1', 1, 66, 142, 36, 46, -24),
    ell('b5', 5, 334, 142, 36, 46, 24),
    box('box', 1, 164, 226, 72, 48, 10, [200, 262]),
    reg('bowL', 3, 'M200 224C184 196 150 198 154 220C156 240 186 236 200 224Z', 172, 219),
    reg('bowR', 3, 'M200 224C216 196 250 198 246 220C244 240 214 236 200 224Z', 228, 219),
  ],
  ink: line(tie(85, 184) + tie(138, 133) + tie(200, 115) + tie(268, 120) + tie(315, 184))
    + line('M85 192Q150 198 200 224M138 141Q172 178 200 224M200 123Q196 172 200 224M268 128Q230 178 200 224M315 192Q250 198 200 224')
    + eye(186, 56, 5) + eye(214, 56, 5) + smile(200, 66, 8, 7)
    + line('M42 132Q44 116 56 108M104 72Q108 58 120 52M252 70Q256 62 264 62M316 118Q322 106 334 104')
    + eye(188, 246, 4) + eye(212, 246, 4) + smile(200, 251, 5, 4)
    + line('M40 262L40 274M40 268Q30 258 26 266M40 268Q50 258 54 266M352 264L352 276M352 270Q342 260 338 268M352 270Q362 260 366 268')
    + ring(40, 256, 6) + ring(352, 258, 6)
    + line('M100 222Q108 214 116 222Q124 214 132 222M276 230Q284 222 292 230Q300 222 308 230')
    + twinkle([[36, 84], [366, 76], [330, 30], [30, 206], [372, 212]], 6),
};

/* ----- 4. 곰 인형 ----- */

const teddy: ArtPage = {
  id: 'etc4', name: '곰 인형', en: 'teddy bear', cost: 3,
  key: ['brown', 'peach', 'pink', 'yellow', 'purple', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 36),
    reg('floor', 5, ground(236, 228), 200, 282),
    box('block', 4, 28, 196, 58, 58, 8, [57, 240]),
    cir('ball', 3, 344, 232, 30, [344, 248]),
    cir('earL', 1, 148, 56, 24, [140, 48]), cir('earR', 1, 252, 56, 24, [260, 48]),
    ell('body', 1, 200, 200, 62, 64, 0, [157, 200]),
    ell('tummy', 2, 200, 212, 30, 36, 0, [200, 222]),
    ell('armL', 1, 132, 178, 19, 40, 28), ell('armR', 1, 268, 178, 19, 40, -28),
    cir('footL', 1, 136, 242, 32, [136, 222]), cir('footR', 1, 264, 242, 32, [264, 222]),
    cir('padL', 2, 138, 252, 16), cir('padR', 2, 262, 252, 16),
    ell('head', 1, 200, 98, 66, 56, 0, [200, 62]),
    ell('muzzle', 2, 200, 118, 32, 24, 0, [200, 129]),
    reg('bow', 3, 'M190 150C176 132 156 136 158 158C156 180 176 184 190 166L210 166C224 184 244 180 242 158C244 136 224 132 210 150Z', 173, 158),
  ],
  ink: eye(176, 92, 6.5) + eye(224, 92, 6.5) + blob(200, 107, 9, 6.5)
    + line('M200 113L200 118M200 118Q193 126 186 121M200 118Q207 126 214 121')
    + line('M136 56Q136 44 148 44M264 56Q264 44 252 44')
    + line('M190 150L190 166M210 150L210 166')
    + `<path d="M200 184L200 244" stroke-dasharray="1 9"/>`
    + line(star(57, 218, 13)) + line('M320 222Q344 208 368 222M316 240Q344 226 372 240')
    + line(put(HEART, 330, 80, 0.7)) + line(put(HEART, 66, 96, 0.6)) + line(put(HEART, 362, 140, 0.45))
    + twinkle([[92, 44], [306, 40], [44, 150], [328, 160], [100, 150]], 6),
};

/* ----- 5. 달과 별 ----- */

/** 초승달: 큰 동그라미(cx, cy, R)에서 작은 동그라미(cx + dx, cy + dy, r)를 파낸 모양 */
const crescent = (cx: number, cy: number, R0: number, dx: number, dy: number, r: number) => {
  const d = Math.hypot(dx, dy), a = (R0 * R0 - r * r + d * d) / (2 * d), h = Math.sqrt(R0 * R0 - a * a);
  const ux = dx / d, uy = dy / d;
  const p1 = `${f(cx + a * ux - h * uy)} ${f(cy + a * uy + h * ux)}`, p2 = `${f(cx + a * ux + h * uy)} ${f(cy + a * uy - h * ux)}`;
  return `M${p1}A${R0} ${R0} 0 ${a > 0 ? 1 : 0} 1 ${p2}A${r} ${r} 0 ${a > d ? 1 : 0} 0 ${p1}Z`;
};

const moon: ArtPage = {
  id: 'etc5', name: '달과 별', en: 'moon and stars', cost: 4,
  key: ['yellow', 'orange', 'pink', 'sky', 'purple'],
  regions: [
    reg('bg', 5, BG, 36, 152),
    reg('moon', 1, crescent(150, 140, 88, 46, -16, 70), 136, 204),
    reg('starHang', 2, star(204, 124, 31), 204, 126),
    reg('starBig', 1, star(310, 68, 37), 310, 70),
    reg('starA', 3, star(344, 162, 28), 344, 164),
    reg('starB', 2, star(270, 182, 27), 270, 184),
    reg('starC', 3, star(54, 58, 28), 54, 60),
    reg('cloud1', 4, put(CLOUD, 92, 250, 1.4), 92, 254),
    reg('cloud2', 4, put(CLOUD, 312, 254, 1.25), 312, 258),
  ],
  ink: line('M80 142Q88 150 96 142M105 137Q113 145 121 137') + smile(102, 157, 8, 7) + ring(79, 159, 5) + ring(124, 153, 5)
    + line('M178 57L200 94')
    + line('M222 34L236 34L222 50L236 50M246 22L255 22L246 32L255 32')
    + twinkle([[110, 30], [372, 112], [256, 98], [30, 196], [374, 222], [200, 232]], 6)
    + dot(150, 28, 3) + dot(262, 132, 3) + dot(232, 226, 3) + dot(24, 110, 3) + dot(368, 30, 3) + dot(300, 132, 3),
};

/* ----- 6. 우산 ----- */

// 우산: 지붕 아래 가운데가 (0, 0). 왼쪽으로 살짝 기울여 (160, 140)에 놓는다
const UMB: [number, number, number, number] = [160, 140, 1, -12];
/** 장화 (발끝이 왼쪽) */
const BOOT = 'M-16 -44L16 -44L16 26Q16 40 2 40L-32 40Q-46 40 -46 26Q-46 10 -16 8Z';

const umbrella: ArtPage = {
  id: 'etc6', name: '우산', en: 'umbrella', cost: 5,
  key: ['pink', 'purple', 'yellow', 'blue', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 220),
    reg('cloud1', 4, put(CLOUD, 332, 58, 1.1), 300, 68),
    reg('cloud2', 4, put(CLOUD, 54, 46, 0.8), 54, 50),
    reg('drop1', 4, put(FLAME, 318, 128, 1.8), 318, 130),
    reg('drop2', 4, put(FLAME, 366, 140, 1.8), 366, 142),
    reg('ground', 5, ground(250, 242), 60, 276),
    ell('puddle', 4, 300, 264, 84, 18, 0, [240, 266]),
    part('handle', 3, 'M-11.5 -14L11.5 -14L11.5 96C11.5 136 -50 136 -50 96L-50 88Q-50 77 -38.5 77Q-27 77 -27 88L-27 96C-27 107 -11.5 107 -11.5 96Z', ...UMB, 0, 50),
    part('panelA', 1, 'M-124 0C-124 -58 -64 -92 0 -92Q-56 -62 -62 0Q-93 -20 -124 0Z', ...UMB, -88, -34),
    part('panelB', 2, 'M0 -92Q-56 -62 -62 0Q-31 -20 0 0Z', ...UMB, -28, -36),
    part('panelC', 1, 'M0 -92Q56 -62 62 0Q31 -20 0 0Z', ...UMB, 28, -36),
    part('panelD', 2, 'M124 0C124 -58 64 -92 0 -92Q56 -62 62 0Q93 -20 124 0Z', ...UMB, 88, -34),
    reg('bootBack', 3, put(BOOT, 336, 216, 1), 338, 198),
    reg('bootFront', 3, put(BOOT, 300, 224, 1), 300, 208),
  ],
  ink: line(tf('M0 -92L0 -106', ...UMB)) + dot(138, 36, 4)
    + eye(320, 52, 4.5) + eye(346, 52, 4.5) + smile(333, 60, 7, 6)
    + line('M284 190L316 190M320 182L352 182') + line('M262 250Q256 256 250 252M226 262Q234 256 242 262')
    + drip([[28, 90], [24, 130], [344, 104], [376, 96], [84, 206], [226, 200], [246, 174], [286, 156]], 0.62)
    + line('M100 262Q110 254 120 262M56 252Q64 246 72 252M196 276Q206 270 216 276'),
};

/** 여러 가지 그림 (첫 장이 대표 그림) */
export const ETC_PAGES: ArtPage[] = [snowman, gift, balloons, teddy, moon, umbrella];
