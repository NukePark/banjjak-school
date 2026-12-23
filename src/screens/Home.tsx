import { sfx, say } from '../core/audio';
import { callName } from '../core/korean';
import { nameCall } from '../core/name';
import { pick } from '../core/random';
import { childName, state } from '../core/store';
import { LINES } from '../content/lines';
import { charById } from '../characters';
import { CharacterView } from '../ui/CharacterView';
import { Pic } from '../ui/bits';
import { go, goWorld } from '../ui/router';
import { HeartGift } from '../village/hearts';
import { talkLine, useDance } from '../village/parts';
import { enterVillage, villageNews } from '../village/Village';

export function Home() {
  const s = state.value;
  const ch = s.own.includes(s.cur) ? s.cur : 'mermaid';
  const c = charById(ch);
  const d = useDance(ch);
  const tapChar = () => {
    d.go(false);
    const line = pick([talkLine(ch), LINES.letsStudy, LINES.starsForClothes, talkLine(ch)]);
    if (line === LINES.hello) say(...nameCall(), line);
    else say(line);
  };
  return (
    <div class="hero">
      <div class={`scene world-${c.world}`}>
        <button class="scene-tap" onClick={tapChar} aria-label={`${c.name}에게 말 걸기`}>
          <div class="hello">{callName(childName())}, 오늘은 뭐 할까?</div>
          <span class={`home-char ${d.cls}`}><CharacterView ch={ch} outfit={s.eq[ch]} /></span>
        </button>
        <HeartGift ch={ch} />
      </div>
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
        <button class="world w-village" aria-label="친구 마을" onClick={enterVillage}>
          <span class="vill-text"><b>친구 마을</b><span>방 · 정원 · 요리 · 스티커 · 놀이공원</span></span>
          <span class="vill-pics"><Pic id="house" size="md" /><Pic id="sunflower" size="md" /><Pic id="ferris" size="md" /></span>
          {villageNews() && <span class="news">!</span>}
        </button>
      </div>
    </div>
  );
}
