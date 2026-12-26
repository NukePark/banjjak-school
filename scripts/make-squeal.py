# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["supertonic==1.3.1", "soxr", "soundfile"]
# ///
"""놀이공원에서 타는 동안 나는 "꺄아~!" 소리 만들기 → public/sfx/squeal-<번호>.wav
사용: uv run scripts/make-squeal.py     (모델은 .cache/supertonic — npm run assets:audio 를 한 번 돌리면 받아진다)

기계로 만든 소리(Web Audio)는 "꺄"처럼 들리지 않아서(부모 제보), 앱 목소리를 만드는 Supertonic 3에
"꺄아아아!"를 여러 목소리·씨앗으로 300개쯤 읽혀 보고, 높고(700Hz 안팎) 맑게 지른 것 세 개를 골랐다.
고른 기준: 음높이 가운데값 560Hz 이상, 0.7초 이상, 맑기(HNR) 23dB 이상, 받아쓰기(Whisper)가 "야아아", "기아아악"처럼 들은 것.
다른 소리로 바꾸려면 PICKS를 고치고 다시 돌린다(같은 글·목소리·씨앗이면 늘 같은 소리가 나온다).
"""
from pathlib import Path
import numpy as np
import soundfile as sf
import soxr
from supertonic import TTS

RATE = 24000
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "sfx"
# (읽을 글, 목소리, 씨앗, 여기까지만 쓰기(초) — 끝에서 목소리가 갈라지는 것은 그 앞에서 자른다)
PICKS = [
    ("꺄아아아아아아아아!", "F4", 4, None),  # 길게, 살짝 올라갔다 내려온다
    ("꺄아! 꺄아아아!", "F4", 5, None),      # 두 번: "꺄! 꺄아아~"
    ("꺄아아아아아아!", "F4", 6, 0.80),      # 쭉 올라가는 "꺄아아!"
]
SPEED, STEPS = 0.85, 12
# 말소리(-17dB)보다 작게: 소리 나는 부분의 크기(RMS)와 가장 큰 값
LEVEL, CEILING = 0.075, 0.7

OUT.mkdir(parents=True, exist_ok=True)
tts = TTS(model_dir=ROOT / ".cache" / "supertonic", auto_download=False, intra_op_num_threads=4, inter_op_num_threads=1)
for k, (text, voice, seed, end) in enumerate(PICKS):
    np.random.seed(seed)
    wav, _ = tts.synthesize(text, voice_style=tts.get_voice_style(voice_name=voice), lang="ko", total_steps=STEPS, speed=SPEED)
    x = soxr.resample(np.asarray(wav, dtype=np.float32).squeeze(), tts.sample_rate, RATE)
    # 앞뒤 조용한 부분을 잘라 낸다 (앞 10ms, 뒤 60ms는 남긴다)
    n = RATE // 100
    e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n, n)])
    loud = np.where(e > e.max() * 0.04)[0]
    x = x[max(0, (loud[0] - 1) * n):min(len(x), (loud[-1] + 7) * n)]
    if end:
        x = x[:int(end * RATE)]
    body = x[np.abs(x) > np.abs(x).max() * 0.05]
    x = x * (LEVEL / np.sqrt(np.mean(body ** 2)))
    x = x * min(1.0, CEILING / np.abs(x).max())
    # 툭 끊기지 않게 앞 5ms·뒤 60ms(자른 것은 90ms)를 부드럽게
    a, b = RATE // 200, RATE * (9 if end else 6) // 100
    x[:a] *= np.linspace(0, 1, a)
    x[-b:] *= np.linspace(1, 0, b) ** 2
    sf.write(str(OUT / f"squeal-{k}.wav"), x, RATE, format="WAV", subtype="PCM_16")
    print(f"squeal-{k}.wav  {len(x) / RATE:.2f}초  {text} {voice} 씨앗 {seed}")
