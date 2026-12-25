import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Build, Doll, Pet } from '../core/types'
import { KID, edit, go, useGame } from '../core/store'
import { COLORS, COLOR_NAMES } from '../core/colors'
import { Cyl, Flat } from '../core/kit'
import { Light, PaperDoll, Puff, Stage3D } from '../core/three'
import { Btn, NextIcon, RoomBar } from '../core/ui'
import { Mover, type V3 } from '../core/mover'
import { Rig, Touch, rayAt, type Eye, type View } from '../core/view'
import { say, sayEn, named, hey } from '../core/voice'
import { sfx } from '../core/sfx'
import { Still } from '../core/still'
import { Kid, type KidPose } from '../core/Kid'
import { sayName } from '../core/record'
import type { Mood } from '../doll/Doll'
import { Blocks } from '../blocks/World'
import { THEMES } from '../blocks/plans'
import { Outdoors } from '../home/Home'
import { Float } from '../home/rooms'
import { PetModel, newAct, petVoice } from '../pets/PetModel'

const PER = 6, K = 0.3
// ---- 3D 아이 꾸미기: 부위 그림을 누르고 색을 고른다
type Part = 'skin' | 'hair' | 'eyes' | 'tie' | 'top' | 'pants' | 'shoes'
const SKINS = ['#fff0e6', '#ffe2d0', '#f7cfae', '#e8b48c', '#c98d66', '#9a6444', '#6f4630'], HAIRS = ['#644434', '#8a5a3c', '#3b2a22', '#d9a441', '#f6dc9a', '#c8553d', '#ff9fbc', '#9b7fd6', '#7cc4ee'], EYES = ['#5a3a2a', '#2f2622', '#4f86b8', '#4f9a6a', '#8a6fc2', '#c07a3a']
const PARTS: [Part, string, string, string[]][] = [['skin', '얼굴', 'Face', SKINS], ['hair', '머리', 'Hair', HAIRS], ['eyes', '눈', 'Eyes', EYES], ['tie', '머리끈', 'Hair ties', Object.values(COLORS)], ['top', '윗옷', 'Top', Object.values(COLORS)], ['pants', '치마', 'Skirt', Object.values(COLORS)], ['shoes', '신발', 'Shoes', Object.values(COLORS)]]
const PartArt = ({ k, c, skin }: { k: Part; c: string; skin: string }) => <svg viewBox="0 0 64 64">{{
  skin: <><circle cx="32" cy="33" r="24" fill={c} /><circle cx="23" cy="32" r="3.500" fill="#5a3a2a" /><circle cx="41" cy="32" r="3.500" fill="#5a3a2a" /><path d="M26 42q6 5 12 0" stroke="#e0757f" strokeWidth="3" fill="none" strokeLinecap="round" /></>,
  hair: <><circle cx="32" cy="36" r="20" fill={skin} /><path d="M10 38Q8 10 32 9T54 38Q46 22 32 24T10 38Z" fill={c} /><path d="M11 36q-6 10-1 20M53 36q6 10 1 20" stroke={c} strokeWidth="8" strokeLinecap="round" fill="none" /></>,
  eyes: <>{[19, 45].map((x) => <g key={x}><ellipse cx={x} cy="32" rx="12" ry="14" fill="#fff" /><circle cx={x} cy="33" r="9" fill={c} /><circle cx={x + 3} cy="29" r="3" fill="#fff" /></g>)}</>,
  tie: <><path d="M32 32 8 18Q2 32 8 46ZM32 32 56 18Q62 32 56 46Z" fill={c} stroke={c} strokeWidth="5" strokeLinejoin="round" /><circle cx="32" cy="32" r="7" fill="#fff" opacity=".7" /></>,
  top: <path d="M20 10 32 16 44 10 60 22 52 32 46 28V54H18V28L12 32 4 22Z" fill={c} stroke={c} strokeWidth="4" strokeLinejoin="round" />,
  pants: <><rect x="20" y="8" width="24" height="9" rx="4.500" fill={c} /><path d="M20 14H44L58 50Q50 56 42 50 32 58 22 50 14 56 6 50Z" fill={c} stroke={c} strokeWidth="3" strokeLinejoin="round" /></>,
  shoes: <><path d="M8 44V26Q8 20 14 20H24Q28 20 30 26 34 34 48 36 58 38 58 46V50H8Z" fill={c} /><rect x="6" y="46" width="54" height="8" rx="4" fill="#fff" /></>,
}[k]}</svg>
const BrushIcon = () => <svg viewBox="0 0 64 64"><path d="M32 6C16 6 6 17 6 31S17 56 30 56Q36 56 35 50 34 44 41 44H48Q58 44 58 31 58 6 32 6Z" fill="#fff6ea" stroke="#f3dcae" strokeWidth="3" />{[[20, 22, '#ff9fbc'], [34, 16, '#ffdf7e'], [46, 26, '#8fcdf5'], [18, 38, '#c0a6f0']].map(([x, y, c]) => <circle key={c as string} cx={x as number} cy={y as number} r="6" fill={c as string} />)}</svg>
/** 터 여섯 자리 (가로 3칸 2줄, 세로 2칸 3줄) */
const plots = (land: boolean): [number, number][] => Array.from({ length: PER }, (_, i) => (land ? [(i % 3 - 1) * 6.2, (i < 3 ? -3.1 : 3.1)] : [(i % 2 ? 1 : -1) * 3.1, (Math.floor(i / 2) - 1) * 6.2]))
/** 걸어 다니는 친구. 길 위의 만나는 점들 사이를 돌아다닌다 */
interface Who { id: string; m: Mover; rest: number; at: number; joy: number }
const nodes = (land: boolean): V3[] => { const o: V3[] = []; for (const x of land ? [-9.3, -3.1, 3.1, 9.3] : [-6, 0, 6]) for (const z of land ? [-6, 0, 6] : [-9.3, -3.1, 3.1, 9.3]) o.push([x, 0, z]); return o }

/** 영어 모험에서 놀러 온 날의 인사 차례 */
const GREET: Record<string, string[]> = { 'en:L01D13': ['Hello!', 'Thank you!', 'Bye!'], 'en:L08D13': ['Good morning!', 'Good afternoon!', 'Good night!'] }
export default function Village() {
  const s = useGame((g) => g.s), [land] = useState(innerWidth > innerHeight), [page, setPage] = useState(0)
  const all = useMemo(() => s.builds.filter((b) => b.blocks.length).sort((a, b) => b.at - a.at), [s.builds]), pages = Math.max(1, Math.ceil((all.length + 1) / PER)), here = all.slice(page * PER, page * PER + PER), spots = useMemo(() => plots(land), [land]), net = useMemo(() => nodes(land), [land])
  const view = useRef<View>({ yaw: 0.25, pitch: 0.6, dist: land ? 21 : 15, at: [0, 0, 0.6], min: 7, max: 28, lo: 0.2, hi: 1.2, roam: 8 }), eye = useRef<Eye | null>(null), [puff, setPuff] = useState({ k: 0, at: [0, 0, 0] as V3 })
  const who = useRef<Who[]>(); who.current ??= [...s.dolls.slice(0, 5), ...s.pets].map((d, i) => { const n = (i * 5 + 1) % net.length; return { id: d.id, m: new Mover([...net[n]] as V3), at: n, rest: 0.5 + i * 0.7, joy: 0 } })
  // 걸어 다니는 3D 아이: 길이나 풀밭을 누르면 그리로 걸어간다 (멀면 뛴다). 지금 데리고 노는 동물이 따라온다
  const me = useRef<Mover>(), kid = (me.current ??= new Mover([0, 0, 0])), pose = useRef<KidPose>('wave'), told = useRef(false)
  if (import.meta.env.DEV) Object.assign(window as unknown as object, { kid, who: who.current })
  /** 길을 따라 가는 길: 가까운 길목까지, 길을 따라 옆으로, 앞뒤로, 그리고 누른 곳까지 (집을 뚫고 가지 않게) */
  const walk = (to: V3) => {
    const near = (p: V3) => net.reduce((a, n) => (Math.hypot(n[0] - p[0], n[2] - p[2]) < Math.hypot(a[0] - p[0], a[2] - p[2]) ? n : a)), a = near(kid.p), b = near(to)
    const path: V3[] = Math.hypot(to[0] - kid.p[0], to[2] - kid.p[2]) < 3.2 || a === b ? [to] : [a, [b[0], 0, a[2]], b, to]
    kid.put(kid.p); kid.go(path.filter((q, i) => i === path.length - 1 || Math.hypot(q[0] - (i ? path[i - 1] : kid.p)[0], q[2] - (i ? path[i - 1] : kid.p)[2]) > 0.3))
  }
  const [paint, setPaint] = useState<Part | null>(null), look = { ...KID, ...s.kid }
  const openPaint = (k: Part | null) => {
    setPaint(k); sfx.pop()
    if (k) { const [, ko, en] = PARTS.find((x) => x[0] === k)!; say(`${ko}! 색을 골라 봐.`, `${en}!`); view.current = { ...view.current, dist: land ? 9 : 8, at: [kid.p[0], 0.1, kid.p[2]], pitch: 0.35 }; pose.current = 'wave' }
    else view.current = { ...view.current, dist: land ? 21 : 15, at: [0, 0, 0.6], pitch: 0.6 }
  }
  // 영어 모험 인사 날에서 놀러 오면: 같은 친구를 누를 때마다 차례대로 영어 인사 (1단계 13일 Hello! → Thank you! → Bye!, 8단계 13일 Good morning! → Good afternoon! → Good night!)
  const en = GREET[useGame((g) => g.arg) ?? ''], greets = useRef(new Map<string, number>())
  useEffect(() => { if (en) return say('영어 모험에서 배운 인사! 친구를 눌러서 영어로 인사해 봐.', 'Say hello to your friends!'); say(all.length ? '우리 마을이야! 집을 누르면 놀러 갈 수 있어.' : '여기가 우리 마을이야! 빈터를 눌러서 첫 집을 지어 봐!', 'This is our village!') }, [])
  const tap = (e: { clientX: number; clientY: number }) => {
    const r = rayAt(eye.current, e)?.ray; if (!r) return
    const p = new THREE.Vector3()
    if (r.distanceToPoint(p.set(kid.p[0], 0.7, kid.p[2])) < 0.7) { pose.current = pose.current === 'wave' ? 'jump' : 'wave'; sfx.twinkle(); setPuff((x) => ({ k: x.k + 1, at: [kid.p[0], 1.5, kid.p[2]] })); say('안녕! 같이 마을을 걸어 보자!', "Hi! Let's take a walk!"); return }
    for (const w of who.current!) if (r.distanceToPoint(p.set(w.m.p[0], 0.6, w.m.p[2])) < 0.6) {
      w.joy = 1.8; setPuff((x) => ({ k: x.k + 1, at: [w.m.p[0], 1.1, w.m.p[2]] })); const pet = s.pets.find((x) => x.id === w.id), d = s.dolls.find((x) => x.id === w.id)
      if (en) { const k = greets.current.get(w.id) ?? 0; greets.current.set(w.id, k + 1); if (pet) petVoice(pet.id); else sfx.twinkle(); sayEn(en[k % en.length]); return }
      if (pet) { petVoice(pet.id); say(`${hey(pet.name)}, 안녕!`, 'Hello!') } else { sfx.twinkle(); sayName(d, '안녕! 나는', d?.name ? `안녕! 나는 ${named(d.name)}야!` : '안녕! 만나서 반가워!', 'Hi there!') }
      return
    }
    // 집은 키가 있으니 상자로 맞힌다
    let best = -1, t = Infinity; const hit = new THREE.Vector3(), box = new THREE.Box3()
    spots.forEach(([x, z], i) => { const h = here[i] ? Math.max(...here[i].blocks.map((b) => b.y + 2)) * K : 0.4, c = here[i] ? 2.4 : 1.9; box.min.set(x - c, 0, z - c); box.max.set(x + c, h, z + c); const q = r.intersectBox(box, hit); if (q) { const d = q.distanceTo(r.origin); if (d < t) { t = d; best = i } } })
    if (best < 0) {
      // 빈 곳: 그리로 걸어간다
      if (r.direction.y > -0.02) return sfx.tap()
      const t2 = -r.origin.y / r.direction.y, lim = land ? [12.5, 8.5] : [8.5, 12.5], to: V3 = [Math.max(-lim[0], Math.min(lim[0], r.origin.x + r.direction.x * t2)), 0, Math.max(-lim[1], Math.min(lim[1], r.origin.z + r.direction.z * t2))]
      if (paint) return
      sfx.pop(); walk(to); if (!told.current) { told.current = true; say('저기로 가 보자!', "Let's go there!") }
      return
    }
    sfx.twinkle(); const b = here[best]
    if (b) { say('놀러 가자!', "Let's visit!"); go('blocks', 'play:' + b.id) } else { say('여기에 무엇을 지어 볼까?', "Let's build here!"); go('blocks') }
  }
  return <div className="room full village"><div className="stage"><Touch view={view} eye={eye} onTap={tap}><Stage3D fov={34} at={[0, 14, 22]}><Rig view={view} eye={eye} speed={5} /><color attach="background" args={['#cfeafc']} /><fog attach="fog" args={['#cfeafc', 34, 70]} /><Light size={13} />
      <group position-y={-0.02}><Outdoors far={1.5} /></group><Still><Paths land={land} /><Trees land={land} /></Still>
      {spots.map(([x, z], i) => <group key={i + (here[i]?.id ?? '') + (paint ? 'p' : '')} position={[x, 0, z]}><Still><Plot b={here[i]} pet={s.pets.find((p) => p.id === here[i]?.pet)} bare={!!paint} /></Still></group>)}
      <Walkers who={who as MutableRefObject<Who[]>} net={net} dolls={s.dolls} pets={s.pets} lead={kid} buddy={s.pet} /><Me m={kid} pose={pose} /><group position={puff.at}><Puff k={puff.k} at={[0, 0, 0]} /></group>
    </Stage3D></Touch></div><RoomBar back={paint ? () => openPaint(null) : undefined} />
    {!paint && <div className="side"><Btn label="아이 꾸미기" className="big" onTap={() => openPaint('hair')}><BrushIcon /></Btn></div>}
    {paint && <div className="tray mini kidpaint">
      <div className="dots">{PARTS.find((x) => x[0] === paint)![3].map((c) => <button key={c} type="button" className={`dot ${look[paint].toLowerCase() === c.toLowerCase() ? 'on' : ''}`} aria-label={Object.keys(COLORS).find((n) => COLORS[n] === c) ? COLOR_NAMES[Object.keys(COLORS).find((n) => COLORS[n] === c)!][0] : '색'} style={{ background: c }} onClick={() => { sfx.wear(); edit((g) => { g.kid = { ...g.kid, [paint]: c } }); pose.current = 'jump'; setPuff((x) => ({ k: x.k + 1, at: [kid.p[0], 1.5, kid.p[2]] })) }} />)}</div>
      <div className="cards">{PARTS.map(([k, ko]) => <button key={k} type="button" className={`card ${paint === k ? 'on' : ''}`} aria-label={ko} onClick={() => openPaint(k)}><PartArt k={k} c={look[k]} skin={look.skin} /></button>)}</div>
    </div>}
    {pages > 1 && <div className="foot"><Btn label="앞 동네" className={page ? 'go' : 'off'} onTap={() => setPage(page - 1)}><span style={{ display: 'block', transform: 'scaleX(-1)' }}><NextIcon /></span></Btn><Btn label="다음 동네" className={page < pages - 1 ? 'go' : 'off'} onTap={() => setPage(page + 1)}><NextIcon /></Btn></div>}
  </div>
}
const Round = ({ p, s, c }: { p: V3; s: [number, number]; c: string }) => { const g = useMemo(() => { const [w, h] = s, r = 0.7, q = new THREE.Shape(); q.moveTo(-w / 2 + r, -h / 2); q.lineTo(w / 2 - r, -h / 2); q.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); q.lineTo(w / 2, h / 2 - r); q.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); q.lineTo(-w / 2 + r, h / 2); q.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); q.lineTo(-w / 2, -h / 2 + r); q.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return new THREE.ShapeGeometry(q, 6) }, []); return <mesh geometry={g} position={p} rotation-x={-Math.PI / 2} receiveShadow><meshLambertMaterial color={c} /></mesh> }
/** 집터 하나. 비어 있으면 더하기 꽃밭 */
function Plot({ b, pet, bare }: { b?: Build; pet?: Pet; /** 아이를 꾸밀 때는 더하기 단추를 치운다 (아이를 가리지 않게) */ bare?: boolean }) {
  const act = useRef(newAct('sit'))
  return <><Round p={[0, 0.02, 0]} s={[5.1, 5.1]} c={b ? THEMES[b.theme]?.land ?? '#bfe6a6' : '#b3dd99'} />
    {b ? <group position-y={0.03} scale={K}><Blocks list={b.blocks} /></group> : bare ? null : <Float><group position-y={0.95} rotation-x={-0.45}><mesh castShadow scale={[1, 1, 0.32]}><sphereGeometry args={[0.72, 28, 18]} /><meshLambertMaterial color="#ff9db5" /></mesh>{/* 빈터 표시: 더하기(+) 기호는 아이가 뜻을 몰라서 작은 하얀 집 그림으로 (여기에 집을 짓는다) */}<mesh position={[0, -0.16, 0.2]}><boxGeometry args={[0.62, 0.42, 0.1]} /><meshLambertMaterial color="#ffffff" /></mesh><mesh position={[0, 0.25, 0.2]} rotation-y={Math.PI / 4} scale={[1, 1, 0.2]}><coneGeometry args={[0.56, 0.42, 4]} /><meshLambertMaterial color="#ffffff" /></mesh><mesh position={[0, -0.23, 0.26]}><boxGeometry args={[0.18, 0.28, 0.04]} /><meshLambertMaterial color="#ff9db5" /></mesh></group>{[[-0.9, 0.5, '#fff3b8'], [0.95, 0.3, '#c9b3f2'], [0.2, 1.1, '#ffffff'], [-0.5, -0.9, '#ffc2d1']].map(([x, z, c]) => <mesh key={c as string} position={[x as number, 0.12, z as number]}><sphereGeometry args={[0.13, 12, 8]} /><meshLambertMaterial color={c as string} /></mesh>)}</Float>}
    {pet && <><group position={[1.9, 0.03, 2]}><PetModel kind={pet.id} act={act} wear={pet.wear} size={0.6} /></group><group position={[2.25, 0, 1.6]}><Cyl p={[0, 0.3, 0]} a={0.03} b={0.03} h={0.6} c="#c99468" n={8} /><Flat p={[0, 0.62, 0.02]} w={0.4} h={0} c="#ffffff" round /><Flat p={[0, 0.58, 0.03]} w={0.17} h={0} c="#ff9fbc" round />{[-0.09, 0, 0.09].map((x) => <Flat key={x} p={[x, 0.7 - Math.abs(x) * 0.4, 0.03]} w={0.075} h={0} c="#ff9fbc" round />)}</group></>}</>
}
const Paths = ({ land }: { land: boolean }) => <>{(land ? [-9.3, -3.1, 3.1, 9.3] : [-6, 0, 6]).map((x) => <Strip key={'x' + x} p={[x, 0.005, 0]} s={[0.95, land ? 13 : 19.6]} />)}{(land ? [-6, 0, 6] : [-9.3, -3.1, 3.1, 9.3]).map((z) => <Strip key={'z' + z} p={[0, 0.007, z]} s={[land ? 19.6 : 13, 0.95]} />)}</>
const Strip = ({ p, s }: { p: V3; s: [number, number] }) => <mesh rotation-x={-Math.PI / 2} position={p} receiveShadow><planeGeometry args={s} /><meshLambertMaterial color="#fbe6c8" /></mesh>
const Trees = ({ land }: { land: boolean }) => { const list = useMemo(() => Array.from({ length: 34 }, (_, i) => { const a = i * 0.185 * 6.283 / 6.283 * 6.283, R = 1, w = land ? 11.6 : 7.8, d = land ? 8 : 11.4, k = i % 3 === 0 ? 'tree' : i % 3 === 1 ? 'flower' : 'grass', u = 1 + ((i * 0.618) % 1) * 0.25; return { k, x: Math.cos(a) * w * u * R * 1.25 + 7.5, y: 0, z: Math.sin(a) * d * u * R * 1.25 + 7.5, r: i % 4, c: k === 'flower' ? ['pink', 'butter', 'lavender', 'sky', 'red'][i % 5] : i % 2 ? 'green' : 'mint' } }), [land]); return <group scale={0.8}><Blocks list={list} /></group> }

/** 인형과 동물이 길을 따라 산책한다 */
/** 3D 아이: 걷는 쪽을 보고, 서 있을 때는 앞을 본다 */
function Me({ m, pose }: { m: Mover; pose: MutableRefObject<KidPose> }) {
  const g = useRef<THREE.Group>(null)
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), far = m.path.reduce((d, q, i) => d + Math.hypot(q[0] - (i ? m.path[i - 1] : m.p)[0], q[2] - (i ? m.path[i - 1] : m.p)[2]), 0), run = far > 7 || (pose.current === 'run' && far > 2)
    m.step(dt, run ? 4.6 : 2.3)
    if (m.moving) pose.current = run ? 'run' : 'walk'; else if (pose.current === 'walk' || pose.current === 'run') pose.current = 'idle'
    const o = g.current; if (!o) return
    o.position.set(m.p[0], 0, m.p[2]); let d = (m.moving ? m.yaw : 0.25) - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * 10)
  })
  return <group ref={g}><Kid pose={pose} h={1.45} /></group>
}
function Walkers({ who, net, dolls, pets, lead, buddy }: { who: MutableRefObject<Who[]>; net: V3[]; dolls: Doll[]; pets: Pet[]; /** 3D 아이 */ lead: Mover; /** 아이를 따라다니는 동물 */ buddy: string }) {
  const g = useRef<(THREE.Group | null)[]>([]), acts = useRef(who.current.map(() => newAct('sit'))), [mood, setMood] = useState<Record<string, Mood>>({}), was = useRef('')
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05)
    who.current.forEach((w, i) => {
      w.joy -= dt
      const tail = w.id === buddy, gap = tail ? Math.hypot(lead.p[0] - w.m.p[0], lead.p[2] - w.m.p[2]) : 0
      if (w.m.step(dt, w.joy > 0 ? 0 : tail ? (gap > 4 ? 5 : 2.5) : 1.15)) w.rest = 1 + Math.random() * 4
      // 따라다니는 동물: 아이와 멀어지면 아이 옆으로 온다
      if (tail) { if (gap > 1.5 && w.joy <= 0) { w.m.put(w.m.p); w.m.go([[lead.p[0] + 1.05, 0, lead.p[2] - 0.35]]) } }
      else if (!w.m.moving && (w.rest -= dt) < 0) {
        // 이어진 옆 점으로
        const me = net[w.at], near = net.map((n, k) => [k, Math.hypot(n[0] - me[0], n[2] - me[2])] as const).filter(([k, d]) => k !== w.at && d < 6.3), [k] = near[Math.floor(Math.random() * near.length)]
        w.at = k; w.m.go([[net[k][0] + (Math.random() - 0.5) * 0.4, 0, net[k][2] + (Math.random() - 0.5) * 0.4]])
      }
      const o = g.current[i]; if (!o) return
      const pet = i >= who.current.length - pets.length, hop = w.joy > 0 ? Math.abs(Math.sin(w.joy * 8)) * 0.2 : w.m.moving && !pet ? Math.abs(Math.sin(w.m.t * 7)) * 0.05 : 0
      o.position.set(w.m.p[0], hop, w.m.p[2]); if (pet) { o.rotation.y = w.m.yaw; acts.current[i].pose = w.joy > 0 ? 'happy' : w.m.moving ? 'walk' : 'sit'; acts.current[i].pat = w.joy > 0 ? 1 : 0 }
    })
    const m = who.current.filter((w) => w.joy > 0).map((w) => w.id).join(); if (m !== was.current) { was.current = m; setMood(Object.fromEntries(m.split(',').filter(Boolean).map((k) => [k, 'joy' as Mood]))) }
  })
  return <>{who.current.map((w, i) => { const d = dolls.find((x) => x.id === w.id), p = pets.find((x) => x.id === w.id); return <group key={w.id} ref={(e) => { g.current[i] = e }}>{d ? <PaperDoll d={d} h={1.5} mood={mood[d.id] ?? 'open'} /> : p && <PetModel kind={p.id} act={{ current: acts.current[i] }} wear={p.wear} size={0.7} />}</group> })}</>
}
