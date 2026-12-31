# -*- coding: utf-8 -*-
"""앱에 든 영어 녹음을 하나씩 다시 듣는다: 글과 같은 말인가, 같은 사람 목소리인가, 높이·빠르기·크기가 튀지 않는가.
쓰는 법 (D:\\Tools\\wp-tts 의 파이썬으로):
  python tools/voice-audit.py run <결과 폴더> [머리글자=d]     녹음마다 받아쓰기·목소리 닮은 정도·높이·길이를 잰다 (이어 하기 됨)
  python tools/voice-audit.py report <결과 폴더> [머리글자=d]  잰 것을 모아 튀는 줄을 고른다 → _audit_report.json
머리글자: d = 보호자가 준 D 목소리, c = D 를 본떠 기계가 만든 것.
결과: <결과 폴더>/_audit_<머리글자>.json { id: { keys, sec, heard, ok, f0, lufs, rate } }, _audit_<머리글자>.npz (목소리 벡터)"""
import sys, os, io, json, subprocess, collections
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib; vc = importlib.import_module('voice-check')
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = os.path.join(ROOT, 'public', 'voice', 'en')

def clips(head):
    idx = json.load(io.open(os.path.join(VOICE, 'index.json'), encoding='utf-8'))
    by = collections.defaultdict(list)
    for k, v in idx.items():
        if v.startswith(head): by[v].append(k)
    return dict(sorted(by.items()))

def run(out, head):
    import imageio_ffmpeg, torch, librosa
    from safetensors.torch import load_file
    from huggingface_hub import hf_hub_download
    from chatterbox.models.voice_encoder import VoiceEncoder
    from faster_whisper import WhisperModel
    try:
        import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)
    except Exception: pass
    cores = int(os.environ.get('CORES', '3')); torch.set_num_threads(cores)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    ve = VoiceEncoder(); ve.load_state_dict(load_file(hf_hub_download('ResembleAI/chatterbox', 've.safetensors'))); ve.eval()
    asr = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=cores)
    resp = os.path.join(out, f'_audit_{head}.json'); embp = os.path.join(out, f'_audit_{head}.npz')
    res = json.load(io.open(resp, encoding='utf-8')) if os.path.exists(resp) else {}
    emb = dict(np.load(embp)) if os.path.exists(embp) else {}
    todo = [(i, k) for i, k in clips(head).items() if i not in res or i not in emb]
    print(f'{head} 녹음 {len(clips(head))}개 가운데 남은 것 {len(todo)}개', flush=True)
    def save():
        io.open(resp, 'w', encoding='utf-8').write(json.dumps(res, ensure_ascii=False, indent=0)); np.savez(embp, **emb)
    for n, (i, keys) in enumerate(todo, 1):
        raw = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-i', os.path.join(VOICE, i + '.mp3'), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768; sec = len(a) / 16000
        short = all(len(k.split()) == 1 for k in keys)
        hin = np.concatenate([np.zeros(8000, np.float32), a, np.zeros(8000, np.float32)]) if short else a
        segs, _ = asr.transcribe(hin, language='en', beam_size=5, condition_on_previous_text=False)
        heard = ' '.join(s.text.strip() for s in segs)
        # 높이: 소리 나는 곳의 가운데 값
        try:
            f0 = librosa.yin(a, fmin=90, fmax=500, sr=16000, frame_length=1024, hop_length=256)
            e = librosa.feature.rms(y=a, frame_length=1024, hop_length=256)[0][:len(f0)]
            vf = (e > 0.35 * e.max()) & (f0[:len(e)] > 95) & (f0[:len(e)] < 480)   # 소리가 큰 곳(모음)만
            f0 = float(np.median(f0[:len(e)][vf])) if vf.any() else 0.0
        except Exception: f0 = 0.0
        rms = float(np.sqrt(np.mean(a * a)) + 1e-9)
        emb[i] = ve.embeds_from_wavs([a], sample_rate=16000)[0] if sec >= 0.3 else np.zeros(256, np.float32)
        nw = max(len(vc.words(k)) for k in keys)
        res[i] = {'keys': keys, 'sec': round(sec, 2), 'heard': heard, 'ok': any(vc.same(k, heard) for k in keys),
                  'f0': round(f0, 1), 'db': round(20 * np.log10(rms), 1), 'rate': round(nw / max(sec, 0.1), 2)}
        if n % 50 == 0: save(); print(f'{n}/{len(todo)}', flush=True)
    save(); print('끝', flush=True)

def report(out, head):
    res = json.load(io.open(os.path.join(out, f'_audit_{head}.json'), encoding='utf-8'))
    emb = dict(np.load(os.path.join(out, f'_audit_{head}.npz')))
    ids = [i for i in res if np.linalg.norm(emb[i]) > 0]
    E = np.stack([emb[i] / np.linalg.norm(emb[i]) for i in ids])
    # 가운데 목소리: 긴 문장(1.5초 넘는 것)들의 평균. 두 번 돌려 튀는 것을 빼고 다시 잡는다
    long = np.array([res[i]['sec'] >= 1.5 for i in ids]); c = E[long].mean(0)
    for _ in range(2):
        s = E @ (c / np.linalg.norm(c)); keep = long & (s >= np.percentile(s[long], 20)); c = E[keep].mean(0)
    c /= np.linalg.norm(c); sim = dict(zip(ids, (E @ c).round(3).tolist()))
    f0s = np.array([res[i]['f0'] for i in ids if res[i]['f0'] > 0]); med, mad = np.median(f0s), np.median(np.abs(f0s - np.median(f0s))) * 1.4826
    rows = []
    for i, r in res.items():
        why = []
        if not r['ok']: why.append('말')
        s = sim.get(i)
        if s is not None: r['sim'] = s
        if r['f0'] > 0 and abs(r['f0'] - med) > 3.5 * mad: why.append('높이')
        r['why'] = why; rows.append((i, r))
    json.dump({'f0': [float(med), float(mad)], 'rows': dict(rows)}, io.open(os.path.join(out, f'_audit_{head}_report.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    ss = np.array([r['sim'] for _, r in rows if 'sim' in r and r['sec'] >= 1.5])
    print(f'{len(rows)}개. 말이 다르게 들린 것 {sum("말" in r["why"] for _, r in rows)}, 높이가 튀는 것 {sum("높이" in r["why"] for _, r in rows)}')
    print(f'높이 가운데 {med:.0f}Hz ±{mad:.0f}. 긴 문장 닮은 정도: ' + ' '.join(f'{p}%={np.percentile(ss, p):.3f}' for p in (1, 5, 25, 50, 75)))

if __name__ == '__main__':
    head = sys.argv[3] if len(sys.argv) > 3 else 'd'
    (run if sys.argv[1] == 'run' else report)(sys.argv[2], head)
