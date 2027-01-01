# 녹음이 없는 영어 말을 D 목소리를 본보기로 만들어 넣는다 (2026-12-29 에 64줄을 만든 방식 그대로: Chatterbox TTS, A 설정).
# 쓰는 법 (저장소 맨 위에서, Chatterbox 를 깐 파이썬으로):
#   python tools/voice-clone.py list <목록.json>          녹음이 없는 말을 코드·사전에서 찾아 적는다 (기기 목소리로 나오는 말)
#   python tools/voice-clone.py make <목록.json> <만들 폴더>  wav 로 만든다 (오래 걸린다. 끊겨도 다시 돌리면 이어서 한다)
#   python tools/voice-clone.py pack <목록.json> <만들 폴더>  다듬어 public/voice/en/c*.mp3 로 담고 index.json 에 적는다
# 본보기: 이미 들어 있는 D 녹음 여섯 문장을 이어 붙인 것. 바깥으로 보내는 소리는 없다 (모델은 처음 한 번 내려받는다).
# 담은 뒤에는 tools/sw.js 의 녹음 저장소 이름(wp-voice-N)을 올리고, docs/소스와라이선스.md 에 적는다.
import glob, hashlib, io, json, os, re, subprocess, sys

VOICE = 'public/voice/en'
REF = ["it's a cat.", 'i am happy.', "it's a dog.", "it's red.", "it's a ball.", "it's a rabbit."]
HAN = re.compile(r'[\uac00-\ud7a3]')
S = r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\""
key = lambda t: re.sub(r'\s+', ' ', t.strip().lower())
un = lambda t: t.replace("\\'", "'") if t else t


def ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def load():
    idx = json.load(io.open(VOICE + '/index.json', encoding='utf-8'))
    alias = json.load(io.open(VOICE + '/alias.json', encoding='utf-8'))
    return idx, alias


FLOAT = ['ball', 'rock', 'leaf', 'toy duck', 'key', 'apple', 'spoon', 'wood block', 'marble']
MAGNET = ['crayon', 'clip', 'ball', 'can', 'button', 'bottle cap', 'wood block', 'leaf', 'bolt']
TEMPLATES = [
    ([n for n in FLOAT if n not in ('rock', 'key', 'spoon', 'marble')], ['The {} floats!'], 'src/lab/Float.tsx'),
    (['rock', 'key', 'spoon', 'marble'], ['The {} sinks!', 'You took out the {}.', 'The {} is at the bottom.'], 'src/lab/Float.tsx'),
    (['clip', 'can', 'bottle cap', 'bolt'], ['The {} sticks!', 'The {} drops.'], 'src/lab/Magnet.tsx'),
    ([n for n in MAGNET if n not in ('clip', 'can', 'bottle cap', 'bolt')], ['The {} does not stick.'], 'src/lab/Magnet.tsx'),
    (['rock', 'leaf', 'apple', 'ball', 'toy duck', 'wood block', 'watermelon'], ['The {} is heavier!'], 'src/lab/Scale.tsx'),
    (['red', 'yellow', 'blue', 'circle', 'triangle', 'square', 'one dot', 'two dots', 'three dots', 'red circle', 'blue circle', 'red triangle'], ['A {} ticket! Find the same car.', 'This car is for {} tickets!'], 'src/think/Train.tsx'),
]


def has(idx, line):
    """core/voice.ts 의 recPlay 와 같은 눈으로: 그대로, 끝 문장부호를 뗀 것, 이름 + 뒷말"""
    k = key(line)
    if k in idx or re.sub(r'[!?.~]+$', '', k) in idx: return True
    m = re.match(r'^([A-Za-z]+)([,!]?) (.+)$', line.strip())
    return bool(m and m.group(1).lower() in idx and key('{n} ' + m.group(3)) in idx)


def find():
    """코드의 say('한국어', '영어')·{ ko, en }·sayEn('영어') 와 사전(en.json)에서, 녹음도 대신 할 말도 없는 영어 말.
    say 는 사전에 있으면 사전의 영어를 쓴다 (voice.ts 의 toEnglish). 변수로 넘기는 말과 끼워 넣는 말(`${…}`)은 못 본다."""
    idx, alias = load()
    en_json = json.load(io.open('src/core/en.json', encoding='utf-8'))
    ok = lambda l, guide=True: has(idx, l) or (guide and key(l) in alias and has(idx, alias[key(l)]))
    miss = {}
    def add(line, where, guide=True):
        if line and not HAN.search(line) and re.search('[A-Za-z]', line) and not ok(line, guide): miss.setdefault(line, set()).add(where)
    for f in glob.glob('src/**/*.ts*', recursive=True):
        s = io.open(f, encoding='utf-8').read(); f = f.replace('\\', '/')
        for pat in (r"\bsay\(\s*(?:%s)\s*,\s*(?:%s)" % (S, S), r"\bko:\s*(?:%s)\s*,\s*en:\s*(?:%s)" % (S, S)):
            for m in re.finditer(pat, s):
                ko, en = un(m.group(1) or m.group(2) or ''), un(m.group(3) or m.group(4) or '')
                add(en_json.get(ko.strip()) or en, f)
        for m in re.finditer(r"\bsayEn(?:More)?\(\s*(?:%s)" % S, s): add(un(m.group(1) or m.group(2)), f, False)
    # 끼워 넣는 말(`The ${t.en} floats!`)은 위에서 못 보므로 놀이마다 여기 적는다
    for names, forms, where in TEMPLATES:
        for n in names:
            for t in forms: add(t.replace('{}', n), where)
    for k, v in en_json.items():
        if v and '{' not in k and '{' not in v: add(v, 'en.json')
    return {l: sorted(v) for l, v in sorted(miss.items())}


def good(text, sec):
    """길이가 말에 맞는가. 한 낱말은 5~7초짜리 엉뚱한 소리가 자주 나온다 (12-29 에 겪음)"""
    n = len(text.split())
    stops = len(re.findall(r'[,!?.…]+(?=\s)', text))  # 말 가운데의 쉼(쉼표·문장 끝)마다 조금씩 더 길어도 된다: 하나씩 늘어놓는 말은 천천히 한다
    return (0.35 <= sec <= 1.6) if n == 1 else (0.2 * n + 0.3 <= sec <= 0.6 * n + 1.3 + 0.6 * stops)  # 자른 뒤의 길이로 잰다


def make(lines, out):
    """줄마다: 만들고 → 앱에 담길 때처럼 앞뒤를 자르고 → 받아써서 글과 같은지, 길이가 맞는지, 본보기와 같은 사람 목소리인지 본다.
    셋 다 맞는 것이 나올 때까지 씨앗을 바꿔 다시 만든다 (여덟 번까지. 그래도 없으면 가장 나은 것을 두고 _log.txt 에 까닭을 적는다 → pack 이 뺀다).
    이미 있는 wav 도 같은 눈으로 한 번 본다. 본 결과는 _ok.json 에 남겨 다시 돌리면 건너뛴다."""
    import torch, torchaudio, wave, numpy as np, importlib.util, librosa, warnings
    warnings.filterwarnings('ignore')
    from chatterbox.tts import ChatterboxTTS
    from faster_whisper import WhisperModel
    spec = importlib.util.spec_from_file_location('vcheck', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice-check.py')); vc = importlib.util.module_from_spec(spec); spec.loader.exec_module(vc)
    os.makedirs(out, exist_ok=True)
    idx, _ = load(); ff = ffmpeg(); ref = os.path.join(out, '_ref.wav')
    if not os.path.exists(ref):
        parts = []
        for i, k in enumerate(REF):
            p = os.path.join(out, f'_ref{i}.wav')
            subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', f'{VOICE}/{idx[k]}.mp3', '-af', 'apad=pad_dur=0.3', '-ar', '24000', '-ac', '1', p], check=True)
            parts.append(torchaudio.load(p)[0])
        torchaudio.save(ref, torch.cat(parts, 1), 24000)
    try:  # 다른 일이 느려지지 않게 낮은 순위로 (Windows)
        import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)
    except Exception: pass
    torch.set_num_threads(int(os.environ.get('CORES', '4')))  # PC 가 느려지지 않게 코어 넷까지만
    model = ChatterboxTTS.from_pretrained(device='cpu')
    asr = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('CORES', '4')))
    tmp = os.path.join(out, '_tmp.wav'); tmp16 = os.path.join(out, '_tmp16.wav')

    def pcm16(src):
        """앱에 담길 때와 같은 자르기를 거친 16k 소리"""
        subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-af', vc.FILTER, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', tmp16], check=True)
        with wave.open(tmp16, 'rb') as w: return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    def embed(a16): return model.ve.embeds_from_wavs([a16], sample_rate=16000)[0]
    cos = lambda a, b: float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))
    # 같은 사람 목소리인가의 잣대: 진짜 D 목소리 녹음 스무 개가 본보기와 닮은 만큼은 닮아야 한다 (가장 덜 닮은 것보다 조금 아래까지)
    ref_e = embed(librosa.load(ref, sr=16000)[0])
    real = [v for k, v in sorted(idx.items()) if not v.startswith('c') and 3 <= len(k.split()) <= 7][::97][:20]
    sims = []
    for v in real:
        subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', f'{VOICE}/{v}.mp3', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', tmp16], check=True)
        with wave.open(tmp16, 'rb') as w: sims.append(cos(ref_e, embed(np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768)))
    floor = min(sims) - 0.02
    print(f'같은 목소리 잣대: 진짜 녹음 {len(sims)}개가 본보기와 닮은 정도 {min(sims):.3f}~{max(sims):.3f} → {floor:.3f} 이상이면 통과', flush=True)

    def judge(text, src):
        """(낱말 다른 수, 길이 안 맞음, 목소리 모자람, 초, 들린 말, 닮은 정도)"""
        a = pcm16(src); sec = len(a) / 16000
        # 낱말 하나짜리는 앞뒤에 조용한 틈을 붙여 받아쓴다 (0.5초짜리 소리만 주면 받아쓰기가 헛듣는다)
        heardin = np.concatenate([np.zeros(8000, np.float32), a, np.zeros(8000, np.float32)]) if len(text.split()) == 1 else a
        segs, _i = asr.transcribe(heardin, language='en', beam_size=5, condition_on_previous_text=False)
        heard = ' '.join(x.text.strip() for x in segs)
        d = 0 if vc.same(text, heard) else max(1, vc.dist(vc.words(text), vc.words(heard)))
        sim = cos(ref_e, embed(a)) if sec >= 0.3 else 0.0
        return (d, 0 if good(text, sec) else 1, round(max(0.0, floor - sim), 3), round(sec, 2), heard, round(sim, 3))
    okp = os.path.join(out, '_ok.json')
    seen = json.load(io.open(okp, encoding='utf-8')) if os.path.exists(okp) else {}
    log = io.open(os.path.join(out, '_log.txt'), 'a', encoding='utf-8')
    def note(text, j, seed):
        why = 'ok' if j[:3] == (0, 0, 0) else 'ASR' if j[0] else 'LEN' if j[1] else 'SIM'
        log.write(f'{why}\t{j[3]:.2f}\t{seed}\t{text}\n'); log.flush()
        seen[text] = {'ok': why == 'ok', 'why': why, 'sec': j[3], 'heard': j[4], 'sim': j[5], 'seed': seed}
        io.open(okp, 'w', encoding='utf-8').write(json.dumps(seen, ensure_ascii=False, indent=1))
        return why
    for n, text in enumerate(lines):
        to = os.path.join(out, 'c' + hashlib.sha1(key(text).encode()).hexdigest()[:11] + '.wav')
        if os.path.exists(to) and text in seen: continue
        best = None
        if os.path.exists(to):  # 앞서 만든 것: 먼저 본다. 괜찮으면 그대로 둔다
            j = judge(text, to)
            if j[:3] == (0, 0, 0): note(text, j, -1); print(n + 1, len(lines), '그대로', text[:60], flush=True); continue
            best = (j, -1); print(n + 1, len(lines), '다시', text[:50], '←', j[4][:50], j[:3], flush=True)
        for seed in range(int(os.environ.get('SEEDS', '8'))):
            torch.manual_seed(1229 + seed)
            # 앞의 넷은 늘 쓰던 A 설정, 뒤의 넷은 조금 차분하게 (낱말이 빠지는 줄은 이쪽이 잘 나온다)
            # 낱말 하나만 달랑 있는 줄(ball)은 문장처럼 적어 줘야 또렷하게 읽는다
            said = text[:1].upper() + text[1:]
            if len(said.split()) == 1 and not re.search(r'[.!?]$', said): said += '.'
            wav = model.generate(said, audio_prompt_path=ref, exaggeration=0.5, cfg_weight=0.5, temperature=0.7 if seed < 4 else 0.55 if seed < 8 else 0.8)
            torchaudio.save(tmp, wav, model.sr)
            j = judge(text, tmp)
            if best is None or j[:3] < best[0][:3]: best = (j, seed); os.replace(tmp, to)
            if j[:3] == (0, 0, 0): break
        why = note(text, best[0], best[1])
        print(n + 1, len(lines), why, f'{best[0][3]:.1f}s', f'seed{best[1]}', text[:60], '' if why == 'ok' else '← ' + best[0][4][:60], flush=True)


def pack(lines, out):
    idx, _ = load(); ff = ffmpeg(); made = 0
    cut = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
    # 길이가 말에 안 맞는 것(_log.txt 의 LEN)은 담지 않는다: 이상한 소리보다 기기 음성이 낫다
    state = {}
    lp = os.path.join(out, '_log.txt')
    if os.path.exists(lp):
        for row in io.open(lp, encoding='utf-8'):
            c = row.rstrip('\n').split('\t')
            if len(c) == 4: state[c[3]] = (c[0], c[1])
    page, skipped = [], []
    for text in lines:
        cid = 'c' + hashlib.sha1(key(text).encode()).hexdigest()[:11]; src = os.path.join(out, cid + '.wav')
        if not os.path.exists(src): continue
        if state.get(text, ('ok',))[0] != 'ok':
            # 검사를 못 넘은 줄: 앞서 담아 둔 복제 소리가 있으면 그것도 뺀다 (엉뚱하게 들리는 소리보다 기기 음성이 낫다)
            skipped.append(text)
            if idx.get(key(text)) == cid:
                del idx[key(text)]
                if os.path.exists(f'{VOICE}/{cid}.mp3'): os.remove(f'{VOICE}/{cid}.mp3')
            continue
        page.append((cid, text, state.get(text, ('', '?'))[1]))
        subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-af', f'{cut},areverse,{cut},areverse,atempo={1.04 if len(text.split()) == 1 else 1.08},loudnorm=I=-18.5:TP=-1.5:LRA=11,apad=pad_dur=0.08', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '32k', f'{VOICE}/{cid}.mp3'], check=True)
        idx[key(text)] = cid; made += 1
    io.open(VOICE + '/index.json', 'w', encoding='utf-8').write(json.dumps(idx, ensure_ascii=False))
    # 들어 보는 쪽지: 저장소를 받은 PC 에서 두 번 눌러 연다 (올리는 파일이 아니다)
    esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;')
    rows = ''.join(f'<tr><td>{i + 1}</td><td>{esc(t)}</td><td>{sec}s</td><td><audio controls preload="none" src="../public/voice/en/{cid}.mp3"></audio></td></tr>' for i, (cid, t, sec) in enumerate(page))
    refs = ''.join(f'<p>{esc(k)} <audio controls preload="none" src="../public/voice/en/{idx[k]}.mp3"></audio></p>' for k in REF)
    io.open('docs/새목소리_들어보기.html', 'w', encoding='utf-8').write(f'<!doctype html><meta charset="utf-8"><title>새 목소리 들어 보기</title><style>body{{font:16px sans-serif;margin:24px}}td{{padding:4px 10px;border-bottom:1px solid #eee}}audio{{height:32px}}</style><h1>새로 만든 목소리 {len(page)}줄</h1><p>D 목소리를 본보기로 같은 목소리를 만든 것입니다. 이상한 줄은 번호를 알려 주세요.</p><h2>본보기 (D 목소리 원본)</h2>{refs}<h2>새로 만든 것</h2><table>{rows}</table>')
    print(f'담은 것 {made}개, 목록 {len(idx)}개, 길이가 안 맞아 뺀 것 {len(skipped)}개')
    for t in skipped: print('  뺌:', t)


if __name__ == '__main__':
    cmd, path = sys.argv[1], sys.argv[2]
    if cmd == 'list':
        m = find(); io.open(path, 'w', encoding='utf-8').write(json.dumps(m, ensure_ascii=False, indent=1))
        print(f'녹음이 없는 말 {len(m)}줄, 낱말 {sum(len(l.split()) for l in m)}개 → {path}')
    else:
        lines = list(json.load(io.open(path, encoding='utf-8')))
        (make if cmd == 'make' else pack)(lines, sys.argv[3])
