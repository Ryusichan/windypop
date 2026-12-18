"""머리 지우기 두 겹 + 손님 머리 자리.
0) 손님 머리 자리 fit.json 'gt01'·'gs01'…(민소매·드레스 몸) = [머리 가운데 x, 눈 높이, 머리 폭 비율]. 기준 'gref' 는 1번 민소매 몸.
   머리·왕관·귀걸이는 기준 자리에서 맞춘 그대로, 손님마다 이 자리로 옮기고 키운다 (손님마다 얼굴 크기·높이가 조금씩 다르다).
1) 손님 턱선 mt01·ms01….webp: 몸마다 자기 얼굴·턱·목 모양(살결 안쪽으로 3칸 줄여 흰 줄이 안 생기게). 늘 다시 만든다.
   손님 귀 qt01·qs01….webp: 몸 그림에서 오려 낸 귀. hairfix.json 에서 ears 를 켠 머리면 머리 위에 얹는다.
2) 머리마다 손본 것: xNN.png(더 지움, 검은 칠) / kNN.png(되살림, 흰 칠). tools/hair.html 의 붓으로 고친다.
   없는 파일만 빈 그림으로 만든다. 그려지는 차례: 손님 턱선 → 되살림 → 더 지움.
쓰는 법: python tools/salon-face.py [미리보기.png]"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

fit = json.load(open('src/salon/fit.json')); fix = json.load(open('src/salon/hairfix.json'))
prevp = next((a for a in sys.argv[1:] if a.endswith('.png')), None)
xs_ = np.arange(1000)[None, :]

def guest_mask(n):
    x, y, w, h = fit[n][:4]
    im = np.array(Image.open(f'public/salon/{n}.webp').convert('RGBA')).astype(int)
    A = np.zeros((1300, 1000), bool); L = np.full(A.shape, 255.0)
    A[y:y + h, x:x + w] = im[..., 3] > 200  # 가장자리 반투명은 빼고
    L[y:y + h, x:x + w] = np.where(im[..., 3] > 100, (im[..., 0] * 3 + im[..., 1] * 6 + im[..., 2]) / 10, 255)
    top = np.nonzero(A.any(1))[0][0]
    eye = next(r for r in range(top + 40, top + 240) if ((L[r] < 90) & A[r]).sum() > 16)
    W = A.sum(1); neck = min(range(top + 120, top + 220), key=lambda r: W[r])
    c = np.nonzero(A[eye - 40])[0]; cx = (c[0] + c[-1]) / 2; sw = c[-1] - c[0]
    brow = int(eye - (eye - top) * 0.22)
    # 얼굴: 위쪽은 상자 대신 둥근 달걀 모양(눈 조금 아래가 가장 넓고 이마 쪽으로 둥글게 좁아짐)으로 지운다.
    # 상자로 자르면 관자놀이에 머리가 세로로 뚝, 눈썹 위로 가로로 뚝 잘려 어색하다
    ey0, topR = eye + 15, brow - 10
    face = A.copy(); face[:topR] = False; face[neck:] = False; face &= np.abs(xs_ - cx) <= sw * 0.5 - 2  # 귀는 빼고
    M = ndimage.binary_erosion(face, iterations=3)
    OV = np.ones(A.shape); OV[:topR] = 0
    for r in range(topR, ey0):
        hw_ = (sw * 0.5 - 5) * np.sqrt(max(0.0, 1 - ((ey0 - r) / (ey0 - topR + 6)) ** 2))
        OV[r] = np.clip((hw_ - np.abs(np.arange(1000) - cx)) / 5, 0, 1)
    OV = ndimage.gaussian_filter(OV, 1.5)
    # 목: 상자 모양으로 자르면 목 아래 머리끝이 뚝 끊긴다. 진짜 목 폭(가장 좁은 줄)만큼, 아래로 갈수록 흐리게 지운다
    nc = np.nonzero(A[neck])[0]; nc = nc[np.abs(nc - cx) < sw * 0.45]; nhw = (nc[-1] - nc[0]) / 2 - 2; ncx = (nc[0] + nc[-1]) / 2
    NK = np.zeros(A.shape)
    for r in range(neck - 10, neck + 40):
        f = 1.0 if r < neck + 12 else max(0.0, 1 - (r - neck - 12) / 28)  # 목 아래 28줄 동안 서서히
        NK[r] = A[r] * np.clip((nhw - np.abs(np.arange(1000) - ncx)) / 6, 0, 1) * f
    M = ndimage.binary_erosion(face, iterations=3)
    ear = A.copy(); ear[:brow] = False; ear[neck - 20:] = False
    EARQ[n] = (ear, brow, neck)
    # 머리 자리: 머리 가운데(관자놀이 줄), 눈 높이(두 눈동자), 머리 폭
    reg = np.zeros_like(A); reg[top + 40:top + 140] = True; dark = A & reg & (L < 80)
    lab, k = ndimage.label(ndimage.binary_closing(dark, iterations=2)); sz = ndimage.sum(dark, lab, range(1, k + 1))
    ey = np.mean([ndimage.center_of_mass(lab == i)[0] for i in np.argsort(sz)[-2:] + 1])
    hc = np.nonzero(A[int(ey) - 40])[0]  # 눈동자 40칸 위(관자놀이) 줄의 머리 폭·가운데
    ear, _, _ = EARQ[n]; hw2, hcx = (hc[-1] - hc[0]) / 2, (hc[0] + hc[-1]) / 2
    ear &= (np.abs(xs_ - hcx) > hw2 + 1) & (np.abs(xs_ - hcx) < hw2 * 1.5)  # 관자놀이 폭 바깥으로 튀어나온 살결 = 귀
    lab, k = ndimage.label(ear)
    if k: ear = np.isin(lab, [i + 1 for i, z in enumerate(ndimage.sum(ear, lab, range(1, k + 1))) if z > 60])
    # 귀 오려내기: 몸 그림에서 귀를 제 자리·제 크기 그대로 따서, '귀 보이기'를 켠 머리 위에 얹는다.
    # 옆 윤곽이 툭 튀어나오는 줄(귀 위 끝)과 툭 들어가는 줄(귀 아래 끝)을 찾고, 그 바로 위·아래 윤곽을 이어
    # '귀가 없을 때의 얼굴선'을 만든다. 그 선 바깥만 귀다(머리선·뺨 살결은 안 가져온다).
    # 귀 가운데쯤만 얼굴 쪽으로 몇 칸 더 들어와 귀와 얼굴 사이에 머리가 남지 않게 하고, 위·아래 끝은 0칸으로 줄인다
    AL = np.zeros((1300, 1000)); AL[y:y + h, x:x + w] = im[..., 3] / 255
    RGB = np.zeros((1300, 1000, 3)); RGB[y:y + h, x:x + w] = im[..., :3]
    out = np.zeros((1300, 1000, 4))
    Af = AL > 0.5
    d = np.abs(np.arange(1000) - hcx)
    for side in (-1, 1):
        part = ear & ((xs_ - hcx) * side > 0)
        rows = np.nonzero(part.any(1))[0]
        if len(rows) == 0: continue
        sidem = (np.arange(1000) - hcx) * side > 0
        def edge(r):  # 그 줄 살결의 바깥 끝까지 거리
            c_ = np.nonzero(Af[r] & sidem)[0]
            return d[c_].max() if len(c_) else 0
        lo, hi = rows[0] - 12, rows[-1] + 12
        e = {r: edge(r) for r in range(lo - 1, hi + 2)}
        mid = (rows[0] + rows[-1]) // 2
        rt = max(range(lo, mid + 1), key=lambda r: e[r] - e[r - 1])  # 툭 튀어나오는 줄
        rb = max(range(mid, hi + 1), key=lambda r: e[r] - e[r + 1])  # 툭 들어가는 줄
        et, eb = e[rt - 1], e[rb + 1]
        for r in range(rt, rb + 1):
            t = (r - rt) / max(1, rb - rt)
            base = et + (eb - et) * t  # 귀가 없을 때의 얼굴선
            inner = base - 5 * np.sin(np.pi * t) ** 0.5
            a = AL[r] * np.clip((d - inner) / 2, 0, 1) * sidem * (d < hw2 * 1.6)
            out[r, :, 3] = np.maximum(out[r, :, 3], a)
    out[..., :3] = RGB
    EAR[n] = out
    return np.maximum(np.clip(ndimage.gaussian_filter(M.astype(float), 1.6) * 1.25, 0, 1) * OV, ndimage.gaussian_filter(NK, 1.2)), ((hc[0] + hc[-1]) / 2, float(ey), float(hc[-1] - hc[0]))

GM, HEAD, EAR, EARQ = {}, {}, {}, {}
for n in [f'{p}{g:02d}' for p in 'ts' for g in range(1, 11)]:
    a, HEAD[n] = guest_mask(n); GM[n] = a
    ys_, xs2 = np.nonzero(a > 0.01); y0, y1, x0, x1 = ys_.min(), ys_.max() + 1, xs2.min(), xs2.max() + 1
    o = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); o[..., 3] = (a[y0:y1, x0:x1] * 255).astype(np.uint8)
    Image.fromarray(o).save(f'public/salon/m{n}.webp', 'WEBP', lossless=True)
    fit[f'm{n}'] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
    e = EAR[n]; ys_, xs2 = np.nonzero(e[..., 3] > 0.01); y0, y1, x0, x1 = ys_.min(), ys_.max() + 1, xs2.min(), xs2.max() + 1
    o = e[y0:y1, x0:x1].copy(); o[..., 3] *= 255
    Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(f'public/salon/q{n}.webp', 'WEBP', lossless=True)
    fit[f'q{n}'] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
rx, ry, rw = HEAD['t01']; fit['gref'] = [round(rx, 1), round(ry, 1)]
for n, (hx, hy, hw) in HEAD.items(): fit['g' + n] = [round(hx, 1), round(hy, 1), round(hw / rw, 4)]
for g in range(1, 11):  # 예전 한 겹 이름은 지운다
    fit.pop(f'm{g:02d}', None)
    if os.path.exists(f'public/salon/m{g:02d}.webp'): os.remove(f'public/salon/m{g:02d}.webp')
json.dump(dict(sorted(fit.items())), open('src/salon/fit.json', 'w'), separators=(',', ':'))
made = 0
for h in sorted(k for k in fit if k[0] == 'h'):
    w, hh = fit[h][2:4]
    for pre, col in (('x', 0), ('k', 255)):
        out = f'public/salon/{pre}{h[1:]}.png'
        if os.path.exists(out): continue
        o = np.zeros((hh, w, 4), np.uint8); o[..., :3] = col; Image.fromarray(o).save(out, optimize=True); made += 1
print('손님 턱선 20장, 빈 손보기 그림', made, '장')
for n in sorted(HEAD): print(n, fit['g' + n])

def box(h, n='t01'):
    x, y, w, hh = fit[h][:4]; f = fix.get(h, {'dx': 0, 'dy': 0, 'k': 1})
    bw, bh = w * f['k'], hh * f['k']; bx, by = x + w / 2 - bw / 2 + f['dx'], y + hh / 2 - bh / 2 + f['dy']
    (gx, gy, k), (rx, ry) = fit['g' + n], fit['gref']
    return gx + (bx - rx) * k, gy + (by - ry) * k, bw * k, bh * k

def erase_for(h, n):
    """머리 그림 크기의 지울 정도(0~1): 손님 턱선 → 되살림 → 더 지움"""
    w, hh = fit[h][2:4]; bx, by, bw, bh = box(h, n)
    v, u = np.mgrid[0:hh, 0:w]
    fx = np.clip((bx + (u + 0.5) * bw / w).astype(int), 0, 999); fy = np.clip((by + (v + 0.5) * bh / hh).astype(int), 0, 1299)
    e = GM[n][fy, fx]
    k = np.array(Image.open(f'public/salon/k{h[1:]}.png').convert('RGBA'))[..., 3] / 255
    x = np.array(Image.open(f'public/salon/x{h[1:]}.png').convert('RGBA'))[..., 3] / 255
    e = e * (1 - k); return x + (1 - x) * e

if prevp:
    S = Image.new('RGB', (340 * 5, 380 * 4), 'white')
    for i in range(20):
        n = f't{i % 10 + 1:02d}'; c = Image.new('RGBA', (1000, 1300), (255, 255, 255, 255))
        x, y, w, hh = fit[n][:4]; c.alpha_composite(Image.open(f'public/salon/{n}.webp').convert('RGBA'), (x, y))
        h = f'h{i + 1:02d}'; bx, by, bw, bh = [round(v) for v in box(h, n)]
        hi = np.array(Image.open(f'public/salon/{h}.webp').convert('RGBA')); hi[..., 3] = (hi[..., 3] * (1 - erase_for(h, n))).astype(np.uint8)
        layer = Image.new('RGBA', (1000, 1300), (0, 0, 0, 0)); hi = Image.fromarray(hi).resize((bw, bh)); layer.paste(hi, (bx, by), hi)
        c.alpha_composite(layer); S.paste(c.crop((330, 60, 670, 440)).convert('RGB'), ((i % 5) * 340, (i // 5) * 380))
    S.save(prevp)
