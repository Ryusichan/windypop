# 영어 녹음 더하기: python tools/voice-add.py <받은 묶음 폴더> [높이 0.76] [빠르기 1.28]
# 다른 생성기로 만든 새 녹음을 지금 있는 녹음(public/voice/en)에 어울리게 다듬어 더한다. 있던 녹음은 지우지도 바꾸지도 않는다.
# 묶음 폴더에는 manifest.json([{text, mp3, status}, …])과 audio/*.mp3 가 있어야 한다 (2026-12-24 WINDYPOP_English_Voices 묶음의 꼴).
# 다듬는 차례: 앞뒤 조용한 곳 자르기 → 문장 안의 긴 쉼은 0.2초만 남기기 → 목소리 결은 두고 높이·빠르기 바꾸기
#   → 크기를 있던 녹음(-18.5 LUFS)에 맞추기 → 24kHz 한 소리길 32kbps mp3.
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
    af = f'{CUT},areverse,{CUT},areverse,{GAP},rubberband=pitch={pitch}:tempo={tempo}:formant=preserved'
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
    made = skip = bad = 0
    for a in m:
        if a.get('status') not in ('generated', 'review_required'): continue
        k = key(a['text'])
        if k in index: skip += 1; continue  # 이미 녹음이 있는 말은 그대로 둔다
        f = os.path.join(src, 'audio', a['mp3'])
        if not os.path.exists(f): bad += 1; continue
        fid = 'n' + hashlib.sha1(k.encode('utf-8')).hexdigest()[:11]
        if make(f, os.path.join(OUT, fid + '.mp3'), pitch, tempo): index[k] = fid; made += 1
        else: bad += 1; print('✗', a['text'])
        if made % 100 == 0 and made: json.dump(index, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(made, '개')
    json.dump(index, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'새로 더한 것 {made}개, 이미 있어 건너뛴 것 {skip}개, 못 한 것 {bad}개, 목록 모두 {len(index)}개')

if __name__ == '__main__':
    main()
