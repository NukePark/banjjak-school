# 자료 출처와 라이선스

앱에 들어가는 외부 자료의 출처를 적는다. 새 자료를 넣을 때마다 여기에 한 줄씩 추가한다.
라이선스 원문은 `public/licenses/`에 있고, 앱과 함께 배포된다.

## 그림

| 자료 | 위치 | 출처 | 라이선스 | 받은 날 |
|---|---|---|---|---|
| 낱말·아이템·아이콘 그림 211장 (과일, 동물, 간식, 꾸미기 장식, 놀이 아이콘 등) | `assets/img/words/*.svg` (앱에는 `packs/words.json` 묶음으로) | Microsoft Fluent Emoji, "Color" 스타일 — https://github.com/microsoft/fluentui-emoji (커밋 1ffb34c) | MIT (`public/licenses/fluentui-emoji-MIT.txt`) | 2026-12-18 |
| 캐릭터 12종과 직접 그린 장식(티아라, 날개, 망토 등), 숫자 놀이 그림(물고기, 조개, 악어, 기차, 보물 상자, 자물쇠) | `src/characters/`, `src/games/` | 이 앱을 위해 새로 그린 SVG (인어·유니콘·눈꽃 요정은 v1에서 옮겨 다듬음) | 이 저장소 | 2026-12-18 |
| 앱 아이콘 | `public/icons/` | 이 앱을 위해 새로 그린 SVG | 이 저장소 | 2026-12-18 |

- 받는 목록: `src/content/pictures.json`, 받는 스크립트: `npm run assets:images`
- 그림 id와 Fluent Emoji 이름이 다른 것: `fishbowl`(어항) = Tropical fish, `gem`(진주) = Gem stone, `earmuffs`(귀마개) = Headphone

## 글꼴

| 글꼴 | 파일 | 출처 | 라이선스 | 받은 날 |
|---|---|---|---|---|
| Jua | `public/fonts/jua.woff2` (영문·숫자 + 한글 2,350자로 줄임) | https://github.com/google/fonts/tree/main/ofl/jua | SIL OFL 1.1 (`public/licenses/jua-OFL.txt`) | 2026-12-18 |
| Noto Sans KR 500 | `public/fonts/noto-kr-500.woff2` (한글 11,172자로 줄임) | https://github.com/google/fonts/tree/main/ofl/notosanskr | SIL OFL 1.1 (`public/licenses/noto-sans-kr-OFL.txt`) | 2026-12-18 |
| Gaegu Bold | `public/fonts/gaegu-digits.woff2` (숫자 0~9만) | https://github.com/google/fonts/tree/main/ofl/gaegu | SIL OFL 1.1 (`public/licenses/gaegu-OFL.txt`) | 2026-12-18 |

- 만드는 스크립트: `npm run assets:fonts` (`scripts/build-fonts.py`)

## 소리

| 자료 | 위치 | 만든 방법 | 비고 |
|---|---|---|---|
| 읽어 주는 목소리 1,433개 | `assets/audio/*.mp3` (앱에는 `packs/audio-*.bin` 묶음 4개로) | 윈도우 기본 음성 합성(한국어 Microsoft Heami, 영어 Microsoft Zira)으로 생성 (`npm run assets:audio`) | 가정에서 쓰는 비상업 앱. 목소리를 바꾸면 이 줄도 고친다. |
| 효과음 | 코드 (`src/core/audio.ts`) | Web Audio로 직접 만든 소리 | 외부 파일 없음 |
