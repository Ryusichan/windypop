"""손님 몸 자리: 드레스·목걸이·신발을 손님마다 맞추려고 잰다.
fit.json 'bt01'·'bs01'… = [어깨 높이, 어깨 폭, 왼발 가운데 x, 오른발 가운데 x], 'bref' = 기준(어깨끈 없는 1번 손님 s01).
어깨 높이: 목에서 내려가다 몸 폭이 목 폭의 2.6배가 넘는 줄(팔이 붙는 곳). 어깨 폭은 그 20줄 아래 폭.
쓰는 법: python tools/salon-body.py"""
import json
import numpy as np
from PIL import Image

fit = json.load(open('src/salon/fit.json'))
for n in [f'{p}{g:02d}' for p in 'ts' for g in range(1, 11)]:
    x, y, w, h = fit[n][:4]
    A = np.zeros((1300, 1000), bool); A[y:y + h, x:x + w] = np.array(Image.open(f'public/salon/{n}.webp').convert('RGBA'))[..., 3] > 128
    rows = np.nonzero(A.any(1))[0]; top, foot = rows[0], rows[-1]; W = A.sum(1)
    neck = min(range(top + 120, top + 220), key=lambda r: W[r])
    sh = next(r for r in range(neck, neck + 120) if W[r] > W[neck] * 2.6)
    r = np.nonzero(A[foot - 25])[0]; L, R = r[r < 500], r[r >= 500]
    fit['b' + n] = [int(sh), int(W[sh + 20]), round((L.min() + L.max()) / 2, 1), round((R.min() + R.max()) / 2, 1)]
fit['bref'] = fit['bs01']
json.dump(dict(sorted(fit.items())), open('src/salon/fit.json', 'w'), separators=(',', ':'))
for n in sorted(k for k in fit if k[0] == 'b' and k != 'bref'): print(n, fit[n])
