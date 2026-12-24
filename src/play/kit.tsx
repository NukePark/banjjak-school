// 놀이 공통 틀: 한 판(Round), 고르기(ChoiceQ), 말하기(SpeakQ), 쓰기(WriteQ), 카드 넘기기(Cards)
import type { ComponentChildren, VNode } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { say, sfx, hush, whenQuiet, type Part } from '../core/audio';
import { nameCall } from '../core/name';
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
import { flushUsage, stampedNow } from '../core/usage';

/** 문제 하나를 끝낼 때 부른다. ok = 결국 맞혔는가, first = 첫 시도에 맞혔는가 */
export type Done = (ok: boolean, first?: boolean) => void;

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
      <div class="endbox">
        <div class="end-top">
          <span class={`end-char ${d.cls}`}><CharacterView ch={ch} outfit={s.eq[ch]} /></span>
          <div class="bigstar"><StarIcon size={130} /></div>
        </div>
        <h2>별 {stars}개 모았어!</h2>
        <div class="end-stars" aria-hidden="true">{Array.from({ length: Math.min(stars, 12) }, (_, i) => <span key={i} style={`--i:${i}`}><StarIcon size={34} /></span>)}</div>
        <div class="sub">{callName(childName())}, 정말 잘했어</div>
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
  itemKey?: (q: Q) => string;
  back: () => void;
  again: () => void;
  onFinish?: () => void;
  /** 모험 지도에서 왔으면 끝난 뒤 지도로 */
  toMap?: () => void;
}

export function Round<Q>({ playKey, qs: qsIn, render, itemKey, back, again, onFinish, toMap }: RoundProps<Q>) {
  // 문제 목록은 시작할 때 한 번만 정한다 (화면이 다시 그려져도 바뀌지 않게)
  const [qs] = useState(qsIn);
  const [i, setI] = useState(0);
  const [got, setGot] = useState(0);
  const used = useRef(-1);
  const finished = i >= qs.length;

  useEffect(() => {
    if (finished) celebrate(playKey, got, onFinish);
  }, [finished]);

  const done: Done = (ok, first = ok) => {
    if (used.current === i) return;
    used.current = i;
    recordAnswer(itemKey?.(qs[i]), first);
    if (ok) {
      setGot((g) => g + 1);
      addStars(1);
    }
    // 잠깐 쉬고, 칭찬·정답 알려 주기 말이 끝나면 다음 문제로
    setTimeout(() => whenQuiet().then(() => setI((x) => x + 1)), ok ? 1500 : 1000);
  };
  // 한 문제 화면은 한 번만 만든다 (별 수가 바뀌어 다시 그려져도 보기가 섞이지 않게)
  const node = useMemo(() => (finished ? null : render(qs[i], done)), [i]);

  if (finished) return <FinishScreen stars={got + 2} back={back} again={again} toMap={toMap} />;

  return (
    <>
      <div class="ptop">
        <BackButton onClick={back} />
        <div class="dots" aria-label={`${qs.length}문제 중 ${i + 1}번째`}>
          {qs.map((_, k) => <i key={k} class={k < i ? 'd' : k === i ? 'c' : ''} />)}
        </div>
        <Buddy />
      </div>
      <div class="stage" key={i} data-q={i}>
        {node}
      </div>
    </>
  );
}

/* ---------------- 고르기 ---------------- */

/**
 * 고르기 판정 (화면 모양과 따로): 맞히면 칭찬, 틀리면 "다시 해 볼까?", 두 번 틀리면 정답을 보여 주고 넘어간다.
 * marks[k] = 'right' | 'wrong' | 'hint'
 */
export function useChoice<V>(opts: { values: V[]; answer: V; done: Done; speak?: () => void; reveal?: () => void; onRight?: (k: number) => void; after?: Part[] }) {
  const { values, answer, done, speak, reveal, onRight, after } = opts;
  const [marks, setMarks] = useState<Record<number, string>>({});
  const tries = useRef(0);
  const locked = useRef(false);
  useEffect(() => { speak?.(); }, []);
  const pickAt = (k: number) => {
    if (locked.current) return;
    if (values[k] === answer) {
      locked.current = true;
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
    setTimeout(() => setMarks((m) => ({ ...m, [k]: m[k] === 'wrong' ? '' : m[k] })), 450);
    if (tries.current >= 2) {
      locked.current = true;
      const ak = values.findIndex((x) => x === answer);
      setMarks((m) => ({ ...m, [ak]: 'hint' }));
      (reveal ?? speak)?.();
      setTimeout(() => done(false), 2400);
    } else say(LINES.tryAgain);
  };
  return { marks, pickAt };
}

export interface Choice<V> { v: V; label: ComponentChildren; cls?: string }
export interface ChoiceQProps<V> {
  prompt: ComponentChildren;
  visual?: ComponentChildren;
  speak?: () => void;
  choices: Choice<V>[];
  answer: V;
  cls?: string;
  /** 두 번 틀렸을 때 정답 알려 주기 */
  reveal?: () => void;
  /** 맞힌 뒤 칭찬에 이어 들려줄 말 (정답 다시 듣기) */
  after?: Part[];
  done: Done;
}

export function ChoiceQ<V>({ prompt, visual, speak, choices, answer, cls = '', reveal, after, done }: ChoiceQProps<V>) {
  const { marks, pickAt } = useChoice({ values: choices.map((c) => c.v), answer, done, speak, reveal, after });
  return (
    <>
      <div class="qtext">
        {prompt}
        {speak && <SpeakerButton onClick={speak} />}
      </div>
      {visual}
      <div class={`choices ${cls}`}>
        {choices.map((c, k) => (
          <button
            key={k}
            class={`ch ${c.cls ?? ''} ${marks[k] ?? ''}`}
            style={{ '--d': `${(k * 0.35).toFixed(2)}s` }}
            data-answer={c.v === answer ? '1' : undefined}
            onClick={() => pickAt(k)}
          >
            {c.label}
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
}

export function SpeakQ({ show, lang, ok, hear, done }: SpeakQProps) {
  const [self, setSelf] = useState(!micUsable());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(self ? '크게 말해 보고 동그라미를 눌러!' : '마이크를 누르고 말해 봐!');
  const tries = useRef(0);
  const fin = useRef(false);
  useEffect(() => { say(self ? LINES.sayAndTap : LINES.pressMic); }, []);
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
      praise();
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
    praise();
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
      {self && <p class="note">마이크를 쓸 수 없어서, 말한 뒤 직접 눌러요.</p>}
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
