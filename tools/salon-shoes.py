"""드레스 살롱 신발 구멍 가리개(uf01L·uf01R….webp): 신발 안쪽(발이 들어가는 곳)을 찾는다.
- 앱은 신발을 그린 뒤, 이 구멍 안에만 발(몸 그림)을 다시 얹어서 발이 신발 안에 들어간 것처럼 보이게 한다.
- 찾는 법: 신발 모양에서 테두리 두께만큼 안쪽, 위에서 END(신발마다 눈으로 보고 정한 아래 끝)까지. 색으로 찾는 것은 신발마다 들쭉날쭉해서 쓰지 않는다.
  끈이 있는 신발은 끈 위까지만. 가리개는 신발 그림과 같은 크기라 같은 자리에 놓는다.
쓰는 법: python tools/salon-shoes.py [미리보기.png]   (scipy 필요)"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

# 신발마다 구멍의 아래 끝 (신발 높이에 대한 비율, 가운데 기준). 끈이 있는 신발은 끈 위까지만
END = {1: .49, 2: .58, 3: .31, 4: .56, 5: .58, 6: .40, 7: .53, 8: .54, 9: .50, 10: .49,
       11: .30, 12: .56, 13: .33, 14: .50, 15: .50, 16: .52, 17: .34, 18: .50, 19: .50, 20: .56}
TOP = 0.075  # 다리가 신발 뒤축을 덮는 깊이 (신발 높이 비율)
tiles = []
for i in range(1, 21):
    for s in 'LR':
        n = f'f{i:02d}{s}'
        a = np.asarray(Image.open(f'public/salon/{n}.webp').convert('RGBA')).astype(np.uint8); H, W = a.shape[:2]
        S = a[..., 3] > 128
        inner = ndimage.binary_erosion(S, iterations=5)  # 신발 테두리 두께만큼 안쪽
        yy, xx = np.mgrid[0:H, 0:W]
        cols = np.nonzero(S.any(0))[0]; cx = (cols.min() + cols.max()) / 2; hw = (cols.max() - cols.min()) / 2
        yb = END[i] * H - 0.09 * H * ((xx - cx) / hw) ** 2  # 아래 끝은 가운데가 깊은 U 모양
        m = inner & (yy < yb)
        M = np.clip(ndimage.gaussian_filter(m.astype(float), 1.0) * 1.1, 0, 1) * np.clip((yb - yy) / (0.07 * H), 0, 1)  # 아래로 갈수록 스르르 (신발 속 그늘로)
        # 발목: 신발 뒤축 선(칸마다 신발의 위 끝)보다 TOP 만큼 아래까지는 다리가 신발 앞에 온다 → 다리가 뒤축 곡선을 따라 신발 속으로 들어간다
        ys = np.array([np.argmax(S[:, x]) if S[:, x].any() else -1 for x in range(W)], float)
        ok = ys >= 0; ys = ndimage.gaussian_filter1d(np.interp(np.arange(W), np.arange(W)[ok], ys[ok]), 1.2, mode='nearest')
        M = np.maximum(M, np.clip((ys[None, :] + TOP * H - yy) / 1.5 + 0.5, 0, 1))
        o = np.full((H, W, 4), 255, np.uint8); o[..., 3] = (M * 255).astype(np.uint8)
        Image.fromarray(o).save(f'public/salon/u{n}.webp', 'WEBP', lossless=True)
        v = a.astype(float); v[..., :3] = v[..., :3] * (1 - M[..., None] * 0.6) + np.array([0, 255, 255]) * M[..., None] * 0.6
        al = v[..., 3:4] / 255; tiles.append(Image.fromarray((v[..., :3] * al + 255 * (1 - al)).astype(np.uint8)).resize((120, int(120 * H / W))))
prevp = next((x for x in sys.argv[1:] if x.endswith('.png')), None)
if prevp:
    h = max(t.height for t in tiles); o = Image.new('RGB', (120 * 20, h * 2), 'white')
    for j, t in enumerate(tiles): o.paste(t, ((j % 20) * 120, (j // 20) * h))
    o.save(prevp)
print('신발 구멍 가리개', len(tiles))
