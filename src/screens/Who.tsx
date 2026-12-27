// "누가 놀까?": 아이가 둘 이상이면 앱을 켤 때마다 자기 얼굴을 고른다 (core/kids.ts)
import { nameCall } from '../core/name';
import { say, sfx } from '../core/audio';
import { kidList, pickKid } from '../core/kids';
import { LINES } from '../content/lines';
import { CharacterView } from '../ui/CharacterView';
import { Pic, SpeakerButton, StarIcon } from '../ui/bits';

export function Who() {
  const list = kidList();
  const choose = (id: string) => {
    sfx.pop();
    pickKid(id);
    say(...nameCall(), LINES.hello);
  };
  return (
    <div class="who">
      <div class="who-title"><h2>누가 놀까?</h2><SpeakerButton onClick={() => say(LINES.whoPlays)} /></div>
      <div class={`who-kids n${list.length}`}>
        {list.map((k, i) => (
          <button key={k.id} class={`who-kid c${i % 6}`} data-kid={i} aria-label={k.name || '친구'} onClick={() => choose(k.id)}>
            <span class="who-face"><Pic id={k.face} size="lg" /><span class="who-friend"><CharacterView ch={k.ch} outfit={k.outfit} /></span></span>
            <b>{k.name || '친구'}</b>
            <span class="who-stars"><StarIcon size={26} />{k.stars}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
