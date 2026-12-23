// 별로 사기: 살까 말까 물어보는 창(옷장·친구 마을 공통)
import type { ComponentChildren } from 'preact';
import { say, sfx, type Part } from '../core/audio';
import { LINES } from '../content/lines';
import type { AccDef } from '../characters/items';
import { Dialog, Pic, StarIcon } from './bits';
import { closeModal, openModal } from './router';
import { toast } from './fx';

export function confirmBuy(preview: ComponentChildren, cost: number, line: string | Part[], yes: () => void) {
  say(...(Array.isArray(line) ? line : [line]));
  openModal(
    <Dialog>
      <div class="buy-preview">{preview}</div>
      <div class="buy-cost"><StarIcon size={34} /> {cost}</div>
      <div class="row buy-row">
        <button class="btn soft big-btn" aria-label="아니" onClick={closeModal}>✕</button>
        <button class="btn go big-btn" aria-label="응!" onClick={() => { closeModal(); yes(); }}>⭕</button>
      </div>
    </Dialog>,
  );
}

export function notEnough(cost: number) {
  sfx.soft();
  toast(`별 ${cost}개가 필요해!`);
  say(LINES.needMoreStars);
}

export function AccIcon({ acc, size = 'md' }: { acc: AccDef; size?: 'md' | 'xl' }) {
  if (acc.pic) return <Pic id={acc.pic} size={size} />;
  const px = size === 'xl' ? 160 : 60;
  return <svg viewBox="-60 -60 120 120" width={px} height={px} aria-hidden="true" dangerouslySetInnerHTML={{ __html: acc.draw! }} />;
}
