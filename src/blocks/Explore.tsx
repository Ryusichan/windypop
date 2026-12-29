import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type * as THREE from 'three'
import type { Block, Build, Doll, Pet } from '../core/types'
import { hex } from '../core/colors'
import { useGame } from '../core/store'
import { say, named } from '../core/voice'
import { sfx } from '../core/sfx'
import { PaperArt, PaperDoll, Puff } from '../core/three'
import { Mover, type V3 } from '../core/mover'
import type { View } from '../core/view'
import type { Mood } from '../doll/Doll'
import { DishArt } from '../cook/food'
import { KINDS, PetModel, newAct, petVoice } from '../pets/PetModel'
import { SHAPES } from './shapes'
import { N, at3, cast, centre, covered, nearest, reach, route, top, walkable, type Hit, type Spot } from './grid'
import { Blocks, Ghost, riding, swingAt } from './World'

const H = 1.32, PET = 0.62
/** 블록 하나가 집 한 채인 것. 안에 들어가면 사라지지 않고 비쳐 보인다 */
const HOUSE = new Set(['igloo', 'mushhouse'])
/** 앉는 높이 */
const SEAT: Record<string, number> = { chair: 0.4, throne: 0.46, sled: 0.42, macaron: 0.46, shell: 0.4, stump: 0.46 }
/** 블록 안의 자리 → 세상 자리 (블록이 돌아간 만큼) */
const at = (b: Block, lx: number, ly: number, lz: number): V3 => { const [x, y, z] = centre(b), a = (b.r * Math.PI) / 2, c = Math.cos(a), n = Math.sin(a); return [x + lx * c + lz * n, y + ly, z - lx * n + lz * c] }
/** 밖에서 눌렀을 때 부르는 문 */
export interface Guide { tap: (r: THREE.Raycaster) => void }

/** 지은 곳에 들어가서 논다 (3D 안쪽) */
export function Explore({ build, doll, pet, home, gift, view, guide }: { build: Build; doll: Doll; pet: Pet; /** 이 집에 사는 동물 */ home?: Pet; /** 방금 선물했나 */ gift?: boolean; view: MutableRefObject<View>; guide: MutableRefObject<Guide | null> }) {
  const list = build.blocks, { camera } = useThree(), dishes = useGame((g) => g.s.dishes)
  const cells = useMemo(() => walkable(list), [list])
  // 앞마당에서 시작해 들어간다
  const start = useMemo<Spot>(() => {
    // 문이 있으면 문 앞 두세 칸, 없으면 앞마당
    const door = list.find((b) => (b.k === 'gate' || b.k === 'door' || b.k === 'arch') && b.y === 0)
    if (door) { const [x, , z] = centre(door), i = Math.floor(x + 8); for (const n of [3, 2, 4, 1]) { const j = Math.floor(z + 8) + n; if (j < N && cells[j * N + i].floors.includes(0)) return { i, j, y: 0 } } }
    for (let j = N - 1; j >= 0; j--) for (const i of [7, 8, 6, 9, 5, 10, 4, 11, 3, 12]) if (cells[j * N + i].floors.includes(0)) return { i, j, y: 0 }; return { i: 8, j: 15, y: 0 } }, [cells])
  const all = useMemo(() => reach(cells, start), [cells, start])
  // 사는 자리: 지붕 밑 → 문 옆 → 아무 데나
  // 지붕 밑 첫 칸이 문간이면 친구가 문에 걸쳐 잔다. 두 칸 더 들어간 곳이 있으면 거기로
  // 지붕 밑 자리가 있는데 걸어서는 닿지 못하면(문이 없거나 막혔다) 앞마당 쪽에서 가장 가까운 집 앞자리에서 기다린다. 벽을 뚫고 들어가지 않는다
  const shut = useMemo(() => { if (all.some((s) => s.n! > 1 && covered(cells, s))) return null; let best: Spot | null = null, m = Infinity; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (const y of cells[j * N + i].floors) { const q = { i, j, y }, d = Math.hypot(i - start.i, j - start.j); if (d < m && covered(cells, q)) { m = d; best = q } } return best }, [all, cells, start])
  const nest = useMemo(() => { if (shut) { const [x, y, z] = at3(shut); return nearest(all, x, y, z) } const c = all.filter((s) => s.n! > 1 && covered(cells, s)); return c.find((s) => s.n! >= c[0].n! + 2) ?? c[0] ?? all[Math.min(all.length - 1, 30)] }, [all, cells, shut])
  const sm = useRef<Mover>(), dm = (sm.current ??= new Mover(at3(start))), sp = useRef<Mover>(), pm = (sp.current ??= new Mover([at3(start)[0] + 1, 0, at3(start)[2]])), sh = useRef<Mover>(), hm = (sh.current ??= new Mover(gift ? [at3(start)[0] - 1, 0, at3(start)[2]] : at3(nest)))
  const watch = useRef(!!gift), spot = useRef(start), pspot = useRef(start), near = useRef({ x: 0, y: 0, z: 0, on: true }), then = useRef<(() => void) | null>(null), wait = useRef(0)
  const [mood, setMood] = useState<Mood>('open'), [puff, setPuff] = useState<{ k: number; at: V3; c: string; heart: boolean }>({ k: 0, at: [0, 0, 0], c: '#ff8fb0', heart: true }), [hid, setHid] = useState<Set<Block>>(new Set()), hk = useRef('')
  const rest = useRef<{ kind: 'ride' | 'lie' | 'sit' | 'swing' | 'slide' | 'bounce'; b: Block } | null>(null), dg = useRef<THREE.Group>(null), pg = useRef<THREE.Group>(null), hg = useRef<THREE.Group>(null), pa = useRef(newAct('stand')), ha = useRef(newAct('sit')), tick = useRef(0), t0 = useRef(0), t1 = useRef(0)
  const shown = useMemo(() => (hid.size ? list.filter((b) => !hid.has(b)) : list), [list, hid])
  const burst = (at: V3, c: string, heart = true) => setPuff((p) => ({ k: p.k + 1, at, c, heart }))

  useEffect(() => () => { riding.b = null }, [])
  if (import.meta.env.DEV) (window as unknown as { explore: unknown }).explore = { shut: !!shut, nest, roofed: covered(cells, nest), pose: () => ha.current.pose, moving: () => hm.moving }
  useEffect(() => {
    if (!gift || !home) return
    ha.current.pose = 'happy'; burst([hm.p[0], 0.8, hm.p[2]], '#ff8fb0')
    const t = setTimeout(() => { hm.go(route(all.find((s) => s.i === nest.i && s.j === nest.j && s.y === nest.y)!).map(at3)) }, 1800)
    return () => clearTimeout(t)
  }, [])

  const doAct = (b: Block) => {
    const a = SHAPES[b.k].act, [x, , z] = centre(b), c = hex(b.c), up: V3 = [x, b.y + Math.min(1.6, SHAPES[b.k].h) * 0.6, z]
    if (a === 'sleep') { rest.current = { kind: 'lie', b }; setMood('closed'); sfx.ding(); say('침대가 폭신폭신해. 코 자자.', 'Good night!') }
    else if (a === 'ride') { rest.current = { kind: 'ride', b }; setMood('joy'); sfx.whee(); say('빙글빙글! 신난다!', 'Round and round!') }
    else if (a === 'seat') { rest.current = { kind: 'sit', b }; sfx.put(); say(b.k === 'throne' ? '공주님이 된 것 같아!' : b.k === 'sled' ? '썰매에 탔어! 이랴!' : '앉아서 쉬자.', 'Sit down.') }
    else if (a === 'swing') { rest.current = { kind: 'swing', b }; riding.b = b; riding.k = 0; setMood('joy'); sfx.whee(); say('그네를 타자! 슝, 슝!', 'Swing, swing!') }
    else if (a === 'slide') { rest.current = { kind: 'slide', b }; t1.current = 0; setMood('joy'); sfx.step(); say('영차영차 올라가서, 슝!', 'Wheee!') }
    else if (a === 'bounce') { rest.current = { kind: 'bounce', b }; t1.current = 0; setMood('joy'); sfx.whee(); say('폴짝폴짝! 하늘까지 뛰어 보자!', 'Boing, boing!') }
    else if (a === 'hello') { setMood('joy'); sfx.twinkle(); burst(up, '#ffffff', false); say('안녕, 눈사람아!', 'Hello, snowman!') }
    else if (a === 'eat') { const d = dishes[dishes.length - 1]; setMood('eat'); sfx.munch(); say(d ? '내가 만든 음식이야! 냠냠!' : '부엌에서 요리하면 여기에 차려져!', 'Yummy!'); setTimeout(() => setMood('joy'), 1300) }
    else if (a === 'smell') { setMood('joy'); sfx.twinkle(); burst(up, c); say(['lolly', 'cane', 'icecream', 'cakeblock', 'donut'].includes(b.k) ? '음, 달콤한 냄새가 나!' : '아이 예쁘다!', 'So pretty!') }
    else if (a === 'splash') { setMood('joy'); sfx.water(); burst([x, b.y + 0.3, z], '#8fd0f5', false); say('첨벙첨벙!', 'Splash!') }
    else if (a === 'shake') { const snow = b.k === 'snowtree'; sfx.pop(); burst([x, b.y + 1.5, z], snow ? '#ffffff' : '#ff8f8f', !snow); say(snow ? '나무를 흔드니까 눈이 내려!' : '나무에서 열매 냄새가 나!', 'A tree!') }
    else if (a) { setMood('joy'); sfx.twinkle(); burst(up, c === '#fffaf5' ? '#ffd166' : c, false); say('반짝반짝!', 'Sparkle!') }
  }
  const walk = (to: Spot, after?: () => void) => {
    riding.b = null
    if (rest.current) { dm.put(at3(spot.current)); rest.current = null }
    setMood('open')
    // 걷는 중이면 지금 향하는 칸에서 이어 간다
    const now = dm.moving && dm.path[0] ? all.find((s) => { const q = at3(s); return q.every((v, i) => Math.abs(v - dm.path[0][i]) < 0.01) }) : undefined
    const from = now ?? spot.current, way = route(nearestTo(reach(cells, from), to))
    if (dm.moving) dm.path = dm.path.slice(0, 1)
    spot.current = way[way.length - 1]; then.current = after ?? null
    dm.go(way.slice(1).map(at3)); if (way.length < 2 && !dm.moving) { after?.(); then.current = null }
    wait.current = 0.35
  }
  guide.current = {
    tap: (r) => {
      const hit = cast(shown, r.ray.origin.toArray(), r.ray.direction.toArray()) as Hit | null
      if (!hit) return
      // 동물을 눌렀나
      for (const [m, p, act] of [[pm, pet, pa], [hm, home, ha]] as const) if (p) {
        const o = r.ray.origin, d = r.ray.direction, u = (m.p[0] - o.x) * d.x + (m.p[1] + 0.35 - o.y) * d.y + (m.p[2] - o.z) * d.z
        if (u < hit.t + 0.4 && Math.hypot(o.x + d.x * u - m.p[0], o.y + d.y * u - m.p[1] - 0.35, o.z + d.z * u - m.p[2]) < 0.5) {
          act.current.pat = 1; setTimeout(() => { act.current.pat = 0 }, 1600); burst([m.p[0], m.p[1] + 0.6, m.p[2]], '#ff8fb0'); KINDS[p.id]?.cat ? sfx.purr() : petVoice(p.id); say(`${p.name}${KINDS[p.id]?.cat ? '! 야옹!' : '! 멍멍!'}`); return
        }
      }
      const b = hit.b
      if (b && SHAPES[b.k].act) { const [x, y, z] = centre(b), s = nearest(all, x, y, z); walk(s, () => doAct(b)); sfx.tap(); return }
      walk(nearest(all, hit.p[0], hit.p[1], hit.p[2])); sfx.tap(); burst([hit.p[0], hit.p[1], hit.p[2]], '#ffffff', false)
    },
  }
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05), t = clock.elapsedTime
    if (dm.step(dt, 2.7)) { const f = then.current; then.current = null; f?.() }
    const o = rest.current; let p = dm.p
    if (o) {
      const [x, y, z] = centre(o.b)
      if (o.kind === 'ride') { const a = -t * 0.55 + t0.current; p = [x + Math.cos(a) * 0.98, y + 0.6 + Math.sin(t * 2.2) * 0.08, z - Math.sin(a) * 0.98]; p[2] = z + Math.sin(-a) * 0.98 }
      else if (o.kind === 'lie') p = [x, y + 0.52, z]
      else if (o.kind === 'swing') { riding.k = Math.min(0.62, riding.k + dt * 0.3); const a = swingAt(t, o.b); p = at(o.b, 0, 2.32 - Math.cos(a) * 1.74, Math.sin(a) * -1.74) }
      else if (o.kind === 'bounce') { t1.current += dt; const n = t1.current * 1.5, hop = Math.abs(Math.sin(n * Math.PI)), k = Math.min(1.5, 0.5 + t1.current * 0.25); p = [x, y + SHAPES[o.b.k].h - 0.04 + hop * k, z]; if (Math.floor(n) !== Math.floor(n - dt * 1.5)) sfx.pop() }
      else if (o.kind === 'slide') {
        t1.current += dt; const n = t1.current
        if (n < 1.1) { const u = n / 1.1; p = at(o.b, 0, 1.45 * Math.min(1, u * 1.25), -1.6 + u * 0.6); if (n - dt <= 0.75 && n > 0.75) sfx.whee() }
        else if (n < 2.3) { const u = ((n - 1.1) / 1.2) ** 1.7; p = at(o.b, 0, 1.45 - u * 1.33, -0.7 + u * 2.05) }
        else { p = at(o.b, 0, 0.12, 1.35); if (n > 3) { rest.current = null; dm.put(at3(spot.current)); sfx.put(); burst([dm.p[0], dm.p[1] + 1, dm.p[2]], '#ffd166', false) } }
      } else p = [x, y + SEAT[o.b.k], z]
    }
    near.current.x = dm.p[0]; near.current.y = dm.p[1]; near.current.z = dm.p[2]
    if (dg.current) {
      const bob = dm.moving ? Math.abs(Math.sin(dm.t * 9)) * 0.07 : 0
      dg.current.position.set(p[0], p[1] + bob, p[2])
      dg.current.rotation.z = 0
    }
    if (lean.current) lean.current.rotation.z = o?.kind === 'lie' ? Math.PI / 2 : dm.moving ? Math.sin(dm.t * 9) * 0.07 : Math.sin(t * 1.4) * 0.015
    // 동물은 한 발 뒤에서 따라온다
    wait.current -= dt
    if (wait.current < 0 && wait.current > -1) {
      wait.current = -2
      const r = reach(cells, pspot.current), to = r.find((s) => s.i === spot.current.i && s.j === spot.current.j && Math.abs(s.y - spot.current.y) < 0.01), way = to ? route(to) : []
      const end = way.length > 1 ? way.slice(0, -1) : way
      if (end.length) { if (pm.moving) pm.path = pm.path.slice(0, 1); pm.go(end.slice(1).map(at3)); pspot.current = end[end.length - 1] }
    }
    pm.step(dt, 2.9); pa.current.pose = pm.moving ? 'run' : dm.moving ? 'stand' : 'sit'
    if (!pm.moving) pm.yaw = Math.atan2(dm.p[0] - pm.p[0] || camera.position.x - pm.p[0], dm.p[2] - pm.p[2] || camera.position.z - pm.p[2]) * 0.4 + Math.atan2(camera.position.x - pm.p[0], camera.position.z - pm.p[2]) * 0.6
    if (pg.current) { pg.current.position.set(...pm.p); pg.current.rotation.y = pm.yaw }
    if (home && hg.current) {
      if (hm.step(dt, 2.2) && shut) { ha.current.pose = 'sit'; sfx.pop(); say(`${named(home.name)}가 여기서 멈췄어. 들어가는 문이 없나 봐. 문을 놓아 줄까?`, 'The path stops here. Let\'s add a door.') }
      else if (!hm.moving && hm.path.length === 0 && ha.current.pose === 'walk') { ha.current.pose = 'sleep'; burst([hm.p[0], hm.p[1] + 0.6, hm.p[2]], '#ff8fb0'); sfx.twinkle(); if (covered(cells, nest)) say(`${named(home.name)}가 새 집에서 코 자네.`, 'Sweet dreams!'); else say(`${named(home.name)}가 여기서 쉴래. 지붕이 있으면 더 포근하겠다!`, 'A roof would be cozy!') }
      else if (hm.moving) ha.current.pose = 'walk'
      hg.current.position.set(...hm.p); hg.current.rotation.y = hm.moving ? hm.yaw : Math.atan2(camera.position.x - hm.p[0], camera.position.z - hm.p[2])
    }
    // 카메라는 인형을 따라가고, 사이를 가리는 블록은 잠깐 비켜 준다
    // 방금 선물했으면 인형을 움직이기 전까지 인형과 집에 들어가는 친구 사이를 본다
    if (dm.moving) watch.current = false
    // 친구가 새 집에서 잠들면 그 친구를 보고, 가리는 벽·지붕을 비켜 준다 (안에서 자는 모습이 보이게)
    const nap = watch.current && !!home && !hm.moving && (ha.current.pose === 'sleep' || (!!shut && ha.current.pose === 'sit')), tg = nap ? hm.p : dm.p
    const v = view.current; v.at = nap ? [hm.p[0], hm.p[1] + 0.6, hm.p[2]] : watch.current && home ? [(p[0] + hm.p[0]) / 2, Math.max(p[1], hm.p[1]) + 0.6, (p[2] + hm.p[2]) / 2] : [p[0], p[1] + 0.6, p[2]]
    tick.current -= dt
    if (tick.current > 0) return
    tick.current = 0.15
    const h = new Set<Block>(), me = all.find((s) => { const q = at3(s); return Math.abs(q[0] - tg[0]) < 0.51 && Math.abs(q[2] - tg[2]) < 0.51 && Math.abs(q[1] - tg[1]) < 0.4 }), y = tg[1]
    if (me && covered(cells, me)) for (const b of list) if (b.y >= y + 1.2) h.add(b)
    const cp = camera.position, cy = Math.cos(v.yaw), sy = Math.sin(v.yaw)
    for (const side of [-0.45, 0, 0.45]) {
      const q = [tg[0] + cy * side, y + 0.75, tg[2] - sy * side], d = [q[0] - cp.x, q[1] - cp.y, q[2] - cp.z], far = Math.hypot(...d), u = d.map((n) => n / far)
      let left = list.filter((b) => !h.has(b))
      for (let i = 0; i < 12; i++) { const c = cast(left, [cp.x, cp.y, cp.z], u); if (!c?.b || c.t > far - 0.35) break; if (top(c.b) > y + 0.55) h.add(c.b); left = left.filter((b) => b !== c.b) }
    }
    // 타고 있는 것은 숨기지 않는다
    if (o) h.delete(o.b)
    const k = [...h].map((b) => list.indexOf(b)).sort().join()
    if (k !== hk.current) { hk.current = k; setHid(h) }
  })
  const lean = useRef<THREE.Group>(null), dish = dishes[dishes.length - 1]
  return <><Blocks list={shown} near={near} />{[...hid].filter((b) => HOUSE.has(b.k)).map((b, i) => <Ghost key={i} b={b} c={b.c} />)}
    {dish && shown.filter((b) => b.k === 'table').map((b, i) => { const [x, y, z] = centre(b); return <group key={i} position={[x, y + 0.74, z]}><Sticker dish={dish} /></group> })}
    <group ref={dg}><group ref={lean}><PaperDoll d={doll} h={H} mood={mood} shadow={!rest.current} /></group></group>
    <group ref={pg}><PetModel kind={pet.id} act={pa} wear={pet.wear} size={PET} /></group>
    {home && <group ref={hg}><PetModel kind={home.id} act={ha} wear={home.wear} size={PET} /></group>}
    <group position={puff.at}><Puff k={puff.k} c={puff.c} heart={puff.heart} at={[0, 0.1, 0]} /></group>
  </>
}
const Sticker = ({ dish }: { dish: NonNullable<ReturnType<typeof useGame.getState>['s']['dishes'][0]> }) => <PaperArt id={'dish' + dish.id + dish.at} art={<DishArt d={dish} />} box="0 30 400 350" w={0.9} h={0.79} />
function nearestTo(list: Spot[], to: Spot) { const [x, y, z] = at3(to); return list.find((s) => s.i === to.i && s.j === to.j && Math.abs(s.y - to.y) < 0.01) ?? nearest(list, x, y, z) }

