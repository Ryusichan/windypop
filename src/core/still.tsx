// 움직이지 않는 살림을 한 덩어리로 합쳐 그린다. 가구 백 개를 백 번이 아니라 서너 번에 그린다.
// 움직이는 것(userData.live), 그림이 붙은 것, 비치는 것은 건드리지 않는다.
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'

export const LIVE = { live: true }
type Kind = { mat: THREE.Material; cast: boolean; get: boolean; parts: { g: THREE.BufferGeometry; m: THREE.Matrix4; c: THREE.Color; tint: boolean }[] }
const LIT = [THREE.FrontSide, THREE.DoubleSide].map((side) => new THREE.MeshLambertMaterial({ vertexColors: true, side })), PLAIN = [THREE.FrontSide, THREE.DoubleSide].map((side) => new THREE.MeshBasicMaterial({ vertexColors: true, side }))

function bake(k: Kind) {
  let nv = 0, ni = 0
  for (const p of k.parts) { const n = p.g.attributes.position.count; nv += n; ni += p.g.index?.count ?? n }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni), v = new THREE.Vector3(), nm = new THREE.Matrix3()
  let o = 0, q = 0
  for (const { g, m, c, tint } of k.parts) {
    const P = g.attributes.position, N = g.attributes.normal, C = tint ? g.attributes.color : undefined, n = P.count, flip = m.determinant() < 0; nm.getNormalMatrix(m)
    for (let i = 0; i < n; i++) {
      const j = (o + i) * 3
      v.fromBufferAttribute(P, i).applyMatrix4(m).toArray(pos, j); if (N) v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nor, j)
      col[j] = c.r * (C ? C.getX(i) : 1); col[j + 1] = c.g * (C ? C.getY(i) : 1); col[j + 2] = c.b * (C ? C.getZ(i) : 1)
    }
    const e = g.index?.count ?? n; for (let i = 0; i < e; i += 3) for (let t = 0; t < 3; t++) { const s = i + (flip && t ? 3 - t : t); idx[q++] = o + (g.index ? g.index.getX(s) : s) }
    o += n
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1))
  const b = new THREE.Mesh(g, k.mat); b.castShadow = k.cast; b.receiveShadow = k.get; return b
}
/** 안에 있는 것을 합친다. k 가 바뀌면 다시 합친다 (자리나 색이 달라질 때) */
export function Still({ children, k = '' }: { children: ReactNode; k?: unknown }) {
  const src = useRef<THREE.Group>(null), out = useRef<THREE.Group>(null)
  useLayoutEffect(() => {
    const root = src.current!, into = out.current!, kinds = new Map<string, Kind>(), hid: THREE.Object3D[] = []
    root.updateWorldMatrix(true, true); const back = root.matrixWorld.clone().invert()
    const walk = (o: THREE.Object3D) => {
      if (o.userData.live || !o.visible) return
      const x = o as THREE.InstancedMesh, mt = x.material as THREE.MeshLambertMaterial
      if (x.isMesh && !Array.isArray(mt) && !mt.map && !mt.transparent && ((mt as THREE.Material).type === 'MeshLambertMaterial' || (mt as THREE.Material).type === 'MeshBasicMaterial')) {
        const lit = mt.type === 'MeshLambertMaterial', two = mt.side === THREE.DoubleSide ? 1 : 0, key = [lit, two, x.castShadow, x.receiveShadow].join()
        let it = kinds.get(key); if (!it) kinds.set(key, (it = { mat: (lit ? LIT : PLAIN)[two], cast: x.castShadow, get: x.receiveShadow, parts: [] }))
        const at = back.clone().multiply(x.matrixWorld), tint = !!mt.vertexColors && !!x.geometry.attributes.color
        if (x.isInstancedMesh) for (let i = 0; i < x.count; i++) { const m = new THREE.Matrix4(), c = new THREE.Color('#ffffff'); x.getMatrixAt(i, m); if (x.instanceColor) x.getColorAt(i, c); it.parts.push({ g: x.geometry, m: m.premultiply(at), c: c.multiply(mt.color), tint }) }
        else it.parts.push({ g: x.geometry, m: at, c: mt.color.clone(), tint })
        x.visible = false; hid.push(x)
      }
      o.children.forEach((c) => walk(c))
    }
    root.children.forEach(walk)
    const made = [...kinds.values()].filter((x) => x.parts.length).map(bake); if (made.length) into.add(...made)
    return () => { hid.forEach((o) => { o.visible = true }); made.forEach((m) => { into.remove(m); m.geometry.dispose() }) }
  }, [k])
  return <><group ref={src}>{children}</group><group ref={out} userData={LIVE} /></>
}
