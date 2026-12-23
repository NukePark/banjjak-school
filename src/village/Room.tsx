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
  const editSel = (fn: (p: Placed) => void) => edit((sp) => { const p = sp.items.find((i) => i.k === sel); if (p) fn(p); });

  /** 방에 놓기 (이미 값을 냈거나 가방에서 꺼낸 것) */
  const place = (it: RoomItem) => {
    let k = 1;
    edit((sp) => {
      k = sp.items.reduce((m, i) => Math.max(m, i.k), 0) + 1;
      const y = it.y ?? 90 - (it.w * H) / 2;
      sp.items.push({ k, id: it.id, x: it.flat ? 50 : 26 + ((k * 37) % 49), y, s: 1 });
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
              return it ? <PlacedItem key={`${ch}${kind}${p.k}`} p={p} it={it} on={p.k === sel} onSelect={() => setSel(p.k)}
                onMove={(x, y) => edit((sp) => { const q = sp.items.find((i) => i.k === p.k); if (q) { q.x = x; q.y = y; } })} /> : null;
            })}
            <Owner key={ch + kind} ch={ch} at={space.me ?? { x: 50, y: 66 }} onMove={(x, y) => edit((sp) => { sp.me = { x, y }; })} />
          </div>
          <div class="itembar" aria-hidden={!selected}>
            {selected ? (
              <>
                <button class="btn soft" aria-label="작게" onClick={() => { editSel((p) => { p.s = clamp(p.s / 1.2, 0.4, 2.6); }); sfx.pop(); }}>➖</button>
                <button class="btn soft" aria-label="크게" onClick={() => { editSel((p) => { p.s = clamp(p.s * 1.2, 0.4, 2.6); }); sfx.pop(); }}>➕</button>
                <button class="btn soft" aria-label="뒤집기" onClick={() => { editSel((p) => { p.f = !p.f; }); sfx.pop(); }}>↔️</button>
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
          <div class="trays"><section class="tray"><div class="tiles">{tiles}</div></section></div>
        </div>
      </div>
    </>
  );
}

/** 끌어서 옮기기: 움직이면 onMove(손을 뗄 때 한 번), 살짝 누르면 onTap */
function useMovable(at: { x: number; y: number }, onMove: (x: number, y: number) => void, onTap: () => void) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ px: number; py: number; w: number; h: number; moved: boolean; last: { x: number; y: number } } | null>(null);
  const down = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement, box = el.parentElement!.getBoundingClientRect();
    try { el.setPointerCapture(e.pointerId); } catch { /* 없음 */ }
    start.current = { px: e.clientX, py: e.clientY, w: box.width, h: box.height, moved: false, last: at };
  };
  const move = (e: PointerEvent) => {
    const st = start.current;
    if (!st) return;
    const dx = e.clientX - st.px, dy = e.clientY - st.py;
    if (!st.moved && Math.hypot(dx, dy) < 8) return;
    st.moved = true;
    st.last = { x: clamp(at.x + (dx / st.w) * 100, 2, 98), y: clamp(at.y + (dy / st.h) * 100, 4, 96) };
    setPos(st.last);
  };
  const up = () => {
    const st = start.current;
    start.current = null;
    if (!st) return;
    if (st.moved) onMove(st.last.x, st.last.y);
    else onTap();
    setPos(null);
  };
  return { at: pos ?? at, dragging: !!pos, on: { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up } };
}

function PlacedItem({ p, it, on, onSelect, onMove }: { p: Placed; it: RoomItem; on: boolean; onSelect: () => void; onMove: (x: number, y: number) => void }) {
  const [hop, setHop] = useState(0);
  const m = useMovable(p, (x, y) => { onSelect(); onMove(x, y); sfx.pop(); }, () => { onSelect(); setHop((h) => h + 1); sfx.pop(); if (it.name) say(it.name); });
  const w = it.w * p.s;
  const z = it.flat ? 1 : 10 + Math.round(m.at.y + (w * H) / 2) + (m.dragging ? 200 : 0);
  return (
    <div class={`placed ${on ? 'on' : ''} ${it.flat ? 'flat' : ''}`} data-placed={p.id} style={`left:${m.at.x}%;top:${m.at.y}%;width:${w}%;z-index:${z}`} {...m.on}>
      <span key={hop} class={hop ? 'hop1' : ''}><span class={`flipper ${p.f ? 'flip' : ''}`}><ItemArt item={it} /></span></span>
    </div>
  );
}

function Owner({ ch, at, onMove }: { ch: string; at: { x: number; y: number }; onMove: (x: number, y: number) => void }) {
  const d = useDance(ch);
  const m = useMovable(at, onMove, () => d.go());
  return (
    <div class="placed owner" aria-label={charById(ch).name} style={`left:${m.at.x}%;top:${m.at.y}%;z-index:${10 + Math.round(m.at.y + 21) + (m.dragging ? 200 : 0)}`} {...m.on}>
      <span class={d.cls}><CharacterView ch={ch} outfit={state.value.eq[ch]} /></span>
    </div>
  );
}
