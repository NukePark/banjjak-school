// 맞춤 출제: 자주 틀리는 것·아직 안 본 것을 더 자주, 이미 잘하는 것은 덜 자주 낸다.
import { state } from './store';

/** 기록으로 본 가중치 (클수록 자주 나옴) */
export function weightOf(itemKey: string): number {
  const r = state.value.stats[itemKey];
  if (!r) return 1.4; // 처음 보는 것
  const n = r.ok + r.miss;
  const missRate = r.miss / n;
  let w = 1 + 3 * missRate;
  if (r.ok >= 3 && r.miss === 0) w = 0.5; // 이미 잘함
  // 오래 안 본 것은 조금 더
  const days = (Date.now() - r.last) / 86400000;
  if (days > 3) w += 0.3;
  return w;
}

/** 후보에서 겹치지 않게 k개를 가중치대로 뽑는다 */
export function weightedSample<T>(cands: T[], k: number, key: (x: T) => string): T[] {
  const pool = cands.map((x) => ({ x, w: weightOf(key(x)) }));
  const out: T[] = [];
  while (out.length < k && pool.length) {
    const sum = pool.reduce((a, b) => a + b.w, 0);
    let r = Math.random() * sum;
    let i = 0;
    for (; i < pool.length - 1; i++) {
      r -= pool[i].w;
      if (r <= 0) break;
    }
    out.push(pool[i].x);
    pool.splice(i, 1);
  }
  return out;
}

/** 범위 lo~hi의 수 중 k개 (맞춤 출제). extra는 꼭 넣고 싶은 후보(예: 100) */
export function pickNumbers(lo: number, hi: number, k: number, filter: (n: number) => boolean = () => true): number[] {
  const c: number[] = [];
  for (let n = lo; n <= hi; n++) if (filter(n)) c.push(n);
  return weightedSample(c, k, (n) => `num:${n}`);
}
