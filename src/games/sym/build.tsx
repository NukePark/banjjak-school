// 만들기 놀이: 글자 요리(자음 + 모음 → 글자), 낱말 만들기(글자 블록 → 낱말)
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx } from '../../core/audio';
import { weightedSample } from '../../core/adaptive';
import { pick, sample, shuffle } from '../../core/random';
import { LINES } from '../../content/lines';
import { CONSONANTS, VOWELS, syllable } from '../../content/hangul';
import type { Sym, SymLevel } from '../../content/sym';
import { Prompt, Round, praise, type Done } from '../../play/kit';
import { Pic } from '../../ui/bits';
import { startDrag } from '../../ui/drag';
import { confetti } from '../../ui/fx';
import { roundProps, symsFor, type SymProps } from './common';

/* ---------- 글자 요리 ---------- */

interface CookQData { c: number; v: number; cons: number[]; vows: number[] }

function makeCook(lv: SymLevel, c: number, v: number): CookQData {
  const ck = lv.cook!;
  const moreC = ck.cons.length >= 3 ? ck.cons : CONSONANTS.map((_, i) => i);
  const moreV = ck.vows.length >= 3 ? ck.vows : VOWELS.map((_, i) => i);
  return { c, v, cons: shuffle([c, ...sample(moreC.filter((x) => x !== c), 2)]), vows: shuffle([v, ...sample(moreV.filter((x) => x !== v), 2)]) };
}
function cookQs(lv: SymLevel, k: number): CookQData[] {
  const ck = lv.cook!;
  if (lv.kind === 'syllable') {
    return symsFor(lv, k).map((s) => {
      for (const c of ck.cons) for (const v of ck.vows) if (syllable(c, v) === s.text) return makeCook(lv, c, v);
      return makeCook(lv, ck.cons[0], ck.vows[0]);
    });
  }
  // 자음 단계: 이 단계 자음(자주 틀리는 것 먼저) + 쉬운 모음
  const cs = weightedSample(ck.cons, k, (c) => `cons:${CONSONANTS[c].ch}`);
  while (cs.length < k) cs.push(pick(ck.cons));
  return shuffle(cs).map((c) => makeCook(lv, c, pick(ck.vows)));
}

function Pot({ boil }: { boil: boolean }) {
  return (
    <svg viewBox="0 0 240 150" class={`pot ${boil ? 'boil' : ''}`} aria-hidden="true">
      <g class="pot-steam" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85">
        <path d="M84 30q-10-12 0-24" /><path d="M120 26q-10-12 0-24" /><path d="M156 30q-10-12 0-24" />
      </g>
      <rect x="18" y="52" width="26" height="16" rx="8" fill="#8f6bf2" /><rect x="196" y="52" width="26" height="16" rx="8" fill="#8f6bf2" />
      <path d="M36 44H204V96Q204 140 160 140H80Q36 140 36 96Z" fill="#b79bff" />
      <path d="M36 44H204V62H36Z" fill="#8f6bf2" />
      <ellipse cx="120" cy="44" rx="84" ry="13" fill="#ffe9f6" />
      <ellipse cx="120" cy="44" rx="70" ry="8" fill="#ffc2e0" />
      <path d="M58 84q10 34 34 44" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".45" />
    </svg>
  );
}

function CookQ({ q, done }: { q: CookQData; done: Done }) {
  const target = syllable(q.c, q.v);
  const [c, setC] = useState<number | null>(null);
  const [v, setV] = useState<number | null>(null);
  const [state, setState] = useState<'' | 'ok' | 'other' | 'show'>('');
  const [hint, setHint] = useState(false);
  const tries = useRef(0);
  const busy = useRef(false);
  const speak = () => say(target, LINES.cookTarget);
  useEffect(() => { speak(); }, []);

  const judge = (cc: number, vv: number) => {
    busy.current = true;
    const made = syllable(cc, vv);
    setTimeout(() => {
      if (made === target) {
        setState('ok');
        sfx.ok();
        confetti(14);
        praise([target]);
        done(true, tries.current === 0);
        return;
      }
      tries.current++;
      sfx.soft();
      if (tries.current >= 3) {
        // 정답을 넣어 보여 주고 넘어간다
        setC(q.c);
        setV(q.v);
        setState('show');
        say(CONSONANTS[q.c].name, VOWELS[q.v].name, target);
        setTimeout(() => done(false), 3000);
        return;
      }
      setState('other');
      say(made, LINES.cookOther);
      if (tries.current >= 2) setHint(true);
      setTimeout(() => { setC(null); setV(null); setState(''); busy.current = false; }, 2600);
    }, 450);
  };
  const put = (kind: 'c' | 'v', i: number) => {
    if (busy.current) return;
    sfx.pop();
    const cc = kind === 'c' ? i : c, vv = kind === 'v' ? i : v;
    if (kind === 'c') setC(i); else setV(i);
    if (cc != null && vv != null) judge(cc, vv);
    else say(kind === 'c' ? CONSONANTS[i].name : VOWELS[i].name);
  };
  const tile = (kind: 'c' | 'v', i: number) => {
    const on = (kind === 'c' ? c : v) === i;
    const right = (kind === 'c' ? q.c : q.v) === i;
    return (
      <button key={kind + i} class={`cook-tile ${kind} ${on ? 'on' : ''} ${hint && right && !on ? 'hint' : ''}`} data-answer={right && !on && state === '' ? '1' : undefined}
        aria-label={(kind === 'c' ? CONSONANTS : VOWELS)[i].name}
        onPointerDown={(e) => startDrag(e as unknown as PointerEvent, { onTap: () => put(kind, i), onDrop: (t) => t && put(kind, i) })}>
        {(kind === 'c' ? CONSONANTS : VOWELS)[i].ch}
      </button>
    );
  };
  const made = c != null && v != null ? syllable(c, v) : '';
  return (
    <>
      <Prompt speak={speak}><span class="cook-goal lt">{target}</span> 만들어 보자!</Prompt>
      <div class="cook">
        <div class="cook-shelf">{q.cons.map((i) => tile('c', i))}</div>
        <div class={`cook-pot ${state}`} data-drop="pot">
          <div class="cook-in">
            <span class={`mj ${c == null ? 'e' : ''}`}>{c != null ? CONSONANTS[c].ch : ''}</span>
            <b>+</b>
            <span class={`mj v ${v == null ? 'e' : ''}`}>{v != null ? VOWELS[v].ch : ''}</span>
          </div>
          <Pot boil={!!made} />
          {made && <span class={`cook-out lt ${state}`}>{made}</span>}
        </div>
        <div class="cook-shelf">{q.vows.map((i) => tile('v', i))}</div>
      </div>
    </>
  );
}

export function SymCook(p: SymProps) {
  return <Round {...roundProps(p)} qs={cookQs(p.lv, p.count)} itemKey={(q) => `syl:${syllable(q.c, q.v)}`} render={(q, done) => <CookQ q={q} done={done} />} />;
}

/* ---------- 낱말 만들기 ---------- */

/** 낱말 만들기에 쓸 수 있는 낱말: 두 글자부터 네 글자까지 */
export const buildable = (s: Sym) => [...s.text].length >= 2 && [...s.text].length <= 4;

function WordQ({ s, lv, done }: { s: Sym; lv: SymLevel; done: Done }) {
  const chars = [...s.text];
  const [tiles] = useState(() => {
    const extra = shuffle([...new Set(lv.syms.flatMap((x) => [...x.text]))].filter((ch) => !chars.includes(ch))).slice(0, chars.length >= 4 ? 1 : 2);
    return shuffle([...chars, ...extra]).map((ch, id) => ({ ch, id }));
  });
  const [used, setUsed] = useState<number[]>([]);
  const [shake, setShake] = useState(-1);
  const [hint, setHint] = useState(false);
  const miss = useRef(0);
  const fin = useRef(false);
  const next = used.length;
  const speak = () => say(...s.say, LINES.buildWord);
  useEffect(() => { speak(); }, []);
  /** 지금 놓아야 할 글자 블록 (같은 글자가 둘이면 앞의 것) */
  const want = tiles.find((t) => !used.includes(t.id) && t.ch === chars[next])?.id;
  const tap = (id: number) => {
    if (fin.current || used.includes(id)) return;
    const t = tiles.find((x) => x.id === id)!;
    if (t.ch !== chars[next]) {
      miss.current++;
      sfx.soft();
      setShake(id);
      setTimeout(() => setShake(-1), 450);
      if (miss.current >= 2) setHint(true);
      say(LINES.tryAgain);
      return;
    }
    sfx.pop();
    setHint(false);
    const u = [...used, id];
    setUsed(u);
    if (u.length === chars.length) {
      fin.current = true;
      sfx.ok();
      confetti(14);
      praise(s.say);
      done(true, miss.current === 0);
    } else say(t.ch);
  };
  return (
    <>
      <Prompt speak={speak}>글자를 차례로 놓아 봐!</Prompt>
      <div class="wordbuild">
        <Pic photo id={s.pic!} size="lg" alt="" />
        <div class="wb-slots" data-drop="slots">
          {chars.map((ch, i) => <span key={i} class={`wb-slot lt ${i < next ? 'full' : i === next ? 'now' : ''}`}>{i < next ? ch : ''}</span>)}
        </div>
      </div>
      <div class="choices">
        {tiles.map((t) => (
          <button key={t.id} class={`ch lt wb-tile ${shake === t.id ? 'wrong' : ''} ${hint && t.id === want ? 'hint' : ''}`} style={used.includes(t.id) ? 'visibility:hidden' : ''}
            data-answer={t.id === want ? '1' : undefined}
            onPointerDown={(e) => startDrag(e as unknown as PointerEvent, { onTap: () => tap(t.id), onDrop: (tg) => tg && tap(t.id) })}>
            {t.ch}
          </button>
        ))}
      </div>
    </>
  );
}

export function SymWordBuild(p: SymProps) {
  return <Round {...roundProps(p)} qs={symsFor(p.lv, p.count, buildable)} itemKey={(s) => s.key} render={(s, done) => <WordQ s={s} lv={p.lv} done={done} />} />;
}
