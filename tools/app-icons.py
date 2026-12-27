# 앱(iOS·안드로이드) 아이콘과 첫 화면 그림을 만든다: python tools/app-icons.py
# 원본은 assets-src/icon/app.png (1254px, 저장소 밖에 두는 원본). 없으면 public/icons/mask-512.png 를 쓴다 (조금 흐리다).
# `npx cap add android|ios` 가 만든 기본 그림(Capacitor 로고)을 윈디팝 왕관으로 바꿔 쓴다. 아이콘을 바꾸면 다시 돌린다.
import os
from PIL import Image, ImageDraw

SRC = 'assets-src/icon/app.png' if os.path.exists('assets-src/icon/app.png') else 'public/icons/mask-512.png'
icon = Image.open(SRC).convert('RGB')
side = min(icon.size); icon = icon.crop(((icon.width - side) // 2, (icon.height - side) // 2, (icon.width + side) // 2, (icon.height + side) // 2))
BG = (255, 233, 238)  # 앱 바탕색 #ffe9ee
RES = 'android/app/src/main/res'

def fit(n): return icon.resize((n, n), Image.LANCZOS)
def round_(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255)
    o = Image.new('RGBA', im.size, (0, 0, 0, 0)); o.paste(im, (0, 0), m); return o
def splash(w, h):
    s = Image.new('RGB', (w, h), BG); n = int(min(w, h) * 0.34); i = round_(fit(n), int(n * 0.23)); s.paste(i, ((w - n) // 2, (h - n) // 2), i); return s

# ---- 안드로이드: 예전 꼴 아이콘, 둥근 아이콘, 새 꼴(앞 그림 + 바탕색)
for d, n in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    p = f'{RES}/mipmap-{d}'
    round_(fit(n), int(n * 0.2)).save(f'{p}/ic_launcher.png')
    round_(fit(n), n // 2).save(f'{p}/ic_launcher_round.png')
    fit(n * 9 // 4).convert('RGBA').save(f'{p}/ic_launcher_foreground.png')  # 108dp: 그림이 꽉 찬 것이라 그대로 쓴다 (왕관은 가운데 안전한 자리 안)
for d, (a, b) in {'mdpi': (320, 480), 'hdpi': (480, 800), 'xhdpi': (720, 1280), 'xxhdpi': (960, 1600), 'xxxhdpi': (1280, 1920)}.items():
    splash(a, b).save(f'{RES}/drawable-port-{d}/splash.png'); splash(b, a).save(f'{RES}/drawable-land-{d}/splash.png')
splash(480, 320).save(f'{RES}/drawable/splash.png')

# ---- iOS: 아이콘 하나(1024, 투명 없음), 첫 화면 그림
IOS = 'ios/App/App/Assets.xcassets'
fit(1024).save(f'{IOS}/AppIcon.appiconset/AppIcon-512@2x.png')
s = splash(2732, 2732)
for k in ['', '-1', '-2']: s.save(f'{IOS}/Splash.imageset/splash-2732x2732{k}.png', optimize=True)
print('만들었다:', SRC)
