"""얼굴 스티커 30개를 보호자가 준 세 장(5×2 칸)에서 잘라 낸다: python tools/salon-stickers.py assets-src/salon-face [미리보기.jpg]
칸마다 진한 부분(알파>200)을 조금 부풀려 덩어리를 찾고, 큰 덩어리만 남겨 둘레 부스러기·검은 테를 없앤다.
→ public/salon/a01.webp … a30.webp (긴 변 192), 그리고 미리보기 한 장."""
import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'salon')
n = 0
sheet = Image.new('RGBA', (192 * 10, 192 * 3), (255, 240, 246, 255))
for f in sorted(glob.glob(os.path.join(src, 'face_art_*.png'))):
    im = np.array(Image.open(f).convert('RGBA')).astype(np.float32)
    H, W = im.shape[:2]
    for r in range(2):
        for c in range(5):
            cell = im[r * H // 2:(r + 1) * H // 2, c * W // 5:(c + 1) * W // 5].copy()
            a = cell[..., 3]
            core = a > 200
            grown = nd.binary_dilation(core, iterations=10)
            lab, k = nd.label(grown)
            if k == 0: continue
            area = nd.sum(core, lab, range(1, k + 1))
            keep = np.isin(lab, [i + 1 for i, s in enumerate(area) if s > max(area) * 0.02 and s > 300])
            # 남긴 덩어리 안에서도 아주 옅은 부스러기는 지운다
            a2 = np.where(keep & (a > 60), a, 0)
            # 검은 테: 가장자리 반투명 픽셀이 어두우면 알파를 더 줄인다
            lum = cell[..., :3].mean(-1)
            a2 = np.where((a2 < 230) & (lum < 70), a2 * 0.3, a2)
            cell[..., 3] = a2
            ys, xs = np.nonzero(a2 > 20)
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            pic = Image.fromarray(cell[y0:y1, x0:x1].clip(0, 255).astype(np.uint8), 'RGBA')
            s = 192 / max(pic.size)
            pic = pic.resize((max(1, round(pic.width * s)), max(1, round(pic.height * s))), Image.LANCZOS)
            n += 1
            pic.save(os.path.join(out, f'a{n:02d}.webp'), quality=88, method=6)
            sheet.alpha_composite(pic, ((n - 1) % 10 * 192 + (192 - pic.width) // 2, (n - 1) // 10 * 192 + (192 - pic.height) // 2))
sheet.convert('RGB').save(sys.argv[2] if len(sys.argv) > 2 else 'stickers_preview.jpg', quality=85)
print(n, 'stickers')
