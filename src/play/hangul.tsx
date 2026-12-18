// 한글 나라: 놀이 8가지 (v1에서 옮김)
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx, tts } from '../core/audio';
import { callName, soundsLike } from '../core/korean';
import { pick, randInt, sample, shuffle } from '../core/random';
import { addStars, childName, recordPlay, state } from '../core/store';
import { micTolerance } from '../core/listen';
import { LINES } from '../content/lines';
import { CONSONANTS, VOWELS, FIRST_SOUNDS, KOREAN_WORDS, syllable, type Jamo } from '../content/hangul';
import { BackButton, Pic } from '../ui/bits';
import { goHome, goWorld, play } from '../ui/router';
import { toast } from '../ui/fx';
import { Cards, ChoiceQ, Round, SpeakQ, WriteQ, type Done } from './kit';

export const KOR_ACTS = [
  { k: 'cons', t: '자음 배우기', d: 'ㄱ부터 ㅎ까지', c: '#ff5c8a' },
  { k: 'vow', t: '모음 배우기', d: 'ㅏ부터 ㅣ까지', c: '#2fb3c6' },
  { k: 'make', t: '글자 만들기', d: '자음 + 모음 = 글자', c: '#f0a800' },
  { k: 'listen', t: '듣고 고르기', d: '소리 듣고 찾기', c: '#8d6ff0' },
  { k: 'first', t: '첫소리 찾기', d: '그림의 첫 자음', c: '#33c597' },
  { k: 'speak', t: '그림 보고 말하기', d: '낱말 소리 내기', c: '#1d7a93' },
  { k: 'trace', t: '따라 쓰기', d: '자음 · 모음 · 글자', c: '#ff6f9c' },
  { k: 'name', t: '내 이름 쓰기', d: '이름 연습', c: '#e0457a' },
];

/** 이름 쓰기에 쓸 글자 (부모 설정의 "이름 쓰기 글자", 없으면 부르는 이름) */
export const writeNameChars = () =>
  [...(state.value.profile.writeName || state.value.profile.name || '').replace(/\s/g, '')].slice(0, 4);

export function KorWorld() {
  const s = state.value;
  const nm = writeNameChars().join('');
  return (
    <>
      <div class="wtitle">
        <BackButton onClick={goHome} />
        <h2>한글 나라</h2>
      </div>
      <div class="acts">
        {KOR_ACTS.map((a) => (
          <button key={a.k} class="act" style={`--c:${a.c}`} onClick={() => play('kor', a.k)}>
            <b>{a.t}</b>
            <small>{a.k === 'name' ? (nm ? `${nm} 쓰기` : '부모 설정에서 이름을 넣어 주세요') : a.d}</small>
            <span class="cnt">{'★'.repeat(Math.min(5, s.done['kor-' + a.k] || 0))}</span>
          </button>
        ))}
      </div>
    </>
  );
}

const jamoCard = (j: Jamo) => ({
  body: (
    <>
      <div class="bigl">{j.ch}</div>
      <div class="read">{j.name}</div>
      <Pic photo id={j.pic} size="lg" alt={j.word} />
      <div class="word"><span class="hl">{j.word[0]}</span>{j.word.slice(1)}</div>
    </>
  ),
  speak: () => say(j.name, j.word),
});

export function KorPlay({ act }: { act: string }) {
  const back = () => goWorld('kor');
  const again = () => play('kor', act);
  const playKey = 'kor-' + act;

  if (act === 'cons') return <Cards list={CONSONANTS} card={jamoCard} playKey={playKey} back={back} />;
  if (act === 'vow') return <Cards list={VOWELS} card={jamoCard} playKey={playKey} back={back} />;
  if (act === 'make') return <Builder />;

  if (act === 'listen') {
    type Q = { t: 'c' | 'v' | 's'; c: number; v: number };
    const qs: Q[] = shuffle(Array.from({ length: 5 }, (_, i) => ({ t: (i < 2 ? 'c' : i < 4 ? 'v' : 's') as Q['t'], c: randInt(0, 13), v: randInt(0, 9) })));
    const render = (q: Q, done: Done) => {
      if (q.t === 'c') {
        const ch = [q.c, ...sample([...Array(14).keys()].filter((x) => x !== q.c), 3)];
        return <ChoiceQ prompt="잘 듣고 찾아 봐!" speak={() => say(CONSONANTS[q.c].name, LINES.findIt)}
          choices={shuffle(ch).map((i) => ({ v: i, label: CONSONANTS[i].ch, cls: 'lt' }))} answer={q.c} done={done} />;
      }
      if (q.t === 'v') {
        const ch = [q.v, ...sample([...Array(10).keys()].filter((x) => x !== q.v), 3)];
        return <ChoiceQ prompt="잘 듣고 찾아 봐!" speak={() => say(VOWELS[q.v].name, LINES.vowelFind)}
          choices={shuffle(ch).map((i) => ({ v: i, label: VOWELS[i].ch, cls: 'lt' }))} answer={q.v} done={done} />;
      }
      const s0 = syllable(q.c, q.v);
      const set = new Set([s0]);
      let g = 0;
      while (set.size < 4 && g++ < 50) set.add(Math.random() < 0.5 ? syllable(q.c, randInt(0, 9)) : syllable(randInt(0, 13), q.v));
      return <ChoiceQ prompt="잘 듣고 찾아 봐!" speak={() => say(s0, LINES.findIt)}
        choices={shuffle([...set]).map((s) => ({ v: s, label: s, cls: 'lt' }))} answer={s0} done={done} />;
    };
    const itemKey = (q: Q) => (q.t === 'c' ? `cons:${CONSONANTS[q.c].ch}` : q.t === 'v' ? `vow:${VOWELS[q.v].ch}` : `syl:${syllable(q.c, q.v)}`);
    return <Round playKey={playKey} qs={qs} render={render} itemKey={itemKey} back={back} again={again} />;
  }

  if (act === 'first') {
    const qs = sample(FIRST_SOUNDS, 5);
    return (
      <Round playKey={playKey} qs={qs} back={back} again={again} itemKey={(q) => `first:${CONSONANTS[q.cons].ch}`}
        render={(q, done) => {
          const ch = [q.cons, ...sample([...Array(14).keys()].filter((x) => x !== q.cons), 2)];
          return (
            <ChoiceQ
              prompt="무슨 자음으로 시작할까?"
              visual={<><Pic photo id={q.pic} size="lg" alt={q.word} /><div class="word">{q.word}</div></>}
              speak={() => say(q.word, LINES.firstSoundQ)}
              reveal={() => say(q.word, LINES.firstSoundIs, CONSONANTS[q.cons].name)}
              choices={shuffle(ch).map((i) => ({ v: i, label: CONSONANTS[i].ch, cls: 'lt' }))}
              answer={q.cons}
              done={done}
            />
          );
        }}
      />
    );
  }

  if (act === 'speak') {
    const qs = sample(KOREAN_WORDS, 5);
    return (
      <Round playKey={playKey} qs={qs} back={back} again={again} itemKey={(q) => `koword:${q.word}`}
        render={(q, done) => (
          <SpeakQ show={<><Pic photo id={q.pic} size="lg" alt={q.word} /><div class="word">{q.word}</div></>}
            lang="ko-KR" ok={(a) => soundsLike(a, [q.word], micTolerance())} hear={() => say(q.word)} done={done} />
        )}
      />
    );
  }

  if (act === 'trace') {
    const pool = [...sample(CONSONANTS, 2), ...sample(VOWELS, 2)].map((j) => ({ ch: j.ch, say: () => say(j.name, LINES.traceIt) }));
    const s = syllable(randInt(0, 13), pick([0, 2, 4, 6, 9]));
    pool.push({ ch: s, say: () => say(s, LINES.traceIt) });
    return (
      <Round playKey={playKey} qs={pool} back={back} again={again} itemKey={(q) => `trace:${q.ch}`}
        render={(q, done) => <WriteQ prompt={<><span class="lt">{q.ch}</span> 따라 쓰기</>} speak={q.say} chars={[q.ch]} guide={0.32} mode="trace" done={done} />}
      />
    );
  }

  if (act === 'name') {
    const nm = writeNameChars();
    if (!nm.length) {
      return (
        <div class="stage">
          <div class="qtext">부모 설정(오른쪽 위 톱니바퀴)에서 이름을 넣어 주세요.</div>
          <button class="btn go" onClick={back}>돌아가기</button>
        </div>
      );
    }
    // 점선이 점점 흐려진다
    const gs = [0.4, 0.3, 0.2, 0.12, 0.06];
    return (
      <Round playKey={playKey} qs={gs} back={back} again={again}
        render={(gv, done) => (
          <WriteQ
            prompt={gv >= 0.3 ? '이름을 따라 써 봐!' : gv >= 0.12 ? '점선이 흐려졌어!' : '거의 혼자 써 봐!'}
            speak={() => (gv >= 0.3 ? say(tts(callName(childName()) + ','), LINES.traceName) : say(gv >= 0.12 ? LINES.nameFading : LINES.nameAlone))}
            chars={nm} guide={gv} mode="trace" done={done}
          />
        )}
      />
    );
  }

  return null;
}

/* ---------- 글자 만들기 ---------- */

function Builder() {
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
      if (awarded.current === 1) recordPlay('kor-make');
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
        <BackButton onClick={() => goWorld('kor')} />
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
