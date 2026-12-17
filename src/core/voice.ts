// 안내 음성. 글을 모르는 아이를 위한 것이라 모든 방이 이걸로 말한다.
// 기기에 들어 있는 읽기 기능을 쓴다. 한국어 목소리가 없으면 조용히 넘어간다 (그림만으로도 놀 수 있다).
import { save } from './store'

let last: [string, string?] = [''], turn = 0
/** 몇 번째 말인지. 뒤에 이어 붙일 소리가 이미 지난 말의 것인지 가린다 */
export const talk = () => turn
function pick(lang: string) {
  const vs = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').startsWith(lang))
  // 기기 안 목소리 먼저 (문장이 밖으로 나가지 않는다)
  return vs.find((v) => v.localService) ?? vs[0]
}
/** 말한다. 앞말은 끊는다. en 은 보호자가 영어를 켰을 때 뒤에 붙는다. done 은 말이 끝났을 때 (말이 안 나오는 기기에서는 바로) */
export function say(ko: string, en?: string, done?: () => void) {
  last = [ko, en]; turn++
  if (!('speechSynthesis' in window)) return done?.()
  speechSynthesis.cancel()
  const set = save().set
  if (!set.voice) return done?.()
  const speak = (t: string, lang: string) => {
    const v = pick(lang), u = new SpeechSynthesisUtterance(t)
    if (!v && speechSynthesis.getVoices().length) return lang === 'ko' ? done?.() : undefined
    if (v) u.voice = v
    u.lang = lang === 'ko' ? 'ko-KR' : 'en-US'
    u.pitch = 1.25; u.rate = 0.95
    if (lang === 'ko' && done) u.onend = done
    speechSynthesis.speak(u)
  }
  speak(ko, 'ko')
  if (en && set.english) speak(en, 'en')
}
export const again = () => say(...last)
export const lastLine = () => last[0]
export const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel() }

/** 받침이 있는 이름은 "구름이"처럼 부른다 (뒤에 가·랑·를·도·야 가 자연스럽게 붙는다) */
const closed = (n: string) => { const c = n.charCodeAt(n.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0 }
export const named = (n: string) => (closed(n) ? n + '이' : n)
/** 부를 때: 초코야, 구름아 */
export const hey = (n: string) => n + (closed(n) ? '아' : '야')
