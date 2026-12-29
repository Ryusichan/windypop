import { useMemo, useRef, type MutableRefObject, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { LIVE, Still } from '../core/still'
import * as THREE from 'three'
import type { Pet } from '../core/types'
import { hex, shade } from '../core/colors'
import { Blob, SPHERE, ease, mat } from '../core/three'
import { sfx } from '../core/sfx'
import { GlbPet } from './GlbPet'
import { STORE, NC_PETS } from '../core/native'

/**
 * 동물 친구. 폭신한 인형처럼 둥근 조각으로 짓고, 자세는 숫자로 부드럽게 오간다.
 * 원본 동작 파일을 쓰지 않는 까닭: 쓰다듬으면 눈을 감고 꼬리를 흔드는 반응이 이 놀이의 전부라서
 * 눈·귀·꼬리를 언제든 따로 움직일 수 있어야 한다.
 */
export interface Kind { cat?: boolean; /** 받아 온 모델로 그린다 (GlbPet 의 MODELS) */ glb?: boolean; /** 울음소리 */ voice?: 'bark' | 'meow' | 'squeak' | 'yip' | 'twinkle'; name: string; fur: string; soft: string; dark: string; eye: string; ear: 'flop' | 'point' | 'cat' | 'bunny' | 'fox' | 'lop' | 'unicorn'; /** 얼굴 그림의 반점 색 */ patch?: string; fluffy?: boolean; stripes?: boolean; mask?: boolean; sock?: boolean }
export const KINDS: Record<string, Kind> = {
  choco: { name: '초코', fur: '#b9805a', soft: '#fbe6cf', dark: '#8f5d40', eye: '#4a3430', ear: 'flop' },
  gureum: { name: '구름', fur: '#fffaf3', soft: '#ffffff', dark: '#f2ddd0', eye: '#4a3430', ear: 'point', fluffy: true },
  nabi: { cat: true, name: '나비', fur: '#f9c07e', soft: '#fff3e0', dark: '#e79a52', eye: '#5c9a6b', ear: 'cat', stripes: true },
  hodu: { cat: true, name: '호두', fur: '#8d8796', soft: '#fdfaf8', dark: '#6f6878', eye: '#5b93c9', ear: 'cat', mask: true, sock: true },
  // 받아 온 모델 (출처: docs/소스와라이선스.md)
  cookie: { glb: true, name: '쿠키', fur: '#eba55c', soft: '#fff4e4', dark: '#c98545', eye: '#3a2a26', ear: 'flop' },
  somi: { glb: true, voice: 'squeak', name: '솜이', fur: '#f8f3ef', soft: '#ffffff', dark: '#f4a9bd', eye: '#3a2a26', ear: 'bunny' },
  danpung: { glb: true, voice: 'yip', name: '단풍', fur: '#f28038', soft: '#fff5ea', dark: '#3b2c2c', eye: '#3a2a26', ear: 'fox' },
  moka: { glb: true, voice: 'squeak', name: '모카', fur: '#fbf7f2', soft: '#ffffff', dark: '#d9a878', patch: '#d9a878', eye: '#2a2222', ear: 'bunny' },
  bam: { glb: true, voice: 'squeak', name: '밤이', fur: '#c48a66', soft: '#fff4ec', dark: '#9c6a4c', eye: '#5a4038', ear: 'lop' },
  mong: { glb: true, voice: 'squeak', name: '몽이', fur: '#fbf7f2', soft: '#ffffff', dark: '#9b9ba3', patch: '#9b9ba3', eye: '#2a2222', ear: 'bunny' },
  byeol: { glb: true, voice: 'twinkle', name: '별이', fur: '#f4c9d6', soft: '#f6dccb', dark: '#f28cb8', eye: '#2a2222', ear: 'unicorn' },
}
// 스토어에 내는 빌드: 비영리로만 쓸 수 있는 토끼 모델 셋은 싣지 않고, 같은 이름·같은 색의 둥근 조각 토끼로 그린다 (저장은 그대로)
if (STORE) for (const id of NC_PETS) delete KINDS[id].glb
/** 동물마다 우는 소리 */
export const petVoice = (id: string) => { const k = KINDS[id]; sfx[k?.voice ?? (k?.cat ? 'meow' : 'bark')]() }

export type Pose = 'stand' | 'walk' | 'run' | 'sit' | 'lie' | 'sleep' | 'eat' | 'shake' | 'happy' | 'beg' | 'stretch'
/** 밖에서 매 프레임 고치는 상태 */
export interface Act { pose: Pose; /** 0~1 쓰다듬는 중 */ pat: number; /** 고개: 좌우, 위아래 */ look: [number, number]; wag?: number; wet?: number; yawn?: number; /** 0~1 폴짝 높이 */ hop?: number; /** 0~1 옆으로 한 바퀴 구르기 */ roll?: number }
export const newAct = (pose: Pose = 'stand'): Act => ({ pose, pat: 0, look: [0, 0] })

// 자세마다 목표값: 몸 높이, 몸 기울기, 머리 높이, 머리 끄덕임, 뒷다리 접기, 앞다리 접기, 꼬리 세우기, 옆으로 눕기
const P: Record<Pose, [number, number, number, number, number, number, number, number]> = {
  stand: [0, 0, 0, 0, 0, 0, 0.5, 0], walk: [0, 0, 0, 0, 0, 0, 0.7, 0], run: [0.02, 0.06, 0.02, -0.1, 0, 0, 0.9, 0], sit: [-0.09, -0.5, 0.06, 0.1, 1, 0, 0.2, 0], lie: [-0.23, 0, -0.16, 0.05, 1, 1, 0.1, 0],
  sleep: [-0.23, 0, -0.33, 0.28, 1, 1, -0.2, 0.12], eat: [-0.03, 0.16, -0.3, 0.6, 0, 0, 0.6, 0], shake: [0, 0, 0, 0, 0, 0, 0.5, 0], happy: [0.02, -0.06, 0.04, -0.16, 0, 0, 1, 0], beg: [0.05, -0.95, 0.12, 0.5, 1, 0.5, 0.6, 0], stretch: [-0.06, 0.34, -0.12, -0.2, 0, 0.7, 1, 0],
}
const LEG = new THREE.CapsuleGeometry(0.085, 0.16, 5, 12), EAR_FLOP = new THREE.CapsuleGeometry(0.09, 0.2, 5, 12), TAIL = new THREE.CapsuleGeometry(0.055, 0.2, 5, 10), LID = new THREE.TorusGeometry(0.056, 0.0135, 8, 14, Math.PI), MOUTH = new THREE.TorusGeometry(0.035, 0.0105, 6, 12, Math.PI)
const CONE = new THREE.ConeGeometry(0.13, 0.24, 18)
const Ball = ({ c, p, s, r, shadow = true }: { c: string; p?: [number, number, number]; s: [number, number, number] | number; r?: [number, number, number]; shadow?: boolean }) => <mesh geometry={SPHERE} material={mat(c)} position={p} scale={s} rotation={r} castShadow={shadow} />

type Props = { kind: string; act: MutableRefObject<Act>; wear?: Pet['wear']; size?: number; /** 거품 0~1 */ foam?: number }
/** 받아 온 모델이 있는 동물은 GlbPet, 나머지는 둥근 조각으로 만든 친구 */
export function PetModel(p: Props) {
  return KINDS[p.kind]?.glb ? <GlbPet kind={p.kind} act={p.act} wear={p.wear} size={p.size} foam={p.foam} /> : <ToyPet {...p} />
}
function ToyPet({ kind, act, wear, size = 1, foam = 0 }: Props) {
  const k = KINDS[kind] ?? KINDS.choco, bun = k.ear === 'bunny' || k.ear === 'lop', droop = k.ear === 'flop' || k.ear === 'lop', small = !!k.cat || bun
  const root = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null), head = useRef<THREE.Group>(null), tail = useRef<THREE.Group>(null), tip = useRef<THREE.Group>(null), jaw = useRef<THREE.Mesh>(null), tongue = useRef<THREE.Mesh>(null)
  const ears = useRef<(THREE.Group | null)[]>([]), eyes = useRef<(THREE.Group | null)[]>([]), lids = useRef<(THREE.Mesh | null)[]>([]), legs = useRef<(THREE.Group | null)[]>([])
  const v = useRef({ p: P.stand.slice(), open: 1, t: Math.random() * 9, blink: 2 + Math.random() * 3, pat: 0, yaw: 0, nod: 0, wag: 0 })

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), s = v.current, a = act.current, goal = P[a.pose]
    s.t += dt
    for (let i = 0; i < 8; i++) s.p[i] = ease(s.p[i], goal[i], 7, dt)
    const [y, pitch, hy, hn, back, front, up, roll] = s.p, t = s.t
    s.pat = ease(s.pat, a.pat, 8, dt); s.yaw = ease(s.yaw, a.look[0], 6, dt); s.nod = ease(s.nod, a.look[1], 6, dt)
    const run = a.pose === 'run', walk = a.pose === 'walk' || run, f = run ? 15 : 9, breath = Math.sin(t * (a.pose === 'sleep' ? 1.6 : 2.6))
    if (root.current) {
      const hop = a.hop ?? 0, spin = (a.roll ?? 0) * Math.PI * 2, c = 0.3
      root.current.position.y = hop > 0 ? hop * 0.85 : walk ? Math.abs(Math.sin(t * f)) * (run ? 0.1 : 0.04) : a.pose === 'happy' ? Math.abs(Math.sin(t * 8)) * 0.13 : 0
      // 구를 때는 몸 가운데(c)를 축으로 돈다
      root.current.position.x = c * Math.sin(spin); if (spin) root.current.position.y += c - c * Math.cos(spin)
      root.current.rotation.z = a.pose === 'shake' ? Math.sin(t * 42) * 0.2 : spin; root.current.rotation.y = a.pose === 'shake' ? Math.sin(t * 34) * 0.14 : 0
    }
    if (body.current) { body.current.position.y = 0.4 + y; body.current.rotation.set(pitch, 0, roll); body.current.scale.set(1 + breath * 0.012, 1 + breath * 0.02, 1) }
    if (head.current) {
      head.current.position.set(0, 0.74 + y + hy - (pitch < 0 ? pitch * 0.12 : pitch * 0.5), 0.34 + (pitch < 0 ? pitch * 0.34 : 0))
      // 쓰다듬으면 손 쪽으로 머리를 기댄다
      head.current.rotation.set(hn + s.nod + s.pat * 0.14 + (a.pose === 'eat' ? Math.sin(t * 13) * 0.08 : breath * 0.012), s.yaw, s.pat * Math.sin(t * 2.2) * 0.12 + roll * 1.5)
    }
    // 눈: 쓰다듬거나 잘 때 감고, 가끔 깜빡인다
    s.blink -= dt; if (s.blink < -0.13) s.blink = 1.8 + Math.random() * 3.5
    const shut = a.pose === 'sleep' || s.pat > 0.35 || (a.yawn ?? 0) > 0.3 || a.pose === 'shake'
    s.open = ease(s.open, shut || s.blink < 0 ? 0 : 1, 22, dt)
    eyes.current.forEach((e) => { if (e) { e.scale.y = Math.max(0.02, s.open); e.visible = s.open > 0.25 } })
    lids.current.forEach((e) => { if (e) { e.visible = s.open <= 0.25; e.rotation.z = a.pose === 'sleep' ? Math.PI : 0; e.position.y = a.pose === 'sleep' ? 0.05 : 0.02 } })
    // 꼬리: 기쁠수록 빠르게
    s.wag = ease(s.wag, a.wag ?? (a.pose === 'sleep' ? 0 : Math.max(s.pat, a.pose === 'happy' ? 1 : 0.28)), 5, dt)
    if (tail.current && tip.current) {
      const w = k.cat ? Math.sin(t * (2 + s.wag * 3)) * (0.25 + s.wag * 0.3) : Math.sin(t * (6 + s.wag * 16)) * (0.12 + s.wag * 0.6)
      tail.current.rotation.set(-0.55 - (1 - up) * 1.2, 0, w); tip.current.rotation.set(k.cat ? 0.5 + Math.sin(t * 2.1) * 0.3 : 0.35, 0, w * 0.6)
    }
    ears.current.forEach((e, i) => { if (e) { const o = i ? 1 : -1; e.rotation.z = o * (droop ? -0.35 - (walk ? Math.sin(t * f) * 0.2 : 0) + s.pat * 0.1 : -0.22 - s.pat * 0.4); e.rotation.x = droop ? 0 : -s.pat * 0.3 + (Math.sin(t * 1.3 + i) > 0.96 ? 0.25 : 0) } })
    legs.current.forEach((l, i) => {
      if (!l) return
      const hind = i > 1, fold = hind ? back : front, side = i % 2 ? 1 : -1, step = walk ? Math.sin(t * f + (hind ? Math.PI : 0) + (side > 0 ? Math.PI : 0)) * (run ? 0.85 : 0.5) : 0
      l.rotation.x = step - fold * 1.15 + (a.pose === 'beg' && !hind ? -0.9 + Math.sin(t * 7) * 0.25 : 0)
      l.position.set(side * (0.15 + fold * 0.05), 0.24 - fold * 0.1 + (a.pose === 'beg' && !hind ? 0.32 : 0), (hind ? -0.2 + fold * 0.1 : 0.2 + fold * 0.08) + (pitch < -0.3 && !hind ? -0.02 : 0))
    })
    const yawn = a.yawn ?? 0, chew = a.pose === 'eat' ? (Math.sin(t * 13) + 1) / 2 : 0
    if (jaw.current) jaw.current.scale.set(0.05 + yawn * 0.03, 0.004 + yawn * 0.075 + chew * 0.03, 0.03)
    if (tongue.current) { const on = !small && (a.pose === 'happy' || a.pose === 'run' || s.pat > 0.5); tongue.current.visible = on; tongue.current.scale.y = 0.055 + Math.sin(t * 9) * 0.008 }
  })

  // 옷이 바뀔 때만 다시 합친다
  const look = kind + JSON.stringify(wear ?? {})
  const puff = useMemo(() => Array.from({ length: 20 }, (_, i) => { const a = i * 2.4, h = (i / 20) * 2 - 1, r = Math.sqrt(1 - h * h); return [Math.cos(a) * r * 0.31, h * 0.27, Math.sin(a) * r * 0.4] as [number, number, number] }), [])
  const suds = useMemo(() => Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, h = (i / 46) * 1.5 - 0.5, r = Math.sqrt(Math.max(0, 1 - h * h * 0.9)), top = i % 3 === 0; return { p: top ? [Math.cos(a) * 0.3, 0.86 + (i % 5) * 0.05, 0.34 + Math.sin(a) * 0.28] : [Math.cos(a) * r * 0.36, 0.44 + h * 0.28, Math.sin(a) * r * 0.46], s: 0.06 + (i % 4) * 0.024 } }), [])
  return <group scale={size} userData={LIVE}><Blob r={0.42} />
    <group ref={root}>
      <group ref={body}><Still k={look}>
        <Ball c={k.fur} s={[0.3, 0.27, 0.42]} /><Ball c={k.soft} p={[0, -0.05, 0.1]} s={[0.24, 0.23, 0.35]} shadow={false} />
        {k.fluffy && puff.map((p, i) => <Ball key={i} c={i % 3 ? k.fur : k.dark} p={p} s={0.115 + (i % 3) * 0.02} shadow={false} />)}
        {k.stripes && [-0.24, -0.08, 0.08].map((z) => <mesh key={z} position={[0, 0.02, z]} rotation-y={0} material={mat(k.dark)}><torusGeometry args={[0.283 - Math.abs(z + 0.04) * 0.2, 0.026, 8, 22, Math.PI]} /></mesh>)}
        {wear?.body && <BodyWear w={wear.body} />}
        {wear?.neck && <group position={[0, 0.13, 0.27]} rotation-x={0.5}><NeckWear w={wear.neck} /></group>}
        </Still><group ref={tail} position={[0, 0.1, -0.38]}>
          {bun ? <Ball c={k.soft} p={[0, 0.1, 0.02]} s={0.11} /> : k.fluffy ? <Ball c={k.fur} p={[0, 0.16, 0]} s={[0.15, 0.19, 0.15]} /> : <mesh geometry={TAIL} material={mat(k.fur)} position-y={0.12} castShadow />}
          <group ref={tip} position-y={0.24}>{!k.fluffy && !bun && <mesh geometry={TAIL} material={mat(k.cat ? k.dark : k.soft)} position-y={k.cat ? 0.12 : 0.04} scale={k.cat ? 1 : [0.95, 0.6, 0.95]} castShadow />}</group>
        </group>
      </group>
      {[0, 1, 2, 3].map((i) => <group key={i} ref={(e) => { legs.current[i] = e }}><mesh geometry={LEG} material={mat(k.fur)} position-y={-0.08} castShadow /><Ball c={k.sock || k.soft === '#fbe6cf' ? k.soft : k.fur} p={[0, -0.185, 0.03]} s={[0.098, 0.062, 0.12]} /></group>)}
      <group ref={head}><Still k={look}>
        <Ball c={k.fur} s={[0.37, 0.325, 0.33]} />
        {k.fluffy && [[-0.28, 0.02, 0], [0.28, 0.02, 0], [-0.22, -0.18, 0.04], [0.22, -0.18, 0.04], [0, 0.29, 0.02], [-0.16, 0.26, 0], [0.16, 0.26, 0], [0, -0.24, 0.04], [0, 0.05, -0.26]].map((p, i) => <Ball key={i} c={k.fur} p={p as [number, number, number]} s={0.14} shadow={false} />)}
        {k.mask && <Ball c={k.soft} p={[0, -0.09, 0.085]} s={[0.27, 0.22, 0.262]} shadow={false} />}
        {k.stripes && [-0.1, 0, 0.1].map((x) => <mesh key={x} position={[x, 0.245 - Math.abs(x) * 0.3, 0.2]} rotation={[-0.7, 0, -x * 2]} material={mat(k.dark)}><capsuleGeometry args={[0.02, 0.08, 4, 8]} /></mesh>)}
        {!k.cat && k.ear === 'flop' && <Ball c={k.soft} p={[0, 0.1, 0.21]} s={[0.07, 0.17, 0.12]} shadow={false} />}
        {bun && k.patch && <Ball c={k.patch} p={[0.15, 0.09, 0.19]} s={[0.15, 0.15, 0.13]} shadow={false} />}
        {/* 주둥이 (고양이와 토끼는 작게) */}
        <Ball c={k.soft} p={[0, -0.105, 0.265]} s={small ? [0.12, 0.08, 0.09] : [0.145, 0.105, 0.14]} shadow={false} />
        <Ball c={small ? '#f08a9c' : '#4a3430'} p={[0, small ? -0.068 : -0.055, small ? 0.352 : 0.398]} s={small ? [0.028, 0.02, 0.02] : [0.046, 0.034, 0.03]} shadow={false} />
        {[-1, 1].map((x) => <mesh key={x} geometry={MOUTH} material={mat('#6b4a3a')} position={[x * 0.034, small ? -0.098 : -0.12, small ? 0.347 : 0.393]} rotation-z={Math.PI} scale={small ? 0.75 : 0.95} />)}
        <mesh ref={jaw} userData={LIVE} geometry={SPHERE} material={mat('#c9525f')} position={[0, -0.165, small ? 0.325 : 0.36]} scale={0.001} />
        <mesh ref={tongue} userData={LIVE} geometry={SPHERE} material={mat('#ff8fa3')} position={[0, -0.185, 0.375]} scale={[0.036, 0.055, 0.016]} visible={false} />
        {k.cat && [-1, 1].map((x) => [0.06, -0.02].map((y) => <mesh key={x + '.' + y} position={[x * 0.22, -0.1 + y, 0.28]} rotation={[0, 0, Math.PI / 2 + x * y * 2.4]} material={mat('#ffffff')}><capsuleGeometry args={[0.0055, 0.15, 3, 6]} /></mesh>))}
        {[-1, 1].map((x, i) => <group key={x} position={[x * 0.145, 0.0, 0.272]} rotation-y={x * 0.36}>
          <group ref={(e) => { eyes.current[i] = e }} userData={LIVE}><Ball c={k.eye} s={[0.06, 0.072, 0.03]} shadow={false} /><Ball c="#2e2226" p={[0, 0, 0.012]} s={[0.044, 0.056, 0.026]} shadow={false} /><mesh geometry={SPHERE} position={[0.02, 0.026, 0.036]} scale={[0.018, 0.02, 0.008]}><meshBasicMaterial color="#fff" /></mesh><mesh geometry={SPHERE} position={[-0.018, -0.024, 0.037]} scale={0.0085}><meshBasicMaterial color="#fff" /></mesh></group>
          <mesh ref={(e) => { lids.current[i] = e }} userData={LIVE} geometry={LID} material={mat('#5b3d33')} position={[0, 0.02, 0.026]} visible={false} />
          <Ball c="#ff9fa6" p={[x * 0.085, -0.095, -0.03]} s={[0.05, 0.03, 0.014]} shadow={false} /></group>)}
        {[-1, 1].map((x, i) => <group key={x} userData={LIVE} ref={(e) => { ears.current[i] = e }} position={droop ? [x * 0.3, 0.16, 0] : bun ? [x * 0.13, 0.27, -0.02] : [x * 0.2, 0.25, 0.0]}>
          {droop ? <mesh geometry={EAR_FLOP} material={mat(k.dark)} position={k.ear === 'lop' ? [x * 0.05, -0.25, 0.05] : [x * 0.03, -0.13, 0.02]} scale={k.ear === 'lop' ? [1.1, 2, 0.5] : [1, 1.1, 0.55]} castShadow />
            : bun ? <><mesh geometry={EAR_FLOP} material={mat(k.patch && x > 0 ? k.patch : k.fur)} position-y={0.2} scale={[0.85, 1.5, 0.45]} castShadow /><mesh geometry={EAR_FLOP} material={mat('#ffb9c4')} position={[0, 0.2, 0.03]} scale={[0.5, 1.2, 0.2]} /></>
            : <><mesh geometry={CONE} material={mat(k.ear === 'cat' ? k.fur : k.fur)} position-y={0.06} scale={k.ear === 'cat' ? [1.05, 1, 0.5] : [0.85, 0.8, 0.6]} castShadow /><mesh geometry={CONE} material={mat('#ffb9c4')} position={[0, 0.045, 0.034]} scale={k.ear === 'cat' ? [0.66, 0.7, 0.32] : [0.5, 0.55, 0.36]} /></>}</group>)}
        {wear?.hat && <group position={[0, 0.29, 0.02]}><HatWear w={wear.hat} /></group>}</Still>
      </group>
      {foam > 0 && suds.slice(0, Math.ceil(suds.length * foam)).map((b, i) => <Ball key={i} c={i % 4 ? '#ffffff' : '#e3f3ff'} p={b.p as [number, number, number]} s={b.s} shadow={false} />)}
    </group></group>
}

// ---------------------------------------------------------------- 동물 옷
type W = { id: string; c: string }
export const PET_WEAR: Record<string, { slot: 'hat' | 'neck' | 'body'; name: [string, string]; c: string }> = {
  crown: { slot: 'hat', name: ['왕관', 'A crown'], c: 'butter' }, bow: { slot: 'hat', name: ['머리 리본', 'A ribbon'], c: 'pink' }, party: { slot: 'hat', name: ['고깔모자', 'A party hat'], c: 'sky' }, flower: { slot: 'hat', name: ['꽃', 'A flower'], c: 'lavender' }, beanie: { slot: 'hat', name: ['털모자', 'A beanie'], c: 'red' },
  ribbon: { slot: 'neck', name: ['목 리본', 'A neck bow'], c: 'red' }, bell: { slot: 'neck', name: ['방울 목걸이', 'A bell'], c: 'sky' }, scarf: { slot: 'neck', name: ['목도리', 'A scarf'], c: 'mint' }, pearl: { slot: 'neck', name: ['진주 목걸이', 'Pearls'], c: 'white' },
  knit: { slot: 'body', name: ['스웨터', 'A sweater'], c: 'peach' }, cape: { slot: 'body', name: ['망토', 'A cape'], c: 'purple' }, wings: { slot: 'body', name: ['날개', 'Wings'], c: 'white' }, tutu: { slot: 'body', name: ['발레 치마', 'A tutu'], c: 'pink' },
}
const Bow = ({ c, s = 1 }: { c: string; s?: number }) => <group scale={s}>{[-1, 1].map((x) => <mesh key={x} geometry={CONE} material={mat(hex(c))} position={[x * 0.1, 0, 0]} rotation-z={x * Math.PI / 2} scale={[0.75, 0.75, 0.45]} castShadow />)}<Ball c={shade(c, -0.2)} s={0.045} /></group>
export function HatWear({ w }: { w: W }): ReactNode {
  const c = hex(w.c)
  switch (w.id) {
    case 'crown': return <group position-y={0.06}><mesh material={mat(w.c === 'butter' ? '#ffd166' : c)} castShadow><cylinderGeometry args={[0.15, 0.135, 0.09, 20, 1]} /></mesh>{[0, 1, 2, 3, 4].map((i) => <group key={i} rotation-y={(i * Math.PI * 2) / 5}><mesh material={mat(w.c === 'butter' ? '#ffd166' : c)} position={[0, 0.08, 0.125]}><coneGeometry args={[0.048, 0.11, 10]} /></mesh><Ball c={i % 2 ? '#9fd6f7' : '#ff9fbc'} p={[0, 0.145, 0.125]} s={0.022} shadow={false} /></group>)}</group>
    case 'bow': return <group position={[0.13, 0.03, 0.06]} rotation-z={-0.35}><Bow c={w.c} s={1.15} /></group>
    case 'party': return <group position-y={0.12}><mesh material={mat(c)} castShadow><coneGeometry args={[0.15, 0.34, 20]} /></mesh>{[0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} c="#fff3b8" p={[Math.cos(i * 2.2) * (0.12 - i * 0.015), -0.12 + i * 0.045, Math.sin(i * 2.2) * (0.12 - i * 0.015)]} s={0.02} shadow={false} />)}<Ball c="#ff9fbc" p={[0, 0.18, 0]} s={0.05} /></group>
    case 'flower': return <group position={[0.14, 0.02, 0.1]} rotation={[0.5, 0.2, 0]}>{[0, 1, 2, 3, 4].map((i) => <Ball key={i} c={c} p={[Math.cos(i * 1.257) * 0.07, Math.sin(i * 1.257) * 0.07, 0]} s={[0.05, 0.05, 0.026]} />)}<Ball c="#ffdf7e" p={[0, 0, 0.02]} s={0.038} /></group>
    default: return <group position-y={-0.04}><mesh geometry={SPHERE} material={mat(c)} scale={[0.27, 0.2, 0.25]} castShadow /><mesh material={mat(shade(w.c, 0.5))} rotation-x={Math.PI / 2} position-y={-0.02}><torusGeometry args={[0.255, 0.042, 10, 26]} /></mesh><Ball c={shade(w.c, 0.5)} p={[0, 0.22, 0]} s={0.07} /></group>
  }
}
export function NeckWear({ w }: { w: W }): ReactNode {
  const c = hex(w.c), ring = (r: number, t: number) => <mesh material={mat(c)} rotation-x={Math.PI / 2} castShadow><torusGeometry args={[r, t, 10, 28]} /></mesh>
  switch (w.id) {
    case 'ribbon': return <>{ring(0.2, 0.024)}<group position={[0, 0, 0.21]}><Bow c={w.c} s={0.9} /></group></>
    case 'bell': return <>{ring(0.2, 0.028)}<Ball c="#ffd166" p={[0, -0.05, 0.215]} s={0.055} /><Ball c="#b98a3c" p={[0, -0.075, 0.262]} s={0.014} shadow={false} /></>
    case 'pearl': return <>{Array.from({ length: 16 }, (_, i) => <Ball key={i} c={c} p={[Math.cos(i * 0.3927) * 0.215, 0, Math.sin(i * 0.3927) * 0.215]} s={0.037} shadow={false} />)}</>
    default: return <>{ring(0.2, 0.06)}<mesh material={mat(shade(w.c, -0.12))} position={[0.1, -0.14, 0.2]} rotation={[0.2, 0, 0.15]} castShadow><boxGeometry args={[0.1, 0.24, 0.04]} /></mesh></>
  }
}
export function BodyWear({ w }: { w: W }): ReactNode {
  const c = hex(w.c)
  switch (w.id) {
    case 'cape': return <><mesh geometry={SPHERE} material={mat(c)} position={[0, 0.07, -0.06]} scale={[0.33, 0.255, 0.42]} castShadow /><Ball c={shade(w.c, 0.5)} p={[0, 0.12, 0.28]} s={[0.2, 0.1, 0.1]} /></>
    case 'wings': return <>{[-1, 1].map((x) => <group key={x} position={[x * 0.22, 0.2, 0]} rotation={[0, x * 0.5, x * 0.6]}><Ball c={c} p={[x * 0.16, 0.08, 0]} s={[0.2, 0.1, 0.035]} /><Ball c={shade(w.c, -0.06)} p={[x * 0.11, -0.02, 0.01]} s={[0.14, 0.07, 0.03]} /></group>)}</>
    case 'tutu': return <group position-z={-0.14} rotation-x={Math.PI / 2}>{[0, 1, 2].map((i) => <mesh key={i} material={mat(shade(w.c, i * 0.25))} position-y={-i * 0.03} castShadow><cylinderGeometry args={[0.28, 0.46 - i * 0.05, 0.07, 28, 1, true]} /></mesh>)}</group>
    default: return <><mesh geometry={SPHERE} material={mat(c)} scale={[0.318, 0.288, 0.33]} castShadow />{[-0.12, 0, 0.12].map((z) => <mesh key={z} material={mat(shade(w.c, 0.45))} position-z={z}><torusGeometry args={[0.302 - Math.abs(z) * 0.32, 0.018, 8, 30]} /></mesh>)}</>
  }
}
