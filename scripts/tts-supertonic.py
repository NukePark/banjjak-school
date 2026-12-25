# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["supertonic==1.3.1", "soxr", "soundfile"]
# ///
"""Supertonic 3(무료, 이 PC에서 돌아감) 목소리로 wav 만들기. gen-audio.ts 가 부른다.
사용: uv run scripts/tts-supertonic.py <모델 폴더> [작업 목록 JSON]
  작업 목록: [{out, lang, text, seed, speed, voice, steps}]  이미 있는 wav는 건너뛴다.
  cut이 있으면 "자, 리을."처럼 읽고 쉼표 뒤만 쓴다 (한 낱말만 읽히면 첫소리가 뭉개지는 말에).
  작업 목록이 없으면 모델만 받아 둔다(처음 한 번, 약 400MB).
"""
import json, os, sys
from pathlib import Path
import numpy as np
import soundfile as sf
import soxr

RATE = 24000
model = Path(sys.argv[1])
if not (model / "onnx" / "vocoder.onnx").exists():
    from huggingface_hub import snapshot_download
    snapshot_download("Supertone/supertonic-3", local_dir=model, allow_patterns=["onnx/*", "voice_styles/*", "config.json", "LICENSE"])
if len(sys.argv) < 3:
    sys.exit()

from supertonic import TTS

tts = TTS(model_dir=model, auto_download=False, intra_op_num_threads=3, inter_op_num_threads=1)


def after_pause(x, sr):
    """마지막으로 0.13초 넘게 쉰 곳 뒤만 남긴다. 쉰 곳이 없으면 None"""
    n = sr // 100
    e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n, n)])
    quiet = e < e.max() * 0.03
    end = len(e) - np.argmax(~quiet[::-1])  # 맨 뒤 조용한 부분은 빼고 본다
    run = 0
    for i in range(end - 1, -1, -1):
        run = run + 1 if quiet[i] else 0
        if run >= 13:
            first = i + run
            return x[max(0, (first - 6) * n):] if (end - first) >= 12 else None
    return None


styles = {}
for n, j in enumerate(json.loads(Path(sys.argv[2]).read_text(encoding="utf8")), 1):
    if os.path.exists(j["out"]):
        continue
    style = styles.setdefault(j["voice"], None) or tts.get_voice_style(voice_name=j["voice"])
    styles[j["voice"]] = style
    np.random.seed(j["seed"])  # 같은 문장은 다시 만들어도 같은 소리
    wav, _ = tts.synthesize(j["text"], voice_style=style, lang=j["lang"], total_steps=j["steps"], speed=j["speed"])
    wav = soxr.resample(np.asarray(wav, dtype=np.float32).squeeze(), tts.sample_rate, RATE)
    if j.get("cut"):
        wav = after_pause(wav, RATE)
        if wav is None:
            print("쉬는 곳을 못 찾음:", j["text"], flush=True)
            continue
    sf.write(j["out"] + ".part", np.clip(wav, -1, 1), RATE, format="WAV", subtype="PCM_16")
    os.replace(j["out"] + ".part", j["out"])  # 도중에 멈춰도 반쪽 파일이 남지 않게
    if n % 50 == 0:
        print(n, flush=True)
