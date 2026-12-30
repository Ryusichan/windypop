// 생각 놀이터 조각 그림과 집 단추 그림 (집 화면이 놀이터 전체를 내려받지 않게 따로 둔다)
import type { ReactNode } from 'react'

export type Tile = 'star' | 'flower' | 'heart' | 'moon'
/** 조각 그림 (100×100): 모양과 색이 함께 다르다 (색을 못 가려도 모양으로 안다).
 * 장난감 조각처럼 보이게 아래에 두께(짙은 색)를 깔고, 위는 밝게 물들이고, 왼쪽 위에 빛을 얹는다 */
const toy = (shape: (fill: string, k: string) => ReactNode, side: string, top: [string, string], id: string, shine: ReactNode) => <>
  <defs><linearGradient id={'tk-' + id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top[0]} /><stop offset="1" stopColor={top[1]} /></linearGradient></defs>
  <g transform="translate(0 7)">{shape(side, 'a')}</g>
  <g transform="translate(0 -2)">{shape(`url(#tk-${id})`, 'b')}{shine}</g>
</>
const glint = (x: number, y: number, r = 0) => <ellipse cx={x} cy={y} rx="11" ry="5.5" fill="#fff" opacity=".55" transform={`rotate(${r} ${x} ${y})`} />
export const ART: Record<Tile, ReactNode> = {
  star: toy((f, k) => <path key={k} d="M50 10l12 25 27 4-20 19 5 27-24-13-24 13 5-27-20-19 27-4z" fill={f} stroke={f} strokeWidth="7" strokeLinejoin="round" />, '#e3a530', ['#ffe58f', '#ffc847'], 'star', glint(38, 36, -28)),
  flower: toy((f, k) => <g key={k}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="50" cy="27" rx="15.5" ry="19.5" fill={f} transform={`rotate(${a} 50 50)`} />)}</g>, '#e56f90', ['#ffbccd', '#ff8fae'], 'flower', <><circle cx="50" cy="52" r="13" fill="#f2c94c" /><circle cx="50" cy="50" r="13" fill="#fff3b0" />{glint(40, 22, -20)}</>),
  heart: toy((f, k) => <path key={k} d="M50 84C20 62 8 45 8 32a20 20 0 0 1 42-6 20 20 0 0 1 42 6c0 13-12 30-42 52z" fill={f} />, '#d9506f', ['#ff9db5', '#ff6f92'], 'heart', glint(28, 28, -30)),
  moon: toy((f, k) => <path key={k} d="M62 12a38 38 0 1 0 26 58A32 32 0 0 1 62 12z" fill={f} />, '#5f9fd8', ['#b5dcff', '#7fbdf5'], 'moon', glint(30, 40, -60)),
}
/** 집 위쪽 단추 그림: 별·꽃·별이 이어진 길 */
export const ThinkIcon = () => <svg viewBox="0 0 64 64"><path d="M4 46q28-14 56 0" fill="none" stroke="#e8d2a8" strokeWidth="10" strokeLinecap="round" /><g transform="translate(4 18) scale(.2)">{ART.star}</g><g transform="translate(22 12) scale(.2)">{ART.flower}</g><g transform="translate(40 18) scale(.2)">{ART.star}</g></svg>

/** 낱말 뒤에 받침에 맞는 조사를 붙인다: jo('연', '을', '를') → '연을', jo('사과', '이', '가') → '사과가' */
export const jo = (w: string, a: string, b: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 > 0 ? a : b) }

/** 색을 어둡게(f<1) 또는 밝게(f>1) 한다: 장난감 조각의 두께·빛에 쓴다 (#rrggbb 만) */
export const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1, 7), 16), ch = (s: number) => { const v = (n >> s) & 255; return Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)) }
  return '#' + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')
}
/** 장난감 조각 두께: 아래로 그림자를 겹쳐 도톰하게 (SVG 안에 한 번 넣고 filter="url(#toyk)"로 쓴다) */
export const ToyDefs = ({ id = 'toyk', dy = 4 }: { id?: string; dy?: number }) => <defs>
  <filter id={id} x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy={dy} stdDeviation="0" floodColor="#5a3a20" floodOpacity=".28" /><feDropShadow dx="0" dy={dy * 1.6} stdDeviation={dy * .7} floodColor="#5a3a20" floodOpacity=".18" /></filter>
  <linearGradient id={id + '-wood'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ecc898" /><stop offset="1" stopColor="#d8ad7c" /></linearGradient>
</defs>
