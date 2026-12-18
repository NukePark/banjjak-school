// 묶음 파일 만들기 (빌드·개발 서버 시작 때 자동 실행)
// 작은 파일 수천 개를 하나씩 받으면 오프라인 설치가 몇 분 걸리므로, 몇 개의 묶음으로 합친다.
//  - 음성: assets/audio/*.mp3 → public/packs/audio-<묶음>.bin + .json(위치표)
//  - 그림: assets/img/words/*.svg → public/packs/words.json
import fs from 'node:fs';
import path from 'node:path';
import manifest from '../src/content/audio-manifest.json' with { type: 'json' };

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public/packs');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// 음성: 묶음별로 mp3를 이어 붙인다 (mp3는 이어 붙여도, 잘라 내도 각각 재생된다)
const groups = new Map<string, string[]>();
for (const [id, g] of Object.entries(manifest.clips as Record<string, string>)) {
  if (!groups.has(g)) groups.set(g, []);
  groups.get(g)!.push(id);
}
let total = 0;
for (const [g, ids] of groups) {
  const bufs: Buffer[] = [];
  const index: Record<string, [number, number]> = {};
  let off = 0;
  for (const id of ids.sort()) {
    const b = fs.readFileSync(path.join(root, 'assets/audio', id + '.mp3'));
    index[id] = [off, b.length];
    bufs.push(b);
    off += b.length;
  }
  fs.writeFileSync(path.join(out, `audio-${g}.bin`), Buffer.concat(bufs));
  fs.writeFileSync(path.join(out, `audio-${g}.json`), JSON.stringify(index));
  total += off;
}

// 그림: id → svg 글
const words: Record<string, string> = {};
const dir = path.join(root, 'assets/img/words');
for (const f of fs.readdirSync(dir).sort()) if (f.endsWith('.svg')) words[f.slice(0, -4)] = fs.readFileSync(path.join(dir, f), 'utf8').trim();
fs.writeFileSync(path.join(out, 'words.json'), JSON.stringify(words));

// 실물 사진: assets/img/photos/*.jpg → public/packs/photos.bin + photos.json(위치표)
const photoDir = path.join(root, 'assets/img/photos');
let photoCount = 0;
if (fs.existsSync(photoDir)) {
  const bufs: Buffer[] = [];
  const index: Record<string, [number, number]> = {};
  let off = 0;
  for (const f of fs.readdirSync(photoDir).sort()) {
    if (!/\.jpe?g$/.test(f)) continue;
    const b = fs.readFileSync(path.join(photoDir, f));
    index[f.replace(/\.jpe?g$/, '')] = [off, b.length];
    bufs.push(b);
    off += b.length;
    photoCount++;
  }
  fs.writeFileSync(path.join(out, 'photos.bin'), Buffer.concat(bufs));
  fs.writeFileSync(path.join(out, 'photos.json'), JSON.stringify(index));
}

console.log(`묶음 완료: 음성 ${groups.size}묶음 ${(total / 1048576).toFixed(1)}MB, 그림 ${Object.keys(words).length}장, 사진 ${photoCount}장`);
