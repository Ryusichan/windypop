// 동물 방 꾸미기: 벽지, 바닥, 깔개, 침대, 여섯 자리에 놓는 물건. 그림(고르는 단추)과 3D 를 같이 둔다.
import { useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Worn } from '../core/types'
import { hex, shade } from '../core/colors'
import { Ball, Box, Cyl, Lathe } from '../core/kit'
import { mat } from '../core/three'
import { LIVE } from '../core/still'
import type { V3 } from '../core/mover'
import { heartAt, starAt } from '../blocks/clay'
import { BED } from './brain'

export type Part = 'wall' | 'floor' | 'rug' | 'bed'
export type Tab = Part | 'item'
/** 물건을 놓는 자리 (벽을 따라) */
export const SPOTS: V3[] = [[-3.9, 0, -1.6], [-2.35, 0, -1.95], [-0.8, 0, -2], [0.8, 0, -2], [4.05, 0, -1.6], [4.1, 0, 0.7]]

export const LISTS: Record<Part, [string, string, string][]> = {
  wall: [['stripe', '줄무늬 벽지', 'Stripes'], ['dot', '동글동글 벽지', 'Dots'], ['star', '별 벽지', 'Stars'], ['heart', '하트 벽지', 'Hearts'], ['cloud', '구름 벽지', 'Clouds'], ['flower', '꽃 벽지', 'Flowers']],
  floor: [['wood', '나무 바닥', 'A wooden floor'], ['tile', '네모 바닥', 'Tiles'], ['soft', '폭신폭신 바닥', 'A soft floor'], ['grass', '풀밭 바닥', 'Grass']],
  rug: [['round', '동그란 깔개', 'A round rug'], ['flower', '꽃 깔개', 'A flower rug'], ['star', '별 깔개', 'A star rug'], ['heart', '하트 깔개', 'A heart rug'], ['cloud', '구름 깔개', 'A cloud rug']],
  bed: [['round', '동그란 침대', 'A round bed'], ['cloud', '구름 침대', 'A cloud bed'], ['basket', '바구니 침대', 'A basket bed'], ['canopy', '공주님 침대', 'A princess bed']],
}
export const ITEMS: Record<string, { name: [string, string]; c: string; /** 눌렀을 때 동물이 하는 말 */ say: string }> = {
  basket: { name: ['장난감 바구니', 'A toy basket'], c: 'peach', say: '장난감이 가득하네!' }, tree: { name: ['고양이 나무', 'A cat tower'], c: 'lavender', say: '올라가고 싶은가 봐!' },
  tent: { name: ['뾰족 천막', 'A tent'], c: 'mint', say: '천막이다! 쏙 들어가 볼까?' }, lamp: { name: ['별 등', 'A star lamp'], c: 'butter', say: '반짝반짝 별이네!' },
  plant: { name: ['화분', 'A flower pot'], c: 'pink', say: '킁킁, 꽃 냄새가 나네!' }, tank: { name: ['어항', 'A fish tank'], c: 'sky', say: '물고기가 헤엄치네!' },
  bear: { name: ['곰 인형', 'A teddy bear'], c: 'brown', say: '곰 인형을 꼭 안고 싶대!' }, pit: { name: ['공 놀이터', 'A ball pit'], c: 'sky', say: '공이 데굴데굴!' },
  tunnel: { name: ['터널', 'A tunnel'], c: 'butter', say: '터널이다! 신난다!' }, pillow: { name: ['방석 산', 'A pile of cushions'], c: 'lavender', say: '폭신폭신하대!' },
  drum: { name: ['북', 'A drum'], c: 'red', say: '둥둥둥! 신나는 소리!' }, cake: { name: ['집 모양 장난감', 'A toy house'], c: 'pink', say: '작은 집이네!' },
}

/** 둘러보기에서 물건마다 하는 몸짓 (없으면 올려다본다) */
export const USE: Record<string, 'lie' | 'play' | 'in' | 'look' | 'jump'> = { pillow: 'lie', bear: 'lie', basket: 'play', pit: 'play', drum: 'play', tent: 'in', tunnel: 'in', cake: 'in', tree: 'jump', lamp: 'look', plant: 'look', tank: 'look' }

// ---------------------------------------------------------------- 고르는 그림
const FL = (x: number, y: number, r: number, c: string, k = '') => <g key={k + x + ',' + y + ',' + r} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r} cy={Math.sin((a * Math.PI) / 180) * r} r={r * 0.8} fill={c} />)}<circle r={r * 0.7} fill="#fff3b8" /></g>
const ST = (x: number, y: number, r: number, c: string) => <path key={x + ',' + y + ',' + r} d={'M' + Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? r * 0.55 : r; return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}` }).join('L') + 'Z'} fill={c} stroke={c} strokeWidth={r * 0.25} strokeLinejoin="round" />
const HT = (x: number, y: number, r: number, c: string) => <path key={x + ',' + y + ',' + r} d={`M${x} ${y + r}C${x - r * 2} ${y - r * 0.2} ${x - r} ${y - r * 1.5} ${x} ${y - r * 0.5}C${x + r} ${y - r * 1.5} ${x + r * 2} ${y - r * 0.2} ${x} ${y + r}Z`} fill={c} />
const CL = (x: number, y: number, r: number, c: string) => <g key={x + ',' + y + ',' + r} fill={c}><circle cx={x} cy={y - r * 0.2} r={r} /><circle cx={x - r} cy={y + r * 0.2} r={r * 0.65} /><circle cx={x + r} cy={y + r * 0.2} r={r * 0.65} /><rect x={x - r * 1.6} y={y + r * 0.1} width={r * 3.2} height={r * 0.75} rx={r * 0.37} /></g>
const MARK: Record<string, (x: number, y: number, r: number, c: string) => ReactNode> = { dot: (x, y, r, c) => <circle key={x + ',' + y + ',' + r} cx={x} cy={y} r={r} fill={c} />, star: ST, heart: HT, cloud: CL, flower: (x, y, r, c) => FL(x, y, r * 0.7, c) }
const I = (c: ReactNode) => <svg viewBox="0 0 64 64">{c}</svg>
export function PartArt({ part, id, c }: { part: Part; id: string; c: string }) {
  const a = hex(c), l = shade(c, 0.6), m = shade(c, 0.25), d = shade(c, -0.15)
  if (part === 'wall') return I(<><rect x="4" y="4" width="56" height="56" rx="12" fill={l} />{id === 'stripe' ? [14, 30, 46].map((x) => <rect key={x} x={x} y="4" width="7" height="56" fill={m} />) : [[18, 18], [46, 18], [32, 33], [18, 48], [46, 48]].map(([x, y]) => MARK[id](x, y, 6, a))}</>)
  if (part === 'floor') return I(<><path d="M14 16H50L62 52H2Z" fill={id === 'grass' ? '#b5de9c' : shade(c, 0.4)} stroke={id === 'grass' ? '#b5de9c' : shade(c, 0.4)} strokeWidth="4" strokeLinejoin="round" />{id === 'wood' ? <path d="M26 16 20 52M38 16 44 52" stroke={m} strokeWidth="3" /> : id === 'tile' ? <><path d="M32 16H50L55 32H32ZM8 32H32V52H2Z" fill={shade(c, 0.7)} /></> : id === 'soft' ? [[20, 26], [34, 22], [46, 28], [16, 42], [32, 38], [48, 44]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill={shade(c, 0.75)} />) : [[20, 28], [44, 26], [32, 42], [14, 46], [50, 45]].map(([x, y]) => FL(x, y, 3, a))}</>)
  if (part === 'rug') return I(id === 'round' ? <><circle cx="32" cy="32" r="26" fill={l} /><circle cx="32" cy="32" r="19" fill="none" stroke={a} strokeWidth="5" /></> : id === 'flower' ? <>{FL(32, 32, 16, a)}</> : id === 'star' ? <>{ST(32, 34, 25, a)}{ST(32, 34, 13, l)}</> : id === 'heart' ? <>{HT(32, 36, 22, a)}{HT(32, 35, 11, l)}</> : <>{CL(32, 32, 17, a)}{CL(32, 32, 9, l)}</>)
  return I(id === 'canopy' ? <><path d="M10 14V54M54 14V54" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" /><path d="M6 18Q32-8 58 18L52 24Q45 16 39 24 32 16 25 24 19 16 12 24Z" fill={a} /><rect x="8" y="38" width="48" height="16" rx="8" fill={m} /><ellipse cx="32" cy="39" rx="21" ry="5" fill="#fff6ea" /></> : id === 'cloud' ? <>{[[12, 38, 10], [24, 32, 11], [40, 32, 11], [52, 38, 10]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={l} />)}<rect x="4" y="36" width="56" height="18" rx="9" fill={m} /></> : id === 'basket' ? <><path d="M6 30H58L52 54H12Z" fill="#d9a774" stroke="#d9a774" strokeWidth="4" strokeLinejoin="round" /><path d="M10 38H54M12 46H52" stroke="#c99468" strokeWidth="3" /><ellipse cx="32" cy="30" rx="26" ry="8" fill={a} /></> : <><rect x="5" y="30" width="54" height="24" rx="12" fill={d} /><ellipse cx="32" cy="32" rx="27" ry="10" fill={a} /><ellipse cx="32" cy="32" rx="19" ry="6" fill="#fff6ea" /></>)
}
export function ItemArt({ id, c }: { id: string; c: string }) {
  const a = hex(c), l = shade(c, 0.5), d = shade(c, -0.18)
  const art: Record<string, ReactNode> = {
    basket: <><circle cx="22" cy="24" r="9" fill="#ff8f8f" /><circle cx="42" cy="24" r="9" fill="#9fe0c4" /><circle cx="32" cy="18" r="9" fill="#ffdf7e" /><path d="M10 28H54L48 56H16Z" fill={a} stroke={a} strokeWidth="4" strokeLinejoin="round" /><path d="M13 38H51M15 48H49" stroke={d} strokeWidth="3" /></>,
    tree: <><rect x="27" y="16" width="10" height="40" fill="#f0d3ad" /><rect x="12" y="8" width="40" height="10" rx="5" fill={a} /><rect x="10" y="50" width="44" height="9" rx="4.500" fill={a} /><path d="M46 18V30" stroke="#e8d8cf" strokeWidth="2" /><circle cx="46" cy="33" r="5" fill="#ff9fbc" /></>,
    tent: <><path d="M32 8 58 56H6Z" fill={a} stroke={a} strokeWidth="5" strokeLinejoin="round" /><path d="M32 26 44 58H20Z" fill={d} /><circle cx="32" cy="7" r="5" fill="#ffd166" /></>,
    lamp: <><path d="M32 30V54M20 56H44" stroke="#e3b98a" strokeWidth="6" strokeLinecap="round" /><circle cx="32" cy="22" r="21" fill={l} opacity=".5" />{ST(32, 22, 16, a)}</>,
    plant: <><path d="M32 40V24" stroke="#7cc47f" strokeWidth="5" /><path d="M32 36Q18 36 14 26 28 24 32 36ZM32 34Q46 34 50 24 36 22 32 34Z" fill="#8ccf88" />{FL(32, 16, 8, a)}<path d="M18 40H46L42 58H22Z" fill="#f0b48f" stroke="#f0b48f" strokeWidth="3" strokeLinejoin="round" /></>,
    tank: <><rect x="6" y="12" width="52" height="44" rx="12" fill={l} /><path d="M6 26H58V44Q58 56 46 56H18Q6 56 6 44Z" fill={a} opacity=".6" /><path d="M20 38Q28 30 38 38L44 33V45L38 40Q28 48 20 38Z" fill="#ff9d6c" /><circle cx="25" cy="37" r="1.500" fill="#4a3430" /><circle cx="18" cy="30" r="2.500" fill="#fff" /></>,
    bear: <><circle cx="19" cy="16" r="8" fill={a} /><circle cx="45" cy="16" r="8" fill={a} /><ellipse cx="32" cy="50" rx="17" ry="12" fill={a} /><circle cx="32" cy="26" r="17" fill={a} /><ellipse cx="32" cy="31" rx="8" ry="6" fill={l} /><circle cx="25" cy="23" r="2.500" fill="#4a3430" /><circle cx="39" cy="23" r="2.500" fill="#4a3430" /><circle cx="32" cy="29" r="2.500" fill="#4a3430" /></>,
    pit: <>{[[14, 28, '#ff9fbc'], [27, 24, '#ffdf7e'], [40, 26, '#9fe0c4'], [51, 29, '#c9b3f2'], [21, 33, '#9fd6f7'], [34, 32, '#ff9fbc'], [45, 34, '#ffdf7e']].map(([x, y, k]) => <circle key={x as number} cx={x as number} cy={y as number} r="8" fill={k as string} />)}<path d="M4 32H60L54 56H10Z" fill={a} stroke={a} strokeWidth="4" strokeLinejoin="round" /><path d="M8 42H56" stroke={l} strokeWidth="5" /></>,
    tunnel: <><path d="M14 56V30Q14 10 38 10T60 30V56Z" fill={d} /><path d="M4 56V34Q4 14 24 14T44 34V56Z" fill={a} /><path d="M12 56V36Q12 23 24 23T36 36V56Z" fill="#6b4a3a" opacity=".5" /></>,
    pillow: <><rect x="6" y="42" width="52" height="16" rx="8" fill={a} /><rect x="10" y="27" width="44" height="16" rx="8" fill="#ffdf7e" /><rect x="15" y="12" width="34" height="16" rx="8" fill={l} /></>,
    drum: <><rect x="10" y="22" width="44" height="32" rx="8" fill={a} /><ellipse cx="32" cy="23" rx="22" ry="8" fill="#fffaf3" /><path d="M12 32 22 52 32 33 42 52 52 32" fill="none" stroke="#ffd166" strokeWidth="3.500" /><path d="M40 18 54 6M26 18 12 8" stroke="#c99468" strokeWidth="4" strokeLinecap="round" /></>,
    cake: <><rect x="14" y="30" width="36" height="27" rx="4" fill={l} /><path d="M8 32 32 10 56 32Z" fill={a} stroke={a} strokeWidth="5" strokeLinejoin="round" /><path d="M27 57V46Q32 38 37 46V57Z" fill={d} /></>,
  }
  return I(art[id])
}

// ---------------------------------------------------------------- 3D
const shapeOf = (f: (s: THREE.Shape) => void) => { const s = new THREE.Shape(); f(s); return new THREE.ShapeGeometry(s, 10) }
const many = (...l: [number, number, number][]) => l
const GEO: Record<string, THREE.BufferGeometry | undefined> = {}
/** 납작한 무늬 (반지름 1 안팎) */
const flat = (k: string) => (GEO[k] ??= k === 'star' ? shapeOf(starAt(5, 1.05, 0.58)) : k === 'heart' ? shapeOf(heartAt(0.95)) : new THREE.CircleGeometry(1, 28))
const PARTS: Record<string, [number, number, number][]> = { cloud: many([0, 0.1, 0.62], [-0.55, -0.12, 0.45], [0.55, -0.12, 0.45], [0, -0.22, 0.42], [-0.28, -0.25, 0.36], [0.28, -0.25, 0.36]), flower: [0, 1, 2, 3, 4].map((i) => [Math.cos(i * 1.257 + 0.3) * 0.56, Math.sin(i * 1.257 + 0.3) * 0.56, 0.46]) }
/** 무늬 하나. 구름과 꽃은 동그라미를 모아 만든다 */
function Mark({ k, p, s, c, lit, up }: { k: string; p: V3; s: number; c: string; /** 빛을 받는 바닥용 */ lit?: boolean; up?: boolean }) {
  const m = (q: V3, r: number, key: number, col = c) => <mesh key={key} geometry={flat(PARTS[k] ? 'dot' : k)} position={q} scale={r} receiveShadow={lit}>{lit ? <meshLambertMaterial color={col} /> : <meshBasicMaterial color={col} />}</mesh>
  return <group position={p} rotation-x={up ? -Math.PI / 2 : 0} scale={s}>{PARTS[k] ? <>{PARTS[k].map(([x, y, r], i) => m([x, y, i * 0.0005], r, i))}{k === 'flower' && m([0, 0, 0.004], 0.36, 9, '#fff3b8')}</> : m([0, 0, 0], 1, 0)}</group>
}
export function Walls({ w, dark }: { w: Worn; dark?: boolean }) {
  const base = dark ? '#6d6493' : shade(w.c, 0.66), ink = dark ? '#7a71a3' : shade(w.c, 0.82)
  const spots = useMemo(() => Array.from({ length: 168 }, (_, i): V3 => { const r = Math.floor(i / 14); return [(i % 14 - 6.5) * 1.25 + (r % 2) * 0.62, 0.75 + r * 0.9, -2.594] }), [])
  return <><mesh position={[0, 8, -2.6]} receiveShadow><planeGeometry args={[40, 16]} /><meshBasicMaterial color={base} /></mesh>
    {w.id === 'stripe' ? Array.from({ length: 22 }, (_, i) => <mesh key={i} position={[-10.5 + i, 8, -2.595]}><planeGeometry args={[0.34, 16]} /><meshBasicMaterial color={ink} /></mesh>) : spots.map((p, i) => <Mark key={i} k={w.id} p={p} s={w.id === 'dot' ? 0.13 : 0.19} c={ink} />)}</>
}
export function Floor({ w }: { w: Worn }) {
  const grass = w.id === 'grass', c = grass ? '#c4e8a9' : w.id === 'wood' && w.c === 'peach' ? '#f3cfa6' : shade(w.c, 0.4), ink = w.id === 'wood' && w.c === 'peach' ? '#e6b98a' : shade(w.c, w.id === 'wood' ? 0.15 : 0.62)
  return <><mesh rotation-x={-Math.PI / 2} position-z={5} receiveShadow><planeGeometry args={[40, 22]} /><meshLambertMaterial color={c} /></mesh>
    {w.id === 'wood' && Array.from({ length: 13 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[-12 + i * 2, 0.003, 5]} receiveShadow><planeGeometry args={[0.04, 22]} /><meshLambertMaterial color={ink} /></mesh>)}
    {w.id === 'tile' && Array.from({ length: 120 }, (_, i) => { const r = Math.floor(i / 8); return <mesh key={i} rotation-x={-Math.PI / 2} position={[(i % 8 - 4) * 2.4 + (r % 2) * 1.2 + 0.6, 0.003, r * 1.2 - 2]} receiveShadow><planeGeometry args={[1.2, 1.2]} /><meshLambertMaterial color={ink} /></mesh> })}
    {(w.id === 'soft' || grass) && Array.from({ length: 130 }, (_, i) => <Mark key={i} up lit k={grass ? 'flower' : 'dot'} p={[((i * 0.618) % 1) * 16 - 8, 0.004, ((i * 0.382 * 3.7) % 1) * 13 - 2.3]} s={grass ? 0.11 : 0.07} c={grass ? (i % 3 ? hex(w.c) : '#ffffff') : ink} />)}</>
}
export const Rug = ({ w }: { w: Worn }) => w.id === 'round'
  ? <><mesh rotation-x={-Math.PI / 2} position={[0, 0.008, 0.5]} receiveShadow><circleGeometry args={[2.1, 48]} /><meshLambertMaterial color="#fff3e6" /></mesh><mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0.5]} receiveShadow><ringGeometry args={[1.65, 1.85, 48]} /><meshLambertMaterial color={shade(w.c, 0.25)} /></mesh></>
  : <><Mark up lit k={w.id} p={[0, 0.008, 0.45]} s={w.id === 'star' ? 2.4 : 2.1} c={shade(w.c, 0.25)} />{w.id !== 'flower' && <Mark up lit k={w.id} p={[0, 0.016, 0.45]} s={1.6} c={shade(w.c, 0.65)} />}</>
/** 침대. 안쪽 높이는 모두 같다 (동물이 눕는 자리) */
export function Bed({ w }: { w: Worn }) {
  const c = shade(w.c, 0.2), d = shade(w.c, 0.5)
  return <group position={BED}><Ball p={[0, 0.13, 0]} s={[0.7, 0.1, 0.7]} c="#fff6ea" />
    {w.id === 'cloud' ? <>{Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * 6.283; return <Ball key={i} p={[Math.cos(a) * 0.8, 0.17, Math.sin(a) * 0.8]} s={[0.25, 0.2 + (i % 2) * 0.05, 0.25]} c={i % 3 ? d : '#ffffff'} /> })}<Cyl p={[0, 0.08, 0]} a={0.78} b={0.82} h={0.16} c={c} n={32} /></>
      : w.id === 'basket' ? <><Lathe key="b" c="#d9a774" seg={36} p={[[0, 0.02], [0.8, 0.02], [0.96, 0.36], [0.88, 0.4], [0.72, 0.16], [0, 0.14]]} />{[0.12, 0.24].map((y) => <mesh key={y} rotation-x={Math.PI / 2} position-y={y} material={mat('#c99468')}><torusGeometry args={[0.82 + y * 0.42, 0.028, 8, 40]} /></mesh>)}<mesh rotation-x={Math.PI / 2} position-y={0.4} material={mat(c)} castShadow><torusGeometry args={[0.9, 0.085, 10, 40]} /></mesh></>
        : <Lathe key={'r' + w.c} c={c} seg={36} p={[[0, 0.02], [0.82, 0.02], [0.92, 0.14], [0.9, 0.32], [0.8, 0.36], [0.72, 0.28], [0.68, 0.16], [0, 0.16]]} />}
    {w.id === 'canopy' && <>{[0.785, 2.356, 3.927, 5.498].map((a) => <Cyl key={a} p={[Math.cos(a) * 0.9, 0.95, Math.sin(a) * 0.9]} a={0.035} b={0.04} h={1.9} c="#ffd166" n={10} />)}<Lathe key={'t' + w.c} c={d} seg={32} p={[[0, 2.55], [0.1, 2.42], [0.55, 2.12], [1.05, 1.95], [1.07, 1.78], [1.03, 1.78], [0, 2.4]]} /><Ball p={[0, 2.58, 0]} s={0.1} c="#ffd166" />{Array.from({ length: 12 }, (_, i) => <Ball key={i} p={[Math.cos(i * 0.5236) * 1.05, 1.76, Math.sin(i * 0.5236) * 1.05]} s={0.1} c={i % 2 ? c : '#ffffff'} />)}</>}
  </group>
}
const MIX = ['#ff9fbc', '#9fd6f7', '#ffdf7e', '#9fe0c4', '#c9b3f2']
/** 자리에 놓인 물건 하나 */
export function Item({ w }: { w: Worn }) {
  const a = hex(w.c), l = shade(w.c, 0.4), d = shade(w.c, -0.12)
  switch (w.id) {
    case 'basket': return <><Lathe c={w.c === 'peach' ? '#e0b184' : a} p={[[0, 0.02], [0.42, 0.02], [0.52, 0.5], [0.46, 0.5], [0.4, 0.1]]} /><Ball p={[-0.15, 0.5, 0.1]} s={0.2} c="#ff8f8f" /><Ball p={[0.2, 0.5, 0]} s={0.18} c="#9fe0c4" /><Ball p={[0.02, 0.56, -0.15]} s={0.17} c="#ffdf7e" /></>
    case 'tree': return <><Cyl p={[0, 0.05, 0]} a={0.55} b={0.6} h={0.1} c={a} n={28} /><Cyl p={[0, 0.8, 0]} a={0.13} b={0.13} h={1.5} c="#f0d3ad" /><Cyl p={[0, 1.58, 0]} a={0.55} b={0.55} h={0.12} c={a} n={28} /><Cyl p={[0.4, 1.25, 0.2]} a={0.01} b={0.01} h={0.55} c="#fffaf3" n={5} /><Ball p={[0.4, 0.95, 0.2]} s={0.1} c="#ff9fbc" /></>
    case 'tent': return <><mesh position-y={0.8} rotation-y={Math.PI / 4} material={mat(l)} castShadow receiveShadow><coneGeometry args={[0.82, 1.6, 4]} /></mesh><mesh position={[0, 0.44, 0.345]} rotation-x={-0.35} material={mat(d)}><coneGeometry args={[0.3, 0.86, 3, 1, false, Math.PI / 3]} /></mesh>{[0, 1, 2, 3].map((i) => <Ball key={i} p={[Math.cos(i * 1.571 + 0.785) * 0.8, 0.06, Math.sin(i * 1.571 + 0.785) * 0.8]} s={0.07} c="#ffffff" />)}<Ball p={[0, 1.64, 0]} s={0.1} c="#ffd166" /></>
    case 'lamp': return <><Cyl p={[0, 0.05, 0]} a={0.26} b={0.3} h={0.1} c="#e3b98a" /><Cyl p={[0, 0.6, 0]} a={0.035} b={0.035} h={1.1} c="#e3b98a" n={10} /><Star c={a} /></>
    case 'plant': return <><Lathe c="#f0b48f" p={[[0, 0.02], [0.24, 0.02], [0.34, 0.46], [0.36, 0.48], [0.36, 0.54], [0.28, 0.54], [0.26, 0.44], [0, 0.44]]} /><Cyl p={[0, 0.8, 0]} a={0.03} b={0.035} h={0.8} c="#7cc47f" n={8} />{[-1, 1].map((x) => <Ball key={x} p={[x * 0.2, 0.75, 0]} s={[0.22, 0.05, 0.1]} c="#8ccf88" />)}{[[0, 1.24, 0.02, 1], [-0.32, 0.98, 0.1, 0.62], [0.3, 1, 0.12, 0.62]].map(([x, y, z, k], j) => <group key={j} position={[x, y, z]} scale={k}>{[0, 1, 2, 3, 4].map((i) => <Ball key={i} p={[Math.cos(i * 1.257 + 0.3) * 0.16, Math.sin(i * 1.257 + 0.3) * 0.16, 0]} s={[0.13, 0.13, 0.06]} c={j ? l : a} />)}<Ball p={[0, 0, 0.04]} s={0.09} c="#ffdf7e" /></group>)}</>
    case 'tank': return <><Box p={[0, 0.25, 0]} s={[1.15, 0.5, 0.62]} c="#ffffff" /><Box p={[0, 0.53, 0]} s={[1.2, 0.07, 0.66]} c={l} /><Fish c={a} /></>
    case 'bear': return <><Ball p={[0, 0.34, 0]} s={[0.34, 0.36, 0.3]} c={a} /><Ball p={[0, 0.32, 0.14]} s={[0.22, 0.24, 0.2]} c={l} /><Ball p={[0, 0.86, 0.02]} s={[0.32, 0.29, 0.29]} c={a} />{[-1, 1].map((x) => <group key={x}><Ball p={[x * 0.24, 1.09, 0]} s={[0.11, 0.11, 0.06]} c={a} /><Ball p={[x * 0.32, 0.46, 0.1]} s={[0.12, 0.19, 0.12]} c={a} /><Ball p={[x * 0.2, 0.12, 0.28]} s={[0.13, 0.12, 0.2]} c={a} /><Ball p={[x * 0.2, 0.12, 0.46]} s={[0.08, 0.08, 0.03]} c={l} /><Ball p={[x * 0.11, 0.9, 0.28]} s={0.033} c="#4a3430" /></group>)}<Ball p={[0, 0.8, 0.25]} s={[0.13, 0.1, 0.09]} c={l} /><Ball p={[0, 0.84, 0.335]} s={[0.04, 0.03, 0.02]} c="#4a3430" /></>
    case 'pit': return <><Cyl p={[0, 0.2, 0]} a={0.82} b={0.76} h={0.4} c={l} n={32} /><mesh rotation-x={Math.PI / 2} position-y={0.4} material={mat(a)} castShadow><torusGeometry args={[0.78, 0.09, 10, 36]} /></mesh>{Array.from({ length: 19 }, (_, i) => { const r = Math.sqrt(i / 19) * 0.62, t = i * 2.4; return <Ball key={i} p={[Math.cos(t) * r, 0.44 + (i % 3) * 0.05 + (0.62 - r) * 0.2, Math.sin(t) * r]} s={0.16} c={MIX[i % 5]} /> })}</>
    case 'tunnel': return <group rotation-y={0.35}>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.02, 0.45 - i * 0.3]} material={mat(i % 2 ? l : a)} castShadow><torusGeometry args={[0.52, 0.17, 12, 26, Math.PI]} /></mesh>)}</group>
    case 'pillow': return <><Ball p={[0, 0.16, 0]} s={[0.66, 0.17, 0.5]} c={a} /><Ball p={[0.06, 0.43, 0]} s={[0.54, 0.16, 0.42]} c="#ffdf7e" /><Ball p={[-0.04, 0.68, 0]} s={[0.42, 0.15, 0.34]} c={l} /><Ball p={[-0.04, 0.83, 0]} s={0.05} c="#ffffff" /></>
    case 'drum': return <><Cyl p={[0, 0.34, 0]} a={0.5} b={0.46} h={0.6} c={a} n={30} /><Cyl p={[0, 0.65, 0]} a={0.5} b={0.5} h={0.05} c="#fffaf3" n={30} />{[0.06, 0.62].map((y) => <mesh key={y} rotation-x={Math.PI / 2} position-y={y} material={mat('#ffd166')}><torusGeometry args={[y > 0.3 ? 0.5 : 0.46, 0.045, 8, 32]} /></mesh>)}{Array.from({ length: 10 }, (_, i) => <Ball key={i} p={[Math.cos(i * 0.628) * 0.49, 0.36 + (i % 2 ? 0.12 : -0.12), Math.sin(i * 0.628) * 0.49]} s={0.045} c="#ffffff" />)}{[-1, 1].map((x) => <group key={x} position={[x * 0.14, 0.74, 0.1]} rotation-z={x * -1.25}><Cyl p={[0, 0.1, 0]} a={0.022} b={0.022} h={0.5} c="#c99468" n={8} /><Ball p={[0, -0.15, 0]} s={0.06} c="#fffaf3" /></group>)}</>
    default: return <><Box p={[0, 0.42, 0]} s={[0.95, 0.84, 0.66]} c={shade(w.c, 0.7)} /><mesh position={[0, 1.08, 0]} rotation-y={Math.PI / 4} material={mat(a)} castShadow><coneGeometry args={[0.86, 0.6, 4]} /></mesh><Box p={[0, 0.28, 0.33]} s={[0.26, 0.52, 0.04]} c={d} e={0.02} />{[-1, 1].map((x) => <Box key={x} p={[x * 0.3, 0.52, 0.33]} s={[0.2, 0.22, 0.04]} c="#bfe6fa" e={0.02} />)}<Ball p={[0.07, 0.28, 0.37]} s={0.025} c="#ffd166" /><Box p={[0.3, 1.2, 0]} s={[0.14, 0.4, 0.14]} c="#ffffff" /></>
  }
}
const starG = (() => { const s = new THREE.Shape(); starAt(5, 0.34, 0.19)(s); const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); g.translate(0, 0, -0.04); return g })()
/** 천천히 도는 별 등 */
function Star({ c }: { c: string }) {
  const r = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (r.current) { r.current.rotation.y = Math.sin(clock.elapsedTime * 0.8) * 0.5; r.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.2) * 0.04) } })
  return <group ref={r} position-y={1.45} userData={LIVE}><mesh geometry={starG}><meshBasicMaterial color={c} /></mesh><mesh position-z={-0.12}><circleGeometry args={[0.62, 28]} /><meshBasicMaterial color={c} transparent opacity={0.22} depthWrite={false} /></mesh></group>
}
function Fish({ c }: { c: string }) {
  const r = useRef<(THREE.Group | null)[]>([])
  useFrame(({ clock }) => r.current.forEach((g, i) => { if (!g) return; const t = clock.elapsedTime * (0.5 + i * 0.13) + i * 2; g.position.set(Math.sin(t) * 0.36, 0.82 + i * 0.16 + Math.sin(t * 2.3) * 0.03, 0.08 * (i - 1)); g.rotation.y = Math.cos(t) > 0 ? 0 : Math.PI }))
  return <group userData={LIVE}>{[0, 1, 2].map((i) => <group key={i} ref={(e) => { r.current[i] = e }}><Ball s={[0.1, 0.065, 0.04]} c={['#ff9d6c', '#ffdf7e', '#ff9fbc'][i]} /><Ball p={[-0.11, 0, 0]} s={[0.04, 0.06, 0.015]} c={['#ff8a50', '#ffd04d', '#ff85a8'][i]} /><Ball p={[0.06, 0.015, 0.035]} s={0.012} c="#4a3430" /></group>)}
    {[-0.4, 0.32].map((x, i) => <Ball key={x} p={[x, 0.72, -0.08]} s={[0.05, 0.16 + i * 0.05, 0.04]} c="#8ccf88" />)}
    <mesh position-y={0.9}><boxGeometry args={[1.08, 0.66, 0.54]} /><meshLambertMaterial color={c} transparent opacity={0.28} depthWrite={false} /></mesh></group>
}
