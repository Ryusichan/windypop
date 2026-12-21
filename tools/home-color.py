# 집에서만 쓰는 색칠 그림 만들기: python tools/home-color.py <그림 폴더> [<그림 폴더> ...]
# 받아 둔 색칠 도안을 색칠 공부 종이(1000×750, 흰 바탕에 또렷한 선)로 다듬어 public/home/color/ 에 넣는다.
# 이 폴더는 git 에 올리지 않는다 (.gitignore). 남의 캐릭터 그림이라 이 컴퓨터에서 만든 것으로 집에서만 쓴다.
# 하는 일: ① 귀퉁이의 색칠된 본보기 그림을 지운다 ② 선만 뽑아 흑백으로 만든다(흐린 회색 선도 진하게)
#          ③ 머리글·티끌처럼 그림과 동떨어진 작은 것을 뺀다, 끊긴 선을 잇는다(칸이 확실히 나뉘게) ④ 그림에 꽉 차게 자른다 ⑤ 선이 가늘면 굵힌다(물감 통이 새지 않게)
import sys, os, glob, json, hashlib
from PIL import Image, ImageChops, ImageFilter
import numpy as np
from scipy import ndimage
from skimage.morphology import skeletonize
from skimage.draw import line as draw_line
W, H, OUT, WORK = 1000, 750, 'public/home/color', 1800
GAP = 34   # 이만큼(1800 높이 기준 px)까지 끊긴 선은 잇는다
def close_gaps(ink):
    """끊긴 선 잇기: 선의 끝점에서 선이 가던 쪽으로 조금 더 나아가 다른 선을 만나면 그 사이를 긋는다. 이은 수를 함께 돌려준다"""
    sk = skeletonize(ink); nb = ndimage.convolve(sk.astype(np.uint8), np.ones((3, 3), np.uint8), mode='constant') - 1
    dt = ndimage.distance_transform_edt(ink); h, w = ink.shape; add = np.zeros_like(ink); n = 0
    for y, x in zip(*np.nonzero(sk & (nb == 1))):
        # 끝점에서 뼈대를 따라 10칸 뒤로 가서, 선이 가던 쪽을 안다
        py, px, seen = y, x, {(y, x)}
        for _ in range(10):
            nxt = [(py + dy, px + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and 0 <= py + dy < h and 0 <= px + dx < w and sk[py + dy, px + dx] and (py + dy, px + dx) not in seen]
            if not nxt: break
            py, px = nxt[0]; seen.add((py, px))
        d = np.array([y - py, x - px], float); L = np.hypot(*d)
        if L < 4: continue
        d /= L; half = dt[y, x]; best = None
        for ang in (0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6):
            c, s_ = np.cos(ang), np.sin(ang); v = (d[0] * c - d[1] * s_, d[0] * s_ + d[1] * c); out = False
            for t in range(1, GAP + int(half) + 2):
                qy, qx = int(round(y + v[0] * t)), int(round(x + v[1] * t))
                if not (0 <= qy < h and 0 <= qx < w): break
                if not ink[qy, qx]: out = True
                elif out:   # 흰 곳을 지나 다시 선을 만났다
                    if best is None or t < best[0]: best = (t, qy, qx)
                    break
        if best:
            rr, cc = draw_line(y, x, best[1], best[2]); add[rr, cc] = True; n += 1
    if n: ink = ink | ndimage.binary_dilation(add, iterations=max(2, int(np.median(dt[sk]))))
    return ink, n
def make(path):
    im = Image.open(path).convert('RGB')
    if im.width < 400: return None                       # 너무 작은 그림은 뺀다
    im = im.resize((round(im.width * WORK / im.height), WORK), Image.LANCZOS); w, h = im.size
    # ① 색이 있는 곳
    r, g, b = im.split()
    sat = ImageChops.difference(ImageChops.lighter(ImageChops.lighter(r, g), b), ImageChops.darker(ImageChops.darker(r, g), b))
    gray = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
    strong = np.asarray(sat) > 45; gray[ndimage.binary_dilation(strong, iterations=5)] = 255
    hue = np.asarray(im.convert('HSV'))[:, :, 0].astype(int) * 12 // 256
    lab, n = ndimage.label(ndimage.binary_dilation(np.asarray(sat) > 30, iterations=7))
    for sl in ndimage.find_objects(lab):
        y, x = sl; area = (y.stop - y.start) * (x.stop - x.start)
        # 본보기 그림은 여러 색이고 가장자리에 있다. 한 가지 색뿐인 큰 덩어리(눈동자)는 색만 지우고 둔다
        hs = np.bincount(hue[sl][strong[sl]], minlength=12); many = int((hs > max(1, hs.sum()) * 0.1).sum()); mid = (x.start + x.stop) / 2 / w
        if (many >= 3 or (many >= 2 and (mid < 0.3 or mid > 0.7))) and w * h * 0.006 < area < w * h * 0.2:
            gray[max(0, y.start - 26):y.stop + 26, max(0, x.start - 26):x.stop + 26] = 255
    # ② 선 뽑기: 가장 어두운 선의 밝기에 맞춰 기준을 잡는다 (흐린 회색 선도 잡힌다)
    dark = float(np.percentile(gray, 1.5)); ink = gray < min(225, max(150, (dark + 255 * 2) / 3))
    # ③ 동떨어진 작은 것 빼기: 가까운 것끼리 묶어, 가장 큰 묶음(그림)과 비교한다
    lab, n = ndimage.label(ndimage.binary_dilation(ink, iterations=16))
    if not n: return None
    size = ndimage.sum(ink, lab, range(1, n + 1)); top = int(np.argmax(size)); box = ndimage.find_objects(lab); my, mx = box[top]
    padx = (mx.stop - mx.start) * 0.15; keep = np.zeros(n + 1, bool)
    for i, sl in enumerate(box):
        y, x = sl; cy, cx = (y.start + y.stop) / 2, (x.start + x.stop) / 2
        inside = my.start <= cy <= my.stop + (my.stop - my.start) * 0.5 and mx.start - padx <= cx <= mx.stop + padx   # 그림 옆·아래(이름표)는 둔다. 위쪽 머리글은 뺀다
        keep[i + 1] = i == top or (inside and size[i] >= 60)
    ink &= keep[lab]
    ink, joined = close_gaps(ink)
    # ④ 자르기
    ys, xs = np.nonzero(ink)
    if not len(ys): return None
    ink = ink[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; k = min((W - 36) / ink.shape[1], (H - 24) / ink.shape[0])
    # ⑤ 선 굵기: 종이에 옮겼을 때 5.2px 보다 가늘면 굵힌다
    stroke = 4 * float(np.median(ndimage.distance_transform_edt(ink)[ink])); grow = int(np.ceil((5.2 / k - stroke) / 2))
    if grow > 0: ink = ndimage.binary_dilation(ink, iterations=min(grow, 7))
    pic = Image.fromarray(np.where(ink, 0, 255).astype(np.uint8)).resize((max(1, round(ink.shape[1] * k)), max(1, round(ink.shape[0] * k))), Image.LANCZOS)
    pic = pic.point(lambda v: 0 if v < 70 else 255 if v > 215 else int((v - 70) * 1.76))
    page = Image.new('L', (W, H), 255); page.paste(pic, ((W - pic.width) // 2, (H - pic.height) // 2))
    make.joined = joined
    return page
# 한 장에 여럿이 모여 있는 그림은 네 칸으로 잘라 하나씩 만든다 (파일 이름 앞부분)
SPLIT = ['3f22eb8dfbce']
# 눈으로 보고 뺀 것: 다른 묶음에 같은 캐릭터 그림이 이미 있다 (나눔핑·빛나핑·딩동핑·초롱핑·몰래핑·오로라핑·함께핑 …)
SKIP = ['64644f74', 'a397fcb1', 'c7c74143', 'images (1).jfif', 'images (2).png', 'shootingstar-catch-teenieping-coloring-pages-0.jpg', 'shootingstar-catch-teenieping-coloring-pages-15.jpg', 'e4980bf4', 'img (5)']
def parts(path):
    if not any(os.path.basename(path).startswith(s) for s in SPLIT): return [path]
    im = Image.open(path).convert('RGB'); w, h = im.size; out = []
    for i, (x, y) in enumerate([(0, 0), (1, 0), (0, 1), (1, 1)]):
        t = os.path.join(os.environ.get('TEMP', '.'), 'hc_%d.png' % i); c = im.crop((x * w // 2, y * h // 2, (x + 1) * w // 2, (y + 1) * h // 2)); c.resize((c.width * 2, c.height * 2), Image.LANCZOS).save(t); out.append(t)
    return out
def key(p): return list(p.resize((16, 16), Image.BILINEAR).point(lambda v: 1 if v < 235 else 0).tobytes())
os.makedirs(OUT, exist_ok=True)
for f in glob.glob(OUT + '/*.webp'): os.remove(f)
seen, names, same = [], [], set()
for d in sys.argv[1:]:
    for f in sorted(glob.glob(os.path.join(d, '*'))):
      if any(os.path.basename(f).startswith(s) for s in SKIP): print('뺌(겹침)', os.path.basename(f)); continue
      h = hashlib.md5(open(f, 'rb').read()).hexdigest()
      if h in same: print('뺌(같은 파일)', os.path.basename(f)); continue
      same.add(h)
      for f in parts(f):
        try: p = make(f)
        except Exception as e: print('못 읽음', f, e); continue
        if p is None: print('뺌(작음)', os.path.basename(f)); continue
        k = key(p)
        if any(sum(a != b for a, b in zip(k, o)) < 4 for o in seen): print('뺌(같은 그림)', os.path.basename(f)); continue
        seen.append(k); n = '%02d.webp' % (len(names) + 1); p.save(os.path.join(OUT, n), 'WEBP', quality=88, method=6); names.append(n); print(n, '이은 곳', make.joined)
json.dump(names, open(OUT + '/list.json', 'w'))
print(len(names), '장')
