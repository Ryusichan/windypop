// 블록 모양. 한 칸은 1, 모양마다 "색이 바뀌는 부분"과 "늘 같은 색인 부분"을 하나씩으로 합쳐 둔다.
// 이렇게 하면 같은 모양 100개도 그리기 두 번이면 되어 휴대폰에서 가볍다.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type G = THREE.BufferGeometry
/** 숫자면 고른 색의 밝기(1 = 그대로), 글자면 늘 그 색 */
type Ink = number | string
type Part = { g: G; c: Ink }
type V3 = [number, number, number]
const put = (g: G, p: V3, c: Ink, r?: V3, s?: V3): Part => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r ?? [0, 0, 0]))), new THREE.Vector3(...(s ?? [1, 1, 1])))
  return { g: g.applyMatrix4(m), c }
}
/** y 는 바닥 높이 */
const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: Ink = 1, r = 0.06, rot?: V3) => put(new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), [x, y + h / 2, z], c, rot)
const cyl = (a: number, b: number, h: number, x: number, y: number, z: number, c: Ink = 1, n = 20, rot?: V3) => put(new THREE.CylinderGeometry(a, b, h, n, 1), [x, y + h / 2, z], c, rot)
const ball = (r: number, x: number, y: number, z: number, c: Ink = 1, s?: V3) => put(new THREE.SphereGeometry(r, 14, 10), [x, y, z], c, undefined, s)
const ring = (r: number, t: number, x: number, y: number, z: number, c: Ink, rot?: V3, arc?: number) => put(new THREE.TorusGeometry(r, t, 8, 22, arc), [x, y, z], c, rot)
const ext = (f: (s: THREE.Shape) => void, d: number, x: number, y: number, z: number, c: Ink = 1, b = 0.05, rot?: V3) => {
  const s = new THREE.Shape(); f(s)
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - b * 2), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 10 })
  g.translate(0, 0, -(d - b * 2) / 2)
  return put(g, [x, y, z], c, rot)
}
const around = (n: number, f: (a: number, i: number) => Part | Part[]) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2, i)).flat()
const poly = (...p: number[]) => (s: THREE.Shape) => { s.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) s.lineTo(p[i], p[i + 1]); s.closePath() }
const starAt = (n: number, R: number, r: number) => (s: THREE.Shape) => { for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n + Math.PI / 2, k = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(Math.cos(a) * k, Math.sin(a) * k) } s.closePath() }
const heartAt = (k: number) => (s: THREE.Shape) => { s.moveTo(0, -0.9 * k); s.bezierCurveTo(-1.7 * k, 0.1 * k, -0.8 * k, 1.25 * k, 0, 0.5 * k); s.bezierCurveTo(0.8 * k, 1.25 * k, 1.7 * k, 0.1 * k, 0, -0.9 * k) }

/** 칸마다 몸이 막히는 높이: [아래, 위, 위에 설 수 있나] */
type Solid = [number, number, boolean][]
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
  act?: 'sleep' | 'ride' | 'smell' | 'splash' | 'shine' | 'eat' | 'shake' | 'seat' | 'light'
}
const free = () => [] as Solid
const roofOnly = (h: number) => (): Solid => [[0, h, false]]
const W = '#fffaf3', GOLD = '#ffd166', LEAF = '#8ccf88', WOOD = '#c99468', GLASS = '#cdeefb', BARK = '#b98560'

export const SHAPES: Record<string, Shape> = {
  // ---- 기본
  cube: { name: ['네모 블록', 'A cube'], w: 1, d: 1, h: 1, c: 'pink', parts: () => [box(0.98, 1, 0.98, 0, 0, 0, 1, 0.09)] },
  box: { name: ['긴 블록', 'A long block'], w: 2, d: 1, h: 1, c: 'sky', parts: () => [box(1.98, 1, 0.98, 0, 0, 0, 1, 0.09)] },
  slab: { name: ['납작 블록', 'A flat block'], w: 2, d: 2, h: 0.5, c: 'butter', parts: () => [box(1.98, 0.5, 1.98, 0, 0, 0, 1, 0.09)] },
  floor: { name: ['넓은 마루', 'A wide floor'], w: 4, d: 4, h: 0.5, c: 'peach', parts: () => [box(3.98, 0.5, 3.98, 0, 0, 0, 0.94, 0.09), ...[-1.5, -0.5, 0.5, 1.5].map((x) => box(0.92, 0.06, 3.86, x, 0.45, 0, 1, 0.03))] },
  cyl: { name: ['둥근 블록', 'A round block'], w: 1, d: 1, h: 1, c: 'mint', parts: () => [cyl(0.49, 0.49, 0.9, 0, 0.05, 0), cyl(0.43, 0.49, 0.06, 0, 0.94, 0, 0.97), cyl(0.49, 0.43, 0.06, 0, 0, 0, 0.9)] },
  pillar: { name: ['기둥', 'A pillar'], w: 1, d: 1, h: 2, c: 'white', parts: () => [box(0.96, 0.25, 0.96, 0, 0, 0, 1, 0.07), box(0.96, 0.25, 0.96, 0, 1.75, 0, 1, 0.07), cyl(0.34, 0.38, 1.5, 0, 0.25, 0, 0.96), ...around(8, (a) => cyl(0.055, 0.06, 1.5, Math.cos(a) * 0.35, 0.25, Math.sin(a) * 0.35, 1, 6))] },
  arch: { name: ['무지개문', 'An arch'], w: 3, d: 1, h: 2, c: 'lavender', solid: (x) => (x === 1 ? [[1.5, 2, true]] : [[0, 2, true]]),
    parts: () => [ext((s) => { s.moveTo(-1.44, 0.05); s.lineTo(-1.44, 1.94); s.lineTo(1.44, 1.94); s.lineTo(1.44, 0.05); s.lineTo(0.62, 0.05); s.lineTo(0.62, 1); s.absarc(0, 1, 0.6, 0, Math.PI, false); s.lineTo(-0.62, 0.05); s.closePath() }, 0.96, 0, 0, 0, 1, 0.05)] },
  stairs: { name: ['계단', 'Stairs'], w: 1, d: 2, h: 1, c: 'peach', solid: (_, z) => [[0, z ? 1 : 0.5, true]], parts: () => [0, 1, 2, 3].map((i) => box(0.98, 0.25 * (i + 1), 0.5, 0, 0, -0.75 + i * 0.5, 1 - (3 - i) * 0.03, 0.05)) },
  // ---- 집
  wall: { name: ['벽', 'A wall'], w: 2, d: 1, h: 2, c: 'peach', parts: () => [box(1.98, 2, 0.98, 0, 0, 0, 1, 0.07), ...[[-0.5, 0.4], [0.4, 0.85], [-0.35, 1.35], [0.55, 1.6], [0.62, 0.25]].map(([x, y]) => box(0.5, 0.2, 1.02, x, y, 0, 0.93, 0.05))] },
  window: { name: ['창문', 'A window'], w: 1, d: 1, h: 2, c: 'peach', parts: () => [box(0.98, 0.75, 0.98, 0, 0, 0), box(0.98, 0.4, 0.98, 0, 1.6, 0), box(0.16, 0.95, 0.98, -0.41, 0.7, 0, 1, 0.03), box(0.16, 0.95, 0.98, 0.41, 0.7, 0, 1, 0.03), box(0.7, 0.9, 0.2, 0, 0.72, 0, GLASS, 0.02), box(0.06, 0.88, 0.3, 0, 0.73, 0, W, 0.02), box(0.68, 0.06, 0.3, 0, 1.14, 0, W, 0.02), box(0.86, 0.1, 1.12, 0, 0.7, 0, W, 0.04), ...[-0.24, 0, 0.24].flatMap((x, i) => [ball(0.1, x, 0.86, 0.5, ['#ff9fbc', '#ffdf7e', '#c9b3f2'][i]), ball(0.08, x + 0.1, 0.82, 0.5, LEAF)])] },
  door: { name: ['문', 'A door'], w: 1, d: 1, h: 2, c: 'peach', solid: () => [[1.7, 2, true]], act: 'shine',
    parts: () => [box(0.12, 2, 0.98, -0.43, 0, 0, 1, 0.04), box(0.12, 2, 0.98, 0.43, 0, 0, 1, 0.04), box(0.98, 0.32, 0.98, 0, 1.68, 0), ext(heartAt(0.1), 0.06, 0, 1.85, 0.5, '#ff8fb0', 0.015)],
    move: { kind: 'door', at: [-0.37, 0, 0.2], parts: () => [box(0.73, 1.66, 0.12, 0.37, 0.02, 0, WOOD, 0.05), box(0.5, 0.5, 0.16, 0.37, 0.95, 0, '#ddb084', 0.06), box(0.5, 0.5, 0.16, 0.37, 0.25, 0, '#ddb084', 0.06), ball(0.06, 0.64, 0.85, 0.1, GOLD), ball(0.06, 0.64, 0.85, -0.1, GOLD)] } },
  fence: { name: ['울타리', 'A fence'], w: 2, d: 1, h: 0.75, c: 'white', solid: () => [[0, 0.75, false]], parts: () => [...[-0.8, -0.4, 0, 0.4, 0.8].map((x) => ext(poly(-0.11, 0.04, 0.11, 0.04, 0.11, 0.56, 0, 0.71, -0.11, 0.56), 0.12, x, 0, 0, 1, 0.03)), box(1.96, 0.1, 0.1, 0, 0.18, -0.05, 0.92, 0.03), box(1.96, 0.1, 0.1, 0, 0.42, -0.05, 0.92, 0.03)] },
  roof: { name: ['세모 지붕', 'A pointed roof'], w: 2, d: 1, h: 1, c: 'red', solid: roofOnly(1), parts: () => [ext(poly(-0.94, 0.05, 0.94, 0.05, 0, 0.94), 0.98, 0, 0, 0)] },
  bigroof: { name: ['큰 지붕', 'A big roof'], w: 4, d: 4, h: 2, c: 'red', solid: roofOnly(2), parts: () => [ext(poly(-1.92, 0.06, 1.92, 0.06, 0, 1.92), 3.7, 0, 0, 0, 0.97, 0.05), ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => box(0.1, 0.62, 3.96, s * (1.72 - i * 0.48), 0.06 + i * 0.48, 0, 1, 0.04, [0, 0, s * 0.8]))), cyl(0.3, 0.3, 0.1, 0, 0.8, 1.86, W, 20, [Math.PI / 2, 0, 0]), cyl(0.22, 0.22, 0.12, 0, 0.8, 1.88, GLASS, 20, [Math.PI / 2, 0, 0])] },
  cone: { name: ['뾰족 지붕', 'A cone roof'], w: 2, d: 2, h: 2.5, c: 'purple', solid: roofOnly(2.5), parts: () => [cyl(0.02, 1.1, 2.2, 0, 0.1, 0, 1, 24), cyl(1.12, 1.04, 0.14, 0, 0, 0, 0.9, 24), cyl(0.56, 0.6, 0.08, 0, 1.06, 0, W, 24), ball(0.13, 0, 2.36, 0, GOLD)] },
  dome: { name: ['동그란 지붕', 'A dome'], w: 2, d: 2, h: 1.5, c: 'sky', solid: roofOnly(1.5), parts: () => [put(new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), [0, 0.12, 0], 1), cyl(1, 0.96, 0.14, 0, 0, 0, W, 24), ball(0.12, 0, 1.2, 0, GOLD), ...around(6, (a) => ball(0.1, Math.cos(a) * 0.86, 0.55, Math.sin(a) * 0.86, W))] },
  table: { name: ['식탁', 'A table'], w: 2, d: 1, h: 0.75, c: 'white', act: 'eat', parts: () => [box(1.9, 0.14, 0.94, 0, 0.6, 0, 1, 0.06), ...[[-0.75, -0.3], [0.75, -0.3], [-0.75, 0.3], [0.75, 0.3]].map(([x, z]) => cyl(0.07, 0.06, 0.62, x, 0, z, WOOD, 10)), box(0.6, 0.03, 0.96, 0, 0.73, 0, '#ffc2d1', 0.01)] },
  chair: { name: ['의자', 'A chair'], w: 1, d: 1, h: 0.5, c: 'mint', act: 'seat', parts: () => [box(0.7, 0.14, 0.66, 0, 0.34, 0.04, 1, 0.06), box(0.7, 0.8, 0.14, 0, 0.3, -0.3, 0.94, 0.06), ...[[-0.26, -0.2], [0.26, -0.2], [-0.26, 0.3], [0.26, 0.3]].map(([x, z]) => cyl(0.05, 0.045, 0.36, x, 0, z, WOOD, 8)), ext(heartAt(0.13), 0.06, 0, 0.82, -0.21, W, 0.015)] },
  bed: { name: ['침대', 'A bed'], w: 1, d: 2, h: 0.5, c: 'lavender', act: 'sleep', parts: () => [box(0.94, 0.24, 1.9, 0, 0.08, 0, WOOD, 0.06), box(0.94, 0.9, 0.14, 0, 0.05, -0.9, '#ddb084', 0.07), box(0.88, 0.18, 1.74, 0, 0.28, 0.02, W, 0.08), box(0.92, 0.16, 1.16, 0, 0.36, 0.32, 1, 0.08), box(0.92, 0.17, 0.2, 0, 0.37, -0.22, W, 0.07), box(0.6, 0.16, 0.34, 0, 0.42, -0.6, '#fff0f4', 0.07)] },
  lamp: { name: ['등불', 'A lamp'], w: 1, d: 1, h: 2, c: 'butter', act: 'light', solid: () => [[0, 2, false]], parts: () => [cyl(0.24, 0.3, 0.12, 0, 0, 0, W), cyl(0.06, 0.07, 1.4, 0, 0.1, 0, W, 10), ball(0.3, 0, 1.65, 0, 1), cyl(0.1, 0.32, 0.18, 0, 1.82, 0, W), ball(0.06, 0, 2.02, 0, GOLD)] },
  // ---- 성
  rampart: { name: ['성벽', 'A castle wall'], w: 2, d: 1, h: 1.5, c: 'white', parts: () => [box(1.98, 1.05, 0.98, 0, 0, 0, 1, 0.07), ...[-0.74, 0, 0.74].map((x) => box(0.42, 0.5, 0.9, x, 1, 0, 1, 0.07)), ...[[-0.5, 0.3], [0.42, 0.62]].map(([x, y]) => box(0.5, 0.18, 1.02, x, y, 0, 0.93, 0.05))] },
  tower: { name: ['탑', 'A tower'], w: 2, d: 2, h: 3, c: 'pink', parts: () => [cyl(0.92, 0.98, 2.7, 0, 0, 0, 1, 24), cyl(1, 0.92, 0.34, 0, 2.6, 0, 0.95, 24), cyl(0.94, 0.94, 0.1, 0, 2.9, 0, W, 24), ...around(4, (a) => [box(0.36, 0.7, 0.14, Math.sin(a) * 0.9, 1.35, Math.cos(a) * 0.9, W, 0.06, [0, a, 0]), box(0.24, 0.54, 0.16, Math.sin(a) * 0.91, 1.43, Math.cos(a) * 0.91, '#9ad4f2', 0.06, [0, a, 0])])] },
  gate: { name: ['성문', 'A castle gate'], w: 3, d: 1, h: 3, c: 'white', act: 'shine', solid: (x) => (x === 1 ? [[2.1, 3, true]] : [[0, 3, true]]),
    parts: () => [ext((s) => { s.moveTo(-1.44, 0.05); s.lineTo(-1.44, 2.5); s.lineTo(1.44, 2.5); s.lineTo(1.44, 0.05); s.lineTo(0.66, 0.05); s.lineTo(0.66, 1.4); s.absarc(0, 1.4, 0.64, 0, Math.PI, false); s.lineTo(-0.66, 0.05); s.closePath() }, 0.96, 0, 0, 0), ...[-1.2, -0.4, 0.4, 1.2].map((x) => box(0.46, 0.52, 0.9, x, 2.48, 0, 1, 0.06)), ext(starAt(5, 0.2, 0.1), 0.08, 0, 2.28, 0.5, GOLD, 0.02)],
    move: { kind: 'lift', at: [0, 0, 0.1], parts: () => [...[-0.5, -0.25, 0, 0.25, 0.5].map((x) => box(0.09, 1.9 - Math.abs(x) * 0.5, 0.1, x, 0.02, 0, '#d9a86c', 0.03)), box(1.2, 0.09, 0.14, 0, 0.5, 0, '#e8bd85', 0.03), box(1.2, 0.09, 0.14, 0, 1.1, 0, '#e8bd85', 0.03)] } },
  bridge: { name: ['다리', 'A bridge'], w: 1, d: 3, h: 0.5, c: 'brown', parts: () => [...Array.from({ length: 7 }, (_, i) => box(0.94, 0.14, 0.38, 0, 0.36, -1.28 + i * 0.427, i % 2 ? 0.95 : 1, 0.04)), ...[-0.4, 0.4].map((x) => box(0.12, 0.36, 2.9, x, 0.06, 0, 0.88, 0.05)), ...[-1.4, 1.4].map((z) => box(0.9, 0.3, 0.16, 0, 0, z, 0.88, 0.05))] },
  flag: { name: ['깃발', 'A flag'], w: 1, d: 1, h: 2, c: 'red', solid: free, parts: () => [cyl(0.045, 0.05, 1.9, 0, 0, 0, W, 8), ball(0.09, 0, 1.94, 0, GOLD), cyl(0.12, 0.18, 0.1, 0, 0, 0, W, 12)],
    move: { kind: 'wave', at: [0.04, 1.2, 0], parts: () => [ext(poly(0.03, 0.02, 0.72, 0.3, 0.03, 0.6), 0.06, 0, 0, 0, 1, 0.025)] } },
  crown: { name: ['왕관', 'A crown'], w: 1, d: 1, h: 1, c: 'butter', act: 'shine', parts: () => [cyl(0.44, 0.4, 0.42, 0, 0, 0, 1, 24), ...around(6, (a, i) => [put(new THREE.ConeGeometry(0.17, 0.4, 10), [Math.cos(a) * 0.34, 0.58, Math.sin(a) * 0.34], 1), ball(0.07, Math.cos(a) * 0.34, 0.82, Math.sin(a) * 0.34, i % 2 ? '#9fd6f7' : '#ff9fbc'), ball(0.07, Math.cos(a + 0.5) * 0.43, 0.2, Math.sin(a + 0.5) * 0.43, i % 2 ? '#ff8fb0' : '#9fe0c4')])] },
  mill: { name: ['풍차', 'A windmill'], w: 2, d: 2, h: 3.5, c: 'white', solid: roofOnly(3.5), parts: () => [cyl(0.68, 0.95, 2.6, 0, 0, 0, 1, 20), cyl(0.06, 0.84, 0.85, 0, 2.58, 0, '#f4697b', 20), box(0.5, 0.8, 0.2, 0, 0, 0.85, WOOD, 0.1), ball(0.06, 0.14, 0.4, 0.97, GOLD), cyl(0.1, 0.1, 0.5, 0, 2.2, 0.75, WOOD, 10, [Math.PI / 2, 0, 0])],
    move: { kind: 'spin', at: [0, 2.45, 1], parts: () => [ball(0.15, 0, 0, 0, GOLD), ...around(4, (a, i) => [box(0.09, 1.15, 0.07, -Math.sin(a) * 0.6, Math.cos(a) * 0.6 - 0.575, 0, WOOD, 0.02, [0, 0, a]), box(0.34, 0.85, 0.05, -Math.sin(a) * 0.72 + Math.cos(a) * 0.2, Math.cos(a) * 0.72 + Math.sin(a) * 0.2 - 0.425, 0, ['#ffc2d1', '#ffe9a8', '#bfeeda', '#c3e6fb'][i], 0.03, [0, 0, a])])] } },
  carousel: { name: ['회전목마', 'A carousel'], w: 3, d: 3, h: 3, c: 'pink', act: 'ride', solid: (x, z) => (x === 1 && z === 1 ? [[0, 3, false]] : [[0, 0.3, true], [2.1, 3, false]]), parts: () => [cyl(1.46, 1.48, 0.2, 0, 0, 0, W, 30), cyl(0.2, 0.24, 2.1, 0, 0.2, 0, GOLD, 16)],
    move: { kind: 'turn', at: [0, 0.2, 0], parts: () => [cyl(1.38, 1.4, 0.1, 0, 0, 0, 0.96, 30), cyl(0.05, 1.5, 0.75, 0, 1.95, 0, 1, 12), cyl(1.5, 1.46, 0.16, 0, 1.82, 0, W, 24), ball(0.13, 0, 2.72, 0, GOLD), ...around(12, (a, i) => ball(0.09, Math.cos(a) * 1.46, 1.86, Math.sin(a) * 1.46, ['#ffdf7e', '#9fd6f7', '#ff9fbc'][i % 3])),
      ...around(4, (a, i) => { const x = Math.cos(a) * 0.98, z = Math.sin(a) * 0.98, y = 0.42 + (i % 2) * 0.12, dx = Math.sin(a), dz = -Math.cos(a), c = [W, '#ffe9a8', '#c3e6fb', '#e3d6fb'][i]; return [cyl(0.03, 0.03, 1.8, x, 0.08, z, GOLD, 6), ball(0.2, x, y + 0.1, z, c, [1, 0.85, 1]), ball(0.15, x + dx * 0.2, y + 0.12, z + dz * 0.2, c), ball(0.15, x - dx * 0.17, y + 0.1, z - dz * 0.17, c), ball(0.11, x + dx * 0.3, y + 0.36, z + dz * 0.3, c), ball(0.08, x + dx * 0.4, y + 0.32, z + dz * 0.4, c), ball(0.09, x + dx * 0.22, y + 0.4, z + dz * 0.22, '#ff9fbc'), ball(0.08, x - dx * 0.36, y + 0.12, z - dz * 0.36, '#ff9fbc')] })] } },
  // ---- 꽃밭
  flower: { name: ['꽃', 'A flower'], w: 1, d: 1, h: 0.75, c: 'pink', solid: free, act: 'smell', parts: () => [cyl(0.035, 0.045, 0.5, 0, 0, 0, LEAF, 8), ball(0.13, 0.12, 0.2, 0, LEAF, [1, 0.35, 0.55]), ball(0.13, -0.12, 0.14, 0, LEAF, [1, 0.35, 0.55]), ...around(6, (a) => ball(0.13, Math.cos(a) * 0.17, 0.55 + Math.sin(a) * 0.17 * 0.75, 0.02 + Math.sin(a) * -0.1, 1, [1, 1, 0.55])), ball(0.11, 0, 0.56, 0.06, '#ffe08a')] },
  tree: { name: ['나무', 'A tree'], w: 1, d: 1, h: 2.5, c: 'green', act: 'shake', solid: roofOnly(2.5), parts: () => [cyl(0.13, 0.19, 1, 0, 0, 0, BARK, 10), ball(0.52, 0, 1.35, 0), ball(0.4, 0.25, 1.75, 0.08, 1), ball(0.4, -0.23, 1.8, -0.05, 0.96), ball(0.34, 0, 2.12, 0, 1), ball(0.08, 0.3, 1.35, 0.42, '#ff8f8f'), ball(0.08, -0.25, 1.6, 0.36, '#ff8f8f'), ball(0.08, 0.1, 1.95, 0.35, '#ff8f8f')] },
  grass: { name: ['풀밭', 'Grass'], w: 1, d: 1, h: 0.25, c: 'green', solid: free, parts: () => around(9, (a, i) => cyl(0, 0.07, 0.2 + (i % 3) * 0.1, Math.cos(a * 2.6) * (0.1 + i * 0.036), 0, Math.sin(a * 2.6) * (0.1 + i * 0.036), i % 2 ? 1 : 0.93, 6)) },
  pond: { name: ['연못', 'A pond'], w: 2, d: 2, h: 0.25, c: 'sky', solid: free, act: 'splash', parts: () => [cyl(0.88, 0.9, 0.08, 0, 0, 0, 1, 26), ...around(13, (a, i) => ball(0.15 + (i % 3) * 0.02, Math.cos(a) * 0.86, 0.05, Math.sin(a) * 0.86, i % 2 ? '#e8ddd6' : W, [1, 0.75, 1])), cyl(0.2, 0.2, 0.03, 0.3, 0.075, 0.2, LEAF, 14), ball(0.08, 0.3, 0.14, 0.2, '#ff9fbc'), cyl(0.14, 0.14, 0.03, -0.35, 0.075, -0.25, LEAF, 14)] },
  mushroom: { name: ['버섯', 'A mushroom'], w: 1, d: 1, h: 1, c: 'red', act: 'smell', parts: () => [cyl(0.17, 0.23, 0.6, 0, 0, 0, W, 14), put(new THREE.SphereGeometry(0.47, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), [0, 0.5, 0], 1), cyl(0.47, 0.4, 0.08, 0, 0.45, 0, '#fff0e0', 20), ball(0.1, 0.2, 0.85, 0.22, W), ball(0.08, -0.24, 0.8, 0.2, W), ball(0.1, -0.05, 0.94, -0.12, W), ball(0.07, 0.02, 0.72, 0.4, W)] },
  coral: { name: ['산호', 'Coral'], w: 1, d: 1, h: 1.25, c: 'peach', act: 'smell', parts: () => [cyl(0.11, 0.16, 0.6, 0, 0, 0, 1, 10), ...[[0.22, 0.65, 0.5, -0.5], [-0.22, 0.7, 0.6, 0.5], [0, 0.85, 0.6, 0]].flatMap(([x, y, l, r]) => [cyl(0.08, 0.1, l, x, y - l / 2, 0, 1, 10, [0, 0, r]), ball(0.1, x + (x ? Math.sign(x) * 0.13 : 0), y + l / 2 - 0.02, 0, 0.97)]), ball(0.1, 0.15, 0.42, 0.14), ball(0.2, 0, 0.04, 0, 0.94, [1.5, 0.5, 1.5])] },
  lolly: { name: ['막대 사탕', 'A lollipop'], w: 1, d: 1, h: 2, c: 'red', act: 'smell', solid: roofOnly(2), parts: () => [cyl(0.055, 0.055, 1.2, 0, 0, 0, W, 8), cyl(0.5, 0.5, 0.2, 0, 1.4, 0, 1, 26, [Math.PI / 2, 0, 0]), ring(0.34, 0.06, 0, 1.5, 0.1, W, undefined, 5), ring(0.16, 0.06, 0, 1.5, 0.1, W, [0, 0, 2.2], 5), ring(0.34, 0.06, 0, 1.5, -0.1, W, undefined, 5), ring(0.16, 0.06, 0, 1.5, -0.1, W, [0, 0, 2.2], 5)] },
  // ---- 반짝이
  ice: { name: ['얼음', 'Ice'], w: 1, d: 1, h: 1, c: '#c9ecfb', act: 'shine', parts: () => [box(0.98, 1, 0.98, 0, 0, 0, 1, 0.13), box(0.5, 0.1, 1.01, -0.1, 0.68, 0, '#ffffff', 0.04, [0, 0, 0.7]), box(0.28, 0.07, 1.01, 0.18, 0.42, 0, '#ffffff', 0.03, [0, 0, 0.7])] },
  gem: { name: ['보석', 'A gem'], w: 1, d: 1, h: 1.25, c: 'lavender', act: 'shine', parts: () => [put(new THREE.CylinderGeometry(0, 0.36, 0.4, 6), [0, 1.04, 0], 1), put(new THREE.CylinderGeometry(0.36, 0.26, 0.84, 6), [0, 0.42, 0], 0.95), put(new THREE.ConeGeometry(0.18, 0.6, 6), [0.32, 0.3, 0.1], 1, [0, 0, -0.35]), put(new THREE.ConeGeometry(0.16, 0.5, 6), [-0.3, 0.25, 0.14], 0.97, [0, 0, 0.35])] },
  star: { name: ['별', 'A star'], w: 1, d: 1, h: 1, c: 'butter', act: 'shine', solid: roofOnly(1), parts: () => [ext(starAt(5, 0.46, 0.24), 0.34, 0, 0.46, 0, 1, 0.07)] },
  heart: { name: ['하트', 'A heart'], w: 1, d: 1, h: 1, c: 'pink', act: 'shine', solid: roofOnly(1), parts: () => [ext(heartAt(0.46), 0.4, 0, 0.47, 0, 1, 0.07)] },
  cloud: { name: ['구름', 'A cloud'], w: 2, d: 1, h: 1, c: 'white', act: 'shine', parts: () => [ball(0.42, -0.45, 0.4, 0), ball(0.5, 0.08, 0.5, 0), ball(0.36, 0.6, 0.36, 0), ball(0.3, -0.1, 0.3, 0.2, 0.98), ball(0.3, 0.3, 0.3, 0.2, 0.98)] },
  rainbow: { name: ['무지개', 'A rainbow'], w: 4, d: 1, h: 2, c: 'white', act: 'shine', solid: (x) => (x === 0 || x === 3 ? [[0, 1.4, false]] : [[1.4, 2, false]]), parts: () => [...['#ff8fa3', '#ffbe8a', '#ffe58a', '#9fe0c4', '#9fd6f7', '#c9b3f2'].map((c, i) => ring(1.82 - i * 0.125, 0.072, 0, 0.1, 0, c, undefined, Math.PI)), ...[-1.5, 1.5].flatMap((x) => [ball(0.3, x, 0.22, 0), ball(0.24, x + 0.25, 0.18, 0.08), ball(0.24, x - 0.22, 0.18, 0.08)])] },
}
export const GROUPS: [string, string[]][] = [
  ['cube', ['cube', 'box', 'slab', 'floor', 'cyl', 'pillar', 'arch', 'stairs']],
  ['bigroof', ['wall', 'window', 'door', 'roof', 'bigroof', 'cone', 'dome', 'fence', 'table', 'chair', 'bed', 'lamp']],
  ['tower', ['rampart', 'tower', 'gate', 'bridge', 'flag', 'crown', 'mill', 'carousel']],
  ['tree', ['flower', 'tree', 'grass', 'pond', 'mushroom', 'coral', 'lolly']],
  ['star', ['star', 'heart', 'gem', 'ice', 'cloud', 'rainbow']],
]
export const GROUP_NAMES = ['기본 블록', '집 블록', '성 블록', '꽃밭 블록', '반짝이 블록']

function merge(parts: Part[]): G | null {
  if (!parts.length) return null
  const col = new THREE.Color(), list = parts.map(({ g, c }) => {
    const x = g.index ? g.toNonIndexed() : g, n = x.attributes.position.count, a = new Float32Array(n * 3)
    for (const k of Object.keys(x.attributes)) if (k !== 'position' && k !== 'normal') x.deleteAttribute(k)
    if (typeof c === 'number') col.setRGB(c, c, c); else col.set(c)
    for (let i = 0; i < n; i++) col.toArray(a, i * 3)
    x.setAttribute('color', new THREE.BufferAttribute(a, 3)); x.clearGroups()
    return x
  })
  return mergeGeometries(list)
}
export interface Made { tint: G | null; fixed: G | null; moveTint: G | null; moveFixed: G | null }
const made = new Map<string, Made>()
export function geo(k: string): Made {
  let m = made.get(k)
  if (!m) {
    const s = SHAPES[k], p = s.parts(), v = s.move?.parts() ?? [], t = (x: Part) => typeof x.c === 'number'
    m = { tint: merge(p.filter(t)), fixed: merge(p.filter((x) => !t(x))), moveTint: merge(v.filter(t)), moveFixed: merge(v.filter((x) => !t(x))) }
    made.set(k, m)
  }
  return m
}
export const VMAT = new THREE.MeshLambertMaterial({ vertexColors: true })
const tinted = new Map<string, THREE.MeshLambertMaterial>()
export const tintMat = (c: string) => { let m = tinted.get(c); if (!m) { m = new THREE.MeshLambertMaterial({ vertexColors: true, color: c }); tinted.set(c, m) } return m }
