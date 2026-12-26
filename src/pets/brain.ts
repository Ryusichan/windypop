// 동물의 마음: 지금 무엇을 하는지(상태)와 다음에 무엇을 할지. 화면은 이 값을 그리기만 한다.
import { Mover, type V3 } from '../core/mover'
import { easeAngle } from '../core/three'
import { KINDS, newAct, type Pose } from './PetModel'

export type Mode = 'idle' | 'feed' | 'bath' | 'ball' | 'hide' | 'wand' | 'bubble' | 'dance' | 'sleep' | 'dress' | 'deco' | 'trick'
/** 손가락 그림으로 하는 재주 */
export type Trick = 'down' | 'spin' | 'paw' | 'jump' | 'roll'
export type Say = 'ate' | 'full' | 'fetched' | 'found' | 'nothere' | 'hidden' | 'pop' | 'inbed' | 'asleep' | 'woke' | 'danced' | 'hello' | 'pounce' | 'shaken' | 'came' | 'trick' | 'tilt' | 'visit' | 'toured'
/** 휴식집 둘러보기에서 물건을 쓰는 몸짓: 눕기, 놀기, 안에 쏙 들어가기, 올려다보기, 폴짝 */
export type Use = 'lie' | 'play' | 'in' | 'look' | 'jump'
export const BOWL: V3 = [-2.3, 0, 0.9], BED: V3 = [2.5, 0, -0.7], TUB: V3 = [0, 0, 0.4]
export const HIDES: V3[] = [[-2.7, 0, -0.9], [0, 0, -1.5], [2.7, 0, -0.9]]
const lim = (v: number, m: number) => Math.max(-m, Math.min(m, v))
const off = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2])

export class Brain {
  m = new Mover([-6, 0, 0.6]); act = newAct('run'); mode: Mode = 'idle'
  /** 하루의 펫 친구: 바라는 것을 몸짓으로 보인다 (그릇 앞에서 그릇 보기 / 침대 앞에서 하품 / 앞에서 조르며 꼬리 흔들기). null 이면 평소대로 */
  wish: 'bowl' | 'bed' | 'ball' | null = null
  /** 지금 하는 일의 시간, 단계 */ t = 0; step = 0
  /** 쓰다듬는 중 */ petting = false
  bowl: string | null = null; ball: V3 = [0.9, 0.18, 1.5]; held = false; private from: V3 = [0, 0, 0]; private to: V3 = [0, 0, 0]; private fly = 0
  spot = 1; peek = 0; shake: number[] = [0, 0, 0]
  wand: V3 | null = null; bubbles: { p: V3; s: number; t: number; id: number }[] = []
  /** 지금 하는 재주 */ trick: Trick | null = null; /** 마지막으로 한 재주 */ last: Trick | null = null
  /** 휴식집 둘러보기: 들를 물건들과 지금 몇 번째인지 (-1 이면 안 하는 중) */ stops: { p: V3; how: Use; k: string }[] = []; at = -1
  blanket = false; treat = false; private rest = 2; private n = 0; private jump = 0; private fast = false
  constructor(public kind: string, private on: (s: Say) => void) { this.run([0, 0, 0.8]) }
  get cat() { return !!KINDS[this.kind]?.cat }

  /** 불렀을 때: 달려온다 */
  call(p: V3) { this.fast = true; this.rest = 5; this.run(p) }
  run(p: V3) { this.m.go([[lim(p[0], 4), 0, Math.max(-1.9, Math.min(2, p[2]))]]) }
  set(mode: Mode) {
    if (this.mode === 'sleep' && mode !== 'sleep') { this.act.pose = 'stretch'; this.blanket = false }
    this.mode = mode; this.t = 0; this.step = 0; this.stops = []; this.at = -1; this.wand = null; this.bubbles = []; this.treat = false; this.act.yawn = 0; this.bowl = null; this.held = false; this.act.look = [0, 0]; this.trick = null; this.act.hop = 0; this.act.roll = 0
    if (mode === 'bath') this.run(TUB)
    else if (mode === 'sleep') this.run([BED[0], 0, BED[2] + 0.9])
    else if (mode === 'ball') { this.ball = [1.1, 0.18, 1.7]; this.fly = 0; this.run([0, 0, 0.6]) }
    else if (mode === 'hide') this.hide()
    else this.run([0, 0, 0.9])
  }
  hide() { this.step = 0; this.t = 0; this.spot = (this.spot + 1 + Math.floor(Math.random() * 2)) % 3; const h = HIDES[this.spot]; this.m.go([[h[0], 0, h[2] - 0.7]]) }
  feed(k: string) { this.bowl = k; this.step = 1; this.t = 0; this.run([BOWL[0] + 0.75, 0, BOWL[2] - 0.1]) }
  toss(p: V3) { if (this.step) return; this.from = [...this.ball]; this.to = [lim(p[0], 3.9), 0.18, Math.max(-1.7, Math.min(1.8, p[2]))]; this.fly = 0; this.step = 1; this.t = 0; this.act.look = [0, -0.2] }
  seek(i: number) {
    if (this.step !== 1) return
    this.shake[i] = 1
    if (i !== this.spot) { this.on('nothere'); return }
    this.step = 2; this.t = 0; const h = HIDES[i]; this.m.put([h[0], 0, h[2] - 0.7]); this.m.go([[h[0], 0, h[2] + 1.2]]); this.on('found')
  }
  blow(p: V3) { if (this.bubbles.length < 9) this.bubbles.push({ p: [lim(p[0], 3.5), 0.5 + Math.random() * 0.5, Math.max(-1, Math.min(1.5, p[2]))], s: 0.18 + Math.random() * 0.16, t: 0, id: ++this.n }) }
  cover() { this.blanket = true; this.step = 3; this.t = 0 }
  wake() { this.blanket = false; this.mode = 'idle'; this.t = 0; this.act.yawn = 0; this.act.pose = 'stretch'; this.rest = 2; this.on('woke') }
  cheer(sec = 1.6) { this.jump = sec }
  /** 휴식집 둘러보기 (꾸미기에서): 놓인 물건 앞에 차례로 가서 써 보고, 마지막엔 침대에 누워 쉰다 */
  tour(list: { p: V3; how: Use; k: string }[]) { this.stops = list; this.at = -1; this.nextStop() }
  /** 아이가 방을 또 고치면 둘러보기를 그만두고 앞으로 나온다 */
  stopTour() { if (this.at < 0) return; this.stops = []; this.at = -1; this.step = 0; this.act.hop = 0; this.act.look = [0, 0]; this.run([0, 0, 0.9]) }
  private nextStop() {
    this.at++; this.t = 0; this.step = 0; this.act.hop = 0; this.act.look = [0, 0]
    const s = this.stops[this.at], p = this.m.p, mid: V3 = [p[0] * 0.7, 0, 0.6] // 벽가의 물건을 지나치지 않게 방 가운데로 한 번 나왔다가 간다
    // 안에 들어가는 것은 그 자리로, 방석 산은 그 위로 올라가고(k 가 pillow), 나머지는 앞에 선다
    if (s) this.m.go([mid, s.how === 'in' ? [s.p[0], 0, s.p[2] + 0.15] : s.k === 'pillow' ? [s.p[0], 0.34, s.p[2] + 0.1] : [s.p[0] * 0.86, 0, s.p[2] + 1.05]])
    else this.m.go([mid, [BED[0], 0, BED[2] + 0.9]])
  }
  /** 재주를 부린다. 하는 중이면 끝날 때까지 기다린다 */
  show(k: Trick) { if (this.trick || this.m.moving) return false; this.trick = k; this.t = 0; return true }
  /** 무슨 뜻인지 몰라 고개를 갸웃한다 (틀린 게 아니다) */
  tilt() { if (this.trick) return; this.t = 0; this.step = 5; this.on('tilt') }

  tick(raw: number, cam: V3) {
    const dt = Math.min(raw, 0.05), a = this.act, m = this.m
    this.t += dt; this.jump -= dt
    this.shake = this.shake.map((s) => Math.max(0, s - dt * 1.4))
    a.pat = this.petting ? 1 : 0
    let pose: Pose = m.moving ? 'walk' : 'sit', speed = 2.1, face: number | null = Math.atan2(cam[0] - m.p[0], cam[2] - m.p[2])
    const arrived = m.step(dt, this.mode === 'ball' || this.mode === 'bubble' || this.mode === 'wand' || this.mode === 'hide' || (this.mode === 'idle' && (this.step === 0 || this.fast)) ? ((speed = 4.2), 4.2) : 2.6)
    if (m.moving && speed > 3) pose = 'run'
    const look = (p: V3) => Math.atan2(p[0] - m.p[0], p[2] - m.p[2])
    switch (this.mode) {
      case 'idle':
        if (this.step === 0 && arrived) { this.step = 1; this.on('hello'); this.jump = 1.6 }
        if (this.step === 1 && this.wish && !this.petting) {
          const to: V3 = this.wish === 'bowl' ? [BOWL[0] + 0.8, 0, BOWL[2] + 0.05] : this.wish === 'bed' ? [BED[0] - 0.35, 0, BED[2] + 1.05] : [0, 0, 1.1]
          if (!m.moving && off(m.p, to) > 0.3) this.run(to)
          if (!m.moving) {
            if (this.wish === 'bowl') { face = look(BOWL); pose = 'sit'; a.look = [0, -0.35] }
            else if (this.wish === 'bed') { pose = 'sit'; a.yawn = Math.max(0, Math.sin(this.t * 1.2) - 0.55) * 2.2; a.look = [0.25, 0] }
            else { pose = Math.sin(this.t * 2.4) > -0.3 ? 'beg' : 'sit'; a.wag = 1 }
          }
          break
        }
        if (this.step === 1 && !m.moving) { this.rest -= dt; pose = this.rest > 4 ? 'stand' : 'sit'; if (a.pose === 'stretch' && this.t < 1.4) pose = 'stretch'; if (this.rest < 0 && !this.petting) { this.rest = 4 + Math.random() * 6; if (Math.random() < 0.6) this.run([(Math.random() - 0.5) * 5, 0, (Math.random() - 0.2) * 2]) } }
        if (arrived && this.fast) { this.fast = false; if (this.step) { this.jump = 1; this.on('came') } }
        a.look = [Math.sin(this.t * 0.6) * 0.3, 0]
        break
      case 'feed':
        if (this.treat) { pose = 'beg'; break }
        if (this.step === 1) { if (arrived || (!m.moving && this.t > 0.2)) { this.step = 2; this.t = 0 } }
        else if (this.step === 2) { pose = 'eat'; face = look(BOWL); if (this.t > 3.4) { this.step = 3; this.t = 0; this.bowl = null; this.on('ate'); this.jump = 1.8 } }
        else if (this.step === 3 && this.t > 2.4) { this.step = 0; this.run([0, 0, 0.9]) }
        break
      case 'bath': pose = m.moving ? 'walk' : this.step === 9 ? 'shake' : 'stand'; if (this.step === 9 && this.t > 1.3) { this.step = 1; this.on('shaken') } break
      case 'ball': {
        const b = this.ball
        if (this.step === 0) { pose = m.moving ? 'run' : 'sit'; face = look(b) * 0.3 + face! * 0.7; a.wag = 1 }
        else if (this.step === 1) {
          this.fly = Math.min(1, this.fly + dt * 1.15); const u = this.fly
          for (const i of [0, 2]) b[i] = this.from[i] + (this.to[i] - this.from[i]) * u
          b[1] = 0.18 + Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) * 2.1
          face = look(b); if (u > 0.25 && !m.moving) this.run(this.to)
          if (u >= 1 && off(m.p, b) < 0.75) { this.step = 2; this.held = true; this.run([0.2, 0, 1.2]) } else if (u >= 1 && !m.moving) this.run(b)
        } else if (this.step === 2) { pose = 'run'; if (arrived || !m.moving) { this.step = 0; this.held = false; this.ball = [m.p[0] + 0.7, 0.18, m.p[2] + 0.45]; this.jump = 1.3; this.on('fetched') } }
        if (this.held) this.ball = [m.p[0] + Math.sin(m.yaw) * 0.72, 0.62 + (m.moving ? Math.abs(Math.sin(m.t * 15)) * 0.1 : 0), m.p[2] + Math.cos(m.yaw) * 0.72]
        break
      }
      case 'hide':
        if (this.step === 0) { if (arrived || (!m.moving && this.t > 2)) { this.step = 1; this.t = 0; this.on('hidden') } }
        else if (this.step === 1) { pose = 'lie'; this.peek = Math.max(0, Math.sin(this.t * 1.3)) }
        else if (this.step === 2 && this.t > 2.8) this.hide()
        else if (this.step === 2 && arrived) this.jump = 1.5
        break
      case 'wand':
        if (this.wand) {
          const d = off(m.p, this.wand); face = look(this.wand)
          if (d > 0.7) { if (!m.moving || off(m.path[0] ?? m.p, this.wand) > 0.6) { m.path = []; m.moving = false; m.put([...m.p]); this.run(this.wand) } } else { pose = 'beg'; if (this.t > 1.5) { this.t = 0; this.on('pounce') } }
        } else pose = m.moving ? 'run' : 'sit'
        break
      case 'bubble': {
        for (const b of this.bubbles) { b.t += dt; b.p[1] += dt * 0.16; b.p[0] += Math.sin(b.t * 1.7 + b.id) * dt * 0.25 }
        const b = this.bubbles.filter((x) => x.p[1] < 2.1).sort((x, y) => off(m.p, x.p) - off(m.p, y.p))[0]
        if (b) { face = look(b.p); a.look = [0, -0.4]; if (off(m.p, b.p) > 0.55) { if (!m.moving) this.run(b.p) } else if (this.t > 0.6) { this.t = 0; this.jump = 0.5; this.pop(b.id) } } else a.look = [0, 0]
        this.bubbles = this.bubbles.filter((x) => x.p[1] < 3.4)
        break
      }
      case 'dance': { const n = Math.floor(this.t / 0.9) % 4; pose = (['happy', 'beg', 'happy', 'stretch'] as Pose[])[n]; face = n === 2 ? m.yaw + dt * 7 : face; if (n === 2) m.yaw = face!; if (this.t > 10.8) { this.mode = 'idle'; this.step = 1; this.on('danced') } break }
      case 'sleep':
        if (this.step === 0) { if (arrived || (!m.moving && this.t > 2.5)) { this.m.go([[BED[0], 0.22, BED[2]]]); this.step = 1; this.t = 0 } }
        else if (this.step === 1) { if (!m.moving) { pose = 'lie'; a.yawn = Math.max(0, Math.sin((this.t - 0.8) * 2)); if (this.t > 2.2 && a.yawn < 0.05) { this.step = 2; a.yawn = 0; this.on('inbed') } } }
        else if (this.step === 2) { pose = 'lie'; a.yawn = Math.max(0, Math.sin(this.t * 0.9) - 0.75) * 3 }
        else { pose = this.t > 1.6 ? 'sleep' : 'lie'; if (this.step === 3 && this.t > 1.6) { this.step = 4; this.on('asleep') } }
        break
      case 'trick': {
        const k = this.trick, long = k === 'spin' ? 1.9 : k === 'jump' ? 1.1 : k === 'roll' ? 1.7 : 2
        if (!k) { pose = m.moving ? 'walk' : 'sit'; a.wag = 1; if (this.step === 5) { a.look = [this.t < 1.2 ? 0.45 : 0, 0]; if (this.t > 1.2) this.step = 0 } break }
        const u = Math.min(1, this.t / long)
        if (k === 'down') pose = 'lie'
        else if (k === 'paw') pose = 'beg'
        else if (k === 'spin') { pose = 'happy'; face = null; m.yaw += dt * Math.PI * 2 / 1.5 * (u < 0.8 ? 1 : 0) }
        else if (k === 'jump') { pose = u < 0.15 ? 'sit' : 'happy'; a.hop = u < 0.15 ? 0 : Math.sin(((u - 0.15) / 0.65) * Math.PI) * (u < 0.8 ? 1 : 0) }
        else if (k === 'roll') { pose = 'lie'; a.roll = Math.min(1, Math.max(0, (u - 0.15) / 0.7)) }
        if (u >= 1) { this.trick = null; a.hop = 0; a.roll = 0; this.jump = 1.2; this.on('trick') }
        break
      }
      case 'deco': {
        if (this.at < 0 || m.moving) { pose = m.moving ? 'walk' : 'sit'; break }
        const s = this.stops[this.at]
        if (s) {
          if (this.step === 0) { this.step = 1; this.t = 0; this.on('visit') }
          if (s.k !== 'pillow') face = look(s.p) // 방석 산 위에서는 앞(카메라)을 보고 눕는다
          if (s.how === 'lie') pose = 'lie'
          else if (s.how === 'in') { pose = 'lie'; face = look([s.p[0], 0, s.p[2] + 3]) }
          else if (s.how === 'look') { pose = 'sit'; a.look = [0, 0.35] }
          else if (s.how === 'jump') { pose = 'happy'; a.hop = Math.max(0, Math.sin(this.t * 4)) }
          else pose = Math.sin(this.t * 5) > 0 ? 'happy' : 'beg'
          if (this.t > 2.8) this.nextStop()
        } else if (this.step === 0) { this.step = 1; this.m.go([[BED[0], 0.22, BED[2]]]) }
        else if (this.step === 1) { this.step = 2; this.t = 0 }
        else { pose = this.t > 1.4 ? 'sleep' : 'lie'; if (this.step === 2 && this.t > 1.4) { this.step = 3; this.on('toured') } }
        break
      }
      case 'dress': pose = m.moving ? 'walk' : 'sit'
    }
    if (this.jump > 0 && !m.moving && this.mode !== 'sleep' && !this.trick) pose = 'happy'
    if (this.petting && !m.moving && this.mode !== 'bath' && pose !== 'sleep' && pose !== 'lie') pose = 'sit'
    a.pose = pose; if (this.mode !== 'ball') a.wag = this.treat || (this.mode === 'idle' && this.wish === 'ball') ? 1 : undefined
    if (!m.moving && face !== null) m.yaw = easeAngle(m.yaw, face, 7, dt)
  }
  pop(id: number) { if (this.bubbles.some((b) => b.id === id)) { this.bubbles = this.bubbles.filter((b) => b.id !== id); this.on('pop') } }
}
