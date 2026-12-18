# 그림·소리·글꼴 자료 준비 안내

오프라인에서 쓰려면 모든 자료를 파일로 앱 안에 넣어야 한다. 아래는 후보와 주의할 점이다. 라이선스 조건은 바뀔 수 있으니 실제로 받기 전에 각 사이트에서 다시 확인하고, 쓴 자료는 `ASSETS-LICENSES.md`에 출처·라이선스·받은 날짜를 적는다.

## 1. 캐릭터와 배경 그림

### 방법 A. AI 이미지 생성 (풍부한 그림)
- 사용자가 직접 ChatGPT, Gemini 같은 이미지 생성 도구로 만들어 `assets-src/images/`에 넣거나, 사용자가 API 키를 주면 Claude Code가 스크립트로 한꺼번에 만든다(유료일 수 있음 — 먼저 물어볼 것).
- 일관성: 캐릭터마다 "설정 그림" 한 장(정면, 전신, 같은 화풍)을 먼저 만들고, 이후 그림은 그 그림을 참고 이미지로 넣어 만든다.
- 배경은 투명 PNG가 아니라 꽉 찬 그림, 캐릭터는 투명 배경 PNG로. 앱에 넣을 때는 WebP로 줄인다(아이패드 화면 기준 최대 2048px).
- **저작권**: 프롬프트에 "Elsa", "Disney", "Frozen", 특정 작품 이름을 넣지 않는다. 결과물이 유명 캐릭터와 비슷해 보이면 버린다.

예시 프롬프트(영어가 결과가 안정적):
- `cute original mermaid girl character for a preschool learning app, chibi proportions, honey-brown long wavy hair, lavender tail with soft scales, pink top, big friendly eyes, soft pastel watercolor style, full body, front view, plain white background, no text`
- `cute original white unicorn character, chibi, pastel pink mane, golden horn, smiling closed eyes, soft pastel style, full body side view, plain white background, no text`
- `cute original snow fairy girl character, chibi, short lilac bob hair, mint dress with tiny snowflakes, translucent light-blue wings, soft pastel style, full body, plain white background, no text`
- 배경: `pastel underwater kingdom background for a children's app, coral, bubbles, soft light, wide 4:3, no characters, no text`

### 방법 B. 벡터(SVG)로 직접 그리기 (꾸미기에 적합)
- 옷 입히기·장신구는 캐릭터 몸과 **같은 캔버스 좌표**에 정확히 겹쳐야 한다. AI 그림은 매번 자세가 달라 이게 어렵다.
- 추천 조합: 캐릭터 몸은 AI 그림이든 SVG든 "고정 자세 한 장"으로 정하고, 왕관·리본·날개·색 바꾸기 같은 꾸미기는 SVG 레이어로 그 위에 얹는다. 색 바꾸기는 SVG가 훨씬 쉽다.
- v1-prototype의 SVG 캐릭터(인어, 유니콘, 눈꽃 요정)를 출발점으로 다듬어도 된다.

### 낱말 그림 (과일, 동물, 물건)
- 이모지는 기기마다 모양이 다르고 작다. 큰 그림 파일로 바꾼다.
- 후보(라이선스 반드시 재확인):
  - Microsoft Fluent Emoji — 3D·플랫 스타일, 저장소: https://github.com/microsoft/fluentui-emoji (MIT 라이선스로 알려져 있음)
  - OpenMoji — https://openmoji.org (CC BY-SA 4.0, 출처 표시·동일 조건 공유)
  - Twemoji — https://github.com/jdecked/twemoji (그림은 CC BY 4.0, 출처 표시)
- 같은 화풍으로 통일한다(섞으면 어색함).

## 2. 소리

### 읽어 주는 목소리
- 문장·낱말 목록을 코드에서 뽑아 `audio-manifest.json`으로 만들고, 스크립트로 한꺼번에 mp3를 만든다. 파일 이름은 문장의 해시로.
- 후보(비용·조건은 사용 전에 확인):
  - 클라우드 음성 합성 API: Google Cloud Text-to-Speech, Microsoft Azure Speech, OpenAI TTS, ElevenLabs 등. 대부분 유료이고 일부는 무료 사용량이 있다. 아이에게 들려줄 거라 밝고 또렷한 목소리를 고른다.
  - 맥이 있다면 macOS 내장 `say` 명령(한국어 Yuna 등)으로 무료 생성 가능.
  - 기기 음성 합성: 파일이 없을 때의 대체 수단.
- 한국어는 아이에게 말하듯 반말·짧은 문장. 영어 낱말은 원어민 목소리로 천천히 한 번, 보통 속도로 한 번.

### 엄마·아빠 목소리 녹음 (추천 기능)
- 부모 화면에서 칭찬 몇 마디와 아이 이름 부르기를 직접 녹음해 두면, 아이가 맞혔을 때 가끔 그 목소리가 나온다. 아이들이 아주 좋아하는 장치.
- MediaRecorder로 녹음 → IndexedDB 저장 → 오프라인에서도 재생. (녹음은 HTTPS에서 마이크 허용 필요)

### 효과음·배경 음악
- 효과음: v1처럼 Web Audio로 직접 만든 소리(딩동, 뽁)도 충분히 귀엽다. 파일을 쓸 거면 CC0(출처 표시 불필요) 자료만 쓴다(예: freesound.org에서 CC0 필터).
- 배경 음악: CC0 음원 또는 짧은 반복 음악을 직접 만들기. 기본 음량 작게, 끄기 버튼 필수.

## 3. 글꼴
- Jua(둥근 제목·버튼용), Noto Sans KR(따라 쓰기 점선 글자용) — 둘 다 SIL Open Font License라 앱에 넣어 써도 된다. Google Fonts에서 받아 woff2로 앱에 포함(오프라인에서도 같은 모양).
- 따라 쓰기용 점선 글자는 교과서 글씨에 가까운 글꼴이 좋다. 후보를 몇 개 비교해 아이패드에서 보고 고른다.

## 4. 부모가 미리 준비할 것 (Claude Code가 물어볼 수 있음)
- [ ] GitHub 계정(배포용). 저장소를 공개로 할지 비공개로 할지.
- [ ] 개발할 컴퓨터 종류(맥/윈도우)와 Node.js 설치 여부.
- [ ] 그림을 직접 생성해서 넣을지, API로 자동 생성할지(키·비용).
- [ ] 목소리를 어떤 방식으로 만들지(유료 API / 맥 내장 / 기기 음성).
- [ ] 아이가 특히 좋아하는 것(색, 동물, 과일) — 낱말 목록과 꾸미기 아이템에 반영.
