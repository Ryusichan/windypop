import { useRef, type MutableRefObject, type ReactNode, type PointerEvent as RPE } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ease, easeAngle, useShot } from './three'

/** 바라보는 곳. 숫자를 바꾸면 카메라가 부드럽게 따라간다 */
export interface View { yaw: number; pitch: number; dist: number; at: [number, number, number]; min: number; max: number; lo: number; hi: number; /** 두 손가락으로 옮길 수 있는 거리 */ roam: number; /** 좌우로 돌릴 수 있는 만큼 (없으면 한 바퀴) */ swing?: number }
export interface Eye { camera: THREE.Camera; el: HTMLElement; shot: (w?: number) => Promise<Blob | null> }
/** 캔버스 안: 카메라를 움직이고, 바깥에서 쓸 눈을 내어 준다 */
export function Rig({ view, eye, speed = 7 }: { view: MutableRefObject<View>; eye: MutableRefObject<Eye | null>; speed?: number }) {
  const { camera, gl } = useThree(), shot = useShot(), c = useRef<View | null>(null)
  eye.current = { camera, el: gl.domElement, shot }
  if (import.meta.env.DEV) Object.assign(window, { eye: eye.current, gl })
  useFrame(({ size }, raw) => {
    const v = view.current, dt = Math.min(raw, 0.06), s = (c.current ??= { ...v, at: [...v.at] })
    s.yaw = easeAngle(s.yaw, v.yaw, speed + 3, dt); s.pitch = ease(s.pitch, v.pitch, speed + 3, dt); s.dist = ease(s.dist, v.dist, speed, dt)
    for (const i of [0, 1, 2]) s.at[i] = ease(s.at[i], v.at[i], speed, dt)
    // 세로 화면에서는 가로가 잘리지 않게 물러선다
    const d = s.dist * Math.max(1, 1.02 / (size.width / size.height)), k = Math.cos(s.pitch) * d
    camera.position.set(s.at[0] + Math.sin(s.yaw) * k, s.at[1] + Math.sin(s.pitch) * d, s.at[2] + Math.cos(s.yaw) * k)
    camera.lookAt(s.at[0], s.at[1], s.at[2])
  }, -1)
  return null
}
const R = new THREE.Raycaster(), P = new THREE.Vector2()
/** 화면 자리에서 나가는 빛 */
export function rayAt(eye: Eye | null, e: { clientX: number; clientY: number }) {
  if (!eye) return null
  const b = eye.el.getBoundingClientRect()
  P.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1)
  eye.camera.updateMatrixWorld(); R.setFromCamera(P, eye.camera)
  return R
}
type Pt = { clientX: number; clientY: number }
/** 손가락 하나로 돌리기, 둘로 확대·옮기기, 톡 누르기. onGrab 이 true 면 그 손가락은 물건을 끈다 */
export function Touch({ view, eye, onTap, onHold, onGrab, onDrag, onLet, children }: { view: MutableRefObject<View>; eye: MutableRefObject<Eye | null>; onTap?: (e: Pt) => void; onHold?: (e: Pt) => void; onGrab?: (e: Pt) => boolean; onDrag?: (e: Pt) => void; onLet?: (e: Pt | null) => void; children: ReactNode }) {
  const pts = useRef(new Map<number, { x: number; y: number }>()), s = useRef({ x: 0, y: 0, go: false, grab: false, many: false, hold: 0 })
  const span = () => { const [a, b] = [...pts.current.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }
  const down = (e: RPE) => {
    if (e.target !== eye.current?.el) return
    e.currentTarget.setPointerCapture(e.pointerId); pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = s.current; clearTimeout(g.hold)
    if (pts.current.size > 1) { g.many = true; if (g.grab) { g.grab = false; onLet?.(null) } return }
    const at = { clientX: e.clientX, clientY: e.clientY }
    s.current = { x: e.clientX, y: e.clientY, go: false, many: false, grab: onGrab?.(at) ?? false, hold: onHold ? window.setTimeout(() => { const n = s.current; if (!n.go && !n.many && pts.current.size) { n.many = true; onHold(at) } }, 480) : 0 }
  }
  const move = (e: RPE) => {
    const was = pts.current.get(e.pointerId), g = s.current, v = view.current; if (!was) return
    if (pts.current.size > 1) {
      const a = span(); pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); const b = span()
      v.dist = Math.min(v.max, Math.max(v.min, (v.dist * a.d) / Math.max(20, b.d)))
      const k = v.dist * 0.0016, dx = (a.x - b.x) * k, dy = (a.y - b.y) * k, c = Math.cos(v.yaw), n = Math.sin(v.yaw)
      v.at[0] = Math.max(-v.roam, Math.min(v.roam, v.at[0] + dx * c + dy * n)); v.at[2] = Math.max(-v.roam, Math.min(v.roam, v.at[2] - dx * n + dy * c))
      return
    }
    if (!g.go && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 10) { g.go = true; clearTimeout(g.hold) }
    if (g.go && !g.many) { if (g.grab) onDrag?.(e); else { v.yaw -= (e.clientX - was.x) * 0.0075; if (v.swing) v.yaw = Math.min(v.swing, Math.max(-v.swing, v.yaw)); v.pitch = Math.min(v.hi, Math.max(v.lo, v.pitch + (e.clientY - was.y) * 0.006)) } }
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  const up = (e: RPE, ok: boolean) => {
    if (!pts.current.delete(e.pointerId)) return
    const g = s.current; clearTimeout(g.hold)
    if (g.grab) { g.grab = false; onLet?.(ok && g.go ? e : null); if (g.go) return }
    if (ok && !g.go && !g.many) onTap?.(e)
  }
  return <div className="touch" onPointerDown={down} onPointerMove={move} onPointerUp={(e) => up(e, true)} onPointerCancel={(e) => up(e, false)}
    onWheel={(e) => { const v = view.current; v.dist = Math.min(v.max, Math.max(v.min, v.dist * (1 + e.deltaY * 0.001))) }}>{children}</div>
}
