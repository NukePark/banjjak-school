"""글꼴 받기 + 필요한 글자만 남겨 woff2로 줄이기.

- Jua (제목·버튼): 영문·숫자·문장부호 + 자주 쓰는 한글 2,350자(KS X 1001) + 호환 자모
- Noto Sans KR 500 (글자 카드·따라 쓰기 점선): 한글 11,172자 전부 (아이 이름이 어떤 글자든 점선이 나와야 함)
- Gaegu Bold (숫자 인식 견본): 숫자 0~9만
모두 SIL Open Font License 1.1. 출처는 ASSETS-LICENSES.md 참고.
실행: python scripts/build-fonts.py   (pip install fonttools brotli 필요)
"""
import os, urllib.request
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, '.cache', 'fonts')
OUT = os.path.join(ROOT, 'public', 'fonts')
os.makedirs(CACHE, exist_ok=True)
os.makedirs(OUT, exist_ok=True)

BASE = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
SRC = {
    'Jua-Regular.ttf': 'jua/Jua-Regular.ttf',
    'NotoSansKR.ttf': 'notosanskr/NotoSansKR%5Bwght%5D.ttf',
    'Gaegu-Bold.ttf': 'gaegu/Gaegu-Bold.ttf',
}

def fetch(name):
    p = os.path.join(CACHE, name)
    if not os.path.exists(p):
        print('download', name)
        urllib.request.urlretrieve(BASE + SRC[name], p)
    return p

ascii_ = list(range(0x20, 0x7F))
extra = [0xB7, 0x2026, 0x2018, 0x2019, 0x201C, 0x201D, 0x2605, 0x2606, 0x2190, 0x2192, 0x00D7, 0x2014, 0x2013]
jamo = list(range(0x3131, 0x318F))
ks = []
for hi in range(0xB0, 0xC9):
    for lo in range(0xA1, 0xFF):
        try:
            ks.append(ord(bytes([hi, lo]).decode('euc-kr')))
        except UnicodeDecodeError:
            pass
all_hangul = list(range(0xAC00, 0xD7A4))

def make(src, out, codepoints, instance=None):
    f = TTFont(src)
    if instance:
        f = instancer.instantiateVariableFont(f, instance)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    s = subset.Subsetter(opts)
    s.populate(unicodes=codepoints)
    s.subset(f)
    p = os.path.join(OUT, out)
    f.flavor = 'woff2'
    f.save(p)
    print(out, os.path.getsize(p) // 1024, 'KB')

make(fetch('Jua-Regular.ttf'), 'jua.woff2', ascii_ + extra + jamo + ks)
make(fetch('NotoSansKR.ttf'), 'noto-kr-500.woff2', ascii_ + extra + jamo + all_hangul, instance={'wght': 500})
make(fetch('Gaegu-Bold.ttf'), 'gaegu-digits.woff2', list(range(0x30, 0x3A)) + [0x20])
