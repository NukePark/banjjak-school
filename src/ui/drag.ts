// 끌어다 놓기: 손가락·펜슬로 끌어서 [data-drop] 칸에 놓는다. 살짝 누르기만 하면 onTap (4세는 누르기도 쉽게)
export interface DragOpts {
  onDrop: (target: HTMLElement | null) => void;
  onTap?: () => void;
}

export function startDrag(e: PointerEvent, opts: DragOpts) {
  const src = e.currentTarget as HTMLElement;
  const r = src.getBoundingClientRect();
  const x0 = e.clientX, y0 = e.clientY;
  let ghost: HTMLElement | null = null;
  let moved = false;
  try { src.setPointerCapture(e.pointerId); } catch { /* 없음 */ }

  const move = (ev: PointerEvent) => {
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (!moved && Math.hypot(dx, dy) < 10) return;
    if (!moved) {
      moved = true;
      ghost = src.cloneNode(true) as HTMLElement;
      ghost.classList.add('drag-ghost');
      Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', zIndex: '40', pointerEvents: 'none' });
      document.body.appendChild(ghost);
      src.classList.add('dragging');
    }
    ghost!.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
    document.querySelectorAll('[data-drop].over').forEach((el) => el.classList.remove('over'));
    (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-drop]')?.classList.add('over');
  };
  const up = (ev: PointerEvent) => {
    src.removeEventListener('pointermove', move);
    src.removeEventListener('pointerup', up);
    src.removeEventListener('pointercancel', up);
    document.querySelectorAll('[data-drop].over').forEach((el) => el.classList.remove('over'));
    src.classList.remove('dragging');
    ghost?.remove();
    if (!moved) return opts.onTap?.();
    if (ev.type === 'pointercancel') return opts.onDrop(null);
    const t = (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-drop]') ?? null;
    opts.onDrop(t);
  };
  src.addEventListener('pointermove', move);
  src.addEventListener('pointerup', up);
  src.addEventListener('pointercancel', up);
}
