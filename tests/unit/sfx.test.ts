// 놀이공원 "꺄아~!" 소리 파일(public/sfx/squeal-*.wav, scripts/make-squeal.py)이 어느 기기에서나 읽히는 모양인지
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const dir = path.resolve(__dirname, '../../public/sfx');

describe('꺄아 소리 파일', () => {
  it('세 개가 있고, 16비트 모노 PCM WAV이며 0.6~1.8초, 너무 크거나 작지 않다', () => {
    const files = fs.readdirSync(dir).filter((f) => /^squeal-\d\.wav$/.test(f)).sort();
    expect(files).toEqual(['squeal-0.wav', 'squeal-1.wav', 'squeal-2.wav']); // core/audio.ts의 SQUEALS와 같아야 한다
    for (const f of files) {
      const b = fs.readFileSync(path.join(dir, f));
      expect(b.toString('ascii', 0, 4) + b.toString('ascii', 8, 16), f).toBe('RIFFWAVEfmt ');
      expect(b.readUInt16LE(20), f).toBe(1); // PCM
      expect(b.readUInt16LE(22), f).toBe(1); // 모노
      const rate = b.readUInt32LE(24);
      expect(rate, f).toBe(24000);
      expect(b.readUInt16LE(34), f).toBe(16);
      const at = b.indexOf('data', 36, 'ascii');
      const n = b.readUInt32LE(at + 4) / 2;
      expect(n / rate, f).toBeGreaterThan(0.6);
      expect(n / rate, f).toBeLessThan(1.8);
      let peak = 0, sum = 0;
      for (let i = 0; i < n; i++) { const v = b.readInt16LE(at + 8 + i * 2) / 32768; peak = Math.max(peak, Math.abs(v)); sum += v * v; }
      expect(peak, f).toBeLessThan(0.75); // 찢어지지 않게
      const rms = 20 * Math.log10(Math.sqrt(sum / n));
      expect(rms, f).toBeGreaterThan(-28);
      expect(rms, f).toBeLessThan(-20); // 말소리보다 작게
      // 앞뒤가 툭 끊기지 않는다
      expect(Math.abs(b.readInt16LE(at + 8)) / 32768, f).toBeLessThan(0.02);
      expect(Math.abs(b.readInt16LE(at + 8 + (n - 1) * 2)) / 32768, f).toBeLessThan(0.02);
    }
  });
});
