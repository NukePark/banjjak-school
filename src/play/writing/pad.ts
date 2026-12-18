// 쓰기판: 캔버스에 손가락·펜슬로 쓰고, 정답 글자 모양과 비교해 판정한다. (v1 방식 그대로. 5단계에서 획순 판정으로 개선)

type Pt = [number, number];
type Stroke = Pt[];

const GUIDE_FONT = (s: number) => `500 ${s}px "Noto Sans KR", sans-serif`;

/** 그림을 그려 알파값 마스크(0/1)로 */
function mask(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void): Uint8Array {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  draw(x);
  const d = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 90 ? 1 : 0;
  return a;
}
/** 마스크를 r칸만큼 두껍게 */
function dilate(a: Uint8Array, w: number, h: number, r: number): Uint8Array {
  const t = new Uint8Array(w * h), o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (let k = -r; k <= r && !v; k++) { const xx = x + k; if (xx >= 0 && xx < w && a[y * w + xx]) v = 1; }
      t[y * w + x] = v;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (let k = -r; k <= r && !v; k++) { const yy = y + k; if (yy >= 0 && yy < h && t[yy * w + x]) v = 1; }
      o[y * w + x] = v;
    }
  return o;
}
function strokePath(x: CanvasRenderingContext2D, sts: Stroke[], s: number, ox = 0, oy = 0) {
  for (const st of sts) {
    x.beginPath();
    x.moveTo(st[0][0] * s + ox, st[0][1] * s + oy);
    if (st.length === 1) x.lineTo(st[0][0] * s + ox + 0.1, st[0][1] * s + oy);
    for (const p of st) x.lineTo(p[0] * s + ox, p[1] * s + oy);
    x.stroke();
  }
}

/* 숫자 견본: 글꼴 3개로 0~9를 그려 둔다 */
let TPL: { d: number; m: Uint8Array; md: Uint8Array }[] | null = null;
async function digitTemplates() {
  if (TPL) return TPL;
  const fonts = ['500 160px "Noto Sans KR"', '700 160px "Gaegu"', '160px "Jua"'];
  for (const f of fonts) { try { await document.fonts.load(f, '0123456789'); } catch { /* 없음 */ } }
  const T: { d: number; m: Uint8Array; md: Uint8Array }[] = [];
  for (const f of fonts)
    for (let d = 0; d < 10; d++) {
      const draw = (x: CanvasRenderingContext2D) => {
        x.font = f + ', sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(String(d), 100, 105);
      };
      const big = mask(200, 200, draw);
      let x0 = 200, y0 = 200, x1 = -1, y1 = -1;
      for (let y = 0; y < 200; y++) for (let x = 0; x < 200; x++) if (big[y * 200 + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) continue;
      const w = x1 - x0 + 1, h = y1 - y0 + 1, sc = 32 / Math.max(w, h);
      const m = mask(40, 40, (x) => { x.translate((40 - w * sc) / 2, (40 - h * sc) / 2); x.scale(sc, sc); x.translate(-x0, -y0); draw(x); });
      T.push({ d, m, md: dilate(m, 40, 40, 3) });
    }
  return (TPL = T);
}

export interface TraceResult { cov: number; prec: number; ink: number }

export interface Pad {
  cell: number;
  empty(): boolean;
  clear(): void;
  undo(): void;
  clearCells(ks: number[]): void;
  setAlpha(k: number, a: number): void;
  flash(k: number): void;
  /** 따라 쓰기 판정: 칸마다 덮은 정도(cov)·벗어나지 않은 정도(prec) */
  trace(): Promise<TraceResult[]>;
  /** 숫자 인식: 칸마다 0~9 점수 */
  digits(): Promise<(number[] | null)[]>;
  destroy(): void;
}

export async function makePad(host: HTMLElement, chars: string[], guide: number): Promise<Pad> {
  const L = chars.length;
  const aw = Math.min(host.clientWidth || 600, 940) - 4, ah = Math.max(200, Math.min(innerHeight * 0.46, 420));
  const C = Math.floor(Math.min(ah, aw / L));
  host.innerHTML = `<div class="padwrap" style="width:${C * L}px;height:${C}px"><canvas></canvas><canvas></canvas></div>`;
  const [g, ic] = Array.from(host.querySelectorAll('canvas'));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  for (const c of [g, ic]) { c.width = C * L * dpr; c.height = C * dpr; c.style.width = C * L + 'px'; c.style.height = C + 'px'; }
  const gx = g.getContext('2d')!, ix = ic.getContext('2d')!;
  gx.scale(dpr, dpr);
  ix.scale(dpr, dpr);
  try { await document.fonts.load(GUIDE_FONT(100), chars.join('')); } catch { /* 없음 */ }
  const al = chars.map(() => guide);
  let flashK = -1;
  const LW = Math.max(7, C * 0.075);

  function drawGuide() {
    gx.clearRect(0, 0, C * L, C);
    for (let k = 0; k < L; k++) {
      const x = k * C;
      if (flashK === k) { gx.fillStyle = 'rgba(255,92,138,.14)'; gx.fillRect(x + 3, 3, C - 6, C - 6); }
      gx.setLineDash([]); gx.strokeStyle = '#cbb9f2'; gx.lineWidth = 3; gx.strokeRect(x + 3, 3, C - 6, C - 6);
      gx.setLineDash([8, 9]); gx.lineWidth = 2; gx.beginPath();
      gx.moveTo(x + C / 2, 10); gx.lineTo(x + C / 2, C - 10); gx.moveTo(x + 10, C / 2); gx.lineTo(x + C - 10, C / 2);
      gx.stroke(); gx.setLineDash([]);
      if (al[k] > 0) {
        gx.font = GUIDE_FONT(Math.round(C * 0.78)); gx.textAlign = 'center'; gx.textBaseline = 'middle';
        gx.fillStyle = `rgba(120,90,210,${al[k]})`; gx.fillText(chars[k], x + C / 2, C * 0.53);
      }
    }
  }
  drawGuide();

  let strokes: Stroke[] = [], cur: Stroke | null = null;
  ix.lineCap = 'round'; ix.lineJoin = 'round'; ix.strokeStyle = '#ff5c8a'; ix.fillStyle = '#ff5c8a'; ix.lineWidth = LW;
  const pt = (e: PointerEvent): Pt => { const r = ic.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const seg = (a: Pt, b: Pt) => { ix.beginPath(); ix.moveTo(a[0], a[1]); ix.lineTo(b[0], b[1]); ix.stroke(); };
  const dot = (p: Pt) => { ix.beginPath(); ix.arc(p[0], p[1], LW / 2, 0, 7); ix.fill(); };
  const redraw = () => { ix.clearRect(0, 0, C * L, C); for (const s of strokes) { dot(s[0]); for (let i = 1; i < s.length; i++) seg(s[i - 1], s[i]); } };

  const down = (e: PointerEvent) => {
    e.preventDefault();
    try { ic.setPointerCapture(e.pointerId); } catch { /* 없음 */ }
    const p = pt(e); cur = [p]; strokes.push(cur); dot(p);
  };
  const move = (e: PointerEvent) => {
    if (!cur) return;
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs.length ? evs : [e]) {
      const p = pt(ev), q = cur[cur.length - 1];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5) continue;
      seg(q, p); cur.push(p);
    }
  };
  const end = () => { cur = null; };
  ic.addEventListener('pointerdown', down);
  ic.addEventListener('pointermove', move);
  ic.addEventListener('pointerup', end);
  ic.addEventListener('pointercancel', end);
  ic.addEventListener('lostpointercapture', end);
  const cellOf = (s: Stroke) => {
    let a = 1e9, b = -1e9;
    for (const p of s) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); }
    return Math.max(0, Math.min(L - 1, Math.floor((a + b) / 2 / C)));
  };

  return {
    cell: C,
    empty: () => !strokes.length,
    clear() { strokes = []; redraw(); },
    undo() { strokes.pop(); redraw(); },
    clearCells(ks) { strokes = strokes.filter((s) => !ks.includes(cellOf(s))); redraw(); },
    setAlpha(k, a) { al[k] = a; drawGuide(); },
    flash(k) { flashK = k; drawGuide(); setTimeout(() => { flashK = -1; drawGuide(); }, 1400); },
    async trace() {
      const M = 100, s = M / C, W = M * L;
      try { await document.fonts.load(GUIDE_FONT(80), chars.join('')); } catch { /* 없음 */ }
      const T = mask(W, M, (x) => { x.font = GUIDE_FONT(Math.round(M * 0.78)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; for (let k = 0; k < L; k++) x.fillText(chars[k], k * M + M / 2, M * 0.53); });
      const I = mask(W, M, (x) => { x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = LW * s; x.strokeStyle = '#000'; strokePath(x, strokes, s); });
      const Td = dilate(T, W, M, 7), Id = dilate(I, W, M, 7), out: TraceResult[] = [];
      for (let k = 0; k < L; k++) {
        let t = 0, tc = 0, n = 0, nc = 0;
        for (let y = 0; y < M; y++) for (let x = k * M; x < (k + 1) * M; x++) { const j = y * W + x; if (T[j]) { t++; if (Id[j]) tc++; } if (I[j]) { n++; if (Td[j]) nc++; } }
        out.push({ cov: t ? tc / t : 0, prec: n ? nc / n : 0, ink: n });
      }
      return out;
    },
    async digits() {
      const T = await digitTemplates();
      const out: (number[] | null)[] = [];
      for (let k = 0; k < L; k++) {
        const sts = strokes.filter((s) => cellOf(s) === k);
        if (!sts.length) { out.push(null); continue; }
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const st of sts) for (const [px, py] of st) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
        const w = x1 - x0, h = y1 - y0, sc = 32 / Math.max(w, h, C * 0.15), ox = (40 - w * sc) / 2 - x0 * sc, oy = (40 - h * sc) / 2 - y0 * sc;
        const m = mask(40, 40, (x) => { x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 3; x.strokeStyle = '#000'; strokePath(x, sts, sc, ox, oy); });
        const md = dilate(m, 40, 40, 3);
        let mn = 0;
        for (let i = 0; i < 1600; i++) mn += m[i];
        const sc10 = Array(10).fill(0);
        for (const t of T) {
          let tn = 0, tc = 0, mc = 0;
          for (let i = 0; i < 1600; i++) { if (t.m[i]) { tn++; if (md[i]) tc++; } if (m[i] && t.md[i]) mc++; }
          const v = 0.5 * ((tn ? tc / tn : 0) + (mn ? mc / mn : 0));
          if (v > sc10[t.d]) sc10[t.d] = v;
        }
        out.push(sc10);
      }
      return out;
    },
    destroy() {
      ic.removeEventListener('pointerdown', down);
      ic.removeEventListener('pointermove', move);
      host.innerHTML = '';
    },
  };
}
