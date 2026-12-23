// 음성 파일 만들기: src/content/catalog.ts 의 문장 → assets/audio/<id>.mp3 + src/content/audio-manifest.json
// (앱에는 빌드할 때 scripts/pack-assets.ts 가 묶음 파일로 합쳐 넣는다)
// 실행: npm run assets:audio   (윈도우 기본 목소리 사용. 이미 있는 파일은 건너뜀. 전부 새로 만들려면 --all)
// 목소리를 바꾸려면 scripts/tts-windows.ps1 대신 다른 생성기를 붙이고 --all 로 다시 만들면 된다.
// 문장마다 소리 크기가 달라지지 않게, 만든 뒤 모두 같은 크기(LOUDNESS)로 맞춘다.
import fs from 'node:fs';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { Mp3Encoder } from '@breezystack/lamejs';
import { speechCatalog } from '../src/content/catalog';
import { clipId } from '../src/core/hash';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'assets/audio');
const wavDir = path.join(root, '.cache/wav');
const manifestPath = path.join(root, 'src/content/audio-manifest.json');

/** 맞출 소리 크기(dB)와 가장 큰 소리의 한계 */
const LOUDNESS = -17, CEILING = 0.86;
/** 동시에 돌릴 개수 */
const WORKERS = 5;

type Job = { id: string; lang: string; text: string };

const jobsArg = process.argv.indexOf('--jobs');
if (jobsArg > 0) runJobs(process.argv[jobsArg + 1]);
else await main();

/** 한 묶음: 윈도우 목소리로 wav를 만들고 mp3로 바꾼다 (자식 프로세스에서) */
function runJobs(file: string) {
  const jobs: Job[] = JSON.parse(fs.readFileSync(file, 'utf8'));
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(root, 'scripts/tts-windows.ps1'), '-Jobs', file, '-OutDir', wavDir], { stdio: 'ignore' });
  for (const e of jobs) fs.writeFileSync(path.join(outDir, e.id + '.mp3'), toMp3(fs.readFileSync(path.join(wavDir, e.id + '.wav'))));
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(wavDir, { recursive: true });
  const all = process.argv.includes('--all');
  const entries = speechCatalog().map((e) => ({ ...e, id: clipId(e.lang, e.text) }));
  const ids = new Set<string>();
  for (const e of entries) {
    if (ids.has(e.id)) throw new Error('같은 이름의 음성 파일이 생김: ' + e.text);
    ids.add(e.id);
  }
  const todo = entries.filter((e) => all || !fs.existsSync(path.join(outDir, e.id + '.mp3')));
  console.log(`문장 ${entries.length}개, 새로 만들 것 ${todo.length}개`);

  const k = Math.min(WORKERS, Math.ceil(todo.length / 20));
  await Promise.all(Array.from({ length: k }, async (_, w) => {
    const file = path.join(root, `.cache/tts-jobs-${w}.json`);
    fs.writeFileSync(file, JSON.stringify(todo.filter((_, i) => i % k === w).map(({ id, lang, text }) => ({ id, lang, text }))));
    await promisify(execFile)(process.execPath, ['--import', 'tsx', path.join(root, 'scripts/gen-audio.ts'), '--jobs', file], { cwd: root });
    fs.unlinkSync(file);
  }));

  // 목록에 없는 옛 파일 지우기
  for (const f of fs.readdirSync(outDir)) {
    if (f.endsWith('.mp3') && !ids.has(f.slice(0, -4))) fs.unlinkSync(path.join(outDir, f));
  }
  const clips: Record<string, string> = {};
  for (const e of [...entries].sort((a, b) => (a.id < b.id ? -1 : 1))) clips[e.id] = e.group;
  fs.writeFileSync(manifestPath, JSON.stringify({ voice: 'windows-heami-zira', clips }) + '\n');
  const bytes = fs.readdirSync(outDir).reduce((s, f) => s + fs.statSync(path.join(outDir, f)).size, 0);
  console.log(`완료: ${ids.size}개, ${(bytes / 1024 / 1024).toFixed(1)} MB`);
}

/** wav(16bit mono) → 앞뒤 조용한 부분 자르기 → 소리 크기 맞추기 → mp3 */
function toMp3(buf: Buffer): Buffer {
  // wav 'data' 조각 찾기
  let off = 12, rate = 22050, data: Int16Array | null = null;
  while (off + 8 <= buf.length) {
    const tag = buf.toString('ascii', off, off + 4), size = buf.readUInt32LE(off + 4);
    if (tag === 'fmt ') rate = buf.readUInt32LE(off + 12);
    if (tag === 'data') {
      const ab = buf.buffer.slice(buf.byteOffset + off + 8, buf.byteOffset + off + 8 + size);
      data = new Int16Array(ab);
      break;
    }
    off += 8 + size + (size % 2);
  }
  if (!data) throw new Error('wav 읽기 실패');
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  // 작은 소리로 시작하는 첫소리(ㅅ·ㅎ)가 잘리지 않게, 자르는 기준은 그 문장의 크기에 맞춘다
  const th = Math.max(40, peak * 0.01), pad = Math.round(rate * 0.04);
  let a = 0, b = data.length - 1;
  while (a < b && Math.abs(data[a]) < th) a++;
  while (b > a && Math.abs(data[b]) < th) b--;
  const pcm = level(data.subarray(Math.max(0, a - pad), Math.min(data.length, b + pad * 3)), rate);
  const enc = new Mp3Encoder(1, rate, 40);
  const parts: Uint8Array[] = [];
  for (let i = 0; i < pcm.length; i += 1152) parts.push(enc.encodeBuffer(pcm.subarray(i, i + 1152)));
  parts.push(enc.flush());
  return Buffer.concat(parts.map((p) => Buffer.from(p.buffer, p.byteOffset, p.byteLength)));
}

/** 귀에 들리는 크기(ITU-R BS.1770 K 가중)를 LOUDNESS로 맞추고, 튀는 부분만 부드럽게 누른다 */
function level(pcm: Int16Array, rate: number): Int16Array {
  const x = Float64Array.from(pcm, (v) => v / 32768);
  const gain = 10 ** ((LOUDNESS - loudness(x, rate)) / 20);
  for (let i = 0; i < x.length; i++) x[i] *= gain;
  // 리미터: 앞뒤 5ms 안의 가장 큰 값을 보고 미리 줄인다
  const w = Math.round(rate * 0.005);
  const need = Float64Array.from(x, (v) => Math.min(1, CEILING / Math.max(1e-9, Math.abs(v))));
  const low = need.map((_, i) => { let m = 1; for (let k = Math.max(0, i - w); k <= Math.min(x.length - 1, i + w); k++) m = Math.min(m, need[k]); return m; });
  const out = new Int16Array(x.length);
  let sum = 0;
  const at = (i: number) => low[Math.max(0, Math.min(x.length - 1, i))];
  for (let k = -w; k <= w; k++) sum += at(k);
  for (let i = 0; i < x.length; i++) {
    out[i] = Math.max(-32767, Math.min(32767, Math.round(x[i] * (sum / (2 * w + 1)) * 32767)));
    sum += at(i + w + 1) - at(i - w);
  }
  return out;
}

function loudness(x: Float64Array, rate: number): number {
  const biquad = (s: Float64Array, b: number[], a: number[]) => {
    const o = new Float64Array(s.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < s.length; i++) {
      const y = b[0] * s[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2;
      x2 = x1; x1 = s[i]; y2 = y1; y1 = y;
      o[i] = y;
    }
    return o;
  };
  let K = Math.tan((Math.PI * 1681.974450955533) / rate), Q = 0.7071752369554196;
  const Vh = 10 ** (3.999843853973347 / 20), Vb = Vh ** 0.4996667741545416;
  let a0 = 1 + K / Q + K * K;
  let y = biquad(x, [(Vh + (Vb * K) / Q + K * K) / a0, (2 * (K * K - Vh)) / a0, (Vh - (Vb * K) / Q + K * K) / a0], [(2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0]);
  K = Math.tan((Math.PI * 38.13547087602444) / rate); Q = 0.5003270373238773;
  a0 = 1 + K / Q + K * K;
  y = biquad(y, [1, -2, 1], [(2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0]);
  // 50ms 조각 중 큰 소리(가장 큰 조각에서 10dB 안)만 평균: 짧은 낱말도 긴 문장과 같게
  const n = Math.round(rate * 0.05), pow: number[] = [];
  for (let i = 0; i + n <= y.length; i += n >> 1) { let s = 0; for (let k = i; k < i + n; k++) s += y[k] * y[k]; pow.push(s / n); }
  if (!pow.length) return LOUDNESS;
  const max = Math.max(...pow), loud = pow.filter((p) => p > max * 0.1);
  return 10 * Math.log10(Math.max(1e-12, loud.reduce((s, p) => s + p, 0) / loud.length));
}
