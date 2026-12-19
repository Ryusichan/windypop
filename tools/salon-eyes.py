"""드레스 살롱 눈화장 가리개(yt01·ys01….webp)를 화장 앱처럼 다시 만든다.
- 화장 앱(가상 메이크업)의 아이섀도: 속눈썹 선에서 가장 진하고 눈썹 쪽으로 부드럽게 옅어지며, 눈꼬리 쪽은 살짝 길고 위로 올라간다.
  가장자리는 모두 흐려서 피부에 스민다. 눈 옆으로 흘러내리는 꼬리는 없다.
- 눈썹에 닿지 않게 눈과 눈썹 사이 높이에 맞춘다. 속눈썹·눈썹 같은 진한 곳은 비켜 칠한다. 가리개는 2배 해상도.
- fit.json 의 'y…' 칸 = 이 가리개를 놓는 자리 [x, y, 폭, 높이] (1000×1300 틀).
쓰는 법: python tools/salon-eyes.py [미리보기.png]   (scipy 필요. salon-makeup.py 를 다시 돌린 뒤에는 이것도 다시 돌린다)"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage

fit = json.load(open('src/salon/fit.json'))
S = 2
prev, res = [], {}
for n in [f'{p}{g:02d}' for p in 'ts' for g in range(1, 11)]:
    x, y, w, h = fit[n][:4]
    b = Image.new('RGBA', (1000, 1300)); b.paste(Image.open(f'public/salon/{n}.webp').convert('RGBA'), (x, y))
    gx, gy, _ = fit['g' + n]; gx, gy = int(gx), int(gy)
    X0, Y0, X1, Y1 = gx - 100, gy - 60, gx + 100, gy + 24
    im = np.asarray(b.crop((X0, Y0, X1, Y1))).astype(float); A = im[..., 3] > 200
    L = (im[..., 0] * 3 + im[..., 1] * 6 + im[..., 2]) / 10
    cx0, cy0 = gx - X0, gy - Y0
    skinL = np.median(L[cy0 + 28:cy0 + 42, cx0 - 45:cx0 - 28]) if Y1 - Y0 > cy0 + 42 else np.median(L[cy0 + 10:cy0 + 22, cx0 - 8:cx0 + 8])
    skinL = np.median(L[cy0 - 40:cy0 - 30, cx0 - 8:cx0 + 8]) if not np.isfinite(skinL) else skinL
    reg = np.zeros_like(A); reg[cy0 - 14:cy0 + 18, cx0 - 80:cx0 + 80] = True
    dark = A & reg & (L < min(80, skinL * 0.42))
    lab, k = ndimage.label(ndimage.binary_closing(dark, iterations=2)); sz = ndimage.sum(dark, lab, range(1, k + 1))
    eyes = sorted((np.argsort(sz)[-2:] + 1), key=lambda i: ndimage.center_of_mass(lab == i)[1])
    H, W = L.shape
    yy, xx = np.mgrid[0:H * S, 0:W * S] / S  # 2배 격자 (틀 단위)
    Y = np.zeros((H * S, W * S))
    for side, i in zip((-1, 1), eyes):  # side: 눈꼬리가 있는 쪽 (-1 왼쪽, 1 오른쪽)
        ys, xs = np.nonzero(lab == i)
        x0, x1 = xs.min(), xs.max(); cols = np.arange(x0, x1 + 1)
        top = np.array([ys[xs == c].min() if (xs == c).any() else np.nan for c in cols], float)
        ok = ~np.isnan(top); top = ndimage.gaussian_filter1d(np.interp(cols, cols[ok], top[ok]), 2.5, mode='nearest')
        wd = x1 - x0; mid = (x0 + x1) / 2; ti = int(np.argmin(top)); tmin = top[ti]
        # 눈썹 아래 끝: 눈 위쪽에서 피부보다 꽤 어두운 줄
        band = L[max(0, int(tmin) - 34):int(tmin) - 5, int(mid - wd * 0.3):int(mid + wd * 0.3)]
        rows = np.nonzero((band < skinL * 0.72).mean(1) > 0.35)[0]
        gap = (len(band) - rows.max() + 5) if len(rows) else 30  # 속눈썹 선에서 눈썹까지
        Hm = float(np.clip(gap * 0.86, 10, 18))
        inner, outer = (x1, x0) if side < 0 else (x0, x1)
        ext = wd * 0.16; span = wd + ext + 2
        u = (xx - (inner - side * 2)) * side / span  # 0 = 눈 안쪽 끝, 1 = 눈꼬리 밖
        # 속눈썹 선: 눈 안은 잰 값, 눈꼬리 밖은 살짝 위로 올라가게
        tl = np.interp(xx, cols, top)
        over = np.clip((xx - outer) * side, 0, None); tl = tl - over * 0.45
        uu = np.clip(u, 0, 1)
        hgt = Hm * (np.sin(np.pi * uu ** 0.85) ** 0.6) * (0.8 + 0.35 * uu) + 2.5
        v = (tl + 1.5 - yy) / hgt  # 0 = 속눈썹 선, 1 = 위 끝
        a = np.where((v >= 0) & (v <= 1) & (u >= 0) & (u <= 1), (1 - np.clip(v, 0, 1)) ** 0.9, 0)
        a *= np.clip(uu / 0.14, 0, 1) ** 0.8 * np.clip((1 - uu) / 0.16, 0, 1) ** 0.8
        Y = np.maximum(Y, a)
    Lb = np.asarray(Image.fromarray(L.astype(np.uint8)).resize((W * S, H * S), Image.BICUBIC)).astype(float)
    Ab = np.asarray(Image.fromarray((A * 255).astype(np.uint8)).resize((W * S, H * S), Image.BICUBIC)) > 128
    Y = ndimage.gaussian_filter(Y, 1.3 * S)
    Y *= np.clip((ndimage.gaussian_filter(Lb, S * 0.6) - min(70, skinL * 0.5)) / 25, 0, 1) * Ab  # 속눈썹·눈썹은 비켜 칠한다
    Y = np.clip(ndimage.gaussian_filter(Y, 0.5 * S) * 1.1, 0, 1)
    res[n] = (Y, X0, Y0)
    big = np.asarray(b.crop((X0, Y0, X1, Y1)).resize((W * S, H * S), Image.BICUBIC)).astype(float)[..., :3]
    m = Y[..., None] * 0.45; v = big * (1 - m) + big * np.array([168, 121, 255]) / 255 * m
    prev.append(np.concatenate([big, v], 0))
prevp = next((a for a in sys.argv[1:] if a.endswith('.png')), None)
if prevp: Image.fromarray(np.concatenate([np.concatenate(prev[i:i + 5], 1) for i in range(0, 20, 5)], 0).astype(np.uint8)).save(prevp)
for n, (M, X0, Y0) in res.items():
    ys, xs = np.nonzero(M > 0.01)
    y0, x0 = ys.min() // S * S, xs.min() // S * S
    y1, x1 = -(-(ys.max() + 1) // S) * S, -(-(xs.max() + 1) // S) * S
    o = np.full((y1 - y0, x1 - x0, 4), 255, np.uint8); o[..., 3] = (M[y0:y1, x0:x1] * 255).astype(np.uint8)
    Image.fromarray(o).save(f'public/salon/y{n}.webp', 'WEBP', lossless=True)
    fit['y' + n] = [int(X0 + x0 // S), int(Y0 + y0 // S), int((x1 - x0) // S), int((y1 - y0) // S)]
json.dump(dict(sorted(fit.items())), open('src/salon/fit.json', 'w'), separators=(',', ':'))
print('눈화장 가리개', len(res))
