# -*- coding: utf-8 -*-
"""기계가 만든 목소리(c*.mp3) 전체의 빠르기를 바꿔 다시 담는다 (높이는 그대로).
쓰는 법: python tools/voice-tempo.py <원본 폴더> [문장 빠르기=1.08] [한 낱말 빠르기=1.04]
원본 폴더에 c*.wav 가 있으면 그것에서, 없으면 처음 담았던 mp3 (원본 폴더/_orig_mp3 에 한 번 복사해 둔 것)에서 만든다.
그래서 몇 번을 돌려도 빠르기가 겹쳐 쌓이지 않는다. 보호자: "네가 만든 목소리 조금만 더 빠르게, 전체" (2027-01-01)."""
import sys, os, io, json, shutil, subprocess, imageio_ffmpeg
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); VOICE = os.path.join(ROOT, 'public', 'voice', 'en')
out = sys.argv[1]; sent = float(sys.argv[2]) if len(sys.argv) > 2 else 1.08; word = float(sys.argv[3]) if len(sys.argv) > 3 else 1.04
ff = imageio_ffmpeg.get_ffmpeg_exe(); keep = os.path.join(out, '_orig_mp3'); os.makedirs(keep, exist_ok=True)
idx = json.load(io.open(os.path.join(VOICE, 'index.json'), encoding='utf-8'))
cut = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
words = {}
for k, v in idx.items():
    if v.startswith('c'): words[v] = max(words.get(v, 0), len(k.split()))
n = 0
for cid, nw in sorted(words.items()):
    mp3 = os.path.join(VOICE, cid + '.mp3'); src = os.path.join(out, cid + '.wav')
    if not os.path.exists(src):
        src = os.path.join(keep, cid + '.mp3')
        if not os.path.exists(src): shutil.copy2(mp3, src)
    t = word if nw == 1 else sent; tmp = mp3 + '.tmp.mp3'
    subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-af', f'{cut},areverse,{cut},areverse,atempo={t},loudnorm=I=-18.5:TP=-1.5:LRA=11,apad=pad_dur=0.08', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '32k', tmp], check=True)
    os.replace(tmp, mp3); n += 1
print(f'다시 담은 것 {n}개 (문장 {sent}배, 한 낱말 {word}배)')
