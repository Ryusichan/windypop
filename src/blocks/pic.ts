// 블록과 지은 것의 작은 그림. 화면 밖에서 한 번 그려 그림 주소로 둔다.
import { useEffect, useState } from 'react'
import * as THREE from 'three'
import type { Block } from '../core/types'
import { hex } from '../core/colors'
import { geo, SHAPES, tintMat, VMAT } from './shapes'
import { centre } from './grid'

let kit: { gl: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.OrthographicCamera } | null = null
const made = new Map<string, string>(), queue: (() => void)[] = []
let running = false
function setup() {
  if (kit) return kit
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
  gl.setClearColor(0, 0)
  const sun = new THREE.DirectionalLight('#fff3e2', 1.7); sun.position.set(4, 9, 7)
  scene.add(new THREE.HemisphereLight('#ffffff', '#ffd9c9', 1.75), sun)
  return (kit = { gl, scene, cam })
}
function draw(list: Block[], w: number, h: number) {
  const { gl, scene, cam } = setup(), g = new THREE.Group()
  for (const b of list) {
    const s = SHAPES[b.k]; if (!s) continue
    const m = geo(b.k), o = new THREE.Group(); o.position.set(...centre(b)); o.rotation.y = (b.r * Math.PI) / 2
    if (m.tint) o.add(new THREE.Mesh(m.tint, tintMat(hex(b.c)))); if (m.fixed) o.add(new THREE.Mesh(m.fixed, VMAT))
    if (s.move) { const v = new THREE.Group(); v.position.set(...s.move.at); if (m.moveTint) v.add(new THREE.Mesh(m.moveTint, tintMat(hex(b.c)))); if (m.moveFixed) v.add(new THREE.Mesh(m.moveFixed, VMAT)); o.add(v) }
    g.add(o)
  }
  scene.add(g)
  const a = 0.5, e = 0.5, dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), box = new THREE.Box3().setFromObject(g), mid = box.getCenter(new THREE.Vector3())
  cam.position.copy(mid).addScaledVector(dir, 80); cam.lookAt(mid); cam.updateMatrixWorld()
  // 화면에 꼭 맞게
  const inv = cam.matrixWorldInverse, v = new THREE.Vector3(); let x = 0.01, y = 0.01
  for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(inv); x = Math.max(x, Math.abs(v.x)); y = Math.max(y, Math.abs(v.y)) }
  const k = Math.max(x / w, y / h) * 1.04
  cam.left = -k * w; cam.right = k * w; cam.top = k * h; cam.bottom = -k * h; cam.updateProjectionMatrix()
  gl.setSize(w, h, false); gl.render(scene, cam); scene.remove(g)
  return gl.domElement.toDataURL('image/png')
}
function run() {
  if (running) return
  running = true
  const f = () => { const t = performance.now(); while (queue.length && performance.now() - t < 10) queue.shift()!(); if (queue.length) requestAnimationFrame(f); else running = false }
  requestAnimationFrame(f)
}
/** 그림이 준비되면 돌려준다. 같은 것은 다시 그리지 않는다 */
export function usePic(key: string, list: Block[], w = 144, h = 144) {
  const [u, setU] = useState(() => made.get(key))
  useEffect(() => {
    const was = made.get(key); if (was) { setU(was); return }
    let ok = true
    queue.push(() => { if (!made.has(key)) made.set(key, draw(list, w, h)); if (ok) setU(made.get(key)) }); run()
    return () => { ok = false }
  }, [key])
  return u
}
export const buildKey = (b: { id: string; at: number }) => 'build' + b.id + b.at
