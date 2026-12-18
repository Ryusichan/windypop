# 드레스 살롱 그림판을 한 장씩 잘라 깨끗하게 만든다: python tools/salon-cut.py <원본 폴더> <담을 폴더>
# 원본은 투명 배경 위에 여러 그림이 놓인 큰 PNG 이다. 투명한 곳에 숨은 색을 지우고, 조금 덜 불투명한 것을 채운다.
import sys, glob, os, json
import numpy as np
from PIL import Image
from scipy import ndimage

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
info = {}
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    name = os.path.splitext(os.path.basename(f))[0]
    im = np.array(Image.open(f).convert('RGBA')).astype(np.float32)
    a = im[..., 3]
    # 그림 안쪽은 250 언저리라 255 로 올리고, 20 아래의 옅은 안개는 지운다
    a = np.clip((a - 20) * 255 / (245 - 20), 0, 255)
    im[..., 3] = a
    im[a == 0, :3] = 0
    # 이름에 개수가 들어 있다 (01-04 → 4명). 없으면 드레스 6, 머리 5
    r = name.rsplit('_', 1)[-1].split('-')
    want = int(r[1]) - int(r[0]) + 1 if len(r) == 2 and all(x.isdigit() for x in r) else 6 if name.startswith('dress') else 5
    # 귀걸이·신발은 두 짝이 한 벌이라 넉넉히 붙여 센다
    solid = ndimage.binary_dilation(a > 60, iterations=24 if name.startswith(('earrings', 'shoes')) else 6)
    lab, n = ndimage.label(solid)
    boxes = [sl for i, sl in enumerate(ndimage.find_objects(lab)) if (lab[sl] == i + 1).sum() >= 8000]
    if len(boxes) < want:
        # 손끝이나 치맛자락이 닿아 붙었다. 붙은 덩어리를 그림 하나 폭에 맞춰 세로로 가른다: 불투명한 양이 가장 적은 곳
        unit = min(s[1].stop - s[1].start for s in boxes) if len(boxes) > 1 else (boxes[0][1].stop - boxes[0][1].start) / want
        if name.startswith('dress'): unit = im.shape[1] / 3.2
        fixed = []
        for sl in boxes:
            w = sl[1].stop - sl[1].start
            k = max(1, round(w / unit))
            if k == 1: fixed.append(sl); continue
            col = (a[sl] > 60).sum(0).astype(float)
            cuts, step = [], w / k
            for j in range(1, k):
                lo, hi = int(step * j - step * 0.3), int(step * j + step * 0.3)
                cuts.append(lo + int(np.argmin(col[lo:hi])))
            edges = [0] + cuts + [w]
            for e0, e1 in zip(edges, edges[1:]):
                x0 = sl[1].start + e0; x1 = sl[1].start + e1
                sub = a[sl[0], x0:x1] > 60
                ys, xs = np.nonzero(sub)
                n += 1
                box = (slice(sl[0].start + ys.min(), sl[0].start + ys.max() + 1), slice(x0 + xs.min(), x0 + xs.max() + 1))
                lab[sl[0], x0:x1][ndimage.binary_dilation(sub, iterations=2)] = n
                fixed.append(box)
        boxes = fixed
    if name.startswith(('earrings', 'shoes', 'crowns', 'necklaces')):
        # 2줄 5칸으로 놓인 판: 조각을 줄로 나누고, 줄 안에서 가로 틈이 가장 큰 네 곳으로 다섯 묶음을 만든다
        lab, n = ndimage.label(ndimage.binary_dilation(a > 60, iterations=4))
        objs = [(i + 1, sl) for i, sl in enumerate(ndimage.find_objects(lab)) if (lab[sl] == i + 1).sum() >= 600]
        cy = lambda o: (o[1][0].start + o[1][0].stop) / 2
        cxf = lambda o: (o[1][1].start + o[1][1].stop) / 2
        mid = (min(map(cy, objs)) + max(map(cy, objs))) / 2
        boxes, groups = [], []
        for row in ([o for o in objs if cy(o) < mid], [o for o in objs if cy(o) >= mid]):
            row.sort(key=cxf)
            gaps = sorted(range(1, len(row)), key=lambda i: cxf(row[i]) - cxf(row[i - 1]))[-4:]
            cut = [0] + sorted(gaps) + [len(row)]
            for g0, g1 in zip(cut, cut[1:]):
                grp = row[g0:g1]
                y0 = min(o[1][0].start for o in grp); y1 = max(o[1][0].stop for o in grp)
                x0 = min(o[1][1].start for o in grp); x1 = max(o[1][1].stop for o in grp)
                n += 1
                for o in grp: lab[lab == o[0]] = n
                boxes.append((slice(y0, y1), slice(x0, x1)))
    print(name, 'want', want, end=' ')
    # 위 줄부터, 왼쪽부터
    h = im.shape[0]
    boxes.sort(key=lambda s: (round((s[0].start + s[0].stop) / 2 / (h / 2.2)), s[1].start))
    for k, sl in enumerate(boxes):
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        piece = im[y0:y1, x0:x1].copy()
        ids, cnt = np.unique(lab[y0:y1, x0:x1][lab[y0:y1, x0:x1] > 0], return_counts=True)
        mask = lab[y0:y1, x0:x1] == ids[np.argmax(cnt)]
        piece[~ndimage.binary_dilation(mask, iterations=2), 3] = 0
        Image.fromarray(piece.astype(np.uint8)).save(os.path.join(out, f'{name}_{k + 1}.png'))
        info[f'{name}_{k + 1}'] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
    print(name, len(boxes))
json.dump(info, open(os.path.join(out, 'cut.json'), 'w'), indent=1)
