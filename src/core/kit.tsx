// 3D 방을 꾸미는 작은 조각들. 같은 크기의 모양은 하나만 만들어 나눠 쓴다.
import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import * as db from './db'
import { SPHERE, mat, usePhoto } from './three'
import type { V3 } from './mover'
import { LIVE } from './still'

const boxes = new Map<string, THREE.BufferGeometry>()
const roundBox = (s: V3, r: number) => { const k = s.join() + r; let g = boxes.get(k); if (!g) { g = new RoundedBoxGeometry(...s, 2, Math.min(r, ...s.map((n) => n / 2.01))); boxes.set(k, g) } return g }
export const Ball = ({ p, s, c }: { p?: V3; s: V3 | number; c: string }) => <mesh geometry={SPHERE} material={mat(c)} position={p} scale={s} castShadow receiveShadow dispose={null} />
/** 모서리가 둥근 상자. p 는 가운데 */
export const Box = ({ p, s, c, r, e = 0.05 }: { p: V3; s: V3; c: string; r?: V3; e?: number }) => <mesh geometry={roundBox(s, e)} material={mat(c)} position={p} rotation={r} castShadow receiveShadow dispose={null} />
export const Cyl = ({ p, a, b, h, c, r, n = 22 }: { p: V3; a: number; b: number; h: number; c: string; r?: V3; n?: number }) => <mesh material={mat(c)} position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[a, b, h, n]} /></mesh>
export const Lathe = ({ p, c, seg = 28 }: { p: [number, number][]; c: string; seg?: number }) => {
  const g = useMemo(() => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), seg), [])
  return <mesh geometry={g} castShadow receiveShadow><meshLambertMaterial color={c} side={THREE.DoubleSide} /></mesh>
}
/** 그림자 없는 납작한 색판 */
export const Flat = ({ p, w, h, c, r, round }: { p: V3; w: number; h: number; c: string; r?: V3; round?: boolean }) => <mesh position={p} rotation={r}>{round ? <circleGeometry args={[w / 2, 32]} /> : <planeGeometry args={[w, h]} />}<meshBasicMaterial color={c} /></mesh>
/** 저장된 사진 하나 */
export function usePhotoBlob(id?: string, k = 0) {
  const [b, setB] = useState<Blob>()
  useEffect(() => { let ok = true; setB(undefined); if (id) void db.get<Blob>('photo', id).then((x) => ok && setB(x)); return () => { ok = false } }, [id, k])
  return b
}
/** 사진 액자. 사진이 없으면 작은 그림을 건다 */
export function Frame({ id, k: at = 0, p, w = 0.6, h = 0.7, c = '#ffffff', tilt = 0, empty = '#cfeafc' }: { id?: string; /** 고쳐 그린 때 */ k?: number; p: V3; w?: number; h?: number; c?: string; tilt?: number; empty?: string }) {
  const tex = usePhoto(usePhotoBlob(id, at)), img = tex?.image as { width: number; height: number } | undefined
  if (tex && img) {
    // 가운데를 잘라 액자에 꽉 채운다
    const k = img.width / img.height, t = (w - 0.1) / (h - 0.1)
    if (k > t) { tex.repeat.set(t / k, 1); tex.offset.set((1 - t / k) / 2, 0) } else { tex.repeat.set(1, k / t); tex.offset.set(0, (1 - k / t) / 2) }
  }
  return <group position={p} rotation-z={tilt} userData={LIVE}><Box p={[0, 0, 0]} s={[w, h, 0.05]} c={c} e={0.03} />
    <mesh position-z={0.031}><planeGeometry args={[w - 0.1, h - 0.1]} />{tex ? <meshBasicMaterial key="t" map={tex} /> : <meshBasicMaterial key="e" color={empty} />}</mesh>
    {!tex && <><Flat p={[0, -h * 0.2, 0.034]} w={w - 0.1} h={h * 0.28} c="#bfe6a6" /><Flat p={[w * 0.16, h * 0.16, 0.036]} w={w * 0.22} h={0} c="#fff3b8" round /></>}</group>
}
