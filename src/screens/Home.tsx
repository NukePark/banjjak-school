import { say, sfx, tts } from '../core/audio';
import { callName } from '../core/korean';
import { pick } from '../core/random';
import { childName, state } from '../core/store';
import { LINES } from '../content/lines';
import { charById } from '../characters';
import { CharacterView } from '../ui/CharacterView';
import { go, goWorld } from '../ui/router';

export function Home() {
  const s = state.value;
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const c = charById(ch);
  const outfit = s.eq[ch] ?? { acc: [], col: {} };
  const tapChar = () => {
    const line = pick([LINES.hello, LINES.letsStudy, LINES.starsForClothes]);
    if (line === LINES.hello && s.profile.name) say(tts(callName(childName()) + ','), line);
    else say(line);
  };
  return (
    <div class="hero">
      <button class={`scene ${c.world}`} onClick={tapChar} aria-label={`${c.name}에게 말 걸기`}>
        <div class="hello">{callName(childName())}, 오늘은 뭐 할까?</div>
        <CharacterView ch={ch} outfit={outfit} />
      </button>
      <div class="worlds">
        <button class="world w-num" onClick={() => { sfx.pop(); goWorld('num'); say(LINES.welcomeNum); }}>
          <b>1 2 3</b><span>숫자 나라</span>
        </button>
        <button class="world w-kor" onClick={() => { sfx.pop(); goWorld('kor'); say(LINES.welcomeKor); }}>
          <b>가 나 다</b><span>한글 나라</span>
        </button>
        <button class="world w-eng" onClick={() => { sfx.pop(); goWorld('eng'); say(LINES.welcomeEng); }}>
          <b>A B C</b><span>영어 나라</span>
        </button>
        <button class="world w-closet" onClick={() => { sfx.pop(); go({ name: 'closet' }); say(LINES.welcomeCloset); }}>
          <b>옷장</b><span>별로 꾸미기</span>
        </button>
      </div>
    </div>
  );
}
