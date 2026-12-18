// 캐릭터와 꾸미기 아이템 (v1에서 옮김. 4단계에서 데이터 파일로 크게 늘릴 예정)
// 그림은 모두 이 앱을 위해 새로 그린 SVG. 다른 회사 캐릭터를 닮게 그리지 않는다.
import { josa } from '../core/korean';
import { greeting } from '../content/lines';

export type CharId = 'mermaid' | 'unicorn' | 'fairy';

export interface CharDef {
  id: CharId;
  name: string;
  cost: number;
  /** 기본 색 (CSS 변수) */
  colors: Record<string, string>;
  /** 배경 세계 클래스 */
  world: string;
}

export const CHARACTERS: CharDef[] = [
  { id: 'mermaid', name: '인어', cost: 0, world: 'sea', colors: { '--hair': '#c98a4b', '--tail': '#b06ad9', '--top': '#ff8fc7' } },
  { id: 'unicorn', name: '유니콘', cost: 15, world: 'sky', colors: { '--mane': '#ff8fc7', '--horn': '#ffc83d' } },
  { id: 'fairy', name: '눈꽃 요정', cost: 30, world: 'snow', colors: { '--hair': '#b9a0e6', '--dress': '#8fe0d0' } },
];
export const charById = (id: string) => CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
export const charGreeting = (c: CharDef) => greeting(josa(c.name, '이야', '야'));

export interface ItemDef {
  id: string;
  ch: CharId;
  name: string;
  cost: number;
  /** 소품: 그림(public/img/words/<pic>.svg) */
  pic?: string;
  /** 색 바꾸기: 바꿀 CSS 변수와 값 */
  cssVar?: string;
  value?: string;
  /** 색 견본 (무지개처럼 value가 url()일 때) */
  swatch?: string;
}

const RB = 'linear-gradient(#ff7fbf,#ffd36b,#6fd6ff,#b28cff)';

export const ITEMS: ItemDef[] = [
  { id: 'm-crown', ch: 'mermaid', name: '왕관', pic: 'crown', cost: 5 },
  { id: 'm-flower', ch: 'mermaid', name: '꽃 핀', pic: 'hibiscus', cost: 3 },
  { id: 'm-pearl', ch: 'mermaid', name: '진주 목걸이', pic: 'gem', cost: 4 },
  { id: 'm-star', ch: 'mermaid', name: '불가사리 핀', pic: 'star', cost: 3 },
  { id: 'm-wand', ch: 'mermaid', name: '요술봉', pic: 'wand', cost: 5 },
  { id: 'm-fish', ch: 'mermaid', name: '물고기 친구', pic: 'fishbowl', cost: 6 },
  { id: 'm-bub', ch: 'mermaid', name: '물방울', pic: 'bubbles', cost: 2 },
  { id: 'm-t1', ch: 'mermaid', name: '민트 꼬리', cssVar: '--tail', value: '#4fd1b5', cost: 3 },
  { id: 'm-t2', ch: 'mermaid', name: '하늘 꼬리', cssVar: '--tail', value: '#5fb0ff', cost: 3 },
  { id: 'm-t3', ch: 'mermaid', name: '분홍 꼬리', cssVar: '--tail', value: '#ff7fbf', cost: 3 },
  { id: 'm-t4', ch: 'mermaid', name: '무지개 꼬리', cssVar: '--tail', value: 'url(#rbM)', swatch: RB, cost: 6 },
  { id: 'm-h1', ch: 'mermaid', name: '분홍 머리', cssVar: '--hair', value: '#ff9ccf', cost: 3 },
  { id: 'm-h2', ch: 'mermaid', name: '금발 머리', cssVar: '--hair', value: '#ffd36b', cost: 3 },
  { id: 'm-h3', ch: 'mermaid', name: '파란 머리', cssVar: '--hair', value: '#6d8dff', cost: 3 },
  { id: 'm-o1', ch: 'mermaid', name: '노란 옷', cssVar: '--top', value: '#ffd36b', cost: 2 },
  { id: 'u-wing', ch: 'unicorn', name: '날개', pic: 'wing', cost: 6 },
  { id: 'u-crown', ch: 'unicorn', name: '꽃 화관', pic: 'daisy', cost: 4 },
  { id: 'u-bow', ch: 'unicorn', name: '꼬리 리본', pic: 'ribbon', cost: 3 },
  { id: 'u-blank', ch: 'unicorn', name: '하트 담요', pic: 'heart', cost: 4 },
  { id: 'u-spark', ch: 'unicorn', name: '반짝이', pic: 'sparkles', cost: 3 },
  { id: 'u-m1', ch: 'unicorn', name: '무지개 갈기', cssVar: '--mane', value: 'url(#rbU)', swatch: RB, cost: 6 },
  { id: 'u-m2', ch: 'unicorn', name: '보라 갈기', cssVar: '--mane', value: '#a98bff', cost: 3 },
  { id: 'u-m3', ch: 'unicorn', name: '하늘 갈기', cssVar: '--mane', value: '#6fc6ff', cost: 3 },
  { id: 'u-h1', ch: 'unicorn', name: '분홍 뿔', cssVar: '--horn', value: '#ff9ccf', cost: 2 },
  { id: 'f-tiara', ch: 'fairy', name: '눈꽃 왕관', pic: 'snowflake', cost: 4 },
  { id: 'f-wand', ch: 'fairy', name: '별 요술봉', pic: 'glowstar', cost: 4 },
  { id: 'f-scarf', ch: 'fairy', name: '목도리', pic: 'scarf', cost: 3 },
  { id: 'f-muff', ch: 'fairy', name: '귀마개', pic: 'earmuffs', cost: 3 },
  { id: 'f-bunny', ch: 'fairy', name: '눈토끼 친구', pic: 'bunny', cost: 6 },
  { id: 'f-snow', ch: 'fairy', name: '눈 내리기', pic: 'snowcloud', cost: 2 },
  { id: 'f-d1', ch: 'fairy', name: '분홍 드레스', cssVar: '--dress', value: '#ffa8cf', cost: 3 },
  { id: 'f-d2', ch: 'fairy', name: '하늘 드레스', cssVar: '--dress', value: '#9fd0ff', cost: 3 },
  { id: 'f-d3', ch: 'fairy', name: '노란 드레스', cssVar: '--dress', value: '#ffe08a', cost: 3 },
  { id: 'f-h1', ch: 'fairy', name: '갈색 머리', cssVar: '--hair', value: '#a8754a', cost: 3 },
  { id: 'f-h2', ch: 'fairy', name: '분홍 머리', cssVar: '--hair', value: '#ff9ccf', cost: 3 },
];
export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

/* ---------------- 그림 (SVG 문자열) ---------------- */

export const starPoints = (cx: number, cy: number, R: number, r: number, n = 5) => {
  const p: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2, q = i % 2 ? r : R;
    p.push((cx + Math.cos(a) * q).toFixed(1) + ',' + (cy + Math.sin(a) * q).toFixed(1));
  }
  return p.join(' ');
};
const rbDef = (id: string) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7fbf"/><stop offset=".35" stop-color="#ffd36b"/><stop offset=".7" stop-color="#6fd6ff"/><stop offset="1" stop-color="#b28cff"/></linearGradient></defs>`;
const face = (x: number, y: number) =>
  `<ellipse cx="${x - 16}" cy="${y + 4}" rx="6" ry="8" fill="#2b2452"/><ellipse cx="${x + 16}" cy="${y + 4}" rx="6" ry="8" fill="#2b2452"/><circle cx="${x - 14}" cy="${y + 1}" r="2.4" fill="#fff"/><circle cx="${x + 18}" cy="${y + 1}" r="2.4" fill="#fff"/><circle cx="${x - 26}" cy="${y + 18}" r="7" fill="#ff8fb1" opacity=".55"/><circle cx="${x + 26}" cy="${y + 18}" r="7" fill="#ff8fb1" opacity=".55"/><path d="M${x - 9} ${y + 21}Q${x} ${y + 30} ${x + 9} ${y + 21}" stroke="#d2557a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const flower = (x: number, y: number, s = 1, col = '#ff5c8a') =>
  `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="7" ry="11" transform="rotate(${a}) translate(0 -9)" fill="${col}"/>`).join('')}<circle r="6" fill="#ffd34d"/></g>`;
const wand = (x: number, y: number) =>
  `<path d="M${x} ${y}L${x + 34} ${y - 62}" stroke="#c9a2ff" stroke-width="5" stroke-linecap="round"/><polygon points="${starPoints(x + 36, y - 68, 17, 7)}" fill="#ffd36b" stroke="#f0a800" stroke-width="2" stroke-linejoin="round"/>`;
const flake = (x: number, y: number, r: number, w: number) =>
  `<g transform="translate(${x} ${y})" stroke-linecap="round">${[0, 60, 120].map((a) => `<line x1="-${r}" y1="0" x2="${r}" y2="0" transform="rotate(${a})" stroke="#7cc7ff" stroke-width="${w + 2}"/>`).join('')}${[0, 60, 120].map((a) => `<line x1="-${r}" y1="0" x2="${r}" y2="0" transform="rotate(${a})" stroke="#fff" stroke-width="${w}"/>`).join('')}</g>`;

type Has = (id: string) => boolean;
const DRAW: Record<CharId, (h: Has) => string> = {
  mermaid: (h) => `${rbDef('rbM')}
 ${h('m-bub') ? [[60, 80, 11], [38, 150, 7], [250, 60, 13], [264, 140, 8], [64, 226, 6], [248, 250, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="2"/>`).join('') : ''}
 <path d="M100 100Q96 58 150 52Q204 58 200 100Q214 170 202 236Q186 252 172 238L128 238Q114 252 98 236Q86 170 100 100Z" style="fill:var(--hair)"/>
 <path d="M112 212Q100 292 138 346L162 346Q200 292 188 212Z" style="fill:var(--tail)"/>
 <path d="M150 336Q110 350 90 394Q132 390 150 362Q168 390 210 394Q190 350 150 336Z" style="fill:var(--tail)"/>
 <path d="M124 248q8 9 16 0M140 248q8 9 16 0M156 248q8 9 16 0M132 274q8 9 16 0M148 274q8 9 16 0M140 300q8 9 16 0" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>
 <path d="M124 162Q98 190 110 222M176 162Q202 190 190 222" stroke="#ffd9c2" stroke-width="15" stroke-linecap="round" fill="none"/>
 <path d="M122 150Q150 140 178 150L188 218Q150 230 112 218Z" fill="#ffd9c2"/>
 <path d="M117 166Q150 158 183 166L185 190Q150 199 115 190Z" style="fill:var(--top)"/>
 <rect x="140" y="128" width="20" height="26" fill="#ffd9c2"/>
 <circle cx="150" cy="100" r="42" fill="#ffe1cc"/>
 <path d="M108 98Q110 56 150 56Q190 56 192 98Q176 78 160 84Q150 70 140 84Q124 78 108 98Z" style="fill:var(--hair)"/>
 ${face(150, 100)}
 ${h('m-pearl') ? Array.from({ length: 9 }, (_, k) => { const x = 126 + k * 6; return `<circle cx="${x}" cy="${(150 + Math.pow(x - 150, 2) / 70).toFixed(1)}" r="3.4" fill="#fff" stroke="#e2d8f5"/>`; }).join('') : ''}
 ${h('m-crown') ? `<path d="M124 64L128 38L140 54L150 32L160 54L172 38L176 64Z" fill="#ffc83d" stroke="#e0a21a" stroke-width="2" stroke-linejoin="round"/><circle cx="150" cy="46" r="4" fill="#ff5c8a"/>` : ''}
 ${h('m-flower') ? flower(192, 80) : ''}
 ${h('m-star') ? `<polygon points="${starPoints(110, 84, 13, 6)}" fill="#ff9f6b" stroke="#e0703a" stroke-width="2" stroke-linejoin="round"/>` : ''}
 ${h('m-wand') ? wand(190, 222) : ''}
 ${h('m-fish') ? `<g transform="translate(214 300) scale(1.25)"><path d="M6 20Q22 2 42 14L56 4L53 20L56 36L42 26Q22 38 6 20Z" fill="#ff9f43"/><path d="M30 11L35 20L30 29" stroke="#fff" stroke-width="3" fill="none"/><circle cx="16" cy="17" r="3.2" fill="#2b2452"/></g>` : ''}`,
  unicorn: (h) => `${rbDef('rbU')}
 ${h('u-spark') ? [[40, 60, 10], [260, 70, 13], [250, 190, 8], [30, 250, 9], [280, 330, 10], [150, 50, 7]].map(([x, y, r]) => `<polygon points="${starPoints(x, y, r, r * 0.42, 4)}" fill="#fff6b3" stroke="#ffc83d" stroke-width="2" stroke-linejoin="round"/>`).join('') : ''}
 <path d="M228 248Q290 236 282 302Q272 344 238 332Q262 300 226 274Z" style="fill:var(--mane)"/>
 ${h('u-bow') ? `<g transform="translate(244 262)"><path d="M0 0L-17 -11L-17 11Z M0 0L17 -11L17 11Z" fill="#ff5c8a"/><circle r="5" fill="#e83a6e"/></g>` : ''}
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
 <path d="M54 180Q63 187 72 180" stroke="#d2557a" stroke-width="3" fill="none" stroke-linecap="round"/>
 ${h('u-blank') ? `<path d="M140 222Q172 210 204 222L208 262Q172 274 136 262Z" fill="#ff7aa2"/><path d="M172 252C162 240 150 250 160 260L172 270L184 260C194 250 182 240 172 252Z" fill="#fff"/>` : ''}
 ${h('u-wing') ? `<path d="M176 226Q196 150 262 160Q242 186 254 200Q226 200 222 214Q204 210 200 232Z" fill="#ffd0e6" stroke="#ff9ccf" stroke-width="3" stroke-linejoin="round"/>` : ''}
 ${h('u-crown') ? ([[72, 124, '#ff5c8a'], [88, 113, '#ffb62e'], [106, 108, '#9b7ff0'], [124, 113, '#4fc0d8']] as [number, number, string][]).map(([x, y, c]) => flower(x, y, 0.55, c)).join('') : ''}`,
  fairy: (h) => `
 ${h('f-snow') ? [[30, 40], [80, 90], [260, 50], [230, 120], [40, 200], [270, 230], [60, 320], [250, 370], [150, 30], [20, 380]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity=".9"/>`).join('') : ''}
 <ellipse cx="108" cy="196" rx="42" ry="70" transform="rotate(-28 108 196)" fill="#e2f5ff" fill-opacity=".85" stroke="#9fd8ff" stroke-width="3"/>
 <ellipse cx="192" cy="196" rx="42" ry="70" transform="rotate(28 192 196)" fill="#e2f5ff" fill-opacity=".85" stroke="#9fd8ff" stroke-width="3"/>
 <rect x="132" y="300" width="14" height="62" rx="7" fill="#ffd9c2"/><rect x="154" y="300" width="14" height="62" rx="7" fill="#ffd9c2"/>
 <ellipse cx="137" cy="364" rx="14" ry="8" fill="#9b7ff0"/><ellipse cx="163" cy="364" rx="14" ry="8" fill="#9b7ff0"/>
 <path d="M130 172Q104 204 112 236M170 172Q196 204 188 236" stroke="#ffd9c2" stroke-width="13" stroke-linecap="round" fill="none"/>
 <path d="M128 160Q150 152 172 160L216 312Q150 336 84 312Z" style="fill:var(--dress)"/>
 <path d="M122 196Q150 204 178 196" stroke="#fff" stroke-width="5" fill="none" stroke-opacity=".8"/>
 ${[[120, 250], [150, 280], [180, 240], [110, 298], [190, 298], [150, 226]].map(([x, y]) => flake(x, y, 6, 1.6)).join('')}
 <rect x="141" y="132" width="18" height="26" fill="#ffd9c2"/>
 <path d="M102 112Q100 56 150 54Q200 56 198 112L200 152Q176 162 150 158Q124 162 100 152Z" style="fill:var(--hair)"/>
 <circle cx="150" cy="106" r="40" fill="#ffe1cc"/>
 <path d="M110 104Q114 64 150 64Q186 64 190 104Q172 88 154 94Q140 84 128 96Q118 94 110 104Z" style="fill:var(--hair)"/>
 ${face(150, 106)}
 ${h('f-muff') ? `<path d="M106 108Q106 48 150 46Q194 48 194 108" stroke="#ff9ccf" stroke-width="6" fill="none"/><circle cx="104" cy="112" r="15" fill="#fff" stroke="#ffc1dc" stroke-width="4"/><circle cx="196" cy="112" r="15" fill="#fff" stroke="#ffc1dc" stroke-width="4"/>` : ''}
 ${h('f-tiara') ? flake(150, 50, 16, 3.5) : ''}
 ${h('f-scarf') ? `<path d="M130 150Q150 162 170 150L172 164Q150 176 128 164Z" fill="#ff7aa2"/><rect x="158" y="162" width="11" height="34" rx="4" fill="#ff7aa2"/>` : ''}
 ${h('f-wand') ? wand(186, 236) : ''}
 ${h('f-bunny') ? `<g transform="translate(240 334)"><ellipse cx="-6" cy="-28" rx="5" ry="14" fill="#fff" stroke="#d6def0" stroke-width="2"/><ellipse cx="6" cy="-28" rx="5" ry="14" fill="#fff" stroke="#d6def0" stroke-width="2"/><ellipse cx="0" cy="18" rx="22" ry="18" fill="#fff" stroke="#d6def0" stroke-width="2"/><circle cx="0" cy="-6" r="14" fill="#fff" stroke="#d6def0" stroke-width="2"/><circle cx="-5" cy="-8" r="2" fill="#2b2452"/><circle cx="5" cy="-8" r="2" fill="#2b2452"/><circle cx="0" cy="-3" r="2" fill="#ff8fb1"/></g>` : ''}`,
};

export interface Outfit { acc: string[]; col: Record<string, string> }

/** 캐릭터 그림 속 내용(SVG 안쪽)과 색 변수 */
export function drawCharacter(ch: CharId, outfit: Outfit): { inner: string; style: string } {
  const has = (id: string) => outfit.acc.includes(id);
  const vars: Record<string, string> = { ...charById(ch).colors };
  for (const [v, id] of Object.entries(outfit.col)) {
    const it = itemById(id);
    if (it?.value) vars[v] = it.value;
  }
  return { inner: DRAW[ch](has), style: Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';') };
}
