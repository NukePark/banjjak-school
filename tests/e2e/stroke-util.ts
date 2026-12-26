// 순서대로 쓰기(StrokeQ)를 테스트에서 따라 그리는 도구. games.spec.ts 와 stroke.spec.ts 가 같이 쓴다.
import { expect, type Page } from '@playwright/test';

/** 지금 쓸 획([data-cur])의 길 위 점들 (화면 좌표, 쓰는 방향 순서). 다 썼으면 null */
export function strokePoints(page: Page): Promise<[number, number][] | null> {
  return page.evaluate(() => {
    const p = document.querySelector<SVGPathElement>('.strokepad [data-cur]');
    if (!p) return null;
    const r = p.ownerSVGElement!.getBoundingClientRect(), len = p.getTotalLength(), n = Math.max(2, Math.ceil(len / 3));
    return Array.from({ length: n + 1 }, (_, i): [number, number] => {
      const q = p.getPointAtLength((len * i) / n);
      return [r.left + (q.x / 100) * r.width, r.top + (q.y / 100) * r.height];
    });
  });
}

/** 쓰기판이 제자리에 멈출 때까지 기다린다 (화면이 떠오르거나 칸이 통통 튀는 동안에는 좌표가 움직인다) */
async function settle(page: Page) {
  const at = () => page.evaluate(() => {
    const svg = document.querySelector('.strokepad [data-cur]')?.closest('svg');
    if (!svg) return '';
    // 떠오르는 움직임이 아직 남아 있으면(시작을 기다리는 중이어도) 멈춘 것이 아니다
    for (let el: Element | null = svg; el; el = el.parentElement) {
      if (el.getAnimations().some((x) => x.playState !== 'finished' && Number.isFinite(x.effect?.getComputedTiming().endTime as number))) return '';
    }
    const r = svg.getBoundingClientRect();
    return `${r.left.toFixed(1)},${r.top.toFixed(1)},${r.width.toFixed(1)}`;
  });
  let last = await at();
  for (let g = 0; g < 25; g++) {
    await page.waitForTimeout(80);
    const now = await at();
    if (now && now === last) return;
    last = now;
  }
}

/** 지금 획을 마우스로 따라 긋는다. reverse = 끝에서 거꾸로 */
export async function traceStroke(page: Page, opts: { reverse?: boolean } = {}) {
  await settle(page);
  const pts = await strokePoints(page);
  if (!pts) return;
  if (opts.reverse) pts.reverse();
  await page.mouse.move(pts[0][0], pts[0][1]);
  await page.mouse.down();
  for (const [x, y] of pts.slice(1)) await page.mouse.move(x, y, { steps: 2 });
  await page.mouse.up();
}

/** 지금 문제의 글자를 획 하나씩 끝까지 쓴다 */
export async function solveStrokes(page: Page) {
  const pad = page.locator('.strokepad');
  for (let g = 0; g < 80; g++) {
    const step = await pad.getAttribute('data-step');
    if (step === 'fin') return;
    await traceStroke(page);
    await expect(pad).not.toHaveAttribute('data-step', step!);
  }
}
