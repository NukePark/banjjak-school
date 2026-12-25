// 친구 방: 친구마다 방과 마당. 물건을 사서 놓고, 손가락으로 끌어 옮기고, 크게·작게·뒤집기·가방에 넣기
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { say, sfx } from '../core/audio';
import { mutate, state, type Placed, type Space, type SpaceKind } from '../core/store';
import { LINES } from '../content/lines';
import { CHARACTERS, charById } from '../characters';
import { Pic, StarIcon } from '../ui/bits';
import { CharacterView } from '../ui/CharacterView';
import { confirmBuy, notEnough } from '../ui/shop';
import { confetti } from '../ui/fx';
import { IconBehind, IconFront } from '../ui/icons';
import { ScrollY } from '../ui/scroll';
import { FLOORS, PET_ITEMS, SHOP_ITEMS, WALLS, floorById, isGuest, roomItem, wallById, type RoomItem, type RoomTab, type Surface } from './data';
import { FriendStrip, ItemArt, PlaceTitle, useDance } from './parts';

type Tab = 'bag' | RoomTab | 'pet' | 'friend' | 'wall' | 'floor';
const TABS: { id: Tab; name: string; pic: string }[] = [
  { id: 'furniture', name: '가구', pic: 'couch' }, { id: 'toy', name: '장난감', pic: 'teddy' }, { id: 'outdoor', name: '바깥', pic: 'slide' },
  { id: 'nature', name: '꽃·나무', pic: 'tulip' }, { id: 'pet', name: '동물', pic: 'bunny' }, { id: 'friend', name: '초대', pic: 'party' },
  { id: 'wall', name: '벽', pic: 'palette' }, { id: 'floor', name: '바닥', pic: 'puzzle' }, { id: 'bag', name: '가방', pic: 'backpack' },
];
const MAX_ITEMS = 40;
/** 방 가로:세로 = 4:3 → 너비 %를 높이 %로 */
const H = 4 / 3;
const DEFAULTS: Record<SpaceKind, { wall: string; floor: string }> = { room: { wall: 'pink', floor: 'wood' }, yard: { wall: 'sky', floor: 'grass' } };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const spaceOf = (ch: string, kind: SpaceKind): Space => state.value.homes[ch]?.[kind] ?? { items: [] };

/* 앞뒤 순서: 놓거나 옮긴 것이 맨 앞으로 온다. 한 번도 옮기지 않은 예전 물건(z 없음)은 예전처럼 아래쪽에 놓인 것이 앞. */
const ME = { x: 50, y: 66 };
const itemZ = (p: Placed) => p.z ?? 10 + Math.round(p.y + ((roomItem(p.id)?.w ?? 20) * p.s * H) / 2);
const meZ = (me: NonNullable<Space['me']>) => me.z ?? 10 + Math.round(me.y + 21);
const allZ = (sp: Space) => [...sp.items.map(itemZ), meZ(sp.me ?? ME)];
export const frontZ = (sp: Space) => Math.max(...allZ(sp)) + 1;
export const backZ = (sp: Space) => Math.min(...allZ(sp)) - 1;
/**
 * 화면에 쌓는 순서(z-index). 깔개처럼 바닥에 까는 것은 늘 다른 물건 아래, 그 안에서만 순서를 따진다.
 * 돌려주는 표: 물건 k → z-index, 방 주인은 'me'
 */
export function stackOrder(sp: Space): Map<number | 'me', number> {
  const flat: { k: number | 'me'; z: number }[] = [], solid: { k: number | 'me'; z: number }[] = [{ k: 'me', z: meZ(sp.me ?? ME) }];
  for (const p of sp.items) (roomItem(p.id)?.flat ? flat : solid).push({ k: p.k, z: itemZ(p) });
  const out = new Map<number | 'me', number>();
  flat.sort((a, b) => a.z - b.z).forEach((e, i) => out.set(e.k, 1 + i));
  solid.sort((a, b) => a.z - b.z).forEach((e, i) => out.set(e.k, 60 + i));
  return out;
}

export function Room() {
  const s = state.value;
  const [ch, setCh] = useState<string>(s.own.includes(s.cur) ? s.cur : 'mermaid');
  const [kind, setKind] = useState<SpaceKind>('room');
  const [tab, setTab] = useState<Tab>('furniture');
  const [sel, setSel] = useState<number | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  /** 세로 화면에서 목록을 보느라 방이 화면 밖에 있으면 다시 보이게 (산 물건이 어디 놓였는지 보이도록) */
  const showScene = () => requestAnimationFrame(() => scene.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  const space = spaceOf(ch, kind);
  const wall = wallById(space.wall) ?? wallById(DEFAULTS[kind].wall)!;
  const floor = floorById(space.floor) ?? floorById(DEFAULTS[kind].floor)!;
  useEffect(() => { say(kind === 'room' ? LINES.villageRoom : LINES.villageYard); }, [kind]);

  const edit = (fn: (sp: Space) => void) =>
    mutate((st) => {
      const home = (st.homes[ch] ??= {});
      fn((home[kind] ??= { items: [] }));
    });
  const selected = space.items.find((i) => i.k === sel);
  const stack = stackOrder(space);
  const editSel = (fn: (p: Placed) => void) => edit((sp) => { const p = sp.items.find((i) => i.k === sel); if (p) fn(p); });

  /** 방에 놓기 (이미 값을 냈거나 가방에서 꺼낸 것) */
  const place = (it: RoomItem) => {
    let k = 1;
    edit((sp) => {
      k = sp.items.reduce((m, i) => Math.max(m, i.k), 0) + 1;
      const y = it.y ?? 90 - (it.w * H) / 2;
      sp.items.push({ k, id: it.id, x: it.flat ? 50 : 26 + ((k * 37) % 49), y, s: 1, z: frontZ(sp) });
    });
    setSel(k);
    sfx.ok();
    say(LINES.putIt);
    showScene();
  };
  const full = () => {
    if (space.items.length < MAX_ITEMS) return false;
    sfx.soft();
    say(LINES.roomFull);
    return true;
  };

  const tapItem = (it: RoomItem) => {
    if (full()) return;
    if (isGuest(it.id)) {
      if (it.id.startsWith('visit-') || s.own.includes(it.id)) return place(it);
      if (s.stars < it.cost) return notEnough(it.cost);
      return confirmBuy(<ItemArt item={it} />, it.cost, [it.name, LINES.buyIt], () => { mutate((st) => { st.stars -= it.cost; st.own.push(it.id); }); place(it); });
    }
    if (s.bag[it.id]) {
      mutate((st) => { st.bag[it.id]--; });
      return place(it);
    }
    if (s.stars < it.cost) return notEnough(it.cost);
    confirmBuy(<ItemArt item={it} />, it.cost, [it.name, LINES.buyIt], () => {
      // 산 적이 있다는 표시로 가방 칸(0개)을 남긴다
      mutate((st) => { st.stars -= it.cost; st.bag[it.id] ??= 0; });
      confetti(16);
      place(it);
    });
  };
  const tapSurface = (which: 'wall' | 'floor', f: Surface) => {
    const id = `${which}-${f.id}`;
    const put = () => { edit((sp) => { sp[which] = f.id; }); sfx.ok(); say(which === 'wall' ? LINES.wallDone : LINES.floorDone); showScene(); };
    if (!f.cost || s.own.includes(id)) return put();
    if (s.stars < f.cost) return notEnough(f.cost);
    confirmBuy(<span class="surface-preview" style={`background:${f.css}`} />, f.cost, [f.name, LINES.buyIt], () => { mutate((st) => { st.stars -= f.cost; st.own.push(id); }); put(); confetti(16); });
  };
  const toBag = () => {
    if (!selected) return;
    const id = selected.id;
    edit((sp) => { sp.items = sp.items.filter((i) => i.k !== selected.k); });
    if (!isGuest(id)) mutate((st) => { st.bag[id] = (st.bag[id] ?? 0) + 1; });
    setSel(null);
    sfx.pop();
    if (!isGuest(id)) say(LINES.backToBag);
  };

  const tiles: ComponentChildren = (() => {
    if (tab === 'wall' || tab === 'floor') {
      const now = tab === 'wall' ? wall.id : floor.id;
      return (tab === 'wall' ? WALLS : FLOORS).map((f) => {
        const own = !f.cost || s.own.includes(`${tab}-${f.id}`);
        return (
          <button key={f.id} class={`tile ${now === f.id ? 'worn' : ''}`} data-item={`${tab}-${f.id}`} aria-label={f.name} onClick={() => tapSurface(tab, f)}>
            <span class="surface" style={`background:${f.css}`} />
            <span class="tname">{f.name}</span>
            {now === f.id ? <span class="check" aria-hidden="true">✓</span> : !own ? <span class="cost"><StarIcon size={16} />{f.cost}</span> : null}
          </button>
        );
      });
    }
    const bagItems = Object.entries(s.bag).filter(([, n]) => n > 0).map(([id]) => roomItem(id)).filter((x): x is RoomItem => !!x);
    const list: RoomItem[] = tab === 'bag' ? bagItems : tab === 'pet' ? PET_ITEMS
      : tab === 'friend' ? CHARACTERS.filter((c) => s.own.includes(c.id) && c.id !== ch).map((c) => ({ ...roomItem(`visit-${c.id}`)!, name: c.name }))
      : SHOP_ITEMS.filter((i) => i.tab === tab);
    if (!list.length) return <p class="tray-empty"><Pic id="backpack" size="md" />가방이 비었어요</p>;
    return list.map((it) => {
      const guest = isGuest(it.id), n = s.bag[it.id] ?? 0;
      const free = guest ? it.id.startsWith('visit-') || s.own.includes(it.id) : n > 0;
      return (
        <button key={it.id} class="tile" data-item={it.id} aria-label={it.name} onClick={() => tapItem(it)}>
          <span class="tile-icon"><ItemArt item={it} /></span>
          <span class="tname">{it.name}</span>
          {n > 0 && <span class="count">{n}</span>}
          {!free && <span class="cost"><StarIcon size={16} />{it.cost}</span>}
        </button>
      );
    });
  })();

  return (
    <>
      <PlaceTitle title={`${charById(ch).name}네 ${kind === 'room' ? '방' : '마당'}`}>
        <div class="modetabs">
          <button class={`modetab ${kind === 'room' ? 'on' : ''}`} onClick={() => { setKind('room'); setSel(null); }}><Pic id="bedsimple" size="sm" /> 방</button>
          <button class={`modetab ${kind === 'yard' ? 'on' : ''}`} onClick={() => { setKind('yard'); setSel(null); }}><Pic id="tree" size="sm" /> 마당</button>
        </div>
      </PlaceTitle>
      <FriendStrip cur={ch} onPick={(id) => { setCh(id); setSel(null); }} />
      <div class="roomwrap">
        <div>
          <div class="homescene" ref={scene} data-space={kind} onPointerDown={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('surf')) setSel(null); }}>
            <div class="surf wall" style={`background:${wall.css}`} />
            <div class="surf floor" style={`background:${floor.css}`} />
            {space.items.map((p) => {
              const it = roomItem(p.id);
              return it ? <PlacedItem key={`${ch}${kind}${p.k}`} p={p} it={it} z={stack.get(p.k) ?? 60} on={p.k === sel} onSelect={() => setSel(p.k)}
                onMove={(x, y) => edit((sp) => { const q = sp.items.find((i) => i.k === p.k); if (q) { q.z = frontZ(sp); q.x = x; q.y = y; } })} /> : null;
            })}
            <Owner key={ch + kind} ch={ch} at={space.me ?? ME} z={stack.get('me') ?? 60} onMove={(x, y) => edit((sp) => { sp.me = { x, y, z: frontZ(sp) }; })} />
          </div>
          <div class="itembar" aria-hidden={!selected}>
            {selected ? (
              <>
                <button class="btn soft" aria-label="작게" onClick={() => { editSel((p) => { p.s = clamp(p.s / 1.2, 0.4, 2.6); }); sfx.pop(); }}>➖</button>
                <button class="btn soft" aria-label="크게" onClick={() => { editSel((p) => { p.s = clamp(p.s * 1.2, 0.4, 2.6); }); sfx.pop(); }}>➕</button>
                <button class="btn soft" aria-label="뒤집기" onClick={() => { editSel((p) => { p.f = !p.f; }); sfx.pop(); }}>↔️</button>
                <button class="btn soft" aria-label="맨 앞으로" onClick={() => { edit((sp) => { const p = sp.items.find((i) => i.k === sel); if (p) p.z = frontZ(sp); }); sfx.pop(); }}><IconFront size={34} /></button>
                <button class="btn soft" aria-label="맨 뒤로" onClick={() => { edit((sp) => { const p = sp.items.find((i) => i.k === sel); if (p) p.z = backZ(sp); }); sfx.pop(); }}><IconBehind size={34} /></button>
                <button class="btn soft" aria-label="가방에 넣기" onClick={toBag}><Pic id="backpack" size="sm" /></button>
              </>
            ) : <span class="sub">물건을 끌어서 옮겨요</span>}
          </div>
        </div>
        <div class="wardrobe">
          <div class="cattabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} aria-label={t.name} class={`cattab ${tab === t.id ? 'on' : ''}`} onClick={() => { setTab(t.id); sfx.pop(); }}>
                <Pic id={t.pic} size="sm" /><small>{t.name}</small>
              </button>
            ))}
          </div>
          <ScrollY class="trays" fit resetKey={tab}><section class="tray"><div class="tiles">{tiles}</div></section></ScrollY>
        </div>
      </div>
    </>
  );
}

/**
 * 끌어서 옮기기: 움직이면 onMove(손을 뗄 때 한 번), 살짝 누르면 onTap.
 * 손가락을 부드럽게 따라오게 하려고:
 *  - 끄는 동안에는 화면을 다시 그리지 않고 그 물건의 transform만 바로 바꾼다 (자리 계산·다시 칠하기 없음)
 *  - 손을 대는 순간 그 물건을 따로 떠 있는 층으로 올려 두고(.held), 움직이기 시작하면 바로 따라온다(머뭇거리다 툭 튀지 않게)
 *  - 끄는 동안 방 안의 움직이는 그림(친구의 동물·반짝이 장식)을 멈춘다(.moving). 그 그림들은 움직일 때마다
 *    방 전체를 다시 칠하게 해서, 끄는 물건이 뚝뚝 끊겨 보이는 원인이었다
 */
function useMovable(at: { x: number; y: number }, onMove: (x: number, y: number) => void, onTap: () => void) {
  const drag = useRef<{ el: HTMLElement; scene: HTMLElement; id: number; px: number; py: number; w: number; h: number; ax: number; ay: number; x: number; y: number; moved: boolean } | null>(null);
  const down = (e: PointerEvent) => {
    if (drag.current) return; // 손가락 하나만
    const el = e.currentTarget as HTMLElement, scene = el.parentElement!, box = scene.getBoundingClientRect();
    try { el.setPointerCapture(e.pointerId); } catch { /* 없음 */ }
    el.classList.add('held');
    scene.classList.add('moving');
    drag.current = { el, scene, id: e.pointerId, px: e.clientX, py: e.clientY, w: box.width, h: box.height, ax: at.x, ay: at.y, x: at.x, y: at.y, moved: false };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.px, dy = e.clientY - d.py;
    if (!d.moved && Math.hypot(dx, dy) >= 8) {
      d.moved = true;
      d.el.classList.add('dragging');
    }
    d.x = clamp(d.ax + (dx / d.w) * 100, 2, 98);
    d.y = clamp(d.ay + (dy / d.h) * 100, 4, 96);
    // 반 픽셀 단위로 맞춘다 (아이패드 화면의 한 점. 그림이 흐려지거나 다시 칠해지지 않게)
    const tx = Math.round(((d.x - d.ax) / 100) * d.w * 2) / 2, ty = Math.round(((d.y - d.ay) / 100) * d.h * 2) / 2;
    d.el.style.transform = `translate(-50%, -50%) translate3d(${tx}px, ${ty}px, 0)`;
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    d.el.classList.remove('held', 'dragging');
    d.scene.classList.remove('moving');
    if (!d.moved) {
      d.el.style.transform = '';
      return onTap();
    }
    // 놓은 자리로 바로 바꿔 두고(깜빡임 없이) 기록한다
    d.el.style.left = `${d.x}%`;
    d.el.style.top = `${d.y}%`;
    d.el.style.transform = '';
    onMove(d.x, d.y);
  };
  // onLostPointerCapture: 손을 뗐다는 신호가 안 오고 끝나는 경우(다른 앱으로 넘어감 등)에도 끌기를 끝낸다
  return { on: { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, onLostPointerCapture: up } };
}

function PlacedItem({ p, it, z, on, onSelect, onMove }: { p: Placed; it: RoomItem; z: number; on: boolean; onSelect: () => void; onMove: (x: number, y: number) => void }) {
  const [hop, setHop] = useState(0);
  const m = useMovable(p, (x, y) => { onSelect(); onMove(x, y); sfx.pop(); }, () => { onSelect(); setHop((h) => h + 1); sfx.pop(); if (it.name) say(it.name); });
  return (
    <div class={`placed ${on ? 'on' : ''} ${it.flat ? 'flat' : ''}`} data-placed={p.id} style={`left:${p.x}%;top:${p.y}%;width:${it.w * p.s}%;z-index:${z}`} {...m.on}>
      <span key={hop} class={hop ? 'hop1' : ''}><span class={`flipper ${p.f ? 'flip' : ''}`}><ItemArt item={it} /></span></span>
    </div>
  );
}

function Owner({ ch, at, z, onMove }: { ch: string; at: { x: number; y: number }; z: number; onMove: (x: number, y: number) => void }) {
  const d = useDance(ch);
  const m = useMovable(at, onMove, () => d.go());
  return (
    <div class="placed owner" aria-label={charById(ch).name} style={`left:${at.x}%;top:${at.y}%;z-index:${z}`} {...m.on}>
      <span class={d.cls}><CharacterView ch={ch} outfit={state.value.eq[ch]} /></span>
    </div>
  );
}
