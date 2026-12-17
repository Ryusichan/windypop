// 인형의 집 여섯 방의 살림. 방 하나는 폭 3.4, 높이 2.5, 깊이 2.4 이고 바닥 가운데가 (0,0,0).
import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import type { Block, Dish, Doll, Pet, Save } from '../core/types'
import { Ball, Box, Cyl, Flat, Frame, Lathe } from '../core/kit'
import { shade } from '../core/colors'
import { PaperArt, PaperDoll, mat } from '../core/three'
import { LIVE, Still } from '../core/still'
import { DishArt } from '../cook/food'
import { Blocks } from '../blocks/World'
import { PLANS } from '../blocks/plans'
import { PetModel, newAct, type Act } from '../pets/PetModel'

export const RW = 3.4, RH = 2.5, RD = 2.4, BACK = -RD / 2
type V3 = [number, number, number]
/** 좋아서 들썩이는 것 (누를 수 있다는 눈짓) */
export function Bob({ children, by = 0.05, at = 0 }: { children: ReactNode; by?: number; at?: number }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { const e = clock.elapsedTime, t = Math.max(0, Math.sin(e * 1.1 + at)) * Math.abs(Math.sin(e * 4.4 + at)); if (g.current) { g.current.position.y = t * by; g.current.scale.y = 1 + t * 0.03 } })
  return <group ref={g} userData={LIVE}><Still>{children}</Still></group>
}
/** 둥실둥실 */
export function Float({ children, at = 0 }: { children: ReactNode; at?: number }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (g.current) { g.current.position.y = Math.sin(clock.elapsedTime * 1.1 + at * 2) * 0.07; g.current.position.x = Math.sin(clock.elapsedTime * 0.7 + at) * 0.04 } })
  return <group ref={g} userData={LIVE}><Still>{children}</Still></group>
}
export function Friend({ pet, pose = 'sit', size = 0.6, p, r = 0, hat }: { pet: Pet; pose?: Act['pose']; size?: number; p: V3; r?: number; hat?: string }) {
  const act = useRef<Act>({ ...newAct(pose), wag: 0.6 }); act.current.pose = pose
  useFrame(({ clock }) => { act.current.look = [Math.sin(clock.elapsedTime * 0.5 + p[0]) * 0.4, 0] })
  return <group position={p} rotation-y={r}><PetModel kind={pet.id} act={act} wear={hat ? { ...pet.wear, hat: { id: 'party', c: hat } } : pet.wear} size={size} /></group>
}
export const SAMPLE: Dish = { id: 'sample', recipe: 'cake', colors: { cream: 'pink' }, layers: [], lines: [], at: 0, toppings: ([[130, 160], [200, 146], [270, 160], [165, 184], [235, 184]] as const).map(([x, y]) => ({ k: 'berry', x, y })) }
export const DishStand = ({ d, w = 0.8 }: { d: Dish; w?: number }) => <PaperArt id={'dish' + d.id + d.at} art={<DishArt d={d} />} box="0 30 400 350" w={w} h={w * 0.875} />
/** 지은 것을 장난감만 하게 */
export const Mini = ({ blocks, k }: { blocks: Block[]; k: number }) => <group scale={k}><Blocks list={blocks} /></group>
const FIVE = ['#ff9fbc', '#9fd6f7', '#ffdf7e', '#9fe0c4', '#c9b3f2']

const Bulb = ({ x = 0 }: { x?: number }) => <group position={[x, RH - 0.06, 0]}><Cyl p={[0, -0.12, 0]} a={0.012} b={0.012} h={0.24} c="#ffffff" n={6} /><Lathe c="#fff3b8" p={[[0.05, -0.2], [0.2, -0.38], [0.19, -0.39], [0.03, -0.22]]} /></group>
const Rug = ({ p, r, c }: { p: V3; r: number; c: string }) => <mesh rotation-x={-Math.PI / 2} position={p} receiveShadow><circleGeometry args={[r, 36]} /><meshLambertMaterial color={c} /></mesh>

const Vanity = () => <group position={[-0.95, 0, -0.8]}>
  <Box p={[0, 0.42, 0]} s={[1.15, 0.5, 0.5]} c="#ffffff" /><Box p={[0, 0.7, 0]} s={[1.25, 0.08, 0.58]} c="#ffb3c7" />
  {[-0.45, 0.45].map((x) => <Cyl key={x} p={[x, 0.1, 0]} a={0.05} b={0.04} h={0.2} c="#ffb3c7" />)}<Ball p={[-0.28, 0.42, 0.26]} s={0.035} c="#ffd166" /><Ball p={[0.28, 0.42, 0.26]} s={0.035} c="#ffd166" />
  <mesh position={[0, 1.28, -0.12]} scale={[1, 1.15, 1]} material={mat('#ffb3c7')} castShadow><torusGeometry args={[0.42, 0.06, 12, 36]} /></mesh><Flat p={[0, 1.28, -0.12]} w={0.84} h={0} c="#e3f5fd" round /><Flat p={[-0.14, 1.4, -0.11]} w={0.2} h={0} c="#ffffff" round /><Ball p={[0, 1.78, -0.1]} s={0.07} c="#ffd166" />
  <Cyl p={[-0.4, 0.83, 0.08]} a={0.04} b={0.05} h={0.18} c="#f4697b" /><Ball p={[0.38, 0.82, 0.05]} s={0.09} c="#c9b3f2" /><Cyl p={[0.2, 0.8, 0.14]} a={0.035} b={0.035} h={0.12} c="#9fd6f7" /></group>
const Rack = () => <group position={[1.05, 0, -0.85]}>
  <Cyl p={[0, 1.42, 0]} a={0.025} b={0.025} h={1.1} c="#ffd166" r={[0, 0, Math.PI / 2]} n={8} />{[-0.5, 0.5].map((x) => <Cyl key={x} p={[x, 0.72, 0]} a={0.025} b={0.03} h={1.42} c="#ffd166" n={8} />)}
  {([[-0.32, '#ff9fbc'], [-0.08, '#9fd6f7'], [0.16, '#ffdf7e'], [0.38, '#c9b3f2']] as [number, string][]).map(([x, c]) => <group key={c} position={[x, 0.95, 0]}><mesh material={mat(c)} castShadow><coneGeometry args={[0.17, 0.72, 14]} /></mesh><Ball p={[0, 0.28, 0]} s={[0.07, 0.1, 0.06]} c={c} /></group>)}</group>
const Shelf = () => <group position={[0.95, 0, -0.82]}><Box p={[0, 0.95, -0.1]} s={[1.2, 1.9, 0.1]} c="#f3cfa6" />
  {[0.06, 0.66, 1.26, 1.86].map((y) => <Box key={y} p={[0, y, 0.05]} s={[1.24, 0.09, 0.42]} c="#dba774" />)}{[-0.6, 0.6].map((x) => <Box key={x} p={[x, 0.95, 0.05]} s={[0.09, 1.9, 0.42]} c="#dba774" />)}
  {['#ff9fbc', '#9fd6f7', '#ffdf7e', '#9fe0c4', '#c9b3f2', '#ffbe94', '#f4697b', '#6f9fe6'].map((c, i) => <Box key={c} p={[-0.42 + (i % 4) * 0.14, (i > 3 ? 1.52 : 0.92) - (i % 3) * 0.02, 0.06]} s={[0.11, 0.42 - (i % 3) * 0.04, 0.28]} c={c} e={0.02} r={[0, 0, i % 4 === 3 ? -0.14 : 0]} />)}<Ball p={[0.3, 0.85, 0.08]} s={0.14} c="#ffd166" /><Ball p={[0.32, 1.46, 0.08]} s={[0.14, 0.15, 0.12]} c="#ffc2d1" /></group>
const Book = () => <group position={[-0.5, 0, 0.35]}><Cyl p={[0, 0.2, 0]} a={0.5} b={0.46} h={0.4} c="#c9b3f2" /><Bob at={2}><group position={[0, 0.5, 0]} rotation-x={0.5}>{[-1, 1].map((x) => <Box key={x} p={[x * 0.21, 0, 0]} s={[0.42, 0.05, 0.54]} c="#fffaf3" r={[0, 0, x * -0.16]} />)}<Ball p={[-0.2, 0.05, 0]} s={[0.09, 0.02, 0.09]} c="#ff9fbc" /><Ball p={[0.2, 0.05, 0.06]} s={[0.08, 0.02, 0.08]} c="#ffd166" /></group></Bob></group>
const Window = () => <><Flat p={[0, 1.75, BACK + 0.03]} w={1.5} h={1} c="#ffffff" /><Flat p={[0, 1.75, BACK + 0.04]} w={1.34} h={0.84} c="#aee0fb" /><Flat p={[-0.3, 1.8, BACK + 0.05]} w={0.3} h={0} c="#ffffff" round /><Flat p={[-0.1, 1.76, BACK + 0.05]} w={0.24} h={0} c="#ffffff" round /><Flat p={[0.35, 1.95, BACK + 0.05]} w={0.2} h={0} c="#fff3b8" round /></>
const BlockBox = () => <group position={[-1.15, 0, 0.1]}><Bob at={1}><Box p={[0, 0.28, 0]} s={[0.75, 0.56, 0.6]} c="#ffbe94" e={0.08} /><Box p={[0, 0.3, 0.31]} s={[0.3, 0.3, 0.02]} c="#ffffff" e={0.01} />{([[-0.2, '#ff9fbc'], [0.08, '#9fe0c4'], [0.26, '#9fd6f7']] as [number, string][]).map(([x, c], i) => <Box key={c} p={[x, 0.62 + (i % 2) * 0.05, (i - 1) * 0.12]} s={[0.24, 0.24, 0.24]} c={c} r={[0.2, 0.4 * i, 0.3]} e={0.04} />)}</Bob></group>
const Counter = () => <><Box p={[-0.55, 0.42, -0.8]} s={[2.05, 0.84, 0.62]} c="#ffffff" /><Box p={[-0.55, 0.87, -0.78]} s={[2.15, 0.09, 0.7]} c="#ffbe94" />{[-1.22, -0.55, 0.12].map((x) => <group key={x}><Box p={[x, 0.45, -0.48]} s={[0.56, 0.58, 0.03]} c="#fff0e4" e={0.015} /><Ball p={[x + 0.18, 0.5, -0.45]} s={0.032} c="#ffbe94" /></group>)}
  <Cyl p={[-1.15, 1.02, -0.78]} a={0.26} b={0.24} h={0.24} c="#f4697b" /><Cyl p={[-1.15, 1.16, -0.78]} a={0.27} b={0.27} h={0.04} c="#ff9d94" /><Ball p={[-1.15, 1.22, -0.78]} s={0.05} c="#fff3b8" />{[-1, 1].map((x) => <Ball key={x} p={[-1.15 + x * 0.29, 1.06, -0.78]} s={[0.06, 0.03, 0.05]} c="#e0555f" />)}
  <Box p={[1.15, 0.85, -0.78]} s={[0.85, 1.7, 0.68]} c="#9fe0c4" e={0.1} />{[1.28, 0.62].map((y) => <Box key={y} p={[0.86, y, -0.42]} s={[0.05, 0.4, 0.05]} c="#ffffff" />)}<Box p={[1.15, 0.98, -0.435]} s={[0.8, 0.02, 0.01]} c="#7cc9a8" e={0.004} /><Ball p={[1.3, 1.4, -0.43]} s={[0.07, 0.07, 0.02]} c="#ff9fbc" /><Ball p={[1.1, 0.5, -0.43]} s={[0.07, 0.07, 0.02]} c="#ffdf7e" />
  <Box p={[-0.55, 1.78, -1.05]} s={[1.7, 0.07, 0.3]} c="#dba774" />{['#ff9fbc', '#9fd6f7', '#ffdf7e', '#c9b3f2'].map((c, i) => <group key={c} position={[-1.2 + i * 0.42, 1.94, -1.03]}><Cyl p={[0, 0, 0]} a={0.12} b={0.1} h={0.24} c={c} /><Cyl p={[0, 0.14, 0]} a={0.13} b={0.13} h={0.04} c="#ffffff" /></group>)}</>
/** 천장에 늘어진 세모 깃발 */
export const Bunting = ({ w = 2.9, y = 2.15, z = -1.1, n = 9 }: { w?: number; y?: number; z?: number; n?: number }) => <>{Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return <mesh key={i} position={[(u - 0.5) * w, y - Math.abs(Math.sin(u * Math.PI * 2)) * 0.2, z]} rotation-z={Math.PI} material={mat(FIVE[i % 5])}><coneGeometry args={[0.13, 0.24, 3]} /></mesh> })}</>
export const Balloon = ({ p, c, at }: { p: V3; c: string; at: number }) => <Float at={at}><Ball p={p} s={[0.17, 0.21, 0.17]} c={c} /><Cyl p={[p[0], p[1] - 0.5, p[2]]} a={0.006} b={0.006} h={0.6} c="#ffffff" n={5} /></Float>

type P = { s: Save; doll: Doll }
export interface RoomDef { wall: string; line: string; floor: string; say: [string, string]; art: (p: P) => ReactNode }
export const ROOMS: Record<string, RoomDef> = {
  fashion: { wall: '#ffd9e4', line: '#ffe6ed', floor: '#f5cfa6', say: ['예쁜이 방! 꾸미러 가자!', 'Dress up time!'], art: ({ doll }) => <><Vanity /><Rack /><Rug p={[0.1, 0.006, 0.35]} r={0.72} c="#ffb9c9" /><group position={[0.1, 0.01, 0.4]}><Bob by={0.1}><PaperDoll d={doll} h={1.5} /></Bob></group></> },
  album: { wall: '#e6dbfa', line: '#eee6fc', floor: '#e9c79f', say: ['추억 방! 내가 만든 걸 구경하자!', "Let's see what we made!"], art: ({ s }) => <>
    {[0, 1, 2, 3].map((i) => <Frame key={i} id={s.photos[i]?.id} p={[-1.15 + (i % 2) * 0.72, 1.85 - Math.floor(i / 2) * 0.82, BACK + 0.05]} w={0.62} h={0.7} c={['#ffffff', '#ffdf7e', '#ffc2d1', '#bfeeda'][i]} tilt={[0.04, -0.05, -0.03, 0.05][i]} empty={['#cfeafc', '#ffe1ea', '#fff0c9', '#e3d6fb'][i]} />)}<Shelf /><Book /></> },
  blocks: { wall: '#cfeafc', line: '#dcf1fd', floor: '#f3d3a8', say: ['블록 왕국! 성을 지으러 가자!', "Let's build!"], art: ({ s }) => { const b = newest(s); return <><Window /><BlockBox />
    <group position={[0.35, 0, -0.1]}><Cyl p={[0, 0.2, 0]} a={0.98} b={0.92} h={0.4} c="#ffffff" n={36} /><Cyl p={[0, 0.41, 0]} a={0.92} b={0.92} h={0.04} c="#bfe6a6" n={36} /><group position-y={0.43}><Mini blocks={b ?? PLANS.castle.blocks} k={0.093} /></group></group>
    {([[-0.75, 0.75, '#ffdf7e'], [1.2, 0.85, '#c9b3f2'], [-1.2, 0.85, '#f4697b']] as [number, number, string][]).map(([x, z, c]) => <Box key={c} p={[x, 0.13, z]} s={[0.26, 0.26, 0.26]} c={c} r={[0, x * 2, 0]} />)}</> } },
  cook: { wall: '#fff0cf', line: '#fff6e0', floor: '#ffd9c0', say: ['꼬마 요리사! 맛있는 걸 만들자!', "Let's cook!"], art: ({ s }) => <><Counter />
    <group position={[-0.1, 0, 0.35]}><Cyl p={[0, 0.56, 0]} a={0.66} b={0.66} h={0.07} c="#ffffff" n={32} /><Cyl p={[0, 0.28, 0]} a={0.08} b={0.14} h={0.52} c="#dba774" /><group position-y={0.6}><Bob at={3}><DishStand d={s.dishes[s.dishes.length - 1] ?? SAMPLE} w={1} /></Bob></group></group></> },
  party: { wall: '#ffdccb', line: '#ffe8dc', floor: '#e9c79f', say: ['잔치 방! 생일 축하해!', "It's party time!"], art: ({ s, doll }) => <><Bunting />
    <Box p={[0, 0.38, -0.05]} s={[2, 0.72, 0.8]} c="#ffffff" e={0.1} /><Box p={[0, 0.7, -0.05]} s={[2.08, 0.16, 0.88]} c="#ff9fbc" e={0.06} /><group position={[0, 0.78, 0.1]}><Bob at={4}><DishStand d={cakeOf(s) ?? SAMPLE} w={0.9} /></Bob></group>
    {s.dolls.filter((d) => d.id !== doll.id).slice(0, 2).map((d, i) => <group key={d.id} position={[i ? 1.2 : -1.2, 0, 0.25]}><PaperDoll d={d} h={1.4} mood="joy" /></group>)}
    <Balloon p={[-0.85, 1.62, -0.75]} c="#ff9fbc" at={0} /><Balloon p={[0.85, 1.75, -0.75]} c="#9fd6f7" at={1} /><Balloon p={[0.6, 1.5, -0.75]} c="#ffdf7e" at={2} />
    <Box p={[-0.7, 0.9, 0.1]} s={[0.26, 0.24, 0.26]} c="#9fe0c4" /><Box p={[-0.7, 0.9, 0.1]} s={[0.06, 0.26, 0.28]} c="#ffffff" e={0.01} /><Box p={[0.72, 0.88, 0.12]} s={[0.22, 0.2, 0.22]} c="#c9b3f2" /><Box p={[0.72, 0.88, 0.12]} s={[0.05, 0.22, 0.24]} c="#fff3b8" e={0.01} /></> },
  pets: { wall: '#d6f1df', line: '#e2f6e9', floor: '#f3cfa6', say: ['동물 친구 방! 친구들이 기다리고 있어!', 'Our pets are waiting!'], art: ({ s }) => <><Rug p={[0, 0.006, 0.2]} r={1.05} c={s.petHome.rug.c === 'pink' ? '#fff3e6' : shade(s.petHome.rug.c, 0.5)} />
    <group position={[1.15, 0, -0.75]}><Cyl p={[0, 0.04, 0]} a={0.4} b={0.42} h={0.08} c="#c9b3f2" /><Cyl p={[0, 0.6, 0]} a={0.09} b={0.09} h={1.1} c="#f0d3ad" /><Cyl p={[0, 1.18, 0]} a={0.4} b={0.4} h={0.1} c="#c9b3f2" /></group>
    <group position={[-1, 0, -0.62]}><Lathe c={s.petHome.bed.c === 'lavender' ? '#ffc2d1' : shade(s.petHome.bed.c, 0.2)} seg={32} p={[[0, 0.02], [0.5, 0.02], [0.58, 0.1], [0.56, 0.22], [0.48, 0.2], [0.44, 0.1], [0, 0.1]]} /></group>
    {[[0, 0], [0.3, 0.35], [-0.3, 0.35], [0, 0.5]].map(([x, y], i) => <Flat key={i} p={[x * 0.9, 1.55 + y, BACK + 0.04]} w={i ? 0.22 : 0.5} h={0} c="#ffffff" round />)}
    <Friend pet={s.pets[0]} p={[-0.35, 0, 0.45]} r={0.2} pose="happy" /><Friend pet={s.pets[1]} p={[-1, 0.08, -0.6]} pose="lie" r={0.5} size={0.55} /><Friend pet={s.pets[2]} p={[1.15, 1.23, -0.75]} size={0.5} r={-0.3} /><Friend pet={s.pets[3]} p={[0.7, 0, 0.35]} r={-0.3} /><Ball p={[0.15, 0.12, 0.85]} s={0.12} c="#ff8f8f" /></> },
}
export const CAKES = ['cake', 'cupcake', 'parfait', 'free']
export const cakeOf = (s: Save) => s.dishes.filter((d) => CAKES.includes(d.recipe)).pop()
/** 가장 최근에 지은 것 */
export const newest = (s: Save) => [...s.builds].filter((b) => b.blocks.length).sort((a, b) => b.at - a.at)[0]?.blocks

/** 방 한 칸의 벽과 바닥 */
export function Cell({ k, p }: { k: string; p: P }) {
  // 동물 방은 꾸민 벽지와 바닥 색을 따라간다
  const h = p.s.petHome, r = k === 'pets' ? { ...ROOMS[k], ...(h.wall.c !== 'peach' && { wall: shade(h.wall.c, 0.55), line: shade(h.wall.c, 0.75) }), ...(h.floor.id === 'grass' ? { floor: '#c4e8a9' } : h.floor.c !== 'peach' && { floor: shade(h.floor.c, 0.4) }) } : ROOMS[k]
  return <group><Flat p={[0, RH / 2, BACK]} w={RW} h={RH} c={r.wall} />{Array.from({ length: 6 }, (_, i) => <Flat key={i} p={[-1.42 + i * 0.57, RH / 2, BACK + 0.01]} w={0.2} h={RH} c={r.line} />)}
    <Box p={[0, 0.07, BACK + 0.03]} s={[RW, 0.14, 0.06]} c="#fffaf3" e={0.02} />
    <mesh rotation-x={-Math.PI / 2} position-y={0.002} receiveShadow><planeGeometry args={[RW, RD]} /><meshLambertMaterial color={r.floor} /></mesh><Bulb x={k === 'fashion' ? 0.3 : 0} />{r.art(p)}</group>
}
