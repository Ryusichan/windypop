import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { go, useGame, type Room } from '../core/store'
import type { Save } from '../core/types'
import { Ball, Box, Cyl, Flat } from '../core/kit'
import { Stage3D } from '../core/three'
import { Btn, Cloud, Hand } from '../core/ui'
import { Rig, Touch, rayAt, type Eye, type View } from '../core/view'
import { again, say } from '../core/voice'
import { sfx } from '../core/sfx'
import { Blocks } from '../blocks/World'
import { PLANS } from '../blocks/plans'
import { Cell, Float, Friend, Mini, RD, RH, ROOMS, RW, newest } from './rooms'

/** 가로 화면은 3칸 2층, 세로 화면은 2칸 3층 */
const WIDE = ['fashion', 'album', 'blocks', 'cook', 'party', 'pets'], TALL = ['album', 'blocks', 'fashion', 'cook', 'party', 'pets']
const T = 0.14

export default function Home() {
  const s = useGame((g) => g.s), [land, setLand] = useState(innerWidth > innerHeight), [into, setInto] = useState(false), [hint, setHint] = useState(false)
  const cols = land ? 3 : 2, rows = land ? 2 : 3, list = land ? WIDE : TALL, W = cols * RW + (cols + 1) * T, H = rows * (RH + T)
  const base = useMemo<View>(() => ({ yaw: 0, pitch: 0.1, dist: land ? 14.6 * Math.max(1, 1.7 / (innerWidth / innerHeight)) : 11.2, at: [0, land ? 2.5 : 3.55, 0.6], min: 7, max: 20, lo: 0.03, hi: 0.45, roam: 2.2, swing: 0.38 }), [land])
  const view = useRef(base), eye = useRef<Eye | null>(null), busy = useRef(false)
  useEffect(() => { view.current = { ...base, at: [...base.at] } }, [base])
  useEffect(() => {
    const f = () => setLand(innerWidth > innerHeight); addEventListener('resize', f)
    const t = setTimeout(() => say('어서 와! 어디에서 놀까? 방을 눌러 봐!', 'Welcome! Where shall we play?'), 500), h = setTimeout(() => setHint(true), 7000)
    return () => { removeEventListener('resize', f); clearTimeout(t); clearTimeout(h) }
  }, [])
  const at = (i: number): [number, number] => [(i % cols - (cols - 1) / 2) * (RW + T), (rows - 1 - Math.floor(i / cols)) * (RH + T) + T / 2]
  const enter = (k: string, p: [number, number, number], line: [string, string]) => {
    if (busy.current) return
    busy.current = true; setInto(true); sfx.twinkle(); say(...line)
    view.current = { ...view.current, yaw: 0, pitch: 0.12, dist: land ? 5 : 3, at: p }
    setTimeout(() => go(k as Room), 820)
  }
  const tap = (e: { clientX: number; clientY: number }) => {
    const r = rayAt(eye.current, e)?.ray; if (!r) return
    // 집 앞면(z = RD/2)과 만나는 곳이 어느 방인가
    const u = (RD / 2 - r.origin.z) / r.direction.z, x = r.origin.x + r.direction.x * u, y = r.origin.y + r.direction.y * u
    for (let i = 0; i < list.length; i++) { const [cx, cy] = at(i); if (Math.abs(x - cx) < RW / 2 + 0.07 && y > cy - 0.05 && y < cy + RH + 0.05) return enter(list[i], [cx, cy + 1.1, 0], ROOMS[list[i]].say) }
    if (y < 0.2 || (y < 2.4 && Math.abs(x) > W / 2)) return enter('village', [0, 0.3, 4.5], ['우리 마을! 산책하러 가자!', "Let's go to our village!"])
    sfx.pop(); say('어디에서 놀까? 방을 눌러 봐!', 'Tap a room!')
  }
  const doll = s.dolls.find((d) => d.id === s.doll) ?? s.dolls[0]
  return <div className="room full home"><div className="stage"><Touch view={view} eye={eye} onTap={tap}><Stage3D fov={34} at={[0, 4, 18]}><Rig view={view} eye={eye} speed={5} /><CalmShadows /><color attach="background" args={['#cfeafc']} /><hemisphereLight args={['#ffffff', '#ffe3d6', 2.1]} /><directionalLight position={[3.5, 7, 15]} intensity={1.45} color="#fff3e2" castShadow shadow-mapSize={[1536, 1536]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-6} shadow-camera-far={40} />
      {list.map((k, i) => { const [x, y] = at(i); return <group key={k} position={[x, y, 0]}><Cell k={k} p={{ s, doll }} /></group> })}
      <Shell W={W} H={H} cols={cols} rows={rows} /><Yard s={s} W={W} land={land} />
    </Stage3D></Touch></div>
    <div className="bar"><Btn label="보호자 방" className="small gear" onTap={() => go('parent')}><svg viewBox="0 0 64 64"><path d="M32 6l5 8 9-2 2 9 9 5-5 8 2 10-9 2-4 8-9-3-9 3-4-8-9-2 2-10-5-8 9-5 2-9 9 2z" fill="#d8c8be" stroke="#d8c8be" strokeWidth="4" strokeLinejoin="round" /><circle cx="32" cy="32" r="9" fill="#fffdf8" /></svg></Btn><div className="bar-mid" /><Btn label="다시 듣기" className="cloud" onTap={again}><Cloud /></Btn></div>
    {hint && !into && !Object.keys(s.stickers).length && <svg className="homehand" viewBox="-60 -20 120 130"><Hand x={0} y={0} /></svg>}
    {into && <div className="into" />}
  </div>
}

const ROOF = new THREE.MeshLambertMaterial({ color: '#ff9db5' }), WHITE = new THREE.MeshLambertMaterial({ color: '#ffffff' })
/** 바깥벽·층 바닥·지붕 */
function Shell({ W, H, cols, rows }: { W: number; H: number; cols: number; rows: number }) {
  const g = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-W / 2 - 0.3, 0); s.lineTo(W / 2 + 0.3, 0); s.lineTo(W / 2 - 1.2, 1.5); s.lineTo(-W / 2 + 1.2, 1.5); s.closePath(); const x = new THREE.ExtrudeGeometry(s, { depth: RD + 0.4, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }); x.translate(0, 0, -RD / 2 - 0.2); return x }, [W])
  const tiles = useMemo(() => [0, 1, 2].flatMap((r) => { const n = Math.floor((W - r * 0.85) / 0.5); return Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 0.5, r] as const) }), [W])
  return <group>
    {Array.from({ length: cols + 1 }, (_, i) => <Box key={'v' + i} p={[-W / 2 + T / 2 + i * (RW + T), H / 2, 0]} s={[T, H, RD + 0.04]} c="#fffaf3" e={0.04} />)}
    {Array.from({ length: rows + 1 }, (_, i) => <Box key={'h' + i} p={[0, i * (RH + T), 0]} s={[W + (i === 0 || i === rows ? 0.3 : 0), T, RD + 0.1]} c={i === 0 ? '#e6c3a0' : '#fffaf3'} e={0.05} />)}
    <mesh geometry={g} position-y={H + T / 2} material={ROOF} castShadow />
    <Tiles list={tiles} H={H} />
    <group position={[0, H + 0.82, RD / 2 + 0.42]}><mesh rotation-x={Math.PI / 2} material={WHITE}><cylinderGeometry args={[0.5, 0.5, 0.12, 32]} /></mesh><Flat p={[0, 0, 0.07]} w={0.8} h={0} c="#fff3b8" round /><Box p={[0, 0, 0.08]} s={[0.06, 0.8, 0.03]} c="#ffffff" e={0.01} /><Box p={[0, 0, 0.08]} s={[0.8, 0.06, 0.03]} c="#ffffff" e={0.01} /></group>
    <group position={[W / 2 - 1.5, H + 1.6, -0.3]}><Box p={[0, 0.1, 0]} s={[0.5, 1, 0.5]} c="#ffd9c9" /><Box p={[0, 0.62, 0]} s={[0.62, 0.14, 0.62]} c="#fffaf3" /><Smoke /></group>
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
  return <group ref={g}>{[0, 1, 2].map((i) => <mesh key={i}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85} /></mesh>)}</group>
}
/** 풀밭·언덕·구름 (마을도 같이 쓴다) */
export const Outdoors = ({ far = 1 }: { far?: number }) => <>
  <mesh rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[26 * far, 48]} /><meshLambertMaterial color="#c4e8a9" /></mesh>
  {[[-13, -14, 7], [0, -17, 10], [14, -14, 8]].map(([a, b, r]) => <mesh key={a} position={[a * far, -r * 0.45 * far, b * far]}><sphereGeometry args={[r * far, 28, 16]} /><meshLambertMaterial color="#b5de9c" /></mesh>)}
  {[[-7, 7.2, -8, 1], [6.5, 8, -9, 1.2], [1, 9.4, -10, 0.9]].map(([a, b, c, k], i) => <Float key={i} at={i}><group position={[a * far, b * far, c * far]} scale={k * far}>{[[0, 0, 0.8], [0.9, -0.15, 0.55], [-0.85, -0.15, 0.6]].map(([u, v, r], j) => <mesh key={j} position={[u, v, 0]} scale={[r * 1.2, r * 0.75, r * 0.6]}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color="#ffffff" /></mesh>)}</group></Float>)}
</>

/** 마당: 여기를 누르면 마을로 */
function Yard({ s, W, land }: { s: Save; W: number; land: boolean }) {
  const x = land ? W / 2 + 2.3 : 2.1, z = land ? 0.4 : 3
  const plants = useMemo(() => {
    const c = ['pink', 'butter', 'lavender', 'sky', 'red'], o = []
    for (let i = 0; i < 26; i++) { const u = (i * 0.618) % 1, px = (i % 2 ? 1 : -1) * (W / 2 + 0.7 + u * 5), pz = -1 + ((i * 0.37) % 1) * 4; if (Math.hypot(px - x, pz - z) < 1.9 || (land && Math.abs(px + W / 2 + 1.9) < 1.4 && pz > 0.2)) continue; const k = i % 5 === 0 ? 'tree' : i % 3 ? 'flower' : 'grass'; o.push({ k, x: px * 2 + 8, y: 0, z: pz * 2 + 8, r: i % 4, c: k === 'flower' ? c[i % 5] : 'green' }) }
    return o
  }, [W, x, z, land])
  return <group position-y={-0.06}><Outdoors />
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[Math.sin(i * 0.8) * 0.35, 0.008, 1.7 + i * 0.72]} receiveShadow><circleGeometry args={[0.34 + (i % 2) * 0.06, 20]} /><meshLambertMaterial color="#fff0d9" /></mesh>)}
    <group scale={0.5}><Blocks list={plants} /></group>
    <group position={[x, 0, z]}><mesh rotation-x={-Math.PI / 2} position-y={0.01}><circleGeometry args={[1.5, 32]} /><meshLambertMaterial color="#d9f0bd" /></mesh><group position-y={0.012}><Mini blocks={newest(s) ?? PLANS.house.blocks} k={0.15} /></group></group>
    {/* 마을 팻말 */}
    <group position={[land ? -W / 2 - 1.4 : -1.7, 0, land ? 1.6 : 4.3]}><Cyl p={[0, 0.45, 0]} a={0.06} b={0.07} h={0.9} c="#c99468" /><Box p={[0.05, 0.95, 0.04]} s={[1.05, 0.55, 0.1]} c="#e6b98a" e={0.04} /><Box p={[-0.15, 0.9, 0.1]} s={[0.24, 0.2, 0.03]} c="#ffffff" e={0.01} /><mesh position={[-0.15, 1.08, 0.11]} rotation-y={Math.PI / 4} material={ROOF}><coneGeometry args={[0.2, 0.16, 4]} /></mesh><mesh position={[0.32, 0.95, 0.11]} rotation-z={-Math.PI / 2} material={WHITE}><coneGeometry args={[0.12, 0.2, 3]} /></mesh></group>
    <Friend pet={s.pets.find((p) => p.id === s.pet) ?? s.pets[0]} p={[land ? -W / 2 - 2.6 : 0.3, 0, land ? 2 : 3.6]} r={0.3} size={0.75} /><Ball p={[land ? -W / 2 - 3.4 : -0.7, 0.16, land ? 2.2 : 4]} s={0.16} c="#ffdf7e" />
  </group>
}
