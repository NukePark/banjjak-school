# 반짝 학교

만 4세 아이가 아이패드에서 혼자 갖고 노는 한글·숫자·영어 놀이 앱(웹앱, PWA).
홈 화면에 추가하면 인터넷 없이도 그림·소리·놀이가 모두 동작한다.

- 기획서와 결정 기록: [CLAUDE.md](CLAUDE.md)
- 자료 구하는 방법: [ASSETS-GUIDE.md](ASSETS-GUIDE.md), 출처·라이선스: [ASSETS-LICENSES.md](ASSETS-LICENSES.md)
- 아이 이름 같은 개인 정보는 코드에 없다. 처음 실행할 때 부모 설정에서 넣고 기기 안에만 저장한다.

## 개발

```bash
npm install
npm run dev          # 개발 서버 (같은 와이파이의 다른 기기에서도 열림. 단 오프라인 설치·마이크는 HTTPS 배포 주소에서만)
npm test             # 단위 테스트 (숫자 읽기, 판정, 자료 빠짐 점검)
npm run build && npm run test:e2e   # 아이패드 화면 크기 WebKit 점검 (처음 한 번: npx playwright install webkit)
```

## 자료 만들기

| 명령 | 하는 일 |
|---|---|
| `npm run assets:images` | `src/content/pictures.json` 목록의 낱말 그림을 받는다 |
| `python scripts/fetch-photos.py` | `src/content/photos.json` 목록의 실물 사진(위키미디어 공용)을 받아 줄인다 (Pillow 필요) |
| `npm run assets:fonts` | 글꼴을 받아 필요한 글자만 남긴다 (Python + `pip install fonttools brotli`) |
| `npm run assets:audio` | 앱이 읽는 문장을 모두 mp3로 만들고 소리 크기를 똑같이 맞춘다 (AI 목소리 Supertonic 3, `uv` 필요, 처음 한 번 모델 약 400MB 받음). 이상하게 들리는 말은 `scripts/voice-fixes.json`에 적고 `-- --all`로 다시. 문장을 추가·수정한 뒤 실행 |
| `uv run scripts/make-squeal.py` | 놀이공원에서 타는 동안 나는 "꺄아~!" 소리 세 개(`public/sfx/squeal-*.wav`)를 다시 만든다. 다른 소리로 바꾸려면 파일 안의 `PICKS`(읽을 글·목소리·씨앗)를 고친다 |
| `npm run assets:icons` | 앱 아이콘 PNG를 만든다 |
| `npm run assets:pack` | 음성·그림을 묶음 파일(`public/packs/`)로 합친다. `dev`·`build` 때 자동 실행 |

앱이 말하는 문장은 `src/content/lines.ts`에 모으고, 데이터에서 나오는 말(숫자, 낱말 등)은 `src/content/catalog.ts`가 자동으로 모은다.
음성 파일이 없는 조각이 하나라도 있으면 그 말 전체를 기기 목소리로 읽는다(목소리가 섞이지 않게).

자료 원본은 `assets/`(음성 mp3, 낱말 그림 svg)에 두고, 앱에는 묶음 파일로 넣는다. 작은 파일 수천 개를 서비스 워커가 하나씩 받으면 오프라인 설치에 몇 분이 걸리기 때문이다.

## 구조

```
src/
  core/        저장(IndexedDB)·소리·말하기 인식·한국어 도우미·오프라인(서비스 워커)
  content/     놀이 데이터(숫자 단계, 자모, 낱말, 알파벳, 한글·영어 단계 sym.ts), 글자의 기억 그림(hooks.ts), 읽어 줄 문장
  characters/  캐릭터와 꾸미기 아이템
  games/       세 나라 공통 틀(types·worlds·map), 숫자 놀이(num/), 한글·영어 놀이(sym/). 놀이 등록부: num/index.ts, sym/index.ts
  play/        놀이 화면 틀(kit.tsx), 나라 화면(world.tsx)·모험 지도·글자 도감(letterbook.tsx), 쓰기판과 획순(writing/)
  village/     친구 마을(방·정원·부엌·스티커북·놀이공원·동물 농장·색칠 공부·음악실·마음 단계). 물건 목록은 data.ts, farm-data.ts, music-data.ts. 색칠 그림은 art-pages.ts(주제별 묶음 목록)와 art-pages-*.ts(그림), 그리는 도구는 art-kit.ts. 놀이 기구 장면은 Park.tsx·rides-more.tsx·rides-fun.tsx, 공통 도구는 ride-kit.tsx
  screens/     첫 화면, 옷장, 부모 화면(기록·설정), 처음 실행
  ui/          공통 부품: 그림·단추(bits), 아이콘(icons), 효과(fx), 넘기는 칸과 "더 있어요" 화살표(scroll)
  styles/      theme.css(색·모서리·그림자·움직임 값) + 화면별 모양
tests/         단위 테스트(vitest), 화면 테스트(Playwright WebKit)
scripts/       자료 만드는 스크립트
```

## 글자 외우기 규칙과 기억 그림

- 무엇을 몇 개씩 배우고, 언제 외운 것으로 치는지는 `src/core/letters.ts` 한곳에 있다(`tests/unit/letters.test.ts`가 지킨다). 이름을 묻는 놀이(`proof`를 넘긴 놀이)에서만 센다.
- 글자마다의 기억 그림과 낱말은 `src/content/hooks.ts`. 고친 뒤 `npx tsx scripts/hook-check.ts`로 `.cache/hook-shots/`에 뽑아 보고, 낱말을 바꿨으면 `npm run assets:audio`를 돌린다.

## 색칠 그림을 늘릴 때

묶음 파일(`src/village/art-pages-*.ts`)에 그림을 한 장 그리고, `src/village/art-pages.ts`의 `ART_GROUPS`에서 알맞은 주제에 그 그림의 id를 적은 뒤 점검한다. 그림을 그린 파일과 주제는 따로다(예: 문어는 `art-pages-mermaid.ts`에 그려져 있지만 "바다 친구" 주제에 나온다). 한 번 내보낸 그림의 id는 바꾸지 않는다(칠해 둔 기록이 id로 남는다).

```
npx tsx scripts/art-check.ts src/village/art-pages-unicorn.ts   # 규칙 검사 + .cache/art-shots/page-<id>.png 로 뽑아 보기
npm run assets:audio                                             # 그림 이름을 읽어 주는 음성
```

칸은 크게(좁은 쪽 30 단위쯤), 작은 장식은 칸이 아니라 선(ink)으로 그린다. 숫자 자리(at)는 그 칸이 실제로 보이는 곳에 둔다.

## 스크롤되는 곳을 만들 때

글을 못 읽는 아이는 목록이 잘려 있어도 아래에 더 있는 줄 모른다. 그래서 스크롤은 `src/ui/scroll.tsx`의 부품으로만 만든다.

- `<ScrollY class="…">`(위아래), `<ScrollX class="…">`(옆): 더 있으면 통통 튀는 화살표가 뜨고, 누르면 넘겨 준다. `fit`을 주면 칸의 아래 끝을 화면 아래 끝에 맞춘다(화면도 칸도 넘어가는 "두 겹 스크롤" 방지).
- 화면 전체가 아래로 길 때는 `App`의 `<PageMore />`가 화면 아래에 화살표를 띄운다. 놀이 화면은 되도록 한 화면에 다 들어오게 만든다.
- CSS에 `overflow: auto`를 따로 쓰지 않는다. `tests/e2e/feedback.spec.ts`가 화살표 없는 스크롤을 찾아 막는다.

## 배포

`main`에 올리면 GitHub Actions가 테스트·빌드 후 GitHub Pages에 올린다: https://nukepark.github.io/banjjak-school/
