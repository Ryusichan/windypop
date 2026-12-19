import { create } from 'zustand'
import * as db from './db'
import type { Doll, Pet, Photo, PhotoKind, Save, Trash } from './types'

const VERSION = 7 // 5: 살롱 차림에 화장(mk)이 붙었다. 6: 손가락 화장(mk.p). 7: 안내를 영어로(set.english 를 켠다)
/** 정원 자리 수 */
export const BEDS = 8
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

const doll = (id: string, name: string, o: Partial<Doll>): Doll => ({
  id, name, skin: '#ffdfc9', eyes: 0, eyeColor: '#7a4a32', hair: { id: 'long', c: 'brown' }, wear: {}, makeup: [], stickers: [], nails: [{}, {}, {}, {}, {}], pose: 'stand', at: 0, ...o,
})
export const newDoll = (o: Partial<Doll> = {}) => doll(uid(), '', { at: Date.now(), wear: { dress: { id: 'sun', c: 'butter' }, shoes: { id: 'flat', c: 'pink' } }, ...o })

const pet = (id: string, name: string): Pet => ({ id, name, food: 60, clean: 60, joy: 60, love: 0, wear: {}, seen: Date.now() })

const fresh = (): Save => ({
  v: VERSION,
  dolls: [
    doll('d1', '하루', { hair: { id: 'twin', c: 'brown' }, wear: { dress: { id: 'sun', c: 'pink' }, shoes: { id: 'flat', c: 'pink' }, socks: { id: 'ankle', c: 'white' } } }),
    doll('d2', '루나', { skin: '#c98d66', eyes: 1, eyeColor: '#4a3426', hair: { id: 'puff', c: 'black' }, wear: { top: { id: 'tee', c: 'butter' }, bottom: { id: 'tutu', c: 'lavender' }, shoes: { id: 'sneaker', c: 'white' } } }),
    doll('d3', '소리', { skin: '#ffe9d9', eyes: 2, eyeColor: '#4f86b8', hair: { id: 'bob', c: 'gold' }, wear: { top: { id: 'stripe', c: 'sky' }, bottom: { id: 'overall', c: 'blue' }, shoes: { id: 'boots', c: 'butter' } } }),
  ],
  dishes: [], builds: [],
  pets: [pet('choco', '초코'), pet('gureum', '구름'), pet('nabi', '나비'), pet('hodu', '호두'), pet('cookie', '쿠키'), pet('somi', '솜이'), pet('danpung', '단풍'), pet('moka', '모카'), pet('bam', '밤이'), pet('mong', '몽이'), pet('byeol', '별이')],
  photos: [], stickers: {}, diary: [[]], trash: [], garden: Array(BEDS).fill(null), basket: {}, beads: [],
  petHome: { wall: { id: 'stripe', c: 'peach' }, floor: { id: 'wood', c: 'peach' }, rug: { id: 'round', c: 'pink' }, bed: { id: 'round', c: 'lavender' }, items: [{ id: 'basket', c: 'peach' }, null, null, null, { id: 'tree', c: 'lavender' }, null] },
  salon: { looks: {}, stars: [] },
  doll: 'd1', pet: 'choco',
  set: { voice: true, sound: true, music: true, english: true, mic: true },
})

/** 지난 판 저장을 지금 꼴로. 없는 칸은 새 것으로 채우고, 있는 것은 절대 버리지 않는다 */
function migrate(s: Partial<Save>): Save {
  const f = fresh()
  // 동물 네 마리는 집 안 곳곳에 자리가 정해져 있어 모자라면 채운다
  const pets = [...(s.pets ?? []), ...f.pets.filter((p) => !s.pets?.some((x) => x.id === p.id))]
  // 판 7: 보호자가 안내를 영어로 바꾸기로 했다. 지난 판의 '영어 한마디'(꺼져 있던 것)를 '영어로 말하기'로 켠다
  const set = { ...f.set, ...s.set, ...((s.v ?? 0) < 7 ? { english: true } : {}) }
  return { ...f, ...s, pets, petHome: { ...f.petHome, ...s.petHome }, salon: { ...f.salon, ...s.salon }, set, v: VERSION }
}

export type Room = 'home' | 'fashion' | 'cook' | 'blocks' | 'pets' | 'album' | 'village' | 'party' | 'parent' | 'garden' | 'art' | 'salon'

interface Game {
  s: Save
  ready: boolean
  room: Room
  /** 방에 들어갈 때 넘기는 것 (예: 고칠 작품) */
  arg?: string
  /** 방금 받은 스티커 (잠깐 보여 준다) */
  got?: string
  go: (room: Room, arg?: string) => void
  /** 저장할 것을 바꾼다. 복사본을 고치면 된다 */
  edit: (f: (s: Save) => void) => void
  /** 처음 해 본 일의 기념 스티커 */
  award: (k: string) => void
}

export const useGame = create<Game>((set, get) => ({
  s: fresh(), ready: false, room: 'home',
  go: (room, arg) => set({ room, arg }),
  edit: (f) => { const s = { ...get().s }; f(s); set({ s }) },
  award: (k) => {
    if (get().s.stickers[k]) return
    set({ s: { ...get().s, stickers: { ...get().s.stickers, [k]: Date.now() } }, got: k })
    setTimeout(() => { if (get().got === k) set({ got: undefined }) }, 3200)
  },
}))
if (import.meta.env.DEV) (window as unknown as { game: unknown }).game = useGame

export const edit: Game['edit'] = (f) => useGame.getState().edit(f)
export const go: Game['go'] = (r, a) => useGame.getState().go(r, a)
export const award: Game['award'] = (k) => useGame.getState().award(k)
export const save = () => useGame.getState().s

/** 이름표가 같은 것을 갈아 끼우거나, 없으면 맨 뒤에 넣는다 */
export const upsert = <T extends { id: string }>(list: T[], it: T) => (list.some((x) => x.id === it.id) ? list.map((x) => (x.id === it.id ? it : x)) : [...list, it])

/** 지운 것은 30일 동안 휴지통에 둔다 (보호자 방에서 되살린다) */
const KEEP = 30 * 864e5
const boxOf = { doll: 'dolls', dish: 'dishes', build: 'builds', photo: 'photos', beads: 'beads' } as const
export function discard(kind: Trash['kind'], id: string) {
  edit((s) => {
    const list = s[boxOf[kind]] as { id: string }[], item = list.find((x) => x.id === id)
    if (!item || (kind === 'doll' && s.dolls.length <= 1)) return
    ;(s as unknown as Record<string, unknown>)[boxOf[kind]] = list.filter((x) => x !== item)
    s.trash = [{ at: Date.now(), kind, item: item as Trash['item'] }, ...s.trash]
    if (kind === 'doll' && s.doll === id) s.doll = s.dolls[0].id
  })
}
export function restore(t: Trash) {
  edit((s) => {
    s.trash = s.trash.filter((x) => x !== t)
    ;(s as unknown as Record<string, unknown>)[boxOf[t.kind]] = upsert(s[boxOf[t.kind]] as { id: string }[], t.item)
  })
}

/** 사진을 남긴다. 그림은 따로 담고, 저장에는 이름표만 */
export async function keepPhoto(kind: PhotoKind, jpeg: Blob, of?: string) {
  const p: Photo = { id: uid(), kind, at: Date.now(), of }
  await db.put('photo', p.id, jpeg)
  edit((s) => { s.photos = [p, ...s.photos] })
  return p
}

/** 정원 바구니에 넣고(+) 꺼낸다(-) */
export const basket = (k: string, n: number) => edit((s) => { const left = (s.basket[k] ?? 0) + n, b = { ...s.basket }; if (left > 0) b[k] = left; else delete b[k]; s.basket = b })

// ---- 저절로 저장 ----
let timer = 0, dirty = false, writing: Promise<unknown> = Promise.resolve()
function write() {
  clearTimeout(timer)
  if (!dirty) return
  dirty = false
  const s = save(), day = new Date().toISOString().slice(0, 10)
  writing = writing.then(async () => {
    await db.put('save', 'now', s)
    await db.put('save', 'day-' + day, s)
  }).catch((e) => { dirty = true; console.warn('저장하지 못했어요', e) })
}
export async function loadSave() {
  try {
    const days = (await db.keys('save')).filter((k) => k.startsWith('day-')).sort()
    let s = await db.get<Save>('save', 'now')
    // 저장본이 깨졌으면 가장 새 지난 저장본으로
    for (let i = days.length - 1; i >= 0 && !s?.dolls?.length; i--) s = await db.get<Save>('save', days[i])
    if (s?.dolls?.length) {
      const m = migrate(s), old = m.trash.filter((t) => Date.now() - t.at >= KEEP)
      m.trash = m.trash.filter((t) => Date.now() - t.at < KEEP)
      for (const t of old) if (t.kind === 'doll' || t.kind === 'build') void db.del('photo', 'v:' + t.item.id)
      for (const t of old) if (t.kind === 'photo') for (const k of ['', ':f', ':p']) void db.del('photo', t.item.id + k)
      useGame.setState({ s: m })
    }
    for (const k of days.slice(0, -7)) void db.del('save', k)
    void navigator.storage?.persist?.()
  } catch (e) { console.warn('저장을 읽지 못했어요', e) }
  useGame.setState({ ready: true })
  useGame.subscribe((a, b) => { if (a.s !== b.s) { dirty = true; clearTimeout(timer); timer = window.setTimeout(write, 600) } })
  addEventListener('pagehide', write)
  document.addEventListener('visibilitychange', () => { if (document.hidden) write() })
}

// ---- 파일로 내보내기·가져오기 (보호자 방) ----
const toUrl = (b: Blob) => new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(b) })
export async function exportFile() {
  const photos: Record<string, string> = {}
  for (const k of await db.keys('photo')) { const b = await db.get<Blob>('photo', k); if (b) photos[k] = await toUrl(b) }
  return new Blob([JSON.stringify({ app: 'lwh', save: save(), photos })], { type: 'application/json' })
}
export async function importFile(f: File) {
  const d = JSON.parse(await f.text()) as { app?: string; save?: Save; photos?: Record<string, string> }
  if (d.app !== 'lwh' || !d.save?.dolls?.length) throw new Error('이 놀이의 파일이 아니에요')
  for (const [k, u] of Object.entries(d.photos ?? {})) if (u.startsWith('data:image/') || u.startsWith('data:audio/')) await db.put('photo', k, await (await fetch(u)).blob())
  useGame.setState({ s: migrate(d.save) })
}
// 시험 도구가 쓰는 창구. 모듈을 따로 불러오면 저장이 둘로 갈라진다
if (import.meta.env.DEV) (window as unknown as { files: unknown }).files = { exportFile, importFile }
