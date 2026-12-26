// 놀이 공통 틀: 한 판(Round), 고르기(ChoiceQ), 말하기(SpeakQ), 쓰기(WriteQ), 카드 넘기기(Cards)
import { createContext, type ComponentChildren, type VNode } from 'preact';
import { useContext, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { say, sfx, hush, whenQuiet, type Part } from '../core/audio';
import { nameCall } from '../core/name';
import { CARD_STARS, newCards, recordLetter, symByKey } from '../core/letters';
import { addStars, recordAnswer, recordPlay, state, childName, today } from '../core/store';
import { callName } from '../core/korean';
import { charById } from '../characters';
import { pick } from '../core/random';
import { LINES, PRAISE, starsCollected, STARS_RANGE } from '../content/lines';
import { listenOnce, micUsable, stopListening } from '../core/listen';
import { makePad, type Pad } from './writing/pad';
import { confetti, feel, flyStars, mood, toast } from '../ui/fx';
import { BackButton, IconMic, IconSpeaker, Pic, SpeakerButton, StarIcon } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { IconAgain, IconBack, IconGrid, IconMap, IconNext } from '../ui/icons';
import { seedById } from '../village/data';
import { useDance } from '../village/parts';
import { HookArt } from '../ui/hook';
import { flushUsage, stampedNow } from '../core/usage';

/** 문제 하나를 끝낼 때 부른다. ok = 결국 맞혔는가, first = 첫 시도에 맞혔는가, again = 잠시 뒤 다시 물어볼까 */
export type Done = (ok: boolean, first?: boolean, again?: boolean) => void;

/**
 * 외우기 방식 (한글·영어 나라): 문제를 다 들려준 뒤에 보기가 나타나고, 틀리면 바로 답을 알려 준 다음 직접 눌러 보게 하고,
 * 두세 문제 뒤에 같은 문제를 다시 낸다. 별은 첫 번에 맞혔을 때만(다시 낸 문제에서도 받을 수 있다).
 * (부모 제보: 그냥 찍는다 — 예전 방식은 두 번째에 맞혀도 별을 줘서 찍어도 절반 넘게 별을 받았다. 숫자 나라는 예전 방식 그대로)
 */
export const Teach = createContext(false);
/** 한 판에서 다시 내는 문제 수, 문제 하나를 다시 내는 횟수의 한도 */
const MAX_AGAIN = 3, MAX_RETRY = 2;

/** 칭찬. after가 있으면 칭찬 뒤에 정답을 한 번 더 들려준다 ("딩동댕! 기역!") */
export function praise(after: Part[] = []) {
  const p = pick(PRAISE);
  toast(p + ' ⭐+1');
  feel('happy');
  flyStars(1);
  if (!after.length && Math.random() < 0.3) say(...nameCall(), p);
  else say(p, ...after);
}

/* ---------------- 한 판 ---------------- */

/** 한 판을 마쳤을 때 보상·기록·축하 (한 판짜리 놀이와 기억 카드 같은 놀이가 같이 쓴다) */
export function celebrate(playKey: string, gotStars: number, onFinish?: () => void) {
  const total = gotStars + 2;
  addStars(2);
  stampedNow.value = !(state.value.days[today()]?.plays);
  recordPlay(playKey);
  flushUsage();
  onFinish?.();
  sfx.win();
  confetti();
  const parts: Part[] = [LINES.wow, ...nameCall()];
  parts.push(total <= STARS_RANGE ? starsCollected(total) : LINES.greatJob);
  if (newCards.value.length) parts.push(LINES.newCard, ...newCards.value.flatMap((k) => symByKey(k)?.say ?? []));
  say(...parts);
}

/** 정원에 심은 게 있으면: 놀이 한 판에 한 칸 자란 것을 알려 준다 */
function GardenNote() {
  const plots = state.value.plots.filter((p) => p);
  if (!plots.length) return null;
  const ripe = plots.find((p) => p!.grow >= (seedById(p!.seed)?.need ?? 1));
  return <div class="garden-note"><Pic id={ripe ? ripe.seed : 'seedling'} size="sm" />{ripe ? '정원에 다 자란 게 있어!' : '정원이 쑥쑥 자랐어!'}</div>;
}

/** 놀이 화면 구석에서 같이 노는 친구 */
export function Buddy() {
  const s = state.value;
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  return <div class={`buddy world-${charById(ch).world} ${mood.value}`} aria-hidden="true"><CharacterView ch={ch} outfit={s.eq[ch]} /></div>;
}

/** 끝 화면. toMap이 있으면 모험 지도로 돌아가는 버튼 하나만 */
export function FinishScreen({ stars, back, again, toMap }: { stars: number; back: () => void; again: () => void; toMap?: () => void }) {
  const s = state.value;
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const d = useDance(ch);
  useEffect(() => { const t = setTimeout(() => d.go(false), 500); return () => clearTimeout(t); }, []);
  return (
    <div class="stage">
      <div class={`endbox ${newCards.value.length ? 'cards' : ''}`}>
        <div class="end-top">
          <span class={`end-char ${d.cls}`}><CharacterView ch={ch} outfit={s.eq[ch]} /></span>
          <div class="bigstar"><StarIcon size={130} /></div>
        </div>
        <h2>별 {stars}개 모았어!</h2>
        <div class="end-stars" aria-hidden="true">{Array.from({ length: Math.min(stars, 12) }, (_, i) => <span key={i} style={`--i:${i}`}><StarIcon size={34} /></span>)}</div>
        <div class="sub">{callName(childName())}, 정말 잘했어</div>
        {newCards.value.length > 0 && (
          <div class="end-cards">
            {newCards.value.map((k) => { const x = symByKey(k); return x && <span key={k} class="lcard got"><HookArt s={x} /><span class="lt lcard-tag">{x.text}</span></span>; })}
            <b>새 글자 카드! ⭐+{CARD_STARS * newCards.value.length}</b>
          </div>
        )}
        <div class="end-notes">
          {stampedNow.value && <div class="end-note stamp"><Pic id="medal" size="sm" />오늘의 도장을 받았어!</div>}
          <GardenNote />
        </div>
        <div class="row">
          {toMap ? (
            <button class="btn go big-btn" onClick={toMap}><IconMap /> 다음 칸으로! <IconNext /></button>
          ) : (
            <>
              <button class="btn soft" onClick={back}><IconGrid /> 다른 놀이</button>
              <button class="btn go" onClick={again}><IconAgain /> 한 번 더!</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export interface RoundProps<Q> {
  playKey: string;
  qs: Q[];
  render: (q: Q, done: Done) => VNode;
  /** 문제의 기록 이름 (예: 'num:36') */
  itemKey?: (q: Q) => string | undefined;
  /** 외우기 방식으로 (한글·영어) */
  teach?: boolean;
  /** 이 놀이가 글자 이름을 아는지 물어보는 놀이면, 그 글자의 기록 이름 (외웠는지 세는 데 쓴다) */
  proof?: (q: Q) => string | undefined;
  back: () => void;
  again: () => void;
  onFinish?: () => void;
  /** 모험 지도에서 왔으면 끝난 뒤 지도로 */
  toMap?: () => void;
}

export function Round<Q>({ playKey, qs: qsIn, render, itemKey, teach = false, proof, back, again, onFinish, toMap }: RoundProps<Q>) {
  // 문제 목록은 시작할 때 한 번만 정한다 (화면이 다시 그려져도 바뀌지 않게). 틀린 문제는 두 문제 뒤에 다시 끼워 넣는다
  const [list] = useState<{ q: Q; retry: number }[]>(() => qsIn.map((q) => ({ q, retry: 0 })));
  const [i, setI] = useState(0);
  const [got, setGot] = useState(0);
  const used = useRef(-1);
  const extra = useRef(0);
  const finished = i >= list.length;

  useEffect(() => {
    if (finished) celebrate(playKey, got, onFinish);
  }, [finished]);

  const done: Done = (ok, first = ok, askAgain = false) => {
    if (used.current === i) return;
    used.current = i;
    const { q, retry } = list[i];
    if (!retry) {
      // 다시 낸 문제는 방금 답을 들은 것이라 기록하지 않는다
      recordAnswer(itemKey?.(q), first);
      const key = proof?.(q);
      if (key) recordLetter(key, first);
    }
    if (ok) {
      setGot((g) => g + 1);
      addStars(1);
    } else if (askAgain && retry < MAX_RETRY && extra.current < MAX_AGAIN) {
      extra.current++;
      list.splice(Math.min(i + 3, list.length), 0, { q, retry: retry + 1 });
    }
    // 잠깐 쉬고, 칭찬·정답 알려 주기 말이 끝나면 다음 문제로
    setTimeout(() => whenQuiet().then(() => setI((x) => x + 1)), ok ? 1500 : 1000);
  };
  // 한 문제 화면은 한 번만 만든다 (별 수가 바뀌어 다시 그려져도 보기가 섞이지 않게)
  const node = useMemo(() => (finished ? null : render(list[i].q, done)), [i]);

  if (finished) return <FinishScreen stars={got + 2} back={back} again={again} toMap={toMap} />;

  return (
    <>
      <div class="ptop">
        <BackButton onClick={back} />
        <div class="dots" aria-label={`${list.length}문제 중 ${i + 1}번째`}>
          {list.map((_, k) => <i key={k} class={k < i ? 'd' : k === i ? 'c' : ''} />)}
        </div>
        <Buddy />
      </div>
      <div class="stage" key={i} data-q={i}>
        <Teach.Provider value={teach}>{node}</Teach.Provider>
      </div>
    </>
  );
}

/* ---------------- 고르기 ---------------- */

/**
 * 고르기 판정 (화면 모양과 따로): 맞히면 칭찬, 틀리면 "다시 해 볼까?", 두 번 틀리면 정답을 보여 주고 넘어간다.
 * 외우기 방식(Teach)에서는: 문제를 다 들려준 뒤(ready)에 고를 수 있고, 틀리면 바로 답을 알려 주고 그 답을 눌러 보게 한 다음 넘어간다.
 * marks[k] = 'right' | 'wrong' | 'hint' | 'off'(외우기 방식에서 답이 아닌 것) | 'right told'(알려 준 답을 눌렀을 때)
 */
export interface UseChoiceOpts<V> {
  values: V[];
  answer: V;
  done: Done;
  /** 문제 들려주기. 끝날 때까지 기다릴 수 있게 say()의 약속을 돌려준다 */
  speak?: () => unknown;
  /** 두 번 틀렸을 때 정답 알려 주기 (외우기 방식에서는 화면만 바꾸고 말은 teachSay가 맡는다) */
  reveal?: () => void;
  onRight?: (k: number) => void;
  /** 맞힌 뒤 칭찬에 이어 들려줄 말 (정답 다시 듣기) */
  after?: Part[];
  /** 외우기 방식: k번을 잘못 골랐을 때 알려 줄 말 ("이건 니은. 기역 여기 있어!") */
  teachSay?: (k: number) => Part[];
}
export function useChoice<V>({ values, answer, done, speak, reveal, onRight, after, teachSay }: UseChoiceOpts<V>) {
  const teach = useContext(Teach);
  const [marks, setMarks] = useState<Record<number, string>>({});
  const [ready, setReady] = useState(!teach);
  const tries = useRef(0);
  /** ask 고르는 중 · tell 답을 알려 주는 중 · tap 알려 준 답을 눌러 볼 차례 · end 끝 */
  const step = useRef<'ask' | 'tell' | 'tap' | 'end'>('ask');
  const alive = useRef(true);
  useEffect(() => {
    const p = speak?.();
    if (!teach) return;
    const open = () => { if (alive.current) setReady(true); };
    // 다시 듣기를 눌러 말이 새로 시작됐으면 그 말까지 기다린다. 소리가 안 나는 때에도 언젠가는 열린다
    Promise.resolve(p).then(() => whenQuiet(6000)).then(open, open);
    const t = setTimeout(open, 12000);
    return () => { alive.current = false; clearTimeout(t); };
  }, []);
  const ak = values.findIndex((x) => x === answer);

  const tell = (k: number) => {
    step.current = 'tell';
    setTimeout(() => {
      if (!alive.current) return;
      setMarks(Object.fromEntries(values.map((_, j) => [j, j === ak ? 'hint' : 'off'])));
      const next = () => { if (alive.current && step.current === 'tell') { step.current = 'tap'; setMarks((m) => ({ ...m, [ak]: 'hint tap' })); } };
      say(LINES.itIs, ...(teachSay?.(k) ?? after ?? []), LINES.tapIt).then(next, next);
    }, 500);
  };
  const pickAt = (k: number) => {
    if (!ready || step.current === 'end' || step.current === 'tell') return;
    if (step.current === 'tap') {
      if (k !== ak) return;
      step.current = 'end';
      sfx.pop();
      setMarks({ [ak]: 'right told' });
      say(LINES.thatsIt, ...(after ?? []));
      done(false, false, true);
      return;
    }
    if (values[k] === answer) {
      step.current = 'end';
      setMarks({ [k]: 'right' });
      sfx.ok();
      onRight?.(k);
      praise(after);
      done(true, tries.current === 0);
      return;
    }
    tries.current++;
    setMarks((m) => ({ ...m, [k]: 'wrong' }));
    sfx.soft();
    feel('oops');
    if (teach) return tell(k);
    setTimeout(() => setMarks((m) => ({ ...m, [k]: m[k] === 'wrong' ? '' : m[k] })), 450);
    if (tries.current >= 2) {
      step.current = 'end';
      setMarks((m) => ({ ...m, [ak]: 'hint' }));
      if (reveal) reveal();
      else speak?.();
      setTimeout(() => done(false), 2400);
    } else say(LINES.tryAgain);
  };
  /** 보기 묶음에 붙일 이름: 문제를 듣는 동안 보기를 감춘다 */
  const cls = teach ? (ready ? 'open' : 'wait') : '';
  /** 답을 알려 주는 중인 보기인가 (글자에 기억 그림을 입혀 보여 준다) */
  const told = (k: number) => teach && /hint|told/.test(marks[k] ?? '');
  /** 테스트용 정답 표시: 지금 눌러야 할 것 */
  const target = (k: number) => (ready && k === ak ? '1' : undefined);
  return { marks, pickAt, ready, cls, told, target };
}

export interface Choice<V> {
  v: V;
  label: ComponentChildren;
  cls?: string;
  /** 외우기 방식에서 정답을 알려 줄 때 바꿔 보여 줄 모습 (글자 + 기억 그림) */
  told?: ComponentChildren;
}
export interface ChoiceQProps<V> {
  prompt: ComponentChildren;
  visual?: ComponentChildren;
  speak?: () => unknown;
  choices: Choice<V>[];
  answer: V;
  cls?: string;
  /** 두 번 틀렸을 때 정답 알려 주기 */
  reveal?: () => void;
  /** 맞힌 뒤 칭찬에 이어 들려줄 말 (정답 다시 듣기) */
  after?: Part[];
  /** 외우기 방식: k번을 잘못 골랐을 때 알려 줄 말 */
  teachSay?: (k: number) => Part[];
  done: Done;
}

export function ChoiceQ<V>({ prompt, visual, speak, choices, answer, cls = '', reveal, after, teachSay, done }: ChoiceQProps<V>) {
  const { marks, pickAt, cls: state, told, target } = useChoice({ values: choices.map((c) => c.v), answer, done, speak, reveal, after, teachSay });
  return (
    <>
      <div class="qtext">
        {prompt}
        {speak && <SpeakerButton onClick={speak} />}
      </div>
      {visual}
      <div class={`choices ${cls} ${state}`}>
        {choices.map((c, k) => (
          <button
            key={k}
            class={`ch ${c.cls ?? ''} ${marks[k] ?? ''}`}
            style={{ '--d': `${(k * 0.35).toFixed(2)}s` }}
            data-answer={target(k)}
            onClick={() => pickAt(k)}
          >
            {told(k) && c.told ? c.told : c.label}
          </button>
        ))}
      </div>
    </>
  );
}

/** 문제 글 + 다시 듣기 버튼 */
export function Prompt({ children, speak }: { children: ComponentChildren; speak?: () => void }) {
  return (
    <div class="qtext">
      {children}
      {speak && <SpeakerButton onClick={speak} />}
    </div>
  );
}

/* ---------------- 말하기 ---------------- */

export interface SpeakQProps {
  show: ComponentChildren;
  lang: 'ko-KR' | 'en-US';
  ok: (alts: string[]) => boolean;
  hear: () => void;
  done: Done;
  /** 마이크 없이 "먼저 말해 보고 ⭕를 누르면 정답을 들려주기" (글자 이름처럼 짧아서 마이크가 잘 못 알아듣는 말) */
  noMic?: boolean;
  /** 칭찬에 이어 들려줄 정답 */
  after?: Part[];
}

export function SpeakQ({ show, lang, ok, hear, done, noMic = false, after }: SpeakQProps) {
  const [self, setSelf] = useState(noMic || !micUsable());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(self ? '크게 말해 보고 동그라미를 눌러!' : '마이크를 누르고 말해 봐!');
  const tries = useRef(0);
  const fin = useRef(false);
  useEffect(() => { say(noMic ? LINES.whatLetter : self ? LINES.sayAndTap : LINES.pressMic); }, []);
  // 듣는 도중에 화면을 나가면 마이크를 바로 끈다 (켜진 채로는 다른 소리가 작게 들린다)
  useEffect(() => () => { fin.current = true; stopListening(); }, []);

  const toSelf = () => {
    setSelf(true);
    setMsg('크게 말해 보고 동그라미를 눌러!');
    say(LINES.sayAndTap);
  };
  const onMic = async () => {
    if (busy || fin.current) return;
    hush();
    setBusy(true);
    setMsg('듣고 있어…');
    const alts = await listenOnce(lang);
    setBusy(false);
    if (fin.current) return;
    if (alts === null) return toSelf();
    // 듣는 도중에 "정답 듣기"를 눌러 마이크가 꺼졌다 → 틀린 것으로 세지 않고 다시 기다린다
    if (alts === 'stopped') return setMsg('마이크를 누르고 말해 봐!');
    if (ok(alts)) {
      fin.current = true;
      setMsg('딩동댕! 정확해!');
      sfx.ok();
      praise(after);
      done(true, tries.current === 0);
      return;
    }
    tries.current++;
    sfx.soft();
    if (tries.current >= 3) {
      fin.current = true;
      setMsg('잘했어! 정답을 같이 들어 보자');
      say(LINES.listenTogether).then(hear);
      // 너그럽게 모드에서는 말해 본 것만으로 별을 준다
      setTimeout(() => done(state.value.settings.micLv === 0, false), 3200);
      return;
    }
    if (alts.length && alts[0]) {
      setMsg(`"${alts[0]}"(으)로 들렸어. 한 번 더!`);
      say(LINES.sayOnceMore);
    } else {
      setMsg('잘 안 들렸어. 조금 더 크게!');
      say(LINES.louder);
    }
  };
  const onSelf = () => {
    if (fin.current) return;
    fin.current = true;
    sfx.ok();
    praise(after);
    done(true, true);
  };

  return (
    <>
      {show}
      {self ? (
        <button class="btn ok" aria-label="말했어요" onClick={onSelf}>⭕</button>
      ) : (
        <button class={`mic ${busy ? 'on' : ''}`} aria-label="말하기" onClick={onMic}><IconMic /></button>
      )}
      <div class="msg">{msg}</div>
      <button class="btn soft" onClick={hear}><IconSpeaker /> 정답 듣기</button>
      {self && !noMic && <p class="note">마이크를 쓸 수 없어서, 말한 뒤 직접 눌러요.</p>}
    </>
  );
}

/* ---------------- 쓰기 ---------------- */

export interface WriteQProps {
  prompt: ComponentChildren;
  speak?: () => void;
  chars: string[];
  /** 점선 진하기 (0이면 점선 없음) */
  guide: number;
  mode: 'trace' | 'digit';
  done: Done;
}

export function WriteQ({ prompt, speak, chars, guide, mode, done }: WriteQProps) {
  const host = useRef<HTMLDivElement>(null);
  const pad = useRef<Pad | null>(null);
  const [msg, setMsg] = useState('');
  const tries = useRef(0);
  const fin = useRef(false);
  const checking = useRef(false);

  useEffect(() => {
    speak?.();
    let alive = true;
    makePad(host.current!, chars, guide).then((p) => {
      if (alive) pad.current = p;
      else p.destroy();
    });
    return () => {
      alive = false;
      pad.current?.destroy();
    };
  }, []);

  const lv = state.value.settings.writeLv;
  const TH = ([[0.5, 0.5], [0.65, 0.65], [0.8, 0.78]] as const)[lv] ?? [0.5, 0.5];
  const DM = [0.55, 0.62, 0.7][lv] ?? 0.55;
  const win = () => {
    fin.current = true;
    sfx.ok();
    praise();
    confetti(18);
    done(true, tries.current === 0);
  };

  const check = async () => {
    const p = pad.current;
    if (!p || fin.current || checking.current) return;
    if (p.empty()) {
      setMsg('먼저 써 봐!');
      say(LINES.writeFirst);
      return;
    }
    checking.current = true;
    try {
      if (mode === 'digit') {
        const sc = await p.digits();
        const bad: number[] = [];
        chars.forEach((ch, k) => {
          const s = sc[k], e = +ch;
          if (!s) return bad.push(k);
          const best = Math.max(...s);
          if (!(s[e] >= best - 0.05 && s[e] >= DM)) bad.push(k);
        });
        if (!bad.length) return win();
        tries.current++;
        sfx.soft();
        bad.forEach((k) => { p.flash(k); p.setAlpha(k, 0.3); });
        p.clearCells(bad);
        if (tries.current >= 3) {
          fin.current = true;
          setMsg('괜찮아! 다음에 또 해 보자');
          say(LINES.okNextTime);
          setTimeout(() => done(false), 1800);
          return;
        }
        setMsg('반짝이는 칸은 이렇게 써. 따라 써 볼까?');
        say(LINES.writeShow);
      } else {
        const r = await p.trace();
        const bad: number[] = [];
        r.forEach((v, k) => { if (v.ink < 15 || v.cov < TH[0] || v.prec < TH[1]) bad.push(k); });
        if (!bad.length) return win();
        tries.current++;
        sfx.soft();
        bad.forEach((k) => p.flash(k));
        if (tries.current >= 3) {
          fin.current = true;
          setMsg('열심히 썼어! 다음 거 해 보자');
          say(LINES.triedHard);
          setTimeout(() => done(false), 1800);
          return;
        }
        const lowCov = bad.some((k) => r[k].cov < TH[0]);
        setMsg(lowCov ? '점선을 끝까지 따라 써 볼까?' : '선 밖으로 조금 나갔어. 다시 해 볼까?');
        say(lowCov ? LINES.traceToEnd : LINES.writeAgain);
        p.clearCells(bad);
      }
    } finally {
      checking.current = false;
    }
  };

  return (
    <>
      <div class="qtext">
        {prompt}
        {speak && <SpeakerButton onClick={speak} />}
      </div>
      <div class="padhost" ref={host} />
      <div class="row">
        <button class="btn soft" onClick={() => pad.current?.undo()}>한 획 지우기</button>
        <button class="btn soft" onClick={() => pad.current?.clear()}>다 지우기</button>
        <button class="btn go" onClick={check}>다 썼어!</button>
      </div>
      <div class="msg">{msg}</div>
    </>
  );
}

/* ---------------- 카드 넘기기 ---------------- */

export interface CardsProps<T> {
  list: T[];
  card: (x: T) => { body: ComponentChildren; speak: () => void };
  chips?: [string, number][];
  playKey: string;
  back: () => void;
  onFinish?: () => void;
  toMap?: () => void;
}

export function Cards<T>({ list, card, chips, playKey, back, onFinish, toMap }: CardsProps<T>) {
  const [i, setI] = useState(0);
  const seenEnd = useRef(false);
  const c = card(list[i]);
  useEffect(() => { c.speak(); }, [i]);
  const move = (d: number) => {
    const n = i + d;
    if (n < 0 || n >= list.length) return;
    sfx.pop();
    setI(n);
  };
  const finish = () => {
    if (!seenEnd.current) {
      seenEnd.current = true;
      addStars(2);
      recordPlay(playKey);
      onFinish?.();
      toast('다 봤어! ⭐+2');
      confetti();
      say(LINES.allSeen);
    }
    (toMap ?? back)();
  };
  return (
    <>
      <div class="ptop">
        <BackButton onClick={back} />
        <div class="prog">{i + 1} / {list.length}</div>
        <Buddy />
      </div>
      <div class="stage">
        <div class="card">
          <button class="nav" aria-label="이전" onClick={() => move(-1)} disabled={i === 0}><IconBack size={44} /></button>
          <div class="cbody">
            {c.body}
            <SpeakerButton onClick={c.speak} label="듣기" />
          </div>
          <button class="nav" aria-label="다음" onClick={() => move(1)} disabled={i === list.length - 1}><IconNext size={44} /></button>
        </div>
        {chips && (
          <div class="chips">
            {chips.map(([lab, idx]) => (
              <button key={idx} class={`chip ${idx === i ? 'on' : ''}`} onClick={() => setI(idx)}>{lab}</button>
            ))}
          </div>
        )}
        {i === list.length - 1 && <button class="btn go" onClick={finish}>다 봤어!</button>}
      </div>
    </>
  );
}
