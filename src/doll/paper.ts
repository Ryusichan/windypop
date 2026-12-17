// SVG 로 꾸민 인형을 그림 한 장으로 굽는다: 3D 방의 종이 인형, 사진, 액자가 같이 쓴다.
import { createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import * as THREE from 'three'
import type { Doll } from '../core/types'
import { DollArt, type Mood } from './Doll'

/** React 로 그린 svg 조각 → 그림 */
export async function svgImage(art: ReactElement, box: string, w: number, h: number) {
  // 그리는 도중(렌더 안)에 불려도 되도록 한 박자 뒤에 굽는다
  await Promise.resolve()
  const host = document.createElement('div'), root = createRoot(host)
  flushSync(() => root.render(createElement('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: box, width: w, height: h }, art)))
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(host.innerHTML)
  setTimeout(() => root.unmount())
  const img = new Image(w, h)
  img.src = url
  await img.decode()
  return img
}

export const PAPER = { box: '-30 -110 460 740', w: 560, h: 900 }
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const }
/** 흰 테두리를 두른 종이 그림 */
export async function paper(art: ReactElement, box: string, w: number, h: number, edge = 9) {
  const img = await svgImage(art, box, w, h)
  const [a, g] = canvas(w, h)
  g.drawImage(img, 0, 0, w, h)
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fffdf8'; g.fillRect(0, 0, w, h)
  const [c, k] = canvas(w, h)
  for (let i = 0; i < 20; i++) k.drawImage(a, Math.cos(i * Math.PI / 10) * edge, Math.sin(i * Math.PI / 10) * edge)
  k.drawImage(img, 0, 0, w, h)
  return c
}

const made = new Map<string, Promise<THREE.Texture>>()
/** 같은 그림은 한 번만 굽는다. 오래된 것은 버려 메모리를 지킨다 */
export function paperTexture(key: string, make: () => Promise<HTMLCanvasElement>) {
  let t = made.get(key)
  if (!t) {
    t = make().then((c) => {
      const x = new THREE.CanvasTexture(c)
      x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4
      return x
    })
    made.set(key, t)
    if (made.size > 24) { const [old, p] = made.entries().next().value!; made.delete(old); setTimeout(() => void p.then((x) => x.dispose()), 8000) }
  }
  return t
}
export const dollTexture = (d: Doll, mood: Mood = 'open') => paperTexture(
  mood + JSON.stringify([d.skin, d.eyes, d.eyeColor, d.hair, d.wear, d.makeup, d.stickers, d.nails, d.pose]),
  () => paper(createElement(DollArt, { d, mood }), PAPER.box, PAPER.w, PAPER.h))
