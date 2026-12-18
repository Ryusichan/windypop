# 잘린 조각을 한 틀(1000×1300)에 맞춰 놓는다: python tools/salon-fit.py <조각 폴더> <담을 폴더> [미리보기 폴더]
# 순서: python tools/salon-cut.py assets-src/salon <조각>; python tools/salon-cut.py assets-src/salon-acc <조각>; python tools/salon-fit.py <조각> public/salon
# 그 뒤 public/salon/fit.json 을 src/salon/fit.json 으로 옮긴다
# 몸: 머리 꼭대기 150, 발끝 1250, 가운데 500.
# 드레스: 허리(윗부분에서 가장 좁은 곳)를 몸의 허리에 맞춘다. 머리: 얼굴 구멍을 얼굴에 맞춘다.
# 자동으로 안 맞는 것은 FIX 에 손으로 고친 값(크기 배율, x, y 이동)을 적는다.
import sys, glob, os, json
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
prev = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(out, exist_ok=True)
TOP, FOOT, CX = 150, 1250, 500
FIX = json.load(open(os.path.join(os.path.dirname(__file__), 'salon-fix.json'), encoding='utf8')) if os.path.exists(os.path.join(os.path.dirname(__file__), 'salon-fix.json')) else {}

def alpha(f): return np.array(Image.open(f).convert('RGBA'))[..., 3] > 100

def run(row, x):
    """row 에서 x 를 품은 불투명한 구간 [a, b)"""
    if not row[x]:
        return None
    a = x
    while a > 0 and row[a - 1]: a -= 1
    b = x
    while b < len(row) and row[b]: b += 1
    return a, b

def body(f):
    m = alpha(f); h, w = m.shape
    ys = np.nonzero(m.any(1))[0]; top, foot = ys[0], ys[-1]
    H = foot - top
    head = m[top:top + int(H * 0.16)]
    widths = head.sum(1); hy = int(np.argmax(widths)); xs = np.nonzero(head[hy])[0]
    cx = (xs[0] + xs[-1]) / 2
    # 허리: 가운데 몸통 구간이 가장 좁은 곳 (키의 30~45%)
    best = None
    for y in range(top + int(H * 0.30), top + int(H * 0.45)):
        r = run(m[y], int(cx))
        if r and (best is None or r[1] - r[0] < best[1]): best = (y, r[1] - r[0])
    # 어깨: 키의 18~24% 에서 가장 넓은 몸통+팔
    sh = max(range(top + int(H * 0.17), top + int(H * 0.23)), key=lambda y: m[y].sum())
    # 발: 발끝에서 조금 위 줄의 두 덩어리 가운데
    fr = m[foot - int(H * 0.02)]; fx = np.nonzero(fr)[0]; left = fx[fx < cx]; right = fx[fx >= cx]
    feet = [float(left.mean()), float(right.mean())] if len(left) and len(right) else [cx - 40, cx + 40]
    return dict(feetL=feet[0], feetR=feet[1], earL=float(xs[0]), earR=float(xs[-1]),
                top=int(top), foot=int(foot), cx=float(cx), headW=int(xs[-1] - xs[0]), headY=int(top + hy), waistY=int(best[0]), waistW=int(best[1]), shY=int(sh), shW=int(m[sh].sum()))

def dress(f):
    m = alpha(f); h, w = m.shape
    ys = np.nonzero(m.any(1))[0]; top = ys[0]; H = ys[-1] - top
    # 허리: 윗부분(14~45%)에서 줄 전체 폭이 가장 좁은 곳. 단추 사이 틈에 속지 않게 줄 전체를 센다
    rng = range(top + int(H * 0.14), top + int(H * 0.45))
    wy = min(rng, key=lambda y: m[y].sum())
    xs = np.nonzero(m[wy])[0]
    return dict(top=int(top), waistY=int(wy), waistW=int(m[wy].sum()), cx=float((xs[0] + xs[-1]) / 2))

def hair(f):
    m = alpha(f); h, w = m.shape
    ys = np.nonzero(m.any(1))[0]; top = ys[0]
    xs = np.nonzero(m.any(0))[0]; cx = (xs[0] + xs[-1]) / 2
    # 얼굴 구멍: 가운데 줄을 따라 내려가며 처음 비는 곳이 이마선. 그 아래로 구멍 폭이 가장 넓은 곳
    col = m[:, int(cx)]
    y = top
    while y < h and not col[y]: y += 1   # 가르마 꼭대기까지
    while y < h and col[y]: y += 1       # 머리카락을 지나 이마로
    brow = y
    best = (brow, 0)
    for yy in range(brow, min(h, brow + int(h * 0.5))):
        if col[yy]: break
        row = m[yy]; a = int(cx); b = int(cx)
        while a > 0 and not row[a]: a -= 1
        while b < w - 1 and not row[b]: b += 1
        if row[a] and row[b] and b - a > best[1]: best = (yy, b - a)
    return dict(top=int(top), brow=int(brow), holeY=int(best[0]), holeW=int(best[1]), cx=float(cx))

items = {}
bodies = sorted(glob.glob(os.path.join(src, '*character*.png')))
B = {os.path.basename(f)[:-4]: body(f) for f in bodies}
# 모든 몸을 틀에 맞춘 뒤의 평균 자리 (드레스와 머리는 이 평균에 맞춘다)
norm = []
for k, b in B.items():
    s = (FOOT - TOP) / (b['foot'] - b['top'])
    items[k] = dict(kind='body', s=s, x=CX - b['cx'] * s, y=TOP - b['top'] * s)
    n = {q: (b[q] - b['top']) * s + TOP if q.endswith('Y') else b[q] * s for q in ('headW', 'headY', 'waistY', 'waistW', 'shY', 'shW')}
    for q in ('feetL', 'feetR', 'earL', 'earR'): n[q] = CX + (b[q] - b['cx']) * s
    norm.append(n)
avg = {q: float(np.mean([n[q] for n in norm])) for q in norm[0]}
print('평균 몸', {k: round(v) for k, v in avg.items()})
for f in sorted(glob.glob(os.path.join(src, 'dress*.png'))):
    k = os.path.basename(f)[:-4]; d = dress(f)
    s = avg['waistW'] * 1.18 / d['waistW']
    # 어깨에서 허리까지보다 길어지지 않게 (무도회 드레스는 허리가 아주 가늘게 그려져 있다)
    s = min(s, (avg['waistY'] - avg['shY']) * 1.25 / max(d['waistY'] - d['top'], 1))
    items[k] = dict(kind='dress', s=s, x=CX - d['cx'] * s, y=avg['waistY'] - d['waistY'] * s)
# 머리: 크기·높이·좌우를 바꿔 가며, 정수리(이마선 위)와 관자놀이는 덮고 얼굴(눈썹 아래)은 가리지 않는 가장 작은 자리를 찾는다.
# 머리 그림마다 얼굴 구멍의 모양과 크기가 제각각이라 한 줄 자로는 맞지 않는다
Q = 2
ref = [k for k in B if k.startswith('strapless')][1]
rb = items[ref]; rim = Image.open(os.path.join(src, ref + '.png')).convert('RGBA')
rw, rh = int(rim.width * rb['s'] / Q), int(rim.height * rb['s'] / Q)
RA = np.array(rim.resize((rw, rh))).astype(int)
body = np.zeros((1300 // Q, 1000 // Q), bool); lumf = np.full(body.shape, 255.0)
bx, by = int(rb['x'] / Q), int(rb['y'] / Q)
body[by:by + rh, bx:bx + rw] = RA[..., 3] > 100
lumf[by:by + rh, bx:bx + rw] = np.where(RA[..., 3] > 100, (RA[..., 0] * 3 + RA[..., 1] * 6 + RA[..., 2]) / 10, 255)
btop = np.nonzero(body.any(1))[0][0]
eye = next(yy for yy in range(btop + 20, btop + 120) if ((lumf[yy] < 90) & body[yy]).sum() > 8)
widths = body.sum(1); neck = min(range(btop + 60, btop + 110), key=lambda yy: widths[yy]); chin = neck - 5
cols = np.nonzero(body[eye - 20])[0]; hcx = (cols[0] + cols[-1]) / 2; sw = cols[-1] - cols[0]
hair_line = int(btop + (eye - btop) * 0.42)
skull = body.copy(); skull[hair_line:] = False
side = body.copy(); side[eye - 4:] = False; side[:, int(hcx - sw * 0.36):int(hcx + sw * 0.36)] = False
skull |= side
face = np.zeros_like(body); face[eye - 4:chin] = True; face[:, :int(hcx - sw * 0.40)] = False; face[:, int(hcx + sw * 0.40):] = False; face &= body
for f in sorted(glob.glob(os.path.join(src, 'hair*.png'))):
    k = os.path.basename(f)[:-4]; raw = Image.open(f).convert('RGBA'); ra = np.array(raw)[..., 3]
    best = None
    for hs in np.arange(0.40, 1.20, 0.015):
        hw, hh = int(raw.width * hs / Q), int(raw.height * hs / Q)
        m = np.array(Image.fromarray(ra).resize((hw, hh))) > 100
        for dy in range(-10, 60, 2):
            for dx in range(-30, 31, 3):
                X = int(hcx - hw / 2 + dx); Y = int(btop - dy)
                c = np.zeros_like(body)
                y0, x0 = max(Y, 0), max(X, 0); y1, x1 = min(Y + hh, c.shape[0]), min(X + hw, c.shape[1])
                c[y0:y1, x0:x1] = m[y0 - Y:y1 - Y, x0 - X:x1 - X]
                sc = c[skull].mean(); fc = c[face].mean()
                cost = fc * 4 + hs * 0.35 + abs(dx) * 0.004 if sc >= 0.97 else 10 + (0.97 - sc) * 10 + fc
                if best is None or cost < best[0]: best = (cost, hs, X * Q, Y * Q)
    items[k] = dict(kind='hair', s=best[1], x=best[2], y=best[3])
    print(k, '머리 크기 %.3f' % best[1])

# 그림판의 머리는 얼굴에 견주어 숱이 많아 보인다. 정수리와 눈 사이를 붙잡고 20% 줄인 뒤,
# 얼굴과 목 앞을 가리는 머리카락은 지워서 (아래 저장할 때) 머리가 얼굴 뒤로 넘어간 것처럼 보이게 한다
HK = 0.8
hax, hay = hcx * Q, (btop + eye) / 2 * Q
for k, it in items.items():
    if it['kind'] == 'hair':
        it['s'] *= HK; it['x'] = hax + (it['x'] - hax) * HK; it['y'] = hay + (it['y'] - hay) * HK
# 얼굴·목 가리개 (틀 좌표, 기준 몸으로 잰다)
RB = np.zeros((1300, 1000), bool)
rfull = np.array(rim.resize((round(rim.width * rb['s']), round(rim.height * rb['s'])))).astype(int)
fx0, fy0 = round(rb['x']), round(rb['y'])
RB[fy0:fy0 + rfull.shape[0], fx0:fx0 + rfull.shape[1]] = rfull[..., 3] > 100
fTop, fEye, fW = btop * Q, eye * Q, RB.sum(1)
fNeck = min(range(fTop + 120, fTop + 220), key=lambda yy: fW[yy]); fChin = fNeck - 10
fc = np.nonzero(RB[fEye - 40])[0]; fcx = (fc[0] + fc[-1]) / 2; fsw = fc[-1] - fc[0]
from scipy import ndimage
fm = np.zeros_like(RB); fm[int(fEye - (fEye - fTop) * 0.25):fChin] = True
fm[:, :int(fcx - fsw * 0.40)] = False; fm[:, int(fcx + fsw * 0.40):] = False
nk = np.zeros_like(RB); nk[fChin - 10:fNeck + 40] = True; nk[:, :int(fcx - fsw * 0.22)] = False; nk[:, int(fcx + fsw * 0.22):] = False
fm = ndimage.binary_erosion(fm & RB, iterations=4) | (nk & RB)
FACE_KEEP = 1 - np.clip(ndimage.gaussian_filter(fm.astype(float), 2.5) * 1.6, 0, 1)

# 드레스 아래 깔 덮개: 어깨끈 없는 몸의 흰 윗속옷 자리를 둘레 피부에서 이어 채운(복원) 조각.
# 드레스를 입었을 때만 몸 바로 위에 그린다. 가슴선 위로 비치는 흰 띠가 사라진다
made = {}
import cv2
from scipy import ndimage
for k in [q for q in B if q.startswith('strapless')]:
    im = np.array(Image.open(os.path.join(src, k + '.png')).convert('RGBA')).astype(int)
    a = im[..., 3] > 100; r, g, b = im[..., 0], im[..., 1], im[..., 2]
    hi = np.maximum(np.maximum(r, g), b); lo = np.minimum(np.minimum(r, g), b)
    white = a & (r > 195) & (g > 195) & (b > 195) & ((hi - lo) < 34)
    grey = a & (hi > 110) & ((hi - lo) < 40)  # 속옷 가장자리의 회색 그림자
    ys = np.nonzero(a.any(1))[0]; H = ys[-1] - ys[0]
    for m in (white, grey):
        m[:ys[0] + int(H * 0.17)] = False; m[ys[0] + int(H * 0.40):] = False
    lab, n = ndimage.label(white)
    big = lab == max(range(1, n + 1), key=lambda i: (lab == i).sum())
    gl, _ = ndimage.label(grey | big)
    mask = np.isin(gl, list(set(np.unique(gl[big])) - {0}))
    mask = ndimage.binary_dilation(ndimage.binary_closing(mask, iterations=3), iterations=4) & a
    # 빈 곳(팔과 몸 사이)은 가장 가까운 피부색으로 먼저 채워, 복원할 때 검은색이 끌려오지 않게 한다
    _, (iy, ix) = ndimage.distance_transform_edt(~(a & ~mask), return_indices=True)
    bgr = np.ascontiguousarray(im[iy, ix][..., 2::-1].astype(np.uint8))
    fill = cv2.inpaint(bgr, mask.astype(np.uint8) * 255, 12, cv2.INPAINT_TELEA)
    pat = np.zeros_like(im); pat[..., :3] = fill[..., ::-1]
    soft = ndimage.gaussian_filter(mask.astype(float), 1.2)
    pat[..., 3] = (np.clip(soft * 1.4, 0, 1) * 255 * a).astype(int)
    pk = 'patch_' + k
    made[pk] = Image.fromarray(pat.astype(np.uint8))
    items[pk] = dict(items[k], kind='patch')

def pair(f):
    """두 짝: 가로로 가장 큰 빈 틈에서 나눈 왼쪽, 오른쪽 상자"""
    m = alpha(f); h, w = m.shape; col = m.any(0); xs = np.nonzero(col)[0]
    best, x = (0, w // 2), xs[0]
    while x < xs[-1]:
        if not col[x]:
            e = x
            while e < w and not col[e]: e += 1
            if e - x > best[0]: best = (e - x, (x + e) // 2)
            x = e
        else: x += 1
    cut = best[1]
    out = []
    for a0, a1 in ((0, cut), (cut, w)):
        sub = m[:, a0:a1]; ys = np.nonzero(sub.any(1))[0]; xx = np.nonzero(sub.any(0))[0]
        out.append((a0 + xx[0], ys[0], a0 + xx[-1] + 1, ys[-1] + 1))
    return out
def bbox(f):
    m = alpha(f); ys = np.nonzero(m.any(1))[0]; xs = np.nonzero(m.any(0))[0]
    return xs[0], ys[0], xs[-1] + 1, ys[-1] + 1
crops = {}
for f in sorted(glob.glob(os.path.join(src, 'crowns*.png'))):
    k = os.path.basename(f)[:-4]; x0, y0, x1, y1 = bbox(f); s = avg['headW'] * 0.80 / (x1 - x0)
    # 아랫단이 머리 꼭대기보다 머리 폭의 0.10 아래에. 놀이에서는 쓴 머리의 왕관 자리(fit 다섯째 값)만큼 옮긴다
    items[k] = dict(kind='crown', s=s, x=CX - (x0 + x1) / 2 * s, y=TOP + avg['headW'] * 0.10 - y1 * s)
for f in sorted(glob.glob(os.path.join(src, 'necklaces*.png'))):
    k = os.path.basename(f)[:-4]; x0, y0, x1, y1 = bbox(f); s = avg['shW'] * 0.50 / (x1 - x0)
    # 사슬 위쪽 끝이 목 아래(어깨 줄보다 조금 위)에
    items[k] = dict(kind='neck', s=s, x=CX - (x0 + x1) / 2 * s, y=avg['shY'] - avg['headW'] * 0.22 - y0 * s)
for f in sorted(glob.glob(os.path.join(src, 'earrings*.png'))):
    k = os.path.basename(f)[:-4]; L, R = pair(f)
    s = avg['headW'] * 0.17 / max(L[3] - L[1], R[3] - R[1]) * 1.0
    for side, (x0, y0, x1, y1), ex in (('L', L, avg['earL'] + avg['headW'] * 0.03), ('R', R, avg['earR'] - avg['headW'] * 0.03)):
        crops[k + side] = (k, x0, y0, x1, y1)
        items[k + side] = dict(kind='ear', s=s, x=ex - (x1 - x0) / 2 * s, y=avg['headY'] + avg['headW'] * 0.10)
for f in sorted(glob.glob(os.path.join(src, 'shoes*.png'))):
    k = os.path.basename(f)[:-4]; L, R = pair(f)
    s = avg['headW'] * 0.40 / max(L[2] - L[0], R[2] - R[0])
    for side, (x0, y0, x1, y1), fx in (('L', L, avg['feetL']), ('R', R, avg['feetR'])):
        crops[k + side] = (k, x0, y0, x1, y1)
        items[k + side] = dict(kind='shoe', s=s, x=fx - (x1 - x0) / 2 * s, y=FOOT + 12 - (y1 - y0) * s)
for k, v in FIX.items():
    if k in items:
        it = items[k]; m = v.get('m', 1)
        # 드레스는 허리, 머리는 얼굴 가운데를 붙잡고 키운다
        ay = avg['waistY'] if it['kind'] == 'dress' else avg['headY']
        it['x'] = CX + (it['x'] - CX) * m + v.get('dx', 0); it['y'] = ay + (it['y'] - ay) * m + v.get('dy', 0); it['s'] *= m

import re
def short(k):
    """긴 이름 → 짧은 이름. 판 안의 순서로 번호를 매긴다 (dress_02_party_dresses_3 → d09)"""
    if k.startswith('patch_'): return 'p' + short(k[6:])[1:]
    side = k[-1] if k[-1] in 'LR' and re.search(r'_\d+[LR]$', k) else ''
    base = k[:-1] if side else k
    m = re.match(r'(\w+?)_(\d+)-(\d+)_(\d+)$', base)
    if m:
        kind, a0, _, n = m.groups(); num = int(a0) + int(n) - 1
        pre = {'character_bases': 't', 'strapless_character': 's', 'crowns': 'c', 'necklaces': 'n', 'earrings': 'e', 'shoes': 'f'}[kind]
        return f'{pre}{num:02d}{side}'
    m = re.match(r'(dress|hair)_(\d+)_\w+?_(\d+)$', base)
    kind, t, n = m.groups()
    return f"{kind[0]}{(int(t) - 1) * (6 if kind == 'dress' else 5) + int(n):02d}"
# 틀 크기로 줄여 webp 로 저장
res = {}
for k, it in items.items():
    if k in made:
        im = made[k]
    elif k in crops:
        base, x0, y0, x1, y1 = crops[k]; im = Image.open(os.path.join(src, base + '.png')).convert('RGBA').crop((x0, y0, x1, y1))
    else:
        im = Image.open(os.path.join(src, k + '.png')).convert('RGBA')
    w, h = round(im.width * it['s']), round(im.height * it['s'])
    im = im.resize((w, h), Image.LANCZOS)
    if it['kind'] == 'hair':
        X, Y = round(it['x']), round(it['y']); ha = np.array(im)
        kp = np.ones((h, w)); y0, x0 = max(Y, 0), max(X, 0); y1, x1 = min(Y + h, 1300), min(X + w, 1000)
        kp[y0 - Y:y1 - Y, x0 - X:x1 - X] = FACE_KEEP[y0:y1, x0:x1]
        ha[..., 3] = (ha[..., 3] * kp).astype(np.uint8); im = Image.fromarray(ha)
        # 왕관 자리: 머리 가운데 띠에서 머리카락이 시작하는 높이 (몸 꼭대기에서 얼마나 아래·위인지)
        c0, c1 = int(fcx - fsw * 0.2) - X, int(fcx + fsw * 0.2) - X
        rows = np.nonzero((ha[:, max(c0, 0):c1, 3] > 128).sum(1) > (c1 - c0) * 0.3)[0]
        it['seat'] = int(Y + rows[0] - TOP) + 24 if len(rows) else 0  # 24: 왕관 아랫단이 머리카락 속에 살짝 묻히게
    im.save(os.path.join(out, short(k) + '.webp'), 'WEBP', quality=82, method=4)
    res[short(k)] = [round(it['x']), round(it['y']), w, h] + ([it['seat']] if 'seat' in it else [])
res = dict(sorted(res.items()))
json.dump(res, open(os.path.join(out, 'fit.json'), 'w'), separators=(',', ':'))
print(len(res), '개')

if prev:
    os.makedirs(prev, exist_ok=True)
    def put(c, k):
        x, y, w, h = res[k][:4]; c.alpha_composite(Image.open(os.path.join(out, k + '.webp')).convert('RGBA'), (x, y))
    tiles = []
    for i in range(30):
        c = Image.new('RGBA', (1000, 1300), (255, 255, 255, 255))
        put(c, f's{i % 10 + 1:02d}'); put(c, f'p{i % 10 + 1:02d}')
        for side in 'LR': put(c, f'f{i % 20 + 1:02d}{side}')
        put(c, f'd{i + 1:02d}'); put(c, f'n{i % 20 + 1:02d}'); put(c, f'h{i % 20 + 1:02d}')
        for side in 'LR': put(c, f'e{i % 20 + 1:02d}{side}')
        if i % 2 == 0:
            k2 = f'c{i // 2 % 20 + 1:02d}'; x, y, w, h = res[k2][:4]
            c.alpha_composite(Image.open(os.path.join(out, k2 + '.webp')).convert('RGBA'), (x, y + res[f'h{i % 20 + 1:02d}'][4]))
        tiles.append(c.resize((250, 325)))
    S = Image.new('RGB', (250 * 10, 325 * 3), 'white')
    for i, t in enumerate(tiles): S.paste(t.convert('RGB'), (i % 10 * 250, i // 10 * 325))
    S.save(os.path.join(prev, 'fit_all.png'))
