# 영어 녹음 더하기: python tools/voice-add.py <받은 묶음 폴더> [높이 0.76] [빠르기 1.28]
# 다른 생성기로 만든 새 녹음을 지금 있는 녹음(public/voice/en)에 어울리게 다듬어 더한다. 있던 녹음은 지우지도 바꾸지도 않는다.
# 묶음 폴더에는 manifest.json([{text, mp3, status}, …])과 audio/*.mp3 가 있어야 한다 (2026-12-24 WINDYPOP_English_Voices 묶음의 꼴).
# 다듬는 차례: 앞뒤 조용한 곳 자르기 → 문장 안의 긴 쉼은 0.2초만 남기기 → 목소리 결은 두고 높이·빠르기 바꾸기
#   → 크기를 있던 녹음(-18.5 LUFS)에 맞추기 → 24kHz 한 소리길 32kbps mp3.
# 바꿔 넣기 (2026-12-29, 보호자: 목소리를 새 묶음 것으로 맞춘다): REPLACE=1 python tools/voice-add.py <묶음 폴더> 1 1
#   묶음에 있는 말은 있던 녹음도 새 것으로 바꾼다 (예전 파일은 지운다). 높이·빠르기를 1 로 주면 목소리를 건드리지 않는다. audio/*.wav 가 있으면 그것을 쓴다.
#   SKIP="Add things|…" 으로 넣지 않을 말을 줄 수 있다.
# 한 목소리로 모두 바꾸기 (2026-12-29 D 목소리 묶음): REPLACE=1 PREFIX=d ONLY=1 TAILS=docs/영어모험_이름뒷말.txt python tools/voice-add.py <묶음> 1 1
#   PREFIX: 새 파일 이름 첫 글자 (이 글자로 시작하는 것은 이미 바꾼 것으로 보고 건너뛴다). ONLY=1: 끝난 뒤 이 글자로 시작하지 않는 예전 녹음을 목록과 폴더에서 모두 치운다.
#   묶음 꼴이 달라도 읽는다: status 가 generated·recorded 인 것, 파일은 wav_path·wav·mp3_path·mp3 차례로 찾는다. 검토 대상(review_required)은 REVIEW=1 일 때만 넣는다.
# 이름 뒤에 붙는 말 (TAILS=<파일>, 한 줄에 하나: "wants some too!"): 그 말의 녹음을 "{n} wants some too!" 로도 적어 둔다.
#   앱(core/voice.ts 의 recParts)이 이름 녹음 + 이 녹음을 이어 틀어서, 이름마다 문장을 따로 녹음하지 않아도 된다.
# 2026-12-24 에 잰 값: 있던 녹음 높이 216Hz·빠르기 14.5, 새 묶음 291Hz·11.6 → 높이 0.76, 빠르기 1.28 로 225Hz·14.7 이 되었다.
import sys, os, json, re, hashlib, subprocess

def ffmpeg():
    # FFMPEG 환경 변수로 경로를 줄 수 있다 (없으면 imageio_ffmpeg 꾸러미, 그것도 없으면 PATH 의 ffmpeg)
    if os.environ.get('FFMPEG'): return os.environ['FFMPEG']
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        return 'ffmpeg'

FF = ffmpeg()
CUT = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
GAP = 'silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-42dB:stop_silence=0.2'
OUT = 'public/voice/en'
key = lambda t: re.sub(r'\s+', ' ', t.strip().lower())

def loud(src, af):
    e = subprocess.run([FF, '-v', 'info', '-nostats', '-i', src, '-af', af + ',ebur128', '-f', 'null', '-'], capture_output=True, text=True, errors='ignore').stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', e)
    return float(m[-1]) if m else None

def make(src, dst, pitch, tempo, target=-18.5):
    af = f'{CUT},areverse,{CUT},areverse,{GAP}' + ('' if pitch == 1 and tempo == 1 else f',rubberband=pitch={pitch}:tempo={tempo}:formant=preserved')
    l = loud(src, af)
    g = max(-6, min(18, target - l)) if l is not None and l > -70 else 0
    r = subprocess.run([FF, '-v', 'error', '-y', '-i', src, '-af', f'{af},volume={g:.2f}dB,alimiter=limit=0.95,apad=pad_dur=0.08',
                        '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '32k', dst], capture_output=True, text=True)
    return r.returncode == 0

def main():
    if len(sys.argv) < 2: sys.exit('받은 묶음 폴더를 알려 주세요')
    src = sys.argv[1]; pitch = float(sys.argv[2]) if len(sys.argv) > 2 else 0.76; tempo = float(sys.argv[3]) if len(sys.argv) > 3 else 1.28
    m = json.load(open(os.path.join(src, 'manifest.json'), encoding='utf-8'))
    ip = os.path.join(OUT, 'index.json'); index = json.load(open(ip, encoding='utf-8'))
    made = skip = bad = 0; REPLACE = os.environ.get('REPLACE') == '1'; PRE = os.environ.get('PREFIX') or ('w' if REPLACE else 'n'); OKS = ('generated', 'recorded') + (('review_required',) if os.environ.get('REVIEW') == '1' or not os.environ.get('PREFIX') else ())
    def find(a):
        for c in (a.get('wav_path'), a.get('wav') and 'audio/' + a['wav'], a.get('mp3_path'), a.get('mp3') and 'audio/' + a['mp3']):
            if c and os.path.exists(os.path.join(src, c)): return os.path.join(src, c)
    SKIP = {key(t) for t in os.environ.get('SKIP', '').split('|') if t.strip()}
    for a in m:
        if a.get('status') not in OKS: continue
        k = key(a['text'])
        if k in SKIP or (k in index and (not REPLACE or index[k] == PRE + hashlib.sha1(k.encode('utf-8')).hexdigest()[:11])): skip += 1; continue  # 이미 녹음이 있는 말은 그대로 둔다 (바꿔 넣기 때는 이미 바꾼 것만)
        f = find(a)
        if not f: bad += 1; continue
        fid = PRE + hashlib.sha1(k.encode('utf-8')).hexdigest()[:11]
        if make(f, os.path.join(OUT, fid + '.mp3'), pitch, tempo):
            old = index.get(k); index[k] = fid; made += 1
            if old and old != fid and old not in index.values() and os.path.exists(os.path.join(OUT, old + '.mp3')): os.remove(os.path.join(OUT, old + '.mp3'))
        else: bad += 1; print('✗', a['text'])
        if made % 100 == 0 and made: json.dump(index, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(made, '개')
    if os.environ.get('ONLY') == '1':
        # 첫 글자만 보면 안 된다: 예전 파일 이름도 16진수라 우연히 같은 글자로 시작한다 (2026-12-29 에 63개가 그렇게 남았었다). 이름 전체를 맞춰 본다
        new = lambda k: PRE + hashlib.sha1(k.encode('utf-8')).hexdigest()[:11]
        gone = [k for k, v in index.items() if v != new(k) and not (k.startswith('{n} ') and v == new(k[4:]))]
        for k in gone: del index[k]
        keep = set(index.values()); n = 0
        for f in os.listdir(OUT):
            if f.endswith('.mp3') and f[:-4] not in keep: os.remove(os.path.join(OUT, f)); n += 1
        print('예전 녹음을 치웠다: 말', len(gone), '개, 파일', n, '개')
    tails = 0
    if os.environ.get('TAILS'):
        for t in open(os.environ['TAILS'], encoding='utf-8-sig'):
            k = key(t)
            if k and k in index and index.get('{n} ' + k) != index[k]: index['{n} ' + k] = index[k]; tails += 1
        print('이름 뒤에 붙는 말로 적은 것', tails, '개')
    json.dump(index, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'새로 더한 것 {made}개, 이미 있어 건너뛴 것 {skip}개, 못 한 것 {bad}개, 목록 모두 {len(index)}개')

if __name__ == '__main__':
    main()
