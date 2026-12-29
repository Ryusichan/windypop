import { create } from 'zustand'
import * as db from './db'
import type { Doll, Pet, Photo, PhotoKind, Save, Trash } from './types'

const VERSION = 24 // 24: 살롱 '나만의 무대'의 마지막 공연(salon.show). 없으면 아직 안 꾸민 것이라 옮길 것이 없다. 23: 공 굴리기 '내 코스'(run). 없으면 아직 안 만든 것이라 옮길 것이 없다. 22: 안내하는 말이 기기 언어를 따른다(set.auto). 예전 저장은 모두 '기기 언어'로 옮긴다 (보호자 결정 2026-12-28: 앱은 기기 언어에 맞춘다). 21: 정원 관찰 도감(field), 없으면 아직 안 넣은 것이라 옮길 것이 없다. 20: 이야기책(ebooks[].story), 없으면 예전 그림책이라 옮길 것이 없다. 19: 발자국 도감(tracks)·창문 유리 색(glass), 없으면 아직 안 한 것이라 옮길 것이 없다. 18: 영어 '내 말 카드'(english.cards, 없으면 아직 만든 말이 없는 것이라 옮길 것이 없다). 17: 동물 친구의 작은 공연(pets[].show, 없으면 안 짠 것이라 옮길 것이 없다). 16: 손가락 화장 붓 크기(mk.p[].w, 없으면 보통 크기라 옮길 것이 없다). 15: 영어 그림책 표지 그림(ebooks[].mark, 없으면 첫 장 그림이라 옮길 것이 없다). 14: 영어 모험 그림책을 여러 권 둔다(ebooks). 14일째를 끝낸 저장은 고른 낱말을 첫 책으로 옮긴다. 13: 영어 모험 장면 놀이(english.made, at.m). 예전 낱말 놀이를 하다 만 자리는 비운다 (칸 번호가 서로 다르다). 12: 영어 모험 기록(english). 11: 3D 아이의 처음 머리색을 더 어둡게 (처음 색 그대로인 저장만 바꾼다). 9: 3D 아이의 색(kid). 10: 3D 아이가 치마를 입는다 (색을 새 처음 값으로). 5: 살롱 차림에 화장(mk)이 붙었다. 6: 손가락 화장(mk.p). 7: 안내를 영어로(set.english 를 켠다). 8: 섞어 말하기(set.mix, 지난 판은 꺼진 채로)
/** 정원 자리 수 */
export const BEDS = 8
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

const doll = (id: string, name: string, o: Partial<Doll>): Doll => ({
  id, name, skin: '#ffdfc9', eyes: 0, eyeColor: '#7a4a32', hair: { id: 'long', c: 'brown' }, wear: {}, makeup: [], stickers: [], nails: [{}, {}, {}, {}, {}], pose: 'stand', at: 0, ...o,
})
export const newDoll = (o: Partial<Doll> = {}) => doll(uid(), '', { at: Date.now(), wear: { dress: { id: 'sun', c: 'butter' }, shoes: { id: 'flat', c: 'pink' } }, ...o })

/** 3D 아이의 처음 색: 살결, 머리, 눈, 볼, 머리끈, 윗옷, 옷 테두리, 치마(pants 칸), 스타킹, 신발 */
export const KID = { skin: '#ffe2d0', hair: '#644434', eyes: '#5a3a2a', blush: '#ff9fb0', tie: '#ff8fb1', top: '#ffc2d1', trim: '#ffffff', pants: '#c0a6f0', legs: '#fff6f0', shoes: '#ff9fbc' }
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
  photos: [], stickers: {}, diary: [[]], trash: [], garden: Array(BEDS).fill(null), basket: {}, beads: [], ebooks: [],
  petHome: { wall: { id: 'stripe', c: 'peach' }, floor: { id: 'wood', c: 'peach' }, rug: { id: 'round', c: 'pink' }, bed: { id: 'round', c: 'lavender' }, items: [{ id: 'basket', c: 'peach' }, null, null, null, { id: 'tree', c: 'lavender' }, null] },
  salon: { looks: {}, stars: [] },
  doll: 'd1', pet: 'choco', kid: { ...KID },
  english: { done: {}, book: [], words: {} },
  set: { voice: true, sound: true, music: true, english: !deviceKorean(), mix: false, mic: false, auto: true },
})

/** 기기 언어가 한국어인가 (앱·브라우저가 알려 주는 첫 언어) */
export const deviceKorean = () => (typeof navigator === 'undefined' ? true : (navigator.languages?.[0] ?? navigator.language ?? 'ko').toLowerCase().startsWith('ko'))
/** 지난 판 저장을 지금 꼴로. 없는 칸은 새 것으로 채우고, 있는 것은 절대 버리지 않는다 */
function migrate(s: Partial<Save>): Save {
  const f = fresh()
  // 동물 네 마리는 집 안 곳곳에 자리가 정해져 있어 모자라면 채운다
  const pets = [...(s.pets ?? []), ...f.pets.filter((p) => !s.pets?.some((x) => x.id === p.id))]
  // 판 7: 보호자가 안내를 영어로 바꾸기로 했다. 지난 판의 '영어 한마디'(꺼져 있던 것)를 '영어로 말하기'로 켠다
  // 목소리 녹음은 새로 시작하는 기기에서는 꺼 둔다 (보호자가 켠다). 이미 쓰던 기기에 녹음 칸이 없으면 예전처럼 켠 채로 둔다
  const set = { ...f.set, ...(s.v && s.set && s.set.mic === undefined ? { mic: true } : {}), ...s.set, ...((s.v ?? 0) < 7 ? { english: true } : {}), ...((s.v ?? 0) < 22 ? { auto: true } : {}) }
  // 판 22: '기기 언어'가 켜져 있으면 열 때마다 기기 언어에 맞춘다 (한국어 기기 → 한국어, 그 밖 → 영어)
  if (set.auto) { set.english = !deviceKorean(); set.mix = false }
  // 판 14: 전에 만들어 읽은 그림책(고른 낱말)을 책꽂이의 첫 책으로 둔다
  const ebooks = s.ebooks ?? ((s.v ?? 0) < 14 && s.english?.done?.L01D14 && s.english.book?.length ? [{ id: uid(), cover: 'pink', pages: s.english.book.slice(0, 4), at: s.english.done.L01D14 }] : [])
  return { ...f, ...s, ebooks, pets, petHome: { ...f.petHome, ...s.petHome }, salon: { ...f.salon, ...s.salon }, english: { ...f.english, ...s.english, ...((s.v ?? 0) < 13 ? { at: undefined } : {}) }, kid: { ...f.kid, ...((s.v ?? 0) < 10 ? {} : s.kid), ...((s.v ?? 0) < 11 && s.kid?.hair === '#8a5a3c' ? { hair: f.kid.hair } : {}) }, set, v: VERSION }
}

export type Room = 'home' | 'fashion' | 'cook' | 'blocks' | 'pets' | 'album' | 'village' | 'party' | 'parent' | 'garden' | 'art' | 'salon' | 'english' | 'think' | 'lab'

interface Game {
  s: Save
  ready: boolean
  room: Room
  /** 방에 들어갈 때 넘기는 것 (예: 고칠 작품) */
  arg?: string
  /** 집의 놀이 묶음에서 고른 '처음 열 놀이' (저장하지 않는다). 방이 takeEntry() 로 한 번 읽으면 비워진다 */
  entry?: string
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
  go: (room, arg) => set({ room, arg, entry: undefined }),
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
/** 방을 열면서 그 방의 놀이 하나로 바로 들어간다 (집의 놀이 묶음 화면) */
export const goTo = (r: Room, entry: string) => useGame.setState({ room: r, arg: undefined, entry })
/** 방이 처음 열릴 때 한 번 읽는다. 읽고 나면 비워서, 뒤로 갔다 다시 열면 메뉴부터 나온다.
 *  useState 초기값에서 불러도 되게, 비우기는 그리기가 끝난 뒤에 한다 (그리는 중에 상태를 바꾸면 React 가 경고하고, 두 번 불리면 두 번째가 놓친다) */
export const takeEntry = () => { const e = useGame.getState().entry; if (e) queueMicrotask(() => { if (useGame.getState().entry === e) useGame.setState({ entry: undefined }) }); return e }
/** 읽기만 한다 (비우지 않는다) */
export const peekEntry = () => useGame.getState().entry
export const award: Game['award'] = (k) => useGame.getState().award(k)
export const save = () => useGame.getState().s

/** 이름표가 같은 것을 갈아 끼우거나, 없으면 맨 뒤에 넣는다 */
export const upsert = <T extends { id: string }>(list: T[], it: T) => (list.some((x) => x.id === it.id) ? list.map((x) => (x.id === it.id ? it : x)) : [...list, it])

/** 지운 것은 30일 동안 휴지통에 둔다 (보호자 방에서 되살린다) */
const KEEP = 30 * 864e5
const boxOf = { doll: 'dolls', dish: 'dishes', build: 'builds', photo: 'photos', beads: 'beads', ebook: 'ebooks' } as const
/** 방금 치운 것을 알린다: 바로 그 자리에서 되돌릴 수 있게 (core/Undo.tsx) */
const goneFns = new Set<(t: Trash) => void>()
export const onGone = (f: (t: Trash) => void) => { goneFns.add(f); return () => { goneFns.delete(f) } }
export function discard(kind: Trash['kind'], id: string) {
  let gone: Trash | undefined
  edit((s) => {
    const list = s[boxOf[kind]] as { id: string }[], item = list.find((x) => x.id === id)
    if (!item || (kind === 'doll' && s.dolls.length <= 1)) return
    ;(s as unknown as Record<string, unknown>)[boxOf[kind]] = list.filter((x) => x !== item)
    gone = { at: Date.now(), kind, item: item as Trash['item'] }
    s.trash = [gone, ...s.trash]
    if (kind === 'doll' && s.doll === id) s.doll = s.dolls[0].id
  })
  if (gone) goneFns.forEach((f) => f(gone!))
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
/** voice 를 켜야 아이 목소리 녹음('v:'로 시작하는 것)이 파일에 담긴다 */
export async function exportFile(voice = false) {
  const photos: Record<string, string> = {}
  for (const k of await db.keys('photo')) { if (!voice && k.startsWith('v:')) continue; const b = await db.get<Blob>('photo', k); if (b) photos[k] = await toUrl(b) }
  return new Blob([JSON.stringify({ app: 'lwh', save: save(), photos })], { type: 'application/json' })
}
let before: Save | undefined
/** 가져오기 전으로 (이번에 가져온 것만 되돌린다. 사진 그림은 그대로 둔다) */
export const undoImport = () => { if (!before) return false; useGame.setState({ s: before }); before = undefined; return true }
export async function importFile(f: File) {
  const d = JSON.parse(await f.text()) as { app?: string; save?: Save; photos?: Record<string, string> }
  if (d.app !== 'lwh' || !d.save?.dolls?.length) throw new Error('이 놀이의 파일이 아니에요')
  // 바꾸기 전의 것을 따로 남긴다 (보호자 방에서 가져오기 전으로 되돌린다)
  before = save(); await db.put('save', 'before-import', before)
  for (const [k, u] of Object.entries(d.photos ?? {})) if (u.startsWith('data:image/') || u.startsWith('data:audio/')) await db.put('photo', k, await (await fetch(u)).blob())
  useGame.setState({ s: migrate(d.save) })
}
// 시험 도구가 쓰는 창구. 모듈을 따로 불러오면 저장이 둘로 갈라진다
if (import.meta.env.DEV) (window as unknown as { files: unknown }).files = { exportFile, importFile }
