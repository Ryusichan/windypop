import { memo, useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Block } from '../core/types'
import { hex } from '../core/colors'
import { ease } from '../core/three'
import { LIVE } from '../core/still'
import { geo, SHAPES, tintMat, VMAT } from './shapes'
import { centre, foot } from './grid'
import { scenery, THEMES } from './plans'

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color()
const matrix = (b: Block, sx = 1, sy = 1) => M.compose(P.set(...centre(b)), Q.setFromAxisAngle(UP, (b.r * Math.PI) / 2), S.set(sx, sy, sx))

/** 같은 모양을 한꺼번에 그린다 */
function Batch({ k, list, pop, shadow }: { k: string; list: Block[]; pop?: MutableRefObject<{ b: Block | null; t: number }>; shadow: boolean }) {
  const g = geo(k), a = useRef<THREE.InstancedMesh>(null), z = useRef<THREE.InstancedMesh>(null), cap = Math.ceil(list.length / 24) * 24
  useLayoutEffect(() => {
    for (const m of [a.current, z.current]) {
      if (!m) continue
      m.count = list.length
      list.forEach((b, i) => { m.setMatrixAt(i, matrix(b)); if (m === a.current) m.setColorAt(i, C.set(hex(b.c))) })
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
  }, [list, cap])
  useFrame((_, dt) => {
    const p = pop?.current
    if (!p?.b || p.b.k !== k) return
    const i = list.indexOf(p.b); if (i < 0) return
    p.t += dt
    // 퐁 하고 눌렸다가 돌아온다
    const u = Math.min(1, p.t / 0.34), w = Math.sin(u * Math.PI * 2) * (1 - u) * 0.22
    for (const m of [a.current, z.current]) if (m) { m.setMatrixAt(i, matrix(p.b, 1 + w, 1 - w)); m.instanceMatrix.needsUpdate = true }
    if (u >= 1) p.b = null
  })
  return <>{g.tint && <instancedMesh key={'a' + cap} ref={a} args={[g.tint, VMAT, cap]} castShadow={shadow} receiveShadow frustumCulled={false} dispose={null} />}
    {g.fixed && <instancedMesh key={'z' + cap} ref={z} args={[g.fixed, VMAT, cap]} castShadow={shadow} receiveShadow frustumCulled={false} dispose={null} />}</>
}
/** 그네가 지금 기운 만큼. 타는 인형도 같은 값으로 움직인다. 탈 때는 크게 흔들린다 */
export const riding = { b: null as Block | null, k: 0 }
export const swingAt = (t: number, b: Block) => Math.sin(t * 2.3 + b.x) * (0.1 + (riding.b === b ? riding.k : 0))
/** 바람 (짓기 화면의 '바람 불기'): k 는 지금 세기 0~1, amp 는 탑이 흔들리는 크기, until 까지 분다 */
export const windy = { k: 0, amp: 0, until: 0 }
if (import.meta.env.DEV) (window as unknown as { windy: unknown }).windy = windy
/** 바람이 불면 지은 것이 땅을 축으로 살짝 흔들린다 (넘어지지는 않는다) */
export function Sway({ children }: { children: ReactNode }) {
  const r = useRef<THREE.Group>(null)
  useFrame(({ clock }, dt) => {
    windy.k = ease(windy.k, performance.now() < windy.until ? 1 : 0, performance.now() < windy.until ? 3 : 1.5, Math.min(dt, 0.05))
    const o = r.current; if (!o) return
    const t = clock.elapsedTime, a = windy.amp * windy.k
    o.rotation.z = Math.sin(t * 4.2) * a; o.rotation.x = Math.sin(t * 3.1 + 1) * a * 0.4
  })
  return <group ref={r}>{children}</group>
}
/** 걸어 다니는 인형의 자리 (문이 저절로 열린다) */
export type Walker = MutableRefObject<{ x: number; y: number; z: number; on: boolean }>
function Moving({ b, near }: { b: Block; near?: Walker }) {
  const s = SHAPES[b.k], mv = s.move!, g = geo(b.k), r = useRef<THREE.Group>(null), open = useRef(0), t0 = useMemo(() => Math.random() * 6, [])
  const [x, y, z] = centre(b)
  useFrame(({ clock }, dt) => {
    const o = r.current; if (!o) return
    const t = clock.elapsedTime
    if (mv.kind === 'spin') o.rotation.z -= dt * (0.7 + windy.k * 7)
    else if (mv.kind === 'turn') o.rotation.y = -t * 0.55
    else if (mv.kind === 'swing') o.rotation.x = swingAt(t, b)
    else if (mv.kind === 'wave') o.rotation.y = Math.sin(t * (2.2 + windy.k * 5) + t0) * (0.35 + windy.k * 0.35)
    else {
      const n = near?.current, go = n?.on && Math.hypot(n.x - x, n.z - z) < 1.9 && Math.abs(n.y - y) < 1.4
      open.current = ease(open.current, go ? 1 : 0, 6, Math.min(dt, 0.05))
      if (mv.kind === 'door') o.rotation.y = -open.current * 1.5; else o.position.y = mv.at[1] + open.current * 1.55
    }
  })
  return <group position={[x, y, z]} rotation-y={(b.r * Math.PI) / 2}><group ref={r} position={mv.at} userData={LIVE}>{g.moveTint && <mesh geometry={g.moveTint} material={tintMat(hex(b.c))} castShadow dispose={null} />}{g.moveFixed && <mesh geometry={g.moveFixed} material={VMAT} castShadow dispose={null} />}</group></group>
}
export const Blocks = memo(function Blocks({ list, pop, near, shadow = true }: { list: Block[]; pop?: MutableRefObject<{ b: Block | null; t: number }>; near?: Walker; shadow?: boolean }) {
  const by = useMemo(() => { const m: Record<string, Block[]> = {}; for (const b of list) if (SHAPES[b.k]) (m[b.k] ??= []).push(b); return m }, [list])
  return <>{Object.entries(by).map(([k, l]) => <Batch key={k} k={k} list={l} pop={pop} shadow={shadow} />)}{list.map((b, i) => SHAPES[b.k]?.move && <Moving key={b.k + i} b={b} near={near} />)}</>
})

/** 비치는 블록 (놓일 자리, 따라 짓기 안내) */
const GHOST = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.34, depthWrite: false })
/** solid: 놓인 블록을 옮길 때는 거의 진짜처럼 보인다 (원본은 숨긴다) */
export function Ghost({ b, c, strong, beat, solid }: { b: Block; c?: string; strong?: boolean; beat?: boolean; solid?: boolean }) {
  const g = geo(b.k), r = useRef<THREE.Group>(null), m = useMemo(() => { const x = GHOST.clone(); x.color.set(c ? hex(c) : '#ffffff'); x.opacity = solid ? 0.95 : strong ? 0.72 : 0.34; return x }, [c, strong, solid])
  useEffect(() => () => m.dispose(), [m])
  useFrame(({ clock }) => { if (beat && r.current) { const k = 1 + Math.sin(clock.elapsedTime * 4) * 0.035; r.current.scale.set(k, k, k); m.opacity = 0.62 + Math.sin(clock.elapsedTime * 4) * 0.22 } })
  return <group ref={r} position={centre(b)} rotation-y={(b.r * Math.PI) / 2}>{[g.tint, g.fixed].map((x, i) => x && <mesh key={i} geometry={x} material={m} dispose={null} renderOrder={3} />)}{SHAPES[b.k].move && <group position={SHAPES[b.k].move!.at}>{[g.moveTint, g.moveFixed].map((x, i) => x && <mesh key={i} geometry={x} material={m} dispose={null} renderOrder={3} />)}</group>}</group>
}
/** 고른 블록·놓일 자리를 감싸는 초록 빛 (붉은빛은 '안 돼'처럼 보여서 쓰지 않는다) */
export function Pick({ b }: { b: Block }) {
  const r = useRef<THREE.Mesh>(null), [w, d] = foot(b.k, b.r), h = SHAPES[b.k].h, [x, y, z] = centre(b)
  useFrame(({ clock }) => { if (r.current) (r.current.material as THREE.MeshBasicMaterial).opacity = 0.26 + Math.sin(clock.elapsedTime * 5) * 0.1 })
  return <mesh ref={r} position={[x, y + h / 2, z]} renderOrder={4}><boxGeometry args={[w + 0.1, h + 0.1, d + 0.1]} /><meshBasicMaterial color="#4fd58a" transparent depthWrite={false} /></mesh>
}

/** 땅과 하늘 */
export const Land = memo(function Land({ theme, grid = true }: { theme: string; grid?: boolean }) {
  const t = THEMES[theme] ?? THEMES.princess, deco = useMemo(() => scenery(theme), [theme])
  const check = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 64
    const g = c.getContext('2d')!; g.fillStyle = t.land; g.fillRect(0, 0, 64, 64); g.fillStyle = t.check; g.beginPath(); g.roundRect(1, 1, 30, 30, 5); g.roundRect(33, 33, 30, 30, 5); g.fill()
    const x = new THREE.CanvasTexture(c); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(8, 8); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; x.magFilter = THREE.LinearFilter
    return x
  }, [t])
  useEffect(() => () => check.dispose(), [check])
  return <><color attach="background" args={[t.sky]} /><fog attach="fog" args={[t.sky, 30, 60]} />
    <mesh position-y={-0.65} receiveShadow><cylinderGeometry args={[13.6, 12.4, 1.28, 56]} /><meshLambertMaterial attach="material-0" color={t.side} /><meshLambertMaterial attach="material-1" color={t.land} /><meshLambertMaterial attach="material-2" color={t.side} /></mesh>
    {grid && <mesh rotation-x={-Math.PI / 2} position-y={0.004} receiveShadow><planeGeometry args={[16, 16]} /><meshLambertMaterial map={check} /></mesh>}
    <Blocks list={deco} shadow={false} />
    {[[-22, -3, -16, 5], [20, -4, -20, 6], [0, -5, -28, 7], [-26, -5, 8, 5], [25, -5, 6, 5]].map(([x, y, z, s], i) => <group key={i} position={[x, y, z]}>{[[0, 0, 1], [0.9, -0.2, 0.7], [-0.9, -0.2, 0.75]].map(([a, b, r], j) => <mesh key={j} position={[a * s, b * s, 0]} scale={[r * s, r * s * 0.62, r * s * 0.6]}><sphereGeometry args={[1, 18, 12]} /><meshBasicMaterial color={t.far} fog={false} /></mesh>)}</group>)}
  </>
})
