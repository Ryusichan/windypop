// 길을 따라 걷는 몸 하나. 높이가 다르면 폴짝 뛴다. 블록 왕국·마을·집이 같이 쓴다.
import { easeAngle } from './three'

export type V3 = [number, number, number]
export class Mover {
  p: V3; yaw = 0; path: V3[] = []; moving = false
  /** 걸은 시간 (걸음 흔들림) */ t = 0
  private a: V3; private u = 0
  constructor(p: V3) { this.p = [...p]; this.a = [...p] }
  go(path: V3[]) { if (!this.moving) { this.a = [...this.p]; this.u = 0 } this.path = this.moving && this.path.length ? [this.path[0], ...path] : path }
  put(p: V3) { this.p = [...p]; this.a = [...p]; this.path = []; this.moving = false; this.u = 0 }
  /** 막 닿은 순간 true */
  step(dt: number, speed: number) {
    const b = this.path[0]
    if (!b) { this.moving = false; return false }
    this.moving = true; this.t += dt
    const dx = b[0] - this.a[0], dz = b[2] - this.a[2], dy = b[1] - this.a[1], len = Math.max(0.15, Math.hypot(dx, dz))
    this.u = Math.min(1, this.u + (dt * speed) / len)
    const u = this.u, hop = Math.abs(dy) > 0.12
    this.p[0] = this.a[0] + dx * u; this.p[2] = this.a[2] + dz * u
    this.p[1] = this.a[1] + (dy > 0 ? dy * Math.min(1, u * 2.4) : dy * Math.max(0, (u - 0.5) * 2)) + (hop ? Math.sin(u * Math.PI) * 0.3 : 0)
    if (Math.hypot(dx, dz) > 0.02) this.yaw = easeAngle(this.yaw, Math.atan2(dx, dz), 12, dt)
    if (u < 1) return false
    this.a = [...b]; this.p = [...b]; this.u = 0; this.path.shift()
    if (this.path.length) return false
    this.moving = false
    return true
  }
}
