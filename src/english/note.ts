// 영어 모험의 기록: 낱말을 들었다·골랐다 적어 둔다 (보호자 방에서 본다. 아이에게는 보여 주지 않는다)
import { edit } from '../core/store'
import { sayEn } from '../core/voice'
import { shout } from './data'

/** hear: 들었다. solo: 듣고 혼자 골랐다. help: 반짝임을 보고 함께 골랐다. use: 장면 놀이에서 고른 것 (혼자 골랐을 때만 '찾아 썼다'로 센다) */
export const note = (w: string, how: 'hear' | 'solo' | 'help', use = false) => edit((g) => {
  const was = g.english.words[w] ?? { n: 0, solo: 0, help: 0, at: 0 }
  g.english = { ...g.english, words: { ...g.english.words, [w]: { ...was, n: was.n + 1, solo: was.solo + (how === 'solo' ? 1 : 0), help: was.help + (how === 'help' ? 1 : 0), use: (was.use ?? 0) + (use && how === 'solo' ? 1 : 0), at: Date.now() } } }
})
export const hear = (w: string) => sayEn(shout(w))
/** 내 말 카드에 넣는다 (묻지 않고 저절로). 같은 문장이 이미 있으면 새로 만든 것으로 맨 앞에 올린다 */
export const keepCard = (s: string, w: string[]) => edit((g) => {
  const was = (g.english.cards ?? []).filter((c) => c.s !== s)
  g.english = { ...g.english, cards: [{ s, w, at: Date.now() }, ...was] }
})
