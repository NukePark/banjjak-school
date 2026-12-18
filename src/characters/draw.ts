// 캐릭터 몸 그림 (SVG 문자열, 300×420). 모두 이 앱을 위해 새로 그린 것.
// 색은 CSS 변수(--hair, --tail …)로 칠해서 색 아이템으로 바꿀 수 있다. 꾸미기 아이템은 render.ts가 위에 얹는다.

const SKIN = '#ffe1cc', SKIN2 = '#ffd4bd';

export const face = (x: number, y: number, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="-16" cy="4" rx="6" ry="8" fill="#2b2452"/><ellipse cx="16" cy="4" rx="6" ry="8" fill="#2b2452"/><circle cx="-14" cy="1" r="2.4" fill="#fff"/><circle cx="18" cy="1" r="2.4" fill="#fff"/><circle cx="-26" cy="18" r="7" fill="#ff8fb1" opacity=".55"/><circle cx="26" cy="18" r="7" fill="#ff8fb1" opacity=".55"/><path d="M-9 21Q0 30 9 21" stroke="#d2557a" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
/** 동물 얼굴 (눈 사이가 더 넓고 입이 작다) */
const animalFace = (x: number, y: number, k = 1, nose = '#ff8fb1') =>
  `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="-22" cy="0" rx="7" ry="9" fill="#2b2452"/><ellipse cx="22" cy="0" rx="7" ry="9" fill="#2b2452"/><circle cx="-20" cy="-3" r="2.6" fill="#fff"/><circle cx="24" cy="-3" r="2.6" fill="#fff"/><circle cx="-34" cy="16" r="8" fill="#ff8fb1" opacity=".5"/><circle cx="34" cy="16" r="8" fill="#ff8fb1" opacity=".5"/><ellipse cx="0" cy="12" rx="6" ry="4.5" fill="${nose}"/><path d="M-7 20Q0 27 7 20" stroke="#5a3a6a" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
const star = (cx: number, cy: number, R: number, r: number, fill: string, extra = '') => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? r : R;
    p.push((cx + Math.cos(a) * q).toFixed(1) + ',' + (cy + Math.sin(a) * q).toFixed(1));
  }
  return `<polygon points="${p.join(' ')}" fill="${fill}" ${extra} stroke-linejoin="round"/>`;
};
const flake = (x: number, y: number, r: number, w: number) =>
  `<g transform="translate(${x} ${y})" stroke-linecap="round">${[0, 60, 120].map((a) => `<line x1="-${r}" y1="0" x2="${r}" y2="0" transform="rotate(${a})" stroke="#7cc7ff" stroke-width="${w + 2}"/>`).join('')}${[0, 60, 120].map((a) => `<line x1="-${r}" y1="0" x2="${r}" y2="0" transform="rotate(${a})" stroke="#fff" stroke-width="${w}"/>`).join('')}</g>`;

/* ---------- 사람 모양 캐릭터 공통 틀 ---------- */
interface GirlOpts {
  hair: 'long' | 'bob' | 'twin' | 'wavy';
  ears?: 'cat' | 'bunny';
  tail?: 'cat';
  cape?: boolean;
  wings?: 'leaf' | 'star';
  dress: 'gown' | 'apron' | 'petal' | 'short';
  extra?: string;
}
function girl(o: GirlOpts): string {
  let s = '';
  // 뒷머리
  if (o.hair === 'long' || o.hair === 'wavy')
    s += `<path d="M98 104Q94 54 150 50Q206 54 202 104Q${o.hair === 'wavy' ? '222 170 206 250Q190 262 176 248L124 248Q110 262 94 250Q78 170 98 104' : '214 180 200 236Q150 250 100 236Q86 180 98 104'}Z" style="fill:var(--hair)"/>`;
  if (o.hair === 'twin')
    s += `<path d="M104 96Q70 120 74 190Q78 220 96 214Q92 160 112 120Z M196 96Q230 120 226 190Q222 220 204 214Q208 160 188 120Z" style="fill:var(--hair)"/>`;
  if (o.cape) s += `<path d="M118 150Q150 140 182 150L226 336Q150 356 74 336Z" style="fill:var(--cape)"/>${star(100, 300, 9, 4, '#ffe27a')}${star(204, 286, 7, 3, '#ffe27a')}`;
  if (o.wings === 'leaf')
    s += `<path d="M138 176Q70 120 56 176Q70 232 138 196Z M162 176Q230 120 244 176Q230 232 162 196Z" style="fill:var(--wing)" fill-opacity=".9" stroke="#fff" stroke-width="3"/><path d="M138 186Q96 172 70 176 M162 186Q204 172 230 176" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`;
  if (o.wings === 'star')
    s += `<ellipse cx="104" cy="196" rx="40" ry="64" transform="rotate(-28 104 196)" style="fill:var(--wing)" fill-opacity=".75" stroke="#fff" stroke-width="3"/><ellipse cx="196" cy="196" rx="40" ry="64" transform="rotate(28 196 196)" style="fill:var(--wing)" fill-opacity=".75" stroke="#fff" stroke-width="3"/>`;
  if (o.tail === 'cat') s += `<path d="M188 300Q250 300 246 240Q244 214 230 222Q236 280 186 282Z" style="fill:var(--hair)"/>`;
  // 다리
  s += `<rect x="132" y="300" width="14" height="62" rx="7" fill="${SKIN}"/><rect x="154" y="300" width="14" height="62" rx="7" fill="${SKIN}"/><ellipse cx="137" cy="364" rx="14" ry="8" fill="#b06ad9"/><ellipse cx="163" cy="364" rx="14" ry="8" fill="#b06ad9"/>`;
  // 팔
  s += `<path d="M130 172Q104 204 112 236M170 172Q196 204 188 236" stroke="${SKIN}" stroke-width="13" stroke-linecap="round" fill="none"/>`;
  // 옷
  if (o.dress === 'gown') s += `<path d="M126 156Q150 148 174 156L222 330Q150 352 78 330Z" style="fill:var(--dress)"/><path d="M96 312Q150 330 204 312" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/>${star(150, 196, 10, 4.5, '#ffe27a', 'stroke="#f0b400" stroke-width="2"')}${star(118, 270, 6, 3, '#fff')}${star(178, 290, 6, 3, '#fff')}${star(150, 250, 5, 2.5, '#fff')}`;
  if (o.dress === 'apron') s += `<path d="M126 156Q150 148 174 156L206 312Q150 330 94 312Z" style="fill:var(--dress)"/><path d="M130 190Q150 184 170 190L184 300Q150 312 116 300Z" fill="#fff"/><path d="M130 190Q150 184 170 190" style="stroke:var(--apron)" stroke-width="6" fill="none"/><circle cx="150" cy="246" r="12" style="fill:var(--apron)" opacity=".8"/><path d="M142 240Q150 228 158 240" stroke="#fff" stroke-width="3" fill="none"/>`;
  if (o.dress === 'petal') s += `${[-2, -1, 0, 1, 2].map((k) => `<path d="M150 170Q${150 + k * 26 - 30} 260 ${150 + k * 26} 316Q${150 + k * 26 + 30} 260 150 170Z" style="fill:var(--dress)" stroke="#fff" stroke-width="2"/>`).join('')}<path d="M128 156Q150 148 172 156L176 196Q150 204 124 196Z" fill="#7fd18a"/>`;
  if (o.dress === 'short') s += `<path d="M126 156Q150 148 174 156L196 290Q150 304 104 290Z" style="fill:var(--dress)"/>`;
  // 목·얼굴
  s += `<rect x="141" y="132" width="18" height="26" fill="${SKIN}"/>`;
  if (o.ears === 'bunny') s += `<ellipse cx="124" cy="40" rx="15" ry="42" transform="rotate(-10 124 40)" fill="#fff" stroke="#f0d9e8" stroke-width="3"/><ellipse cx="124" cy="44" rx="7" ry="30" transform="rotate(-10 124 44)" fill="#ffc2dc"/><ellipse cx="178" cy="40" rx="15" ry="42" transform="rotate(12 178 40)" fill="#fff" stroke="#f0d9e8" stroke-width="3"/><ellipse cx="178" cy="44" rx="7" ry="30" transform="rotate(12 178 44)" fill="#ffc2dc"/>`;
  s += `<circle cx="150" cy="106" r="44" fill="${SKIN}"/>`;
  // 앞머리
  if (o.hair === 'bob') s += `<path d="M104 112Q100 56 150 56Q200 56 196 112L198 140Q188 130 186 108Q170 88 150 92Q128 86 114 108Q112 130 102 140Z" style="fill:var(--hair)"/>`;
  else s += `<path d="M106 104Q110 60 150 60Q190 60 194 104Q176 84 158 90Q148 76 138 90Q122 84 106 104Z" style="fill:var(--hair)"/>`;
  if (o.ears === 'cat') s += `<path d="M110 76L114 34L142 62Z M190 76L186 34L158 62Z" style="fill:var(--hair)"/><path d="M116 66L118 46L132 60Z M184 66L182 46L168 60Z" fill="#ffc2dc"/>`;
  s += face(150, 106);
  return s + (o.extra ?? '');
}

/* ---------- 캐릭터별 몸 ---------- */
export const BODIES: Record<string, (gid: string) => string> = {
  mermaid: () => `
 <path d="M100 100Q96 58 150 52Q204 58 200 100Q214 170 202 236Q186 252 172 238L128 238Q114 252 98 236Q86 170 100 100Z" style="fill:var(--hair)"/>
 <path d="M112 212Q100 292 138 346L162 346Q200 292 188 212Z" style="fill:var(--tail)"/>
 <path d="M150 336Q110 350 90 394Q132 390 150 362Q168 390 210 394Q190 350 150 336Z" style="fill:var(--tail)"/>
 <path d="M124 248q8 9 16 0M140 248q8 9 16 0M156 248q8 9 16 0M132 274q8 9 16 0M148 274q8 9 16 0M140 300q8 9 16 0" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>
 <path d="M124 162Q98 190 110 222M176 162Q202 190 190 222" stroke="#ffd9c2" stroke-width="15" stroke-linecap="round" fill="none"/>
 <path d="M122 150Q150 140 178 150L188 218Q150 230 112 218Z" fill="#ffd9c2"/>
 <path d="M117 166Q150 158 183 166L185 190Q150 199 115 190Z" style="fill:var(--top)"/>
 <rect x="140" y="128" width="20" height="26" fill="#ffd9c2"/>
 <circle cx="150" cy="100" r="42" fill="${SKIN}"/>
 <path d="M108 98Q110 56 150 56Q190 56 192 98Q176 78 160 84Q150 70 140 84Q124 78 108 98Z" style="fill:var(--hair)"/>
 ${face(150, 100)}`,
  unicorn: () => `
 <path d="M228 248Q290 236 282 302Q272 344 238 332Q262 300 226 274Z" style="fill:var(--mane)"/>
 ${[112, 142, 192, 218].map((x) => `<rect x="${x}" y="286" width="22" height="80" rx="11" fill="#fff" stroke="#e3d9fb" stroke-width="3"/><rect x="${x}" y="352" width="22" height="16" rx="6" fill="#c8b6f2"/>`).join('')}
 <ellipse cx="166" cy="268" rx="82" ry="52" fill="#fff" stroke="#e3d9fb" stroke-width="3"/>
 <path d="M92 252Q84 196 100 160L142 172Q130 222 142 258Z" fill="#fff"/>
 <path d="M112 120L124 92L132 126Z" fill="#fff" stroke="#e3d9fb" stroke-width="3" stroke-linejoin="round"/>
 <ellipse cx="96" cy="150" rx="44" ry="37" fill="#fff" stroke="#e3d9fb" stroke-width="3"/>
 <ellipse cx="64" cy="168" rx="24" ry="18" fill="#ffe3ef"/><circle cx="56" cy="164" r="3" fill="#d2557a"/>
 <path d="M90 118L104 60L114 122Z" style="fill:var(--horn)" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
 <path d="M95 104L110 99M98 90L108 86M100 77L106 74" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
 <path d="M118 112Q156 112 150 150Q166 176 146 202Q160 228 140 254Q126 220 130 194Q116 168 122 138Z" style="fill:var(--mane)"/>
 <path d="M104 116Q82 112 80 132Q94 124 108 130Z" style="fill:var(--mane)"/>
 <path d="M86 148Q96 140 106 148" stroke="#2b2452" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M88 146L84 140M96 143L95 137M104 146L108 140" stroke="#2b2452" stroke-width="2.5" stroke-linecap="round"/>
 <circle cx="106" cy="166" r="8" fill="#ff8fb1" opacity=".5"/>
 <path d="M54 180Q63 187 72 180" stroke="#d2557a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  fairy: () => `
 <ellipse cx="108" cy="196" rx="42" ry="70" transform="rotate(-28 108 196)" style="fill:var(--wing)" fill-opacity=".85" stroke="#9fd8ff" stroke-width="3"/>
 <ellipse cx="192" cy="196" rx="42" ry="70" transform="rotate(28 192 196)" style="fill:var(--wing)" fill-opacity=".85" stroke="#9fd8ff" stroke-width="3"/>
 <rect x="132" y="300" width="14" height="62" rx="7" fill="#ffd9c2"/><rect x="154" y="300" width="14" height="62" rx="7" fill="#ffd9c2"/>
 <ellipse cx="137" cy="364" rx="14" ry="8" fill="#9b7ff0"/><ellipse cx="163" cy="364" rx="14" ry="8" fill="#9b7ff0"/>
 <path d="M130 172Q104 204 112 236M170 172Q196 204 188 236" stroke="#ffd9c2" stroke-width="13" stroke-linecap="round" fill="none"/>
 <path d="M128 160Q150 152 172 160L216 312Q150 336 84 312Z" style="fill:var(--dress)"/>
 <path d="M122 196Q150 204 178 196" stroke="#fff" stroke-width="5" fill="none" stroke-opacity=".8"/>
 ${[[120, 250], [150, 280], [180, 240], [110, 298], [190, 298], [150, 226]].map(([x, y]) => flake(x, y, 6, 1.6)).join('')}
 <rect x="141" y="132" width="18" height="26" fill="#ffd9c2"/>
 <path d="M102 112Q100 56 150 54Q200 56 198 112L200 152Q176 162 150 158Q124 162 100 152Z" style="fill:var(--hair)"/>
 <circle cx="150" cy="106" r="40" fill="${SKIN}"/>
 <path d="M110 104Q114 64 150 64Q186 64 190 104Q172 88 154 94Q140 84 128 96Q118 94 110 104Z" style="fill:var(--hair)"/>
 ${face(150, 106)}`,
  princess: () => girl({ hair: 'wavy', dress: 'gown', extra: `<path d="M122 70L130 52L140 64L150 44L160 64L170 52L178 70Z" fill="#ffd23d" stroke="#f0a800" stroke-width="2" stroke-linejoin="round"/>${star(150, 58, 6, 2.5, '#ff8fc7')}` }),
  bunny: () => girl({ hair: 'twin', ears: 'bunny', dress: 'apron' }),
  cat: () => girl({ hair: 'bob', ears: 'cat', tail: 'cat', cape: true, dress: 'short' }),
  flower: () => girl({ hair: 'bob', wings: 'leaf', dress: 'petal', extra: `<g transform="translate(186 74)">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="7" ry="11" transform="rotate(${a}) translate(0 -9)" fill="#ff8fc7"/>`).join('')}<circle r="6" fill="#ffd34d"/></g>` }),
  dragon: () => `
 <path d="M196 300Q270 310 262 250Q258 232 248 240Q252 286 196 284Z" style="fill:var(--fur)"/>
 ${[248, 258].map((y, i) => `<path d="M${252 - i * 4} ${y - 4}l10 -6 2 12z" style="fill:var(--horn)"/>`).join('')}
 <path d="M100 210Q40 170 52 236Q74 230 100 240Z M200 210Q260 170 248 236Q226 230 200 240Z" style="fill:var(--wing)" stroke="#fff" stroke-width="3"/>
 <ellipse cx="150" cy="292" rx="66" ry="64" style="fill:var(--fur)"/>
 <ellipse cx="150" cy="304" rx="40" ry="44" fill="#fff3d6"/>
 ${[284, 304, 324].map((y) => `<path d="M124 ${y}Q150 ${y + 6} 176 ${y}" stroke="#f0d9a8" stroke-width="3" fill="none"/>`).join('')}
 <ellipse cx="116" cy="352" rx="22" ry="14" style="fill:var(--fur)"/><ellipse cx="184" cy="352" rx="22" ry="14" style="fill:var(--fur)"/>
 <path d="M96 248Q82 268 98 282M204 248Q218 268 202 282" style="stroke:var(--fur)" stroke-width="16" stroke-linecap="round" fill="none"/>
 <path d="M108 82Q100 50 116 40Q118 66 130 80Z M192 82Q200 50 184 40Q182 66 170 80Z" style="fill:var(--horn)"/>
 <ellipse cx="150" cy="148" rx="74" ry="66" style="fill:var(--fur)"/>
 ${[124, 150, 176].map((x, i) => `<path d="M${x - 8} ${86 - (i === 1 ? 4 : 0)}l8 -14 8 14z" style="fill:var(--horn)"/>`).join('')}
 <ellipse cx="150" cy="176" rx="38" ry="24" fill="#fff3d6"/>
 ${animalFace(150, 150, 1.05, '#ff9fb8')}`,
  sheep: () => `
 ${[[100, 230], [130, 206], [170, 206], [200, 230], [210, 270], [190, 306], [150, 316], [110, 306], [90, 270]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="34" style="fill:var(--fur)" stroke="#ddd0f2" stroke-width="3"/>`).join('')}
 <ellipse cx="150" cy="264" rx="74" ry="56" style="fill:var(--fur)"/>
 <rect x="112" y="320" width="18" height="44" rx="9" fill="#8a6f8f"/><rect x="170" y="320" width="18" height="44" rx="9" fill="#8a6f8f"/>
 <ellipse cx="94" cy="148" rx="26" ry="13" transform="rotate(-24 94 148)" fill="#ffd9e8"/><ellipse cx="206" cy="148" rx="26" ry="13" transform="rotate(24 206 148)" fill="#ffd9e8"/>
 <ellipse cx="150" cy="160" rx="54" ry="50" fill="#fff4ec"/>
 ${[[116, 106], [138, 96], [162, 96], [184, 106], [150, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" style="fill:var(--fur)" stroke="#ddd0f2" stroke-width="2"/>`).join('')}
 ${animalFace(150, 162, 0.9, '#ffb3c8')}`,
  penguin: () => `
 <ellipse cx="150" cy="250" rx="86" ry="118" style="fill:var(--fur)"/>
 <ellipse cx="150" cy="276" rx="58" ry="84" fill="#fff"/>
 <path d="M70 230Q40 270 62 300Q80 272 84 250Z M230 230Q260 270 238 300Q220 272 216 250Z" style="fill:var(--fur)"/>
 <ellipse cx="122" cy="366" rx="24" ry="10" fill="#ffb347"/><ellipse cx="178" cy="366" rx="24" ry="10" fill="#ffb347"/>
 <ellipse cx="150" cy="170" rx="56" ry="44" fill="#fff"/>
 ${animalFace(150, 160, 0.9, '#ffb347')}
 <path d="M140 172L150 186L160 172Z" fill="#ffb347"/>
 <path d="M96 214Q150 236 204 214L206 232Q150 256 94 232Z" style="fill:var(--scarf)"/><rect x="176" y="228" width="18" height="44" rx="6" style="fill:var(--scarf)"/>`,
  whale: () => `
 <path d="M52 250Q40 150 150 138Q262 136 262 236Q262 318 160 322Q70 326 52 250Z" style="fill:var(--fur)"/>
 <path d="M256 232Q296 200 292 170Q276 196 252 206Z M256 240Q298 262 290 296Q270 268 252 258Z" style="fill:var(--fur)"/>
 <path d="M70 270Q150 300 238 270Q220 316 154 318Q90 318 70 270Z" fill="#fff" opacity=".85"/>
 ${['#ff8fc7', '#ffd84d', '#7fd3ff', '#b48cff'].map((c, i) => `<path d="M86 ${276 + i * 9}Q150 ${300 + i * 9} 226 ${276 + i * 9}" stroke="${c}" stroke-width="5" fill="none" opacity=".8"/>`).join('')}
 <path d="M150 138Q138 96 120 92M150 138Q150 92 150 80M150 138Q162 96 180 92" stroke="#bfe8ff" stroke-width="8" stroke-linecap="round" fill="none"/>
 <circle cx="120" cy="88" r="8" fill="#bfe8ff"/><circle cx="150" cy="74" r="9" fill="#bfe8ff"/><circle cx="180" cy="88" r="8" fill="#bfe8ff"/>
 ${animalFace(118, 222, 0.95, '#ff9fb8')}`,
  squirrel: () => `
 <path d="M190 330Q282 330 274 220Q268 140 214 150Q254 190 236 250Q222 296 182 300Z" style="fill:var(--fur)"/>
 <path d="M206 300Q262 290 254 220" stroke="#fff" stroke-width="6" opacity=".4" fill="none"/>
 <path d="M110 170Q150 160 190 170L216 320Q150 342 84 320Z" style="fill:var(--cape)"/>
 <ellipse cx="150" cy="274" rx="50" ry="62" style="fill:var(--fur)"/>
 <ellipse cx="150" cy="290" rx="30" ry="40" fill="#fff0dc"/>
 <ellipse cx="124" cy="352" rx="20" ry="12" style="fill:var(--fur)"/><ellipse cx="176" cy="352" rx="20" ry="12" style="fill:var(--fur)"/>
 <path d="M108 240Q90 262 108 282" style="stroke:var(--fur)" stroke-width="15" stroke-linecap="round" fill="none"/>
 <path d="M200 226Q222 216 244 226Q246 258 222 274Q198 258 200 226Z" fill="#e3ecff" stroke="#9fb3e0" stroke-width="4"/>${star(222, 244, 10, 4.5, '#ffd23d')}
 <path d="M106 90L112 50L134 80Z M194 90L188 50L166 80Z" style="fill:var(--fur)"/><path d="M112 82L114 62L126 78Z M188 82L186 62L174 78Z" fill="#ffd0c2"/>
 <ellipse cx="150" cy="140" rx="56" ry="52" style="fill:var(--fur)"/>
 <ellipse cx="150" cy="160" rx="32" ry="24" fill="#fff0dc"/>
 ${animalFace(150, 140, 0.95, '#a0522d')}`,
};
