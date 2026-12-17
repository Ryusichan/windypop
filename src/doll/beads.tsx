// 구슬 모양. 구슬 책상·인형 목·옷장이 같이 쓴다. 한 알은 반지름 10 안팎.
import type { ReactNode } from 'react'
import { hex, shade } from '../core/colors'
import { Deco } from './deco'

export const MAX_BEADS = 15
const shine = <ellipse cx="-3.5" cy="-4" rx="2.6" ry="1.9" fill="#fff" opacity=".8" />
const face = '#6b4a3a'
export const BEADS: Record<string, { name: [string, string]; c: string; art: (c: string) => ReactNode }> = {
  round: { name: ['동그란 구슬', 'A round bead'], c: 'pink', art: (c) => <><circle r="10" fill={hex(c)} /><path d="M-8 6A10 10 0 0 0 8 6 12 12 0 0 1-8 6Z" fill={shade(c, -0.14)} />{shine}</> },
  heart: { name: ['하트 구슬', 'A heart bead'], c: 'red', art: (c) => <Deco k="heart" c={c} s={1.05} /> },
  star: { name: ['별 구슬', 'A star bead'], c: 'butter', art: (c) => <><Deco k="star" c={c} s={1.05} /><circle cx="-2" cy="-2" r="1.6" fill="#fff" opacity=".8" /></> },
  flower: { name: ['꽃 구슬', 'A flower bead'], c: 'lavender', art: (c) => <Deco k="flower" c={c} s={1.1} /> },
  stripe: { name: ['줄무늬 구슬', 'A striped bead'], c: 'sky', art: (c) => <><circle r="10" fill="#fffaf5" /><path d="M-9.2-3.8A10 10 0 0 1-4-9.2V9.2A10 10 0 0 1-9.2 3.8ZM1-9.95A10 10 0 0 1 7-7.1V7.1A10 10 0 0 1 1 9.95Z" fill={hex(c)} />{shine}</> },
  dot: { name: ['물방울 구슬', 'A dotty bead'], c: 'mint', art: (c) => <><circle r="10" fill={hex(c)} />{[[-4, -3], [4, -4], [0, 3], [-6, 4], [6, 4], [1, -8]].map(([x, y]) => <circle key={x + ',' + y} cx={x} cy={y} r="1.9" fill="#fffaf5" />)}</> },
  cube: { name: ['네모 구슬', 'A square bead'], c: 'peach', art: (c) => <><rect x="-9" y="-9" width="18" height="18" rx="5" fill={hex(c)} /><rect x="-5" y="-5" width="10" height="10" rx="3" fill={shade(c, 0.4)} /></> },
  gem: { name: ['보석', 'A gem'], c: 'purple', art: (c) => <Deco k="gem" c={c} s={1.05} /> },
  smile: { name: ['웃는 구슬', 'A smiley bead'], c: 'butter', art: (c) => <><circle r="10" fill={hex(c)} /><circle cx="-3.4" cy="-1.5" r="1.4" fill={face} /><circle cx="3.4" cy="-1.5" r="1.4" fill={face} /><path d="M-3.5 2.5Q0 6 3.5 2.5" fill="none" stroke={face} strokeWidth="1.5" strokeLinecap="round" /></> },
  cat: { name: ['고양이 구슬', 'A kitty bead'], c: 'peach', art: (c) => <Deco k="cat" c={c} s={1.05} /> },
  bow: { name: ['리본 구슬', 'A ribbon bead'], c: 'pink', art: (c) => <Deco k="bow" c={c} s={1} /> },
  moon: { name: ['달 구슬', 'A moon bead'], c: 'butter', art: (c) => <Deco k="moon" c={c} s={0.95} /> },
  berry: { name: ['딸기 구슬', 'A strawberry bead'], c: 'red', art: (c) => <Deco k="berry" c={c} s={1} /> },
  pearl: { name: ['진주', 'A pearl'], c: 'white', art: (c) => <><circle r="8" fill={hex(c)} stroke={shade(c, -0.12)} strokeWidth="1.2" /><ellipse cx="-2.8" cy="-3" rx="2.2" ry="1.6" fill="#fff" /></> },
}
/** b 는 "모양:색" */
export const BeadArt = ({ b }: { b: string }) => { const [k, c] = b.split(':'); return <>{(BEADS[k] ?? BEADS.round).art(c || 'pink')}</> }
/** 인형 목에 거는 목걸이. c 는 "모양:색,모양:색…" */
export const Necklace = ({ c }: { c: string }) => {
  const l = c.split(',').filter(Boolean), n = l.length, s = Math.min(0.8, 6.2 / Math.max(1, n)), gap = Math.min(0.145, 0.96 / Math.max(1, n))
  return <><path d="M172 260A28 46 0 0 0 228 260" fill="none" stroke="#e8cfa8" strokeWidth="2.5" />{l.map((b, i) => { const a = Math.PI * (0.5 - (i - (n - 1) / 2) * gap); return <g key={i} transform={`translate(${200 + Math.cos(a) * 28} ${260 + Math.sin(a) * 46}) scale(${s})`}><BeadArt b={b} /></g> })}</>
}
