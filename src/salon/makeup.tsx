// 드레스 살롱 화장: 입술 색, 볼터치, 눈 화장, 얼굴 스티커.
// 손님 몸마다 입술·눈두덩 가리개(lt01·yt01 …)와 두 눈 자리(fit 'ot01' = [왼눈 x, y, 오른눈 x, y, 눈 사이])는 tools/salon-makeup.py 가 만든다.
// 스티커·아이콘은 여기서 그린 새 그림이다.
import { useId, type ReactNode } from 'react'
import type { Look, Makeup } from '../core/types'
import FIT from './fit.json'

const FITS = FIT as unknown as Record<string, number[]>
const SRC = import.meta.env.BASE_URL + 'salon/'
const bodyOf = (l: Look) => (l.d ? 's' : 't') + String(l.g).padStart(2, '0')

export type MkCat = keyof Makeup
/** 얼굴 스티커 자리: 오른쪽(보는 쪽) 눈에서 [옆, 아래, 크기] × 눈 사이 */
const STK = [0.0, 0.5, 0.0042]
export const MK: { cat: MkCat; name: [string, string]; list: [string, string][] }[] = [
  { cat: 'l', name: ['입술', 'Lips'], list: [['l1', '#ff4f86'], ['l2', '#e8344e'], ['l3', '#ff8a6b'], ['l4', '#b56cff'], ['l5', '#ff9ec8'], ['l6', '#d0215f']] },
  { cat: 'b', name: ['볼터치', 'Blush'], list: [['b1', '#ff7fa8'], ['b2', '#ff9a6b'], ['b3', '#ff5c7c'], ['b4', '#c89bff'], ['b5', '#ffb3c7']] },
  { cat: 'y', name: ['눈 화장', 'Eyeshadow'], list: [['y1', '#ff8fc8'], ['y2', '#a879ff'], ['y3', '#6fb8ff'], ['y4', '#f2bd3a'], ['y5', '#4fd1a8'], ['y6', '#ff9f62']] },
  { cat: 's', name: ['얼굴 스티커', 'Face stickers'], list: [['s1', '#ff6f9e'], ['s2', '#ffd23f'], ['s3', '#ff9ad0'], ['s4', '#8fd3ff'], ['s5', '#b98bff'], ['s6', '#ffe27a'], ['s7', '#ff8a8a'], ['s8', '#ff7fb6']] },
]
export const mkColor = (id: string) => MK.flatMap((m) => m.list).find(([k]) => k === id)?.[1] ?? '#ff7fa8'
export const mkCat = (id: string) => MK.find((m) => m.list.some(([k]) => k === id))!

/** 얼굴 스티커 그림 (가운데 0,0, 크기 약 ±50). 테두리는 흰색으로 스티커처럼 */
export function StickerArt({ id }: { id: string }): ReactNode {
  const c = mkColor(id), w = { stroke: '#fff', strokeWidth: 7, strokeLinejoin: 'round' as const, paintOrder: 'stroke' as const }
  switch (id) {
    case 's1': return <path d="M0 38C-30 18-46 2-46-16c0-14 11-25 24-25 9 0 17 5 22 13 5-8 13-13 22-13 13 0 24 11 24 25 0 18-16 34-46 54Z" fill={c} {...w} />
    case 's2': return <path d="M0-46 13-16 45-13 21 8 28 40 0 24-28 40-21 8-45-13-13-16Z" fill={c} {...w} />
    case 's3': return <g {...w}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-22" rx="17" ry="22" fill={c} transform={`rotate(${a})`} />)}<circle r="13" fill="#ffe27a" /></g>
    case 's4': return <path d="M0-48C5-14 14-5 48 0 14 5 5 14 0 48-5 14-14 5-48 0-14-5-5-14 0-48Z" fill={c} {...w} />
    case 's5': return <g {...w}><path d="M-3-4C-20-40-50-36-46-12-43 4-22 6-4 2-24 8-38 22-30 36-20 48-6 30-2 8Z" fill={c} /><path d="M3-4C20-40 50-36 46-12 43 4 22 6 4 2 24 8 38 22 30 36 20 48 6 30 2 8Z" fill={c} /><rect x="-4" y="-14" width="8" height="36" rx="4" fill="#8a5bd6" /></g>
    case 's6': return <path d="M14-44A44 44 0 1 0 40 22 36 36 0 1 1 14-44Z" fill={c} {...w} />
    case 's7': return <g fill="none" strokeLinecap="round">{['#fff', '#ff8a8a', '#ffd23f', '#7fd8a8', '#8fc8ff'].map((k, i) => <path key={k} d={`M${-42 + i * 7 - (i ? 4 : 0)} 22A${42 - i * 7 + (i ? 4 : 0)} ${42 - i * 7 + (i ? 4 : 0)} 0 0 1 ${42 - i * 7 + (i ? 4 : 0)} 22`} stroke={k} strokeWidth={i ? 8 : 40} />)}</g>
    default: return <g {...w}>{[[-18, -12, 0.7], [20, -18, 0.5], [2, 20, 0.85]].map(([x, y, s], i) => <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0 30C-22 15-34 3-34-11c0-10 8-18 18-18 7 0 12 4 16 10 4-6 9-10 16-10 10 0 18 8 18 18 0 14-12 26-34 41Z" fill={c} />)}</g>
  }
}

/** 화장한 얼굴: 몸 위, 머리 아래에 그린다 */
export function MakeupPic({ l }: { l: Look }) {
  const id = 'mk' + useId().replace(/:/g, ''), b = bodyOf(l), mk = l.mk
  if (!mk || !FITS['o' + b]) return null
  const [lx, ly, rx, ry, d] = FITS['o' + b]
  const part = (k: string, col: string, op: number) => {
    const [x, y, w, h] = FITS[k + b]
    return <g key={k}>
      <mask id={id + k} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}><rect x={x} y={y} width={w} height={h} fill="black" /><image href={SRC + k + b + '.webp'} x={x} y={y} width={w} height={h} /></mask>
      {/* 곱하기로 한 번(입술·눈두덩의 그늘이 살아 있게), 그냥 한 번 더 얹어 색이 또렷하게 */}
      <rect x={x} y={y} width={w} height={h} fill={col} opacity={op} mask={`url(#${id + k})`} style={{ mixBlendMode: 'multiply' }} />
      <rect x={x} y={y} width={w} height={h} fill={col} opacity={op * 0.55} mask={`url(#${id + k})`} />
    </g>
  }
  return <g className="makeup">
    {mk.b && <g>
      <defs><radialGradient id={id + 'bg'}><stop offset="0" stopColor={mkColor(mk.b)} stopOpacity=".75" /><stop offset=".55" stopColor={mkColor(mk.b)} stopOpacity=".42" /><stop offset="1" stopColor={mkColor(mk.b)} stopOpacity="0" /></radialGradient></defs>
      {[[lx - d * 0.1, ly + d * 0.5], [rx + d * 0.1, ry + d * 0.5]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={d * 0.34} ry={d * 0.22} fill={`url(#${id}bg)`} />)}
    </g>}
    {mk.y && part('y', mkColor(mk.y), 0.62)}
    {mk.l && <>{part('l', mkColor(mk.l), 0.7)}<Gloss b={b} d={d} /></>}
    {mk.s && <g transform={`translate(${STK[0] * d + rx} ${STK[1] * d + ry}) rotate(-12) scale(${d * STK[2]})`}><StickerArt id={mk.s} /></g>}
  </g>
}

/** 입술 반짝: 아랫입술 가운데 조금 오른쪽 */
const gloss = (b: string, d: number) => { const [x, y, w, h] = FITS['l' + b]; return [x + w / 2 + d * 0.05, y + h * 0.7] }
const Gloss = ({ b, d }: { b: string; d: number }) => { const [x, y] = gloss(b, d); return <ellipse cx={x} cy={y} rx={d * 0.09} ry={d * 0.028} fill="#fff" opacity=".35" /> }

/** 고르는 칸 그림 */
export function MkThumb({ id }: { id: string }) {
  const c = mkColor(id), cat = mkCat(id).cat
  return <svg viewBox="-60 -60 120 120">
    {cat === 'l' && <><path d="M-46 0C-30-22-12-26 0-14 12-26 30-22 46 0 28 26 12 30 0 30-12 30-28 26-46 0Z" fill={c} /><path d="M-40 0C-20 6 20 6 40 0" stroke="#fff" strokeOpacity=".55" strokeWidth="4" fill="none" strokeLinecap="round" /><ellipse cx="10" cy="14" rx="10" ry="4" fill="#fff" opacity=".5" /></>}
    {cat === 'b' && <><circle r="50" fill="#ffe3d2" /><ellipse cx="-26" cy="14" rx="16" ry="10" fill={c} opacity=".8" /><ellipse cx="26" cy="14" rx="16" ry="10" fill={c} opacity=".8" /><path d="M-30-8a8 8 0 0 1 14 0M16-8a8 8 0 0 1 14 0" stroke="#9a6a5a" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M-8 26q8 7 16 0" stroke="#e06a7a" strokeWidth="4" fill="none" strokeLinecap="round" /></>}
    {cat === 'y' && <><path d="M-48 8C-30-34 30-34 48 8" fill={c} opacity=".85" /><path d="M-48 8C-26-14 26-14 48 8C26 30-26 30-48 8Z" fill="#fff" /><circle cy="8" r="17" fill="#8a5a3c" /><circle cy="8" r="8" fill="#3a2418" /><circle cx="6" cy="2" r="5" fill="#fff" /></>}
    {cat === 's' && <g transform="scale(.95)"><StickerArt id={id} /></g>}
  </svg>
}

/** 사진 찍을 때: 화장을 캔버스에 그린다 (가리개 그림에 색을 입혀서) */
export async function drawMakeup(g: CanvasRenderingContext2D, l: Look, k: number, sticker: (id: string, size: number) => Promise<CanvasImageSource>) {
  const b = bodyOf(l), mk = l.mk
  if (!mk || !FITS['o' + b]) return
  const [lx, ly, rx, ry, d] = FITS['o' + b], W = g.canvas.width, H = g.canvas.height
  if (mk.b) for (const [x, y] of [[lx - d * 0.1, ly + d * 0.5], [rx + d * 0.1, ry + d * 0.5]]) {
    g.save(); g.translate(x * k, y * k); g.scale(1, 0.22 / 0.34)
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, d * 0.34 * k), c = mkColor(mk.b)
    gr.addColorStop(0, c + 'bf'); gr.addColorStop(0.55, c + '6b'); gr.addColorStop(1, c + '00')
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, d * 0.34 * k, 0, Math.PI * 2); g.fill(); g.restore()
  }
  const tint = async (p: string, col: string, op: number) => {
    const im = new Image(); im.src = SRC + p + b + '.webp'; try { await im.decode() } catch { return }
    const [x, y, w, h] = FITS[p + b], c = document.createElement('canvas'); c.width = W; c.height = H
    const cg = c.getContext('2d')!; cg.drawImage(im, x * k, y * k, w * k, h * k); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = col; cg.fillRect(0, 0, W, H)
    g.save(); g.globalAlpha = op; g.globalCompositeOperation = 'multiply'; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = op * 0.55; g.drawImage(c, 0, 0); g.restore()
  }
  if (mk.y) await tint('y', mkColor(mk.y), 0.62)
  if (mk.l) {
    await tint('l', mkColor(mk.l), 0.7)
    g.save(); g.globalAlpha = 0.35; g.fillStyle = '#fff'; g.beginPath(); const [gx, gy] = gloss(b, d); g.ellipse(gx * k, gy * k, d * 0.09 * k, d * 0.03 * k, 0, 0, Math.PI * 2); g.fill(); g.restore()
  }
  if (mk.s) {
    const s = d * STK[2] * 110 * k, im = await sticker(mk.s, s)
    g.save(); g.translate((STK[0] * d + rx) * k, (STK[1] * d + ry) * k); g.rotate(-12 * Math.PI / 180); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore()
  }
}
