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
for f in sorted(glob.glob(os.path.join(src, 'hair*.png'))):
    k = os.path.basename(f)[:-4]; d = hair(f)
    s = avg['headW'] * 0.98 / max(d['holeW'], 1)
    if not 0.4 < s < 2.5: print('얼굴 구멍을 못 찾음', k, d); s = None
    # 이마선이 머리 꼭대기에서 머리 폭의 0.33 아래에 오게
    items[k] = dict(kind='hair', s=s, x=d['cx'], y=d['brow'], d=d)
# 구멍을 못 찾은 머리는 다른 머리들의 크기 가운데값을 쓴다
ok = sorted(v['s'] for v in items.values() if v['kind'] == 'hair' and v['s'])
for k, v in items.items():
    if v['kind'] != 'hair': continue
    d = v.pop('d')
    if not v['s']:
        # 구멍을 못 찾았으면 크기는 가운데값, 자리는 꼭대기를 머리 꼭대기 조금 위에
        s = ok[len(ok) // 2]; v.update(s=s, x=CX - d['cx'] * s, y=TOP - avg['headW'] * 0.12 - d['top'] * s); continue
    s = v['s']
    # 이마선이 머리 꼭대기에서 머리 폭의 0.30 아래에 오게
    v.update(s=s, x=CX - d['cx'] * s, y=TOP + avg['headW'] * 0.30 - d['brow'] * s)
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
    k = os.path.basename(f)[:-4]; x0, y0, x1, y1 = bbox(f); s = avg['headW'] * 0.92 / (x1 - x0)
    # 아랫단이 머리 꼭대기보다 머리 폭의 0.10 아래에 (머리카락 위에 얹힌다)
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
    if k in crops:
        base, x0, y0, x1, y1 = crops[k]; im = Image.open(os.path.join(src, base + '.png')).convert('RGBA').crop((x0, y0, x1, y1))
    else:
        im = Image.open(os.path.join(src, k + '.png')).convert('RGBA')
    w, h = round(im.width * it['s']), round(im.height * it['s'])
    im = im.resize((w, h), Image.LANCZOS)
    im.save(os.path.join(out, short(k) + '.webp'), 'WEBP', quality=82, method=4)
    res[short(k)] = [round(it['x']), round(it['y']), w, h]
res = dict(sorted(res.items()))
json.dump(res, open(os.path.join(out, 'fit.json'), 'w'), separators=(',', ':'))
print(len(res), '개')

if prev:
    os.makedirs(prev, exist_ok=True)
    def put(c, k):
        x, y, w, h = res[k]; c.alpha_composite(Image.open(os.path.join(out, k + '.webp')).convert('RGBA'), (x, y))
    tiles = []
    for i in range(30):
        c = Image.new('RGBA', (1000, 1300), (255, 255, 255, 255))
        put(c, f's{i % 10 + 1:02d}')
        for side in 'LR': put(c, f'f{i % 20 + 1:02d}{side}')
        put(c, f'd{i + 1:02d}'); put(c, f'n{i % 20 + 1:02d}'); put(c, f'h{i % 20 + 1:02d}')
        for side in 'LR': put(c, f'e{i % 20 + 1:02d}{side}')
        if i % 2 == 0: put(c, f'c{i // 2 % 20 + 1:02d}')
        tiles.append(c.resize((250, 325)))
    S = Image.new('RGB', (250 * 10, 325 * 3), 'white')
    for i, t in enumerate(tiles): S.paste(t.convert('RGB'), (i % 10 * 250, i // 10 * 325))
    S.save(os.path.join(prev, 'fit_all.png'))
