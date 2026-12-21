"""드레스 살롱 팔 가리개(ws01….webp): 드레스 입는 몸(s01~s10)에서 두 팔(어깨 옆~손끝)만 찾는다.
- 긴소매 드레스를 입으면 앱이 이 가리개로 몸의 팔을 지우고(소매 옆으로 살이 보이지 않게), 손만 소매 끝으로 옮겨 그린다.
- 찾는 법: 줄마다 몸을 가로로 훑어, 몸통과 떨어진 바깥 덩어리 = 팔. 겨드랑이 위(몸통과 붙은 곳)는 겨드랑이 x 바깥쪽을 팔로 본다.
- fit.json 'ws01' 등 = [가리개 x, y, 폭, 높이, 왼 손목 x, y, 오른 손목 x, y] (1000×1300 틀). 손목 = 팔 아래쪽에서 가장 가는 곳.
쓰는 법: python tools/salon-arms.py [미리보기.png]   (scipy 필요)"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage

fit = json.load(open('src/salon/fit.json'))
prev = []
for n in [f's{g:02d}' for g in range(1, 11)]:
    x, y, w, h = fit[n][:4]
    im = np.zeros((1300, 1000, 4), np.uint8); im[y:y + h, x:x + w] = np.asarray(Image.open(f'public/salon/{n}.webp').convert('RGBA').resize((w, h)))
    A = im[..., 3] > 128; sh = int(fit['b' + n][0])
    arm = np.zeros_like(A); wr = []
    for side in (-1, 1):
        rows = {}
        for r in range(sh + 60, 900):
            xs = np.nonzero(A[r])[0]
            if not len(xs): continue
            runs = np.split(xs, np.nonzero(np.diff(xs) > 3)[0] + 1)
            # 몸통 = 가운데(500)를 지나는 덩어리, 팔 = 그 바깥
            out = [q for q in runs if (q[-1] < 500 if side < 0 else q[0] > 500) and not (q[0] <= 500 <= q[-1])]
            body = [q for q in runs if q[0] <= 500 <= q[-1]]
            if not out:
                if rows: break
                continue
            q = out[0] if side < 0 else out[-1]  # 가장 바깥 덩어리
            if rows:
                pa, pb = rows[r - 1]
                if q[0] > pb + 2 or q[-1] < pa - 2: break  # 앞줄과 이어지지 않으면 팔이 끝난 것 (그 아래는 다리)
            rows[r] = (int(q[0]), int(q[-1]))
            for t in out:  # 엄지처럼 따로 떨어진 조각도 팔 곁에 있으면 같이
                if t is not q and (t[0] - q[-1] < 30 if side < 0 else q[0] - t[-1] < 30): arm[r, t[0]:t[-1] + 1] = True
        top = min(rows); bot = max(rows)
        for r, (a, b) in rows.items(): arm[r, a:b + 1] |= A[r, a:b + 1]
        # 겨드랑이 위: 겨드랑이 안쪽 끝에서 위로 곧게, 그 바깥은 팔
        ax = rows[top][1] + 2 if side < 0 else rows[top][0] - 2
        for r in range(sh + 25, top):
            if side < 0: arm[r, :ax] |= A[r, :ax]
            else: arm[r, ax:] |= A[r, ax:]
        # 손목: 손끝에서 위로 68~98 사이에서 가장 가는 줄
        cand = [r for r in rows if bot - 98 < r < bot - 68]
        wy = min(cand, key=lambda r: rows[r][1] - rows[r][0]); wr += [float(round((rows[wy][0] + rows[wy][1]) / 2, 1)), int(wy)]
    ys, xs = np.nonzero(arm); x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    M = np.clip(ndimage.gaussian_filter(ndimage.binary_dilation(arm, iterations=2).astype(float), 0.8) * 1.3, 0, 1)  # 가장자리 살이 남지 않게 조금 넉넉히
    o = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); o[..., 3] = (M[y0:y1, x0:x1] * 255).astype(np.uint8)  # 검은 그림: 몸 가리개(밝기)에 얹으면 그 자리가 지워진다
    Image.fromarray(o).save(f'public/salon/w{n}.webp', 'WEBP', lossless=True)
    fit['w' + n] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)] + wr
    v = im[..., :3].astype(float) * (im[..., 3:4] / 255) + 255 * (1 - im[..., 3:4] / 255)
    v = v * (1 - M[..., None] * 0.6) + np.array([0, 200, 255]) * M[..., None] * 0.6
    for i in (0, 2): v[int(wr[i + 1]) - 1:int(wr[i + 1]) + 2, int(wr[i]) - 14:int(wr[i]) + 14] = [255, 0, 0]
    prev.append(Image.fromarray(v[330:830, 250:750].astype(np.uint8)).resize((300, 300)))
json.dump(dict(sorted(fit.items())), open('src/salon/fit.json', 'w'), separators=(',', ':'))
prevp = next((a for a in sys.argv[1:] if a.endswith('.png')), None)
if prevp:
    o = Image.new('RGB', (1500, 600), 'white')
    for i, p in enumerate(prev): o.paste(p, ((i % 5) * 300, (i // 5) * 300))
    o.save(prevp)
print('팔 가리개', len(prev), {k: fit[k][4:] for k in ('ws01', 'ws06')})
