// v1에서 옮긴 숫자 놀이 7가지를 새 놀이 형식으로: 배우기, 풍선, 세어 보기, 다음 수, 말하기, 따라 쓰기, 듣고 쓰기
import { useState } from 'preact/hooks';
import { say } from '../../core/audio';
import { heardNumber, native, placeText, sino } from '../../core/korean';
import { pick } from '../../core/random';
import { micTolerance } from '../../core/listen';
import { LINES } from '../../content/lines';
import { Blocks, numChoices, Pond } from '../../play/numbers-helpers';
import { Cards, ChoiceQ, Round, SpeakQ, WriteQ } from '../../play/kit';
import { StrokeQ } from '../../play/writing/StrokeQ';
import { numsFor, Things, type GameProps } from './common';

export function Learn(p: GameProps) {
  const lv = p.lv;
  const list = lv.learn ?? Array.from({ length: lv.hi - lv.lo + 1 }, (_, i) => lv.lo + i);
  const chips = list.length > 12 ? list.map((n, i) => [String(n), i] as [string, number]).filter(([n], i) => +n % 10 === 0 || i === 0) : undefined;
  return (
    <Cards list={list} chips={chips} playKey={p.playKey} back={p.back} onFinish={p.onFinish} toMap={p.toMap}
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

type R = Pick<GameProps, 'playKey' | 'back' | 'again' | 'onFinish' | 'toMap'>;
const roundProps = (p: GameProps): R => ({ playKey: p.playKey, back: p.back, again: p.again, onFinish: p.onFinish, toMap: p.toMap });

export function Bubble(p: GameProps) {
  const { lv } = p;
  return <Round {...roundProps(p)} qs={numsFor(lv, p.count)} itemKey={(n) => `num:${n}`}
    render={(n, done) => (
      <ChoiceQ prompt="잘 듣고 찾아 봐!" cls="bubbles" speak={() => say(sino(n), LINES.whereIs)} reveal={() => say(sino(n), LINES.hereItIs)}
        choices={numChoices(n, lv.lo, lv.hi).map((v) => ({ v, label: v }))} answer={n} done={done} />
    )} />;
}

export function Count(p: GameProps) {
  const { lv } = p;
  const [obj] = useState(() => pick(p.theme.objs));
  return <Round {...roundProps(p)} qs={numsFor(lv, p.count)} itemKey={(n) => `num:${n}`}
    render={(n, done) => (
      <ChoiceQ
        prompt={n <= 20 ? '몇 개일까? 하나씩 세어 봐!' : '모두 몇일까?'}
        visual={n <= 20 ? <Things n={n} pic={obj} size="md" /> : (
          <><Blocks n={n} /><div class="sub">{n >= 100 ? '분홍 판은 백, ' : ''}파란 막대는 십, 노란 칸은 하나</div></>
        )}
        speak={() => say(n <= 20 ? LINES.howMany : LINES.countBlocks)}
        reveal={() => say(LINES.answerIs, sino(n))}
        choices={numChoices(n, lv.lo, lv.hi, 3).map((v) => ({ v, label: v }))} answer={n} done={done} />
    )} />;
}

export function Next(p: GameProps) {
  const { lv } = p;
  return <Round {...roundProps(p)} qs={numsFor(lv, p.count, (n) => n >= Math.max(lv.lo, 3))} itemKey={(n) => `num:${n}`}
    render={(n, done) => (
      <ChoiceQ prompt="다음에 오는 수는?"
        visual={<div class="seq"><span>{n - 2}</span><span>{n - 1}</span><span class="q">?</span></div>}
        speak={() => say(sino(n - 2), sino(n - 1), LINES.whatsNext)}
        reveal={() => say(sino(n - 1), LINES.nextIs, sino(n))}
        choices={numChoices(n, lv.lo, lv.hi, 3).map((v) => ({ v, label: v }))} answer={n} done={done} />
    )} />;
}

export function Speak(p: GameProps) {
  return <Round {...roundProps(p)} qs={numsFor(p.lv, p.count)} itemKey={(n) => `say:${n}`}
    render={(n, done) => (
      <SpeakQ show={<><div class="qtext">이 수를 읽어 볼까?</div><div class="big">{n}</div></>} lang="ko-KR"
        ok={(a) => heardNumber(a, n, micTolerance())} hear={() => say(sino(n))} done={done} />
    )} />;
}

export function Trace(p: GameProps) {
  return <Round {...roundProps(p)} qs={numsFor(p.lv, p.count)} itemKey={(n) => `write:${n}`}
    render={(n, done) => <WriteQ prompt={`${n} 따라 쓰기`} speak={() => say(sino(n), LINES.traceIt)} chars={String(n).split('')} guide={0.32} mode="trace" done={done} />} />;
}

/** 순서대로 쓰기: 획을 하나씩 순서·방향대로 따라 쓴다 (틀림 없음). 다 쓰면 수를 한 번 더 읽어 준다 */
export function Stroke(p: GameProps) {
  return <Round {...roundProps(p)} qs={numsFor(p.lv, p.count)} itemKey={(n) => `write:${n}`}
    render={(n, done) => <StrokeQ prompt={`${n} 순서대로 쓰기`} speak={() => say(sino(n), LINES.strokeIt)} chars={String(n).split('')} after={() => say(sino(n))} done={done} />} />;
}

export function Dict(p: GameProps) {
  return <Round {...roundProps(p)} qs={numsFor(p.lv, p.count)} itemKey={(n) => `write:${n}`}
    render={(n, done) => <WriteQ prompt="잘 듣고 써 봐!" speak={() => say(sino(n), LINES.writeIt)} chars={String(n).split('')} guide={0} mode="digit" done={done} />} />;
}

