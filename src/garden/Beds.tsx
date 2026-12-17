// 꽃밭 자리와 그 위의 식물. 정원 방과 첫 화면의 마당이 같이 쓴다.
import { useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Bed } from '../core/types'
import { hex } from '../core/colors'
import { Ball, Box } from '../core/kit'
import type { V3 } from '../core/mover'
import { geo, tintMat, VMAT } from '../blocks/shapes'
import { CROPS } from '../blocks/plants'

/** 자란 만큼의 모양 */
export const shapeOf = (b: Bed) => (b.g <= 0 ? 'g_seed' : b.g === 1 ? 'g_sprout' : b.g === 2 ? (CROPS[b.k]?.flower ? 'g_bud' : 'g_leaf') : 'g_' + b.k)
/** 가로 4칸 2줄, 세로 2칸 4줄 */
export const places = (land: boolean, gap = 1.95): V3[] => Array.from({ length: 8 }, (_, i) => (land ? [(i % 4 - 1.5) * gap, 0, (i < 4 ? -0.5 : 0.5) * gap] : [(i % 2 - 0.5) * gap, 0, (Math.floor(i / 2) - 1.5) * gap]))
const BIG = new Set(['pumpkin', 'watermelon'])
/** 한 자리에 몇 포기 */
export const many = (k: string) => (BIG.has(k) ? 1 : 3)
const SPOT: [number, number, number, number][] = [[-0.36, 0.2, 0.92, 0.3], [0.36, 0.26, 0.86, 2.1], [0.02, -0.3, 1, 4.2]]
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0)

/** 한 자리의 식물. 자랄 때마다 퐁 하고 커진다 */
export function Plant({ bed, calm }: { bed: Bed; calm?: boolean }) {
  const k = shapeOf(bed), g = geo(k), grp = useRef<THREE.Group>(null), a = useRef<THREE.InstancedMesh>(null), b = useRef<THREE.InstancedMesh>(null), t = useRef(calm ? 9 : 0), n = many(bed.k)
  useLayoutEffect(() => { if (!calm) t.current = 0 }, [k])
  useLayoutEffect(() => {
    for (const m of [a.current, b.current]) {
      if (!m) continue
      // 꽃은 앞을 보게 조금만, 채소는 마음대로 돌린다
      for (let i = 0; i < n; i++) { const [x, z, s, r] = n === 1 ? [0, 0, 1.32, 0.4] : SPOT[i]; m.setMatrixAt(i, M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(UP, CROPS[bed.k]?.flower ? (i - 1) * 0.25 : r), new THREE.Vector3(s, s, s))) }
      m.instanceMatrix.needsUpdate = true
    }
  }, [k, n])
  useFrame(({ clock }, dt) => {
    const o = grp.current; if (!o) return
    if (t.current < 1.2) { t.current += Math.min(dt, 0.05); const u = Math.min(1, t.current / 0.7), s = u >= 1 ? 1 : 1 - Math.exp(-5 * u) * Math.cos(u * 9); o.scale.set(0.6 + s * 0.4, Math.max(0.05, s), 0.6 + s * 0.4) }
    o.rotation.z = Math.sin(clock.elapsedTime * 1.5 + bed.at % 7) * 0.035
  })
  return <group ref={grp} key={k}>{g.tint && <instancedMesh ref={a} args={[g.tint, tintMat(hex(bed.c)), n]} castShadow={!calm} receiveShadow frustumCulled={false} dispose={null} />}{g.fixed && <instancedMesh ref={b} args={[g.fixed, VMAT, n]} castShadow={!calm} receiveShadow frustumCulled={false} dispose={null} />}</group>
}

const DRY = new THREE.Color('#b98565'), WET = new THREE.Color('#7d5642')
/** 나무 틀과 흙. wet 는 젖은 만큼 */
export function Frame({ wet, i, want }: { wet?: MutableRefObject<number[]>; i: number; want?: boolean }) {
  const m = useMemo(() => new THREE.MeshLambertMaterial({ color: DRY }), []), hint = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => { if (wet) m.color.lerpColors(DRY, WET, Math.min(1, wet.current[i])); if (hint.current) (hint.current.material as THREE.MeshBasicMaterial).opacity = want ? 0.3 + Math.sin(clock.elapsedTime * 4) * 0.16 : 0 })
  return <><Box p={[0, 0.14, 0]} s={[1.68, 0.28, 1.68]} c="#e3b98a" e={0.1} /><mesh position-y={0.24} material={m} receiveShadow><boxGeometry args={[1.42, 0.12, 1.42]} /></mesh>
    {[[-0.45, -0.5], [0.5, 0.05], [-0.1, 0.52]].map(([x, z]) => <Ball key={x} p={[x, 0.3, z]} s={[0.07, 0.035, 0.07]} c="#cfa083" />)}
    {want !== undefined && <mesh ref={hint} rotation-x={-Math.PI / 2} position-y={0.315} renderOrder={2}><circleGeometry args={[0.66, 28]} /><meshBasicMaterial color="#fff3b8" transparent opacity={0} depthWrite={false} /></mesh>}</>
}
