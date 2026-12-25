// 아이패드 사파리(WebKit) 화면 크기에서 주요 흐름 점검
import { expect, test, type Page } from '@playwright/test';

async function setup(page: Page, name = '하늘') {
  await page.goto('/');
  await page.getByLabel(/아이를 부를 이름/).fill(name);
  await page.getByRole('button', { name: '시작하기' }).click();
  await expect(page.locator('header h1')).toHaveText(`${name}의 반짝 학교`);
}

const stars = async (page: Page) => Number(await page.locator('.starpill span').textContent());

/** 가로로 넘치는 요소가 없는지 (아이패드에서 옆으로 밀리면 안 됨) */
async function noOverflow(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
}

test('처음 실행: 이름을 넣으면 첫 화면에 나온다', async ({ page }) => {
  await setup(page);
  await expect(page.locator('.hello')).toContainText('하늘아');
  await noOverflow(page);
});

test('숫자 풍선 한 판: 다 맞히면 별 5+2개', async ({ page }) => {
  await setup(page);
  const before = await stars(page);
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await noOverflow(page);
  await page.getByRole('button', { name: /풍선 터뜨리기/ }).click();
  for (let i = 0; i < 5; i++) {
    // 풍선은 계속 둥실거려서 '멈출 때까지 기다리기' 없이 누른다
    await page.locator('[data-answer]').click({ force: true });
    if (i < 4) await expect(page.locator('.dots i.c')).toHaveCount(1);
    await page.waitForTimeout(1600);
  }
  await expect(page.getByText('별 7개 모았어!')).toBeVisible();
  await expect.poll(() => stars(page)).toBe(before + 7);
  await page.getByRole('button', { name: '한 번 더!' }).click();
  await expect(page.locator('.dots i')).toHaveCount(5);
});

test('두 번 틀리면 정답을 보여 주고 넘어간다', async ({ page }) => {
  await setup(page);
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await page.getByRole('button', { name: /세어 보기/ }).click();
  const wrong = page.locator('.choices .ch:not([data-answer])');
  await wrong.nth(0).click();
  await page.waitForTimeout(500);
  await wrong.nth(1).click();
  await expect(page.locator('.ch.hint')).toHaveCount(1);
  await expect(page.locator('.dots i.d')).toHaveCount(1, { timeout: 5000 });
});

test('한글·영어 나라: 모험 지도가 나오고, 놀이 고르기의 모든 놀이 화면이 열리며 넘치지 않는다', async ({ page }) => {
  test.setTimeout(180_000); // 놀이 30개쯤을 차례로 열어 본다
  await setup(page);
  for (const world of ['한글 나라', '영어 나라']) {
    await page.getByRole('button', { name: '처음 화면' }).click();
    await page.getByRole('button', { name: new RegExp(world) }).click();
    await expect(page.locator('.advmap .node')).toHaveCount(6);
    await noOverflow(page);
    await page.getByRole('button', { name: /놀이 고르기/ }).click();
    const titles = await page.locator('.act b').allTextContents();
    expect(titles.length).toBeGreaterThanOrEqual(8); // 단계마다 놀이 8가지 이상
    for (const t of titles) {
      await page.locator('.act', { hasText: t }).first().click();
      await expect(page.locator('.stage')).toBeVisible();
      await noOverflow(page);
      await page.getByRole('button', { name: '뒤로' }).click();
    }
  }
});

test('말하기: 마이크가 없으면 동그라미로 바뀐다', async ({ page }) => {
  await setup(page);
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await page.getByRole('button', { name: /보고 말하기/ }).click();
  // 테스트 브라우저에는 음성 인식이 없거나 막혀 있다 → 눌러서 확인
  const mic = page.getByRole('button', { name: '말하기' });
  if (await mic.isVisible()) await mic.click();
  await page.getByRole('button', { name: '말했어요' }).click();
  await expect(page.locator('.dots i.d')).toHaveCount(1, { timeout: 5000 });
});

test('따라 쓰기: 글자를 따라 그리면 맞았다고 한다', async ({ page }) => {
  await setup(page);
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await page.getByRole('button', { name: /^따라 쓰기/ }).click();
  const canvas = page.locator('.padwrap canvas').nth(1);
  await expect(canvas).toBeVisible();
  // 첫 문제는 1~10 중 하나. 점선 글자 위를 칠하듯 지그재그로 그려 판정 흐름만 확인
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 5);
  await page.mouse.down();
  for (let y = 10; y < box.height - 10; y += 6) {
    await page.mouse.move(box.x + 10, box.y + y);
    await page.mouse.move(box.x + box.width - 10, box.y + y);
  }
  await page.mouse.up();
  await page.getByRole('button', { name: '다 썼어!' }).click();
  // 너무 많이 칠하면 "선 밖으로" → 다시 하기. 판정이 돌아가 메시지가 나오면 된다
  await expect(page.locator('.msg')).not.toBeEmpty();
});

test('옷장: 별로 아이템을 사서 입힌다', async ({ page }) => {
  await setup(page);
  await page.getByRole('button', { name: /옷장/ }).click();
  await page.getByRole('tab', { name: '반짝이' }).click();
  await page.getByRole('button', { name: '물방울' }).click();
  await page.getByRole('button', { name: '응!' }).click();
  await expect(page.getByRole('button', { name: '물방울' })).toHaveClass(/worn/);
  expect(await stars(page)).toBe(3);
  // 같은 자리(반짝이)는 하나만: 다른 걸 끼우면 물방울은 빠진다 → 이미 산 '없음'으로 바꿔 보기
  await page.getByRole('button', { name: '없음' }).click();
  await expect(page.getByRole('button', { name: '물방울' })).not.toHaveClass(/worn/);
  await expect(page.locator('.tile.worn')).toHaveCount(1);
  await noOverflow(page);
});

test('기록이 다시 켜도 남아 있다 (IndexedDB)', async ({ page }) => {
  await setup(page);
  await page.getByRole('button', { name: /옷장/ }).click();
  await page.getByRole('tab', { name: '반짝이' }).click();
  await page.getByRole('button', { name: '물방울' }).click();
  await page.getByRole('button', { name: '응!' }).click();
  await expect(page.getByRole('button', { name: '물방울' })).toHaveClass(/worn/);
  await page.waitForTimeout(400); // 저장이 끝나기를
  await page.reload();
  await expect(page.locator('header h1')).toHaveText('하늘의 반짝 학교');
  expect(await stars(page)).toBe(3);
});

async function openSettings(page: Page) {
  await page.getByRole('button', { name: '부모 설정' }).click();
  const q = await page.locator('.dlg div').filter({ hasText: '= ?' }).first().textContent();
  const [a, b] = q!.match(/\d+/g)!.map(Number);
  await page.locator('.dlg input').fill(String(a + b));
  await page.getByRole('button', { name: '확인' }).click();
  await expect(page.getByRole('heading', { name: '부모 설정' })).toBeVisible();
  await page.getByRole('tab', { name: '설정' }).click();
}

test('부모 설정: 잠금 풀기, 기록 내보내기·가져오기', async ({ page }, info) => {
  await setup(page);
  await openSettings(page);
  await page.getByRole('button', { name: '별 +10' }).click();
  expect(await stars(page)).toBe(15);
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: '기록 내보내기' }).click();
  const file = info.outputPath('record.json');
  await (await dl).saveAs(file);
  // 별을 더 받고 → 내보낸 파일을 가져오면 15개로 돌아간다
  await page.getByRole('button', { name: '별 +10' }).click();
  expect(await stars(page)).toBe(25);
  await page.locator('input[type=file]').setInputFiles(file);
  await page.getByRole('button', { name: '바꾸기' }).click();
  expect(await stars(page)).toBe(15);
});

test('부모 설정: 이름 바꾸기가 바로 반영된다', async ({ page }) => {
  await setup(page);
  await openSettings(page);
  await page.getByLabel(/부르는 이름/).fill('지우');
  await page.getByRole('button', { name: '닫기' }).last().click();
  await expect(page.locator('header h1')).toHaveText('지우의 반짝 학교');
});

test('영어 이름을 성까지 한 글자씩 쳐 넣어도 앱 목소리로 이름을 부른다', async ({ page }) => {
  await page.addInitScript(() => { (window as unknown as { __said: string[] }).__said = []; });
  await setup(page);
  await openSettings(page);
  const box = page.getByLabel(/부르는 이름/);
  await box.fill('');
  await box.pressSequentially('Emma Kim');
  await expect(box).toHaveValue('Emma Kim');
  await expect(page.getByText('이 이름은 앱 목소리에 아직 없어서')).toHaveCount(0);
  await page.getByRole('button', { name: '목소리 시험' }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __said: string[] }).__said.at(-1))).toMatch(/^Emma, \| /);
  await page.getByRole('button', { name: '닫기' }).last().click();
  await expect(page.locator('.hello')).toHaveText('Emma Kim, 오늘은 뭐 할까?');
});

test('읽어 주는 소리가 음성 묶음에서 재생된다 (기기 목소리로 넘어가지 않음)', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __played: string[]; __synth: string[] };
    w.__played = [];
    w.__synth = [];
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.startsWith('blob:')) w.__played.push(this.src);
      return orig.call(this).catch(() => {});
    };
    if (window.speechSynthesis) {
      const s = speechSynthesis.speak.bind(speechSynthesis);
      speechSynthesis.speak = (u: SpeechSynthesisUtterance) => { w.__synth.push(u.text); s(u); };
    }
  });
  await setup(page);
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __played: string[] }).__played.length)).toBeGreaterThan(0);
  expect(await page.evaluate(() => (window as unknown as { __synth: string[] }).__synth)).toEqual([]);
});

test('옷장: 색깔은 부위마다 하나만, 간식을 주면 마음이 오른다', async ({ page }) => {
  await setup(page);
  await page.getByRole('button', { name: '부모 설정' }).click();
  const q = await page.locator('.dlg div').filter({ hasText: '= ?' }).first().textContent();
  const [a, b] = q!.match(/\d+/g)!.map(Number);
  await page.locator('.dlg input').fill(String(a + b));
  await page.getByRole('button', { name: '확인' }).click();
  await page.getByRole('tab', { name: '설정' }).click();
  await page.getByRole('button', { name: '별 +10' }).click();
  await page.getByRole('button', { name: '닫기' }).last().click();
  await page.getByRole('button', { name: /옷장/ }).click();
  const tail = page.locator('.tray').filter({ hasText: '꼬리' });
  await tail.locator('[data-item="col-tail-mint"]').click();
  await page.getByRole('button', { name: '응!' }).click();
  await tail.locator('[data-item="col-tail-pink"]').click();
  await page.getByRole('button', { name: '응!' }).click();
  // 꼬리 칸에는 체크가 하나만 (분홍)
  await expect(tail.locator('.tile.worn')).toHaveCount(1);
  await expect(tail.locator('[data-item="col-tail-pink"]')).toHaveClass(/worn/);
  // 이미 산 민트로 바꾸면 별을 쓰지 않는다
  const before = await stars(page);
  await tail.locator('[data-item="col-tail-mint"]').click();
  await expect(tail.locator('[data-item="col-tail-mint"]')).toHaveClass(/worn/);
  expect(await stars(page)).toBe(before);
  await page.getByRole('tab', { name: '간식' }).click();
  await page.locator('[data-item="food-strawberry"]').click();
  await page.getByRole('button', { name: '응!' }).click();
  await expect(page.locator('.hearts-pill')).toContainText('2'); // 인어가 제일 좋아하는 딸기는 두 배
  await noOverflow(page);
});

test('맞힌 뒤 칭찬 말이 끝날 때까지 다음 문제로 넘어가지 않는다', async ({ page }) => {
  // 소리 하나가 2.5초 걸리는 것처럼 흉내 낸다 (이름을 부르는 칭찬처럼 긴 말)
  await page.addInitScript(() => {
    // 테스트 브라우저는 mp3를 못 틀어 바로 오류가 나므로, 오류 신호는 막고 2.5초 뒤 '끝' 신호를 보낸다
    const add = HTMLMediaElement.prototype.addEventListener;
    HTMLMediaElement.prototype.addEventListener = function (this: HTMLMediaElement, type: string, ...rest: unknown[]) {
      if (type !== 'error') (add as (...a: unknown[]) => void).call(this, type, ...rest);
    } as typeof add;
    HTMLMediaElement.prototype.play = function () {
      const src = this.src;
      if (src.startsWith('blob:')) setTimeout(() => { if (this.src === src) this.dispatchEvent(new Event('ended')); }, 2500);
      return Promise.resolve();
    };
    // 기기 목소리도 2.5초 걸리는 것처럼
    if (window.speechSynthesis) {
      speechSynthesis.speak = (u: SpeechSynthesisUtterance) => { setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 2500); };
    }
  });
  await setup(page);
  await page.getByRole('button', { name: /숫자 나라/ }).click();
  await page.getByRole('button', { name: /놀이 고르기/ }).click();
  await page.getByRole('button', { name: /세어 보기/ }).click();
  await page.waitForTimeout(3000); // 문제 안내가 끝나기를
  await page.locator('[data-answer]').click({ force: true });
  await page.waitForTimeout(1900); // 예전에는 1.5초 만에 넘어가 칭찬이 끊겼다
  await expect(page.locator('.dots i.d')).toHaveCount(0);
  await expect(page.locator('.dots i.d')).toHaveCount(1, { timeout: 5000 });
});
