import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { go, goTo, useGame, type Room } from '../core/store'
import type { Save } from '../core/types'
import { Ball, Box, Cyl, Frame } from '../core/kit'
import { hex } from '../core/colors'
import { Stage3D } from '../core/three'
import { LIVE, Still } from '../core/still'
import { BackIcon, Btn, Cloud, Hand } from '../core/ui'
import { Rig, Touch, rayAt, type Eye, type View } from '../core/view'
import { again, say } from '../core/voice'
import { sfx } from '../core/sfx'
import { Blocks } from '../blocks/World'
import { PLANS } from '../blocks/plans'
import { places, shapeOf, many } from '../garden/Beds'
import { AbcIcon } from '../english/pics'
import { ThinkIcon } from '../think/art'
import { LabIcon } from '../lab/icon'
import { Cell, Float, Friend, Mini, RD, RH, ROOMS, RW, newest } from './rooms'
import { SPACES } from './Spaces'

/** 가로 화면은 3칸 2층, 세로 화면은 2칸 3층 */
const WIDE = ['fashion', 'album', 'blocks', 'cook', 'party', 'pets'], TALL = ['album', 'blocks', 'fashion', 'cook', 'party', 'pets']
const T = 0.14
/** 세로 화면: 휴대폰은 폭에 맞추면 되지만, 아이패드처럼 덜 길쭉하면 지붕과 마당이 잘린다. 높이도 22만큼은 담는다 */
const tallDist = () => Math.max(11.6, 22 / Math.max(1, 1.02 / (innerWidth / innerHeight)))

// 영어 모험 9일(book·cup·bag)에서 놀러 오면 앞마당 정리하기 (그때만 받아 온다)
const Tidy = lazy(() => import('../english/Tidy'))

export default function Home() {
  const s = useGame((g) => g.s), arg = useGame((g) => g.arg), [land, setLand] = useState(innerWidth > innerHeight), [into, setInto] = useState(false), [hint, setHint] = useState(false), [space, setSpace] = useState<string | null>(null)
  const cols = land ? 3 : 2, rows = land ? 2 : 3, list = land ? WIDE : TALL, W = cols * RW + (cols + 1) * T, H = rows * (RH + T)
  const base = useMemo<View>(() => ({ yaw: 0, pitch: 0.1, dist: land ? 16.4 * Math.max(1, 1.78 / (innerWidth / innerHeight)) : tallDist(), at: [0, land ? 3.25 : 3.7, 0.6], min: 7, max: 23, lo: 0.03, hi: 0.45, roam: 2.2, swing: 0.38 }), [land])
  const view = useRef(base), eye = useRef<Eye | null>(null), busy = useRef(false)
  useEffect(() => { view.current = { ...base, at: [...base.at] } }, [base])
  // 방으로 떠났다가 그 방이 다 열리기 전에 집으로 돌아오면(방 파일을 못 받았을 때·앱의 뒤로 단추), 리액트가 숨겨 둔 이 집을 그대로 다시 쓴다.
  // 그러면 '카드를 고르고 다가간' 채로 굳어 아무 방도 눌리지 않는다. 집으로 돌아온 순간 처음 모습으로 되돌린다
  // (숨겨졌다가 다시 보일 때 리액트는 useLayoutEffect 를 다시 부른다. 그때가 '돌아온 순간'이다)
  const shownOnce = useRef(false)
  useLayoutEffect(() => { if (shownOnce.current) { setSpace(null); setInto(false); busy.current = false; view.current = { ...base, at: [...base.at] } } shownOnce.current = true }, [])
  useEffect(() => {
    const f = () => setLand(innerWidth > innerHeight); addEventListener('resize', f)
    const t = setTimeout(() => say('어서 와! 어디에서 놀까? 방을 눌러 봐!', 'Welcome! Where shall we play?'), 500), h = setTimeout(() => setHint(true), 7000)
    return () => { removeEventListener('resize', f); clearTimeout(t); clearTimeout(h) }
  }, [])
  const at = (i: number): [number, number] => [(i % cols - (cols - 1) / 2) * (RW + T), (rows - 1 - Math.floor(i / cols)) * (RH + T) + T / 2]
  const enter = (k: string, p: [number, number, number], line: [string, string]) => {
    if (busy.current) return
    busy.current = true; if (!SPACES[k]) setInto(true); sfx.twinkle(); say(...line)
    view.current = { ...view.current, yaw: 0, pitch: 0.12, dist: land ? 5 : 3, at: p }
    // 놀이 공간으로 묶인 방은 다가간 뒤 그 공간의 놀이 그림을 띄운다 (기획서 v2.0, 보호자 결정 2026-12-27)
    if (SPACES[k]) { setTimeout(() => setSpace(k), 650); return }
    // 꾸미기방은 바로 드레스 살롱(그림 손님들)으로 연다. 예전 인형 꾸미기는 살롱의 '인형 꾸미기' 단추로 간다
    setTimeout(() => go((k === 'fashion' ? 'salon' : k) as Room), 820)
  }
  const tap = (e: { clientX: number; clientY: number }) => {
    const r = rayAt(eye.current, e)?.ray; if (!r) return
    // 앞마당의 글자 블록 (1층 방보다 앞에 있어서 먼저 본다)
    const [bx, bz] = abcAt(land); if (r.distanceToPoint(new THREE.Vector3(bx, 0.45, bz)) < 0.85) return enter('english', [bx, 0.6, bz], ['영어 모험! 영어로 놀러 가자!', "Let's play in English!"])
    // 집 앞면(z = RD/2)과 만나는 곳이 어느 방인가
    const u = (RD / 2 - r.origin.z) / r.direction.z, x = r.origin.x + r.direction.x * u, y = r.origin.y + r.direction.y * u
    for (let i = 0; i < list.length; i++) { const [cx, cy] = at(i); if (Math.abs(x - cx) < RW / 2 + 0.07 && y > cy - 0.05 && y < cy + RH + 0.05) return enter(list[i], [cx, cy + 1.1, 0], SPACES[list[i]]?.say ?? ROOMS[list[i]].say) }
    // 지붕의 다락 (방보다 조금 앞에 나와 있다)
    const q = (AZ + 0.3 - r.origin.z) / r.direction.z, ax = r.origin.x + r.direction.x * q, ay = r.origin.y + r.direction.y * q
    if (Math.abs(ax) < AW / 2 + 0.2 && ay > H - 0.1 && ay < H + AH + 1.1) return enter('art', [0, H + 0.9, 0.8], ['다락방! 그림을 그리러 가자!', "Let's draw!"])
    // 마당: 정원 쪽이면 정원, 나머지는 마을
    const v = -r.origin.y / r.direction.y, gx = r.origin.x + r.direction.x * v, gz = r.origin.z + r.direction.z * v, [px, pz] = plotAt(W, land)
    if (land ? x < -W / 2 && y < 2.4 : r.direction.y < 0 && gz > pz - 1.4 && gx < 1) return enter('garden', [px, 0.2, pz], ['정원! 꽃을 보러 가자!', "Let's go to the garden!"])
    if (y < 0.2 || (y < 2.4 && Math.abs(x) > W / 2)) return enter('village', [0, 0.3, 4.5], ['우리 마을! 산책하러 가자!', "Let's go to our village!"])
    sfx.pop(); say('어디에서 놀까? 방을 눌러 봐!', 'Tap a room!')
  }
  const doll = s.dolls.find((d) => d.id === s.doll) ?? s.dolls[0]
  return <div className="room full home"><div className="stage"><Touch view={view} eye={eye} onTap={tap}><Stage3D fov={34} at={[0, 4, 18]}><Rig view={view} eye={eye} speed={5} /><CalmShadows /><color attach="background" args={['#cfeafc']} /><hemisphereLight args={['#ffffff', '#ffe3d6', 2.1]} /><directionalLight position={[3.5, 7, 15]} intensity={1.45} color="#fff3e2" castShadow shadow-mapSize={[1536, 1536]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-6} shadow-camera-far={40} />
      <Still key={String(land)}>{list.map((k, i) => { const [x, y] = at(i); return <group key={k} position={[x, y, 0]}><Cell k={k} p={{ s, doll }} /></group> })}
      <Shell s={s} W={W} H={H} cols={cols} rows={rows} /><Yard s={s} W={W} land={land} /></Still>
      <AbcStack at={abcAt(land)} />
      {arg === 'en:L01D09' && <Suspense fallback={null}><Tidy at={land ? [-1.3, 0, 4.7] : [1.2, 0, 6.6]} /></Suspense>}
    </Stage3D></Touch></div>
    <div className="bar"><Btn label="보호자 방" className="small gear" onTap={() => go('parent')}><svg viewBox="0 0 64 64"><path d="M32 6l5 8 9-2 2 9 9 5-5 8 2 10-9 2-4 8-9-3-9 3-4-8-9-2 2-10-5-8 9-5 2-9 9 2z" fill="#d8c8be" stroke="#d8c8be" strokeWidth="4" strokeLinejoin="round" /><circle cx="32" cy="32" r="9" fill="#fffdf8" /></svg></Btn><div className="bar-mid"><Btn label="영어 모험" className="abc" onTap={() => { say('영어 모험! 영어로 놀러 가자!', "Let's play in English!"); go('english') }}><AbcIcon /></Btn><Btn label="생각 놀이터" className="abc" onTap={() => { say('생각 놀이터! 무엇을 해 볼까?', "Let's think and play!"); go('think') }}><ThinkIcon /></Btn><Btn label="놀이 마을" className="abc" onTap={() => { say('놀이 마을! 그리고, 듣고, 살펴보고, 마음도 나눠 보자!', "Let's go to the play village!"); go('lab') }}><LabIcon /></Btn></div><Btn label="다시 듣기" className="cloud" onTap={again}><Cloud /></Btn></div>
    {hint && !into && !space && !Object.keys(s.stickers).length && <svg className="homehand" viewBox="-60 -20 120 130"><Hand x={0} y={0} /></svg>}
    {space && <Sheet k={space} back={() => { view.current = { ...base, at: [...base.at] }; setSpace(null); busy.current = false; sfx.pop(); say('어디에서 놀까? 방을 눌러 봐!', 'Where shall we play?') }} />}
    {into && <div className="into" />}
  </div>
}

/** 놀이 공간의 놀이 그림들. 그림을 누르면 그 놀이로 바로 들어간다 */
function Sheet({ k, back }: { k: string; back: () => void }) {
  const sp = SPACES[k], [leaving, setLeaving] = useState(false)
  const pick = (i: number) => {
    if (leaving) return
    const c = sp.cards[i]; setLeaving(true); sfx.twinkle(); say(...c.say)
    setTimeout(() => (c.entry ? goTo(c.room, c.entry) : go(c.room)), 380)
  }
  return <div className={`spaces ${leaving ? 'out' : ''}`} style={{ ['--sp' as string]: sp.bg }}>
    <div className="spbar"><Btn label="집으로" onTap={back}><BackIcon /></Btn><Btn label="다시 듣기" className="cloud" onTap={again}><Cloud /></Btn></div>
    <div className={`spcards n${sp.cards.length}`}>{sp.cards.map((c, i) => <button key={c.label} type="button" className="spcard" aria-label={c.label} style={{ animationDelay: i * 0.05 + 's' }} onClick={() => pick(i)}>{c.art}</button>)}</div>
  </div>
}

const ROOF = new THREE.MeshLambertMaterial({ color: '#ff9db5' }), WHITE = new THREE.MeshLambertMaterial({ color: '#ffffff' })
/** 바깥벽·층 바닥·지붕 */
function Shell({ s, W, H, cols, rows }: { s: Save; W: number; H: number; cols: number; rows: number }) {
  const g = useMemo(() => { const o = new THREE.Shape(); o.moveTo(-W / 2 - 0.3, 0); o.lineTo(W / 2 + 0.3, 0); o.lineTo(W / 2 - 1.2, 1.5); o.lineTo(-W / 2 + 1.2, 1.5); o.closePath(); const x = new THREE.ExtrudeGeometry(o, { depth: RD + 0.4, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }); x.translate(0, 0, -RD / 2 - 0.2); return x }, [W])
  const tiles = useMemo(() => [0, 1, 2].flatMap((r) => { const n = Math.floor((W - r * 0.85) / 0.5); return Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 0.5, r] as const).filter(([x]) => Math.abs(x) > AW / 2 + 0.15) }), [W])
  return <group>
    {Array.from({ length: cols + 1 }, (_, i) => <Box key={'v' + i} p={[-W / 2 + T / 2 + i * (RW + T), H / 2, 0]} s={[T, H, RD + 0.04]} c="#fffaf3" e={0.04} />)}
    {Array.from({ length: rows + 1 }, (_, i) => <Box key={'h' + i} p={[0, i * (RH + T), 0]} s={[W + (i === 0 || i === rows ? 0.3 : 0), T, RD + 0.1]} c={i === 0 ? '#e6c3a0' : '#fffaf3'} e={0.05} />)}
    <mesh geometry={g} position-y={H + T / 2} material={ROOF} castShadow />
    <Tiles list={tiles} H={H} />
    <Attic s={s} y={H + T} />
    <group position={[W / 2 - 1.5, H + 1.6, -0.3]}><Box p={[0, 0.1, 0]} s={[0.5, 1, 0.5]} c="#ffd9c9" /><Box p={[0, 0.62, 0]} s={[0.62, 0.14, 0.62]} c="#fffaf3" /><Smoke /></group>
  </group>
}
/** 지붕 가운데 튀어나온 다락 그림방. 마지막에 그린 그림이 이젤에 놓인다 */
const AW = 2.5, AH = 1.35, AZ = RD / 2 + 0.62
const GABLE = (() => { const o = new THREE.Shape(); o.moveTo(-AW / 2 - 0.22, 0); o.lineTo(AW / 2 + 0.22, 0); o.lineTo(0, 0.95); o.closePath(); const g = new THREE.ExtrudeGeometry(o, { depth: 0.8, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3 }); g.translate(0, 0, -0.4); return g })()
function Attic({ s, y }: { s: Save; y: number }) {
  const art = s.photos.find((p) => p.kind === 'art'), beads = s.beads[s.beads.length - 1]?.list ?? ['round:pink', 'round:butter', 'round:mint', 'round:sky', 'round:lavender', 'round:pink', 'round:butter']
  return <group position={[0, y, AZ]}>
    <Box p={[0, AH / 2, -0.36]} s={[AW, AH, 0.08]} c="#e9ddff" /><Box p={[0, 0.03, 0]} s={[AW + 0.2, 0.1, 0.86]} c="#e6c3a0" e={0.03} />
    {[-1, 1].map((k) => <Box key={k} p={[k * AW / 2, AH / 2, 0]} s={[0.12, AH, 0.8]} c="#fffaf3" e={0.03} />)}
    <mesh geometry={GABLE} position-y={AH} material={ROOF} castShadow /><mesh position={[0, AH + 0.36, 0.48]} rotation-x={Math.PI / 2} material={WHITE}><cylinderGeometry args={[0.2, 0.2, 0.06, 24]} /></mesh>
    {/* 이젤 */}
    {[-0.26, 0.26].map((x) => <Cyl key={x} p={[x, 0.5, -0.04]} a={0.03} b={0.03} h={0.95} r={[0.12, 0, x * 0.5]} c="#c99468" n={8} />)}<Box p={[0, 0.34, 0.1]} s={[0.86, 0.06, 0.12]} c="#c99468" e={0.02} />
    <Frame id={art?.id} k={art?.at} p={[0, 0.72, 0.1]} w={0.96} h={0.74} c="#ffffff" tilt={0.03} empty="#fff3b8" />
    {/* 구슬 줄과 크레용 통 */}
    {beads.slice(0, 9).map((b, i, l) => { const u = l.length > 1 ? i / (l.length - 1) - 0.5 : 0; return <Ball key={i} p={[u * 2, AH - 0.1 - (0.25 - u * u) * 0.7, 0.3]} s={0.075} c={hex(b.split(':')[1] ?? 'pink')} /> })}
    <Cyl p={[0.86, 0.2, 0.12]} a={0.14} b={0.12} h={0.26} c="#ffffff" />{['#ff8fa3', '#ffd166', '#7fc9f2'].map((c, i) => <Cyl key={c} p={[0.79 + i * 0.07, 0.38, 0.12]} a={0.03} b={0.03} h={0.26} r={[0, 0, (1 - i) * 0.2]} c={c} n={8} />)}
    <Box p={[-0.88, 0.24, 0.05]} s={[0.36, 0.34, 0.34]} c="#9fe0c4" /><Ball p={[-0.88, 0.48, 0.05]} s={0.1} c="#ff9fbc" />
  </group>
}
/** 기와를 한꺼번에 그린다 */
function Tiles({ list, H }: { list: (readonly [number, number])[]; H: number }) {
  const r = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => { const o = new THREE.Object3D(), c = new THREE.Color(); list.forEach(([x, k], i) => { o.position.set(x, H + 0.26 + k * 0.45, RD / 2 + 0.3); o.rotation.x = Math.PI / 2; o.scale.set(1, 0.3, 1.05); o.updateMatrix(); r.current!.setMatrixAt(i, o.matrix); r.current!.setColorAt(i, c.set(k % 2 ? '#ff9db5' : '#ffb3c7')) }); r.current!.instanceMatrix.needsUpdate = true }, [list, H])
  return <instancedMesh key={list.length} ref={r} args={[undefined, undefined, list.length]} frustumCulled={false}><cylinderGeometry args={[0.25, 0.25, 0.14, 18]} /><meshLambertMaterial /></instancedMesh>
}
/** 그림자는 열 번에 한 번만 다시 그린다 (들썩이는 정도라 티가 나지 않는다) */
function CalmShadows() {
  const n = useRef(0)
  useFrame(({ gl }) => { gl.shadowMap.autoUpdate = false; if (n.current++ % 10 === 0 || n.current < 5) gl.shadowMap.needsUpdate = true })
  return null
}
function Smoke() {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => g.current?.children.forEach((m, i) => { const u = (clock.elapsedTime * 0.16 + i / 3) % 1; m.position.set(Math.sin(u * 5 + i) * 0.2, 0.8 + u * 1.7, 0); m.scale.setScalar(Math.sin(u * Math.PI) * 0.26 + 0.001) }))
  return <group ref={g} userData={LIVE}>{[0, 1, 2].map((i) => <mesh key={i}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85} /></mesh>)}</group>
}
/** 풀밭·언덕·구름 (마을도 같이 쓴다) */
export const Outdoors = ({ far = 1 }: { far?: number }) => <>
  <mesh rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[26 * far, 48]} /><meshLambertMaterial color="#c4e8a9" /></mesh>
  {[[-13, -14, 7], [0, -17, 10], [14, -14, 8]].map(([a, b, r]) => <mesh key={a} position={[a * far, -r * 0.45 * far, b * far]}><sphereGeometry args={[r * far, 28, 16]} /><meshLambertMaterial color="#b5de9c" /></mesh>)}
  {[[-7, 7.2, -8, 1], [6.5, 8, -9, 1.2], [1, 9.4, -10, 0.9]].map(([a, b, c, k], i) => <Float key={i} at={i}><group position={[a * far, b * far, c * far]} scale={k * far}>{[[0, 0, 0.8], [0.9, -0.15, 0.55], [-0.85, -0.15, 0.6]].map(([u, v, r], j) => <mesh key={j} position={[u, v, 0]} scale={[r * 1.2, r * 0.75, r * 0.6]}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color="#ffffff" /></mesh>)}</group></Float>)}
</>

/** 정원이 있는 자리 */
const plotAt = (W: number, land: boolean): [number, number] => (land ? [-W / 2 - 2, 0.7] : [-0.8, 6.4])
/** 마당: 누르면 정원이나 마을로 */
function Yard({ s, W, land }: { s: Save; W: number; land: boolean }) {
  const x = land ? W / 2 + 2.3 : 2.1, z = land ? 0.4 : 3
  const plants = useMemo(() => {
    const c = ['pink', 'butter', 'lavender', 'sky', 'red'], o = []
    for (let i = 0; i < 26; i++) { const u = (i * 0.618) % 1, px = (i % 2 ? 1 : -1) * (W / 2 + 0.7 + u * 5), pz = -1 + ((i * 0.37) % 1) * 4; if (Math.hypot(px - x, pz - z) < 1.9 || (land && px < -W / 2 && pz > -1.2)) continue; const k = i % 5 === 0 ? 'tree' : i % 3 ? 'flower' : 'grass'; o.push({ k, x: px * 2 + 8, y: 0, z: pz * 2 + 8, r: i % 4, c: k === 'flower' ? c[i % 5] : 'green' }) }
    return o
  }, [W, x, z, land])
  return <group position-y={-0.06}><Outdoors />
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[Math.sin(i * 0.8) * 0.35, 0.008, 1.7 + i * 0.72]} receiveShadow><circleGeometry args={[0.34 + (i % 2) * 0.06, 20]} /><meshLambertMaterial color="#fff0d9" /></mesh>)}
    <group scale={0.5}><Blocks list={plants} /></group>
    <group position={[x, 0, z]}><mesh rotation-x={-Math.PI / 2} position-y={0.01}><circleGeometry args={[1.5, 32]} /><meshLambertMaterial color="#d9f0bd" /></mesh><group position-y={0.012}><Mini blocks={newest(s) ?? PLANS.house.blocks} k={0.15} /></group></group>
    <Patch s={s} W={W} land={land} />
    {/* 마을 팻말 */}
    <group position={[land ? W / 2 + 0.85 : 2.7, 0, land ? -0.9 : 5.6]}><Cyl p={[0, 0.45, 0]} a={0.06} b={0.07} h={0.9} c="#c99468" /><Box p={[0.05, 0.95, 0.04]} s={[1.05, 0.55, 0.1]} c="#e6b98a" e={0.04} /><Box p={[-0.15, 0.9, 0.1]} s={[0.24, 0.2, 0.03]} c="#ffffff" e={0.01} /><mesh position={[-0.15, 1.08, 0.11]} rotation-y={Math.PI / 4} material={ROOF}><coneGeometry args={[0.2, 0.16, 4]} /></mesh><mesh position={[0.32, 0.95, 0.11]} rotation-z={-Math.PI / 2} material={WHITE}><coneGeometry args={[0.12, 0.2, 3]} /></mesh></group>
    <Friend pet={s.pets.find((p) => p.id === s.pet) ?? s.pets[0]} p={[land ? -2.3 : 0.3, 0, land ? 2.7 : 3.6]} r={0.3} size={0.75} /><Ball p={[land ? -3.1 : -0.7, 0.16, land ? 3 : 4]} s={0.16} c="#ffdf7e" />
  </group>
}

/** 마당의 정원. 심어 둔 것이 자란 만큼 그대로 보인다 */
function Patch({ s, W, land }: { s: Save; W: number; land: boolean }) {
  const [x, z] = plotAt(W, land), K = 0.46, spots = useMemo(() => places(true, 1.85), [])
  const list = useMemo(() => s.garden.flatMap((b, i) => b ? Array.from({ length: many(b.k) }, (_, j) => ({ k: shapeOf(b), x: spots[i][0] + (many(b.k) > 1 ? [-0.36, 0.36, 0][j] : 0) + 7.5, y: 0, z: spots[i][2] + (many(b.k) > 1 ? [0.2, 0.26, -0.3][j] : 0) + 7.5, r: 0, c: b.c })) : []), [s.garden, spots])
  // 아직 아무것도 없으면 빈 밭에 물뿌리개만 놓여 있다
  return <group position={[x, 0, z]} scale={K} rotation-y={land ? 0.12 : 0}>{spots.map((p, i) => <group key={i} position={p}><Box p={[0, 0.14, 0]} s={[1.62, 0.28, 1.62]} c="#e3b98a" e={0.1} /><Box p={[0, 0.25, 0]} s={[1.38, 0.12, 1.38]} c="#a9775a" e={0.04} /></group>)}
    <group position-y={0.3}><Blocks list={list} /></group>
    <group position={[land ? 3.9 : 4.5, 0, 2]} rotation-y={-0.5}><Cyl p={[0, 0.42, 0]} a={0.36} b={0.44} h={0.84} c="#7fbde6" /><Cyl p={[0.6, 0.55, 0]} a={0.07} b={0.1} h={0.8} c="#7fbde6" r={[0, 0, -0.9]} n={12} /><Ball p={[0.93, 0.82, 0]} s={[0.12, 0.16, 0.16]} c="#a9d8f5" /><mesh position={[-0.45, 0.5, 0]}><torusGeometry args={[0.26, 0.06, 8, 18]} /><meshLambertMaterial color="#5aa2d2" /></mesh></group>
  </group>
}

/** 앞마당의 글자 블록 A·B·C: 누르면 영어 모험으로 간다 (위쪽 '영어 모험' 단추와 같은 곳). 땅 위에 쌓여 있다 */
const abcAt = (land: boolean): [number, number] => (land ? [2.7, 3.5] : [-1.7, 4.4])
const ABC_C = ['#ff9db5', '#8fcdf4', '#8fe0b0']
const abcMat = (t: string, c: string) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128
  const g = cv.getContext('2d')!; g.fillStyle = c; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffffff'; g.font = '900 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 70)
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshLambertMaterial({ map: tx })
}
function AbcStack({ at }: { at: [number, number] }) {
  const mats = useMemo(() => ['A', 'B', 'C'].map((t, i) => abcMat(t, ABC_C[i])), [])
  useEffect(() => () => mats.forEach((m) => { m.map?.dispose(); m.dispose() }), [mats])
  const S = 0.5, cube = useMemo(() => new THREE.BoxGeometry(S, S, S), [])
  return <group position={[at[0], -0.06, at[1]]} userData={LIVE}>
    <mesh rotation-x={-Math.PI / 2} position-y={0.012}><circleGeometry args={[0.72, 28]} /><meshLambertMaterial color="#d9f0bd" /></mesh>
    {[[-0.23, S / 2, 0, 0.15], [0.23, S / 2, 0.02, -0.2], [0, S * 1.5, 0.01, 0.1]].map(([x, y, z, r], i) => <mesh key={i} geometry={cube} material={mats[i]} position={[x, y, z]} rotation-y={r} castShadow />)}
  </group>
}
