// 한글 나라의 자유 놀이 두 가지: 글자 만들기(자음 + 모음을 마음대로 눌러 보기), 내 이름 쓰기
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx } from '../core/audio';
import { nameCall } from '../core/name';
import { addStars, recordPlay, state } from '../core/store';
import { LINES } from '../content/lines';
import { CONSONANTS, VOWELS, syllable } from '../content/hangul';
import type { SymProps } from '../games/sym/common';
import { BackButton } from '../ui/bits';
import { toast } from '../ui/fx';
import { Round, WriteQ } from './kit';

/** 이름 쓰기에 쓸 글자 (부모 설정의 "이름 쓰기 글자", 없으면 부르는 이름) */
export const writeNameChars = () =>
  [...(state.value.profile.writeName || state.value.profile.name || '').replace(/\s/g, '')].slice(0, 4);

/* ---------- 내 이름 쓰기 ---------- */

export function NameWrite(p: SymProps) {
  const nm = writeNameChars();
  if (!nm.length) {
    return (
      <div class="stage">
        <div class="qtext">부모 설정(오른쪽 위 톱니바퀴)에서 이름을 넣어 주세요.</div>
        <button class="btn go" onClick={p.back}>돌아가기</button>
      </div>
    );
  }
  // 점선이 점점 흐려진다
  const gs = [0.4, 0.3, 0.2, 0.12, 0.06];
  return (
    <Round playKey={p.playKey} qs={gs} back={p.back} again={p.again} onFinish={p.onFinish}
      render={(gv, done) => (
        <WriteQ
          prompt={gv >= 0.3 ? '이름을 따라 써 봐!' : gv >= 0.12 ? '점선이 흐려졌어!' : '거의 혼자 써 봐!'}
          speak={() => (gv >= 0.3 ? say(...nameCall(), LINES.traceName) : say(gv >= 0.12 ? LINES.nameFading : LINES.nameAlone))}
          chars={nm} guide={gv} mode="trace" done={done}
        />
      )}
    />
  );
}

/* ---------- 글자 만들기 ---------- */

export function Builder(p: SymProps) {
  const [c, setC] = useState<number | null>(null);
  const [v, setV] = useState<number | null>(null);
  const made = useRef(new Set<string>());
  const awarded = useRef(0);
  const s = c != null && v != null ? syllable(c, v) : '';
  useEffect(() => { say(LINES.pickJamo); }, []);

  const got = (cc: number | null, vv: number | null) => {
    if (cc == null || vv == null) return;
    made.current.add(syllable(cc, vv));
    if (made.current.size >= (awarded.current + 1) * 5 && awarded.current < 4) {
      awarded.current++;
      addStars(1);
      toast('글자 5개 만들었어! ⭐+1');
      if (awarded.current === 1) { recordPlay(p.playKey); p.onFinish(); }
    }
  };
  const pickC = (i: number) => {
    setC(i);
    sfx.pop();
    if (v != null) say(CONSONANTS[i].name, syllable(i, v));
    else say(CONSONANTS[i].name);
    got(i, v);
  };
  const pickV = (i: number) => {
    setV(i);
    sfx.pop();
    if (c != null) say(VOWELS[i].name, syllable(c, i));
    else say(VOWELS[i].name);
    got(c, i);
  };

  return (
    <>
      <div class="ptop">
        <BackButton onClick={p.back} />
        <h2 class="ph">글자 만들기</h2>
      </div>
      <div class="stage">
        <div class="mk">
          <span class={`mj ${c != null ? '' : 'e'}`}>{c != null ? CONSONANTS[c].ch : '?'}</span>
          <b>+</b>
          <span class={`mj ${v != null ? '' : 'e'}`}>{v != null ? VOWELS[v].ch : '?'}</span>
          <b>=</b>
          <span class="mres">{s || '?'}</span>
        </div>
        <div class="keys">
          {CONSONANTS.map((x, i) => <button key={i} class={`key ${c === i ? 'on' : ''}`} onClick={() => pickC(i)}>{x.ch}</button>)}
        </div>
        <div class="keys v">
          {VOWELS.map((x, i) => <button key={i} class={`key ${v === i ? 'on' : ''}`} onClick={() => pickV(i)}>{x.ch}</button>)}
        </div>
        {c != null ? (
          <>
            <div class="sub">{CONSONANTS[c].name} 줄 글자를 눌러 봐</div>
            <div class="rowsyl">
              {VOWELS.map((_, i) => {
                const t = syllable(c, i);
                return <button key={i} class="syl" onClick={() => { sfx.pop(); say(t); }}>{t}</button>;
              })}
            </div>
          </>
        ) : (
          <div class="sub">자음 하나, 모음 하나를 골라 봐!</div>
        )}
      </div>
    </>
  );
}
