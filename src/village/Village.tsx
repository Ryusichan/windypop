import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Build, Doll, Pet } from '../core/types'
import { go, useGame } from '../core/store'
import { Cyl, Flat } from '../core/kit'
import { Light, PaperDoll, Puff, Stage3D } from '../core/three'
import { Btn, NextIcon, RoomBar } from '../core/ui'
import { Mover, type V3 } from '../core/mover'
import { Rig, Touch, rayAt, type Eye, type View } from '../core/view'
import { say, named, hey } from '../core/voice'
import { sfx } from '../core/sfx'
import { Still } from '../core/still'
import { sayName } from '../core/record'
import type { Mood } from '../doll/Doll'
import { Blocks } from '../blocks/World'
import { THEMES } from '../blocks/plans'
import { Outdoors } from '../home/Home'
import { Float } from '../home/rooms'
import { KINDS, PetModel, newAct } from '../pets/PetModel'

const PER = 6, K = 0.3
/** 터 여섯 자리 (가로 3칸 2줄, 세로 2칸 3줄) */
const plots = (land: boolean): [number, number][] => Array.from({ length: PER }, (_, i) => (land ? [(i % 3 - 1) * 6.2, (i < 3 ? -3.1 : 3.1)] : [(i % 2 ? 1 : -1) * 3.1, (Math.floor(i / 2) - 1) * 6.2]))
/** 걸어 다니는 친구. 길 위의 만나는 점들 사이를 돌아다닌다 */
interface Who { id: string; m: Mover; rest: number; at: number; joy: number }
const nodes = (land: boolean): V3[] => { const o: V3[] = []; for (const x of land ? [-9.3, -3.1, 3.1, 9.3] : [-6, 0, 6]) for (const z of land ? [-6, 0, 6] : [-9.3, -3.1, 3.1, 9.3]) o.push([x, 0, z]); return o }

export default function Village() {
  const s = useGame((g) => g.s), [land] = useState(innerWidth > innerHeight), [page, setPage] = useState(0)
  const all = useMemo(() => s.builds.filter((b) => b.blocks.length).sort((a, b) => b.at - a.at), [s.builds]), pages = Math.max(1, Math.ceil((all.length + 1) / PER)), here = all.slice(page * PER, page * PER + PER), spots = useMemo(() => plots(land), [land]), net = useMemo(() => nodes(land), [land])
  const view = useRef<View>({ yaw: 0.25, pitch: 0.6, dist: land ? 21 : 15, at: [0, 0, 0.6], min: 7, max: 28, lo: 0.2, hi: 1.2, roam: 8 }), eye = useRef<Eye | null>(null), [puff, setPuff] = useState({ k: 0, at: [0, 0, 0] as V3 })
  const who = useRef<Who[]>(); who.current ??= [...s.dolls.slice(0, 5), ...s.pets].map((d, i) => { const n = (i * 5 + 1) % net.length; return { id: d.id, m: new Mover([...net[n]] as V3), at: n, rest: 0.5 + i * 0.7, joy: 0 } })
  useEffect(() => { say(all.length ? '우리 마을이야! 집을 누르면 놀러 갈 수 있어.' : '여기가 우리 마을이야! 빈터를 눌러서 첫 집을 지어 봐!', 'This is our village!') }, [])
  const tap = (e: { clientX: number; clientY: number }) => {
    const r = rayAt(eye.current, e)?.ray; if (!r) return
    const p = new THREE.Vector3()
    for (const w of who.current!) if (r.distanceToPoint(p.set(w.m.p[0], 0.6, w.m.p[2])) < 0.6) {
      w.joy = 1.8; setPuff((x) => ({ k: x.k + 1, at: [w.m.p[0], 1.1, w.m.p[2]] })); const pet = s.pets.find((x) => x.id === w.id), d = s.dolls.find((x) => x.id === w.id)
      if (pet) { KINDS[pet.id]?.cat ? sfx.meow() : sfx.bark(); say(`${hey(pet.name)}, 안녕!`, 'Hello!') } else { sfx.twinkle(); sayName(d, '안녕! 나는', d?.name ? `안녕! 나는 ${named(d.name)}야!` : '안녕! 만나서 반가워!', 'Hi there!') }
      return
    }
    // 집은 키가 있으니 상자로 맞힌다
    let best = -1, t = Infinity; const hit = new THREE.Vector3(), box = new THREE.Box3()
    spots.forEach(([x, z], i) => { const h = here[i] ? Math.max(...here[i].blocks.map((b) => b.y + 2)) * K : 0.4, c = here[i] ? 2.4 : 1.9; box.min.set(x - c, 0, z - c); box.max.set(x + c, h, z + c); const q = r.intersectBox(box, hit); if (q) { const d = q.distanceTo(r.origin); if (d < t) { t = d; best = i } } })
    if (best < 0) return sfx.tap()
    sfx.twinkle(); const b = here[best]
    if (b) { say('놀러 가자!', "Let's visit!"); go('blocks', 'play:' + b.id) } else { say('여기에 무엇을 지어 볼까?', "Let's build here!"); go('blocks') }
  }
  return <div className="room full village"><div className="stage"><Touch view={view} eye={eye} onTap={tap}><Stage3D fov={34} at={[0, 14, 22]}><Rig view={view} eye={eye} speed={5} /><color attach="background" args={['#cfeafc']} /><fog attach="fog" args={['#cfeafc', 34, 70]} /><Light size={13} />
      <group position-y={-0.02}><Outdoors far={1.5} /></group><Still><Paths land={land} /><Trees land={land} /></Still>
      {spots.map(([x, z], i) => <group key={i + (here[i]?.id ?? '')} position={[x, 0, z]}><Still><Plot b={here[i]} pet={s.pets.find((p) => p.id === here[i]?.pet)} /></Still></group>)}
      <Walkers who={who as MutableRefObject<Who[]>} net={net} dolls={s.dolls} pets={s.pets} /><group position={puff.at}><Puff k={puff.k} at={[0, 0, 0]} /></group>
    </Stage3D></Touch></div><RoomBar />
    {pages > 1 && <div className="foot"><Btn label="앞 동네" className={page ? 'go' : 'off'} onTap={() => setPage(page - 1)}><span style={{ display: 'block', transform: 'scaleX(-1)' }}><NextIcon /></span></Btn><Btn label="다음 동네" className={page < pages - 1 ? 'go' : 'off'} onTap={() => setPage(page + 1)}><NextIcon /></Btn></div>}
  </div>
}
const Round = ({ p, s, c }: { p: V3; s: [number, number]; c: string }) => { const g = useMemo(() => { const [w, h] = s, r = 0.7, q = new THREE.Shape(); q.moveTo(-w / 2 + r, -h / 2); q.lineTo(w / 2 - r, -h / 2); q.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); q.lineTo(w / 2, h / 2 - r); q.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); q.lineTo(-w / 2 + r, h / 2); q.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); q.lineTo(-w / 2, -h / 2 + r); q.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return new THREE.ShapeGeometry(q, 6) }, []); return <mesh geometry={g} position={p} rotation-x={-Math.PI / 2} receiveShadow><meshLambertMaterial color={c} /></mesh> }
/** 집터 하나. 비어 있으면 더하기 꽃밭 */
function Plot({ b, pet }: { b?: Build; pet?: Pet }) {
  const act = useRef(newAct('sit'))
  return <><Round p={[0, 0.02, 0]} s={[5.1, 5.1]} c={b ? THEMES[b.theme]?.land ?? '#bfe6a6' : '#b3dd99'} />
    {b ? <group position-y={0.03} scale={K}><Blocks list={b.blocks} /></group> : <Float>{[[0.28, 1.1], [1.1, 0.28]].map(([w, h]) => <mesh key={w} position-y={0.7} castShadow><boxGeometry args={[w, h, 0.28]} /><meshLambertMaterial color="#fffaf3" /></mesh>)}</Float>}
    {pet && <><group position={[1.9, 0.03, 2]}><PetModel kind={pet.id} act={act} wear={pet.wear} size={0.6} /></group><group position={[2.25, 0, 1.6]}><Cyl p={[0, 0.3, 0]} a={0.03} b={0.03} h={0.6} c="#c99468" n={8} /><Flat p={[0, 0.62, 0.02]} w={0.4} h={0} c="#ffffff" round /><Flat p={[0, 0.58, 0.03]} w={0.17} h={0} c="#ff9fbc" round />{[-0.09, 0, 0.09].map((x) => <Flat key={x} p={[x, 0.7 - Math.abs(x) * 0.4, 0.03]} w={0.075} h={0} c="#ff9fbc" round />)}</group></>}</>
}
const Paths = ({ land }: { land: boolean }) => <>{(land ? [-9.3, -3.1, 3.1, 9.3] : [-6, 0, 6]).map((x) => <Strip key={'x' + x} p={[x, 0.005, 0]} s={[0.95, land ? 13 : 19.6]} />)}{(land ? [-6, 0, 6] : [-9.3, -3.1, 3.1, 9.3]).map((z) => <Strip key={'z' + z} p={[0, 0.007, z]} s={[land ? 19.6 : 13, 0.95]} />)}</>
const Strip = ({ p, s }: { p: V3; s: [number, number] }) => <mesh rotation-x={-Math.PI / 2} position={p} receiveShadow><planeGeometry args={s} /><meshLambertMaterial color="#fbe6c8" /></mesh>
const Trees = ({ land }: { land: boolean }) => { const list = useMemo(() => Array.from({ length: 34 }, (_, i) => { const a = i * 0.185 * 6.283 / 6.283 * 6.283, R = 1, w = land ? 11.6 : 7.8, d = land ? 8 : 11.4, k = i % 3 === 0 ? 'tree' : i % 3 === 1 ? 'flower' : 'grass', u = 1 + ((i * 0.618) % 1) * 0.25; return { k, x: Math.cos(a) * w * u * R * 1.25 + 7.5, y: 0, z: Math.sin(a) * d * u * R * 1.25 + 7.5, r: i % 4, c: k === 'flower' ? ['pink', 'butter', 'lavender', 'sky', 'red'][i % 5] : i % 2 ? 'green' : 'mint' } }), [land]); return <group scale={0.8}><Blocks list={list} /></group> }

/** 인형과 동물이 길을 따라 산책한다 */
function Walkers({ who, net, dolls, pets }: { who: MutableRefObject<Who[]>; net: V3[]; dolls: Doll[]; pets: Pet[] }) {
  const g = useRef<(THREE.Group | null)[]>([]), acts = useRef(who.current.map(() => newAct('sit'))), [mood, setMood] = useState<Record<string, Mood>>({}), was = useRef('')
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05)
    who.current.forEach((w, i) => {
      w.joy -= dt
      if (w.m.step(dt, w.joy > 0 ? 0 : 1.15)) w.rest = 1 + Math.random() * 4
      if (!w.m.moving && (w.rest -= dt) < 0) {
        // 이어진 옆 점으로
        const me = net[w.at], near = net.map((n, k) => [k, Math.hypot(n[0] - me[0], n[2] - me[2])] as const).filter(([k, d]) => k !== w.at && d < 6.3), [k] = near[Math.floor(Math.random() * near.length)]
        w.at = k; w.m.go([[net[k][0] + (Math.random() - 0.5) * 0.4, 0, net[k][2] + (Math.random() - 0.5) * 0.4]])
      }
      const o = g.current[i]; if (!o) return
      const pet = i >= who.current.length - pets.length, hop = w.joy > 0 ? Math.abs(Math.sin(w.joy * 8)) * 0.2 : w.m.moving && !pet ? Math.abs(Math.sin(w.m.t * 7)) * 0.05 : 0
      o.position.set(w.m.p[0], hop, w.m.p[2]); if (pet) { o.rotation.y = w.m.yaw; acts.current[i].pose = w.joy > 0 ? 'happy' : w.m.moving ? 'walk' : 'sit'; acts.current[i].pat = w.joy > 0 ? 1 : 0 }
    })
    const m = who.current.filter((w) => w.joy > 0).map((w) => w.id).join(); if (m !== was.current) { was.current = m; setMood(Object.fromEntries(m.split(',').filter(Boolean).map((k) => [k, 'joy' as Mood]))) }
  })
  return <>{who.current.map((w, i) => { const d = dolls.find((x) => x.id === w.id), p = pets.find((x) => x.id === w.id); return <group key={w.id} ref={(e) => { g.current[i] = e }}>{d ? <PaperDoll d={d} h={1.5} mood={mood[d.id] ?? 'open'} /> : p && <PetModel kind={p.id} act={{ current: acts.current[i] }} wear={p.wear} size={0.7} />}</group> })}</>
}
