import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import type { Pet } from '../core/types'
import { Blob, SPHERE, ease, mat } from '../core/three'
import { LIVE } from '../core/still'
import type { Act, Pose } from './PetModel'
import { BodyWear, HatWear, NeckWear } from './PetModel'

/**
 * 받아 온 모델로 그리는 동물 친구. 출처: docs/소스와라이선스.md, 담기: tools/pets-glb.mjs
 * 손으로 만든 친구와 같은 Act 값을 받아 모델 움직임으로 바꾼다. 모델에 없는 자세는 뼈를 굽혀 만들고,
 * 표정·꼬리·고개·옷은 코드가 정한다 (죽은 눈·슬픈 입 같은 것은 쓰지 않는다).
 */
type V3 = [number, number, number]
/** 옷 자리: 뼈에서 얼마나 떨어져(동물 크기 기준), 얼마나 크게, 얼마나 기울여 */
type Spot = { at: V3; s: number | V3; r?: V3 }
export interface Model {
  url: string
  /** 한 파일에 여럿이 있으면 몇 번째 */ pick?: number
  /** 키를 이만큼으로 맞춘다 (없으면 scale 을 그대로) */ fit?: number; scale?: number
  /** 모델이 보는 쪽을 앞(+z)으로 */ yaw?: number
  /** 자세 → 움직임 이름(끝부분), 빠르기 */ clips: Partial<Record<Pose, [string, number]>>
  /** 움직임이 없는 자세를 뼈를 굽혀 만든다: 들어 올리기(동물 크기 기준), 뼈 이름 → 더할 회전 */
  bend?: Partial<Record<Pose, { lift?: number; b: Record<string, V3> }>>
  /** 먹을 때 고개를 까딱 (먹는 움직임이 없을 때) */ chew?: { bone: string; axis: 0 | 1 | 2; amp: number }
  /** 걷는 움직임이 없으면 깡총 뛰며 다닌다 */ hop?: boolean
  /** 얼굴: smooth = 표정 부품 바꿔 끼우기, squash = 눈 뼈를 눌러 감기 */ face: 'smooth' | 'squash'
  eyes?: string[]
  head: string; body: string; tails: string[]
  /** 꼬리 흔드는 축 */ wag?: 0 | 1 | 2; look?: { yaw: 0 | 1 | 2; nod: 0 | 1 | 2 }
  hat: Spot; neck: Spot; coat: Spot
}
const SMOOTH = (pick: number): Model => ({
  url: 'pets/smooth.glb', pick, scale: 1.28, face: 'smooth', head: 'head_', body: 'body_', tails: ['tail_', 'tail2_', 'tail3_'], wag: 1, look: { yaw: 1, nod: 0 },
  clips: { stand: ['idle', 1], walk: ['walk', 1], run: ['run', 1], sit: ['sit', 1], lie: ['lie', 1], sleep: ['lie', 0.35], eat: ['eat', 1], shake: ['emote-no', 2], happy: ['cheer', 1], beg: ['wave', 1], stretch: ['emote-yes', 1] },
  hat: { at: [0, 0.32, 0.03], s: 1 }, neck: { at: [0, 0.03, 0.04], s: 0.92, r: [0.35, 0, 0] }, coat: { at: [0, 0.03, -0.04], s: [0.87, 0.84, 0.79] },
})
const RABBIT = (url: string, o: Partial<Model> = {}): Model => ({
  url, fit: 0.82, face: 'squash', eyes: ['eye_L', 'eye_R'], head: 'head_', body: 'chest_', tails: ['tail_01', 'tail02'], wag: 1, look: { yaw: 1, nod: 0 },
  clips: { stand: ['Rabbit_idle', 1], walk: ['Rabbit_walk', 1], run: ['Rabbit_run', 1], sit: ['Rabbit_idle', 1], lie: ['Rabbit_sleep', 0.6], sleep: ['Rabbit_sleep', 0.5], eat: ['Rabbit_eat', 1], shake: ['Rabbit_wash', 1.4], happy: ['Rabbit_jump', 1], beg: ['Rabbit_wash', 1], stretch: ['Rabbit_lookaround', 1] },
  hat: { at: [0, 0.2, 0], s: 0.8 }, neck: { at: [0, -0.06, 0.06], s: 0.7, r: [0.35, 0, 0] }, coat: { at: [0, 0, -0.08], s: [0.7, 0.68, 0.7] }, ...o,
})
export const MODELS: Record<string, Model> = {
  cookie: SMOOTH(0), somi: SMOOTH(1), danpung: SMOOTH(2),
  moka: RABBIT('pets/rabbit.glb'),
  bam: RABBIT('pets/lop.glb', { chew: { bone: 'head_', axis: 0, amp: 0.12 }, bend: { eat: { b: { head_: [0.5, 0, 0] } } } }),
  mong: RABBIT('pets/baby.glb', {
    eyes: ['cc_eye_up_l', 'cc_eye_up_r', 'cc_eye_down_l', 'cc_eye_down_r'], head: 'headx_', body: 'spine_01x_', tails: ['c_tail_00x_'], hop: true, chew: { bone: 'headx_', axis: 0, amp: 0.12 },
    clips: { stand: ['idle', 1], sit: ['idle', 1], lie: ['sleep', 0.6], sleep: ['sleep', 0.5], shake: ['wash', 1.4], beg: ['wash', 1], stretch: ['lookaround', 1], happy: ['lookaround', 1.5] },
    bend: { eat: { b: { headx_: [0.5, 0, 0] } } },
  }),
  byeol: {
    url: 'pets/unicorn.glb', fit: 1.25, face: 'squash', eyes: ['EyeL001_', 'EyeR001_', 'EyeL002_', 'EyeR002_', 'EyeL003_', 'EyeR003_'], head: 'HEADBONE_', body: 'Body001_', tails: ['Tail001_', 'Tail007_', 'Tail002_'], wag: 2, look: { yaw: 2, nod: 0 },
    clips: { stand: ['PoseLib', 1], walk: ['Walking_01', 1.6], run: ['RUNFIN', 1.4], happy: ['FinAction(Run&UP)', 1], sit: ['PoseLib', 1], lie: ['PoseLib', 1], sleep: ['PoseLib', 1], eat: ['PoseLib', 1], beg: ['PoseLib', 1], stretch: ['PoseLib', 1], shake: ['PoseLib', 1] },
    chew: { bone: 'HEADBONE_', axis: 0, amp: 0.1 },
    bend: {
      eat: { b: { NeckBone_: [0.6, 0, 0], HEADBONE_: [0.4, 0, 0] } },
      lie: { lift: -0.32, b: { LegL001_: [-1.2, 0, 0], LegR001_: [-1.2, 0, 0], LegL002_: [2.2, 0, 0], LegR002_: [2.2, 0, 0], LegL004_: [1.3, 0, 0], LegR004_: [1.3, 0, 0], LegL005_: [-2.2, 0, 0], LegR005_: [-2.2, 0, 0] } },
      sleep: { lift: -0.32, b: { LegL001_: [-1.2, 0, 0], LegR001_: [-1.2, 0, 0], LegL002_: [2.2, 0, 0], LegR002_: [2.2, 0, 0], LegL004_: [1.3, 0, 0], LegR004_: [1.3, 0, 0], LegL005_: [-2.2, 0, 0], LegR005_: [-2.2, 0, 0], NeckBone_: [0.5, 0, 0], HEADBONE_: [0.3, 0, 0] } },
      sit: { lift: -0.12, b: { LegL001_: [-1.0, 0, 0], LegR001_: [-1.0, 0, 0], LegL002_: [1.8, 0, 0], LegR002_: [1.8, 0, 0], Body001_: [-0.3, 0, 0] } },
      beg: { b: { LegL004_: [1.2, 0, 0], LegL005_: [-1.2, 0, 0] } },
      stretch: { lift: -0.08, b: { LegL004_: [0.8, 0, 0], LegR004_: [0.8, 0, 0], NeckBone_: [0.3, 0, 0] } },
    },
    hat: { at: [0, 0.42, -0.02], s: 0.9 }, neck: { at: [0, -0.1, 0.08], s: 0.85, r: [0.6, 0, 0] }, coat: { at: [0, 0.07, 0.04], s: [0.8, 0.78, 0.92] },
  },
}
const url = (m: Model) => import.meta.env.BASE_URL + m.url
const EYES = { open: 'eye', shut: 'shut', happy: 'happy' } as const
const MOUTHS = ['smile', 'open', 'o', 'big', 'sad'] as const

/** 받아 온 모델은 바탕색이 어둡게 곱해져 있거나 쇠붙이처럼 칠해져 있다.
 *  우리 방에는 비춰 줄 주변 그림이 없어서 쇠붙이는 거뭇하게 보인다. 한 번만 밝고 보드랍게 고친다. */
const bright = new WeakSet<THREE.Material>()
function brighten(mt: THREE.Material) {
  if (bright.has(mt)) return
  bright.add(mt)
  const s = mt as THREE.MeshStandardMaterial
  if (!s.isMeshStandardMaterial) return
  s.color.setRGB(1, 1, 1)
  s.metalness = 0; s.metalnessMap = null
  if (!/eye/i.test(s.name)) s.roughness = Math.max(s.roughness, 0.75) // 눈은 반짝임을 둔다
  if ((s as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) { const p = s as THREE.MeshPhysicalMaterial; p.clearcoat = 0; p.specularIntensity = Math.min(p.specularIntensity, 0.3) }
  s.needsUpdate = true
}

/** 모델에서 한 마리를 꺼낸 복사본 */
const clipCache = new Map<string, THREE.AnimationClip[]>()
function useOne(id: string, m: Model) {
  const g = useGLTF(url(m), false)
  return useMemo(() => {
    const root = clone(g.scene)
    if (m.pick != null) { const rigs = [...root.getObjectByName('GLTF_SceneRootNode')!.children], rig = rigs[m.pick] ?? rigs[0]; rigs.forEach((r) => { if (r !== rig) r.removeFromParent() }); rig.position.set(0, 0, 0) }
    const names = new Set<string>(); root.traverse((o) => { names.add(o.name); if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.frustumCulled = false; const mt = (o as THREE.Mesh).material; (Array.isArray(mt) ? mt : [mt]).forEach(brighten) } })
    if (!clipCache.has(id)) clipCache.set(id, g.animations.map((c) => new THREE.AnimationClip(c.name, c.duration, c.tracks.filter((t) => names.has(t.name.split('.')[0])))))
    const bone = (p: string) => { let b: THREE.Object3D | undefined; root.traverse((o) => { if (!b && (o as THREE.Bone).isBone && o.name.startsWith(p)) b = o }); return b }
    // 크기와 자리: 발이 바닥에, 가운데가 0 에
    const wrap = new THREE.Group(); wrap.add(root); wrap.rotation.y = m.yaw ?? 0; wrap.updateMatrixWorld(true)
    if (m.fit) { const b = new THREE.Box3(); root.traverse((o) => { if ((o as THREE.Mesh).isMesh) b.expandByObject(o) }); const s = m.fit / (b.max.y - b.min.y), c = b.getCenter(new THREE.Vector3()); wrap.scale.setScalar(s); wrap.position.set(-c.x * s, -b.min.y * s, -c.z * s) } else wrap.scale.setScalar(m.scale ?? 1)
    const face = m.face === 'smooth' ? Object.fromEntries(['eye', 'shut', 'happy', 'dead'].flatMap((k) => ['L', 'R'].map((s) => [`${k}_${s}`, bone(`${k}_${s}_`)!])).concat(MOUTHS.map((n) => [n, bone(`mouth_${n}_`)!]))) as Record<string, THREE.Object3D> : {}
    const rest = new Map(Object.values(face).map((b) => [b, b.position.z]))
    const eyes = (m.eyes ?? []).map(bone).filter((b): b is THREE.Object3D => !!b), eyeRest = new Map(eyes.map((b) => [b, b.scale.clone()]))
    const tails = m.tails.map(bone).filter((b): b is THREE.Object3D => !!b), head = bone(m.head), body = bone(m.body)
    const bends = new Map<string, THREE.Object3D>(); for (const p of Object.values(m.bend ?? {})) for (const k of Object.keys(p.b)) { const b = bone(k); if (b) bends.set(k, b) }
    const chew = m.chew ? bone(m.chew.bone) : undefined
    const still = new Map([head, ...tails, ...bends.values(), chew].filter((b): b is THREE.Object3D => !!b).map((b) => [b, b.quaternion.clone()]))
    return { wrap, clips: clipCache.get(id)!, face, rest, eyes, eyeRest, head, body, tails, bends, chew, still }
  }, [g, id, m])
}

export function GlbPet(props: { kind: string; act: MutableRefObject<Act>; wear?: Pet['wear']; size?: number; foam?: number }) {
  const m = MODELS[props.kind]
  return <Suspense fallback={null}><One {...props} m={m} /></Suspense>
}
function One({ kind, m: spec, act, wear, size = 1, foam = 0 }: { kind: string; m: Model; act: MutableRefObject<Act>; wear?: Pet['wear']; size?: number; foam?: number }) {
  const m = useOne(kind, spec), top = useRef<THREE.Group>(null), outer = useRef<THREE.Group>(null)
  const mix = useMemo(() => new THREE.AnimationMixer(m.wrap), [m])
  const now = useRef<{ a: THREE.AnimationAction | null; pose: Pose | null }>({ a: null, pose: null })
  const v = useRef({ t: Math.random() * 9, blink: 2, wag: 0, pat: 0, yaw: 0, nod: 0, lift: 0, bend: new Map<string, V3>(), rest: null as null | { head: THREE.Quaternion; body: THREE.Quaternion } })
  const wears = useRef<(THREE.Group | null)[]>([])
  useEffect(() => () => { mix.stopAllAction(); mix.uncacheRoot(m.wrap) }, [mix, m])
  const tmp = useMemo(() => ({ q: new THREE.Quaternion(), q2: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), o: new THREE.Vector3() }), [])
  const add = (b: THREE.Object3D, r: V3) => { tmp.e.set(r[0], r[1], r[2]); b.quaternion.multiply(tmp.q.setFromEuler(tmp.e)) }
  const axis = (i: number, v: number): V3 => { const r: V3 = [0, 0, 0]; r[i] = v; return r }
  /** 뼈의 지금 방향을 동물 공간으로 */
  const localQ = (b: THREE.Object3D, out: THREE.Quaternion) => { b.getWorldQuaternion(out); outer.current!.getWorldQuaternion(tmp.q2); return out.premultiply(tmp.q2.invert()) }

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), a = act.current, s = v.current
    s.t += dt
    // 자세가 바뀌면 부드럽게 다음 움직임으로 (없으면 가만히 선 움직임)
    if (now.current.pose !== a.pose) {
      const [name, speed] = spec.clips[a.pose] ?? spec.clips.stand ?? ['idle', 1], clip = m.clips.find((c) => c.name === name || c.name.endsWith('|' + name))
      if (clip) { const next = mix.clipAction(clip); next.timeScale = speed; if (next !== now.current.a) { next.reset().fadeIn(0.25).play(); now.current.a?.fadeOut(0.25) } now.current.a = next }
      now.current.pose = a.pose
    }
    // 움직임이 건드리지 않는 뼈는 그대로 남으니, 덧붙이기 전에 처음 자리로 돌려 둔다
    m.still.forEach((r, b) => b.quaternion.copy(r))
    mix.update(dt)
    // 처음 한 번: 머리·몸 뼈의 처음 방향 (옷이 따라 돈다)
    if (!s.rest && outer.current && m.head && m.body) { outer.current.updateMatrixWorld(true); s.rest = { head: localQ(m.head, new THREE.Quaternion()).invert(), body: localQ(m.body, new THREE.Quaternion()).invert() } }
    // 모델에 없는 자세는 뼈를 굽혀서
    const bend = spec.bend?.[a.pose]
    m.bends.forEach((b, k) => { const want = bend?.b[k] ?? [0, 0, 0], cur = s.bend.get(k) ?? [0, 0, 0]; const n: V3 = [ease(cur[0], want[0], 6, dt), ease(cur[1], want[1], 6, dt), ease(cur[2], want[2], 6, dt)]; s.bend.set(k, n); add(b, n) })
    s.lift = ease(s.lift, bend?.lift ?? 0, 6, dt)
    // 먹는 움직임이 없으면 고개를 까딱
    if (a.pose === 'eat' && spec.chew && m.chew && !m.clips.some((c) => c.name.endsWith('eat'))) add(m.chew, axis(spec.chew.axis, Math.sin(s.t * 9) * spec.chew.amp))
    const hop = spec.hop && (a.pose === 'walk' || a.pose === 'run') ? Math.abs(Math.sin(s.t * (a.pose === 'run' ? 11 : 8))) * 0.14 : 0
    // 폴짝·구르기·몸 털기 (손으로 만든 친구와 같은 값)
    const g = top.current
    if (g) {
      const jump = a.hop ?? 0, spin = (a.roll ?? 0) * Math.PI * 2, c = 0.3
      g.position.set(c * Math.sin(spin), jump * 0.85 + (spin ? c - c * Math.cos(spin) : 0) + s.lift + hop, 0)
      g.rotation.set(0, a.pose === 'shake' ? Math.sin(s.t * 34) * 0.14 : 0, a.pose === 'shake' ? Math.sin(s.t * 42) * 0.2 : spin)
    }
    // 고개: 쓰다듬으면 기대고, 보는 쪽으로
    s.pat = ease(s.pat, a.pat, 8, dt); s.yaw = ease(s.yaw, a.look[0], 6, dt); s.nod = ease(s.nod, a.look[1], 6, dt)
    const lk = spec.look ?? { yaw: 1, nod: 0 }
    if (m.head) { const r: V3 = [0, 0, 0]; r[lk.nod] += s.nod + s.pat * 0.12; r[lk.yaw] += s.yaw; add(m.head, r) }
    // 꼬리: 기쁠수록 빠르게
    s.wag = ease(s.wag, a.wag ?? (a.pose === 'sleep' ? 0 : Math.max(s.pat, a.pose === 'happy' ? 1 : 0.28)), 5, dt)
    m.tails.forEach((b, i) => add(b, axis(spec.wag ?? 1, Math.sin(s.t * (6 + s.wag * 14) - i * 0.6) * (0.1 + s.wag * 0.35))))
    // 얼굴: 정해 둔 것만 보인다
    s.blink -= dt; if (s.blink < -0.13) s.blink = 1.8 + Math.random() * 3.5
    const yawn = a.yawn ?? 0, chew = a.pose === 'eat' && Math.sin(s.t * 13) > 0
    const eye = a.pose === 'sleep' || yawn > 0.3 || a.pose === 'shake' || s.blink < 0 ? 'shut' : s.pat > 0.35 || a.pose === 'happy' ? 'happy' : 'open'
    const mouth = yawn > 0.3 ? 'o' : chew ? 'open' : a.pose === 'happy' || s.pat > 0.35 ? 'big' : a.pose === 'run' ? 'open' : 'smile'
    for (const [k, b] of Object.entries(m.face)) b.position.z = m.rest.get(b)! + (k.startsWith(EYES[eye] + '_') || k === mouth ? 0.012 : -0.035)
    m.eyes.forEach((b) => { const r = m.eyeRest.get(b)!; b.scale.set(r.x, eye === 'open' ? r.y : r.y * 0.12, r.z) })
    // 옷: 머리·몸 뼈를 따라간다
    if (s.rest && outer.current) for (const [i, b, spot, r] of [[0, m.head, spec.hat, s.rest.head], [1, m.head, spec.neck, s.rest.head], [2, m.body, spec.coat, s.rest.body]] as const) {
      const w = wears.current[i]; if (!w || !b || !w.visible) continue
      b.getWorldPosition(tmp.p); outer.current.worldToLocal(tmp.p)
      const q = localQ(b, w.quaternion).multiply(r)
      tmp.o.set(...spot.at).applyQuaternion(q); w.position.copy(tmp.p).add(tmp.o)
      if (spot.r) { tmp.e.set(...spot.r); w.quaternion.multiply(tmp.q.setFromEuler(tmp.e)) }
    }
  })

  const spot = (s: Spot) => (typeof s.s === 'number' ? [s.s, s.s, s.s] : s.s) as V3
  return <group ref={outer} scale={size} userData={LIVE}><Blob r={0.4} />
    <group ref={top}><primitive object={m.wrap} />{foam > 0 && <Suds foam={foam} />}</group>
    <group ref={(e) => { wears.current[0] = e }} visible={!!wear?.hat}><group scale={spot(spec.hat)}>{wear?.hat && <HatWear w={wear.hat} />}</group></group>
    <group ref={(e) => { wears.current[1] = e }} visible={!!wear?.neck}><group scale={spot(spec.neck)}>{wear?.neck && <NeckWear w={wear.neck} />}</group></group>
    <group ref={(e) => { wears.current[2] = e }} visible={!!wear?.body}><group scale={spot(spec.coat)}>{wear?.body && <BodyWear w={wear.body} />}</group></group>
  </group>
}

/** 목욕 거품 */
const SUDS = Array.from({ length: 40 }, (_, i) => { const a = i * 2.4, h = (i / 40) * 1.5 - 0.5, r = Math.sqrt(Math.max(0, 1 - h * h * 0.9)), top = i % 3 === 0; return { p: (top ? [Math.cos(a) * 0.24, 0.82 + (i % 5) * 0.04, 0.2 + Math.sin(a) * 0.2] : [Math.cos(a) * r * 0.3, 0.36 + h * 0.22, Math.sin(a) * r * 0.32]) as [number, number, number], s: 0.055 + (i % 4) * 0.022 } })
const Suds = ({ foam }: { foam: number }) => <>{SUDS.slice(0, Math.ceil(SUDS.length * foam)).map((b, i) => <mesh key={i} geometry={SPHERE} material={mat(i % 4 ? '#ffffff' : '#e3f3ff')} position={b.p} scale={b.s} />)}</>
