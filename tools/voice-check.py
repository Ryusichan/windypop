# -*- coding: utf-8 -*-
"""만든 목소리를 다시 받아써서 글과 견준다: 낱말이 빠졌거나 발음이 흐려 다르게 들리는 줄을 찾는다.
쓰는 법 (D:\\Tools\\wp-asr 의 파이썬으로):
  python tools/voice-check.py <wav 폴더> <결과.json> [--all]
앱에 담길 때와 같게 앞뒤 조용한 곳을 자른 소리(pack 과 같은 ffmpeg 필터)를 받아쓴다. 자르다가 끝 낱말이 잘린 것도 여기서 걸린다.
결과: { 글: { ok, heard, sec } }. 이미 ok 인 줄은 다시 보지 않는다 (--all 이면 다시 본다)."""
import sys, os, io, re, json, hashlib, subprocess, tempfile

NUM = {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '0': 'zero'}
# 받아쓰기가 같은 소리를 다르게 적는 것 (틀린 것이 아니다)
SAME = {'ok': 'okay', 'yay': 'yeah', 'hooray': 'hurray', 'mom': 'mum', 'colour': 'color', 'woof': 'wolf', 'choo': 'chu', 'yum': 'yum', 'mmm': 'mm', 'hmm': 'hm', 'oh': 'o', 'uh': 'a', 'whee': 'we', 'wee': 'we', 'til': 'till', "let's": 'lets', 'bye-bye': 'bye', 'shh': 'shhh', 'sh': 'shhh', "who's": 'whose'}
key = lambda t: re.sub(r'\s+', ' ', t.strip().lower())
def words(t):
    t = re.sub(r"[^a-z0-9' ]+", ' ', t.lower().replace('’', "'").replace('-', ' '))
    out = []
    for w in t.split():
        w = NUM.get(w, w).strip("'"); w = SAME.get(w, w).replace("'", '')
        if w: out.append(w)
    return out
def dist(a, b):
    """낱말 단위 고친 횟수"""
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1]
def same(text, heard):
    """글과 받아쓴 것이 같은가. 띄어쓰기만 다른 것(rain water = rainwater)은 같다고 본다"""
    a, b = words(text), words(heard)
    return dist(a, b) == 0 or ''.join(a) == ''.join(b)
CUT = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
FILTER = f'{CUT},areverse,{CUT},areverse,loudnorm=I=-18.5:TP=-1.5:LRA=11,apad=pad_dur=0.08'

if __name__ == '__main__':
    import imageio_ffmpeg, wave, numpy as np
    from faster_whisper import WhisperModel
    out, res_path = sys.argv[1], sys.argv[2]; again = '--all' in sys.argv
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    res = json.load(io.open(res_path, encoding='utf-8')) if os.path.exists(res_path) else {}
    texts = []
    for row in io.open(os.path.join(out, '_log.txt'), encoding='utf-8'):
        c = row.rstrip('\n').split('\t')
        if len(c) == 4 and c[3] not in texts: texts.append(c[3])
    model = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=2)
    tmp = os.path.join(tempfile.gettempdir(), 'wp_check.wav'); bad = 0
    for text in texts:
        wav = os.path.join(out, 'c' + hashlib.sha1(key(text).encode()).hexdigest()[:11] + '.wav')
        if not os.path.exists(wav): continue
        stamp = os.path.getmtime(wav)
        if not again and res.get(text, {}).get('at') == stamp: bad += not res[text]['ok']; continue
        subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-af', FILTER, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', tmp], check=True)
        with wave.open(tmp, 'rb') as w: pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        segs, info = model.transcribe(pcm, language='en', beam_size=5, condition_on_previous_text=False, vad_filter=False)
        heard = ' '.join(s.text.strip() for s in segs)
        a, b = words(text), words(heard)
        ok = same(text, heard)
        res[text] = {'ok': ok, 'heard': heard, 'sec': round(info.duration, 2), 'at': stamp}
        if not ok: bad += 1; print(f'다름\t{text}\t→ {heard}', flush=True)
        io.open(res_path, 'w', encoding='utf-8').write(json.dumps(res, ensure_ascii=False, indent=1))
    print(f'본 것 {len(res)}줄, 글과 다르게 들린 것 {bad}줄')
