import { memo } from 'react'
import type { Doll as D, Stroke } from '../core/types'
import { shade } from '../core/colors'
import { Deco } from './deco'
import { HAIR, hairInk } from './hair'
import { WEAR } from './wardrobe'

export const FACE = 'M118 162C118 98 282 98 282 162 282 216 250 250 200 250S118 216 118 162Z'
export const LIPS = 'M182 219Q191 214 200 218 209 214 218 219 213 235 200 235 187 235 182 219Z'
/** 눈두덩: 눈 위에서 눈썹까지 */
export const LIDS = 'M136 186C134 154 190 150 188 186ZM212 186C210 150 266 154 264 186Z'
/** 머리는 몸보다 크게 그린다 (턱 아래를 붙잡고 키운다). 화장 좌표는 키우기 전 값이다 */
export const HEAD = 1.27, CHIN = 246
export const toFace = (x: number, y: number) => [200 + (x - 200) / HEAD, CHIN + (y - CHIN) / HEAD]
const EYES = [[162, 182], [238, 182]]

/** 자세: 왼팔 각도, 오른팔 각도, 몸 기울기 */
export const POSES: Record<string, [number, number, number]> = { stand: [16, -16, 0], wave: [16, -148, 2], hooray: [146, -146, 0], twirl: [70, -70, -4], shy: [-24, 24, 3], point: [40, -108, -3] }

const each = (s: Stroke) => Array.from({ length: s.p.length / 2 }, (_, i) => [s.p[i * 2], s.p[i * 2 + 1]])
const Blush = ({ s }: { s: Stroke }) => <>{each(s).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={s.w} fill={`url(#bl${s.c.slice(1)})`} />)}</>
const Glitter = ({ s }: { s: Stroke }) => <>{each(s).map(([x, y], i) => {
  const a = i * 2.4, r = (i % 3) * 4
  return <Deco key={i} k={i % 2 ? 'sparkle' : 'star'} c={['#fff6c9', s.c, '#ffffff'][i % 3]} x={x + Math.cos(a) * r} y={y + Math.sin(a) * r} s={0.22 + (i % 4) * 0.08} r={i * 40} />
})}</>
export const line = (p: number[]) => (p.length === 2 ? `M${p[0]} ${p[1]}h.01` : 'M' + p.join(' '))
const Paint = ({ s, o = 1 }: { s: Stroke; o?: number }) => <path d={line(s.p)} fill="none" stroke={s.c} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />

const BIG = `translate(${200 - 200 * HEAD} ${CHIN - CHIN * HEAD}) scale(${HEAD})`
export type Mood = 'open' | 'closed' | 'joy' | 'eat'
function Eyes({ d, mood }: { d: D; mood: Mood }) {
  if (mood === 'closed' || mood === 'joy') return <>{EYES.map(([x, y]) => <path key={x} d={mood === 'closed' ? `M${x - 17} ${y + 2}Q${x} ${y + 16} ${x + 17} ${y + 2}` : `M${x - 16} ${y + 8}Q${x} ${y - 14} ${x + 16} ${y + 8}`} fill="none" stroke="#5b3d33" strokeWidth="5.5" strokeLinecap="round" />)}</>
  const ry = [21, 19, 17][d.eyes] ?? 20, rx = [16, 15.5, 17][d.eyes] ?? 16
  return <g className="blink">{EYES.map(([x, y], i) => {
    const o = i ? 1 : -1
    return <g key={x}>
      <ellipse cx={x} cy={y} rx={rx + 2.5} ry={ry + 1} fill="#fff" />
      <ellipse cx={x} cy={y + 1} rx={rx - 1} ry={ry - 1} fill={d.eyeColor} />
      <path d={`M${x - rx + 1} ${y + 1}A${rx - 1} ${ry - 1} 0 0 1 ${x + rx - 1} ${y + 1}Q${x} ${y - 4} ${x - rx + 1} ${y + 1}Z`} fill={shade(d.eyeColor, -0.45)} />
      <ellipse cx={x} cy={y + 2} rx="7" ry="9" fill="#3b2730" />
      <ellipse cx={x} cy={y + ry - 7} rx="8" ry="4.5" fill="#fff" opacity=".35" />
      <circle cx={x + 5} cy={y - 8} r="5.5" fill="#fff" /><circle cx={x - 6} cy={y + 8} r="2.8" fill="#fff" />
      <path d={`M${x - rx - 2} ${y - 4}Q${x} ${y - ry - 11} ${x + rx + 2} ${y - 4}`} fill="none" stroke="#5b3d33" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x + o * (rx + 1)} ${y - 6}l${o * 8} -5M${x + o * (rx - 3)} ${y - 13}l${o * 6} -6`} stroke="#5b3d33" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  })}</g>
}

function Arm({ d, left, angle }: { d: D; left?: boolean; angle: number }) {
  const body = d.wear.dress ?? d.wear.top, held = left ? d.wear.bag : d.wear.hand, w = body && WEAR[body.id]
  return <g transform={`translate(${left ? 164 : 236} 284) rotate(${angle})`}>
    <path d="M0 0V92" stroke={d.skin} strokeWidth="21" strokeLinecap="round" />
    {held && <g transform={`translate(0 100) rotate(${-angle})`}>{WEAR[held.id]?.draw(held.c)}</g>}
    <circle cy="97" r="12.5" fill={d.skin} />
    {d.nails.map((n, i) => n.c && i < 4 && <circle key={i} cx={-7.5 + i * 5} cy={107 - Math.abs(i - 1.5) * 1.5} r="2.2" fill={n.c} />)}
    {w?.sleeve?.(body!.c)}
  </g>
}

/** 색 번짐·무지개·칠하는 범위. 인형을 그리는 svg 마다 한 번 넣는다 */
function Defs({ d }: { d: D }) {
  const blush = [...new Set(d.makeup.filter((s) => s.t === 'blush').map((s) => s.c))]
  const bands = ['#ff8fb0', '#ffb48a', '#ffe08a', '#9fe0c4', '#8fcdf5', '#c0a6f0']
  return <defs>
    <linearGradient id="rainbow" x1="0" x2="1">{bands.map((c, i) => <stop key={c} offset={i / 5} stopColor={c} />)}</linearGradient>
    <linearGradient id="rainbowBack" x1="0" x2="0" y1="0" y2="1">{bands.map((c, i) => <stop key={c} offset={i / 5} stopColor={shade(c, -0.1)} />)}</linearGradient>
    {blush.map((c) => <radialGradient key={c} id={'bl' + c.slice(1)}><stop offset="0" stopColor={c} stopOpacity=".15" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>)}
    {/* 볼록하게: 왼쪽 위 가장자리는 빛, 오른쪽 아래 가장자리는 그늘. 모든 부품에 따로 씌운다 */}
    <filter id="puff" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
      <feOffset in="b" dx="-7" dy="-9" result="o1" /><feComposite in="SourceAlpha" in2="o1" operator="arithmetic" k2="1" k3="-1" result="s" />
      <feFlood floodColor="#6b2f45" floodOpacity=".3" /><feComposite in2="s" operator="in" result="sh" />
      <feOffset in="b" dx="5" dy="6" result="o2" /><feComposite in="SourceAlpha" in2="o2" operator="arithmetic" k2="1" k3="-1" result="h" />
      <feFlood floodColor="#fff" floodOpacity=".55" /><feComposite in2="h" operator="in" result="hi" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="sh" /><feMergeNode in="hi" /></feMerge>
    </filter>
    <clipPath id="cFace"><path d={FACE} /></clipPath><clipPath id="cLips"><path d={LIPS} /></clipPath><clipPath id="cLids"><path d={LIDS} /></clipPath>
  </defs>
}

/** 인형 그림 (400×640). svg 안에 넣어 쓴다 */
export const DollArt = memo(function DollArt({ d, mood = 'open' }: { d: D; mood?: Mood }) {
  const w = d.wear, ink = hairInk(d.hair.c), hair = HAIR[d.hair.id] ?? HAIR.long, dark = shade(d.skin, -0.16)
  const put = (k: keyof typeof w) => { const it = w[k]; return it && <g filter="url(#puff)">{WEAR[it.id]?.draw(it.c)}</g> }
  const full = w.dress && WEAR[w.dress.id], [la, ra, tilt] = POSES[d.pose] ?? POSES.stand
  const of = (t: string) => d.makeup.filter((s) => s.t === t)
  return <><Defs d={d} /><g transform={`rotate(${tilt} 200 600)`}>
    {put('wings')}
    <g transform={BIG} filter="url(#puff)">{w.dress && full?.hood?.(w.dress.c)}{hair.back(ink)}</g>
    {/* 다리 */}
    {!full?.noLegs && <><g filter="url(#puff)">
      {[180, 220].map((x) => <path key={x} d={`M${x} 366V584`} stroke={d.skin} strokeWidth="25" strokeLinecap="round" />)}
      {[178, 222].map((x) => <ellipse key={x} cx={x} cy="594" rx="17" ry="11" fill={d.skin} />)}
      </g>{put('socks')}{put('shoes')}
    </>}
    {/* 몸과 속옷 */}
    <path filter="url(#puff)" d="M186 236H214V262Q240 264 242 284 234 310 236 350 238 376 234 384H166Q162 376 164 350 166 310 158 284 160 264 186 262Z" fill={d.skin} />
    <path d="M186 248Q200 262 214 248V256Q200 268 186 256Z" fill={dark} opacity=".5" />
    <path d="M176 270Q200 296 224 270L234 290Q234 320 235 350L236 384Q218 392 200 388 182 392 164 384L165 350Q166 320 166 290Z" fill="#fff" />
    {!w.dress && <>{put('bottom')}{put('top')}{w.bottom?.id === 'overall' && put('bottom')}</>}
    {put('dress')}
    {put('neck')}
    <g filter="url(#puff)"><Arm d={d} left angle={la} /></g><g filter="url(#puff)"><Arm d={d} angle={ra} /></g>
    {/* 얼굴 */}
    <g transform={BIG}>
    <g filter="url(#puff)">{[118, 282].map((x) => <g key={x}><circle cx={x} cy="182" r="14" fill={d.skin} /><circle cx={x} cy="182" r="7" fill={dark} opacity=".45" /></g>)}
    <path d={FACE} fill={d.skin} /></g>
    {[140, 260].map((x) => <ellipse key={x} cx={x} cy="212" rx="15" ry="9" fill="#ff9d94" opacity=".28" />)}
    <g clipPath="url(#cFace)">{of('blush').map((s, i) => <Blush key={i} s={s} />)}</g>
    <g clipPath="url(#cLids)">{of('lid').map((s, i) => <Paint key={i} s={s} o={0.75} />)}</g>
    <Eyes d={d} mood={mood} />
    <path d="M195 203q5 5 10 0" fill="none" stroke={shade(d.skin, -0.32)} strokeWidth="3.5" strokeLinecap="round" />
    {mood === 'eat' ? <ellipse className="chew" cx="200" cy="227" rx="11" ry="10" fill="#c9525f" /> : <>
      <path d={LIPS} fill={shade(d.skin, -0.1)} /><path d={LIPS} fill="#f08a8a" opacity=".4" />
      <g clipPath="url(#cLips)">{of('lip').map((s, i) => <Paint key={i} s={s} o={0.9} />)}</g>
      <path d="M180 218Q188 227 200 225 212 227 220 218" fill="none" stroke="#a5484f" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
      <ellipse cx="196" cy="230" rx="5" ry="1.5" fill="#fff" opacity=".6" />
    </>}
    <g clipPath="url(#cFace)">{of('art').map((s, i) => <Paint key={i} s={s} />)}{of('glitter').map((s, i) => <Glitter key={i} s={s} />)}</g>
    {d.stickers.map((s, i) => <Deco key={i} k={s.k} x={s.x} y={s.y} c={s.c} s={s.s} r={s.r} />)}
    <g filter="url(#puff)">{hair.front(ink)}{hair.over?.(ink)}</g>
    {put('ear')}
    {/* 눈썹은 앞머리 위로 비쳐 보인다 */}
    {[[146, -6], [222, 6]].map(([x, r]) => <path key={x} d={`M${x} 152q16-9 32 0`} transform={`rotate(${r} ${x + 16} 150)`} fill="none" stroke={d.hair.c === 'rainbow' ? '#a7848a' : shade(ink.f, -0.35)} strokeWidth="4.5" strokeLinecap="round" opacity=".8" />)}
    {put('hat')}
    </g>
  </g></>
})

export const DollSvg = ({ d, box = '-20 -100 440 730', mood, className }: { d: D; box?: string; mood?: Mood; className?: string }) => <svg viewBox={box} className={className}><DollArt d={d} mood={mood} /></svg>
export const faceBox = '40 -50 320 320'

export const SKINS = ['#ffe9d9', '#ffdfc9', '#f8cda8', '#e5ac80', '#c98d66', '#93603f']
export const EYE_COLORS = ['#7a4a32', '#4a3426', '#4f86b8', '#5c9a6b', '#9a6fc0', '#d27a94']
