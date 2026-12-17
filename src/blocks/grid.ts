// 블록 칸 계산: 어디에 놓일지, 무엇을 눌렀는지, 인형이 어디로 걸을 수 있는지. 화면과 상관없는 셈만 있다.
import type { Block } from '../core/types'
import { SHAPES } from './shapes'

export const N = 16, HALF = N / 2, MAX = 400, TALL = 14
/** 돌린 뒤의 바닥 크기 */
export const foot = (k: string, r: number) => { const s = SHAPES[k]; return r % 2 ? [s.d, s.w] : [s.w, s.d] }
export const top = (b: Block) => b.y + SHAPES[b.k].h
/** 블록 가운데의 세상 좌표 */
export const centre = (b: Block): [number, number, number] => { const [w, d] = foot(b.k, b.r); return [b.x + w / 2 - HALF, b.y, b.z + d / 2 - HALF] }
const E = 0.01
const over = (b: Block, x: number, z: number, w: number, d: number) => { const [bw, bd] = foot(b.k, b.r); return b.x < x + w && b.x + bw > x && b.z < z + d && b.z + bd > z }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** (px,pz) 둘레에 놓을 때 저절로 쌓이는 자리. y 는 손가락이 닿은 높이 */
export function settle(list: Block[], k: string, r: number, px: number, y: number, pz: number): { x: number; y: number; z: number } | null {
  const [w, d] = foot(k, r), h = SHAPES[k].h
  const x = clamp(Math.round(px + HALF - w / 2), 0, N - w), z = clamp(Math.round(pz + HALF - d / 2), 0, N - d)
  const near = list.filter((b) => over(b, x, z, w, d))
  let at = near.reduce((m, b) => (top(b) <= y + E ? Math.max(m, top(b)) : m), 0)
  // 다른 블록과 겹치면 그 위로 올라간다
  for (let i = 0; i < 60; i++) { const hit = near.find((b) => b.y < at + h - E && top(b) > at + E); if (!hit) break; at = top(hit) }
  return at + h > TALL ? null : { x, y: at, z }
}

export interface Hit { b: Block | null; p: [number, number, number]; n: [number, number, number]; t: number }
/** 눈에서 나간 빛이 처음 닿는 블록이나 땅 */
export function cast(list: Block[], o: number[], v: number[]): Hit | null {
  let best: Hit | null = null
  if (v[1] < -1e-4) { const t = -o[1] / v[1]; best = { b: null, t, p: [o[0] + v[0] * t, 0, o[2] + v[2] * t], n: [0, 1, 0] } }
  for (const b of list) {
    const [w, d] = foot(b.k, b.r), lo = [b.x - HALF, b.y, b.z - HALF], hi = [lo[0] + w, top(b), lo[2] + d]
    let a = -Infinity, z = Infinity, ax = 1
    for (let i = 0; i < 3; i++) {
      if (Math.abs(v[i]) < 1e-9) { if (o[i] < lo[i] || o[i] > hi[i]) { a = Infinity; break } continue }
      const p = (lo[i] - o[i]) / v[i], q = (hi[i] - o[i]) / v[i], s = Math.min(p, q)
      if (s > a) { a = s; ax = i }
      z = Math.min(z, Math.max(p, q))
    }
    if (a > z || a < 0 || !isFinite(a) || (best && a >= best.t)) continue
    const n: [number, number, number] = [0, 0, 0]; n[ax] = -Math.sign(v[ax])
    best = { b, t: a, p: [o[0] + v[0] * a, o[1] + v[1] * a, o[2] + v[2] * a], n }
  }
  return best
}
/** 늘 꼭대기에 앉는 것들 (지붕·장식) */
const CAP = new Set(['roof', 'bigroof', 'cone', 'dome', 'crown', 'star', 'flag', 'heart', 'icecream'])
/** 같은 높이로 맞닿은 블록 덩어리의 한가운데 (큰 지붕을 집에 딱 맞추려고) */
function middle(list: Block[], b: Block): [number, number, number, number] {
  const same = list.filter((x) => Math.abs(top(x) - top(b)) < E), group = new Set([b])
  for (const g of group) { const [w, d] = foot(g.k, g.r); for (const x of same) if (!group.has(x) && over(x, g.x - 0.5, g.z - 0.5, w + 1, d + 1)) group.add(x) }
  let x0 = 99, z0 = 99, x1 = 0, z1 = 0
  for (const g of group) { const [w, d] = foot(g.k, g.r); x0 = Math.min(x0, g.x); z0 = Math.min(z0, g.z); x1 = Math.max(x1, g.x + w); z1 = Math.max(z1, g.z + d) }
  return [(x0 + x1) / 2 - HALF, (z0 + z1) / 2 - HALF, x1 - x0, z1 - z0]
}
/** 빛이 닿은 곳에 블록을 놓으면 어디에 앉을까 */
export function dropAt(list: Block[], k: string, r: number, h: Hit) {
  const [w, d] = foot(k, r), b = h.b
  if (b) {
    const [bw, bd] = foot(b.k, b.r), [x, , z] = centre(b)
    // 옆면이라도 위쪽을 눌렀으면 "그 위에" 놓고 싶은 것이다
    if (h.n[1] > 0 || CAP.has(k) || h.p[1] - b.y > SHAPES[b.k].h * 0.45) {
      if (w === bw && d === bd) return settle(list, k, r, x, top(b), z)
      if (k === 'bigroof') { const [mx, mz, mw, md] = middle(list, b); if (mw <= 5 && md <= 5) return settle(list, k, r, mx, top(b), mz) }
      return settle(list, k, r, h.p[0] - h.n[0] * 0.5, top(b), h.p[2] - h.n[2] * 0.5)
    }
  }
  return settle(list, k, r, h.p[0] + h.n[0] * (w / 2 + 0.02), h.p[1], h.p[2] + h.n[2] * (d / 2 + 0.02))
}

// ---------------------------------------------------------------- 걸어 다니기
/** 인형이 설 수 있는 자리 하나 */
export interface Spot { i: number; j: number; y: number; from?: Spot; n?: number; under?: boolean }
export const TALLNESS = 1.35
type Cell = { floors: number[]; solid: [number, number][] }
export function walkable(list: Block[]): Cell[] {
  const cells: Cell[] = Array.from({ length: N * N }, () => ({ floors: [0], solid: [] }))
  for (const b of list) {
    const s = SHAPES[b.k], [w, d] = foot(b.k, b.r), c = Math.round(Math.cos((b.r * Math.PI) / 2)), n = Math.round(Math.sin((b.r * Math.PI) / 2))
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
      const u = i + 0.5 - w / 2, v = j + 0.5 - d / 2, lx = Math.round(u * c - v * n + s.w / 2 - 0.5), lz = Math.round(u * n + v * c + s.d / 2 - 0.5), cell = cells[(b.z + j) * N + b.x + i]
      for (const [a, z, ok] of s.solid ? s.solid(lx, lz) : ([[0, s.h, true]] as [number, number, boolean][])) { cell.solid.push([b.y + a, b.y + z]); if (ok) cell.floors.push(b.y + z) }
    }
  }
  for (const c of cells) c.floors = [...new Set(c.floors)].filter((y) => !c.solid.some(([a, z]) => a < y + TALLNESS - E && z > y + E))
  return cells
}
const UP = 1.05, DOWN = 3.2
/** 닿을 수 있는 모든 자리를 가까운 차례로 */
export function reach(cells: Cell[], from: Spot): Spot[] {
  const key = (s: Spot) => s.i + ',' + s.j + ',' + s.y.toFixed(2), seen = new Set<string>([key(from)]), list: Spot[] = [{ i: from.i, j: from.j, y: from.y, n: 0 }]
  for (let q = 0; q < list.length; q++) {
    const s = list[q]
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const i = s.i + di, j = s.j + dj
      if (i < 0 || j < 0 || i >= N || j >= N) continue
      for (const y of cells[j * N + i].floors) {
        if (y - s.y > UP || s.y - y > DOWN) continue
        // 뛰어오를 때 머리 위, 내려갈 때 옆이 비어 있어야 한다
        const hi = Math.max(y, s.y), c = y > s.y ? cells[s.j * N + s.i] : cells[j * N + i]
        if (c.solid.some(([a, z]) => a < hi + TALLNESS - 0.3 && z > hi + E)) continue
        const t: Spot = { i, j, y, from: s, n: s.n! + 1 }
        if (!seen.has(key(t))) { seen.add(key(t)); list.push(t) }
      }
    }
  }
  return list
}
export const at3 = (s: Spot): [number, number, number] => [s.i + 0.5 - HALF, s.y, s.j + 0.5 - HALF]
export const route = (s: Spot) => { const p: Spot[] = []; for (let x: Spot | undefined = s; x; x = x.from) p.unshift(x); return p }
/** 가고 싶은 곳에 가장 가까운 닿는 자리 */
export const nearest = (list: Spot[], x: number, y: number, z: number) => { let b = list[0], m = Infinity; for (const s of list) { const [a, h, c] = at3(s), d = Math.hypot(a - x, (h - y) * 0.8, c - z) + s.n! * 1e-4; if (d < m) { m = d; b = s } } return b }
/** 머리 위에 지붕이 있나 */
export const covered = (cells: Cell[], s: Spot) => cells[s.j * N + s.i].solid.some(([a]) => a >= s.y + TALLNESS - 0.3)
