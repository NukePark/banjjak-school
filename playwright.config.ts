import { defineConfig, devices } from '@playwright/test';

// 아이패드 사파리(WebKit) 기준. 빌드한 결과(npm run build)를 미리보기 서버로 띄워 점검한다.
const ipad = (name: string, width: number, height: number) => ({
  name,
  use: { ...devices['iPad (gen 7)'], browserName: 'webkit' as const, viewport: { width, height }, isMobile: false },
});

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  // PW_BASE=http://localhost:5181/ 처럼 주면 이미 떠 있는 서버(개발 서버 등)를 점검한다
  use: { baseURL: process.env.PW_BASE ?? 'http://localhost:4173/', locale: 'ko-KR', hasTouch: true, actionTimeout: 15_000 },
  webServer: process.env.PW_BASE ? undefined : { command: 'npx vite preview --port 4173 --strictPort', port: 4173, reuseExistingServer: true },
  projects: [
    ipad('ipad-landscape-1024', 1024, 768),
    ipad('ipad-portrait-768', 768, 1024),
    ipad('ipad-air-landscape-1180', 1180, 820),
    ipad('ipad-air-portrait-820', 820, 1180),
  ],
});
