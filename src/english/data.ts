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
export const VISIT: Record<string, Room> = { L01D01: 'pets', L01D02: 'garden', L01D03: 'art', L01D05: 'salon', L01D06: 'cook', L01D07: 'blocks', L01D09: 'home', L01D10: 'salon', L01D12: 'pets', L01D13: 'village' }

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

/** 하루의 놀이 차례. 배우는 날: 지난 낱말 한두 개 → 새 낱말 셋 만나기 → 듣고 누르기 → 바구니 → 문장 → 마무리 */
export function stepsOf(d: Day, e: English): Step[] {
  if (d.kind === 'project') return [{ k: 'book' }, { k: 'end' }]
  if (d.kind === 'review') { const pool = d.reviewWordIds ?? [], pick = mix(pool).slice(0, 6); return [...pick.map((w) => ({ k: 'tap', w, opts: others(w, pool) }) as Step), { k: 'basket', w: mix(pool).slice(0, 4) }, { k: 'end' }] }
  // 지난 낱말 가운데 혼자 고른 적이 적은 것부터 두 개 (없으면 건너뛴다)
  const old = Object.keys(e.words).filter((w) => PICS[w] && !d.wordIds.includes(w)).sort((a, b) => e.words[a].solo - e.words[b].solo || e.words[a].at - e.words[b].at)
  const warm = old.slice(0, 2).map((w) => ({ k: 'tap', w, opts: others(w, old.length > 2 ? old : [...old, ...d.wordIds]) }) as Step)
  const s = d.modelSentence, target = s ? d.wordIds.find((w) => new RegExp(`\\b${WORDS[w].text}`, 'i').test(s)) : undefined
  return [...warm, { k: 'meet', w: d.wordIds }, ...mix(d.wordIds).map((w) => ({ k: 'tap', w, opts: others(w, d.wordIds) }) as Step), { k: 'basket', w: mix(d.wordIds) },
    ...(s && target ? [{ k: 'phrase', s, w: target, opts: mix(d.wordIds) } as Step] : []), { k: 'end' }]
}
/** 다음에 하면 좋은 날: 아직 안 해 본 첫날 (다 했으면 없음). 날짜와 상관없고, 쉬어도 그대로다 */
export const nextDay = (e: English) => LEVELS.flatMap((l) => l.days).find((d) => !e.done[d.id])
