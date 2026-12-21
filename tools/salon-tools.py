# 화장 도구 그림 오리기: python tools/salon-tools.py
# 원본(보호자가 준 그림판, 가로 5칸 × 세로 2칸)은 assets-src/salon-tools/tools_N.png.
# 쓰는 것만 골라 칸 안의 그림을 딱 맞게 오리고 160px 로 줄여 public/salon/mk_*.webp 로 담는다.
from PIL import Image
import os
SRC, OUT = 'assets-src/salon-tools/', 'public/salon/'
# 이름: (그림판, 가로 칸, 세로 칸)
PICK = {
    'mk_l': (1, 0, 0),  # 입술: 립스틱
    'mk_b': (5, 3, 0),  # 볼터치: 큰 붓
    'mk_y': (1, 2, 0),  # 눈 화장: 납작한 붓
    'mk_g': (4, 3, 0),  # 반짝이: 반짝이 통
    'mk_a': (4, 4, 0),  # 얼굴 스티커: 보석 상자
    'mk_x': (5, 2, 0),  # 지우개: 분홍 스펀지
}
for name, (n, cx, cy) in PICK.items():
    im = Image.open(f'{SRC}tools_{n}.png').convert('RGBA')
    w, h = im.width / 5, im.height / 2
    cell = im.crop((round(cx * w), round(cy * h), round((cx + 1) * w), round((cy + 1) * h)))
    # 옆 칸 그림의 끄트머리가 끼어 들어오면 빼고, 가장 넓은 덩어리만 남긴다
    a = cell.getchannel('A').point(lambda v: 255 if v > 12 else 0); cols = [a.crop((x, 0, x + 1, a.height)).getbbox() is not None for x in range(a.width)]
    runs, x0 = [], None
    for x, on in enumerate(cols + [False]):
        if on and x0 is None: x0 = x
        if not on and x0 is not None: runs.append((x0, x)); x0 = None
    x0, x1 = max(runs, key=lambda r: r[1] - r[0]); cell = cell.crop((x0, 0, x1, cell.height))
    cell = cell.crop(cell.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    cell.thumbnail((160, 160), Image.LANCZOS)
    cell.save(OUT + name + '.webp', quality=88, method=6)
    print(name, cell.size, os.path.getsize(OUT + name + '.webp'))
