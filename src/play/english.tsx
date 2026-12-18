// 영어 나라: 놀이 6가지 (v1에서 옮김)
import { say, en } from '../core/audio';
import { soundsLike } from '../core/korean';
import { sample, shuffle } from '../core/random';
import { state } from '../core/store';
import { micTolerance } from '../core/listen';
import { LINES } from '../content/lines';
import { ALPHABET, ENGLISH_WORDS } from '../content/english';
import { letterSpeech } from '../content/catalog';
import { BackButton, Pic } from '../ui/bits';
import { goHome, goWorld, play } from '../ui/router';
import { Cards, ChoiceQ, Round, SpeakQ, WriteQ } from './kit';

export const ENG_ACTS = [
  { k: 'abc', t: 'ABC 배우기', d: '알파벳과 낱말', c: '#8d6ff0' },
  { k: 'letter', t: '알파벳 찾기', d: '듣고 글자 고르기', c: '#ff5c8a' },
  { k: 'pic', t: '그림 찾기', d: '듣고 그림 고르기', c: '#f0a800' },
  { k: 'speak', t: '보고 말하기', d: '영어로 말해 보기', c: '#33c597' },
  { k: 'trace', t: '대문자 쓰기', d: 'A B C 따라 쓰기', c: '#2fb3c6' },
  { k: 'tracel', t: '소문자 쓰기', d: 'a b c 따라 쓰기', c: '#1d7a93' },
];

export function EngWorld() {
  const s = state.value;
  return (
    <>
      <div class="wtitle">
        <BackButton onClick={goHome} />
        <h2>영어 나라</h2>
      </div>
      <div class="acts">
        {ENG_ACTS.map((a) => (
          <button key={a.k} class="act" style={`--c:${a.c}`} onClick={() => play('eng', a.k)}>
            <b>{a.t}</b>
            <small>{a.d}</small>
            <span class="cnt">{'★'.repeat(Math.min(5, s.done['eng-' + a.k] || 0))}</span>
          </button>
        ))}
      </div>
    </>
  );
}

export function EngPlay({ act }: { act: string }) {
  const back = () => goWorld('eng');
  const again = () => play('eng', act);
  const playKey = 'eng-' + act;

  if (act === 'abc') {
    return (
      <Cards
        list={ALPHABET}
        playKey={playKey}
        back={back}
        chips={ALPHABET.map((a, i) => [a.L, i] as [string, number])}
        card={(a) => ({
          body: (
            <>
              <div class="bigl">{a.L} {a.L.toLowerCase()}</div>
              <Pic photo id={a.pic} size="lg" alt={a.word} />
              <div class="word">{a.word}</div>
              <div class="sub">{a.ko}</div>
            </>
          ),
          speak: () => say(en(letterSpeech(a.L)), en(a.word)),
        })}
      />
    );
  }

  if (act === 'letter') {
    const qs = sample(ALPHABET, 5);
    return (
      <Round playKey={playKey} qs={qs} back={back} again={again} itemKey={(q) => `en:${q.L}`}
        render={(q, done) => {
          const ch = [q, ...sample(ALPHABET.filter((x) => x !== q), 3)];
          return <ChoiceQ prompt="잘 듣고 찾아 봐!" speak={() => say(LINES.whereIs, en(letterSpeech(q.L)))}
            choices={shuffle(ch).map((x) => ({ v: x.L, label: x.L, cls: 'lt' }))} answer={q.L} done={done} />;
        }}
      />
    );
  }

  if (act === 'pic') {
    const qs = sample(ENGLISH_WORDS, 5);
    return (
      <Round playKey={playKey} qs={qs} back={back} again={again} itemKey={(q) => `enword:${q.word}`}
        render={(q, done) => {
          // 같은 종류 둘(예: 과일끼리) + 다른 종류 하나 → 너무 쉽지 않게
          const same = sample(ENGLISH_WORDS.filter((x) => x !== q && x.cat === q.cat), 2);
          const other = sample(ENGLISH_WORDS.filter((x) => x.cat !== q.cat), 1);
          const ch = shuffle([q, ...same, ...other]);
          return <ChoiceQ prompt="무슨 그림일까?" speak={() => say(en(q.word))}
            reveal={() => say(en(q.word))}
            choices={ch.map((x) => ({ v: x.word, label: <Pic photo id={x.pic} size="md" alt="" />, cls: 'pc' }))} answer={q.word} done={done} />;
        }}
      />
    );
  }

  if (act === 'speak') {
    const qs = sample(ENGLISH_WORDS, 5);
    return (
      <Round playKey={playKey} qs={qs} back={back} again={again} itemKey={(q) => `enword:${q.word}`}
        render={(q, done) => (
          <SpeakQ show={<><Pic photo id={q.pic} size="lg" alt={q.word} /><div class="word">{q.word}</div><div class="sub">{q.ko}</div></>}
            lang="en-US" ok={(a) => soundsLike(a, [q.word, q.word.replace(/s$/, '')], micTolerance())} hear={() => say(en(q.word))} done={done} />
        )}
      />
    );
  }

  if (act === 'trace' || act === 'tracel') {
    const qs = sample(ALPHABET, 5).map((a) => (act === 'trace' ? a.L : a.L.toLowerCase()));
    return (
      <Round playKey={playKey} qs={qs} back={back} again={again} itemKey={(ch) => `write:${ch}`}
        render={(ch, done) => (
          <WriteQ prompt={<><span class="lt">{ch}</span> 따라 쓰기</>} speak={() => say(LINES.traceEn, en(letterSpeech(ch)))} chars={[ch]} guide={0.32} mode="trace" done={done} />
        )}
      />
    );
  }
  return null;
}
