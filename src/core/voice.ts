// 안내 음성. 글을 모르는 아이를 위한 것이라 모든 방이 이걸로 말한다.
// 기기에 들어 있는 읽기 기능을 쓴다. 목소리가 없으면 조용히 넘어간다 (그림만으로도 놀 수 있다).
// 보호자가 '영어'를 켜면(처음부터 켜져 있다) 모든 안내를 영어로 말하고, 말하는 동안 화면에 자막을 띄운다.
// '섞어 말하기'는 한국어로 말한 뒤 짧은 영어 한마디를 덧붙인다 ("딸기를 올려 볼까? Strawberry!").
// 방마다 한국어로 적힌 말은 en.json 사전(한국어 문장 → 영어 문장)으로 바꾼다. 사전에 없으면 부른 곳이 준 영어를 쓴다.
import { save } from './store'
import { ANDROID, nativeHush, nativeSpeak } from './native'
import EN from './en.json'

let last: [string, string?] = [''], turn = 0
/** 몇 번째 말인지. 뒤에 이어 붙일 소리가 이미 지난 말의 것인지 가린다 */
export const talk = () => turn
// 장난감 목소리 (아이패드·맥에 들어 있는 로봇·노래·속삭임 목소리, 옛날 기계 목소리) — 고르지 않는다
const ODD = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy|hysterical)\b/i
// 사람처럼 들리는 목소리
const GOOD = /\b(samantha|ava|allison|susan|zoe|nicky|karen|moira|tessa|serena|kate|evan|yuna|jenny|aria|zira)\b/i
const score = (v: SpeechSynthesisVoice, lang: string) => {
  const n = v.name, l = v.lang.replace('_', '-'); let s = 0
  if (ODD.test(n)) s -= 100
  if (v.localService) s += 50 // 기기 안 목소리 먼저 (문장이 밖으로 나가지 않는다)
  if (/premium/i.test(n)) s += 40; else if (/enhanced|natural|neural/i.test(n)) s += 30
  if (GOOD.test(n)) s += 10
  if (l === (lang === 'en' ? 'en-US' : 'ko-KR')) s += 5
  return s
}
let best: Record<string, SpeechSynthesisVoice | undefined> = {}
if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', () => { best = {} })
/** 그 말의 가장 자연스러운 목소리: 기기 안의 프리미엄·향상된 목소리 > 사람 목소리 > 아무 목소리 (장난감 목소리는 빼고) */
function pick(lang: string) {
  if (best[lang]) return best[lang]
  const vs = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').startsWith(lang)).sort((a, b) => score(b, lang) - score(a, lang))
  return (best[lang] = vs[0])
}

// ---------------------------------------------------------------- 영어로 바꾸기
const DICT = EN as Record<string, string>
/** 이름이 낱말과 같은 것 (구름 = 구름이, 나비 = 나비, 소리 = 인형 이름, 하나 = 살롱 손님): 이름일 때는 이름으로 읽는다 */
const NAMES: Record<string, string> = { 구름: 'Gureum', 나비: 'Nabi', 소리: 'Sori', 하나: 'Hana', 루나: 'Luna', 하루: 'Haru', 초코: 'Choco', 호두: 'Hodu', 쿠키: 'Cookie', 솜이: 'Somi', 단풍: 'Danpung', 모카: 'Mocha', 밤이: 'Bami', 몽이: 'Mongi', 별이: 'Byeori' }
/** 낱말 찾기: 이름 먼저, 그다음 사전 (빈 값 = 영어에서는 안 붙는 토씨) */
const look = (t: string) => NAMES[t] ?? (t in DICT ? DICT[t] : undefined)
const esc = (t: string) => t.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')
/** 이름·음식 이름 같은 것이 끼워진 말: "{0}가 놀자고 하네!" */
// 한글 낱말이 들어 있는 틀만, 긴 것부터 ("{0}!" 같은 틀이 아무 말이나 삼키지 않게)
const PATS = Object.entries(DICT).filter(([k]) => k.includes('{0}') && /[\uac00-\ud7a3]/.test(k)).sort((a, b) => b[0].replace(/\{\d\}/g, '').length - a[0].replace(/\{\d\}/g, '').length).map(([k, v]) => [new RegExp('^' + esc(k).replace(/\\\{(\d)\\\}/g, '(.+?)') + '$'), v] as const)
const HANGUL = /[\uac00-\ud7a3\u3131-\u318e]/
/** 한글 이름을 영어 목소리가 읽을 수 있게 로마자로 (구름 → Gureum) */
export function romanize(t: string) {
  const I = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h']
  const V = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i']
  const F = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't']
  const r = t.replace(/[\uac00-\ud7a3]/g, (ch) => { const c = ch.charCodeAt(0) - 0xac00; return I[Math.floor(c / 588)] + V[Math.floor((c % 588) / 28)] + F[c % 28] })
  return r.replace(/(^|\s)([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(HANGUL, '')
}
/** 앞뒤에 이어 붙이는 조각 (" 양념!" 처럼 띄어쓰기로 시작하거나 끝나는 것) */
const GLUE = Object.entries(DICT).filter(([k]) => /[\uac00-\ud7a3]/.test(k) && !k.includes('{') && (k[0] === ' ' || k.endsWith(' '))).sort((a, b) => b[0].length - a[0].length)
const cap1 = (t: string) => t ? t[0].toUpperCase() + t.slice(1) : t
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** 낱말 하나: 사전 → 붙은 토씨를 떼고 사전 → 로마자 */
function word(t: string): string {
  t = t.trim(); if (!HANGUL.test(t)) return t
  const day = t.match(/^(\d+)월 (\d+)일$/); if (day) return `${MONTHS[+day[1] - 1] ?? ''} ${day[2]}`.trim() // 사진첩의 날짜: 12월 24일 → December 24
  const w = look(t); if (w !== undefined) return w
  const bare = t.replace(/(이가|이야|이랑|이도|이를|이는|이|가|야|아|도|랑|를|을|은|는|와|과)$/, '')
  return look(bare) ?? romanize(bare)
}
/** 한국어 안내를 영어로. 못 바꾸면 null */
export function toEnglish(ko: string, en?: string, quiet = false): string | null {
  const t = ko.trim()
  if (!t) return null
  if (!HANGUL.test(t)) return t
  if (DICT[t]) return DICT[t]
  for (const [re, v] of PATS) { const m = t.match(re); if (m) return cap1(v.replace(/\{(\d)\}/g, (_, i) => word(m[+i + 1]))) }
  // 이어 붙인 말: "빨강" + " 양념!", "안녕! 나는 " + 이름
  for (const [k, v] of GLUE) {
    if (k[0] === ' ' && t.endsWith(k.trim()) && t.length > k.trim().length) return cap1(word(t.slice(0, -k.trim().length)) + v)
    if (k.endsWith(' ') && t.startsWith(k.trim()) && t.length > k.trim().length) return v + word(t.slice(k.trim().length))
  }
  // 문장 여럿: 하나씩
  const parts = t.split(/(?<=[!?.~])\s+/)
  if (parts.length > 1) { const tr = parts.map((x) => toEnglish(x, undefined, true)); if (tr.every(Boolean)) return tr.join(' ') }
  // "딸기!" 처럼 낱말 + 느낌표
  const m = t.match(/^(.+?)([!?.~]*)$/)
  const one = m ? look(m[1]) : undefined
  if (m && one) return one[0].toUpperCase() + one.slice(1) + (m[2] || '!')
  if (en) return en
  // 짧은 이음말 ("빨강 양념!"): 낱말마다
  const ws = m ? m[1].split(/\s+/) : []
  if (m && ws.length <= 3 && ws.every((w) => DICT[w])) { const s = ws.map((w) => DICT[w]).join(' '); return s[0].toUpperCase() + s.slice(1) + (m[2] || '!') }
  // 문장을 나눠 찾아보는 중(quiet)에는 알리지 않는다: 통째로 준 영어가 있으면 그것을 쓰기 때문이다. 여기 뜨는 말은 영어 모드에서 정말 아무 말도 안 나오는 말이다
  if (import.meta.env.DEV && !quiet) console.warn('[영어 없음]', ko)
  return null
}

// tools/audit-en.mjs 가 코드의 안내 말을 한꺼번에 물어본다 (개발 때만)
if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as { toEnglish: unknown }).toEnglish = (ko: string) => toEnglish(ko, undefined, true)

// ---------------------------------------------------------------- 자막
type Cap = { t: string; n: number; ms: number }
let cap: Cap = { t: '', n: 0, ms: 0 }
const subs = new Set<(c: Cap) => void>()
let capAt = 0
function caption(t: string) { cap = { t, n: cap.n + 1, ms: Math.max(3500, t.length * 90 + 1500) }; capAt = Date.now(); subs.forEach((f) => f(cap)) }
/** 방금 시작한 말이 끝나려면 대강 몇 ms 남았나 (글자 수로 어림, 많아야 2.5초). 스티커 안내가 칭찬을 끊지 않게 기다릴 때 쓴다 */
export const talking = () => (cap.t ? Math.max(0, Math.min(2500, capAt + cap.t.length * 120 + 300 - Date.now())) : 0)
/** 자막 받기 (core/Caption.tsx) */
export const onCaption = (f: (c: Cap) => void) => { subs.add(f); return () => { subs.delete(f) } }
export const english = () => save().set.english

/** 섞어 말할 때 덧붙일 짧은 영어 (네 낱말까지). 부른 곳이 준 짧은 영어를 먼저 쓴다 */
function tail(ko: string, en?: string) {
  const short = (t?: string | null) => (t && !HANGUL.test(t) && t.trim().split(/\s+/).length <= 4 ? t.trim() : '')
  return short(en) || short(DICT[ko.trim()])
}
function utter(line: string, lang: 'ko' | 'en') {
  const v = pick(lang), u = new SpeechSynthesisUtterance(line)
  if (!v && speechSynthesis.getVoices().length) return null
  if (v) u.voice = v
  u.lang = lang === 'ko' ? 'ko-KR' : 'en-US'
  // 영어는 사람 목소리 그대로에 가깝게 (높이를 많이 올리면 기계처럼 들린다), 아이가 알아듣게 조금 천천히
  u.pitch = lang === 'en' ? 1.05 : 1.25; u.rate = lang === 'en' ? 0.8 : 0.95
  return u
}
// ---------------------------------------------------------------- 녹음된 영어 목소리
// public/voice/en 에 미리 만들어 둔 영어 녹음이 있으면 기기 목소리 대신 그것을 튼다 (만드는 법: tools/voice-pack.mjs, 출처: docs/소스와라이선스.md).
// 목록(index.json: 영어 문장 → 파일)에 없는 말, 아직 소리를 낼 수 없는 때(첫 손길 전), 파일을 못 받은 때는 기기 목소리로 말한다.
const VOICE = import.meta.env.BASE_URL + 'voice/en/'
/** 녹음이 없는 안내 말 → 뜻이 비슷한, 녹음이 있는 말 (tools/voice-alias.py 가 쓴다) */
let ALIAS: Record<string, string> = {}
let REC: Record<string, string> | null = null, vctx: AudioContext | null = null, recTurn = 0, recNow: AudioBufferSourceNode | null = null
const recBuf = new Map<string, Promise<AudioBuffer>>()
const recKey = (t: string) => t.trim().toLowerCase().replace(/\s+/g, ' ')
if (typeof window !== 'undefined') {
  void fetch(VOICE + 'index.json').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && typeof j === 'object') REC = j }).catch(() => {})
  void fetch(VOICE + 'alias.json').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && typeof j === 'object') ALIAS = j }).catch(() => {})
  // 소리는 손이 닿은 뒤에야 낼 수 있다 (효과음과 따로: 효과음을 꺼도 안내 음성은 나온다)
  const wake = () => { try { vctx ??= new (window.AudioContext || (window as any).webkitAudioContext)(); if (vctx.state !== 'running') void vctx.resume() } catch { /* 소리 없는 기기 */ } }
  for (const e of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(e, wake, { capture: true, passive: true })
}
function recLoad(f: string) {
  let b = recBuf.get(f)
  if (!b) { b = fetch(VOICE + f + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('no voice')))).then((a) => vctx!.decodeAudioData(a)); recBuf.set(f, b); b.catch(() => recBuf.delete(f)); if (recBuf.size > 60) recBuf.delete(recBuf.keys().next().value as string) }
  return b
}
const recStop = () => { recTurn++; const s = recNow; recNow = null; try { s?.stop() } catch { /* 이미 끝남 */ } }
/** 이름으로 시작하는 말("Mimi wants some too!", "Mimi, come here!")은 문장마다 따로 녹음하지 않는다 (보호자 요청, 2026-12-29).
 *  이름 녹음("mimi")과 뒷말 녹음("{n} wants some too!")을 사람이 말하듯 숨 한 번 두고 이어 튼다. 쉼표·느낌표 뒤는 조금 더 쉰다.
 *  돌려주는 것: [이름 파일, 뒷말 파일, 사이에 쉴 초] */
function recParts(line: string): [string, string, number] | null {
  const m = /^([A-Za-z]+)([,!]?) (.+)$/.exec(line.trim()); if (!m || !REC) return null
  const a = REC[m[1].toLowerCase()], b = REC[recKey('{n} ' + m[3])]
  return a && b ? [a, b, m[2] ? 0.22 : 0.06] : null
}
/** 안내하는 말에 녹음이 없으면, 뜻이 비슷한 녹음된 말로 바꿔 말한다 (자막도 그 말로). 녹음이 있거나 이름 + 뒷말로 되면 그대로 둔다.
 *  배울 영어(sayEn)에는 쓰지 않는다: 들려주는 말이 달라지면 배우는 말이 달라진다 */
function swap(line: string) {
  if (!REC) return line
  const k = recKey(line), to = ALIAS[k]
  return to && !REC[k] && !REC[k.replace(/[!?.~]+$/, '')] && !recParts(line) && REC[recKey(to)] ? to : line
}
/** 녹음이 있으면 틀고 true. 못 틀게 되면 miss 를 부른다 */
function recPlay(line: string, done: (() => void) | undefined, miss: () => void) {
  // 낱말에 느낌표만 붙인 말("Strawberry!")은 낱말 녹음을 쓴다
  const k = recKey(line), f = REC?.[k] ?? REC?.[k.replace(/[!?.~]+$/, '')], c = vctx
  const two = f ? null : recParts(line)
  if ((!f && !two) || !c || c.state !== 'running') return false
  const n = ++recTurn
  Promise.all(f ? [recLoad(f)] : [recLoad(two![0]), recLoad(two![1])]).then((bufs) => {
    if (n !== recTurn) return
    // 이어 틀 때는 앞 소리가 끝나는 때에 맞춰 뒷소리를 미리 걸어 둔다 (끊김 없이)
    let at = c.currentTime, last: AudioBufferSourceNode | null = null
    const all = bufs.map((buf) => { const s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); s.start(at); at += buf.duration + (two?.[2] ?? 0); last = s; return s })
    const stopAll = { stop: () => all.forEach((s) => { try { s.stop() } catch { /* 이미 끝남 */ } }) } as unknown as AudioBufferSourceNode
    last!.onended = () => { if (recNow === stopAll) { recNow = null; done?.() } }
    recNow = stopAll
  }).catch(() => { if (n === recTurn) miss() })
  return true
}
/** 지금 영어 녹음으로 말하는 중인가 (시험용) */
export const recorded = () => !!recNow

/** 말한다. 앞말은 끊는다. 영어가 켜져 있으면 영어로만, 섞어 말하기면 한국어 뒤에 짧은 영어를 덧붙인다 (en 은 사전에 없을 때 쓸 영어). done 은 말이 끝났을 때 (말이 안 나오는 기기에서는 바로) */
export function say(ko: string, en?: string, done?: () => void) {
  const same = last[0] === ko
  last = [ko, en]; lastEn = null; turn++
  const set = save().set, lang = set.english ? 'en' : 'ko'
  const en0 = lang === 'en' ? toEnglish(ko, en) : null, line = lang === 'en' ? (en0 && set.voice ? swap(en0) : en0) : ko
  // 개발 중에는 한국어로 놀 때도 영어가 있는지 본다 (시험은 한국어로 돌아서, 영어가 빠진 말을 여기서 잡는다)
  if (import.meta.env.DEV && lang === 'ko') toEnglish(ko, en)
  // 같은 말을 또 할 때는 영어를 다시 붙이지 않는다 (말이 길어지지 않게)
  const more = lang === 'ko' && set.mix && !same ? tail(ko, en) : ''
  if (line) caption(more ? `${line}  ${more}` : line)
  recStop()
  const tts = 'speechSynthesis' in window
  if (tts) speechSynthesis.cancel()
  nativeHush()
  if (!set.voice || !line) return done?.()
  const speak = () => {
    // 안드로이드 앱: 웹 화면에 읽기 목소리가 없어 기기의 읽기 기능을 쓴다
    if (ANDROID) return void nativeSpeak(more ? [[line, lang], [more, 'en']] : [[line, lang]], done)
    if (!tts) return done?.()
    const u = utter(line, lang), u2 = more ? utter(more, 'en') : null
    if (!u) return done?.()
    if (done) (u2 ?? u).onend = done
    speechSynthesis.speak(u)
    if (u2) speechSynthesis.speak(u2)
  }
  // 영어는 녹음된 목소리를 먼저 찾는다
  if (lang === 'en' && recPlay(line, done, speak)) return
  speak()
}
let lastEn: string | null = null
/** 영어 낱말·문장을 언제나 영어로 들려준다 (영어 모험). 안내하는 말이 한국어여도 이것은 영어로 말하고 자막도 영어 그대로 띄운다 */
export function sayEn(line: string, done?: () => void) {
  lastEn = line; turn++
  caption(line); recStop()
  const tts = 'speechSynthesis' in window
  if (tts) speechSynthesis.cancel()
  nativeHush()
  if (!save().set.voice) return done?.()
  const speak = () => { if (ANDROID) return void nativeSpeak([[line, 'en']], done); if (!tts) return done?.(); const u = utter(line, 'en'); if (!u) return done?.(); if (done) u.onend = done; speechSynthesis.speak(u) }
  if (recPlay(line, done, speak)) return
  speak()
}
/** 자유 놀이에 곁들이는 영어 한마디 (v3): 안내하는 말이 영어이거나 '섞어서'일 때만 들려준다.
 *  한국어로만 노는 아이의 자유 놀이에 영어를 억지로 붙이지 않는다. 영어 모험과 '놀러 가기'는 sayEn 을 그대로 쓴다 */
export const sayEnMore = (line: string, done?: () => void) => { const s = save().set; if (s.english || s.mix) sayEn(line, done); else done?.() }
export const again = () => (lastEn ? sayEn(lastEn) : say(...last))
export const lastLine = () => last[0]
export const hush = () => { recStop(); if ('speechSynthesis' in window) speechSynthesis.cancel(); nativeHush(); caption('') }

/** 받침이 있는 이름은 "구름이"처럼 부른다 (뒤에 가·랑·를·도·야 가 자연스럽게 붙는다) */
const closed = (n: string) => { const c = n.charCodeAt(n.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0 }
export const named = (n: string) => (closed(n) ? n + '이' : n)
/** 부를 때: 초코야, 구름아 */
export const hey = (n: string) => n + (closed(n) ? '아' : '야')
