// 블록·식물·집 장식을 빚는 도구.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type G = THREE.BufferGeometry
/** 숫자면 고른 색의 밝기(1 = 그대로), 글자면 늘 그 색 */
export type Ink = number | string
export type Part = { g: G; c: Ink }
export type V3 = [number, number, number]
export const put = (g: G, p: V3, c: Ink, r?: V3, s?: V3): Part => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r ?? [0, 0, 0]))), new THREE.Vector3(...(s ?? [1, 1, 1])))
  return { g: g.applyMatrix4(m), c }
}
/** y 는 바닥 높이 */
export const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: Ink = 1, r = 0.06, rot?: V3) => put(new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), [x, y + h / 2, z], c, rot)
export const cyl = (a: number, b: number, h: number, x: number, y: number, z: number, c: Ink = 1, n = 20, rot?: V3) => put(new THREE.CylinderGeometry(a, b, h, n, 1), [x, y + h / 2, z], c, rot)
export const ball = (r: number, x: number, y: number, z: number, c: Ink = 1, s?: V3) => put(new THREE.SphereGeometry(r, 14, 10), [x, y, z], c, undefined, s)
export const ring = (r: number, t: number, x: number, y: number, z: number, c: Ink, rot?: V3, arc?: number) => put(new THREE.TorusGeometry(r, t, 8, 22, arc), [x, y, z], c, rot)
export const ext = (f: (s: THREE.Shape) => void, d: number, x: number, y: number, z: number, c: Ink = 1, b = 0.05, rot?: V3) => {
  const s = new THREE.Shape(); f(s)
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - b * 2), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 10 })
  g.translate(0, 0, -(d - b * 2) / 2)
  return put(g, [x, y, z], c, rot)
}
export const around = (n: number, f: (a: number, i: number) => Part | Part[]) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2, i)).flat()
export const poly = (...p: number[]) => (s: THREE.Shape) => { s.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) s.lineTo(p[i], p[i + 1]); s.closePath() }
export const starAt = (n: number, R: number, r: number) => (s: THREE.Shape) => { for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n + Math.PI / 2, k = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(Math.cos(a) * k, Math.sin(a) * k) } s.closePath() }
export const heartAt = (k: number) => (s: THREE.Shape) => { s.moveTo(0, -0.9 * k); s.bezierCurveTo(-1.7 * k, 0.1 * k, -0.8 * k, 1.25 * k, 0, 0.5 * k); s.bezierCurveTo(0.8 * k, 1.25 * k, 1.7 * k, 0.1 * k, 0, -0.9 * k) }

/** 칸마다 몸이 막히는 높이: [아래, 위, 위에 설 수 있나] */
export type Solid = [number, number, boolean][]
export interface Shape {
  name: [string, string]
  w: number; d: number; h: number
  /** 처음 색 */
  c: string
  parts: () => Part[]
  /** 칸(lx,lz)의 막힘. 없으면 통째로 막히고 위에 설 수 있다 */
  solid?: (lx: number, lz: number) => Solid
  /** 움직이는 부분 */
  move?: { kind: 'spin' | 'turn' | 'door' | 'lift' | 'wave' | 'swing'; at: V3; parts: () => Part[] }
  /** 들어가서 놀 때 누르면 하는 일 */
  act?: 'sleep' | 'ride' | 'smell' | 'splash' | 'shine' | 'eat' | 'shake' | 'seat' | 'light' | 'swing' | 'slide' | 'bounce' | 'hello'
}
export const free = () => [] as Solid
export const roofOnly = (h: number) => (): Solid => [[0, h, false]]
export const W = '#fffaf3', GOLD = '#ffd166', LEAF = '#8ccf88', WOOD = '#c99468', GLASS = '#cdeefb', BARK = '#b98560'
