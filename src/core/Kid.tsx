import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { KID, useGame } from './store'
import { hex } from './colors'
import { sfx } from './sfx'

/**
 * 걸어 다니는 3D 아이 (대표 캐릭터). 출처: docs/소스와라이선스.md
 * 모델에 들어 있는 움직임 다섯 가지(서 있기, 걷기, 뛰기, 손 흔들기, 폴짝)에 더해,
 * 뼈를 굽혀 만든 자세(만세, 박수, 앉기, 인사, 춤, 쪼그려 앉기, 빙글, 토끼 인형 안기)와 얼굴 표정(웃음, 활짝, 놀람, 눈 깜빡임)이 있다.
 * 손 흔들기와 폴짝은 한 번 하고 나면 서 있기로 돌아온다. 슬프거나 화난 얼굴은 만들지 않는다.
 */
export type KidPose = 'idle' | 'walk' | 'run' | 'wave' | 'jump' | 'cheer' | 'clap' | 'sit' | 'bow' | 'dance' | 'squat' | 'spin' | 'hug'
/** calm 모델 그대로, smile 웃음, joy 눈웃음에 활짝, wow 동그란 입 */
export type KidFace = 'calm' | 'smile' | 'joy' | 'wow'
type Clip = 'idle' | 'walk' | 'run' | 'wave' | 'jump'
const CLIPS: Clip[] = ['idle', 'walk', 'run', 'wave', 'jump']
/** 자세마다 저절로 짓는 얼굴 (face 를 따로 주지 않았을 때) */
const MOOD: Record<KidPose, KidFace> = { idle: 'smile' /* 가만히 있을 때도 살짝 웃는다: 모델 그대로의 입은 시무룩해 보였다 */, walk: 'smile', run: 'smile', wave: 'smile', jump: 'joy', cheer: 'joy', clap: 'joy', sit: 'smile', bow: 'smile', dance: 'joy', squat: 'smile', spin: 'joy', hug: 'smile' }
/** 모델의 재질 이름 → 색 이름 (store 의 KID) */
const PART: Record<string, keyof typeof KID> = { skin: 'skin', hair: 'hair', eyes: 'eyes', fix_blush: 'blush', hair_accent: 'tie', top_primary: 'top', body_secondary: 'trim', skirt: 'pants', bottom_primary: 'legs', bottom_secondary: 'legs', shoes_primary: 'shoes' }
const URL = import.meta.env.BASE_URL + 'pets/kid.glb', LEG = 1.65, HIP = 0.244, LIFT = HIP * (LEG - 1), TALL = 1.18 + LIFT, ONCE: KidPose[] = ['wave', 'jump']
/** 만세 팔 각도, 박수 [위팔 모으기, 아래팔 모으기], 앉을 때 치마 [앞으로 눕히기, 위로, 앞으로, 옆·길이·앞뒤 늘이기] */
/** 안기 [팔 앞으로, 위팔 모으기, 아래팔 모으기, 인형 잡힌 손끝 자리 x, y, z] */
const HUG = [0.85, 0.7, 0.9, -0.065, 0.68, 0.24]
/** 앉으면 토끼 인형은 무릎 위에 앉는다 (몸 뒤로 숨지 않게): 좌우, 높이 보탬, 앞 */
const LAP = [0, -0.06, 0.3]
/** 목걸이 길 [옆 너비, 어깨 높이, 늘어지는 깊이, 앞뒤 가운데, 앞으로 나오는 만큼] */
const NECK = [0.15, 0.6, 0.1, 0.03, 0.135]
const CHEER = 1.4, CLAP = [0.5, 0.5], SKIRT = { sit: [-0.9, 0.02, 0.06, 0.15, 0.3, 0.3], squat: [-0.7, 0.02, 0.05, 0.15, 0.3, 0.3] }
/** 토끼 인형을 드는 손과 그 위 팔뼈 */
const DOLL = ['hand.L', 'lowerArm.L']
const AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) }

/** 치마: 모델에는 바지뿐이라 허리뼈에 주름치마를 달아 준다 (윗옷 밑단 아래에서 무릎 위까지). 바지는 스타킹처럼 보인다 */
function skirt() {
  const top = 0.06, low = -0.085, geo = new THREE.CylinderGeometry(0.165, 0.285, top - low, 32, 4, true), p = geo.attributes.position
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = 0.5 - y / (top - low), k = 1 + Math.sin(Math.atan2(z, x) * 10) * 0.07 * u; p.setXYZ(i, x * k, y, z * k * 0.86) }
  geo.computeVertexNormals()
  const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7, metalness: 0 }); mat.name = 'skirt'
  const m = new THREE.Mesh(geo, mat); m.name = 'skirtMesh'; m.position.y = (top + low) / 2; m.userData.y = m.position.y; m.castShadow = true; return m
}
/** 눈동자(검은 점)는 곰 인형의 눈과 한 덩어리라, 눈동자만 뺀 모양을 따로 만들어 둔다 (눈을 감을 때 바꿔 끼운다) */
const NOPUPIL = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>()
function noPupil(g: THREE.BufferGeometry) {
  let o = NOPUPIL.get(g); if (o) return o
  const p = g.attributes.position, idx = g.index ? Array.from(g.index.array) : Array.from({ length: p.count }, (_, i) => i), keep: number[] = []
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; if (!(p.getZ(a) > 0.2 && p.getY(a) > 0.7)) keep.push(idx[i], idx[i + 1], idx[i + 2]) }
  o = g.clone(); o.setIndex(keep); NOPUPIL.set(g, o); return o
}
/** 등에 멘 곰 인형을 뺄 때, 한 덩어리인 검은 점에서 얼굴 앞쪽(눈동자)만 남긴다 */
function frontOnly(g: THREE.BufferGeometry) {
  const p = g.attributes.position, idx = g.index ? Array.from(g.index.array) : Array.from({ length: p.count }, (_, i) => i), keep: number[] = []
  for (let i = 0; i < idx.length; i += 3) if (p.getZ(idx[i]) > 0) keep.push(idx[i], idx[i + 1], idx[i + 2])
  const o = g.clone(); o.setIndex(keep); return o
}
/** 축 늘어지는 마디: 쉬는 각도(rx, rz)에서 손이 움직이는 대로 흔들렸다가 돌아온다 */
type Flop = { o: THREE.Object3D; rx: number; rz: number; /** 품에 안겼을 때의 쉬는 각도 */ hx: number; hz: number; k: number; gain: number; ax: number; az: number; vx: number; vz: number }
/**
 * 손에 들고 다니는 분홍 토끼 인형 (모델 좌표, 잡힌 손끝이 원점). 색은 아이 색 고치기와 상관없이 그대로다.
 * 솜 인형처럼 한 팔로 잡혀 몸이 기울어 매달리고, 고개는 떨어지고, 귀와 팔다리는 아래로 처진다. 마디마다 따로 흔들린다 (userData.flops)
 */
function bunny() {
  const mat = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0 })
  const pink = mat('#ffa9c8'), soft = mat('#ffe3ee'), white = mat('#ffffff'), deep = mat('#f0749f'), eye = new THREE.MeshBasicMaterial({ color: '#4a3028' })
  const g = new THREE.Group(), flops: Flop[] = []
  const joint = (to: THREE.Object3D, x: number, y: number, z: number, rz: number, rx: number, k: number, gain: number) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); to.add(o); flops.push({ o, rx, rz, hx: rx, hz: rz, k, gain, ax: 0, az: 0, vx: 0, vz: 0 }); return o }
  const ball = (to: THREE.Object3D, m: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; to.add(o) }
  const limb = (to: THREE.Object3D, m: THREE.Material, r: number, len: number, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), m); o.position.set(x, y, z); o.castShadow = true; to.add(o) }
  const all = joint(g, 0, 0, 0, 0, 0, 26, 0.9)
  limb(all, pink, 0.02, 0.05, 0, -0.04, 0) // 잡힌 팔 (곧게 위로)
  const body = joint(all, 0, -0.078, 0, -0.5, 0.14, 38, 0.8) // 몸은 어깨에 매달려 기운다
  ball(body, pink, 0.062, 0.05, -0.045, 0, 1, 1.12, 0.9); ball(body, white, 0.02, 0.05, -0.082, -0.055) // 몸, 꼬리
  const head = joint(body, 0.05, 0.028, 0, -0.32, 0.34, 50, 0.7) // 고개가 옆으로, 앞으로 떨어진다
  ball(head, pink, 0.074, 0, 0.07, 0.004, 1.06, 0.95, 0.95); ball(head, deep, 0.0095, 0, 0.063, 0.074) // 머리, 코
  ball(head, eye, 0.0105, -0.03, 0.083, 0.066); ball(head, eye, 0.0105, 0.03, 0.083, 0.066)
  ball(head, deep, 0.013, -0.05, 0.058, 0.052, 1, 0.7, 0.5); ball(head, deep, 0.013, 0.05, 0.058, 0.052, 1, 0.7, 0.5) // 볼
  for (const s of [-1, 1]) { const e = joint(head, s * 0.045, 0.122, -0.004, -s * 2.35, 0.25, 40, 1.3); limb(e, pink, 0.021, 0.085, 0, 0.062, 0); limb(e, soft, 0.011, 0.06, 0, 0.06, 0.013) } // 귀는 머리 옆으로 처진다
  { const a = joint(body, 0.103, -0.012, 0.01, 0.62, 0, 42, 1.2); limb(a, pink, 0.02, 0.045, 0, -0.042, 0) } // 내린 팔
  for (const s of [-1, 1]) { const l = joint(body, 0.05 + s * 0.032, -0.098, 0.01, 0.5 - s * 0.1, -0.1, 42, 1.2); limb(l, pink, 0.024, 0.045, 0, -0.045, 0) } // 다리
  // 품에 안기면 몸이 바로 서고 고개만 살짝 기운다 (차례: 온몸, 몸, 머리, 귀 둘, 내린 팔, 다리 둘)
  const hug = [[0, 0], [0.05, 0], [0.12, -0.1], , , [0, 0.25], [-0.5, 0.1], [-0.5, -0.1]]; hug.forEach((h, i) => { if (h) { flops[i].hx = h[0]; flops[i].hz = h[1] } })
  g.userData.flops = flops
  return g
}
/** 구슬 한 알 (반지름 1). 모양은 구슬 꿰기(doll/beads)의 이름을 따른다 */
function bead3(k: string, c: string) {
  const m = new THREE.MeshStandardMaterial({ color: hex(c || 'pink'), roughness: 0.35, metalness: 0 })
  const flat = (sh: THREE.Shape) => { const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }); g.translate(0, 0, -0.25); return g }
  let g: THREE.BufferGeometry
  if (k === 'heart' || k === 'berry') { const h = new THREE.Shape(); h.moveTo(0, -0.95); h.bezierCurveTo(-1.7, 0.1, -0.85, 1.35, 0, 0.5); h.bezierCurveTo(0.85, 1.35, 1.7, 0.1, 0, -0.95); g = flat(h) }
  else if (k === 'star') { const h = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.55 : 1.2; h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } g = flat(h) }
  else if (k === 'cube') g = new THREE.BoxGeometry(1.5, 1.5, 1.5)
  else if (k === 'gem') g = new THREE.OctahedronGeometry(1.15)
  else g = new THREE.SphereGeometry(k === 'pearl' ? 0.8 : 1, 16, 12)
  const o = new THREE.Group(); o.add(new THREE.Mesh(g, m))
  if (k === 'flower') { (o.children[0] as THREE.Mesh).scale.setScalar(0.55); (m as THREE.MeshStandardMaterial).color.set('#ffdf7e'); for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5, q = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), new THREE.MeshStandardMaterial({ color: hex(c || 'lavender'), roughness: 0.4 })); q.position.set(Math.cos(a) * 0.75, Math.sin(a) * 0.75, -0.1); o.add(q) } }
  return o
}
/** 목걸이가 지나는 길 (모델 좌표, a 는 가운데가 0 인 각도): 어깨에서 가슴 앞으로 늘어진다 */
const neckAt = (a: number) => new THREE.Vector3(Math.sin(a) * NECK[0], NECK[1] - Math.cos(a) * NECK[2], NECK[3] + Math.cos(a) * NECK[4])
/** 구슬 목걸이를 다시 만든다. list 는 "모양:색,모양:색…" */
function stringBeads(to: THREE.Group, list: string) {
  for (const c of [...to.children]) { to.remove(c); c.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose() } }) }
  const l = list.split(',').filter(Boolean), n = l.length; if (!n) return
  const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => neckAt(-1.35 + (i * 2.7) / 12)), false), 24, 0.005, 5), new THREE.MeshStandardMaterial({ color: '#e8cfa8', roughness: 0.8 })); to.add(line)
  const gap = Math.min(0.3, 2.3 / n), r = Math.min(0.024, 0.2 / n + 0.008)
  l.forEach((b, i) => { const [k, c] = b.split(':'), a = (i - (n - 1) / 2) * gap, o = bead3(k, c), p = neckAt(a); o.position.copy(p); o.scale.setScalar(r); o.rotation.set(-0.35, a * 0.8, 0); to.add(o) })
}
/** 얼굴에 덧그리는 표정 부품 (모델 좌표): 웃는 입, 활짝 벌린 입, 동그란 입, 눈꺼풀과 눈웃음 */
function faceParts() {
  const g = new THREE.Group(), dark = new THREE.MeshBasicMaterial({ color: '#8f3044' }), lash = new THREE.MeshBasicMaterial({ color: '#4a3028' })
  const arc = (r: number, w: number, span: number, up: boolean, m: THREE.Material) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, w, 6, 18, span), m); o.rotation.z = (up ? Math.PI / 2 : -Math.PI / 2) - span / 2; return o }
  const smile = arc(0.034, 0.0065, 2.2, false, dark); smile.position.set(0, 0.765, 0.236)
  const joy = new THREE.Group(); { const a = new THREE.Mesh(new THREE.CircleGeometry(0.042, 24, Math.PI, Math.PI), dark), b = new THREE.Mesh(new THREE.CircleGeometry(0.02, 16), new THREE.MeshBasicMaterial({ color: '#ff8fa3' })); b.position.set(0, -0.028, 0.002); b.scale.y = 0.7; joy.add(a, b); joy.position.set(0, 0.76, 0.236) }
  const wow = new THREE.Mesh(new THREE.CircleGeometry(0.02, 20), dark); wow.scale.y = 1.25; wow.position.set(0, 0.742, 0.236)
  const up = new THREE.Group(), down = new THREE.Group()
  for (const x of [-0.105, 0.105]) {
    const a = arc(0.036, 0.0075, 2.3, true, lash); a.position.set(x, 0.812, 0.238); a.rotation.y = x * 2.2; up.add(a)
    const b = arc(0.036, 0.0075, 2.1, false, lash); b.position.set(x, 0.85, 0.238); b.rotation.y = x * 2.2; down.add(b)
  }
  g.add(smile, joy, wow, up, down)
  return { g, smile, joy, wow, up, down }
}

function Body({ pose, face, h, beads, mute }: { pose: MutableRefObject<KidPose>; face?: MutableRefObject<KidFace>; h: number; beads?: string; mute?: boolean }) {
  const snd = useRef({ p: '' as KidPose | '', step: 0, clap: 0 })
  const g = useGLTF(URL), paint = useGame((s) => s.s.kid)
  // 구슬 꿰기에서 걸어 준 목걸이를 걸고 다닌다 (지금 고른 인형의 목걸이와 같은 것)
  const mine = useGame((s) => { const d = s.s.dolls.find((x) => x.id === s.s.doll) ?? s.s.dolls[0], n = d?.wear?.neck; return n?.id === 'beads' ? n.c ?? '' : '' }), worn = beads ?? mine
  // 재질은 아이마다 따로 (색을 바꿔도 받아 온 모델은 그대로)
  const [o, f, mouth, eyes, dark, doll, neck] = useMemo(() => {
    const c = clone(g.scene), mouths: THREE.Object3D[] = [], eyes: THREE.Object3D[] = [], held: THREE.Object3D[] = [], dark: { m: THREE.Mesh; open: THREE.BufferGeometry; shut: THREE.BufferGeometry }[] = []
    c.traverse((m) => { const q = m as THREE.Mesh; if (q.isMesh) { q.castShadow = true; q.frustumCulled = false; q.material = (q.material as THREE.Material).clone(); const n = (q.material as THREE.Material).name; if (n.startsWith('back_')) q.visible = false /* 등에 멘 곰 인형과 가방 끈은 뺀다 (대신 토끼 인형을 손에 든다) */; if (n === 'fix_dark') q.geometry = frontOnly(q.geometry); if (n === 'fix_mouth') mouths.push(q); if (n === 'eyes' || n === 'fix_white') eyes.push(q); if (n === 'fix_dark') dark.push({ m: q, open: q.geometry, shut: noPupil(q.geometry) }) } })
    c.getObjectByName('hips')?.add(skirt())
    // 분홍 토끼 인형: 왼손에 쥐여 준다. 팔을 어떻게 움직여도 손 아래로 늘어져 달랑거린다 (useFrame 에서 바로 세운다)
    { const bn = (n: string) => c.getObjectByName(n) ?? c.getObjectByName(n.replace('.', '')), hand = bn(DOLL[0]), arm = bn(DOLL[1])
      if (hand && arm) { c.updateMatrixWorld(true); const hp = hand.getWorldPosition(new THREE.Vector3()), dir = hp.clone().sub(arm.getWorldPosition(new THREE.Vector3())).normalize(), d = bunny(); d.position.copy(hp).addScaledVector(dir, 0.05); d.scale.setScalar(1.3); c.add(d); hand.attach(d); d.userData.p = d.position.clone(); held.push(d) } }
    // 표정 부품은 처음 자세일 때 모델 좌표로 놓고 머리뼈에 붙인다
    const fp = faceParts(); c.updateMatrixWorld(true); c.add(fp.g); c.getObjectByName('head')?.attach(fp.g)
    // 구슬 목걸이 자리 (가슴뼈에 붙는다)
    const nk = new THREE.Group(); c.add(nk); (c.getObjectByName('chest') ?? c).attach(nk)
    return [c, fp, mouths, eyes, dark, held[0], nk] as const
  }, [g])
  useEffect(() => { o.traverse((m) => { const q = m as THREE.Mesh, mt = q.material as THREE.MeshStandardMaterial, k = q.isMesh ? PART[mt.name] : undefined; if (k) mt.color.set(paint[k] ?? KID[k]) }) }, [o, paint])
  useEffect(() => { stringBeads(neck, worn) }, [neck, worn])
  const B = useMemo(() => { const b = (n: string) => o.getObjectByName(n) ?? o.getObjectByName(n.replace('.', '')); return { hips: b('hips'), spine: b('spine'), head: b('head'), aL: b('upperArm.L'), aR: b('upperArm.R'), fL: b('lowerArm.L'), fR: b('lowerArm.R'), skirt: o.getObjectByName('skirtMesh'), lL: b('upperLeg.L'), lR: b('upperLeg.R'), sL: b('lowerLeg.L'), sR: b('lowerLeg.R') } }, [o])
  const mix = useMemo(() => new THREE.AnimationMixer(o), [o]), now = useRef<Clip | ''>(''), made = useRef<{ k: KidPose; w: number }>({ k: 'idle', w: 0 }), time = useRef(0), blink = useRef(2)
  const acts = useMemo(() => Object.fromEntries(g.animations.map((a) => { const c = mix.clipAction(a); if (ONCE.includes(a.name as KidPose)) { c.setLoop(THREE.LoopOnce, 1); c.clampWhenFinished = true } return [a.name, c] })) as Partial<Record<Clip, THREE.AnimationAction>>, [g, mix])
  useEffect(() => {
    // 한 번짜리 움직임이 끝나면 서 있기로
    const end = () => { if (ONCE.includes(pose.current)) pose.current = 'idle' }
    mix.addEventListener('finished', end); return () => { mix.removeEventListener('finished', end); mix.stopAllAction() }
  }, [mix])
  // 움직임은 값이 그대로인 뼈를 다시 쓰지 않는다. 그래서 우리가 고친 값이 쌓이지 않게, 고치기 전 값(base)과 고친 값(mod)을 뼈마다 적어 둔다
  const keep = useMemo(() => Object.values(B).filter((b) => b && b.name !== 'skirtMesh').map((b) => ({ b: b!, q: b!.quaternion.clone(), mq: b!.quaternion.clone(), p: b!.position.clone(), mp: b!.position.clone() })), [B])
  const tmp = useMemo(() => ({ q: new THREE.Quaternion(), q0: new THREE.Quaternion(), r: new THREE.Quaternion(), v: new THREE.Vector3(), v2: new THREE.Vector3() }), []), sway = useRef({ ok: false, p: new THREE.Vector3(), vx: 0, vz: 0, lay: 0 })
  /** 뼈를 모델 기준 축(x 옆, y 위, z 앞)으로 돌린다 */
  const turn = (b: THREE.Object3D | undefined, ax: 'x' | 'y' | 'z', a: number) => {
    if (!b?.parent || !a) return
    b.parent.getWorldQuaternion(tmp.q); o.getWorldQuaternion(tmp.q0); tmp.q.premultiply(tmp.q0.invert())
    tmp.r.setFromAxisAngle(AX[ax], a); b.quaternion.premultiply(tmp.q0.copy(tmp.q).invert().multiply(tmp.r).multiply(tmp.q))
  }
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), p = pose.current, clip: Clip = (CLIPS as string[]).includes(p) ? (p as Clip) : 'idle', m = made.current, t = (time.current += dt)
    // ---- 몸짓 소리: 걸음, 손뼉, 폴짝, 인사, 빙글, 안기, 앉기
    if (!mute) {
      const q = snd.current
      if (p !== q.p) { q.p = p; q.step = 0.12; if (p === 'jump') sfx.boing(); else if (p === 'wave') sfx.hi(); else if (p === 'spin') sfx.swish(); else if (p === 'hug') sfx.hug(); else if (p === 'sit' || p === 'squat') sfx.put() }
      if (p === 'walk' || p === 'run') { q.step -= dt; if (q.step <= 0) { sfx.step(); q.step = p === 'run' ? 0.22 : 0.34 } }
      if (p === 'clap') { const c = Math.cos(t * 9); if (c * q.clap < 0) sfx.clap(); q.clap = c }
    }
    if (clip !== now.current) { const a = acts[clip], b = now.current ? acts[now.current] : undefined; if (a) { a.reset().fadeIn(0.18).play(); b?.fadeOut(0.18) } now.current = clip }
    mix.update(dt)
    for (const e of keep) { if (e.b.quaternion.equals(e.mq)) e.b.quaternion.copy(e.q); else e.q.copy(e.b.quaternion); if (e.b.position.equals(e.mp)) e.b.position.copy(e.p); else e.p.copy(e.b.position) }
    // 다리가 너무 짧아 보여서 다리뼈를 길이 쪽으로 늘이고, 그만큼 허리를 올린다 (움직임이 뼈 값을 매번 다시 쓰므로 그 뒤에 고친다)
    if (B.lL) B.lL.scale.y = LEG; if (B.lR) B.lR.scale.y = LEG
    if (B.hips) B.hips.position.y += LIFT
    // ---- 뼈를 굽혀 만든 자세: 서 있기 위에 부드럽게 얹는다
    const on = !(CLIPS as string[]).includes(p); if (on) m.k = p
    m.w += ((on ? 1 : 0) - m.w) * Math.min(1, dt * 7); const w = m.w < 0.002 ? 0 : m.w, k = m.k, hip = B.hips
    o.rotation.y = 0
    // 치마: 앉거나 쪼그리면 허벅지를 덮도록 앞으로 눕히고 넓힌다
    if (B.skirt) { const u = w && (k === 'sit' || k === 'squat') ? w : 0, q = k === 'sit' ? SKIRT.sit : SKIRT.squat; B.skirt.rotation.x = q[0] * u; B.skirt.position.set(0, B.skirt.userData.y + q[1] * u, q[2] * u); B.skirt.scale.set(1 + q[3] * u, 1 + q[4] * u, 1 + q[5] * u) }
    // 머리가 커서 팔을 높이 들면 손이 머리를 뚫는다. 팔은 어깨보다 조금 위까지만, 살짝 앞으로 든다
    if (w && hip) {
      const s = Math.sin, bounce = (f: number, a: number) => { hip.position.y += Math.abs(s(t * f)) * a * w }
      if (k === 'cheer') { turn(B.aL, 'z', (CHEER + s(t * 9) * 0.1) * w); turn(B.aR, 'z', -(CHEER + s(t * 9) * 0.1) * w); turn(B.aL, 'x', -0.4 * w); turn(B.aR, 'x', -0.4 * w); bounce(7, 0.05) }
      else if (k === 'clap') { const c = Math.abs(s(t * 9)) * 0.3; turn(B.aL, 'x', -1.15 * w); turn(B.aR, 'x', -1.15 * w); turn(B.aL, 'y', -(CLAP[0] + c) * w); turn(B.aR, 'y', (CLAP[0] + c) * w); turn(B.fL, 'y', -CLAP[1] * w); turn(B.fR, 'y', CLAP[1] * w); bounce(4.5, 0.02) }
      else if (k === 'sit') { turn(B.lL, 'x', -1.5 * w); turn(B.lR, 'x', -1.5 * w); turn(B.lL, 'y', 0.18 * w); turn(B.lR, 'y', -0.18 * w); hip.position.y -= (HIP + LIFT - 0.1) * w; turn(B.aL, 'z', -0.25 * w); turn(B.aR, 'z', 0.25 * w) }
      else if (k === 'bow') { turn(B.spine, 'x', 0.5 * w); turn(B.head, 'x', 0.25 * w); turn(B.aL, 'x', -0.35 * w); turn(B.aR, 'x', -0.35 * w) }
      else if (k === 'dance') { const a = s(t * 5.5); turn(hip, 'z', a * 0.1 * w); turn(B.aL, 'z', (0.95 + a * 0.45) * w); turn(B.aR, 'z', -(0.95 - a * 0.45) * w); turn(B.aL, 'x', -0.35 * w); turn(B.aR, 'x', -0.35 * w); turn(B.head, 'z', -a * 0.12 * w); bounce(5.5, 0.045) }
      else if (k === 'squat') { turn(B.lL, 'x', -1.55 * w); turn(B.lR, 'x', -1.55 * w); turn(B.sL, 'x', 1.55 * w); turn(B.sR, 'x', 1.55 * w); hip.position.y -= 0.13 * LEG * 0.62 * w; turn(B.spine, 'x', 0.25 * w); turn(B.aL, 'x', -0.7 * w); turn(B.aR, 'x', -0.7 * w) }
      else if (k === 'hug') { turn(B.aL, 'x', -HUG[0] * w); turn(B.aR, 'x', -HUG[0] * w); turn(B.aL, 'y', -HUG[1] * w); turn(B.aR, 'y', HUG[1] * w); turn(B.fL, 'y', -HUG[2] * w); turn(B.fR, 'y', HUG[2] * w); turn(B.spine, 'z', s(t * 2.2) * 0.05 * w); turn(B.head, 'z', (0.1 + s(t * 2.2) * 0.04) * w) }
      else if (k === 'spin') { o.rotation.y = t * 5 * w; turn(B.aL, 'z', 0.9 * w); turn(B.aR, 'z', -0.9 * w); bounce(5, 0.03) }
    }
    for (const e of keep) { e.mq.copy(e.b.quaternion); e.mp.copy(e.b.position) }
    // 토끼 인형은 손이 어디를 보든 아래로 늘어진다
    if (doll?.parent) { doll.parent.getWorldQuaternion(tmp.q); o.getWorldQuaternion(tmp.q0); tmp.q.premultiply(tmp.q0.invert()); doll.quaternion.copy(tmp.q.invert())
      // 안을 때는 인형을 손에서 가슴 앞으로 옮긴다
      const lap = k === 'sit', hw = k === 'hug' || lap ? w : 0; doll.position.copy(doll.userData.p); if (hw) doll.position.lerp(doll.parent.worldToLocal(o.localToWorld(lap ? tmp.v2.set(LAP[0], HUG[4] - (HIP + LIFT - 0.1) + LAP[1], LAP[2]) : tmp.v2.set(HUG[3], HUG[4], HUG[5]))), hw)
      // 손이 움직인 만큼(가속) 마디마다 뒤처져 흔들리고, 스스로 잦아든다. 가만히 있을 때도 아주 조금 흔들린다
      const hp = o.worldToLocal(doll.parent.getWorldPosition(tmp.v)), sw = sway.current, lim = (v: number, a: number) => Math.max(-a, Math.min(a, v))
      if (!sw.ok) { sw.p.copy(hp); sw.ok = true }
      const sd = Math.max(dt, 0.004), vx = (hp.x - sw.p.x) / sd, vz = (hp.z - sw.p.z) / sd, acx = lim((vx - sw.vx) / sd, 28) + Math.sin(t * 2.1) * 1.2, acz = lim((vz - sw.vz) / sd, 28) + Math.sin(t * 1.7 + 1) * 0.8; sw.p.copy(hp); sw.vx = vx; sw.vz = vz
      const fl = doll.userData.flops as Flop[], lay = Math.acos(lim((hp.y - 0.05) / 0.3, 1) < 0 ? 0 : lim((hp.y - 0.05) / 0.3, 1)); sw.lay += (lay - sw.lay) * Math.min(1, dt * 8); fl[0].rz = sw.lay * 0.95 * (1 - hw)
      for (const f of fl) { if (!(f.az + f.vz + f.ax + f.vx < 9)) f.az = f.vz = f.ax = f.vx = 0 /* 시간이 0인 프레임에서 숫자가 깨져도 인형이 사라지지 않게 */; f.vz += (-f.k * f.az - 4.2 * f.vz - f.gain * acx) * dt; f.az = lim(f.az + f.vz * dt, 1); f.vx += (-f.k * f.ax - 4.2 * f.vx + f.gain * acz) * dt; f.ax = lim(f.ax + f.vx * dt, 1); f.o.rotation.set(f.rx + (f.hx - f.rx) * hw + f.ax, 0, f.rz + (f.hz - f.rz) * hw + f.az) } }
    // ---- 얼굴: 웃는 입·활짝·동그란 입을 덧그리고, 가끔 눈을 깜빡인다
    const fc = face?.current ?? MOOD[p]; blink.current -= dt; if (blink.current < -0.13) blink.current = 2.4 + Math.random() * 2.6
    const shut = blink.current < 0 && fc !== 'joy'
    for (const q of mouth) q.visible = fc === 'calm'
    f.smile.visible = fc === 'smile'; f.joy.visible = fc === 'joy'; f.wow.visible = fc === 'wow'; f.up.visible = fc === 'joy'; f.down.visible = shut
    // 눈웃음이거나 깜빡일 때는 눈이 사라지고 눈 선만 남는다
    const closed = fc === 'joy' || shut; for (const q of eyes) q.visible = !closed; for (const d of dark) d.m.geometry = closed ? d.shut : d.open
  })
  return <primitive object={o} scale={h / TALL} />
}
/** pose.current 를 바꾸면 그 움직임을 한다. face 를 주면 그 얼굴을, 없으면 자세에 맞는 얼굴을 짓는다. h 는 키. beads 를 주면 그 구슬 목걸이를 건다 ('' 는 안 건다; 안 주면 저장된 목걸이) */
export const Kid = ({ pose, face, h = 1.4, beads, mute }: { pose: MutableRefObject<KidPose>; face?: MutableRefObject<KidFace>; h?: number; beads?: string; /** 몸짓 소리를 내지 않는다 */ mute?: boolean }) => <Suspense fallback={null}><Body pose={pose} face={face} h={h} beads={beads} mute={mute} /></Suspense>
