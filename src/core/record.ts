// 목소리 이름표. 아이가 말한 이름을 짧게 녹음해 이 기기에만 둔다 (사진 칸에 "v:이름표" 로).
// 앞뒤의 빈 소리를 자르고 크기를 고르게 맞춘 뒤, 어느 기기에서나 들리는 WAV 로 담는다.
import * as db from './db'
import { hold } from './audio'
import { hush, say, talk } from './voice'
import { save } from './store'

const RATE = 22050
// 소리를 꺼도 녹음은 되어야 해서 놀이 소리와 따로 연다. 화면을 누른 순간 깨워야 브라우저가 허락한다
let ctx: AudioContext | null = null
const ear = () => { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); return ctx }
export const canRecord = () => save().set.mic && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'
export interface Rec { stop: () => Promise<Blob | null>; /** 0~1, 지금 목소리 크기 */ level: () => number }

export async function startRec(): Promise<Rec> {
  hush(); clip?.stop(); const c = ear()
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
  // 마이크에 음악이 들어가지 않게 잠깐 조용히
  hold.music = true
  const r = new MediaRecorder(stream), parts: Blob[] = [], an = c.createAnalyser(), src = c.createMediaStreamSource(stream), buf = new Float32Array(512)
  an.fftSize = 512; src.connect(an)
  r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
  r.start()
  let over: Promise<Blob | null> | null = null
  return {
    level: () => { an.getFloatTimeDomainData(buf); return Math.min(1, Math.max(...buf.map(Math.abs)) * 3) },
    stop: () => (over ??= new Promise((ok) => {
      r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); src.disconnect(); hold.music = false; void tidy(new Blob(parts, { type: r.mimeType })).then(ok, () => ok(null)) }
      r.stop()
    })),
  }
}
/** 빈 소리 자르기 + 크기 맞추기. 아무 말도 없었으면 null */
async function tidy(b: Blob): Promise<Blob | null> {
  const a = await ear().decodeAudioData(await b.arrayBuffer()), d = a.getChannelData(0), win = Math.floor(a.sampleRate * 0.02)
  let top = 0; const loud: number[] = []
  for (let i = 0; i + win < d.length; i += win) { let m = 0; for (let k = i; k < i + win; k++) m = Math.max(m, Math.abs(d[k])); loud.push(m); top = Math.max(top, m) }
  if (top < 0.012) return null
  const gate = Math.max(0.01, top * 0.1), from = Math.max(0, loud.findIndex((m) => m > gate) * win - a.sampleRate * 0.08), to = Math.min(d.length, (loud.length - [...loud].reverse().findIndex((m) => m > gate)) * win + a.sampleRate * 0.15)
  const n = Math.floor(((to - from) / a.sampleRate) * RATE), k = a.sampleRate / RATE, gain = Math.min(12, 0.85 / top), o = new DataView(new ArrayBuffer(44 + n * 2)), str = (p: number, s: string) => [...s].forEach((x, i) => o.setUint8(p + i, x.charCodeAt(0)))
  str(0, 'RIFF'); o.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); o.setUint32(16, 16, true); o.setUint16(20, 1, true); o.setUint16(22, 1, true); o.setUint32(24, RATE, true); o.setUint32(28, RATE * 2, true); o.setUint16(32, 2, true); o.setUint16(34, 16, true); str(36, 'data'); o.setUint32(40, n * 2, true)
  for (let i = 0; i < n; i++) {
    // 잘게 나눈 만큼 평균 (쇳소리가 덜 난다)
    const s = Math.floor(from + i * k), e = Math.max(s + 1, Math.floor(from + (i + 1) * k)); let v = 0
    for (let j = s; j < e; j++) v += d[j] ?? 0
    const edge = Math.min(1, i / 200, (n - i) / 400)
    o.setInt16(44 + i * 2, Math.max(-1, Math.min(1, (v / (e - s)) * gain * edge)) * 32767, true)
  }
  return new Blob([o.buffer], { type: 'audio/wav' })
}

export const keepVoice = (id: string, b: Blob) => db.put('photo', 'v:' + id, b)
export const dropVoice = (id: string) => db.del('photo', 'v:' + id)
let clip: AudioBufferSourceNode | null = null, turn = 0
/** 녹음한 이름을 들려준다 */
export async function playVoice(id: string) {
  const me = ++turn, c = ear(), b = await db.get<Blob>('photo', 'v:' + id); if (!b || me !== turn) return
  const a = await c.decodeAudioData(await b.arrayBuffer()); if (me !== turn) return
  clip?.stop(); clip = c.createBufferSource(); clip.buffer = a; clip.connect(c.destination); clip.start()
}
/** 이름이 들어가는 인사. 녹음이 있으면 앞말 뒤에 아이 목소리를 붙이고, 없으면 평소처럼 */
export function sayName(it: { id: string; rec?: number } | undefined, before: string, plain: string, en?: string) {
  if (!it?.rec) return say(plain, en)
  if (!save().set.voice) return
  ear(); let done = false, me = 0; const go = () => { if (!done && (!me || me === talk())) { done = true; void playVoice(it.id) } }
  if (!before) return go()
  say(before, undefined, go); me = talk(); setTimeout(go, 2600)
}
