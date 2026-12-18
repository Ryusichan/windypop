"""머리마다 '지운 자리' 그림(public/salon/xNN.png)을 처음 한 번 만든다.
열 손님의 얼굴·턱·목이 모두 겹치는 자리(안쪽으로 조금 줄여 흰 줄이 안 생기게)를, 지금 놓인 머리 상자(fit.json + hairfix.json)에 옮겨 담는다.
검은 칠의 진하기 = 그 자리 머리를 지우는 정도. 엄마가 tools/hair.html 의 지우개·복구 붓으로 고친 것을 덮어쓰지 않도록,
이미 있는 파일은 건너뛴다 (--force 면 다시 만든다). 쓰는 법: python tools/salon-face.py [--force] [미리보기.png]"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

fit = json.load(open('src/salon/fit.json')); fix = json.load(open('src/salon/hairfix.json'))
force = '--force' in sys.argv; prevp = next((a for a in sys.argv[1:] if a.endswith('.png')), None)
xs_ = np.arange(1000)[None, :]
ALL = None
for g in range(1, 11):
    n = f's{g:02d}'; x, y, w, h = fit[n][:4]
    im = np.array(Image.open(f'public/salon/{n}.webp').convert('RGBA')).astype(int)
    A = np.zeros((1300, 1000), bool); L = np.full(A.shape, 255.0)
    A[y:y + h, x:x + w] = im[..., 3] > 200  # 가장자리 반투명은 빼고 (흰 줄이 안 비치게)
    L[y:y + h, x:x + w] = np.where(im[..., 3] > 100, (im[..., 0] * 3 + im[..., 1] * 6 + im[..., 2]) / 10, 255)
    top = np.nonzero(A.any(1))[0][0]
    eye = next(r for r in range(top + 40, top + 240) if ((L[r] < 90) & A[r]).sum() > 16)
    W = A.sum(1); neck = min(range(top + 120, top + 220), key=lambda r: W[r])
    c = np.nonzero(A[eye - 40])[0]; cx = (c[0] + c[-1]) / 2; sw = c[-1] - c[0]
    brow = int(eye - (eye - top) * 0.22)
    face = A.copy(); face[:brow] = False; face[neck:] = False; face &= np.abs(xs_ - cx) <= sw * 0.5 - 2
    for r in range(brow, eye):  # 눈썹~눈 사이는 위로 갈수록 좁혀 둥글게
        t = (r - brow) / max(1, eye - brow); face[r] &= np.abs(np.arange(1000) - cx) <= sw * 0.5 * (0.72 + 0.28 * np.sqrt(t))
    nk = A.copy(); nk[:neck - 10] = False; nk[neck + 45:] = False; nk &= np.abs(xs_ - cx) <= sw * 0.30
    M = face | nk
    ALL = M if ALL is None else ALL & M
ALL = ndimage.binary_erosion(ALL, iterations=3)  # 살결 안쪽으로 3칸: 머리카락이 경계를 살짝 덮는다
soft = np.clip(ndimage.gaussian_filter(ALL.astype(float), 1.6) * 1.25, 0, 1)
made = 0
for h in sorted(k for k in fit if k[0] == 'h'):
    out = f'public/salon/x{h[1:]}.png'
    if os.path.exists(out) and not force: continue
    x, y, w, hh = fit[h][:4]; f = fix.get(h, {'dx': 0, 'dy': 0, 'k': 1})
    cx, cy = x + w / 2, y + hh / 2; bw, bh = w * f['k'], hh * f['k']; bx, by = cx - bw / 2 + f['dx'], cy - bh / 2 + f['dy']
    # 머리 그림의 한 칸(u,v) → 틀 자리
    v, u = np.mgrid[0:hh, 0:w]
    fx = np.clip((bx + (u + 0.5) * bw / w).astype(int), 0, 999); fy = np.clip((by + (v + 0.5) * bh / hh).astype(int), 0, 1299)
    a = (soft[fy, fx] * 255).astype(np.uint8)
    o = np.zeros((hh, w, 4), np.uint8); o[..., 3] = a
    Image.fromarray(o).save(out, optimize=True); made += 1
print('지운 자리', made, '장 새로 만듦')
if prevp:
    S = Image.new('RGB', (340 * 5, 380 * 4), 'white')
    for i in range(20):
        g = i % 10 + 1; c = Image.new('RGBA', (1000, 1300), (255, 255, 255, 255))
        x, y, w, hh = fit[f's{g:02d}'][:4]; c.alpha_composite(Image.open(f'public/salon/s{g:02d}.webp').convert('RGBA'), (x, y))
        h = f'h{i + 1:02d}'; x, y, w, hh = fit[h][:4]; f = fix.get(h, {'dx': 0, 'dy': 0, 'k': 1})
        bw, bh = round(w * f['k']), round(hh * f['k']); bx, by = round(x + w / 2 - bw / 2 + f['dx']), round(y + hh / 2 - bh / 2 + f['dy'])
        hi = np.array(Image.open(f'public/salon/{h}.webp').convert('RGBA')); er = np.array(Image.open(f'public/salon/x{h[1:]}.png'))[..., 3]
        hi[..., 3] = (hi[..., 3] * (1 - er / 255)).astype(np.uint8)
        layer = Image.new('RGBA', (1000, 1300), (0, 0, 0, 0)); hi = Image.fromarray(hi).resize((bw, bh)); layer.paste(hi, (bx, by), hi)
        c.alpha_composite(layer); S.paste(c.crop((330, 60, 670, 440)).convert('RGB'), ((i % 5) * 340, (i // 5) * 380))
    S.save(prevp)
