# 앱 아이콘과 파비콘 만들기: python tools/icons.py
# 원본(보호자가 준 그림)은 assets-src/icon/ 에 둔다.
#   app.png   분홍 바탕의 왕관 → 홈 화면 아이콘 (icon-180·192·512, mask-512)
#   crown.png 바탕이 비치는 왕관 → 브라우저 탭 그림 (icon-32·64)
from PIL import Image, ImageFilter
import os
SRC, OUT = 'assets-src/icon/', 'public/icons/'
os.makedirs(OUT, exist_ok=True)
app = Image.open(SRC + 'app.png').convert('RGB')
side = min(app.size); app = app.crop(((app.width - side) // 2, (app.height - side) // 2, (app.width + side) // 2, (app.height + side) // 2))

def save(im, name):
    # 큰 그림은 256색으로 줄여 가볍게 (점을 흩뿌려 색 띠가 생기지 않게)
    if im.width >= 512: im = im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    im.save(OUT + name + '.png', optimize=True); print(name, im.size, os.path.getsize(OUT + name + '.png'))

for n in (180, 192, 512):
    save(app.resize((n, n), Image.LANCZOS), f'icon-{n}')

# 안드로이드가 동그랗게 오려도 왕관이 잘리지 않게: 그림을 76%로 줄이고, 둘레는 같은 바탕을 흐리게 늘려 채운다
back = app.resize((512, 512), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
small = app.resize((390, 390), Image.LANCZOS)
soft = Image.new('L', (390, 390), 0); soft.paste(255, (26, 26, 364, 364)); soft = soft.filter(ImageFilter.GaussianBlur(14))
back.paste(small, (61, 61), soft); save(back, 'mask-512')

# 탭 그림: 왕관만 꽉 차게 오려 정사각형 가운데에
crown = Image.open(SRC + 'crown.png').convert('RGBA')
crown = crown.crop(crown.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
sq = Image.new('RGBA', (max(crown.size),) * 2, (0, 0, 0, 0)); sq.paste(crown, ((sq.width - crown.width) // 2, (sq.height - crown.height) // 2))
for n in (32, 64):
    save(sq.resize((n, n), Image.LANCZOS), f'icon-{n}')
