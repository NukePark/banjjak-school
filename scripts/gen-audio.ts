// 음성 파일 만들기: src/content/catalog.ts 의 문장 → assets/audio/<id>.mp3 + src/content/audio-manifest.json
// (앱에는 빌드할 때 scripts/pack-assets.ts 가 묶음 파일로 합쳐 넣는다)
// 실행: npm run assets:audio   (윈도우 기본 목소리 사용. 이미 있는 파일은 건너뜀. 전부 새로 만들려면 --all)
// 목소리를 바꾸려면 scripts/tts-windows.ps1 대신 다른 생성기를 붙이고 --all 로 다시 만들면 된다.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Mp3Encoder } from '@breezystack/lamejs';
import { speechCatalog } from '../src/content/catalog';
import { clipId } from '../src/core/hash';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'assets/audio');
const wavDir = path.join(root, '.cache/wav');
const manifestPath = path.join(root, 'src/content/audio-manifest.json');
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

if (todo.length) {
  const jobs = path.join(root, '.cache/tts-jobs.json');
  fs.writeFileSync(jobs, JSON.stringify(todo));
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(root, 'scripts/tts-windows.ps1'), '-Jobs', jobs, '-OutDir', wavDir], { stdio: 'inherit' });
  for (const e of todo) {
    const wav = fs.readFileSync(path.join(wavDir, e.id + '.wav'));
    fs.writeFileSync(path.join(outDir, e.id + '.mp3'), toMp3(wav));
  }
}

// 목록에 없는 옛 파일 지우기
for (const f of fs.readdirSync(outDir)) {
  if (f.endsWith('.mp3') && !ids.has(f.slice(0, -4))) fs.unlinkSync(path.join(outDir, f));
}
const clips: Record<string, string> = {};
for (const e of [...entries].sort((a, b) => (a.id < b.id ? -1 : 1))) clips[e.id] = e.group;
fs.writeFileSync(manifestPath, JSON.stringify({ voice: 'windows-heami-zira', clips }) + '\n');
const bytes = fs.readdirSync(outDir).reduce((s, f) => s + fs.statSync(path.join(outDir, f)).size, 0);
console.log(`완료: ${ids.size}개, ${(bytes / 1024 / 1024).toFixed(1)} MB`);

/** wav(16bit mono) → 앞뒤 조용한 부분 자르기 → mp3 */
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
  const th = 300, pad = Math.round(rate * 0.04);
  let a = 0, b = data.length - 1;
  while (a < b && Math.abs(data[a]) < th) a++;
  while (b > a && Math.abs(data[b]) < th) b--;
  const pcm = data.subarray(Math.max(0, a - pad), Math.min(data.length, b + pad * 3));
  const enc = new Mp3Encoder(1, rate, 40);
  const parts: Uint8Array[] = [];
  for (let i = 0; i < pcm.length; i += 1152) parts.push(enc.encodeBuffer(pcm.subarray(i, i + 1152)));
  parts.push(enc.flush());
  return Buffer.concat(parts.map((p) => Buffer.from(p.buffer, p.byteOffset, p.byteLength)));
}
