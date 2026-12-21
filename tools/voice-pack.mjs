// 영어 녹음 담기: node tools/voice-pack.mjs <만든 폴더(…/output/kokoro/audio/en)> [ffmpeg 경로]
// 음성 생성 패키지가 만든 mp3 를 앞뒤 조용한 곳을 잘라 내고 가볍게(32kbps, 한 소리길) 다시 담아 public/voice/en 에 넣고,
// 앱이 읽는 목록(index.json: 소문자로 바꾼 영어 문장 → 파일 이름)을 쓴다. 이미 담은 것은 건너뛴다.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
const [from, ffmpeg = 'ffmpeg', tempo = '0.85', pitch = '1.08'] = process.argv.slice(2), PITCH = `asetrate=${Math.round(24000 * pitch)},aresample=24000,atempo=${(tempo / pitch).toFixed(4)}` // pitch: 목소리 높이 (1 = 그대로, 클수록 높고 어린 목소리). // tempo: 말 빠르기 (1 = 만든 그대로, 작을수록 천천히. 높낮이는 그대로). 빠르기를 바꾸면 public/voice/en 의 mp3 를 지우고 다시 담는다
if (!from) throw Error('만든 폴더를 알려 주세요')
const out = 'public/voice/en', m = JSON.parse(readFileSync(path.join(from, 'manifest.json'), 'utf8')), key = (t) => t.trim().toLowerCase().replace(/\s+/g, ' ')
mkdirSync(out, { recursive: true })
const index = {}; let made = 0, bytes = 0
for (const a of m.assets) {
  const src = path.join(from, a.path); if (!existsSync(src)) continue
  const to = path.join(out, a.id + '.mp3')
  if (!existsSync(to) || statSync(to).mtimeMs < statSync(src).mtimeMs) {
    // 앞의 조용한 곳을 자르고, 뒤집어서 뒤의 조용한 곳도 자른 뒤 끝에 아주 짧은 여유를 둔다
    const cut = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
    const r = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-af', `${cut},areverse,${cut},areverse,${PITCH},apad=pad_dur=0.08`, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '32k', to], { encoding: 'utf8' })
    if (r.status !== 0) { console.error('✗', a.text, r.stderr); continue }
    made++
  }
  index[key(a.text)] = a.id; bytes += statSync(to).size
}
// 목록에 없는 옛 파일은 치운다
const keep = new Set(Object.values(index).map((i) => i + '.mp3'))
for (const f of readdirSync(out)) if (f.endsWith('.mp3') && !keep.has(f)) rmSync(path.join(out, f))
writeFileSync(path.join(out, 'index.json'), JSON.stringify(index))
console.log(`문장 ${Object.keys(index).length}개, 새로 담은 것 ${made}개, 모두 ${(bytes / 1048576).toFixed(1)}MB`)
