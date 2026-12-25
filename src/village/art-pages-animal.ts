// 색칠 그림 — 동물 9장(기린·판다·코알라·병아리·돼지·개구리·고슴도치·다람쥐·무당벌레). 모두 이 앱을 위해 새로 그린 것(400×300).
// 칸은 큼직하게(좁은 쪽이 30쯤), 눈·코·무늬 같은 작은 것은 칠하지 않는 선(ink)으로 그린다.
// 장마다 구도를 다르게: 목을 길게 뺀 모습 / 얼굴만 크게 / 나무에 매달린 온몸 / 알에서 나온 모습 / 옆모습 / 연못 풍경 / 위에서 본 모습.
// 점검: npx tsx scripts/art-check.ts src/village/art-pages-animal.ts

import { f, put, HEART, CLOUD, bloom, BG, ground, reg, cir, ell, box, eye, smile, line, dot, rays, type ArtPage, type ArtRegion } from './art-kit';

/* ----- 이 파일에서만 쓰는 도구 ----- */

/** (0,0)을 가운데로 그린 모양을 키우고, 돌리고(시계 방향), 옮긴다 (M·L·C·Q만 쓴 길) */
const tf = (tpl: string, cx: number, cy: number, s = 1, rot = 0) => {
  const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  return tpl.replace(/(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)/g, (_, xs: string, ys: string) => {
    const x = +xs * s, y = +ys * s;
    return `${f(cx + x * c - y * sn)} ${f(cy + x * sn + y * c)}`;
  });
};
/** 좌우로 뒤집기 (x = ax 기준) */
const flip = (d: string, ax: number) =>
  d.replace(/([MLCQAZ])([^MLCQAZ]*)/g, (_, c: string, rest: string) => {
    const v = rest.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (c === 'A') return `A${v[0]} ${v[1]} ${-v[2]} ${v[3]} ${1 - v[4]} ${f(2 * ax - v[5])} ${v[6]}`;
    return c + v.map((x, i) => (i % 2 ? x : f(2 * ax - x))).join(' ');
  });
/** 좌우 짝 (x = ax 기준) */
const pairAt = (id: string, n: number, d: string, x: number, y: number, ax: number): ArtRegion[] => [reg(id + 'L', n, d, x, y), reg(id + 'R', n, flip(d, ax), 2 * ax - x, y)];
const blob = (cx: number, cy: number, rx: number, ry: number) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="currentColor" stroke="none"/>`;
/** 흰 눈자위 (선) */
const white = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>`;
/** 사과 (가운데가 0,0, 너비 48쯤) */
const APPLE = 'M0 -14C9 -24 25 -18 24 0C23 17 10 25 0 20C-10 25 -23 17 -24 0C-25 -18 -9 -24 0 -14Z';
/** 뾰족한 나뭇잎 (가운데가 0,0, 너비 36 · 높이 48) */
const LEAF = 'M0 -24C18 -10 18 10 0 24C-18 10 -18 -10 0 -24Z';
/** 나뭇잎 가운데 잎맥 (선) */
const rib = (cx: number, cy: number, s: number, rot: number) => line(tf('M0 -15L0 15', cx, cy, s, rot));

/* ----- 1. 기린 (목을 길게 빼고 나무 옆에서) ----- */

const giraffe: ArtPage = {
  id: 'ani1', name: '기린', en: 'giraffe', cost: 2,
  key: ['yellow', 'brown', 'peach', 'green', 'pink', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 130),
    cir('sun', 1, 46, 46, 24),
    box('trunk', 2, 312, 124, 36, 134, 10, [330, 190]),
    reg('crown', 4, put(CLOUD, 326, 100, 1.2), 326, 102),
    reg('neck', 1, 'M130 120L198 120C204 170 214 220 226 276L102 276C114 220 124 170 130 120Z', 180, 160),
    cir('spot1', 2, 146, 172, 15), cir('spot2', 2, 186, 202, 15), cir('spot3', 2, 140, 216, 15),
    reg('ground', 4, ground(248, 234), 264, 272),
    reg('heart', 5, put(HEART, 268, 192, 1.05), 268, 190),
    reg('flower', 5, bloom(56, 208, 24), 56, 181.5),
    cir('center', 1, 56, 208, 14),
    ell('earL', 1, 110, 84, 30, 17, 12, [98, 81]), ell('earR', 1, 218, 84, 30, 17, -12, [230, 81]),
    ell('head', 1, 164, 92, 50, 40, 0, [164, 72]),
    ell('muzzle', 3, 164, 118, 36, 25, 0, [164, 131]),
  ],
  ink: rays(46, 46, 30, 37, 8, Math.PI / 8)
    + line('M148 55L142 32M180 55L186 32') + dot(142, 28, 7) + dot(186, 28, 7)
    + eye(142, 90, 7.5) + eye(186, 90, 7.5)
    + dot(155, 110, 2.8) + dot(173, 110, 2.8) + smile(164, 119, 10, 7)
    + line('M56 233L56 264M56 262Q44 252 38 260M56 262Q68 252 74 260')
    + line('M322 166Q330 174 322 184M338 204Q332 212 338 222')
    + line('M298 92Q306 84 314 92M334 110Q342 102 350 110'),
};

/* ----- 2. 판다 (얼굴만 크게) ----- */

const panda: ArtPage = {
  id: 'ani2', name: '판다', en: 'panda', cost: 2,
  key: ['gray', 'purple', 'pink', 'green', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 275),
    box('stalkL', 4, 24, 22, 32, 256, 12, [40, 150]), box('stalkR', 4, 344, 22, 32, 256, 12, [360, 150]),
    reg('leafL', 5, tf(LEAF, 92, 266, 1.3, 65), 92, 266), reg('leafR', 5, tf(LEAF, 308, 266, 1.3, -65), 308, 266),
    cir('earL', 2, 112, 74, 38, [98, 58]), cir('earR', 2, 288, 74, 38, [302, 58]),
    ell('head', 1, 200, 160, 118, 96, 0, [200, 92]),
    ell('patchL', 2, 152, 150, 27, 35, 20, [146, 170]), ell('patchR', 2, 248, 150, 27, 35, -20, [254, 170]),
    cir('cheekL', 3, 122, 206, 16), cir('cheekR', 3, 278, 206, 16),
    reg('heart', 3, put(HEART, 200, 37, 1), 200, 36),
  ],
  ink: white(158, 142, 11) + white(242, 142, 11) + eye(159, 143, 6.5) + eye(241, 143, 6.5)
    + `<path d="M188 178Q200 172 212 178Q210 190 200 192Q190 190 188 178Z" fill="currentColor"/>`
    + line('M200 192L200 200M200 200Q190 211 179 203M200 200Q210 211 221 203')
    + line('M24 92L56 92M24 172L56 172M24 236L56 236M344 92L376 92M344 172L376 172M344 236L376 236')
    + rib(92, 266, 1.3, 65) + rib(308, 266, 1.3, -65),
};

/* ----- 3. 코알라 (나무를 꼭 안고) ----- */

const koala: ArtPage = {
  id: 'ani3', name: '코알라', en: 'koala', cost: 3,
  key: ['gray', 'pink', 'brown', 'green', 'lime', 'sky'],
  regions: [
    reg('bg', 6, BG, 40, 130),
    reg('trunk', 3, 'M244 8L300 8L306 292L236 292Z', 272, 40),
    reg('branch', 3, 'M40 238L242 230L242 266L40 270Q22 270 22 254Q22 238 40 238Z', 66, 254),
    ell('leaf1', 4, 40, 206, 15, 30, -15), ell('leaf2', 5, 80, 208, 15, 30, 25),
    ell('leaf3', 4, 344, 56, 15, 30, 30), ell('leaf4', 5, 324, 120, 15, 30, 20), ell('leaf5', 4, 360, 124, 15, 30, -15),
    reg('heart', 2, put(HEART, 346, 216, 1.1), 346, 214),
    cir('earL', 1, 72, 62, 34, [57, 47]), cir('earR', 1, 210, 62, 34, [225, 47]),
    cir('innerL', 2, 78, 68, 16), cir('innerR', 2, 204, 68, 16),
    ell('body', 1, 162, 196, 58, 54, 0, [156, 206]),
    ell('head', 1, 141, 106, 62, 50, 0, [141, 74]),
    ell('arm', 1, 226, 172, 42, 17, -12, [246, 168]),
    ell('leg', 1, 224, 236, 40, 17, 8, [244, 238]),
    ell('foot', 1, 130, 248, 30, 16, -5),
  ],
  ink: eye(116, 102, 7) + eye(166, 102, 7) + blob(141, 116, 11, 15) + smile(141, 138, 8, 6)
    + line('M300 96Q336 80 374 92') + line('M336 78L344 62M318 96L322 112M362 90L360 116')
    + line('M30 240L38 214M52 238L76 216')
    + line('M262 70Q270 80 262 92M284 150Q276 160 284 172M266 262Q274 270 268 280')
    + line('M110 250L110 258M122 252L122 260M254 242L262 242M256 166L264 164'),
};

/* ----- 4. 병아리 (알에서 막 나온) ----- */

const chick: ArtPage = {
  id: 'ani4', name: '병아리', en: 'chick', cost: 3,
  key: ['yellow', 'orange', 'peach', 'pink', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 130),
    cir('sun', 1, 58, 56, 26),
    reg('ground', 5, ground(238, 226), 250, 277),
    ell('wingL', 1, 120, 134, 17, 34, -40, [112, 124]), ell('wingR', 1, 280, 134, 17, 34, 40, [288, 124]),
    cir('body', 1, 200, 140, 70, [200, 96]),
    ell('beak', 2, 200, 152, 20, 14),
    reg('shell', 3, 'M128 196L146 176L164 196L182 176L200 196L218 176L236 196L254 176L272 196C272 248 244 274 200 274C156 274 128 248 128 196Z', 200, 240),
    reg('cap', 3, 'M284 252L296 236L308 252L320 236L332 252L344 236L356 252C360 186 280 186 284 252Z', 320, 219),
    reg('flower', 4, bloom(62, 224, 24), 62, 197.5),
    cir('center', 2, 62, 224, 14),
    reg('heart', 4, put(HEART, 334, 96, 1.15), 334, 94),
  ],
  ink: rays(58, 56, 33, 42, 8, Math.PI / 8)
    + eye(174, 128, 7) + eye(226, 128, 7) + line('M182 152Q200 158 218 152')
    + line('M200 70Q194 54 182 52M200 70Q201 50 210 44M200 70Q212 58 224 60')
    + `<ellipse cx="156" cy="152" rx="9" ry="6"/><ellipse cx="244" cy="152" rx="9" ry="6"/>`
    + line('M108 112L114 122M98 122L108 128M292 112L286 122M302 122L292 128')
    + line('M150 226L162 236L156 248M246 222L238 234L248 244')
    + line('M62 251L62 262M62 258Q50 248 44 256M62 258Q74 248 80 256'),
};

/* ----- 5. 돼지 (옆모습, 진흙 웅덩이) ----- */

const pig: ArtPage = {
  id: 'ani5', name: '돼지', en: 'pig', cost: 3,
  key: ['pink', 'peach', 'brown', 'yellow', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 60),
    cir('sun', 4, 338, 60, 27),
    reg('heart', 1, put(HEART, 214, 62, 1.1), 214, 60),
    reg('ground', 5, ground(232, 220), 34, 262),
    ell('mud', 3, 200, 260, 120, 22, 0, [290, 264]),
    box('legB', 1, 244, 200, 38, 58, 16, [263, 240]), box('legF', 1, 150, 200, 38, 58, 16, [169, 240]),
    ell('body', 1, 222, 168, 96, 62, 0, [236, 160]),
    ...pairAt('ear', 1, 'M84 124C66 98 70 72 92 60C110 74 118 92 116 110Z', 91, 86, 122),
    cir('head', 1, 122, 150, 56, [152, 176]),
    ell('snout', 2, 104, 166, 28, 21),
    reg('petal', 4, bloom(348, 222, 24, 6), 348, 195),
    cir('seed', 3, 348, 222, 14),
  ],
  ink: rays(338, 60, 34, 44, 8, Math.PI / 8)
    + eye(100, 134, 6.5) + eye(144, 134, 6.5) + blob(96, 166, 4, 6) + blob(112, 166, 4, 6)
    + line('M96 192Q108 200 120 192')
    + line('M82 108Q88 90 92 78M162 108Q156 90 152 78')
    + line('M316 158C336 146 346 166 334 172C322 174 322 160 334 158')
    + line('M154 246L184 246M248 246L278 246')
    + line('M348 262L348 280M348 276Q338 266 332 274M348 276Q358 266 364 274')
    + line('M100 262Q108 256 116 262M208 268Q216 262 224 268'),
};

/* ----- 6. 개구리 (연잎 위에서) ----- */

const POND = (() => {
  let d = 'M8 200';
  for (let x = 8; x < 392; x += 48) d += `Q${x + 12} 192 ${x + 24} 200Q${x + 36} 208 ${x + 48} 200`;
  return d + 'L392 272Q392 292 372 292L28 292Q8 292 8 272Z';
})();

const frog: ArtPage = {
  id: 'ani6', name: '개구리', en: 'frog', cost: 4,
  key: ['green', 'lime', 'blue', 'pink', 'yellow', 'sky'],
  regions: [
    reg('bg', 6, BG, 200, 40),
    cir('sun', 5, 338, 58, 27),
    reg('water', 3, POND, 34, 240),
    ell('pad', 2, 200, 256, 140, 26, 0, [90, 258]),
    ell('legL', 1, 122, 218, 32, 24, 20, [104, 212]), ell('legR', 1, 278, 218, 32, 24, -20, [296, 212]),
    ell('body', 1, 200, 198, 70, 50, 0, [146, 204]),
    ell('belly', 5, 200, 208, 38, 32, 0, [200, 216]),
    ell('footL', 1, 150, 248, 26, 14), ell('footR', 1, 250, 248, 26, 14),
    ell('head', 1, 200, 140, 76, 46, 0, [200, 122]),
    cir('eyeL', 1, 160, 100, 27), cir('eyeR', 1, 240, 100, 27),
    cir('cheekL', 4, 148, 156, 15), cir('cheekR', 4, 252, 156, 15),
    reg('lily', 4, bloom(346, 240, 24), 346, 213.5),
    cir('center', 5, 346, 240, 14),
  ],
  ink: rays(338, 58, 34, 44, 8, Math.PI / 8)
    + white(160, 100, 15) + white(240, 100, 15) + eye(162, 102, 8) + eye(238, 102, 8)
    + line('M162 154Q200 180 238 154') + dot(192, 138, 2.6) + dot(208, 138, 2.6)
    + line('M138 250L138 258M150 252L150 260M162 250L162 258M238 250L238 258M250 252L250 260M262 250L262 258')
    + line('M40 198L40 132M64 198L64 152') + blob(40, 120, 6, 16) + blob(64, 140, 6, 16)
    + line('M26 274Q36 268 46 274M52 282Q62 276 72 282')
    + blob(76, 62, 7, 5) + `<ellipse cx="70" cy="52" rx="6" ry="9" transform="rotate(-25 70 52)"/><ellipse cx="82" cy="52" rx="6" ry="9" transform="rotate(25 82 52)"/>`
    + line('M90 70Q106 84 100 100M98 108L96 114'),
};

/* ----- 7. 고슴도치 (옆모습, 사과를 등에 지고) ----- */

/** 가시 돋친 등 (반달 모양, 가장자리가 뾰족뾰족) */
const SPIKES = (() => {
  const cx = 160, cy = 242, rx = 104, ry = 112, n = 9, p: string[] = [];
  for (let i = 0; i <= n * 2; i++) {
    const a = Math.PI + (Math.PI * i) / (n * 2), r = i % 2 ? 1 : 0.82;
    p.push(`${f(cx + Math.cos(a) * rx * r)} ${f(cy + Math.sin(a) * ry * r)}`);
  }
  return `M${p.join('L')}Z`;
})();

const hedgehog: ArtPage = {
  id: 'ani7', name: '고슴도치', en: 'hedgehog', cost: 4,
  key: ['brown', 'peach', 'red', 'orange', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 150),
    reg('ground', 5, ground(246, 238), 300, 276),
    reg('leaf1', 4, tf(LEAF, 56, 70, 1.2, -35), 56, 70),
    reg('leaf2', 4, tf(LEAF, 318, 64, 1.2, 30), 318, 64),
    reg('leaf3', 4, tf(LEAF, 352, 134, 1.2, -20), 352, 134),
    reg('apple', 3, tf(APPLE, 152, 116, 1.25), 152, 112),
    reg('spikes', 1, SPIKES, 136, 196),
    reg('face', 2, 'M228 156C274 156 300 184 334 202C346 210 344 224 330 228C308 240 282 250 244 250C212 250 198 232 200 204C202 174 212 158 228 156Z', 250, 212),
    ell('footL', 2, 110, 254, 24, 14), ell('footR', 2, 226, 256, 24, 14),
    reg('apple2', 3, tf(APPLE, 354, 244, 1.1), 354, 246),
  ],
  ink: eye(284, 190, 6.5) + blob(338, 214, 8, 7) + line('M300 232Q312 238 322 230')
    + line('M222 182C218 162 244 158 246 178')
    + line('M92 206L100 190L108 206M124 168L132 152L140 168M160 196L168 180L176 196M96 164L102 150M150 150L156 136M184 160L190 146M118 226L126 210L134 226M170 232L178 216L186 232')
    + line('M152 98Q154 86 164 82') + line('M354 228Q356 218 364 216')
    + `<ellipse cx="288" cy="214" rx="8" ry="5"/>`
    + rib(56, 70, 1.2, -35) + rib(318, 64, 1.2, 30) + rib(352, 134, 1.2, -20),
};

/* ----- 8. 다람쥐 (도토리를 들고) ----- */

const squirrel: ArtPage = {
  id: 'ani8', name: '다람쥐', en: 'squirrel', cost: 5,
  key: ['brown', 'peach', 'orange', 'yellow', 'green', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 130),
    cir('sun', 4, 58, 58, 26),
    reg('ground', 5, ground(250, 238), 300, 276),
    reg('leaf', 3, tf(LEAF, 226, 52, 1.2, 35), 226, 52),
    reg('tail', 3, 'M226 256C252 210 262 160 250 116C244 78 290 54 320 80C356 112 346 196 300 244C282 260 248 266 226 256Z', 306, 170),
    ell('body', 1, 192, 204, 50, 56, 0, [214, 196]),
    ell('belly', 2, 176, 212, 26, 36, 0, [178, 228]),
    ell('haunch', 1, 224, 244, 34, 22),
    ell('foot', 1, 174, 264, 30, 14, 0, [164, 264]),
    ...pairAt('ear', 1, 'M118 100C106 66 118 44 134 40C150 52 156 76 150 96Z', 133, 66, 158),
    ell('head', 1, 158, 120, 50, 42, 0, [158, 94]),
    ell('muzzle', 2, 158, 138, 26, 18, 0, [158, 142]),
    ell('nut', 4, 128, 208, 24, 28, 0, [124, 218]),
    reg('cap', 1, 'M100 190C100 150 156 150 156 190Q128 200 100 190Z', 126, 177),
    ell('arm', 1, 160, 206, 24, 14, 15),
    ell('nut2', 4, 66, 246, 22, 26, 0, [66, 252]),
    reg('cap2', 1, 'M40 230C40 192 92 192 92 230Q66 240 40 230Z', 66, 218),
  ],
  ink: rays(58, 58, 33, 42, 8, Math.PI / 8)
    + eye(139, 114, 6.5) + eye(177, 114, 6.5) + blob(158, 130, 6, 4.5)
    + line('M158 135L158 140M158 140Q152 147 146 143M158 140Q164 147 170 143')
    + line('M128 86Q128 66 134 56M188 86Q188 66 182 56')
    + line('M298 98C318 100 326 124 312 138C300 148 286 140 290 128')
    + line('M66 202L66 192') + rib(226, 52, 1.2, 35),
};

/* ----- 9. 무당벌레 (위에서 본 모습, 잎 위에서) ----- */

const ladybug: ArtPage = {
  id: 'ani9', name: '무당벌레', en: 'ladybug', cost: 5,
  key: ['red', 'purple', 'green', 'pink', 'yellow', 'sky'],
  regions: [
    reg('bg', 6, BG, 36, 150),
    cir('sun', 5, 56, 56, 26),
    reg('leaf', 3, 'M30 276C24 170 150 30 374 28C384 140 250 290 30 276Z', 338, 116),
    ell('head', 2, 200, 82, 44, 34, 0, [200, 63]),
    reg('wingL', 1, 'M200 84A76 76 0 0 0 200 236Z', 172, 166),
    reg('wingR', 1, 'M200 84A76 76 0 0 1 200 236Z', 228, 166),
    cir('spotL1', 2, 172, 118, 15), cir('spotL2', 2, 148, 152, 15), cir('spotL3', 2, 170, 206, 15),
    cir('spotR1', 2, 228, 118, 15), cir('spotR2', 2, 252, 152, 15), cir('spotR3', 2, 230, 206, 15),
    reg('flower', 4, bloom(344, 240, 24), 344, 213.5),
    cir('center', 5, 344, 240, 14),
  ],
  ink: rays(56, 56, 33, 42, 8, Math.PI / 8)
    + line('M186 52Q176 32 162 30M214 52Q224 32 238 30') + dot(162, 30, 4.5) + dot(238, 30, 4.5)
    + white(180, 72, 7) + white(220, 72, 7) + dot(181, 73, 3.4) + dot(219, 73, 3.4)
    + line('M132 126L108 116L98 100M124 162L98 164L84 176M134 200L114 214L110 232')
    + line('M268 126L292 116L302 100M276 162L302 164L316 176M266 200L286 214L290 232')
    + line('M42 266L112 208M290 100L364 38M306 86L338 92M322 72L328 48M62 248L64 222M80 234L106 238'),
};

/** 동물 그림 (첫 장이 대표 그림) */
export const ANIMAL_PAGES: ArtPage[] = [giraffe, panda, koala, chick, pig, frog, hedgehog, squirrel, ladybug];
