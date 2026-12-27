// 정원: 씨앗을 심고, 물을 주고, 자라면 딴다. 시들거나 죽는 일은 없다.
import { Suspense, lazy, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Bed, Block } from '../core/types'
import { award, basket, edit, keepPhoto, save, peekEntry, takeEntry, useGame } from '../core/store'
import { COLORS, COLOR_NAMES, hex } from '../core/colors'
import { Light, Puff, Stage3D } from '../core/three'
import { Btn, CameraIcon, CheckIcon, DragCard, RoomBar, UndoIcon } from '../core/ui'
import { Mover, type V3 } from '../core/mover'
import { Rig, Touch, rayAt, type Eye, type View } from '../core/view'
import { hey, named, say, sayEn } from '../core/voice'
import { Kid, type KidPose } from '../core/Kid'
import { sfx } from '../core/sfx'
import { Blocks } from '../blocks/World'
import { CROPS, picked } from '../blocks/plants'
import { geo, tintMat, VMAT } from '../blocks/shapes'
import { usePic } from '../blocks/pic'
import { Outdoors } from '../home/Home'
import { KINDS, PetModel, newAct } from '../pets/PetModel'
import { Frame, Plant, many, places } from './Beds'
// 영어 모험 2일(dog·rabbit·bird)에서 놀러 오면 덤불 숨바꼭질 (그때만 받아 온다)
const Peek = lazy(() => import('../english/Peek'))
const Pots = lazy(() => import('./Pots'))
const Field = lazy(() => import('./Field'))

const I = (c: ReactNode) => <svg viewBox="0 0 64 64">{c}</svg>
const CAN = I(<><path d="M18 26H44L46 54Q46 58 42 58H20Q16 58 16 54Z" fill="#7fbde6" /><path d="M17 36 4 20M2 24 10 15" stroke="#7fbde6" strokeWidth="7" strokeLinecap="round" /><path d="M44 30Q60 28 57 42 55 50 45 48" fill="none" stroke="#5aa2d2" strokeWidth="6" strokeLinecap="round" /><path d="M22 26Q22 12 32 12T42 26" fill="none" stroke="#5aa2d2" strokeWidth="6" /><rect x="15" y="23" width="32" height="7" rx="3.500" fill="#a9d8f5" /><path d="M31 37q-7 9 0 12 7-3 0-12z" fill="#fff" /></>)
const BASKET = I(<><path d="M14 30Q14 8 32 8T50 30" fill="none" stroke="#c99468" strokeWidth="6" /><circle cx="22" cy="28" r="8" fill="#f4697b" /><circle cx="42" cy="28" r="8" fill="#ffdf7e" /><circle cx="32" cy="24" r="9" fill="#ff9d4d" /><path d="M8 30H56L51 54Q50 58 46 58H18Q14 58 13 54Z" fill="#e3b98a" /><path d="M11 39H53M13 48H51" stroke="#c99468" strokeWidth="4" strokeLinecap="round" /></>)
const DROP = new THREE.MeshLambertMaterial({ color: '#8fd0f5' })
const COUNT = ['', '한', '두', '세', '네', '다섯']

/** 모양 하나의 그림 */
export const ShapePic = ({ k, c }: { k: string; c?: string }) => { const b = useMemo<Block[]>(() => [{ k, x: 0, y: 0, z: 0, r: 0, c: c ?? 'white' }], [k, c]), u = usePic(`s${k}.${c ?? ''}`, b); return u ? <img src={u} alt="" draggable={false} /> : null }
export const basketItem = (key: string) => { const [k, c] = key.split(':'); return { k, c: c ?? CROPS[k]?.c ?? 'white', crop: CROPS[k] } }

interface Fly { id: number; k: string; c: string; p: V3; t: number }
// 집의 '펫과 정원' 카드에서 '두 화분'(entry 'pots')·'관찰 도감'('field')으로 오면 그 놀이부터. 뒤로 가면 정원으로 온다
export default function Garden() {
  // 'pots' 두 화분, 'field' 관찰 도감. 그린 뒤에 비운다 (그리다 버려지는 판이 먼저 비우지 않게)
  const [play, setPlay] = useState(() => { const e = peekEntry(); return e === 'pots' || e === 'field' ? e : null }); useEffect(() => { takeEntry() }, [])
  const back = () => setPlay(null)
  return play ? <Suspense fallback={null}>{play === 'pots' ? <Pots back={back} /> : <Field back={back} />}</Suspense> : <GardenRoom />
}
function GardenRoom() {
  const s = useGame((g) => g.s), arg = useGame((g) => g.arg), [land] = useState(innerWidth > innerHeight), spots = useMemo(() => places(land), [land]), beds = s.garden
  const [seed, setSeed] = useState<string | null>(null), [color, setColor] = useState<string | null>(null), [can, setCan] = useState(false), [aim, setAim] = useState(-1), [open, setOpen] = useState(false), [tip, setTip] = useState<{ x: number; y: number } | null>(null)
  const [puff, setPuff] = useState({ k: 0, at: [0, 0, 0] as V3, c: '#8fd0f5', heart: false }), [grew, setGrew] = useState(0), [flash, setFlash] = useState(0), [shot, setShot] = useState<string | null>(null)
  const view = useRef<View>({ yaw: 0, pitch: land ? 0.6 : 0.72, dist: land ? 10.5 : 10.4, at: [0, land ? -0.1 : -0.9, land ? 0.5 : 0.1], min: 5, max: 16, lo: 0.25, hi: 1.2, roam: 3, swing: 0.7 }), eye = useRef<Eye | null>(null)
  const wet = useRef<number[]>(spots.map(() => 0)), pour = useRef<{ clientX: number; clientY: number } | null>(null), target = useRef<V3 | null>(null), flies = useRef<Fly[]>([]), [, draw] = useState(0), joy = useRef(0), since = useRef(0)
  const treat = useRef<{ k: string; c: string } | null>(null)
  // 방금 뽑은 것: 잠깐 동안 되돌리기 단추로 다시 심을 수 있다
  const [pulled, setPulled] = useState<{ i: number; b: Bed } | null>(null)
  // 영어 모험 7단계 7일(plant·grow·pick)에서 놀러 오면: 처음 심을 때, 처음 다 자랄 때, 처음 딸 때 영어로 한 번씩. 셋 다 하면 이어서 말한다
  const enGrow = arg === 'en:L07D07', [grown, setGrown] = useState<string[]>([])
  const enHit = (k: string, line: string) => { if (!enGrow || grown.includes(k)) return false; const u = [...grown, k]; setGrown(u); sayEn(u.length === 3 ? line + ' Plant, grow, and pick! Good job!' : line); return true }
  if (import.meta.env.DEV) (window as unknown as { grown: unknown }).grown = grown
  useEffect(() => { if (!pulled) return; const t = setTimeout(() => setPulled(null), 8000); return () => clearTimeout(t) }, [pulled])
  const set = (i: number, b: Bed | null) => edit((g) => { g.garden = g.garden.map((x, k) => (k === i ? b : x)) })
  const burst = (i: number, c: string, heart = false, y = 0.9) => setPuff((p) => ({ k: p.k + 1, at: [spots[i][0], y, spots[i][2]], c, heart }))
  const kid = useRef<KidPose>('wave')
  const cheer = () => { kid.current = 'cheer'; clearTimeout(joy.current); joy.current = window.setTimeout(() => { kid.current = 'idle' }, 2200) }

  useEffect(() => {
    // 네 시간 넘게 지났으면 혼자서도 한 뼘 자라 있다. 줄어드는 것은 없다
    const now = Date.now(), up = beds.some((b) => b && b.g < 3 && now - b.at > 4 * 36e5)
    if (up) edit((g) => { g.garden = g.garden.map((b) => (b && b.g < 3 && now - b.at > 4 * 36e5 ? { ...b, g: b.g + 1, at: now } : b)) })
    const n = beds.filter(Boolean).length, full = beds.some((b) => b && b.g + (up ? 1 : 0) >= 3)
    if (enGrow) say('영어 모험에서 배운 낱말이야! 씨앗을 심고, 물을 줘서 키우고, 다 자라면 따 보자.', "Let's plant, grow, and pick!")
    else say(up ? '우와, 네가 없는 동안 조금 더 자랐어!' : full ? '다 자란 게 있네! 톡 눌러서 따 볼까?' : n ? '정원에 왔어! 물을 줄까?' : '정원이야! 씨앗을 끌어다가 흙에 심어 봐!', up ? 'Look, they grew!' : 'Welcome to our garden!')
    if (n && !full) setCan(true)
    if (import.meta.env.DEV) Object.assign(window, { wet: wet.current })
    return () => clearTimeout(joy.current)
  }, [])
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot) }, [shot])

  // ---- 어느 자리를 가리키나
  const ground = (e: { clientX: number; clientY: number }, h = 0.32): V3 | null => { const r = rayAt(eye.current, e)?.ray; if (!r || r.direction.y > -0.02) return null; const t = (h - r.origin.y) / r.direction.y; return [r.origin.x + r.direction.x * t, h, r.origin.z + r.direction.z * t] }
  const bedAt = (e: { clientX: number; clientY: number }) => {
    // 키 큰 식물의 위쪽을 눌러도 맞도록 높이를 바꿔 가며 본다
    for (const h of [1.3, 0.9, 0.32]) { const p = ground(e, h); if (!p) continue; const i = spots.findIndex((q, k) => Math.hypot(q[0] - p[0], q[2] - p[2]) < (h > 0.4 ? 0.62 : 1) && (h < 0.4 || (beds[k] && beds[k]!.g === 3 && CROPS[beds[k]!.k].h > h - 0.15))); if (i >= 0) return i }
    return -1
  }
  const sow = (i: number, k = seed) => {
    if (i < 0 || !k) return
    if (beds[i]) { sfx.tap(); say('여기엔 벌써 자라고 있어. 빈 흙에 심어 볼까?', 'Try an empty spot.'); return }
    const c = CROPS[k]; set(i, { k, c: c.flower && k !== 'rainbowflower' ? color ?? c.c : c.c, g: 0, at: Date.now() }); wet.current[i] = 0
    sfx.put(); burst(i, '#c99468', false, 0.4)
    const left = beds.filter((b) => !b).length - 1, en = enHit('plant', 'Plant a seed!')
    if (left <= 0) { setSeed(null); setCan(true); if (!en) setTimeout(() => say('다 심었어! 이제 물뿌리개로 물을 줘!', 'Now water them!'), 700) }
    else if (en) return
    else if (left === 7) setTimeout(() => say('씨앗을 심었어! 물뿌리개로 물을 줄까?', 'Shall we water it?'), 700)
    else say(`${c.name[0]} 씨앗을 콕콕!`, `${c.name[1]}!`)
  }
  const grow = (i: number) => {
    const b = save().garden[i]; if (!b || b.g >= 3) return
    const g = b.g + 1, c = CROPS[b.k]; set(i, { ...b, g, at: Date.now() }); wet.current[i] = 0; setGrew((n) => n + 1); cheer()
    if (g === 1) { sfx.pop(); burst(i, '#9fdc97'); say('뾰족! 새싹이 나왔어!', 'A sprout!') }
    else if (g === 2) { sfx.whee(); burst(i, '#9fdc97'); say(c.flower ? '꽃봉오리가 생겼어! 물을 더 줘 볼까?' : '잎이 쑥쑥! 물을 더 줘 볼까?', 'Growing, growing!') }
    else { sfx.yay(); burst(i, c.flower ? hex(b.c) : '#ffd166', c.flower, 1.2); if (!enHit('grow', `It grew! ${c.name[1]}!`)) say(c.hi, `${c.name[1]}!`); if (c.flower) setTimeout(() => award('bloom'), 2400) }
  }
  const pick = (i: number) => {
    const b = beds[i]!, c = CROPS[b.k], n = many(b.k), [x, , z] = spots[i]
    for (let q = 0; q < n; q++) setTimeout(() => { flies.current.push({ id: Math.random(), k: picked(b.k), c: b.c, p: [x + (q - (n - 1) / 2) * 0.4, 0.5, z], t: 0 }); draw((v) => v + 1); sfx.pop() }, q * 260)
    basket(c.flower ? `${b.k}:${b.c}` : b.k, n)
    // 꽃은 따도 또 피고, 채소 자리는 비어서 새로 심을 수 있다
    set(i, c.flower ? { ...b, g: 2, at: Date.now() } : null); wet.current[i] = 0; cheer()
    if (!enHit('pick', `Pick! ${c.name[1]}!`)) say(c.flower ? `${c.name[0]} ${COUNT[n]} 송이를 땄어! 물을 주면 또 필 거야.` : `${c.name[0]} ${COUNT[n]} 개를 땄어!`, `${c.name[1]}!`)
    setTimeout(() => award('harvest'), 2600)
  }
  const tap = (e: { clientX: number; clientY: number }) => {
    // 물을 주다가 손을 뗀 것은 누른 것이 아니다 (막 핀 꽃이 바로 따지지 않게)
    if (can && performance.now() - since.current > 350) return
    const i = bedAt(e); if (i < 0) { if (onDoll(e)) { cheer(); sfx.twinkle(); say('정원 가꾸기 정말 재미있다!', 'I love our garden!') } return }
    const b = beds[i]
    if (b?.g === 3) return pick(i)
    if (can) { wet.current[i] += 0.4; sfx.water(); return }
    if (!b) { if (seed) return sow(i); sfx.tap(); say('아래에서 씨앗을 골라 봐!', 'Pick a seed!'); return }
    if (seed && beds.some((x) => !x)) return sow(i)
    setCan(true); setSeed(null); sfx.pop(); say('물을 주면 쑥쑥 자라!', "Let's water it!")
  }
  const onDoll = (e: { clientX: number; clientY: number }) => { const r = rayAt(eye.current, e)?.ray; return !!r && r.distanceToPoint(new THREE.Vector3(...KIDAT(land)).setY(0.7)) < 0.6 }
  const touch = {
    onTap: tap,
    // 길게 누르면 뽑아서 다른 것을 심을 수 있다
    onHold: can ? undefined : (e: { clientX: number; clientY: number }) => { const i = bedAt(e); if (i >= 0 && beds[i]) { setPulled({ i, b: beds[i]! }); set(i, null); sfx.pop(); burst(i, '#c99468', false, 0.5); say('쏙 뽑았어. 다른 걸 심어 볼까?', 'What shall we plant?') } },
    onGrab: (e: { clientX: number; clientY: number }) => { if (!can) return false; since.current = performance.now(); pour.current = { clientX: e.clientX, clientY: e.clientY }; setTip({ x: e.clientX, y: e.clientY }); return true },
    onDrag: (e: { clientX: number; clientY: number }) => { pour.current = { clientX: e.clientX, clientY: e.clientY }; setTip({ x: e.clientX, y: e.clientY }) },
    onLet: () => { pour.current = null; target.current = null; setTip(null) },
  }
  // 손가락이 닿은 동안 물이 나온다
  const beat = useRef(0)
  const water = (dt: number) => {
    const e = pour.current; if (!e) { target.current = null; if (kid.current === 'squat') kid.current = 'idle'; return }
    if (kid.current === 'idle' || kid.current === 'wave') kid.current = 'squat' // 물을 주는 동안 아이는 쪼그려 앉아 구경한다
    const p = ground(e); target.current = p; if (!p) return
    beat.current -= dt; if (beat.current < 0) { beat.current = 0.3; sfx.water() }
    spots.forEach((q, i) => { const b = save().garden[i]; if (!b || b.g >= 3 || Math.hypot(q[0] - p[0], q[2] - p[2]) > 1.05) return; wet.current[i] += dt * 0.85 })
  }
  const snap = async () => { const b = await eye.current?.shot(900); if (!b) return; sfx.snap(); setFlash((n) => n + 1); await keepPhoto('garden', b); setShot(URL.createObjectURL(b)); say('찰칵! 우리 정원 사진이야.', 'Say cheese!'); award('photo') }

  const doll = s.dolls.find((d) => d.id === s.doll) ?? s.dolls[0], pet = s.pets.find((p) => p.id === s.pet) ?? s.pets[0], flower = !!seed && CROPS[seed].flower && seed !== 'rainbowflower', items = Object.entries(s.basket)
  const use = (key: string) => {
    const { k, c, crop } = basketItem(key)
    setOpen(false); basket(key, -1)
    if (crop.flower) { edit((g) => { g.dolls = g.dolls.map((d) => (d.id === doll.id ? { ...d, wear: { ...d.wear, hand: { id: 'bouquet', c } }, at: Date.now() } : d)) }); cheer(); sfx.yay(); say(`${doll.name ? named(doll.name) : '친구'}에게 꽃다발을 줬어! 정말 좋아해!`, 'Flowers for you!') }
    else { treat.current = { k: picked(k), c }; sfx.whee(); say(`${hey(pet.name)}, 이거 먹어 봐!`, 'A snack for you!') }
  }
  return <div className="room full garden"><div className="stage"><Touch view={view} eye={eye} {...touch}><Stage3D fov={34} at={[0, 8, 14]}><Rig view={view} eye={eye} speed={5} /><color attach="background" args={['#cfeafc']} /><Light size={8} />
      <Outdoors /><Around land={land} rainbow={grew >= 6} />
      {spots.map((p, i) => <group key={i} position={p}><Frame wet={wet} i={i} want={aim === i || (!!seed && !can && !beds[i])} />{beds[i] && <group position-y={0.3}><Plant bed={beds[i]!} /></group>}{beds[i] && beds[i]!.g < 3 && <Thirst wet={wet} i={i} y={[0.95, 1.1, 1.35][beds[i]!.g]} />}</group>)}
      <Soak wet={wet} water={water} grow={grow} /><Rain at={target} /><Flies list={flies} done={() => draw((v) => v + 1)} /><Bugs spots={spots} beds={beds} />
      <group position={KIDAT(land)} rotation-y={land ? -0.6 : 0.2}><Kid pose={kid} h={1.3} /></group><Buddy kind={pet.id} wear={pet.wear} land={land} treat={treat} ate={() => { sfx.munch(); edit((g) => { g.pets = g.pets.map((p) => (p.id === pet.id ? { ...p, food: Math.min(100, p.food + 12), joy: Math.min(100, p.joy + 6), love: p.love + 1 } : p)) }); say('아삭아삭! 정말 맛있대!', 'Crunch, crunch!') }} />
      {arg === 'en:L01D02' && <Suspense fallback={null}><Peek land={land} /></Suspense>}
      <group position={puff.at}><Puff k={puff.k} c={puff.c} heart={puff.heart} at={[0, 0, 0]} n={9} /></group>
    </Stage3D></Touch></div>
    <RoomBar />
    <div className={`side left low up ${flower ? 'tall' : ''}`}><Btn label="물뿌리개" on={can} className={`big ${!can && beds.some((b) => b && b.g < 3) ? 'call' : ''}`} onTap={() => { setCan(!can); if (!can) { setSeed(null); say('물뿌리개! 목마른 곳에 문질러 봐.', 'Water the plants!') } }}>{CAN}</Btn></div>
    <div className={`side low up ${flower ? 'tall' : ''}`}><Btn label="사진 찍기" className="snap" onTap={snap}><CameraIcon /></Btn><Btn label="바구니" className={`big ${items.length ? '' : 'off'}`} onTap={() => { setOpen(true); say('바구니에 담긴 거야! 누구에게 줄까?', 'Our basket!') }}>{BASKET}</Btn></div>
    <div className="tray mini"><div className="cards">{Object.entries(CROPS).map(([k, c]) => <DragCard key={k} label={c.name[0] + ' 씨앗'} on={seed === k} art={<ShapePic k={picked(k)} c={c.flower && k !== 'rainbowflower' ? (seed === k ? color ?? c.c : c.c) : c.c} />}
        onTap={() => { sfx.tap(); setCan(false); if (seed !== k) setColor(null); setSeed(k); say(`${c.name[0]}! 흙을 눌러서 심어 봐.`, `${c.name[1]}!`) }}
        onMove={(e) => { if (seed !== k) { setColor(null); setSeed(k) } setCan(false); setAim(e ? bedAt({ clientX: e.clientX, clientY: e.clientY + 24 }) : -1) }}
        onDrop={(e) => { setAim(-1); sow(bedAt({ clientX: e.clientX, clientY: e.clientY + 24 }), k) }} />)}</div>
      {flower && <div className="dots">{Object.keys(COLORS).map((c) => <button key={c} className={`dot ${(color ?? CROPS[seed!].c) === c ? 'on' : ''}`} aria-label={COLOR_NAMES[c][0]} style={{ background: COLORS[c] }} onClick={() => { sfx.tap(); setColor(c); say(...COLOR_NAMES[c]) }} />)}</div>}</div>
    {pulled && !beds[pulled.i] && <Btn label="되돌리기" className="undo big" onTap={() => { set(pulled.i, { ...pulled.b, at: Date.now() }); setPulled(null); sfx.put(); burst(pulled.i, '#9fdc97'); say('다시 심었어!', 'It is back!') }}><UndoIcon /></Btn>}
    {tip && <div className="tip can" style={{ left: tip.x, top: tip.y }}>{CAN}</div>}
    {open && <div className="sheet" onClick={() => setOpen(false)}><div className="faces items">{items.map(([key, n]) => { const { k, c, crop } = basketItem(key); return crop && <button key={key} className="card" aria-label={`${crop.name[0]} ${n}개`} onClick={(e) => { e.stopPropagation(); use(key) }}><ShapePic k={picked(k)} c={c} /><b className="many">{n}</b></button> })}</div></div>}
    {flash > 0 && <div className="flash" key={flash} />}
    {shot && <div className="shot"><img src={shot} alt="정원 사진" /><Btn label="좋아요" className="go" onTap={() => setShot(null)}><CheckIcon /></Btn></div>}
  </div>
}
/** 인형이 서 있는 자리 */
/** 3D 아이가 서는 자리: 가로 화면은 밭 오른쪽 위(동물 맞은편), 세로 화면은 인형 옆 */
const KIDAT = (land: boolean): V3 => (land ? [4.25, 0, -0.95] : [-2.1, 0, -4.7])

/** 둘레: 울타리, 나무, 버섯 집. 잘 자라면 무지개가 뜬다 */
function Around({ land, rainbow }: { land: boolean; rainbow: boolean }) {
  const list = useMemo(() => {
    const w = land ? 6.4 : 3.2, z0 = land ? -2.9 : -5.6, o: Block[] = [], at = (k: string, x: number, z: number, c: string, r = 0, s = 1) => o.push({ k, x: x / s + 8 - (k === 'fence' ? (r ? 0.5 : 1) : k === 'mushhouse' ? 1.5 : 0.5), y: 0, z: z / s + 8 - (k === 'fence' ? (r ? 1 : 0.5) : k === 'mushhouse' ? 1.5 : 0.5), r, c })
    for (let x = -w + 1; x <= w - 0.9; x += 2) at('fence', x, z0, 'white')
    for (let z = z0 + 1; z < (land ? 1 : 2); z += 2) { at('fence', -w, z, 'white', 1); at('fence', w, z, 'white', 1) }
    at('mushhouse', land ? -4.6 : 1.5, z0 - 2.3, 'red')
    for (const [x, z, c] of land ? [[4.6, -4.6, 'green'], [7.6, -3.4, 'mint'], [-8, -2.8, 'green'], [1.4, -5.4, 'mint'], [8.2, 1, 'green']] as const : [[-3.2, -7.4, 'green'], [4.2, -5.2, 'mint'], [-4.6, -3.5, 'mint'], [4.4, 0, 'green'], [-4.5, 1, 'green']] as const) at('tree', x, z, c)
    for (let i = 0; i < 12; i++) at(i % 3 ? 'flower' : 'grass', (i % 2 ? 1 : -1) * (w + 0.7 + (i * 0.618 % 1) * 2.4), z0 + (i * 0.37 % 1) * 8, i % 3 ? ['pink', 'butter', 'sky', 'lavender'][i % 4] : 'green', i % 4)
    return o
  }, [land])
  const bow = useMemo<Block[]>(() => [{ k: 'rainbow', x: 6, y: 0, z: 7.5, r: 0, c: 'white' }], []), g = useRef<THREE.Group>(null)
  useEffect(() => { if (rainbow) { sfx.twinkle(); setTimeout(() => say('우와, 정원에 무지개가 떴어!', 'A rainbow!'), 2600) } }, [rainbow])
  useFrame((_, dt) => { const o = g.current; if (o && rainbow && o.scale.x < 3.4) o.scale.setScalar(Math.min(3.4, o.scale.x + dt * 1.6)) })
  return <><Blocks list={list} /><group ref={g} visible={rainbow} position={[land ? 1 : 0, -0.4, land ? -9 : -12]} scale={0.1}><Blocks list={bow} shadow={false} /></group></>
}
/** 목마르면 물방울이 동동 떠 있다 */
function Thirst({ wet, i, y }: { wet: MutableRefObject<number[]>; i: number; y: number }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock, camera }) => { const o = g.current; if (!o) return; const k = Math.max(0.001, 1 - wet.current[i] * 1.2); o.position.y = y + Math.sin(clock.elapsedTime * 2.4 + i) * 0.06; o.scale.setScalar(k); o.quaternion.copy(camera.quaternion) })
  return <group ref={g} position-y={y}><mesh><circleGeometry args={[0.25, 24]} /><meshBasicMaterial color="#ffffff" /></mesh><mesh position={[0, -0.03, 0.01]}><circleGeometry args={[0.11, 20]} /><meshBasicMaterial color="#7fc6f2" /></mesh><mesh position={[0, 0.075, 0.01]}><coneGeometry args={[0.088, 0.17, 14]} /><meshBasicMaterial color="#7fc6f2" /></mesh></group>
}
/** 젖은 흙을 살피다가 다 젖으면 자라게 한다. 물이 끊기면 천천히 마른다 */
function Soak({ wet, water, grow }: { wet: MutableRefObject<number[]>; water: (dt: number) => void; grow: (i: number) => void }) {
  useFrame((_, raw) => { const dt = Math.min(raw, 0.1); water(dt); wet.current.forEach((v, i) => { if (v >= 1) { wet.current[i] = 0; grow(i) } else if (v > 0) wet.current[i] = Math.max(0, v - dt * 0.03) }) })
  return null
}
const N = 26
function Rain({ at }: { at: MutableRefObject<V3 | null> }) {
  const r = useRef<THREE.InstancedMesh>(null), d = useMemo(() => Array.from({ length: N }, (_, i) => ({ x: 0, z: 0, y: -1, v: 0, a: i * 2.4, s: 0.5 + (i % 5) / 8 })), []), o = useMemo(() => new THREE.Object3D(), [])
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), p = at.current, m = r.current; if (!m) return
    d.forEach((q, i) => {
      if (q.y > 0) { q.v += dt * 7; q.y -= q.v * dt }
      if (q.y <= 0.3 && p && Math.random() < dt * 14) { const R = Math.sqrt(Math.random()) * 0.62; q.x = p[0] + Math.cos(q.a + i) * R; q.z = p[2] + Math.sin(q.a + i) * R; q.a += 1.7; q.y = 1.5 + Math.random() * 0.3; q.v = 0.6 }
      o.position.set(q.x, q.y > 0.3 ? q.y : -5, q.z); o.scale.set(0.035 * q.s, 0.08 * q.s + q.v * 0.012, 0.035 * q.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={r} args={[undefined, DROP, N]} frustumCulled={false}><sphereGeometry args={[1, 8, 6]} /></instancedMesh>
}
/** 딴 것이 퐁 솟아올라 바구니 쪽으로 날아간다 */
function Flies({ list, done }: { list: MutableRefObject<Fly[]>; done: () => void }) {
  const g = useRef<(THREE.Group | null)[]>([])
  useFrame(({ camera }, raw) => {
    const dt = Math.min(raw, 0.05), side = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
    let end = false
    list.current.forEach((f, i) => { const o = g.current[i]; f.t += dt; const u = f.t / 1.5; if (u >= 1) { end = true; return } if (!o) return; const k = Math.max(0, u - 0.45) / 0.55; o.position.set(f.p[0] + side.x * k * k * 5, f.p[1] + Math.sin(Math.min(1, u * 2) * Math.PI * 0.5) * 1.5 - k * k * 1.2, f.p[2] + side.z * k * k * 5 + k * 2); o.rotation.y = u * 7; o.scale.setScalar(Math.min(1, u * 5) * (1 - k * 0.6)) })
    if (end) { list.current = list.current.filter((f) => f.t < 1.5); done() }
  })
  return <>{list.current.map((f, i) => { const m = geo(f.k); return <group key={f.id} ref={(e) => { g.current[i] = e }} position={f.p}>{m.tint && <mesh geometry={m.tint} material={tintMat(hex(f.c))} dispose={null} />}{m.fixed && <mesh geometry={m.fixed} material={VMAT} dispose={null} />}</group> })}</>
}
const WING = ['#ff9fbc', '#9fd6f7', '#ffdf7e', '#c9b3f2'].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }))
const BODY = new THREE.MeshBasicMaterial({ color: '#8a6252' })
/** 꽃이 피면 나비가 놀러 온다 */
function Bugs({ spots, beds }: { spots: V3[]; beds: (Bed | null)[] }) {
  const open = spots.filter((_, i) => beds[i]?.g === 3), n = Math.min(4, open.length ? open.length + 1 : 0), g = useRef<(THREE.Group | null)[]>([]), p = useRef(Array.from({ length: 4 }, (_, i) => new THREE.Vector3(-6 + i * 4, 3, -4))), goal = useRef(Array.from({ length: 4 }, () => ({ v: new THREE.Vector3(), t: 0 })))
  const wing = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, -0.1); s.bezierCurveTo(0.1, -0.28, 0.3, -0.2, 0.2, -0.02); s.bezierCurveTo(0.42, 0.02, 0.34, 0.34, 0, 0.1); return new THREE.ShapeGeometry(s, 8) }, [])
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05), t = clock.elapsedTime
    for (let i = 0; i < n; i++) {
      const o = g.current[i], q = goal.current[i], c = p.current[i]; if (!o) continue
      q.t -= dt; if (q.t < 0) { const f = open[Math.floor(Math.random() * open.length)]; q.v.set(f[0] + (Math.random() - 0.5), 1.5 + Math.random() * 0.9, f[2] + 0.3 + (Math.random() - 0.5)); q.t = 2 + Math.random() * 3 }
      const dx = q.v.x - c.x, dz = q.v.z - c.z; c.lerp(q.v, 1 - Math.exp(-1.1 * dt))
      o.position.set(c.x + Math.sin(t * 1.7 + i) * 0.16, c.y + Math.sin(t * 3.1 + i * 2) * 0.12, c.z); if (Math.hypot(dx, dz) > 0.2) o.rotation.y = Math.atan2(dx, dz) + Math.PI
      const f = Math.sin(t * 13 + i * 2) * 0.9 + 0.35; o.children[0].rotation.y = -f; o.children[1].rotation.y = Math.PI + f
    }
  })
  return <>{Array.from({ length: n }, (_, i) => <group key={i} ref={(e) => { g.current[i] = e }}><group><mesh geometry={wing} material={WING[i]} rotation-x={-1.1} /></group><group><mesh geometry={wing} material={WING[i]} rotation-x={1.1} rotation-z={0} scale={[1, -1, 1]} /></group><mesh material={BODY} scale={[0.025, 0.025, 0.12]}><sphereGeometry args={[1, 8, 6]} /></mesh></group>)}</>
}
/** 앞마당을 어슬렁거리다가 간식을 먹으러 온다 */
function Buddy({ kind, wear, land, treat, ate }: { kind: string; wear: Parameters<typeof PetModel>[0]['wear']; land: boolean; treat: MutableRefObject<{ k: string; c: string } | null>; ate: () => void }) {
  const base: V3 = land ? [-4.5, 0, -0.9] : [0.85, 0, -4.7], m = useRef<Mover>(), mv = (m.current ??= new Mover([...base])), act = useRef(newAct('sit')), g = useRef<THREE.Group>(null), food = useRef<THREE.Group>(null), st = useRef({ t: 0, rest: 5, now: null as { k: string; c: string } | null, home: true }), [item, setItem] = useState<{ k: string; c: string } | null>(null)
  useFrame(({ camera }, raw) => {
    const dt = Math.min(raw, 0.05), q = st.current, o = g.current
    if (treat.current) { q.now = treat.current; treat.current = null; q.t = 0; setItem(q.now); mv.put([...mv.p]); if (Math.hypot(mv.p[0] - base[0], mv.p[2] - base[2]) > 0.3) mv.go([base]) ; q.home = true }
    mv.step(dt, 1.5)
    if (q.now) {
      q.t += dt
      const f = food.current; if (f) { const u = Math.min(1, q.t / 0.8), s = q.t > 1.4 ? Math.max(0.001, 1 - (q.t - 1.4) / 1.6) : 1; f.position.set(base[0] + Math.sin(0.2) * 0.62, 0.02 + (1 - u) * 2.2 + Math.abs(Math.sin(u * 7)) * (1 - u) * 0.5, base[2] + 0.62); f.scale.setScalar(0.62 * s) }
      act.current.pose = mv.moving ? 'run' : q.t > 1.1 && q.t < 3.2 ? 'eat' : q.t > 3.2 ? 'happy' : 'beg'; act.current.pat = q.t > 3.2 ? 1 : 0
      if (q.t > 3 && item) { setItem(null); ate() }
      if (q.t > 5) { q.now = null; act.current.pat = 0; q.rest = 4 }
    } else {
      if (!mv.moving && (q.rest -= dt) < 0) { q.rest = 4 + Math.random() * 5; q.home = !q.home; mv.go([q.home ? base : [base[0] + (Math.random() - 0.5) * 1.2, 0, base[2] + Math.random() * 0.5]]) }
      act.current.pose = mv.moving ? 'walk' : 'sit'
    }
    if (o) { o.position.set(...mv.p); o.rotation.y = mv.moving ? mv.yaw : Math.atan2(camera.position.x - mv.p[0], camera.position.z - mv.p[2]) * 0.6 }
  })
  const d = item && geo(item.k)
  return <><group ref={g}><PetModel kind={kind} act={act} wear={wear} size={KINDS[kind]?.cat ? 0.8 : 0.85} /></group>{d && <group ref={food}>{d.tint && <mesh geometry={d.tint} material={tintMat(hex(item!.c))} dispose={null} />}{d.fixed && <mesh geometry={d.fixed} material={VMAT} dispose={null} />}</group>}</>
}
