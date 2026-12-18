import { defineConfig } from 'vitest/config';

// 단위 테스트만 (화면 테스트 tests/e2e 는 Playwright가 돌린다)
export default defineConfig({
  test: { include: ['tests/unit/**/*.test.ts'] },
});
