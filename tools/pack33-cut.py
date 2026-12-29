# 보호자가 준 그림 묶음(v3.3 '출시준비 투명에셋', 2026-12-29)의 그림판을 잘라 서비스에 넣는다.
#   python -I tools/pack33-cut.py <묶음을 푼 폴더> [stage] [words] [scenes]     (SHEET=l8_words_b 처럼 낱말 판 하나만 고를 수 있다)
# 그림판은 칸 크기가 고르지 않다. 그래서 빈 줄(투명한 줄)을 찾아 줄을 나누고, 줄 안에서 빈 세로 틈으로 그림을 나눈다.
# 한 그림 안의 작은 틈(사람과 옆의 딸기 같은)은 넓은 틈부터 골라 그림 수만큼만 나누니 저절로 붙는다.
# 출처·라이선스는 docs/소스와라이선스.md 에 적어 두었다.
import sys, os
import numpy as np
from PIL import Image

SRC = sys.argv[1]
WHAT = set(sys.argv[2:]) or {'stage', 'words', 'scenes'}
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = lambda *p: os.path.join(HERE, *p)


def runs(on):
    """참인 곳이 이어진 구간들 [(처음, 끝)]"""
    r, s = [], None
    for i, v in enumerate(on):
        if v and s is None: s = i
        if not v and s is not None: r.append((s, i)); s = None
    if s is not None: r.append((s, len(on)))
    return r


def split(on, n):
    """구간을 n 개로: 넓은 틈 n-1 개만 남기고 나머지는 붙인다. 아주 작은 점(8px 아래)은 버린다"""
    r = [x for x in runs(on) if x[1] - x[0] >= 8]
    while len(r) > n:
        gaps = [r[i + 1][0] - r[i][1] for i in range(len(r) - 1)]
        i = gaps.index(min(gaps)); r[i:i + 2] = [(r[i][0], r[i + 1][1])]
    return r


def cells(im, cols):
    """그림판을 줄마다 cols[줄] 개로 자른다. 돌려주는 것: 줄 차례대로 잘린 그림들.
    수를 빼기(-3)로 적은 줄은 틈 넓이를 믿지 않고, 줄을 똑같이 나눈 칸 가운데 어느 칸에 드는지로 묶는다 (두 사람이 떨어져 선 그림이 이어진 줄)"""
    a = np.array(im.getchannel('A')) > 40
    got = []
    for (y0, y1), n in zip(split(a.any(axis=1), len(cols)), cols):
        if n < 0:
            n, w, by = -n, im.width, {}
            for x0, x1 in runs(a[y0:y1].any(axis=0)):
                if x1 - x0 < 8: continue
                c = min(n - 1, int((x0 + x1) / 2 * n / w)); by[c] = (min(by.get(c, (x0, x1))[0], x0), max(by.get(c, (x0, x1))[1], x1))
            parts = [by[c] for c in sorted(by)]
        else: parts = split(a[y0:y1].any(axis=0), n)
        for x0, x1 in parts:
            ys = np.where(a[y0:y1, x0:x1].any(axis=1))[0]
            got.append(im.crop((x0, y0 + ys[0], x1, y0 + ys[-1] + 1)))
    return got


def clean(im):
    """가장자리의 흐린 얼룩을 지운다 (아주 옅은 곳은 투명하게)"""
    a = np.array(im); al = a[..., 3].astype(np.float32)
    al = np.clip((al - 24) * 255 / (255 - 24), 0, 255); a[..., 3] = al.astype(np.uint8)
    return Image.fromarray(a)


def fit(im, w, h, pad=0.04, foot=False):
    """w×h 틀 안에 여백을 두고 넣는다. foot 이면 바닥에 붙인다"""
    box = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    k = min(w * (1 - pad * 2) / im.width, h * (1 - pad * 2) / im.height)
    s = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    box.alpha_composite(s, ((w - s.width) // 2, h - s.height - round(h * pad) if foot else (h - s.height) // 2))
    return box


def save(im, path, q=90):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=6)
    print(f'  {os.path.relpath(path, HERE)}  {im.width}x{im.height}  {os.path.getsize(path) // 1024}KB')


def sheet(name):
    return clean(Image.open(os.path.join(SRC, name)).convert('RGBA'))


if 'stage' in WHAT:
    print('무대 (src/salon/stage)')
    d = lambda n: out('src', 'salon', 'stage', n + '.webp')
    for n, im in zip(['wave', 'spin', 'jump', 'bow'], cells(sheet('01_stage/action_cards_2x2.png'), [2, 2])): save(fit(im, 256, 256), d('move-' + n))
    for n, im in zip(['vase-1', 'vase-2', 'vase-3', 'easel', 'frame'], cells(sheet('01_stage/stage_props_3x2.png'), [3, 2])):
        k = 420 / im.height; save(im.resize((round(im.width * k), 420), Image.LANCZOS), d(n))
    for n, im in zip(['curtain-l', 'curtain-r', 'valance'], cells(sheet('01_stage/curtains_3parts.png'), [3])):
        k = (1200 / im.width) if n == 'valance' else (700 / im.height); save(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS), d(n), 86)
    for n, im in zip(['clap-girl', 'clap-boy', 'icon-wand', 'icon-frame'], cells(sheet('01_stage/friends_and_icons_2x2.png'), [2, 2])):
        if n.startswith('icon'): save(fit(im, 200, 200), d(n))
        else: k = 440 / im.height; save(im.resize((round(im.width * k), 440), Image.LANCZOS), d(n))
    save(Image.open(os.path.join(SRC, '01_stage/theater-pink-bg.png')).convert('RGB'), d('theater-bg'), 82)

WORDS = {
    'l8_words_a': ([3, 3, 3], 'aunt uncle cousin song sing clap laugh like need'),
    'l8_words_b': ([3, -3, 3], 'help share wait sorry excuse_me you_re_welcome good_morning good_afternoon good_night'),
    'l9_words_a': ([3, 3, 1], 'find follow go come bring lost safe'),
    'l9_words_b': ([3, 3, 1], 'ready before after then read write tell'),
    'l10_words_a': ([4, 4, 3], 'market bakery farmer chef artist doctor firefighter driver picnic choose make'),
    'l10_words_b': ([4, 4, 3], 'give carry pack visit fast slow quiet loud gentle careful favorite'),
}
ONLY = os.environ.get('SHEET')
if 'words' in WHAT:
    print('영어 낱말 그림 (src/english/word)')
    for name, (cols, words) in WORDS.items():
        if ONLY and ONLY != name: continue
        got, words = cells(sheet(f'02_english/word_atlas/{name}.png'), cols), words.split()
        if len(got) != len(words): sys.exit(f'{name}: 그림 {len(got)}개, 낱말 {len(words)}개. 수가 다르다')
        for w, im in zip(words, got): save(fit(im, 320, 320, 0.03), out('src', 'english', 'word', w + '.webp'))

if 'scenes' in WHAT:
    print('영어 장면 (src/english/scene)')
    for k in ['l8-yard-bg', 'l8-room-bg', 'l9-yard-bg', 'l9-room-bg', 'l10-yard-bg', 'l10-room-bg']:
        save(Image.open(os.path.join(SRC, f'02_english/scene/{k}.png')).convert('RGB'), out('src', 'english', 'scene', k + '.webp'), 82)
    # 잔칫상: 2단계 탁자(520×296)와 같은 틀에, 상판이 같은 자리에 오게 위에 맞춰 넣는다 (다리가 조금 짧아 아래가 빈다)
    t = cells(sheet('02_english/scene/l8-table.png'), [1])[0]
    box = Image.new('RGBA', (1040, 592), (0, 0, 0, 0)); k = 1028 / t.width
    box.alpha_composite(t.resize((1028, round(t.height * k)), Image.LANCZOS), (6, 6)); save(box, out('src', 'english', 'scene', 'l8-table.webp'), 88)
