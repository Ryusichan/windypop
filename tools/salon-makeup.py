"""드레스 살롱 화장 자리: 손님 몸마다 입술 가리개(l…)와 눈두덩 가리개(y…)를 만든다.
- 입술 가리개(lt01·ls01….webp)는 tools/salon-lips.py 로 만든다. 이 파일을 다시 돌린 뒤에는 그것도 다시 돌린다.
- yt01·ys01….webp: 눈 위 눈두덩(속눈썹 선에서 위로 흐려짐). 눈 화장은 이 안에만. 이 파일이 만든 뒤 tools/salon-eyes.py 가 화장 앱 모양으로 다시 만든다 (그것도 다시 돌린다).
- fit.json 'ot01' 등 = [왼눈 x, 왼눈 y, 오른눈 x, 오른눈 y, 눈 사이] : 볼터치·얼굴 스티커 자리.
쓰는 법: python tools/salon-makeup.py [미리보기.png]"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage

fit = json.load(open('src/salon/fit.json'))
prevp = next((a for a in sys.argv[1:] if a.endswith('.png')), None)


def body(n):
    x, y, w, h = fit[n][:4]
    im = np.zeros((1300, 1000, 4)); im[y:y + h, x:x + w] = np.array(Image.open(f'public/salon/{n}.webp').convert('RGBA'))
    return im


def save_mask(a, key):
    ys, xs = np.nonzero(a > 0.01); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    o = np.full((y1 - y0, x1 - x0, 4), 255, np.uint8); o[..., 3] = (np.clip(a[y0:y1, x0:x1], 0, 1) * 255).astype(np.uint8)
    Image.fromarray(o).save(f'public/salon/{key}.webp', 'WEBP', lossless=True)
    fit[key] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]


prev = []
for n in [f'{p}{g:02d}' for p in 'ts' for g in range(1, 11)]:
    im = body(n); A = im[..., 3] > 200
    gx, gy, _ = fit['g' + n]; gx, gy = int(gx), int(gy)
    L = (im[..., 0] * 3 + im[..., 1] * 6 + im[..., 2]) / 10
    # 눈: 눈 높이 둘레의 어두운 덩어리 둘(눈동자·속눈썹)
    # 피부가 어두운 손님은 눈썹도 어두워서, 눈 높이(gy) 둘레만 보고 문턱도 피부 밝기에 맞춘다
    skinL = np.median(L[gy + 28:gy + 42, gx - 45:gx - 28])
    reg = np.zeros_like(A); reg[gy - 14:gy + 18, gx - 80:gx + 80] = True
    dark = A & reg & (L < min(80, skinL * 0.42))
    lab, k = ndimage.label(ndimage.binary_closing(dark, iterations=2)); sz = ndimage.sum(dark, lab, range(1, k + 1))
    eyes = sorted((np.argsort(sz)[-2:] + 1), key=lambda i: ndimage.center_of_mass(lab == i)[1])
    E = []
    Y = np.zeros(A.shape)
    for i in eyes:
        ys, xs = np.nonzero(lab == i)
        cy, cx = ndimage.center_of_mass(lab == i); E.append((cx, cy))
        x0, x1 = xs.min() - 3, xs.max() + 3
        for c in range(x0, x1 + 1):
            col = ys[xs == np.clip(c, xs.min(), xs.max())]
            top = col.min()
            t = abs(c - (x0 + x1) / 2) / ((x1 - x0) / 2)  # 가운데가 높고 끝은 낮게
            hgt = 15 * (1 - t ** 2) ** 0.5 + 3
            for r in range(int(top - hgt), top + 3):
                Y[r, c] = max(Y[r, c], np.clip((r - (top - hgt)) / hgt, 0, 1) ** 0.8)
    Y *= A & (L > 70)  # 속눈썹·눈썹 같은 진한 곳은 비켜 칠한다
    Y = ndimage.gaussian_filter(Y, 1.6)
    save_mask(Y, 'y' + n)
    # 입술: 뺨보다 붉은(빨강/초록 비가 큰) 곳 중 가장 큰 덩어리
    R, G = im[..., 0] + 1, im[..., 1] + 1
    rg = R / G; ref = np.median(rg[gy + 28:gy + 42, gx - 45:gx - 28])
    sc = np.zeros(A.shape); sc[gy + 40:gy + 82, gx - 36:gx + 36] = rg[gy + 40:gy + 82, gx - 36:gx + 36] - ref
    lip = (sc > 0.10) & A
    lab, k = ndimage.label(lip); sz = ndimage.sum(lip, lab, range(1, k + 1)); lip = lab == (np.argmax(sz) + 1)
    lip = ndimage.binary_fill_holes(ndimage.binary_closing(lip, iterations=2))
    # 입술 가리개는 tools/salon-lips.py 가 입술 윤곽에 딱 맞게 만든다 (여기 것은 아랫입술 밑 그늘까지 잡아서 쓰지 않는다)
    (lx, ly), (rx, ry) = E
    fit['o' + n] = [round(lx, 1), round(ly, 1), round(rx, 1), round(ry, 1), round(rx - lx, 1)]
    if prevp:
        v = im.copy(); v[..., :3] = v[..., :3] * (1 - Y[..., None] * 0.7) + np.array([160, 80, 220]) * Y[..., None] * 0.7
        lp = lip[..., None] * 0.6; v[..., :3] = v[..., :3] * (1 - lp) + np.array([230, 40, 90]) * lp
        prev.append(Image.fromarray(v.astype(np.uint8)).crop((gx - 90, gy - 50, gx + 90, gy + 100)))
json.dump(dict(sorted(fit.items())), open('src/salon/fit.json', 'w'), separators=(',', ':'))
print('화장 자리 20명:', ' '.join(f"{k}={fit['o' + k][4]}" for k in sorted(x[1:] for x in fit if x[0] == 'o')))
if prevp:
    o = Image.new('RGB', (180 * 10, 150 * 2), 'white')
    for i, p in enumerate(prev): o.paste(p.convert('RGB'), ((i % 10) * 180, (i // 10) * 150))
    o.save(prevp)
