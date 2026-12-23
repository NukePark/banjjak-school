// 낱말 그림 받기: src/content/pictures.json 의 목록을 Microsoft Fluent Emoji(Color, MIT)에서 받아 assets/img/words/<id>.svg 로 저장.
// (앱에는 빌드할 때 scripts/pack-assets.ts 가 묶음 파일 하나로 합쳐 넣는다)
// 실행: npm run assets:images   (이미 받은 파일은 건너뜀. 다시 받으려면 파일을 지우고 실행)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const list = JSON.parse(fs.readFileSync(path.join(root, 'src/content/pictures.json'), 'utf8'));
const out = path.join(root, 'assets/img/words');
fs.mkdirSync(out, { recursive: true });
const BASE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/';

let n = 0;
const todo = Object.entries(list).filter(([id]) => !id.startsWith('_') && !fs.existsSync(path.join(out, id + '.svg')));
async function one([id, name]) {
  const file = path.join(out, id + '.svg');
  const slug = name.toLowerCase().replace(/[^a-z0-9-]+/g, '_').replace(/^_|_$/g, '');
  let res = await fetch(`${BASE}${encodeURIComponent(name)}/Color/${slug}_color.svg`);
  if (!res.ok) {
    // 피부색이 있는 그림은 Default 폴더 아래에 있음
    res = await fetch(`${BASE}${encodeURIComponent(name)}/Default/Color/${slug}_color_default.svg`);
  }
  if (!res.ok) { console.error('못 받음:', id, name, res.status); process.exitCode = 1; return; }
  fs.writeFileSync(file, await res.text());
  n++;
}
// 여섯 개씩 나눠 받는다
await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) await one(todo.shift()); }));
console.log(`새로 받은 그림 ${n}개, 전체 ${fs.readdirSync(out).length}개`);
