"""드레스 살롱 입술 가리개(lt01·ls01….webp)를 입술 윤곽에 딱 맞게 다시 만든다.
- 얼굴을 4배로 키워서, 아주 붉은 곳 = 확실한 입술, 입에서 먼 곳 = 확실한 피부로 두고 GrabCut 으로 윤곽을 따라 자른다.
- 위 선은 살짝만 부드럽게(큐피드 활), 아래 선은 매끈한 곡선으로 조금 안쪽으로. 가리개는 4배 해상도로 저장한다.
- fit.json 의 'l…' 칸 = 이 가리개를 놓는 자리 [x, y, 폭, 높이] (1000×1300 틀).
쓰는 법: python tools/salon-lips.py [미리보기.png]   (opencv-python, scipy 필요)"""
import json, sys, pickle
import numpy as np, cv2
from PIL import Image
from scipy import ndimage
R = ''
fit = json.load(open(R + 'src/salon/fit.json'))
S = 4
rows, res = [], {}
for n in [f'{p}{g:02d}' for p in 'ts' for g in range(1, 11)]:
    x, y, w, h = fit[n][:4]
    b = Image.new('RGBA', (1000, 1300)); b.paste(Image.open(f'{R}public/salon/{n}.webp').convert('RGBA'), (x, y))
    gx, gy, _ = fit['g' + n]; gx, gy = int(gx), int(gy)
    X0, Y0, X1, Y1 = gx - 42, gy + 30, gx + 42, gy + 90
    c = b.crop((X0, Y0, X1, Y1)).resize(((X1 - X0) * S, (Y1 - Y0) * S), Image.BICUBIC)
    a = np.asarray(c).astype(float); H, W = a.shape[:2]
    ck = np.asarray(b.crop((gx - 45, gy + 28, gx - 28, gy + 42))).astype(float)
    ref = (np.median(ck[..., 0]) + 1) / (np.median(ck[..., 1]) + 1)
    sc = ndimage.gaussian_filter((a[..., 0] + 1) / (a[..., 1] + 1) - ref, 1.2)
    win = np.zeros((H, W), bool); win[8 * S:52 * S, 6 * S:78 * S] = True
    skin = a[..., 3] >= 250
    sc[~skin | ~win] = -1
    top = np.percentile(sc[win & skin], 99.5)
    def big(m):
        lab, k = ndimage.label(m); sz = ndimage.sum(m, lab, range(1, k + 1)); return lab == (np.argmax(sz) + 1)
    core = big(sc > top * 0.45)
    loose = big(sc > top * 0.15) | core
    m = np.full((H, W), cv2.GC_BGD, np.uint8)
    m[ndimage.binary_dilation(loose, iterations=5 * S // 2)] = cv2.GC_PR_BGD
    m[loose] = cv2.GC_PR_FGD
    m[ndimage.binary_erosion(core, iterations=2)] = cv2.GC_FGD
    m[~skin] = cv2.GC_BGD
    img = np.ascontiguousarray(a[..., 2::-1].astype(np.uint8))  # BGR
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(img, m, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    lip = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
    lip = big(lip)
    lip = ndimage.binary_fill_holes(ndimage.binary_closing(ndimage.binary_opening(lip, iterations=2), iterations=3))
    # 윤곽 다듬기: 칸마다 위·아래 끝을 재서, 위 선은 살짝만 부드럽게(큐피드 활 살리기), 아래 선은 매끈한 곡선으로, 조금 안쪽으로
    cols = np.nonzero(lip.any(0))[0]; xl, xr = cols.min(), cols.max(); xs = np.arange(xl, xr + 1)
    tp = np.array([np.nonzero(lip[:, c])[0].min() if lip[:, c].any() else np.nan for c in xs], float)
    bt = np.array([np.nonzero(lip[:, c])[0].max() if lip[:, c].any() else np.nan for c in xs], float)
    ok = ~np.isnan(tp); tp = np.interp(xs, xs[ok], tp[ok]); bt = np.interp(xs, xs[ok], bt[ok])
    t = (xs - (xl + xr) / 2) / ((xr - xl) / 2)
    tps = ndimage.gaussian_filter1d(tp, 3, mode='nearest')
    wgt = 1 - 0.6 * np.abs(t) ** 4
    pb = np.polyfit(t, bt, 4, w=wgt); bts = np.minimum(np.polyval(pb, t), bt + 2) - 2
    bts = np.maximum(bts, tps + 1)
    yy = np.arange(H)[:, None]; L2 = np.zeros((H, W), bool)
    L2[:, xl:xr + 1] = (yy >= tps[None, :]) & (yy <= bts[None, :])
    lip = L2 & skin
    M = np.clip(ndimage.gaussian_filter(lip.astype(float), 1.5) * 1.12, 0, 1)
    res[n] = (M, (X0, Y0))
    v = a.copy(); v[..., :3] = v[..., :3] * (1 - M[..., None] * 0.55) + np.array([0, 200, 255]) * M[..., None] * 0.55
    rows.append(np.concatenate([a, np.full((H, 6, 4), 255), v], 1))
T = np.concatenate([np.concatenate(rows[i:i + 2], 1) for i in range(0, len(rows), 2)], 0)
prevp = next((a for a in sys.argv[1:] if a.endswith('.png')), None)
if prevp: Image.fromarray(T.astype(np.uint8)).convert('RGB').save(prevp)
for n, (M, (X0, Y0)) in res.items():
    ys, xs = np.nonzero(M > 0.01)
    y0, x0 = ys.min() // S * S, xs.min() // S * S
    y1, x1 = -(-(ys.max() + 1) // S) * S, -(-(xs.max() + 1) // S) * S
    o = np.full((y1 - y0, x1 - x0, 4), 255, np.uint8); o[..., 3] = (M[y0:y1, x0:x1] * 255).astype(np.uint8)
    Image.fromarray(o).save(f'public/salon/l{n}.webp', 'WEBP', lossless=True)
    fit['l' + n] = [int(X0 + x0 // S), int(Y0 + y0 // S), int((x1 - x0) // S), int((y1 - y0) // S)]
json.dump(dict(sorted(fit.items())), open('src/salon/fit.json', 'w'), separators=(',', ':'))
print('입술 가리개', len(res))
