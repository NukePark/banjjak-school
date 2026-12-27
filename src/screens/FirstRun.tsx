// 처음 실행: 부모님이 아이 이름을 넣는다 (기기 안에만 저장)
import { useState } from 'preact/hooks';
import { loadFailed, mutate } from '../core/store';
import { isStandalone } from '../core/pwa';
import { StarIcon } from '../ui/bits';

export function FirstRun() {
  const [name, setName] = useState('');
  const [writeName, setWriteName] = useState('');
  const start = () =>
    mutate((s) => {
      s.profile.name = name.trim();
      s.profile.writeName = writeName.trim();
      s.setupDone = true;
    });
  if (loadFailed.value) return (
    <div class="firstrun">
      <div class="frbox">
        <h2>잠깐만요!</h2>
        <p class="sub">저장된 기록을 읽지 못했어요. 기록은 그대로 있으니, 아래 단추를 눌러 다시 열어 주세요.</p>
        <button class="btn go big-btn" onClick={() => location.reload()}>다시 열기</button>
      </div>
    </div>
  );
  return (
    <div class="firstrun">
      <div class="frbox">
        <span class="logo-star"><StarIcon size={96} /></span>
        <h2>반짝 학교에 어서 와요</h2>
        <p class="sub">부모님이 먼저 설정해 주세요. 이름은 이 기기 안에만 저장되고 어디로도 보내지 않아요.</p>
        <label>아이를 부를 이름 (예: 지우, Emma)
          <input class="inp" value={name} maxLength={16} onInput={(e) => setName(e.currentTarget.value)} />
        </label>
        <label>이름 쓰기 연습 글자 (성까지 쓰려면 성 포함, 비워 두면 부르는 이름)
          <input class="inp" value={writeName} maxLength={4} onInput={(e) => setWriteName(e.currentTarget.value)} />
        </label>
        {!isStandalone() && (
          <p class="note">
            아이패드에서는 사파리 주소창 옆 <b>공유 버튼</b> → <b>홈 화면에 추가</b>를 누르면 앱처럼 쓰고, 인터넷 없이도 돼요.
          </p>
        )}
        <button class="btn go big-btn" onClick={start}>시작하기</button>
        <p class="note">나중에 오른쪽 위 톱니바퀴(부모 설정)에서 바꿀 수 있어요.</p>
      </div>
    </div>
  );
}
