// 드레스 살롱 화장: 입술·눈 화장은 손가락으로 칠하고, 볼터치는 톡톡, 반짝이는 꾹 눌러 뿌리고, 스티커는 톡 붙인다.
// 칠한 것은 입술·눈두덩 가리개 안에만 보인다. 예전(판 5)에 한 번에 칠한 색(l·b·y·s)도 그대로 그린다.
// 손님 몸마다 입술·눈두덩 가리개(lt01·yt01 …)와 두 눈 자리(fit 'ot01' = [왼눈 x, y, 오른눈 x, y, 눈 사이])는 tools/salon-makeup.py 가 만든다.
// 스티커·아이콘은 여기서 그린 새 그림이다.
import { useId, type ReactNode } from 'react'
import type { Look, Mark } from '../core/types'
import FIT from './fit.json'

const FITS = FIT as unknown as Record<string, number[]>
const SRC = import.meta.env.BASE_URL + 'salon/'
const bodyOf = (l: Look) => (l.d ? 's' : 't') + String(l.g).padStart(2, '0')

export type MkCat = 'l' | 'b' | 'y' | 's' | 'g' | 'a'
/** 얼굴 스티커 자리: 오른쪽(보는 쪽) 눈에서 [옆, 아래, 크기] × 눈 사이 */
const STK = [0.0, 0.5, 0.0042]
export const MK: { cat: MkCat; name: [string, string]; list: [string, string][] }[] = [
  { cat: 'l', name: ['입술', 'Lips'], list: [['l1', '#ff4f86'], ['l2', '#e8344e'], ['l3', '#ff8a6b'], ['l4', '#b56cff'], ['l5', '#ff9ec8'], ['l6', '#d0215f']] },
  { cat: 'b', name: ['볼터치', 'Blush'], list: [['b1', '#ff7fa8'], ['b2', '#ff9a6b'], ['b3', '#ff5c7c'], ['b4', '#c89bff'], ['b5', '#ffb3c7']] },
  { cat: 'y', name: ['눈 화장', 'Eyeshadow'], list: [['y1', '#ff8fc8'], ['y2', '#a879ff'], ['y3', '#6fb8ff'], ['y4', '#f2bd3a'], ['y5', '#4fd1a8'], ['y6', '#ff9f62']] },
  { cat: 'g', name: ['반짝이', 'Glitter'], list: [['g1', '#ffd23f'], ['g2', '#ff8fc8'], ['g3', '#8fd3ff'], ['g4', '#ffffff']] },
  // 얼굴 스티커: 보호자가 준 그림 30개 (tools/salon-stickers.py → aNN.webp)
  { cat: 'a', name: ['얼굴 스티커', 'Face stickers'], list: Array.from({ length: 30 }, (_, i) => ['a' + String(i + 1).padStart(2, '0'), '#ff8fb1'] as [string, string]) },
  // 예전에 그린 스티커 (고르는 칸에는 없고, 예전 화장에 남은 것만 그린다)
  { cat: 's', name: ['얼굴 스티커', 'Face stickers'], list: [['s1', '#ff6f9e'], ['s2', '#ffd23f'], ['s3', '#ff9ad0'], ['s4', '#8fd3ff'], ['s5', '#b98bff'], ['s6', '#ffe27a'], ['s7', '#ff8a8a'], ['s8', '#ff7fb6']] },
]
export const mkColor = (id: string) => MK.flatMap((m) => m.list).find(([k]) => k === id)?.[1] ?? '#ff7fa8'
export const mkCat = (id: string) => MK.find((m) => m.list.some(([k]) => k === id))!

/** 손가락 화장 크기 (1번 손님 얼굴 틀): 입술·눈 붓 굵기, 볼터치 한 번의 반지름, 반짝이 한 알, 스티커 크기 */
export const PEN = { l: 12, y: 9, b: 25, g: 2.9, s: 0.21, a: 24 } // 스티커(s, a)는 처음보다 30% 작게
/** 1번 손님 얼굴 틀 ↔ 이 손님 얼굴 */
const faceOf = (l: Look) => { const [gx, gy, k] = FITS['g' + bodyOf(l)], [rx, ry] = FITS.gref; return { gx, gy, k, rx, ry } }
export const toRef = (l: Look, x: number, y: number) => { const f = faceOf(l); return [f.rx + (x - f.gx) / f.k, f.ry + (y - f.gy) / f.k] }
const refT = (l: Look) => { const f = faceOf(l); return `translate(${f.gx} ${f.gy}) scale(${f.k}) translate(${-f.rx} ${-f.ry})` }
/** 손가락 화장을 할 수 있는 곳 (이 손님 1000×1300 틀). 입술·눈은 가리개 둘레, 나머지는 얼굴 둘레 */
export function paintZone(cat: MkCat | 'x', l: Look): number[] {
  const b = bodyOf(l), [gx, gy, k] = FITS['g' + b], grow = (r: number[], m: number) => [r[0] - m, r[1] - m, r[2] + m * 2, r[3] + m * 2]
  switch (cat) {
    case 'l': case 'y': return grow(FITS[cat + b], 18)
    case 'b': return [gx - FACE[0] * k, gy + 8 * k, FACE[0] * 2 * k, 62 * k]
    case 's': case 'a': return [gx - FACE[0] * k, gy - 95 * k, FACE[0] * 2 * k, 170 * k]
    case 'g': return [gx - FACE[0] * k, gy - FACE[1] * k, FACE[0] * 2 * k, (FACE[1] + FACE[2]) * k]
    default: return [gx - 140, gy - 170, 280, 330]
  }
}
/** 얼굴 크기 (1번 손님 틀 단위, 눈 높이에서): [옆 반폭, 위(머리 꼭대기), 아래(턱 끝)] */
const FACE = [64, 118, 80]
/** 얼굴 안인가 (이 손님 틀 좌표). 볼터치·반짝이·스티커는 얼굴 안에만. m = 안쪽으로 더 들여야 하는 만큼 */
export function onFace(l: Look, x: number, y: number, m = 0): boolean {
  const [gx, gy, k] = FITS['g' + bodyOf(l)], cy = gy + (FACE[2] - FACE[1]) / 2 * k, rx = FACE[0] * k - m, ry = (FACE[1] + FACE[2]) / 2 * k - m
  return ((x - gx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1
}
/** 눈 위인가: 반짝이는 눈에는 안 뿌린다 */
export function onEye(l: Look, x: number, y: number): boolean {
  const [lx, ly, rx, ry, d] = FITS['o' + bodyOf(l)]
  return [[lx, ly], [rx, ry]].some(([ex, ey]) => ((x - ex) / (d * 0.36)) ** 2 + ((y - ey) / (d * 0.27)) ** 2 < 1)
}
/** 얼굴 가리개: 몸 그림의 살 부분을 턱 끝까지만. 볼터치·반짝이가 얼굴 밖(머리·목·바탕)으로 나가지 않게 */
const faceBox = (b: string) => { const [gx, gy, k] = FITS['g' + b]; return [gx - 110 * k, gy - 140 * k, 220 * k, (140 + FACE[2]) * k] }
const FaceMask = ({ id, b }: { id: string; b: string }) => { const [x, y, w, h] = faceBox(b), [bx, by, bw, bh] = FITS[b]; return <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h} style={{ maskType: 'alpha' }}><image href={SRC + b + '.webp'} x={bx} y={by} width={bw} height={bh} /></mask> }
/** 손가락으로 칠한 입술: [색 바꾸기(color), 곱하기] 진하기. 립스틱처럼 덮지 않고 입술 결이 비치는 틴트 느낌 */
const LIP = [0.55, 0.16]
/** 눈화장: [곱하기, 그냥] 진하기. 그냥 얹는 층을 줄여야 물감 칠처럼 안 보이고 눈두덩에 스민다 */
const EYE = [0.42, 0.1]
/** 붓 자국 가장자리 흐림 (얼굴 틀 단위) */
const SOFT = { l: 0.8, y: 2.2 }
/** 반짝이 한 알 (가운데 0,0) */
const GLINT = 'M0-1C.25-.25.25-.25 1 0 .25.25.25.25 0 1-.25.25-.25.25-1 0-.25-.25-.25-.25 0-1Z'
/** 볼터치: [곱하기, 그냥] 아무리 덧발라도 이만큼까지만 진해진다 (뭉친 얼룩이 안 되게).
 * 곱하기만 쓰면 어두운 피부에서 멍처럼 탁하고, 그냥만 얹으면 분필처럼 뜬다. 둘을 섞는다 */
const BLUSH: [number, string][] = [[0.5, 'multiply'], [0.3, 'normal']]
/** 반짝이 알마다 다른 진하기·크기 (고운 가루처럼) */
const glintA = (i: number) => 0.5 + ((i * 7) % 5) * 0.12
const glintS = (i: number) => 0.55 + ((i * 3) % 5) * 0.24
const glintColor = (c: string, i: number) => (i % 3 === 2 ? '#ffffff' : mkColor(c))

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
/** top: 스티커만 (머리카락 위). 아니면 나머지 (얼굴 위, 머리 아래. 반짝이도 얼굴 안에만) */
export function MakeupPic({ l, top }: { l: Look; top?: boolean }) {
  const id = 'mk' + useId().replace(/:/g, ''), b = bodyOf(l), mk = l.mk
  if (!mk || !FITS['o' + b]) return null
  const marks = mk.p ?? [], of = (c: string) => marks.filter((m) => m.c[0] === c), T = refT(l)
  // 손가락으로 칠한 입술·눈 화장: 가리개 안에만. 곱하기 한 번 + 그냥 한 번 (같은 붓 자국끼리는 겹쳐도 한 겹)
  const strokes = (c: 'l' | 'y') => {
    const list = of(c); if (!list.length) return null
    const [x, y, w, h] = FITS[c + b], st = { fill: 'none', strokeWidth: PEN[c], strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
    return <g key={'p' + c}>
      <filter id={id + 'f' + c} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={SOFT[c]} /></filter>
      <mask id={id + 'p' + c} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}><image href={SRC + c + b + '.webp'} x={x} y={y} width={w} height={h} /></mask>
      {/* 가리개는 층마다 따로 건다: 감싸는 무리에 걸면 그 안에서 섞이기(곱하기·색)가 얼굴이 아니라 빈 바탕과 섞여 그냥 색이 된다 */}
      {(c === 'l'
        ? [[LIP[0], 'color'], [LIP[1], 'multiply']] // 입술: 색만 바꾸고(입술의 밝기·결·입 선은 그대로), 곱하기를 조금 더해 또렷하게
        : [[EYE[0], 'multiply'], [EYE[1], 'normal']]
      ).map(([o, mode]) => <g key={mode} mask={`url(#${id}p${c})`} opacity={o as number} style={{ mixBlendMode: mode as 'color' }}><g transform={T} filter={`url(#${id}f${c})`} {...st}>{list.map(line)}</g></g>)}
    </g>
  }
  const dabs = of('b'), glits = of('g'), stks = of('s'), pics = of('a')
  if (top) return <g className="makeup">
    {stks.length > 0 && <g transform={T}>{stks.map((m, i) => <g key={i} transform={`translate(${m.p[0]} ${m.p[1]}) rotate(${-14 + (i % 3) * 10}) scale(${PEN.s})`}><StickerArt id={m.c} /></g>)}</g>}
    {pics.length > 0 && <g transform={T}>{pics.map((m, i) => <image key={i} href={SRC + m.c + '.webp'} x={-PEN.a / 2} y={-PEN.a / 2} width={PEN.a} height={PEN.a} transform={`translate(${m.p[0]} ${m.p[1]}) rotate(${-12 + (i % 3) * 10})`} />)}</g>}
  </g>
  const [lx, ly, rx, ry, d] = FITS['o' + b]
  const part = (k: string, col: string, op: number) => {
    const [x, y, w, h] = FITS[k + b]
    return <g key={k}>
      <mask id={id + k} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}><rect x={x} y={y} width={w} height={h} fill="black" /><image href={SRC + k + b + '.webp'} x={x} y={y} width={w} height={h} /></mask>
      {/* 곱하기로 한 번(입술·눈두덩의 그늘이 살아 있게), 그냥 한 번 더 얹어 색이 또렷하게 */}
      <rect x={x} y={y} width={w} height={h} fill={col} opacity={op} mask={`url(#${id + k})`} style={{ mixBlendMode: k === 'l' ? 'color' : 'multiply' }} />
      <rect x={x} y={y} width={w} height={h} fill={col} opacity={op * 0.25} mask={`url(#${id + k})`} style={{ mixBlendMode: 'multiply' }} />
    </g>
  }
  return <g className="makeup">
    {mk.b && <g>
      <defs><radialGradient id={id + 'bg'}><stop offset="0" stopColor={mkColor(mk.b)} stopOpacity=".5" /><stop offset=".55" stopColor={mkColor(mk.b)} stopOpacity=".25" /><stop offset="1" stopColor={mkColor(mk.b)} stopOpacity="0" /></radialGradient></defs>
      {[[lx - d * 0.1, ly + d * 0.5], [rx + d * 0.1, ry + d * 0.5]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={d * 0.34} ry={d * 0.22} fill={`url(#${id}bg)`} />)}
    </g>}
    {mk.y && part('y', mkColor(mk.y), EYE[0])}
    {mk.l && <>{part('l', mkColor(mk.l), LIP[0])}<Gloss b={b} d={d} /></>}
    {mk.s && <g transform={`translate(${STK[0] * d + rx} ${STK[1] * d + ry}) rotate(-12) scale(${d * STK[2]})`}><StickerArt id={mk.s} /></g>}
    {marks.length > 0 && <>
      {dabs.length > 0 && <>
        <defs>{[...new Set(dabs.map((m) => m.c))].map((c) => <radialGradient key={c} id={id + c}><stop offset="0" stopColor={mkColor(c)} stopOpacity=".42" /><stop offset=".35" stopColor={mkColor(c)} stopOpacity=".3" /><stop offset=".7" stopColor={mkColor(c)} stopOpacity=".08" /><stop offset="1" stopColor={mkColor(c)} stopOpacity="0" /></radialGradient>)}</defs>
        <FaceMask id={id + 'fm'} b={b} />
        {BLUSH.map(([o, mode]) => <g key={mode} mask={`url(#${id}fm)`} opacity={o} style={{ mixBlendMode: mode as 'multiply' }}><g transform={T}>{dabs.map((m, i) => <g key={i} fill={`url(#${id + m.c})`}>{pts(m).map(([x, y], j) => <circle key={j} cx={x} cy={y} r={PEN.b * (m.w ?? 1)} />)}</g>)}</g></g>)}
      </>}
      {strokes('y')}
      {strokes('l')}
    {glits.length > 0 && <g mask={`url(#${id}fg)`}><FaceMask id={id + 'fg'} b={b} /><g transform={T}>{glits.map((m, i) => <g key={i}>{pts(m).map(([x, y], j) => <path key={j} d={GLINT} fill={glintColor(m.c, j)} opacity={glintA(j)} transform={`translate(${x} ${y}) rotate(${(j * 37) % 90}) scale(${PEN.g * glintS(j)})`} />)}</g>)}</g></g>}
    </>}
  </g>
}
const pts = (m: Mark) => Array.from({ length: m.p.length >> 1 }, (_, i) => [m.p[i * 2], m.p[i * 2 + 1]])
const line = (m: Mark, i: number) => <polyline key={i} points={m.p.length === 2 ? `${m.p[0]},${m.p[1]} ${m.p[0] + 0.1},${m.p[1]}` : m.p.join(' ')} stroke={mkColor(m.c)} strokeWidth={PEN[m.c[0] as 'l' | 'y'] * (m.w ?? 1)} />
/** 붓 크기: 작게·보통·크게 (Mark.w 배수) */
export const SIZES = [0.55, 1, 1.7]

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
    {cat === 'a' && <image href={SRC + id + '.webp'} x="-52" y="-52" width="104" height="104" />}
    {cat === 'g' && <>{[[-22, -18, 20], [20, -4, 26], [-8, 26, 16], [30, 32, 10], [-36, 16, 9]].map(([x, y, r], i) => <path key={i} d={GLINT} fill={i % 2 ? '#fff' : c} stroke={i % 2 ? c : '#fff'} strokeWidth={2.5 / r} transform={`translate(${x} ${y}) scale(${r})`} />)}</>}
  </svg>
}

/** 지우개 칸 그림 */
export const EraserThumb = () => <svg viewBox="-60 -60 120 120"><g transform="rotate(-30)"><rect x="-44" y="-22" width="88" height="44" rx="16" fill="#ffd0dc" /><rect x="-44" y="-22" width="36" height="44" rx="16" fill="#8fd3ff" /><rect x="-20" y="-22" width="12" height="44" fill="#8fd3ff" /></g><path d="M-40 44q20-10 40 0t40 0" stroke="#ffb3c7" strokeWidth="5" fill="none" strokeLinecap="round" /></svg>

/** 사진 찍을 때: 화장을 캔버스에 그린다 (가리개 그림에 색을 입혀서) */
export async function drawMakeup(g: CanvasRenderingContext2D, l: Look, k: number, sticker: (id: string, size: number) => Promise<CanvasImageSource>, top = false) {
  const b = bodyOf(l), mk = l.mk
  if (!mk || !FITS['o' + b]) return
  if (top) return drawTop(g, l, k, sticker)
  const [lx, ly, rx, ry, d] = FITS['o' + b], W = g.canvas.width, H = g.canvas.height
  if (mk.b) for (const [x, y] of [[lx - d * 0.1, ly + d * 0.5], [rx + d * 0.1, ry + d * 0.5]]) {
    g.save(); g.translate(x * k, y * k); g.scale(1, 0.22 / 0.34)
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, d * 0.34 * k), c = mkColor(mk.b)
    gr.addColorStop(0, c + '80'); gr.addColorStop(0.55, c + '40'); gr.addColorStop(1, c + '00')
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, d * 0.34 * k, 0, Math.PI * 2); g.fill(); g.restore()
  }
  const tint = async (p: string, col: string, op: number) => {
    const im = new Image(); im.src = SRC + p + b + '.webp'; try { await im.decode() } catch { return }
    const [x, y, w, h] = FITS[p + b], c = document.createElement('canvas'); c.width = W; c.height = H
    const cg = c.getContext('2d')!; cg.drawImage(im, x * k, y * k, w * k, h * k); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = col; cg.fillRect(0, 0, W, H)
    g.save(); g.globalAlpha = op; g.globalCompositeOperation = p === 'l' ? 'color' : 'multiply'; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'multiply'; g.globalAlpha = op * 0.25; g.drawImage(c, 0, 0); g.restore()
  }
  if (mk.y) await tint('y', mkColor(mk.y), EYE[0])
  if (mk.l) {
    await tint('l', mkColor(mk.l), LIP[0])
    g.save(); g.globalAlpha = 0.35; g.fillStyle = '#fff'; g.beginPath(); const [gx, gy] = gloss(b, d); g.ellipse(gx * k, gy * k, d * 0.09 * k, d * 0.03 * k, 0, 0, Math.PI * 2); g.fill(); g.restore()
  }
  if (mk.s) {
    const s = d * STK[2] * 110 * k, im = await sticker(mk.s, s)
    g.save(); g.translate((STK[0] * d + rx) * k, (STK[1] * d + ry) * k); g.rotate(-12 * Math.PI / 180); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore()
  }
  // 손가락 화장: 얼굴 틀 → 이 손님 → 캔버스
  const marks = mk.p ?? []; if (!marks.length) return
  const f = faceOf(l), K = f.k * k, P = (x: number, y: number) => [(f.gx + (x - f.rx) * f.k) * k, (f.gy + (y - f.ry) * f.k) * k]
  const of = (c: string) => marks.filter((m) => m.c[0] === c)
  if (of('b').length) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cg = cv.getContext('2d')!
    for (const m of of('b')) for (const [x, y] of pts(m)) {
      const [X, Y] = P(x, y), r = PEN.b * (m.w ?? 1) * K, gr = cg.createRadialGradient(X, Y, 0, X, Y, r), c = mkColor(m.c)
      gr.addColorStop(0, c + '6b'); gr.addColorStop(0.35, c + '4d'); gr.addColorStop(0.7, c + '14'); gr.addColorStop(1, c + '00'); cg.fillStyle = gr; cg.beginPath(); cg.arc(X, Y, r, 0, Math.PI * 2); cg.fill()
    }
    await faceCut(cg, b, k)
    g.save(); for (const [o, mode] of BLUSH) { g.globalAlpha = o; g.globalCompositeOperation = mode === 'normal' ? 'source-over' : 'multiply'; g.drawImage(cv, 0, 0) } g.restore()
  }
  for (const c of ['y', 'l'] as const) {
    const list = of(c); if (!list.length) continue
    const im = new Image(); im.src = SRC + c + b + '.webp'; try { await im.decode() } catch { continue }
    const [x, y, w, h] = FITS[c + b], cv = document.createElement('canvas'); cv.width = W; cv.height = H
    const cg = cv.getContext('2d')!; cg.lineCap = cg.lineJoin = 'round'; cg.lineWidth = PEN[c] * K
    cg.filter = `blur(${SOFT[c] * K}px)` // 안 되는 브라우저는 그냥 지나간다
    for (const m of list) { cg.strokeStyle = mkColor(m.c); cg.lineWidth = PEN[c] * (m.w ?? 1) * K; cg.beginPath(); const q = pts(m); cg.moveTo(...(P(q[0][0], q[0][1]) as [number, number])); for (const [a, e] of q.length > 1 ? q : [[q[0][0] + 0.1, q[0][1]]]) cg.lineTo(...(P(a, e) as [number, number])); cg.stroke() }
    cg.filter = 'none'; cg.globalCompositeOperation = 'destination-in'; cg.drawImage(im, x * k, y * k, w * k, h * k)
    g.save()
    if (c === 'l') { g.globalAlpha = LIP[0]; g.globalCompositeOperation = 'color'; g.drawImage(cv, 0, 0); g.globalAlpha = LIP[1]; g.globalCompositeOperation = 'multiply'; g.drawImage(cv, 0, 0) }
    else { g.globalAlpha = EYE[0]; g.globalCompositeOperation = 'multiply'; g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = EYE[1]; g.drawImage(cv, 0, 0) }
    g.restore()
  }
  // 반짝이 (얼굴 안에만, 머리카락 아래)
  const gc = document.createElement('canvas'); gc.width = g.canvas.width; gc.height = g.canvas.height; const gg = gc.getContext('2d')!, glint = new Path2D(GLINT)
  for (const m of of('g')) pts(m).forEach(([x, y], j) => {
    const [X, Y] = P(x, y), s = PEN.g * glintS(j) * K
    gg.save(); gg.globalAlpha = glintA(j); gg.translate(X, Y); gg.rotate(((j * 37) % 90) * Math.PI / 180); gg.scale(s, s); gg.fillStyle = glintColor(m.c, j); gg.fill(glint); gg.restore()
  })
  if (of('g').length) { await faceCut(gg, b, k); g.drawImage(gc, 0, 0) }
}
/** 사진: 그린 것을 얼굴 가리개 안만 남긴다 */
async function faceCut(cg: CanvasRenderingContext2D, b: string, k: number) {
  const im = new Image(); im.src = SRC + b + '.webp'; try { await im.decode() } catch { return }
  const [x, y, w, h] = faceBox(b), [bx, by, bw, bh] = FITS[b]
  cg.save(); cg.globalCompositeOperation = 'destination-in'; cg.drawImage(im, bx * k, by * k, bw * k, bh * k); cg.restore()
  cg.clearRect(0, (y + h) * k, cg.canvas.width, cg.canvas.height); cg.clearRect(0, 0, cg.canvas.width, y * k); cg.clearRect(0, 0, x * k, cg.canvas.height); cg.clearRect((x + w) * k, 0, cg.canvas.width, cg.canvas.height)
}
/** 사진: 스티커 (머리카락 위) */
async function drawTop(g: CanvasRenderingContext2D, l: Look, k: number, sticker: (id: string, size: number) => Promise<CanvasImageSource>) {
  const marks = l.mk?.p ?? []; if (!marks.length) return
  const f = faceOf(l), K = f.k * k, P = (x: number, y: number) => [(f.gx + (x - f.rx) * f.k) * k, (f.gy + (y - f.ry) * f.k) * k]
  const of = (c: string) => marks.filter((m) => m.c[0] === c)
  for (const [i, m] of of('s').entries()) {
    const s = PEN.s * 110 * K, im = await sticker(m.c, s), [X, Y] = P(m.p[0], m.p[1])
    g.save(); g.translate(X, Y); g.rotate((-14 + (i % 3) * 10) * Math.PI / 180); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore()
  }
  for (const [i, m] of of('a').entries()) {
    const im = new Image(); im.src = SRC + m.c + '.webp'; try { await im.decode() } catch { continue }
    const S = PEN.a * K, r = Math.min(S / im.width, S / im.height), [X, Y] = P(m.p[0], m.p[1])
    g.save(); g.translate(X, Y); g.rotate((-12 + (i % 3) * 10) * Math.PI / 180); g.drawImage(im, -im.width * r / 2, -im.height * r / 2, im.width * r, im.height * r); g.restore()
  }
}
