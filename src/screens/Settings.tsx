// 부모 화면: 덧셈 문제로 잠금. [기록] 아이가 얼마나, 무엇을 잘하고 어려워하는지 · [설정] 이름·목소리·판정·시간 약속·백업
import { useRef, useState } from 'preact/hooks';
import { say, en } from '../core/audio';
import { canCallName, nameCall } from '../core/name';
import { sino } from '../core/korean';
import { randInt } from '../core/random';
import { LINES } from '../content/lines';
import { addStars, exportRecord, mutate, readRecordFile, replaceState, resetState, state, today, type State } from '../core/store';
import { gotCount, LETTER_PAGES, stageOf } from '../core/letters';
import { addKid, askWho, FACES, freeFace, kidId, kidList, MAX_KIDS, removeKid, viewKid } from '../core/kids';
import { micStatus } from '../core/listen';
import { applyUpdate, isStandalone, needRefresh, offlineReady } from '../core/pwa';
import { flushUsage, limitToday, usedToday } from '../core/usage';
import { mapKey } from '../games/map';
import { curLevel, WORLD_IDS, worldDef } from '../games/worlds';
import { Dialog, Pic } from '../ui/bits';
import { IconChart, IconClock } from '../ui/icons';
import { closeModal, goHome, openModal } from '../ui/router';
import { toast } from '../ui/fx';

export function openParentGate() {
  openModal(<ParentGate />);
}

/** 부모 화면 열기. switched = 다른 아이를 보려고 다시 연 것 (닫으면 누가 놀지 다시 묻는다) */
export function openParentDialog(switched = false) {
  flushUsage();
  openModal(<ParentDialog switched={switched} />);
}

function ParentGate() {
  const [[a, b]] = useState(() => [randInt(12, 29), randInt(13, 39)]);
  const [v, setV] = useState('');
  const ok = () => {
    if (+v === a + b) openParentDialog();
    else setV('');
  };
  return (
    <Dialog>
      <h3>엄마·아빠 확인</h3>
      <div style="font-size:32px">{a} + {b} = ?</div>
      <input class="inp" inputMode="numeric" autoComplete="off" value={v} onInput={(e) => setV(e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && ok()} />
      <div class="row">
        <button class="btn soft" onClick={closeModal}>닫기</button>
        <button class="btn go" onClick={ok}>확인</button>
      </div>
    </Dialog>
  );
}

function ParentDialog({ switched }: { switched: boolean }) {
  const [tab, setTab] = useState<'report' | 'settings'>('report');
  const [adding, setAdding] = useState(false);
  const close = () => (switched ? void askWho() : closeModal());
  const list = kidList();
  return (
    <div class="ov" onClick={(e) => e.target === e.currentTarget && close()}>
      <div class="dlg parent" role="dialog" aria-modal="true">
        <h3>부모 설정</h3>
        <div class="kidrow">
          {list.map((k) => (
            <button key={k.id} class={`kidchip ${k.id === kidId.value ? 'on' : ''}`} aria-pressed={k.id === kidId.value} onClick={() => k.id !== kidId.value && void viewKid(k.id)}>
              <Pic id={k.face} size="sm" />{k.name || '이름 없음'}
            </button>
          ))}
          {list.length < MAX_KIDS && <button class={`kidchip add ${adding ? 'on' : ''}`} onClick={() => setAdding(!adding)}>＋ 아이 추가</button>}
        </div>
        {adding ? <AddKid cancel={() => setAdding(false)} /> : <>
        {list.length > 1 && <p class="note">지금 보는 것은 <b>{list.find((k) => k.id === kidId.value)?.name || '이름 없는 아이'}</b>의 기록과 설정이에요. 다른 아이를 누르면 그 아이 것으로 바뀌어요.</p>}
        <div class="ptabs" role="tablist">
          <button class={`ptab ${tab === 'report' ? 'on' : ''}`} role="tab" aria-selected={tab === 'report'} onClick={() => setTab('report')}><IconChart /> 기록</button>
          <button class={`ptab ${tab === 'settings' ? 'on' : ''}`} role="tab" aria-selected={tab === 'settings'} onClick={() => setTab('settings')}><IconClock /> 설정</button>
        </div>
        {tab === 'report' ? <Report /> : <Settings />}
        <button class="btn go" onClick={close}>닫기</button>
        </>}
      </div>
    </div>
  );
}

/* ---------- 아이 추가 ---------- */

/** 동물 얼굴 고르기. 다른 아이가 쓰는 것은 고를 수 없다 */
function FacePick({ value, pick }: { value: string; pick: (f: string) => void }) {
  const used = kidList().map((k) => k.face).filter((f) => f !== value);
  return (
    <div class="faces" role="group" aria-label="동물 얼굴">
      {FACES.map((f) => <button key={f} class={`facebtn ${f === value ? 'on' : ''}`} data-face={f} aria-pressed={f === value} disabled={used.includes(f)} onClick={() => pick(f)}><Pic id={f} size="md" /></button>)}
    </div>
  );
}

function AddKid({ cancel }: { cancel: () => void }) {
  const [name, setName] = useState('');
  const [writeName, setWriteName] = useState('');
  const [face, setFace] = useState(freeFace);
  const [busy, setBusy] = useState(false);
  const add = async () => {
    setBusy(true);
    try { await addKid({ name, writeName, face }); } catch { setBusy(false); toast('저장하지 못했어요. 다시 해 주세요'); }
  };
  return (
    <div class="addkid">
      <p class="note">새 아이는 별 5개로 처음부터 시작해요. 지금 아이의 별·친구·기록은 그대로 있어요. 이름은 이 기기 안에만 저장돼요.</p>
      <label>새 아이를 부를 이름 (예: 지우, Emma)
        <input class="inp" value={name} maxLength={16} onInput={(e) => setName(e.currentTarget.value)} />
      </label>
      {name.trim() && state.value.settings.voice === 'clips' && !canCallName(name.trim()) && (
        <p class="note">이 이름은 앱 목소리에 아직 없어서, 목소리가 섞이지 않게 이름은 부르지 않아요. (화면에는 나와요)</p>
      )}
      <label>새 아이의 이름 쓰기 연습 글자 (비워 두면 부르는 이름)
        <input class="inp" value={writeName} maxLength={4} onInput={(e) => setWriteName(e.currentTarget.value)} />
      </label>
      <div class="lbl">동물 얼굴 (글을 못 읽어도 자기 것을 알아보게, 아이가 직접 고르면 좋아요)</div>
      <FacePick value={face} pick={setFace} />
      <div class="row">
        <button class="btn soft" onClick={cancel}>취소</button>
        <button class="btn go" disabled={!name.trim() || busy} onClick={() => void add()}>이 아이 더하기</button>
      </div>
    </div>
  );
}

/* ---------- 기록 ---------- */

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** 문제 기록 이름 → 어느 영역의 무엇인지 */
const AREAS: { name: string; pre: string[] }[] = [
  { name: '숫자', pre: ['num', 'add'] },
  { name: '한글', pre: ['vow', 'cons', 'first', 'syl', 'koword'] },
  { name: '영어', pre: ['en', 'enl', 'enword'] },
  { name: '쓰기', pre: ['write', 'trace'] },
];

function Report() {
  const s = state.value;
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(now.getDate() - (6 - i)); return d; });
  const rec = (d: Date) => s.days[ymd(d)] ?? { plays: 0, stars: 0, sec: 0 };
  const max = Math.max(1, ...days.map((d) => rec(d).plays));
  const t = s.days[today()] ?? { plays: 0, stars: 0 };
  const weekMin = Math.round(days.reduce((n, d) => n + (rec(d).sec ?? 0), 0) / 60);
  const played = Object.values(s.days).filter((d) => d.plays > 0).length;

  const items = Object.entries(s.stats).map(([key, r]) => { const i = key.indexOf(':'); return { pre: key.slice(0, i), label: key.slice(i + 1), ...r, n: r.ok + r.miss }; });
  const area = (pre: string[]) => {
    const mine = items.filter((x) => pre.includes(x.pre));
    const hard = mine.filter((x) => x.n >= 2 && x.miss / x.n >= 0.4).sort((a, b) => b.miss / b.n - a.miss / a.n || b.miss - a.miss).slice(0, 8);
    const good = mine.filter((x) => x.ok >= 3 && x.miss / x.n <= 0.2).sort((a, b) => b.ok - a.ok).slice(0, 8);
    return { tried: mine.length, hard, good };
  };

  return (
    <>
      <div class="rep-cards">
        <div class="rep-card"><b>{t.plays}판</b><small>오늘 끝낸 놀이</small></div>
        <div class="rep-card"><b>{Math.round(usedToday() / 60)}분</b><small>오늘 쓴 시간{limitToday() ? ` (약속 ${limitToday()}분)` : ''}</small></div>
        <div class="rep-card"><b>{played}일</b><small>놀이한 날 · 별 {s.earned}개</small></div>
      </div>

      <h4 class="rep-h">지난 7일 (끝낸 놀이 수 · 모두 {weekMin}분)</h4>
      <div class="rep-bars">
        {days.map((d, i) => (
          <div key={i} class={i === 6 ? 'today' : ''}>
            <span>{rec(d).plays || ''}</span>
            <i style={`height:${(rec(d).plays / max) * 72}px`} />
            <span>{['일', '월', '화', '수', '목', '금', '토'][d.getDay()]}</span>
          </div>
        ))}
      </div>

      <h4 class="rep-h">어디까지 왔나</h4>
      {WORLD_IDS.map((w) => {
        const def = worldDef(w);
        const lv = curLevel(def);
        const maps = def.levels.reduce((n, l) => n + (s.maps[mapKey(w, l.n)]?.made ?? 0), 0);
        return (
          <div key={w} class="rep-world">
            <span>{def.title}</span>
            <span class="meter"><i style={`width:${(lv.n / def.levels.length) * 100}%`} /></span>
            <span>{lv.n}단계 ({lv.name}) · 지도 {maps}장</span>
          </div>
        );
      })}

      <h4 class="rep-h">글자 외우기</h4>
      {LETTER_PAGES.map((p) => (
        <div key={p.id} class="rep-letters" data-page={p.id}>
          <span>{p.name} {gotCount(p.syms)}/{p.syms.length}</span>
          {p.syms.map((x) => <i key={x.key} class={stageOf(x.key)}>{x.text}</i>)}
        </div>
      ))}
      <p class="note">진한 초록은 다른 날에도 첫 번에 맞힌 글자(외웠어요), 연한 초록은 세 번 이어서 맞힌 글자(다른 날 한 번 더 맞히면 외운 글자), 노랑은 지금 배우는 글자예요. 이름을 듣고 글자를 고르는 놀이에서만 세요.</p>

      {AREAS.map((a) => {
        const r = area(a.pre);
        if (!r.tried) return null;
        return (
          <div key={a.name} style="display:grid;gap:6px">
            <h4 class="rep-h">{a.name}</h4>
            {r.hard.length > 0 && <div class="rep-tags">{r.hard.map((x) => <span key={x.pre + x.label} class="rep-tag hard">{x.label}<small>{x.miss}/{x.n} 틀림</small></span>)}</div>}
            {r.good.length > 0 && <div class="rep-tags">{r.good.map((x) => <span key={x.pre + x.label} class="rep-tag">{x.label}</span>)}</div>}
            {!r.hard.length && !r.good.length && <p class="rep-empty">아직 기록이 적어요. 몇 판 더 하면 잘하는 것과 어려워하는 것이 나와요.</p>}
          </div>
        );
      })}
      {!items.length && <p class="rep-empty">아직 기록이 없어요. 놀이를 하면 여기에 잘하는 것(초록)과 더 연습할 것(주황)이 나와요.</p>}
      <p class="note">주황은 첫 시도에 자주 틀린 것, 초록은 세 번 넘게 바로 맞힌 것이에요. 자주 틀리는 것은 앱이 알아서 더 자주 내요.</p>
    </>
  );
}

/* ---------- 설정 ---------- */

const LEVELS = ['너그럽게', '보통', '정확하게'];
const MIC_NOTE: Record<string, string> = {
  ok: '쓸 수 있어 보여요. 처음 누를 때 마이크 허용을 눌러 주세요. (인터넷이 필요할 수 있어요)',
  blocked: '이번 실행에서는 쓸 수 없어요(권한 거부 또는 인터넷 없음). 말하기 놀이는 말한 뒤 동그라미를 누르는 방식으로 바뀝니다.',
  none: '이 브라우저에서는 쓸 수 없어요. 말하기 놀이는 말한 뒤 동그라미를 누르는 방식으로 바뀝니다.',
  off: '꺼 두었어요. 말하기 놀이는 말한 뒤 동그라미를 누르는 방식으로 해요.',
};

function Settings() {
  const s = state.value;
  const set = (fn: (st: State) => void) => mutate(fn);
  const file = useRef<HTMLInputElement>(null);
  const [armed, setArmed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const many = kidList().length > 1;
  const me = s.profile.name || '이름 없는 아이';
  const [pending, setPending] = useState<State | null>(null);

  const onImport = async (f?: File) => {
    if (!f) return;
    try {
      setPending(await readRecordFile(f));
    } catch (e) {
      toast((e as Error).message || '파일을 읽지 못했어요');
    }
  };

  return (
    <>
      <label>부르는 이름 (예: 지우, Emma)
        <input class="inp" value={s.profile.name} maxLength={16} onInput={(e) => set((st) => (st.profile.name = e.currentTarget.value.trimStart()))} />
      </label>
      {s.profile.name && s.settings.voice === 'clips' && !canCallName(s.profile.name) && (
        <p class="note">이 이름은 앱 목소리에 아직 없어서, 목소리가 섞이지 않게 이름은 부르지 않아요. (화면에는 나와요)</p>
      )}
      <label>이름 쓰기 연습 글자 (성까지 쓰려면 성 포함, 최대 4글자)
        <input class="inp" value={s.profile.writeName} maxLength={4} onInput={(e) => set((st) => (st.profile.writeName = e.currentTarget.value.trim()))} />
      </label>
      {many && <><div class="lbl">동물 얼굴 ("누가 놀까?" 화면에 나와요)</div><FacePick value={kidList().find((k) => k.id === kidId.value)!.face} pick={(f) => set((st) => (st.face = f))} /></>}
      <label>시간 약속 (하루에 놀이하는 시간{many ? ', 아이마다 따로' : ''})
        <select class="inp" value={s.settings.dailyMin} onChange={(e) => set((st) => (st.settings.dailyMin = +e.currentTarget.value))}>
          <option value={0}>정하지 않음</option>
          {[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m}분</option>)}
        </select>
      </label>
      {s.settings.dailyMin > 0 && (
        <div class="row" style="justify-content:flex-start">
          <span class="note">오늘 {Math.round(usedToday() / 60)}분 / {limitToday()}분. 다 쓰면 친구가 "오늘은 여기까지!" 하고 친구 마을만 열어 둬요.</span>
          <button class="btn soft" onClick={() => set((st) => { const e = st.settings.extra; st.settings.extra = { day: today(), min: (e?.day === today() ? e.min : 0) + 10 }; })}>오늘 10분 더</button>
        </div>
      )}
      <label>읽어 주는 목소리
        <select class="inp" value={s.settings.voice} onChange={(e) => set((st) => (st.settings.voice = e.currentTarget.value as 'clips' | 'device'))}>
          <option value="clips">앱에 들어 있는 목소리 (오프라인)</option>
          <option value="device">이 기기의 목소리</option>
        </select>
      </label>
      <p class="note">앱에 들어 있는 목소리는 사람이 녹음한 것이 아니라 AI(Supertonic 3)가 만든 소리예요.</p>
      <label>말 빠르기
        <input type="range" min="0.6" max="1.2" step="0.05" value={s.settings.rate} onInput={(e) => set((st) => (st.settings.rate = +e.currentTarget.value))} />
      </label>
      <label>말하기 판정
        <select class="inp" value={s.settings.micLv} onChange={(e) => set((st) => (st.settings.micLv = +e.currentTarget.value))}>
          {LEVELS.map((t, i) => <option key={i} value={i}>{t}</option>)}
        </select>
      </label>
      <label>쓰기 판정
        <select class="inp" value={s.settings.writeLv} onChange={(e) => set((st) => (st.settings.writeLv = +e.currentTarget.value))}>
          {LEVELS.map((t, i) => <option key={i} value={i}>{t}</option>)}
        </select>
      </label>
      <label class="chk"><input type="checkbox" checked={s.settings.mic !== false} onChange={(e) => set((st) => (st.settings.mic = e.currentTarget.checked))} /> 말하기 놀이에서 마이크 쓰기 (끄면 "말하고 ⭕ 누르기"로 해요)</label>
      <label class="chk"><input type="checkbox" checked={s.settings.sfx} onChange={(e) => set((st) => (st.settings.sfx = e.currentTarget.checked))} /> 효과음</label>
      <label class="chk"><input type="checkbox" checked={s.settings.unlockAll} onChange={(e) => set((st) => (st.settings.unlockAll = e.currentTarget.checked))} /> 숫자 6·7단계 바로 열기</label>

      <p class="note">마이크: {MIC_NOTE[micStatus()]}</p>
      <p class="note">
        오프라인: {offlineReady.value ? '준비 완료 — 인터넷 없이도 돼요.' : '준비 중이거나 아직 안 됐어요. 인터넷에 연결된 채로 잠시 기다려 주세요.'}
        {!isStandalone() && ' 사파리 공유 버튼 → "홈 화면에 추가"로 설치해 주세요.'}
      </p>
      <p class="note">지금까지 모은 별 {s.earned}개 · 남은 별 {s.stars}개 · 앱 버전 {__APP_VERSION__}</p>
      {needRefresh.value && (
        <button class="btn go" onClick={applyUpdate}>새로 바뀌었어요 — 지금 적용하기</button>
      )}

      <div class="row">
        <button class="btn soft" onClick={() => { addStars(10); toast('별 +10'); }}>별 +10</button>
        <button class="btn soft" onClick={() => say(...nameCall(), LINES.hello, sino(36), en('apple'))}>목소리 시험</button>
      </div>
      <div class="row">
        <button class="btn soft" onClick={async () => { const r = await exportRecord(); if (r === 'downloaded') toast('기록 파일을 저장했어요'); }}>기록 내보내기</button>
        <button class="btn soft" onClick={() => file.current?.click()}>기록 가져오기</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { onImport(e.currentTarget.files?.[0]); e.currentTarget.value = ''; }} />
      </div>
      {pending && (
        <div class="confirm">
          <div>이 기록으로 바꿀까요? (별 {pending.stars}개, 놀이 {Object.values(pending.done).reduce((a, b) => a + b, 0)}번)<br />{pending.profile.name && pending.profile.name !== s.profile.name ? <b>파일은 {pending.profile.name}의 기록이고, 지금은 {me}의 화면이에요. </b> : ''}바꾸면 {many ? me + '의 ' : ''}지금 기록은 사라져요.</div>
          <div class="row">
            <button class="btn soft" onClick={() => setPending(null)}>취소</button>
            {kidList().length < MAX_KIDS && <button class="btn soft" onClick={() => void addKid({ ...pending.profile, face: freeFace() }, pending).catch(() => toast('저장하지 못했어요. 다시 해 주세요'))}>새 아이로 추가하기</button>}
            <button class="btn go" onClick={() => { replaceState(pending); setPending(null); toast('기록을 가져왔어요'); }}>바꾸기</button>
          </div>
        </div>
      )}
      <div class="row">
        <button class="btn soft danger" onClick={() => {
          if (!armed) return setArmed(true);
          resetState();
          closeModal();
          goHome();
        }}>{armed ? '정말 지울까요? 한 번 더 누르기' : many ? `${me}: 처음부터 (기록 지우기)` : '처음부터 (기록 지우기)'}</button>
        {many && <button class="btn soft danger" onClick={() => (leaving ? void removeKid() : setLeaving(true))}>{leaving ? `정말 ${me}의 기록을 모두 지우고 뺄까요? 한 번 더 누르기` : `${me}: 이 기기에서 빼기`}</button>}
      </div>
    </>
  );
}
