# -*- coding: utf-8 -*-
"""영어 목소리를 두 가지로 맞춘다 (보호자가 듣고 정함, 2027-01-01):
  해설(narr)   = "You picked nine roses! Water it. It will grow again." 의 목소리 (낮은 쪽, 205Hz 언저리)
  캐릭터(char) = "One orange and two strawberries! Thank you!" 의 목소리 (가운데, 310Hz 언저리)
줄마다 어느 쪽인지 정하고(cls), 지금 든 녹음의 높이가 그 띠를 벗어났으면 그 목소리를 본보기로 다시 만든다.
쓰는 법 (저장소 맨 위에서, D:\\Tools\\wp-tts 의 파이썬으로. 먼저 tools/voice-audit.py run <점검 폴더> d 가 돌아 있어야 한다):
  python tools/voice-two.py plan <점검 폴더>                    줄 나누기와 다시 만들 줄 수를 보여 준다
  python tools/voice-two.py make <점검 폴더> <만들 폴더> [i/n]   만든다 (오래 걸린다. 끊겨도 이어서 한다. i/n = n 몫 가운데 i 번째만: 둘을 나란히 돌릴 때)
  python tools/voice-two.py pack <점검 폴더> <만들 폴더>         검사를 넘은 것만 public/voice/en 에 담는다 (해설 v*.mp3, 캐릭터 k*.mp3). 몇 번을 돌려도 된다
줄마다 넘어야 하는 것: ① 받아쓰면 글과 같은 낱말 ② 길이가 말에 맞음 ③ 그 목소리 본보기와 닮음 ④ 높이가 그 목소리 띠 안.
못 넘은 줄은 있던 녹음을 그대로 둔다."""
import sys, os, io, re, json, hashlib, subprocess, importlib, collections
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
vc = importlib.import_module('voice-check'); clone = importlib.import_module('voice-clone')
VOICE = os.path.join(os.path.dirname(HERE), 'public', 'voice', 'en')
REF = {'narr': 'you picked nine roses! water it. it will grow again.', 'char': 'one orange and two strawberries! thank you!'}
BAND = {'narr': (180, 255), 'char': (285, 365)}   # 지금 든 녹음을 그대로 둘 높이 (Hz)
LOOSE = 12                                         # 새로 만든 것은 띠 밖으로 이만큼까지 봐준다
HEAD = {'narr': 'v', 'char': 'k'}
key = clone.key

def cls(k):
    """캐릭터가 제 입으로 하는 말(나·내·고마워·주세요)은 캐릭터 목소리, 나머지(안내·이름·낱말)는 해설 목소리"""
    if re.search(r"\b(i|i'm|i'll|i've|my|me|mine)\b", k) or re.search(r'thank you|please[!.]?$', k): return 'char'
    return 'narr'

def proper(k):
    """목록의 글은 모두 작은 글자다: 읽힐 글로 (문장 첫 글자와 I 를 큰 글자로)"""
    t = re.sub(r"\bi\b", 'I', k); t = re.sub(r'(^|[.!?…]\s+)([a-z])', lambda m: m.group(1) + m.group(2).upper(), t)
    return t if re.search(r'[.!?…]$', t) or len(t.split()) > 1 else t + '.'

def f0of(a16):
    import librosa
    f = librosa.yin(a16, fmin=90, fmax=500, sr=16000, frame_length=1024, hop_length=256)
    e = librosa.feature.rms(y=a16, frame_length=1024, hop_length=256)[0][:len(f)]; f = f[:len(e)]
    v = (e > 0.35 * e.max()) & (f > 95) & (f < 480)
    return float(np.median(f[v])) if v.any() else 0.0

def decode(ff, path, af=None):
    raw = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-i', path] + (['-af', af] if af else []) + ['-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768

def plan(audit, ff=None):
    """[(글, 무리, 지금 높이)] 가운데 다시 만들 것. 띠에서 먼 것부터"""
    idx = json.load(io.open(os.path.join(VOICE, 'index.json'), encoding='utf-8'))
    rows = json.load(io.open(os.path.join(audit, '_audit_d_report.json'), encoding='utf-8'))['rows']
    cp = os.path.join(audit, '_f0_c.json'); cf = json.load(io.open(cp, encoding='utf-8')) if os.path.exists(cp) else {}
    todo, keep = [], collections.Counter()
    for k, v in idx.items():
        if '{' in k or '(' in k or v[0] in 'vk': continue
        c = cls(k)
        if v in rows: f = rows[v]['f0']; ok = rows[v]['ok']
        else:
            if v not in cf and ff: cf[v] = f0of(decode(ff, os.path.join(VOICE, v + '.mp3')))
            f = cf.get(v, 0); ok = True
        lo, hi = BAND[c]
        if lo <= f <= hi and ok: keep[c] += 1
        else: todo.append((k, c, f, max(lo - f, f - hi, 0) + (0 if ok else 500)))
    if ff: io.open(cp, 'w', encoding='utf-8').write(json.dumps(cf))
    todo.sort(key=lambda t: -t[3])
    return todo, keep, idx

def make(audit, out, shard):
    import torch, torchaudio, imageio_ffmpeg, librosa
    from chatterbox.tts import ChatterboxTTS
    from faster_whisper import WhisperModel
    try:
        import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)
    except Exception: pass
    cores = int(os.environ.get('CORES', '4')); torch.set_num_threads(cores)
    os.makedirs(out, exist_ok=True); ff = imageio_ffmpeg.get_ffmpeg_exe()
    todo, keep, idx = plan(audit, ff if shard[0] == 0 else None)
    rows = json.load(io.open(os.path.join(audit, '_audit_d_report.json'), encoding='utf-8'))['rows']
    E = dict(np.load(os.path.join(audit, '_audit_d.npz'))); u = lambda i: E[i] / (np.linalg.norm(E[i]) + 1e-9)
    mine = [t for t in todo if int(hashlib.sha1(t[0].encode()).hexdigest(), 16) % shard[1] == shard[0]]
    print(f'다시 만들 것 {len(todo)}줄 가운데 이 몫 {len(mine)}줄', flush=True)
    model = ChatterboxTTS.from_pretrained(device='cpu')
    asr = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=cores)
    cos = lambda a, b: float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))
    embed = lambda a: model.ve.embeds_from_wavs([a], sample_rate=16000)[0]
    tag = f'{shard[0]}of{shard[1]}'; okp = os.path.join(out, f'_ok_{tag}.json')
    seen = json.load(io.open(okp, encoding='utf-8')) if os.path.exists(okp) else {}
    tmp = os.path.join(out, f'_tmp_{tag}.wav')
    for c in ('narr', 'char'):
        # 본보기: 고른 줄과, 높이가 비슷하고(±15Hz) 가장 닮은 D 녹음 셋을 이은 것
        a = idx[REF[c]] if idx[REF[c]] in rows else None
        ref = os.path.join(out, f'_ref_{c}.wav'); rid = os.path.join(out, f'_ref_{c}.json')
        if not os.path.exists(rid):
            cand = [i for i, x in rows.items() if x['ok'] and 2.2 <= x['sec'] <= 6 and abs(x['f0'] - rows[a]['f0']) <= 15 and i != a]
            pick = [a] + sorted(cand, key=lambda i: -float(u(i) @ u(a)))[:3]; parts = []
            for n, i in enumerate(pick):
                p = os.path.join(out, f'_ref_{c}{n}.wav'); subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', os.path.join(VOICE, i + '.mp3'), '-af', 'apad=pad_dur=0.3', '-ar', '24000', '-ac', '1', p], check=True); parts.append(torchaudio.load(p)[0])
            torchaudio.save(ref, torch.cat(parts, 1), 24000); io.open(rid, 'w', encoding='utf-8').write(json.dumps(pick))
        pick = json.load(io.open(rid, encoding='utf-8')); ref_e = embed(librosa.load(ref, sr=16000)[0])
        # 닮음의 잣대: 그 높이 띠의 진짜 D 녹음 서른 개가 본보기와 닮은 만큼 (아래 10% 자리). 짧은 말과 긴 말을 따로 잰다
        lo, hi = BAND[c]; floor = {}
        for name, test in (('short', lambda x: x['sec'] < 1.5), ('long', lambda x: x['sec'] >= 1.5)):
            real = [i for i, x in sorted(rows.items()) if x['ok'] and lo <= x['f0'] <= hi and test(x) and i not in pick][::7][:30]
            s = [cos(ref_e, embed(decode(ff, os.path.join(VOICE, i + '.mp3')))) for i in real]
            floor[name] = float(np.percentile(s, 10)) - 0.02
        print(f'{c}: 본보기 {[rows[i]["keys"][0][:30] for i in pick]} 닮음 잣대 짧은 말 {floor["short"]:.3f} 긴 말 {floor["long"]:.3f}', flush=True)
        model.prepare_conditionals(ref, exaggeration=0.5)
        lines = [t for t in mine if t[1] == c]
        for n, (k, _c, f_old, _d) in enumerate(lines):
            to = os.path.join(out, HEAD[c] + hashlib.sha1(key(k).encode()).hexdigest()[:11] + '.wav')
            if k in seen and (os.path.exists(to) or not seen[k]['ok']): continue
            said = proper(k); best = None
            for seed in range(int(os.environ.get('SEEDS', '6'))):
                torch.manual_seed(2027 + seed)
                wav = model.generate(said, exaggeration=0.5, cfg_weight=0.5, temperature=0.7 if seed < 3 else 0.55)
                torchaudio.save(tmp, wav, model.sr)
                a16 = decode(ff, tmp, vc.FILTER); sec = len(a16) / 16000   # 앱에 담길 때처럼 자른 소리로 잰다
                hin = np.concatenate([np.zeros(8000, np.float32), a16, np.zeros(8000, np.float32)]) if len(k.split()) == 1 else a16
                heard = ' '.join(x.text.strip() for x in asr.transcribe(hin, language='en', beam_size=5, condition_on_previous_text=False)[0])
                d = 0 if vc.same(k, heard) else max(1, vc.dist(vc.words(k), vc.words(heard)))
                sim = cos(ref_e, embed(a16)) if sec >= 0.3 else 0.0; f = f0of(a16)
                j = (d, 0 if clone.good(k, sec) else 1, round(max(0.0, floor['short' if sec < 1.5 else 'long'] - sim), 3), round(max(lo - LOOSE - f, f - hi - LOOSE, 0)))
                if best is None or j < best[0]: best = (j, seed, round(sec, 2), heard, round(sim, 3), round(f)); os.replace(tmp, to)
                if j == (0, 0, 0, 0): break
            j = best[0]; why = 'ok' if j == (0, 0, 0, 0) else 'ASR' if j[0] else 'LEN' if j[1] else 'SIM' if j[2] else 'F0'
            seen[k] = {'ok': why == 'ok', 'why': why, 'c': c, 'seed': best[1], 'sec': best[2], 'heard': best[3], 'sim': best[4], 'f0': best[5], 'was': round(f_old)}
            io.open(okp, 'w', encoding='utf-8').write(json.dumps(seen, ensure_ascii=False, indent=0))
            print(c, n + 1, len(lines), why, f'{best[2]}s {best[5]}Hz seed{best[1]}', k[:60], '' if why == 'ok' else '← ' + best[3][:50], flush=True)
    print('끝', flush=True)

def pack(audit, out):
    import imageio_ffmpeg, glob
    ff = imageio_ffmpeg.get_ffmpeg_exe(); ip = os.path.join(VOICE, 'index.json')
    idx = json.load(io.open(ip, encoding='utf-8')); seen = {}
    for p in glob.glob(os.path.join(out, '_ok_*.json')): seen.update(json.load(io.open(p, encoding='utf-8')))
    cut = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'; made = 0; old = set()
    for k, s in seen.items():
        if not s['ok'] or k not in idx: continue
        nid = HEAD[s['c']] + hashlib.sha1(key(k).encode()).hexdigest()[:11]; src = os.path.join(out, nid + '.wav'); dst = os.path.join(VOICE, nid + '.mp3')
        if not os.path.exists(src) or (idx[k] == nid and os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src)): continue
        t = 1.04 if len(k.split()) == 1 else 1.08   # 기계가 만든 것은 조금 빠르게 (보호자, 2027-01-01)
        subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-af', f'{cut},areverse,{cut},areverse,atempo={t},loudnorm=I=-18.5:TP=-1.5:LRA=11,apad=pad_dur=0.08', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '32k', dst], check=True)
        if idx[k] != nid: old.add(idx[k])
        idx[k] = nid; made += 1
    used = set(idx.values()); gone = 0
    for i in old - used:
        p = os.path.join(VOICE, i + '.mp3')
        if os.path.exists(p): os.remove(p); gone += 1
    io.open(ip, 'w', encoding='utf-8').write(json.dumps(idx, ensure_ascii=False))
    by = collections.Counter((s['c'], s['why']) for s in seen.values())
    print(f'담은 것 {made}개, 치운 옛 녹음 {gone}개, 목록 {len(idx)}줄. 지금까지 만든 것: {dict(by)}')

if __name__ == '__main__':
    cmd, audit = sys.argv[1], sys.argv[2]
    if cmd == 'plan':
        import imageio_ffmpeg
        todo, keep, idx = plan(audit, imageio_ffmpeg.get_ffmpeg_exe()); by = collections.Counter(t[1] for t in todo)
        print(f'목록 {len(idx)}줄. 그대로 둘 것 {dict(keep)}, 다시 만들 것 {dict(by)}')
        for t in todo[:5] + todo[-5:]: print('  ', t[1], round(t[2]), t[0][:70])
    elif cmd == 'make':
        s = sys.argv[4].split('/') if len(sys.argv) > 4 else ['0', '1']; make(audit, sys.argv[3], (int(s[0]), int(s[1])))
    else: pack(audit, sys.argv[3])
