"""낱말 사진 받기: src/content/photos.json 의 목록을 위키미디어 공용(Wikimedia Commons)에서 받아
assets/img/photos/<id>.jpg 로 저장한다 (긴 변 520px, JPEG 품질 82, sRGB, EXIF 없음).

- photos.json 항목의 "crop": [l, t, r, b] 는 원본 그림 기준 0..1 비율의 자르기 상자다. 없으면 자르지 않는다.
- 이미 있는 파일은 건너뛴다. 모두 다시 받으려면 --all.
- 특정 낱말만 (있어도 다시 받음): python scripts/fetch-photos.py apple cat
- 한눈에 보기 시트: --sheet .cache/photos-sheet.png  (받은 사진 전체를 이름표와 함께 한 장으로)

필요한 것: Python 3.9+ 와 Pillow (pip install pillow). certifi 가 깔려 있으면 그 인증서 묶음을 쓴다.
"""
import argparse
import io
import json
import os
import ssl
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image, ImageCms, ImageDraw, ImageFont, ImageOps

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LIST = os.path.join(ROOT, 'src', 'content', 'photos.json')
OUT = os.path.join(ROOT, 'assets', 'img', 'photos')
API = 'https://commons.wikimedia.org/w/api.php'
UA = ('BanjjakSchoolAssetFetch/1.0 (non-commercial educational app; '
      'https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia) Python-urllib')
MAX_SIDE = 520
QUALITY = 82
SOURCE_WIDTH = 1280  # 위키미디어가 만들어 주는 축소본 너비 (원본 전체는 받지 않는다)

try:
    import certifi
    CTX = ssl.create_default_context(cafile=certifi.where())
except ImportError:
    CTX = ssl.create_default_context()


def http_get(url, tries=5):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=60, context=CTX) as r:
                return r.read()
        except Exception as e:  # 429·일시 오류는 잠깐 쉬고 다시
            if i == tries - 1:
                raise
            print('  다시 시도', i + 1, e, file=sys.stderr)
            time.sleep(5 * (i + 1))


def query_imageinfo(file_title, width):
    q = urllib.parse.urlencode({
        'action': 'query', 'titles': file_title, 'prop': 'imageinfo',
        'iiprop': 'url|size', 'iiurlwidth': str(width), 'format': 'json',
    })
    data = json.loads(http_get(API + '?' + q))
    page = next(iter(data['query']['pages'].values()))
    if 'imageinfo' not in page:
        raise RuntimeError('파일을 찾을 수 없음: ' + file_title)
    return page['imageinfo'][0]


def image_url(file_title, crop):
    """자른 뒤에도 긴 변이 MAX_SIDE 이상 남도록 충분히 큰 축소본 주소를 고른다."""
    ii = query_imageinfo(file_title, SOURCE_WIDTH)
    ow, oh = ii['width'], ii['height']
    l, t, r, b = crop or (0, 0, 1, 1)
    # 자른 부분의 긴 변이 MAX_SIDE 가 되려면 필요한 전체 너비
    need = max(MAX_SIDE / (r - l), MAX_SIDE / (b - t) * ow / oh)
    if need <= SOURCE_WIDTH:
        return ii.get('thumburl') or ii['url']
    for width in (1920, 2560, 3840):
        if width >= need:
            break
    if width >= ow:
        return ii['url']  # 원본이 더 작으면 원본
    time.sleep(1)
    ii = query_imageinfo(file_title, width)
    return ii.get('thumburl') or ii['url']


def to_srgb_rgb(im):
    icc = im.info.get('icc_profile')
    if im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info):
        im = im.convert('RGBA')
        bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
        im = Image.alpha_composite(bg, im)
    if icc:
        try:
            src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
            dst = ImageCms.createProfile('sRGB')
            if im.mode not in ('RGB', 'CMYK'):
                im = im.convert('RGB')
            return ImageCms.profileToProfile(im, src, dst, outputMode='RGB')
        except Exception as e:
            print('  색 공간 변환 실패, 그대로 둠:', e, file=sys.stderr)
    return im.convert('RGB')


def process(raw, crop):
    im = Image.open(io.BytesIO(raw))
    im = ImageOps.exif_transpose(im)
    im = to_srgb_rgb(im)
    if crop:
        w, h = im.size
        l, t, r, b = crop
        im = im.crop((round(l * w), round(t * h), round(r * w), round(b * h)))
    im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, 'JPEG', quality=QUALITY, optimize=True, progressive=True)  # exif/icc 를 넘기지 않음 = 메타데이터 없음
    return out.getvalue()


def make_sheet(ids, path, cols=10, tile=180):
    try:
        font = ImageFont.truetype('arial.ttf', 16)
    except OSError:
        font = ImageFont.load_default()
    label_h = 22
    rows = (len(ids) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tile, rows * (tile + label_h)), 'white')
    draw = ImageDraw.Draw(sheet)
    for k, id_ in enumerate(ids):
        x, y = (k % cols) * tile, (k // cols) * (tile + label_h)
        im = Image.open(os.path.join(OUT, id_ + '.jpg'))
        im.thumbnail((tile - 6, tile - 6))
        sheet.paste(im, (x + (tile - im.width) // 2, y + (tile - im.height) // 2))
        draw.text((x + 4, y + tile), id_, fill='black', font=font)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    sheet.save(path)
    print('시트 저장:', path)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('ids', nargs='*', help='이 낱말만 받기 (없으면 전체)')
    ap.add_argument('--all', action='store_true', help='이미 있는 파일도 다시 받기')
    ap.add_argument('--sheet', help='한눈에 보기 시트를 이 경로에 PNG 로 저장')
    args = ap.parse_args()
    for stream in (sys.stdout, sys.stderr):  # 윈도우 콘솔(cp949)에서 é 같은 파일 이름 때문에 멈추지 않게
        stream.reconfigure(errors='backslashreplace')

    with open(LIST, encoding='utf-8') as f:
        photos = json.load(f)
    os.makedirs(OUT, exist_ok=True)
    ids = args.ids or list(photos)
    done = 0
    for id_ in ids:
        entry = photos[id_]
        dest = os.path.join(OUT, id_ + '.jpg')
        if os.path.exists(dest) and not args.all and not args.ids:
            continue
        print('받는 중:', id_, entry['file'])
        raw = http_get(image_url(entry['file'], entry.get('crop')))
        with open(dest, 'wb') as f:
            f.write(process(raw, entry.get('crop')))
        done += 1
        time.sleep(1)
    print('새로 받은 사진 %d개, 전체 %d개' % (done, len([n for n in os.listdir(OUT) if n.endswith('.jpg')])))
    if args.sheet:
        make_sheet([i for i in photos if os.path.exists(os.path.join(OUT, i + '.jpg'))], args.sheet)


if __name__ == '__main__':
    main()
