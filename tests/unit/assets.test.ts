// 자료 점검: 말하는 문장마다 음성 파일이 있는지, 쓰는 그림 파일이 다 있는지
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { speechCatalog } from '../../src/content/catalog';
import { clipId } from '../../src/core/hash';
import manifest from '../../src/content/audio-manifest.json';
import pictures from '../../src/content/pictures.json';
import { CONSONANTS, VOWELS, FIRST_SOUNDS, KOREAN_WORDS } from '../../src/content/hangul';
import { ALPHABET, ENGLISH_WORDS } from '../../src/content/english';
import { ACCESSORIES, FOODS } from '../../src/characters/items';
import { CHARACTERS } from '../../src/characters';
import { villagePics } from '../../src/village/data';
import { symPics } from '../../src/content/sym';

const root = path.resolve(import.meta.dirname, '../..');

describe('음성 파일', () => {
  it('목록의 모든 문장에 mp3가 있다 (없으면 npm run assets:audio)', () => {
    const have = new Set(Object.keys(manifest.clips));
    const missing = speechCatalog().filter((e) => !have.has(clipId(e.lang, e.text)));
    expect(missing.map((m) => m.text)).toEqual([]);
    for (const id of Object.keys(manifest.clips)) expect(fs.existsSync(path.join(root, 'assets/audio', id + '.mp3'))).toBe(true);
  });
  it('코드에서 say()에 문장을 직접 쓰지 않는다 (LINES에 넣기)', () => {
    const files: string[] = [];
    const walk = (d: string) => fs.readdirSync(d, { withFileTypes: true }).forEach((f) => (f.isDirectory() ? walk(path.join(d, f.name)) : /\.tsx?$/.test(f.name) && files.push(path.join(d, f.name))));
    walk(path.join(root, 'src'));
    const bad: string[] = [];
    for (const f of files) {
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\bsay\(\s*'([^']*)'/g)) if (/[가-힣]/.test(m[1])) bad.push(`${path.basename(f)}: ${m[1]}`);
    }
    expect(bad).toEqual([]);
  });
});

describe('그림 파일', () => {
  it('쓰는 그림이 목록과 폴더에 다 있다', () => {
    const used = new Set<string>([
      ...CONSONANTS.map((x) => x.pic), ...VOWELS.map((x) => x.pic), ...FIRST_SOUNDS.map((x) => x.pic),
      ...KOREAN_WORDS.map((x) => x.pic), ...ALPHABET.map((x) => x.pic), ...ENGLISH_WORDS.map((x) => x.pic),
      ...ACCESSORIES.filter((i) => i.pic).map((i) => i.pic!), ...FOODS.map((f) => f.pic),
      ...CHARACTERS.flatMap((c) => c.fav), ...villagePics(), ...symPics(),
    ]);
    for (const id of used) {
      expect(pictures, id).toHaveProperty(id);
      expect(fs.existsSync(path.join(root, 'assets/img/words', id + '.svg')), id).toBe(true);
    }
  });
});

describe('화면에 직접 쓴 그림', () => {
  it('<Pic id="…">의 그림이 목록에 있다', () => {
    const bad: string[] = [];
    const walk = (d: string) => fs.readdirSync(d, { withFileTypes: true }).forEach((f) => {
      if (f.isDirectory()) return walk(path.join(d, f.name));
      if (f.name.endsWith('.tsx')) for (const m of fs.readFileSync(path.join(d, f.name), 'utf8').matchAll(/<Pic id="([^"]+)"/g)) if (!(m[1] in pictures)) bad.push(`${f.name}: ${m[1]}`);
    });
    walk(path.join(root, 'src'));
    expect(bad).toEqual([]);
  });
});

describe('개인 정보', () => {
  it('저장소에 올라가는 코드에 아이 이름 같은 개인 정보가 박혀 있지 않다', () => {
    // 기본값의 이름은 비어 있어야 한다
    const store = fs.readFileSync(path.join(root, 'src/core/store.ts'), 'utf8');
    expect(store).toMatch(/profile: \{ name: '', writeName: '' \}/);
  });
});

describe('사진', () => {
  it('허용한 라이선스(CC0·퍼블릭 도메인·CC BY)만 쓰고, 파일과 출처가 다 있다', async () => {
    const photos = (await import('../../src/content/photos.json')).default as Record<string, { license: string; author: string; source: string }>;
    for (const [id, v] of Object.entries(photos)) {
      expect(/^(CC0|Public domain|CC BY \d)/.test(v.license) && !/SA|NC|ND/.test(v.license), `${id}: ${v.license}`).toBe(true);
      expect(v.author && v.source, id).toBeTruthy();
      expect(fs.existsSync(path.join(root, 'assets/img/photos', id + '.jpg')), id).toBe(true);
    }
  });
});
