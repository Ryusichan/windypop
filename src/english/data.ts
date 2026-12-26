// 영어 모험의 배울 것. curriculum.json(10단계 140일, 낱말 300개의 초안)을 읽어 하루의 놀이 차례를 만든다.
// 그림(pics.tsx)이 다 있는 단계만 연다. 지금은 1단계(14일, 낱말 30개).
import CUR from './curriculum.json'
import type { English } from '../core/types'
import type { Room } from '../core/store'
import { PICS } from './pics'

export interface Word { id: string; text: string; meaningKo: string }
export interface Day { id: string; day: number; kind: 'learn' | 'review' | 'project'; topicKo: string; wordIds: string[]; reviewWordIds?: string[]; modelSentence?: string }
export interface Level { id: string; order: number; titleKo: string; titleEn: string; days: Day[] }

const cur = CUR as unknown as { words: Word[]; levels: Level[] }
export const WORDS: Record<string, Word> = Object.fromEntries(cur.words.map((w) => [w.id, w]))
export const TOTAL = cur.words.length
const wordsOf = (d: Day) => [...d.wordIds, ...(d.reviewWordIds ?? [])]
/** 그림이 다 있어 놀 수 있는 단계 */
export const LEVELS = cur.levels.filter((l) => l.days.every((d) => wordsOf(d).every((w) => PICS[w])))
export const dayOf = (id: string) => LEVELS.flatMap((l) => l.days).find((d) => d.id === id)

/** 들려줄 때: 낱말은 첫 글자를 크게, 느낌표를 붙인다 (녹음 목록은 낱말만으로도 찾는다) */
export const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
export const shout = (id: string) => cap(WORDS[id].text) + '!'
const AN = /^[aeiou]/
/** 낱말이 든 짧은 문장 (그림책·마무리). 사물은 It's a …, 색은 It's …, 수·움직임·인사는 낱말 그대로 */
const KIND: Record<string, string[]> = { thing: ['apple', 'ball', 'cat', 'dog', 'rabbit', 'bird', 'book', 'cup', 'bag', 'hat', 'shoe', 'dress', 'door', 'window', 'bed', 'table', 'chair', 'lamp', 'pencil', 'crayon', 'banana', 'orange', 'strawberry', 'carrot', 'tomato', 'egg', 'cake', 'cookie', 'sandwich', 'bowl', 'plate', 'spoon', 'fork', 'pan', 'oven', 'puppy', 'kitten', 'unicorn', 'fox', 'horse', 'duck', 'fish', 'turtle', 'butterfly', 'tail', 'paw', 'wing', 'ear', 'nose', 'mouth', 'head', 'eye', 'hand', 'shirt', 'skirt', 'coat', 'crown', 'necklace', 'lipstick', 'comb', 'ribbon', 'circle', 'square', 'triangle', 'star', 'heart', 'flower', 'house', 'castle', 'tower', 'wall', 'roof', 'gate', 'block', 'bridge', 'playground', 'slide', 'swing', 'park', 'garden', 'path', 'tree', 'leaf', 'cloud', 'seed', 'root', 'stem', 'gift', 'candle', 'balloon', 'song', 'drum', 'party', 'forest', 'river', 'mountain', 'beach', 'island', 'boat', 'train', 'bus', 'map', 'road', 'town', 'shop', 'market', 'bakery', 'farmer', 'chef', 'artist', 'doctor', 'firefighter', 'driver', 'lemon', 'grape', 'peach', 'picnic', 'basket', 'blanket'], color: ['red', 'blue', 'yellow', 'green', 'pink', 'white', 'purple', 'black', 'brown', 'gray', 'gold', 'silver'],
  /** 셀 수 없는 먹을 것: It's milk. */ stuff: ['milk', 'water', 'juice', 'bread', 'cheese', 'rice', 'soup', 'corn', 'ice_cream', 'grass', 'rain', 'snow', 'wind', 'breakfast', 'lunch', 'dinner', 'music'] }
export const phrase = (id: string) => { const t = WORDS[id].text; return KIND.thing.includes(id) ? `It's ${AN.test(t) ? 'an' : 'a'} ${t}.` : KIND.color.includes(id) || KIND.stuff.includes(id) ? `It's ${t}.` : cap(t) + '!' }

/** 그날 놀고 나서 가 볼 방 (영어로 들은 것을 진짜 놀이에서 만난다). 가지 않아도 된다 */
export const VISIT: Record<string, Room> = { L01D01: 'pets', L01D02: 'garden', L01D03: 'art', L01D05: 'salon', L01D06: 'cook', L01D07: 'blocks', L01D09: 'home', L01D10: 'salon', L01D12: 'pets', L01D13: 'village', L02D01: 'blocks', L02D03: 'blocks', L02D05: 'blocks', L03D01: 'cook', L03D02: 'cook', L03D06: 'cook', L04D01: 'pets', L04D09: 'pets', L04D12: 'pets', L04D13: 'pets', L05D01: 'fashion', L05D02: 'fashion', L05D03: 'salon', L05D05: 'fashion', L05D06: 'art', L05D07: 'art', L05D09: 'blocks', L05D10: 'cook', L05D12: 'art', L06D02: 'blocks', L06D03: 'blocks', L06D05: 'blocks', L06D07: 'blocks', L07D07: 'garden', L07D10: 'pets', L08D02: 'party', L08D03: 'party', L08D13: 'village' }

export type Step =
  | { k: 'meet'; w: string[] }
  /** 듣고 그림 누르기 */
  | { k: 'tap'; w: string; opts: string[] }
  /** 들은 것을 바구니에 담기 */
  | { k: 'basket'; w: string[] }
  /** 문장의 빈자리에 그림 넣기 */
  | { k: 'phrase'; s: string; w: string; opts: string[] }
  | { k: 'book' }
  | { k: 'end' }

const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
/** 같이 보여 줄 다른 그림 두 개 */
const others = (w: string, pool: string[]) => mix([w, ...mix(pool.filter((x) => x !== w)).slice(0, 2)])

/** 며칠 뒤 다시 만나기: 혼자 고른 횟수가 늘수록 다음 만남까지 1·3·7·14·30일을 둔다 (계획서의 복습 간격).
 * 날짜가 지났다고 알리거나 재촉하지 않는다. 복습 날·지난 낱말을 고를 때 차례만 앞당긴다. 저장은 바꾸지 않는다 (낱말의 at: 마지막으로 만난 때) */
const GAP = [1, 3, 7, 14, 30], DAY = 864e5
/** 간격에 견주어 얼마나 기다렸나 (1 이상이면 다시 만날 때가 되었다) */
export const waited = (r: { solo: number; at: number }, now = Date.now()) => (now - r.at) / DAY / GAP[Math.min(r.solo, GAP.length - 1)]
/** 다시 물어볼 차례: 때가 된 낱말을 먼저(오래 기다린 것부터), 나머지는 혼자 고른 적이 적은 것부터, 그다음 오래전에 만난 것부터 */
export const reviewOrder = (ws: string[], e: English['words'], now = Date.now()) => [...ws].sort((a, b) => {
  const A = waited(e[a], now), B = waited(e[b], now)
  if ((A >= 1) !== (B >= 1)) return A >= 1 ? -1 : 1
  return A >= 1 ? B - A : e[a].solo - e[b].solo || e[a].at - e[b].at
})
/** 하루의 놀이 차례. 배우는 날: 지난 낱말 한두 개 → 새 낱말 셋 만나기 → 듣고 누르기 → 바구니 → 문장 → 마무리 */
export function stepsOf(d: Day, e: English): Step[] {
  if (d.kind === 'project') return [{ k: 'book' }, { k: 'end' }]
  if (d.kind === 'review') { const pool = d.reviewWordIds ?? [], pick = mix(pool).slice(0, 6); return [...pick.map((w) => ({ k: 'tap', w, opts: others(w, pool) }) as Step), { k: 'basket', w: mix(pool).slice(0, 4) }, { k: 'end' }] }
  // 지난 낱말 두 개: 다시 만날 때가 된 것, 혼자 고른 적이 적은 것부터 (없으면 건너뛴다)
  const old = reviewOrder(Object.keys(e.words).filter((w) => PICS[w] && !d.wordIds.includes(w)), e.words)
  const warm = old.slice(0, 2).map((w) => ({ k: 'tap', w, opts: others(w, old.length > 2 ? old : [...old, ...d.wordIds]) }) as Step)
  const s = d.modelSentence, target = s ? d.wordIds.find((w) => new RegExp(`\\b${WORDS[w].text}`, 'i').test(s)) : undefined
  return [...warm, { k: 'meet', w: d.wordIds }, ...mix(d.wordIds).map((w) => ({ k: 'tap', w, opts: others(w, d.wordIds) }) as Step), { k: 'basket', w: mix(d.wordIds) },
    ...(s && target ? [{ k: 'phrase', s, w: target, opts: mix(d.wordIds) } as Step] : []), { k: 'end' }]
}
/** 다음에 하면 좋은 날: 아직 안 해 본 첫날 (다 했으면 없음). 날짜와 상관없고, 쉬어도 그대로다 */
export const nextDay = (e: English) => LEVELS.flatMap((l) => l.days).find((d) => !e.done[d.id])
