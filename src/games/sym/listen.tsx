// 배우기(카드), 듣고 찾기(풍선), 낚시, 열쇠 찾기(보물 상자)
import { useEffect, useRef, useState } from 'preact/hooks';
import { hush, say } from '../../core/audio';
import { weightedSample } from '../../core/adaptive';
import { activeLetters, isLetterLevel } from '../../core/letters';
import { sample } from '../../core/random';
import { addStars, recordPlay } from '../../core/store';
import { LINES } from '../../content/lines';
import { CONSONANTS, VOWELS, syllable } from '../../content/hangul';
import type { Sym, SymLevel } from '../../content/sym';
import { Cards, ChoiceQ, Prompt, useChoice, type Done } from '../../play/kit';
import { Chest, KeyArt } from '../../ui/art';
import { Pic } from '../../ui/bits';
import { confetti, toast } from '../../ui/fx';
import { HookArt, hookOf } from '../../ui/hook';
import { FishBody } from '../num/fishing';
import { askFind, choicesFor, Face, faceCls, lowerNow, picFaces, SymRound, symsFor, tellBoth, toldFace, wordFor, type SymProps } from './common';
import { hookSay, HookWord, Meet } from './meet';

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
  if (hookOf(s)) {
    // 자모·알파벳: 글자 옆에 기억 그림 (글자마다 그림은 늘 하나로)
    return (
      <div class="meet-row">
        <div class="meet-pic"><HookArt s={s} /><HookWord s={s} /></div>
        <div><div class="bigl">{s.pair ? `${s.pair} ${s.text}` : s.text}</div>{lv.lang === 'ko' && <div class="read">{s.say[0] as string}</div>}</div>
      </div>
    );
  }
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
  // 모험 지도에서는 지금 배우는 글자(셋까지)만 하나씩 만난다. 놀이 고르기에서는 단계의 글자를 모두 넘겨 본다
  const [now] = useState(() => (p.toMap && isLetterLevel(lv) ? activeLetters(lv) : []));
  const met = useRef(false);
  // 글자가 많은 단계는 한 번에 여덟 장만 (자주 틀린 것·처음 보는 것부터)
  const [list] = useState(() => (lv.syms.length <= 14 ? lv.syms : weightedSample(lv.syms, 8, (s) => s.key)));
  const chips = lv.kind !== 'word' && list.length > 6 ? list.map((s, i) => [s.text, i] as [string, number]) : undefined;
  if (now.length) {
    const finish = () => {
      if (met.current) return;
      met.current = true;
      addStars(2);
      recordPlay(p.playKey);
      p.onFinish();
      toast('다 봤어! ⭐+2');
      confetti();
      p.toMap!();
    };
    return <Meet syms={now} back={p.back} onDone={finish} />;
  }
  return (
    <Cards list={list} chips={chips} playKey={p.playKey} back={p.back} onFinish={p.onFinish} toMap={p.toMap}
      card={(s) => ({
        body: <LearnCard s={s} lv={lv} />,
        speak: () => say(...(hookOf(s) ? hookSay(s) : [...s.say, ...(s.wordSay && s.word !== s.text ? s.wordSay : [])])),
      })}
    />
  );
}

/* ---------- 듣고 찾기 ---------- */

export function SymListen(p: SymProps) {
  const { lv } = p;
  const pics = picFaces(lv);
  return (
    <SymRound p={p} qs={symsFor(lv, p.count)} symOf={(s) => s} itemKey={(s) => s.key} proof={(s) => s.key}
      render={(s, done) => {
        const lower = lowerNow(lv);
        const opts = choicesFor(lv, s, pics ? 3 : 4);
        return (
          <ChoiceQ prompt="잘 듣고 찾아 봐!" cls={pics || lv.kind === 'word' ? '' : 'bubbles'}
            speak={() => say(...askFind(lv, s))} teachSay={(k) => tellBoth(opts[k], s)} after={s.say}
            choices={opts.map((x) => ({ v: x.text, label: <Face s={x} lv={lv} lower={lower} />, told: toldFace(x), cls: faceCls(lv) }))}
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
  const { marks, pickAt, cls, told, target } = useChoice({ values: st.vals.map((v) => v.text), answer: s.text, done, speak, teachSay: (k) => tellBoth(st.vals[k], s), after: s.say });
  return (
    <>
      <Prompt speak={speak}>잘 듣고 물고기를 낚아 봐!</Prompt>
      <div class={`sea-pond ${cls}`}>
        {st.vals.map((v, k) => {
          const dur = 13 + ((k * 7) % 5);
          return (
            <button key={k} class={`swimmer ${k % 2 ? 'rtl' : ''} ${pics ? 'carry' : ''} ${marks[k] ?? ''}`}
              style={`top:${4 + k * (84 / st.vals.length)}%;animation-duration:${dur}s;animation-delay:-${((k * 4.3) % dur).toFixed(1)}s`}
              data-answer={target(k)} aria-label={pics ? '물고기' : v.text} onClick={() => pickAt(k)}>
              <FishBody color={FISH[k % FISH.length]} />
              {told(k) && hookOf(v) ? <span class="fishnum told"><HookArt s={v} /></span> : <span class="fishnum"><Face s={v} lv={lv} lower={st.lower} size="sm" /></span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

export function SymFishing(p: SymProps) {
  return <SymRound p={p} qs={symsFor(p.lv, p.count)} symOf={(s) => s} itemKey={(s) => s.key} proof={(s) => s.key} render={(s, done) => <FishingQ s={s} lv={p.lv} done={done} />} />;
}

/* ---------- 열쇠 찾기 (보물 상자) ---------- */

const KEYS = ['#ffd23d', '#ff9fd0', '#9be3c8', '#b9a0ff'];

function KeysQ({ s, lv, done }: { s: Sym; lv: SymLevel; done: Done }) {
  const [st] = useState(() => ({ vals: choicesFor(lv, s, 3), lower: lowerNow(lv) }));
  const [open, setOpen] = useState(false);
  const speak = () => say(...s.say, LINES.findKey);
  const { marks, pickAt, cls, told, target } = useChoice({
    values: st.vals.map((v) => v.text), answer: s.text, done, speak, after: s.say,
    teachSay: (k) => tellBoth(st.vals[k], s), onRight: () => setOpen(true),
  });
  return (
    <>
      <Prompt speak={speak}>잘 듣고 열쇠를 찾아 봐!</Prompt>
      <div class={`keys-chest ${open ? 'open' : ''}`}><Chest open={open} /></div>
      <div class={`choices keyring ${cls}`}>
        {st.vals.map((v, k) => (
          <button key={k} class={`keybtn ${marks[k] ?? ''}`} data-answer={target(k)} aria-label={v.text} onClick={() => pickAt(k)}>
            <KeyArt color={KEYS[k % KEYS.length]} />
            {told(k) && hookOf(v) ? <span class="keytag told"><HookArt s={v} /></span> : <span class="keytag"><Face s={v} lv={lv} lower={st.lower} size="sm" /></span>}
          </button>
        ))}
      </div>
    </>
  );
}

export function SymKeys(p: SymProps) {
  return <SymRound p={p} qs={symsFor(p.lv, p.count)} symOf={(s) => s} itemKey={(s) => s.key} proof={(s) => s.key} render={(s, done) => <KeysQ s={s} lv={p.lv} done={done} />} />;
}

/* ---------- 누가 맞을까? (글자를 보고 이름 고르기: 듣고 찾기의 거꾸로) ---------- */

const PALS = ['rabbit', 'bear', 'cat', 'penguin', 'fox', 'monkey', 'pig', 'frog'];
const nap = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function WhoQ({ s, lv, done }: { s: Sym; lv: SymLevel; done: Done }) {
  const [st] = useState(() => {
    const vals = choicesFor(lv, s, 3);
    return { vals, pals: sample(PALS, vals.length) };
  });
  const [talk, setTalk] = useState(-1);
  const run = useRef(0);
  /** 친구들이 차례로 이름을 하나씩 말한다 */
  const speak = async () => {
    const id = ++run.current;
    setTalk(-1);
    await say(LINES.whoRight);
    for (let k = 0; k < st.vals.length; k++) {
      if (run.current !== id) return;
      setTalk(k);
      await say(...st.vals[k].say);
      await nap(350);
    }
    if (run.current === id) setTalk(-1);
  };
  useEffect(() => () => { run.current++; hush(); }, []);
  const { marks, pickAt, ready, cls, told, target } = useChoice({
    values: st.vals.map((v) => v.text), answer: s.text, done, speak, after: s.say,
    teachSay: () => [...s.say],
  });
  const pick = (k: number) => {
    if (!ready) return;
    run.current++;
    setTalk(-1);
    pickAt(k);
  };
  const shown = Object.values(marks).some((m) => /hint|right/.test(m));
  return (
    <>
      <Prompt speak={() => { if (ready) speak(); }}>이 글자 이름은? 누가 맞을까?</Prompt>
      {shown && hookOf(s) ? <div class="who-letter"><HookArt s={s} /></div> : <div class="bigl who-letter">{s.text}</div>}
      <div class={`choices who ${cls}`}>
        {st.vals.map((v, k) => (
          <button key={k} class={`ch pc who-pal ${talk === k ? 'talk' : ''} ${marks[k] ?? ''}`} data-answer={target(k)} aria-label={`친구 ${k + 1}`} onClick={() => pick(k)}>
            <Pic id={st.pals[k]} size="md" alt="" />
            <span class="who-say" aria-hidden="true">{talk === k ? '♪' : told(k) || /right/.test(marks[k] ?? '') ? '★' : k + 1}</span>
          </button>
        ))}
      </div>
    </>
  );
}

export function SymWho(p: SymProps) {
  return <SymRound p={p} qs={symsFor(p.lv, p.count)} symOf={(s) => s} itemKey={(s) => s.key} proof={(s) => s.key} render={(s, done) => <WhoQ s={s} lv={p.lv} done={done} />} />;
}
