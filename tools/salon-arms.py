"""드레스 살롱 팔 가리개(ws01….webp): 드레스 입는 몸(s01~s10)에서 두 팔(어깨 옆~손끝)만 찾는다.
- 긴소매 드레스를 입으면 앱이 이 가리개로 몸의 팔을 지우고(소매 옆으로 살이 보이지 않게), 손만 소매 끝으로 옮겨 그린다.
- 찾는 법: 줄마다 몸을 가로로 훑어, 몸통과 떨어진 바깥 덩어리 = 팔. 겨드랑이 위(몸통과 붙은 곳)는 겨드랑이 x 바깥쪽을 팔로 본다.
- fit.json 'ws01' 등 = [가리개 x, y, 폭, 높이, 왼 손목 x, y, 오른 손목 x, y] (1000×1300 틀). 손목 = 팔 아래쪽에서 가장 가는 곳.
- rs01….webp = 팔 안쪽 채움(팔 가리개와 같은 자리·크기). 돌린 팔 아래에 같이 돌려 그린다.
- fit.json 'js01' 등 = [왼 어깨 축 x, y, 왼팔 기울기(도), 오른 어깨 축 x, y, 오른팔 기울기]. 짧은 소매 드레스는 팔을 이 축으로 돌려 소매 방향에 맞춘다.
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
    arm = np.zeros_like(A); wr = []; jt = []; tops = []; fill = np.zeros((1300, 1000, 4), float)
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
        tops.append(top)
        for r, (a, b) in rows.items(): arm[r, a:b + 1] |= A[r, a:b + 1]
        # 겨드랑이 위: 겨드랑이 안쪽 끝에서 위로 곧게, 그 바깥은 팔
        ax = rows[top][1] + 2 if side < 0 else rows[top][0] - 2
        for r in range(sh + 25, top):
            if side < 0: arm[r, :ax] |= A[r, :ax]
            else: arm[r, ax:] |= A[r, ax:]
        # 팔 안쪽 채움(rs01…): 겨드랑이 위는 몸통과 붙어 있어 곧게 잘린다. 팔을 돌리면 그 잘린 선이 보이므로,
        # 겨드랑이 아래 팔 안쪽 선을 위로 이어 그 사이를 팔 살색(같은 줄의 팔 안쪽 색)으로 채운 조각을 만든다
        rr = [r for r in range(top + 4, min(top + 46, bot))]
        ka, kb = np.polyfit(rr, [rows[r][1] if side < 0 else rows[r][0] for r in rr], 1)
        for r in range(sh + 25, top + 8):
            edge = ax if r < top else (rows[r][1] if side < 0 else rows[r][0])
            tx = int(round(float(np.clip(ka * r + kb, edge - 34, edge + 34))))
            col = None
            for d in range(5, 40):  # 팔 안쪽에서 바깥으로 가며 흰 속옷이 아닌 살색을 찾는다
                c = im[r, edge + d * side]
                if c[3] > 200 and not (c[:3].min() > 140 and int(c[:3].max()) - int(c[:3].min()) < 40): col = c[:3]; break
            if col is None: continue
            a0, a1 = (edge - 4, tx) if side < 0 else (tx, edge + 4)
            if a1 > a0: fill[r, a0:a1 + 1, :3] = col; fill[r, a0:a1 + 1, 3] = 1
        # 손목: 손끝에서 위로 68~98 사이에서 가장 가는 줄
        cand = [r for r in rows if bot - 98 < r < bot - 68]
        wy = min(cand, key=lambda r: rows[r][1] - rows[r][0]); wr += [float(round((rows[wy][0] + rows[wy][1]) / 2, 1)), int(wy)]
        # 어깨 축: 겨드랑이 줄의 팔 가운데 x, 어깨 조금 아래 y. 팔 기울기 = 축에서 손목까지가 곧은 아래에서 바깥으로 벌어진 각도
        px, py = (rows[top][0] + rows[top][1]) / 2, sh + 32
        jt += [float(round(px, 1)), int(py), float(round(np.degrees(np.arctan2((px - wr[-2]) * -side, wr[-1] - py)), 2))]
    # 팔과 떨어진 부스러기(엉덩이 옆 조각 등)는 뺀다: 왼쪽·오른쪽에서 가장 큰 덩어리와 그 곁(엄지)만 남긴다
    lab, _ = ndimage.label(ndimage.binary_dilation(arm, iterations=4)); keep = np.zeros_like(arm)
    for half in (slice(0, 500), slice(500, 1000)):
        ids = np.bincount(lab[:, half][arm[:, half]]); ids[0] = 0
        keep[:, half] = arm[:, half] & (lab[:, half] == ids.argmax())
    arm = keep
    ys, xs = np.nonzero(arm); x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    M = np.clip(ndimage.gaussian_filter(ndimage.binary_dilation(arm, iterations=2).astype(float), 0.8) * 1.3, 0, 1)  # 가장자리 살이 남지 않게 조금 넉넉히
    # 겨드랑이 곁의 흰 속옷 자국(잿빛 흰색)은 팔 조각에서 빼고 몸통 가리개에 넣는다: 팔을 돌려도 흰 조각이 따라 나오지 않게
    rgb = im[..., :3].astype(int); white = (rgb.min(2) > 140) & (rgb.max(2) - rgb.min(2) < 40) & (im[..., 3] > 20)
    near = ndimage.binary_dilation(arm, iterations=40); near[:sh + 40] = False; near[max(tops) + 130:] = False
    soft = lambda q: np.clip(ndimage.gaussian_filter(ndimage.binary_dilation(q, iterations=3).astype(float), 0.8) * 1.3, 0, 1)
    M = M * (1 - soft(white & near))
    pk = 'p' + n[1:]; px0, py0, pw, ph = fit[pk][:4]; patch = np.zeros_like(arm)  # 몸통 쪽: 살색 덮개가 덮는 곳은 그대로 둔다 (덮개도 같은 가리개로 지우므로)
    patch[py0:py0 + ph, px0:px0 + pw] = np.asarray(Image.open(f'public/salon/{pk}.webp').convert('RGBA').resize((pw, ph)))[..., 3] > 200
    patch = ndimage.binary_fill_holes(ndimage.binary_closing(patch, iterations=8))
    fr = soft(white & near & ~ndimage.binary_erosion(patch, iterations=4))
    o = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); o[..., 3] = (M[y0:y1, x0:x1] * 255).astype(np.uint8)  # 검은 그림: 몸 가리개(밝기)에 얹으면 그 자리가 지워진다
    Image.fromarray(o).save(f'public/salon/w{n}.webp', 'WEBP', lossless=True)
    fa = ndimage.gaussian_filter(fill[..., 3], 1.2); fc = np.stack([ndimage.gaussian_filter(fill[..., c] * fill[..., 3], (4, 1.2)) for c in range(3)], -1) / np.maximum(ndimage.gaussian_filter(fill[..., 3], (4, 1.2)), 1e-3)[..., None]
    o = np.dstack([fc, fa * 255]).clip(0, 255).astype(np.uint8)[y0:y1, x0:x1]
    Image.fromarray(o).save(f'public/salon/r{n}.webp', 'WEBP', quality=82, alpha_quality=90)
    # 몸통 가리개(vs01…): 팔을 돌려 그릴 때 몸통에서 지울 곳 = 겨드랑이부터 아래의 팔과 흰 속옷 자국. 어깨는 몸통에 남겨서 돌린 팔과 사이에 틈이 안 생긴다
    ramp = np.zeros((1300, 1000))
    for half, t in ((slice(0, 500), tops[0]), (slice(500, 1000), tops[1])): ramp[:, half] = np.clip((np.arange(1300) - (t - 26)) / 20, 0, 1)[:, None]
    V = np.clip(M * ramp + fr, 0, 1)
    o = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); o[..., 3] = (V[y0:y1, x0:x1] * 255).astype(np.uint8)
    Image.fromarray(o).save(f'public/salon/v{n}.webp', 'WEBP', lossless=True)
    fit['w' + n] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)] + wr
    fit['j' + n] = jt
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
