# 녹음이 없는 말 대신 틀 '비슷한 뜻의 있는 녹음'을 적는다: python tools/voice-alias.py <묶음 폴더의 mapping.json>
# 보호자가 준 대응표(2026-12-29 WINDYPOP_D_Voice_336_Existing_Mapping)로 public/voice/en/alias.json (없는 말 → 대신 할 말)을 쓴다.
# 앱(core/voice.ts)은 안내하는 말(say)에서만 이것을 쓰고, 자막도 실제로 나오는 말로 바꾼다. 배울 영어(sayEn)는 바꾸지 않는다.
# 넣지 않는 것:
#  - 맞는 녹음이 없다고 적힌 것, 질문이 빠지고 "Tap the right one." 만 남는 것 (질문을 못 들으면 놀이가 안 된다)
#  - 영어 모험 교재(curriculum.json)에 있는 낱말·문장 (다른 말로 들려주면 배우는 말이 달라진다)
#  - 뜻이 달라지는 것 (아래 NO)
#  - 이미 녹음이 있는 말, 이름 + 뒷말로 이어 틀 수 있는 말
import sys, json, re
key = lambda t: re.sub(r'\s+', ' ', t.strip().lower())
NO = {key(t) for t in ['Hide and seek! Close your eyes. One, two, three!', 'Dry with a soft towel.', 'Out it comes! Plant a new one?', 'Out it goes!', 'Me too!']}
NAMES = 'gureum nabi sori hana luna haru choco hodu cookie somi danpung mocha bami mongi byeori byeol nari ruby sora ria yuna daon mimi moka mong'.split()
def nice(t):
    # 자막에 나오니 문장 첫 글자와 이름은 대문자로
    t = re.sub(r'(^|[.!?] )([a-z])', lambda m: m.group(1) + m.group(2).upper(), t)
    return re.sub(r'\b(' + '|'.join(NAMES) + r')\b', lambda m: m.group(1).capitalize(), t)
m = json.load(open(sys.argv[1], encoding='utf-8'))
idx = json.load(open('public/voice/en/index.json', encoding='utf-8'))
cur = open('src/english/curriculum.json', encoding='utf-8').read().lower()
taught = set(re.findall(r'"([^"]+)"', cur))
out, why = {}, {'맞는 녹음 없음': 0, '질문이 빠짐': 0, '배우는 말': 0, '뜻이 달라짐': 0, '이미 됨': 0, '대신 틀 녹음 없음': 0}
for a in m['entries_by_index'].values():
    k, p = key(a['target_text']), a.get('primary')
    mm = re.match(r'^([a-z]+)[,!]? (.+)$', k)
    if not p: why['맞는 녹음 없음'] += 1
    elif a.get('auxiliary_hint_only'): why['질문이 빠짐'] += 1
    elif k in taught or re.sub(r'[!.?]+$', '', k) in taught: why['배우는 말'] += 1
    elif k in NO: why['뜻이 달라짐'] += 1
    elif k in idx or re.sub(r'[!?.~]+$', '', k) in idx or (mm and mm.group(1) in idx and '{n} ' + mm.group(2) in idx): why['이미 됨'] += 1
    elif key(p['spoken_text']) not in idx: why['대신 틀 녹음 없음'] += 1
    else: out[k] = nice(p['spoken_text'].strip())
json.dump(out, open('public/voice/en/alias.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('대신 틀 말', len(out), '개 |', ', '.join(f'{k} {v}' for k, v in why.items()))
