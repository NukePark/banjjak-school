// 부모 설정: 덧셈 문제로 잠금
import { useRef, useState } from 'preact/hooks';
import { say, en } from '../core/audio';
import { canCallName, nameCall } from '../core/name';
import { sino } from '../core/korean';
import { randInt } from '../core/random';
import { LINES } from '../content/lines';
import { addStars, exportRecord, mutate, readRecordFile, replaceState, resetState, state, type State } from '../core/store';
import { micStatus } from '../core/listen';
import { applyUpdate, isStandalone, needRefresh, offlineReady } from '../core/pwa';
import { Dialog } from '../ui/bits';
import { closeModal, goHome, openModal } from '../ui/router';
import { toast } from '../ui/fx';

export function openParentGate() {
  openModal(<ParentGate />);
}

function ParentGate() {
  const [[a, b]] = useState(() => [randInt(12, 29), randInt(13, 39)]);
  const [v, setV] = useState('');
  const ok = () => {
    if (+v === a + b) openModal(<SettingsDialog />);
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

const LEVELS = ['너그럽게', '보통', '정확하게'];
const MIC_NOTE: Record<string, string> = {
  ok: '쓸 수 있어 보여요. 처음 누를 때 마이크 허용을 눌러 주세요. (인터넷이 필요할 수 있어요)',
  blocked: '이번 실행에서는 쓸 수 없어요(권한 거부 또는 인터넷 없음). 말하기 놀이는 말한 뒤 동그라미를 누르는 방식으로 바뀝니다.',
  none: '이 브라우저에서는 쓸 수 없어요. 말하기 놀이는 말한 뒤 동그라미를 누르는 방식으로 바뀝니다.',
};

function SettingsDialog() {
  const s = state.value;
  const set = (fn: (st: State) => void) => mutate(fn);
  const file = useRef<HTMLInputElement>(null);
  const [armed, setArmed] = useState(false);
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
    <Dialog>
      <h3>부모 설정</h3>
      <label>부르는 이름 (예: 지우)
        <input class="inp" value={s.profile.name} maxLength={8} onInput={(e) => set((st) => (st.profile.name = e.currentTarget.value.trim()))} />
      </label>
      {s.profile.name && s.settings.voice === 'clips' && !canCallName(s.profile.name) && (
        <p class="note">이 이름은 앱 목소리에 아직 없어서, 목소리가 섞이지 않게 이름은 부르지 않아요. (화면에는 나와요)</p>
      )}
      <label>이름 쓰기 연습 글자 (성까지 쓰려면 성 포함, 최대 4글자)
        <input class="inp" value={s.profile.writeName} maxLength={4} onInput={(e) => set((st) => (st.profile.writeName = e.currentTarget.value.trim()))} />
      </label>
      <label>읽어 주는 목소리
        <select class="inp" value={s.settings.voice} onChange={(e) => set((st) => (st.settings.voice = e.currentTarget.value as 'clips' | 'device'))}>
          <option value="clips">앱에 들어 있는 목소리 (오프라인)</option>
          <option value="device">이 기기의 목소리</option>
        </select>
      </label>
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
          <div>이 기록으로 바꿀까요? (별 {pending.stars}개, 놀이 {Object.values(pending.done).reduce((a, b) => a + b, 0)}번)<br />지금 기록은 사라져요.</div>
          <div class="row">
            <button class="btn soft" onClick={() => setPending(null)}>취소</button>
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
        }}>{armed ? '정말 지울까요? 한 번 더 누르기' : '처음부터 (기록 지우기)'}</button>
      </div>
      <button class="btn go" onClick={closeModal}>닫기</button>
    </Dialog>
  );
}
