import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent, events as touches } from '@react-three/fiber'
import * as THREE from 'three'
import type { Doll } from './types'
import { dollTexture, paperTexture, paper } from '../doll/paper'
import type { Mood } from '../doll/Doll'

/** 준비가 끝나기 전에 방을 떠나면 이어 붙일 자리가 이미 없다. 그때는 그냥 넘어간다 */
const safe = (store: Parameters<typeof touches>[0]) => { const e = touches(store); return { ...e, connect: (t: HTMLElement) => { if (t) e.connect?.(t) } } }

/** 모든 3D 방이 쓰는 캔버스. 휴대폰에서 뜨거워지지 않게 해상도를 묶어 둔다 */
export function Stage3D({ children, fov = 34, at = [0, 5, 12] as [number, number, number] }: { children: ReactNode; fov?: number; at?: [number, number, number] }) {
  return <Canvas events={safe} shadows="soft" dpr={[1, 1.6]} camera={{ fov, position: at, near: 0.1, far: 160 }} gl={{ antialias: true, powerPreference: 'low-power' }} onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping }}>{children}</Canvas>
}
/** 따뜻하고 부드러운 빛 */
export function Light({ size = 14, warm = '#fff3e2', sky = '#ffffff', ground = '#ffd9c9', shadow = 1024 }: { size?: number; warm?: string; sky?: string; ground?: string; shadow?: number }) {
  return <><hemisphereLight args={[sky, ground, 1.75]} />
    <directionalLight position={[size * 0.5, size, size * 0.65]} intensity={1.7} color={warm} castShadow shadow-mapSize={[shadow, shadow]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-radius={5}
      shadow-camera-left={-size} shadow-camera-right={size} shadow-camera-top={size} shadow-camera-bottom={-size} shadow-camera-near={0.5} shadow-camera-far={size * 3.5} /></>
}

const mats = new Map<string, THREE.MeshLambertMaterial>()
/** 색마다 재질 하나를 나눠 쓴다 */
export function mat(c: string) {
  let m = mats.get(c)
  if (!m) { m = new THREE.MeshLambertMaterial({ color: c }); mats.set(c, m) }
  return m
}
export const SPHERE = new THREE.SphereGeometry(1, 24, 18)
const shadowTex = (() => {
  let t: THREE.Texture | null = null
  return () => {
    if (t) return t
    const c = document.createElement('canvas'); c.width = c.height = 64
    const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 2, 32, 32, 32)
    r.addColorStop(0, 'rgba(110,60,50,.42)'); r.addColorStop(1, 'rgba(110,60,50,0)')
    g.fillStyle = r; g.fillRect(0, 0, 64, 64)
    return (t = new THREE.CanvasTexture(c))
  }
})()
/** 발밑 그림자 (움직이는 것에 쓴다. 진짜 그림자보다 훨씬 싸다) */
export const Blob = ({ r = 0.5, y = 0.012 }: { r?: number; y?: number }) => <mesh rotation-x={-Math.PI / 2} position-y={y} scale={[r * 2, r * 1.5, 1]} renderOrder={1}><planeGeometry /><meshBasicMaterial map={shadowTex()} transparent depthWrite={false} /></mesh>

const v = new THREE.Vector3()
/** 카메라를 보게 세로축으로만 돈다 */
export function Face({ children }: { children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ camera }) => { const o = g.current; if (!o) return; o.getWorldPosition(v); const p = o.parent!.getWorldQuaternion(new THREE.Quaternion()), e = new THREE.Euler().setFromQuaternion(p, 'YXZ'); o.rotation.y = Math.atan2(camera.position.x - v.x, camera.position.z - v.z) - e.y })
  return <group ref={g}>{children}</group>
}
function Sheet({ tex, w, h }: { tex: THREE.Texture | null; w: number; h: number }) {
  return tex ? <mesh position-y={h / 2} castShadow={false}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} alphaTest={0.4} side={THREE.DoubleSide} toneMapped={false} /></mesh> : null
}
/** 아이가 꾸민 그대로 서 있는 종이 인형. h 는 키 */
export function PaperDoll({ d, h = 1.6, mood = 'open', shadow = true, onTap }: { d: Doll; h?: number; mood?: Mood; shadow?: boolean; onTap?: (e: ThreeEvent<MouseEvent>) => void }) {
  const [tex, setTex] = useState<THREE.Texture | null>(null)
  useEffect(() => { let ok = true; void dollTexture(d, mood).then((t) => ok && setTex(t)); return () => { ok = false } }, [d, mood])
  // 그림 아래쪽 여백만큼 내려 발이 바닥에 닿게 한다
  return <group onClick={onTap}>{shadow && <Blob r={h * 0.24} />}<group position-y={-h * 0.03}><Sheet tex={tex} w={(h * 560) / 900} h={h} /></group></group>
}
/** svg 그림을 세워 둔 종이 판 (음식, 스티커) */
export function PaperArt({ id, art, box, w, h, px = 256, edge = 5 }: { id: string; art: ReactElement; box: string; w: number; h: number; px?: number; edge?: number }) {
  const [tex, setTex] = useState<THREE.Texture | null>(null)
  useEffect(() => { let ok = true; void paperTexture(id, () => paper(art, box, px, Math.round((px * h) / w), edge)).then((t) => ok && setTex(t)); return () => { ok = false } }, [id])
  return <Sheet tex={tex} w={w} h={h} />
}
/** 사진(Blob)을 그림으로 */
export function usePhoto(blob: Blob | undefined) {
  const [tex, setTex] = useState<THREE.Texture | null>(null)
  useEffect(() => {
    if (!blob) { setTex(null); return }
    let ok = true, t: THREE.Texture | undefined
    const u = URL.createObjectURL(blob)
    new THREE.TextureLoader().load(u, (x) => { URL.revokeObjectURL(u); x.colorSpace = THREE.SRGBColorSpace; t = x; if (ok) setTex(x); else x.dispose() })
    return () => { ok = false; t?.dispose() }
  }, [blob])
  return tex
}

/** 화면을 사진(JPEG)으로 남긴다 */
export function useShot() {
  const { gl, scene, camera } = useThree()
  return useMemo(() => (w = 960) => new Promise<Blob | null>((ok) => {
    gl.render(scene, camera)
    const s = gl.domElement, c = document.createElement('canvas'), k = w / s.width
    c.width = w; c.height = Math.round(s.height * k)
    c.getContext('2d')!.drawImage(s, 0, 0, c.width, c.height)
    c.toBlob(ok, 'image/jpeg', 0.86)
  }), [gl, scene, camera])
}

/** 반짝이·하트가 퐁퐁 올라온다. k 가 바뀔 때마다 한 번 */
export function Puff({ k, c = '#ff8fb0', n = 7, heart = true, at = [0, 1, 0] as [number, number, number] }: { k: number; c?: string; n?: number; heart?: boolean; at?: [number, number, number] }) {
  const g = useRef<THREE.Group>(null), t = useRef(9)
  useEffect(() => { if (k) t.current = 0 }, [k])
  const geo = useMemo(() => {
    if (!heart) return new THREE.OctahedronGeometry(0.09)
    const s = new THREE.Shape(); s.moveTo(0, -0.1); s.bezierCurveTo(-0.2, 0.04, -0.1, 0.16, 0, 0.06); s.bezierCurveTo(0.1, 0.16, 0.2, 0.04, 0, -0.1)
    return new THREE.ShapeGeometry(s, 6)
  }, [heart])
  useFrame(({ camera }, dt) => {
    const o = g.current; if (!o) return
    t.current += dt; o.visible = t.current < 1.5
    if (!o.visible) return
    o.children.forEach((m, i) => { const u = Math.max(0, t.current - i * 0.07), a = i * 2.4; m.position.set(Math.cos(a) * (0.15 + u * 0.35), u * 1.1, Math.sin(a) * 0.25); m.scale.setScalar(Math.max(0.001, Math.sin(Math.min(1, u / 1.1) * Math.PI) * 1.2)); m.quaternion.copy(camera.quaternion) })
  })
  return <group ref={g} position={at} visible={false}>{Array.from({ length: n }, (_, i) => <mesh key={i} geometry={geo}><meshBasicMaterial color={c} side={THREE.DoubleSide} /></mesh>)}</group>
}
/** 부드럽게 다가가기: 프레임 빠르기와 상관없이 같은 느낌 */
export const ease = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))
export const easeAngle = (a: number, b: number, k: number, dt: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * (1 - Math.exp(-k * dt)) }
