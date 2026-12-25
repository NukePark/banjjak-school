// 배우기(카드), 듣고 찾기(풍선), 낚시, 열쇠 찾기(보물 상자)
import { useState } from 'preact/hooks';
import { say } from '../../core/audio';
import { weightedSample } from '../../core/adaptive';
import { LINES } from '../../content/lines';
import { CONSONANTS, VOWELS, syllable } from '../../content/hangul';
import type { Sym, SymLevel } from '../../content/sym';
import { Cards, ChoiceQ, Prompt, Round, useChoice, type Done } from '../../play/kit';
import { Chest, KeyArt } from '../../ui/art';
import { Pic } from '../../ui/bits';
import { FishBody } from '../num/fishing';
import { askFind, choicesFor, Face, faceCls, lowerNow, picFaces, roundProps, symsFor, tellAnswer, wordFor, type SymProps } from './common';

/* ---------- 배우기 ---------- */

/** 글자를 자음 + 모음으로 풀기 (받침 없는 글자) */
export function jamoOf(ch: string): [string, string] | null {
  for (let c = 0; c < CONSONANTS.length; c++) for (let v = 0; v < VOWELS.length; v++) if (syllable(c, v) === ch) return [CONSONANTS[c].ch, VOWELS[v].ch];
  return null;
}

function LearnCard({ s, lv }: { s: Sym; lv: SymLevel }) {
  const word = s.word && s.pic ? (
    <>
      <Pic photo id={s.pic} size="lg" alt={s.word} />
      <div class="word">{lv.lang === 'ko' && s.word.startsWith(s.text) ? <><span class="hl">{s.text}</span>{s.word.slice(s.text.length)}</> : lv.lang === 'ko' && lv.kind !== 'syllable' ? <><span class="hl">{s.word[0]}</span>{s.word.slice(1)}</> : lv.kind === 'letter' ? <span class="lt"><span class="hl">{wordFor(lv, s.word)[0]}</span>{s.word.slice(1)}</span> : s.word}</div>
    </>
  ) : null;
  if (lv.kind === 'word') {
    return (
      <>
        <Pic photo id={s.pic!} size="xl" alt={s.text} />
        <div class="word big lt">{s.text}</div>
        {s.ko && <div class="sub">{s.ko}</div>}
      </>
    );
  }
  const parts = lv.kind === 'syllable' ? jamoOf(s.text) : null;
  return (
    <>
      <div class="bigl">{s.pair ? `${s.pair} ${s.text}` : s.text}</div>
      {lv.lang === 'ko' && lv.kind !== 'syllable' && <div class="read">{s.say[0] as string}</div>}
      {parts && <div class="mk small"><span class="mj">{parts[0]}</span><b>+</b><span class="mj">{parts[1]}</span></div>}
      {word}
      {s.ko && <div class="sub">{s.ko}</div>}
    </>
  );
}

export function SymLearn(p: SymProps) {
  const { lv } = p;
  // 글자가 많은 단계는 한 번에 여덟 장만 (자주 틀린 것·처음 보는 것부터)
  const [list] = useState(() => (lv.syms.length <= 14 ? lv.syms : weightedSample(lv.syms, 8, (s) => s.key)));
  const chips = lv.kind !== 'word' && list.length > 6 ? list.map((s, i) => [s.text, i] as [string, number]) : undefined;
  return (
    <Cards list={list} chips={chips} playKey={p.playKey} back={p.back} onFinish={p.onFinish} toMap={p.toMap}
      card={(s) => ({
        body: <LearnCard s={s} lv={lv} />,
        speak: () => say(...s.say, ...(s.wordSay && s.word !== s.text ? s.wordSay : [])),
      })}
    />
  );
}

/* ---------- 듣고 찾기 ---------- */

export function SymListen(p: SymProps) {
  const { lv } = p;
  const pics = picFaces(lv);
  return (
    <Round {...roundProps(p)} qs={symsFor(lv, p.count)} itemKey={(s) => s.key}
      render={(s, done) => {
        const lower = lowerNow(lv);
        return (
          <ChoiceQ prompt="잘 듣고 찾아 봐!" cls={pics || lv.kind === 'word' ? '' : 'bubbles'}
            speak={() => say(...askFind(lv, s))} reveal={() => say(...tellAnswer(s))} after={s.say}
            choices={choicesFor(lv, s, pics ? 3 : 4).map((x) => ({ v: x.text, label: <Face s={x} lv={lv} lower={lower} />, cls: faceCls(lv) }))}
            answer={s.text} done={done} />
        );
      }} />
  );
}

/* ---------- 낚시 ---------- */

const FISH = ['#ff8fc7', '#b48cff', '#ffb36b', '#7fd3ff', '#ff7aa2', '#9be3c8'];

function FishingQ({ s, lv, done }: { s: Sym; lv: SymLevel; done: Done }) {
  const pics = picFaces(lv);
  const [st] = useState(() => ({ vals: choicesFor(lv, s, 4), lower: lowerNow(lv) }));
  const speak = () => say(...(lv.lang === 'en' ? askFind(lv, s) : [...s.say, LINES.catchFish]));
  const { marks, pickAt } = useChoice({ values: st.vals.map((v) => v.text), answer: s.text, done, speak, reveal: () => say(...tellAnswer(s)), after: s.say });
  return (
    <>
      <Prompt speak={speak}>잘 듣고 물고기를 낚아 봐!</Prompt>
      <div class="sea-pond">
        {st.vals.map((v, k) => {
          const dur = 13 + ((k * 7) % 5);
          return (
            <button key={k} class={`swimmer ${k % 2 ? 'rtl' : ''} ${pics ? 'carry' : ''} ${marks[k] ?? ''}`}
              style={`top:${4 + k * (84 / st.vals.length)}%;animation-duration:${dur}s;animation-delay:-${((k * 4.3) % dur).toFixed(1)}s`}
              data-answer={v.text === s.text ? '1' : undefined} aria-label={pics ? '물고기' : v.text} onClick={() => pickAt(k)}>
              <FishBody color={FISH[k % FISH.length]} />
              <span class="fishnum"><Face s={v} lv={lv} lower={st.lower} size="sm" /></span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function SymFishing(p: SymProps) {
  return <Round {...roundProps(p)} qs={symsFor(p.lv, p.count)} itemKey={(s) => s.key} render={(s, done) => <FishingQ s={s} lv={p.lv} done={done} />} />;
}

/* ---------- 열쇠 찾기 (보물 상자) ---------- */

const KEYS = ['#ffd23d', '#ff9fd0', '#9be3c8', '#b9a0ff'];

function KeysQ({ s, lv, done }: { s: Sym; lv: SymLevel; done: Done }) {
  const [st] = useState(() => ({ vals: choicesFor(lv, s, 3), lower: lowerNow(lv) }));
  const [open, setOpen] = useState(false);
  const speak = () => say(...s.say, LINES.findKey);
  const { marks, pickAt } = useChoice({
    values: st.vals.map((v) => v.text), answer: s.text, done, speak, after: s.say,
    reveal: () => say(...tellAnswer(s)), onRight: () => setOpen(true),
  });
  return (
    <>
      <Prompt speak={speak}>잘 듣고 열쇠를 찾아 봐!</Prompt>
      <div class={`keys-chest ${open ? 'open' : ''}`}><Chest open={open} /></div>
      <div class="choices keyring">
        {st.vals.map((v, k) => (
          <button key={k} class={`keybtn ${marks[k] ?? ''}`} data-answer={v.text === s.text ? '1' : undefined} aria-label={v.text} onClick={() => pickAt(k)}>
            <KeyArt color={KEYS[k % KEYS.length]} />
            <span class="keytag"><Face s={v} lv={lv} lower={st.lower} size="sm" /></span>
          </button>
        ))}
      </div>
    </>
  );
}

export function SymKeys(p: SymProps) {
  return <Round {...roundProps(p)} qs={symsFor(p.lv, p.count)} itemKey={(s) => s.key} render={(s, done) => <KeysQ s={s} lv={p.lv} done={done} />} />;
}
