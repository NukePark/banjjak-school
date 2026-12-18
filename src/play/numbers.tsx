// 숫자 나라: 단계 고르기 + 놀이 7가지 (v1에서 옮김)
import { say } from '../core/audio';
import { sino, native, placeText, heardNumber } from '../core/korean';
import { randInt, shuffle } from '../core/random';
import { mutate, state } from '../core/store';
import { micTolerance } from '../core/listen';
import { LINES } from '../content/lines';
import { NUM_LEVELS, UNLOCK_PLAYS, type NumLevel } from '../content/numbers';
import { BackButton } from '../ui/bits';
import { goHome, goWorld, play } from '../ui/router';
import { toast } from '../ui/fx';
import { Cards, ChoiceQ, Round, SpeakQ, WriteQ, type Done } from './kit';

export const NUM_ACTS = [
  { k: 'learn', t: '배우기', d: '수를 보고 들어요', c: '#2fb3c6' },
  { k: 'bubble', t: '풍선 터뜨리기', d: '듣고 맞는 수 찾기', c: '#ff5c8a' },
  { k: 'count', t: '세어 보기', d: '몇 개인지 세기', c: '#f0a800' },
  { k: 'next', t: '다음 수는?', d: '순서 맞히기', c: '#8d6ff0' },
  { k: 'speak', t: '보고 말하기', d: '수를 소리 내 읽기', c: '#33c597' },
  { k: 'trace', t: '따라 쓰기', d: '점선 따라 쓰기', c: '#ff6f9c' },
  { k: 'dict', t: '듣고 쓰기', d: '불러 주는 수 쓰기', c: '#1d7a93' },
];

const levelDoneKey = (n: number) => 'numL' + n;
export const levelOpen = (n: number) =>
  state.value.settings.unlockAll || n <= 5 || (state.value.done[levelDoneKey(n - 1)] || 0) >= UNLOCK_PLAYS;

/* ---------- 그림 ---------- */

const FISH_COLORS = ['#ff9f43', '#ff6f9c', '#5fb0ff', '#9b7ff0', '#33c597'];
const Fish = ({ c }: { c: string }) => (
  <svg class="fish" viewBox="0 0 60 40" aria-hidden="true">
    <path d="M6 20Q22 2 42 14L56 4L53 20L56 36L42 26Q22 38 6 20Z" fill={c} />
    <path d="M30 11L35 20L30 29" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7" />
    <circle cx="16" cy="17" r="3.2" fill="#2b2452" />
    <circle cx="17" cy="16" r="1" fill="#fff" />
  </svg>
);
/** 물고기 n마리 (5마리씩 색을 바꿔 세기 쉽게) */
export const Pond = ({ n }: { n: number }) => (
  <div class="pond" aria-label={`물고기 ${n}마리`}>
    {Array.from({ length: n }, (_, k) => <Fish key={k} c={FISH_COLORS[Math.floor(k / 5) % 5]} />)}
  </div>
);

/** 백 판·십 막대·낱개 블록 */
export function Blocks({ n }: { n: number }) {
  const c = 14, h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
  const rects: preact.JSX.Element[] = [];
  let x = 0, key = 0;
  const cell = (px: number, py: number, col: string) => rects.push(<rect key={key++} x={px} y={py} width={c - 2} height={c - 2} rx="3" fill={col} />);
  for (let k = 0; k < h; k++) { for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) cell(x + i * c, j * c, '#ff8fb1'); x += 10 * c + 14; }
  for (let k = 0; k < t; k++) { for (let j = 0; j < 10; j++) cell(x, j * c, '#4fc0d8'); x += c + 8; }
  if (o) { for (let j = 0; j < o; j++) cell(x, (9 - j) * c, '#ffc83d'); x += c; }
  return (
    <svg class="blocks" viewBox={`-4 -4 ${Math.max(x, c) + 8} ${10 * c + 8}`} aria-label={placeText(n)}>
      {rects}
    </svg>
  );
}

/** 헷갈리기 쉬운 보기 (±1, ±10, 자리 바꾼 수) */
export function numChoices(n: number, lo: number, hi: number, k = 4): number[] {
  const set = new Set([n]);
  const rev = n >= 10 && n < 100 && n % 10 ? (n % 10) * 10 + Math.floor(n / 10) : -1;
  for (const c of shuffle([n + 1, n - 1, n + 10, n - 10, rev, n + 2, n - 2, n + 100, n - 100])) {
    if (set.size >= k) break;
    if (c > 0 && c !== n && c >= lo - 10 && c <= hi + 10 && c < 1000) set.add(c);
  }
  let g = 0;
  while (set.size < k && g++ < 200) set.add(randInt(lo, hi));
  return shuffle([...set]);
}

/* ---------- 숫자 나라 첫 화면 ---------- */

export function NumWorld() {
  const s = state.value;
  const lv = NUM_LEVELS.find((l) => l.n === s.numLv) ?? NUM_LEVELS[0];
  return (
    <>
      <div class="wtitle">
        <BackButton onClick={goHome} />
        <h2>숫자 나라</h2>
      </div>
      <div class="levels">
        {NUM_LEVELS.map((l) => {
          const open = levelOpen(l.n);
          return (
            <button
              key={l.n}
              class={`lv ${l.n === lv.n ? 'on' : ''} ${open ? '' : 'lock'}`}
              onClick={() => {
                if (!open) {
                  toast(`${l.n - 1}단계 놀이를 ${UNLOCK_PLAYS}번 하면 열려요`);
                  say(LINES.locked);
                  return;
                }
                mutate((st) => (st.numLv = l.n));
              }}
            >
              {open ? '' : '🔒 '}
              {l.n}단계
              <small>{l.name}</small>
            </button>
          );
        })}
      </div>
      <p class="lvnote">{lv.note}</p>
      <div class="acts">
        {NUM_ACTS.map((a) => (
          <button key={a.k} class="act" style={`--c:${a.c}`} onClick={() => play('num', a.k, lv.n)}>
            <b>{a.t}</b>
            <small>{a.d}</small>
            <span class="cnt">{'★'.repeat(Math.min(5, s.done[`num-${lv.n}-${a.k}`] || 0))}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- 놀이 ---------- */

export function NumPlay({ act, lvN }: { act: string; lvN: number }) {
  const lv: NumLevel = NUM_LEVELS.find((l) => l.n === lvN) ?? NUM_LEVELS[0];
  const back = () => goWorld('num');
  const again = () => play('num', act, lv.n);
  const playKey = `num-${lv.n}-${act}`;
  const onFinish = () => mutate((s) => (s.done[levelDoneKey(lv.n)] = (s.done[levelDoneKey(lv.n)] || 0) + 1));

  if (act === 'learn') {
    const list = lv.learn ?? Array.from({ length: lv.hi - lv.lo + 1 }, (_, i) => lv.lo + i);
    const chips = list.length > 12
      ? list.map((n, i) => [String(n), i] as [string, number]).filter(([n], i) => +n % 10 === 0 || i === 0)
      : undefined;
    return (
      <Cards
        list={list}
        chips={chips}
        playKey={playKey}
        back={back}
        onFinish={onFinish}
        card={(n) => ({
          body: (
            <>
              <div class="big">{n}</div>
              <div class="read">{sino(n)}{n < 100 ? ` · ${native(n)}` : ''}</div>
              {n <= 20 ? <Pond n={n} /> : <Blocks n={n} />}
              <div class="sub">{placeText(n)}</div>
              {n === 100 && <div class="sub">십 묶음이 열 개 모이면 백!</div>}
            </>
          ),
          speak: () => (n < 100 ? say(sino(n), native(n)) : say(sino(n))),
        })}
      />
    );
  }

  const pickN = () => (lv.n === 5 && Math.random() < 0.35 ? 100 : randInt(lv.lo, lv.hi));
  const ns: number[] = [];
  let g = 0;
  while (ns.length < 5 && g++ < 100) {
    const n = act === 'next' ? randInt(Math.max(lv.lo, 3), lv.hi) : pickN();
    if (!ns.includes(n)) ns.push(n);
  }

  const renders: Record<string, (n: number, done: Done) => preact.JSX.Element> = {
    bubble: (n, done) => (
      <ChoiceQ
        prompt="잘 듣고 찾아 봐!"
        cls="bubbles"
        speak={() => say(sino(n), LINES.whereIs)}
        reveal={() => say(sino(n), LINES.hereItIs)}
        choices={numChoices(n, lv.lo, lv.hi).map((v) => ({ v, label: v }))}
        answer={n}
        done={done}
      />
    ),
    count: (n, done) => (
      <ChoiceQ
        prompt={n <= 20 ? '물고기가 몇 마리일까?' : '모두 몇일까?'}
        visual={n <= 20 ? <Pond n={n} /> : (
          <>
            <Blocks n={n} />
            <div class="sub">{n >= 100 ? '분홍 판은 백, ' : ''}파란 막대는 십, 노란 칸은 하나</div>
          </>
        )}
        speak={() => say(n <= 20 ? LINES.countFish : LINES.countBlocks)}
        reveal={() => say(LINES.answerIs, sino(n))}
        choices={numChoices(n, lv.lo, lv.hi, 3).map((v) => ({ v, label: v }))}
        answer={n}
        done={done}
      />
    ),
    next: (n, done) => (
      <ChoiceQ
        prompt="다음에 오는 수는?"
        visual={<div class="seq"><span>{n - 2}</span><span>{n - 1}</span><span class="q">?</span></div>}
        speak={() => say(sino(n - 2), sino(n - 1), LINES.whatsNext)}
        reveal={() => say(sino(n - 1), LINES.nextIs, sino(n))}
        choices={numChoices(n, lv.lo, lv.hi, 3).map((v) => ({ v, label: v }))}
        answer={n}
        done={done}
      />
    ),
    speak: (n, done) => (
      <SpeakQ
        show={<><div class="qtext">이 수를 읽어 볼까?</div><div class="big">{n}</div></>}
        lang="ko-KR"
        ok={(a) => heardNumber(a, n, micTolerance())}
        hear={() => say(sino(n))}
        done={done}
      />
    ),
    trace: (n, done) => (
      <WriteQ prompt={`${n} 따라 쓰기`} speak={() => say(sino(n), LINES.traceIt)} chars={String(n).split('')} guide={0.32} mode="trace" done={done} />
    ),
    dict: (n, done) => (
      <WriteQ prompt="잘 듣고 써 봐!" speak={() => say(sino(n), LINES.writeIt)} chars={String(n).split('')} guide={0} mode="digit" done={done} />
    ),
  };
  const render = renders[act] ?? renders.bubble;
  return <Round playKey={playKey} qs={ns} render={render} itemKey={(n) => `num:${n}`} back={back} again={again} onFinish={onFinish} />;
}
