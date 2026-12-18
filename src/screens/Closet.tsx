import { useState } from 'preact/hooks';
import { say, sfx } from '../core/audio';
import { josa } from '../core/korean';
import { mutate, state } from '../core/store';
import { LINES } from '../content/lines';
import { CHARACTERS, ITEMS, charById, charGreeting, type CharId, type ItemDef } from '../characters';
import { BackButton, Dialog, Pic, StarIcon } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { closeModal, goHome, openModal } from '../ui/router';
import { confetti, toast } from '../ui/fx';

function confirmBuy(question: string, line: string, yes: () => void) {
  say(line);
  openModal(
    <Dialog>
      <div>{question}</div>
      <div class="row">
        <button class="btn soft" onClick={closeModal}>아니</button>
        <button class="btn go" onClick={() => { closeModal(); yes(); }}>응!</button>
      </div>
    </Dialog>,
  );
}

const isOn = (ch: CharId, it: ItemDef) => {
  const e = state.value.eq[ch];
  return it.cssVar ? e.col[it.cssVar] === it.id : e.acc.includes(it.id);
};
function wear(it: ItemDef, on: boolean) {
  mutate((s) => {
    const e = (s.eq[it.ch] ??= { acc: [], col: {} });
    if (it.cssVar) {
      if (on) e.col[it.cssVar] = it.id;
      else delete e.col[it.cssVar];
    } else {
      e.acc = e.acc.filter((x) => x !== it.id);
      if (on) e.acc.push(it.id);
    }
  });
}

export function Closet() {
  const s = state.value;
  const [view, setView] = useState<CharId>(s.cur);
  const ch = charById(view);
  const owned = s.own.includes(ch.id);
  const items = ITEMS.filter((i) => i.ch === ch.id);

  const meet = () => {
    if (s.stars < ch.cost) { say(LINES.needMoreStars); return; }
    confirmBuy(`별 ${ch.cost}개로 ${josa(ch.name, '을', '를')} 만날까?`, LINES.meetFriend, () => {
      mutate((st) => { st.stars -= ch.cost; st.own.push(ch.id); st.cur = ch.id; });
      sfx.win();
      confetti();
      say(charGreeting(ch));
    });
  };
  const tapItem = (it: ItemDef) => {
    if (!s.own.includes(it.id)) {
      if (s.stars < it.cost) { toast(`별 ${it.cost}개가 필요해!`); say(LINES.needMoreStars); return; }
      confirmBuy(`별 ${it.cost}개로 ${josa(it.name, '을', '를')} 살까?`, LINES.buyIt, () => {
        mutate((st) => { st.stars -= it.cost; st.own.push(it.id); });
        wear(it, true);
        sfx.win();
        confetti(20);
        say(LINES.wearIt);
      });
      return;
    }
    wear(it, !isOn(ch.id, it));
    sfx.pop();
  };

  return (
    <>
      <div class="wtitle">
        <BackButton onClick={goHome} />
        <h2>옷장</h2>
      </div>
      <div class="tabs">
        {CHARACTERS.map((c) => {
          const own = s.own.includes(c.id);
          return (
            <button key={c.id} class={`tab ${c.id === ch.id ? 'on' : ''} ${own ? '' : 'lock'}`} onClick={() => { setView(c.id); sfx.pop(); }}>
              {own ? '' : '🔒 '}{c.name}{own ? '' : ` ★${c.cost}`}
            </button>
          );
        })}
      </div>
      <div class="closet">
        <div class={`scene ${ch.world}`}>
          <CharacterView ch={ch.id} outfit={s.eq[ch.id] ?? { acc: [], col: {} }} />
          {owned && s.cur === ch.id && <div class="hello bottom">지금 같이 노는 친구</div>}
        </div>
        <div>
          {owned ? (
            <>
              {s.cur !== ch.id && (
                <div class="row" style="margin-bottom:12px">
                  <button class="btn go" onClick={() => { mutate((st) => (st.cur = ch.id)); sfx.ok(); toast(`${josa(ch.name, '이랑', '랑')} 놀자!`); say(LINES.letsPlay); }}>
                    이 친구랑 놀래!
                  </button>
                </div>
              )}
              <div class="items">
                {items.map((it) => {
                  const own = s.own.includes(it.id);
                  const on = own && isOn(ch.id, it);
                  return (
                    <button key={it.id} class={`item ${on ? 'on' : ''} ${own ? '' : 'locked'}`} onClick={() => tapItem(it)}>
                      {it.cssVar ? <span class="sw" style={`background:${it.swatch ?? it.value}`} /> : <Pic id={it.pic!} size="sm" />}
                      <span>{it.name}</span>
                      {own ? <span class="sub small">{on ? '입었어' : '입히기'}</span> : <span class="cost"><StarIcon size={18} /> {it.cost}</span>}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div class="stage short">
              <div class="qtext">{josa(ch.name, '을', '를')} 만나려면 별 {ch.cost}개!</div>
              <div class="sub">지금 별 {s.stars}개</div>
              <button class="btn go" onClick={meet}>{s.stars >= ch.cost ? '친구 만나기' : '별을 더 모아 오자'}</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
