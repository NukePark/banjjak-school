// ABC 노래: 알파벳 스물여섯 글자를 가락에 맞춰 하나씩 읽어 준다. 틀릴 일이 없는 "듣고 보기" 놀이.
// 글자를 누르면 노래를 멈추고 그 글자와 낱말·그림을 보여 준다.
// 가락은 "반짝반짝 작은 별"(저작권이 끝난 옛 프랑스 가락)에 글자를 한 음에 하나씩 얹었다. 한 줄에 일곱 글자.
import { useEffect, useRef, useState } from 'preact/hooks';
import { hush, say, sfx } from '../../core/audio';
import { playNote, stopAll } from '../../core/synth';
import { addStars, recordPlay } from '../../core/store';
import { LINES } from '../../content/lines';
import { LETTER_SYMS, LOWER_SYMS } from '../../content/sym';
import { Buddy } from '../../play/kit';
import { BackButton, Pic } from '../../ui/bits';
import { confetti, toast } from '../../ui/fx';
import { IconPlay } from '../../ui/icons';
import type { SymProps } from './common';

/** 글자마다 내는 음 (가운데 도에서 반음 수): 도도솔솔라라솔 / 파파미미레레도 / 솔솔파파미미레 / 솔솔파파미 */
const TUNE = [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0, 7, 7, 5, 5, 4, 4, 2, 7, 7, 5, 5, 4];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** 다 들었다고 할 만큼 눌러 본 글자 수 (노래를 끝까지 듣지 않아도 넘어갈 수 있게) */
const ENOUGH = 5;

export function SymAbc(p: SymProps) {
  const { lv } = p;
  const all = lv.lower ? LOWER_SYMS : LETTER_SYMS;
  const mine = new Set(lv.syms.map((s) => s.text));
  const [cur, setCur] = useState(-1);
  const [singing, setSinging] = useState(false);
  const [ready, setReady] = useState(false);
  const run = useRef(0);
  const tapped = useRef(new Set<number>());
  const finished = useRef(false);

  const sing = async () => {
    const id = ++run.current;
    setSinging(true);
    for (let i = 0; i < all.length; i++) {
      if (run.current !== id) return;
      setCur(i);
      playNote('xylo', TUNE[i]);
      const t0 = Date.now();
      await say(...all[i].say);
      if (run.current !== id) return;
      // 글자마다 걸리는 시간을 고르게 (말이 짧은 글자는 조금 쉬었다가)
      await wait(Math.max(140, 640 - (Date.now() - t0)));
    }
    if (run.current !== id) return;
    playNote('xylo', 2);
    playNote('xylo', 0, 0.3);
    setSinging(false);
    setReady(true);
    confetti(20);
    say(LINES.abcDone);
  };
  useEffect(() => {
    let alive = true;
    say(LINES.abcIntro).then(() => wait(300)).then(() => { if (alive && !run.current) sing(); });
    return () => { alive = false; run.current++; hush(); stopAll(); };
  }, []);

  const tap = (i: number) => {
    run.current++; // 노래는 멈춘다
    setSinging(false);
    setCur(i);
    playNote('xylo', TUNE[i]);
    const s = all[i];
    say(...s.say, ...(s.wordSay ?? []));
    tapped.current.add(i);
    if (tapped.current.size >= ENOUGH) setReady(true);
  };
  const finish = () => {
    if (!finished.current) {
      finished.current = true;
      addStars(2);
      recordPlay(p.playKey);
      p.onFinish?.();
      toast('잘 들었어! ⭐+2');
      confetti();
      sfx.win();
    }
    (p.toMap ?? p.back)();
  };

  const now = cur >= 0 ? all[cur] : null;
  return (
    <>
      <div class="ptop">
        <BackButton onClick={p.back} />
        <div class="prog">A B C</div>
        <Buddy />
      </div>
      <div class="stage abc">
        <div class="abc-now" aria-live="polite">
          {now ? (
            <>
              <div class="bigl" key={cur}>{now.pair ? `${now.pair} ${now.text}` : now.text}</div>
              {now.pic && <Pic photo id={now.pic} size="lg" alt="" />}
              {now.word && <div class="word lt"><span class="hl">{lv.lower ? now.word[0] : now.word[0].toUpperCase()}</span>{now.word.slice(1)}</div>}
            </>
          ) : <div class="abc-wait"><Pic id="notes" size="lg" /></div>}
        </div>
        <div class="abc-side">
          <div class="abcboard">
            {all.map((s, i) => (
              <button key={s.key} class={`abc-cell lt ${mine.has(s.text) ? 'mine' : ''} ${i === cur ? 'on' : ''}`} data-letter={s.text} aria-label={s.text} onClick={() => tap(i)}>{s.text}</button>
            ))}
          </div>
          <div class="row">
            <button class="btn soft" disabled={singing} onClick={() => { sfx.pop(); sing(); }}><IconPlay /> 노래 듣기</button>
            {ready && <button class="btn go" onClick={finish}>다 들었어!</button>}
          </div>
        </div>
      </div>
    </>
  );
}
