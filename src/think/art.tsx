// 생각 놀이터 조각 그림과 집 단추 그림 (집 화면이 놀이터 전체를 내려받지 않게 따로 둔다)
import type { ReactNode } from 'react'

export type Tile = 'star' | 'flower' | 'heart' | 'moon'
/** 조각 그림 (100×100): 모양과 색이 함께 다르다 (색을 못 가려도 모양으로 안다) */
export const ART: Record<Tile, ReactNode> = {
  star: <path d="M50 10l12 25 27 4-20 19 5 27-24-13-24 13 5-27-20-19 27-4z" fill="#ffd166" stroke="#ffd166" strokeWidth="6" strokeLinejoin="round" />,
  flower: <>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="50" cy="27" rx="15" ry="19" fill="#ff9db5" transform={`rotate(${a} 50 50)`} />)}<circle cx="50" cy="50" r="13" fill="#fff3b0" /></>,
  heart: <path d="M50 86C20 64 8 46 8 32a20 20 0 0 1 42-6 20 20 0 0 1 42 6c0 14-12 32-42 54z" fill="#ff7b9c" />,
  moon: <path d="M62 12a38 38 0 1 0 26 58A32 32 0 0 1 62 12z" fill="#8fc8ff" />,
}
/** 집 위쪽 단추 그림: 별·꽃·별이 이어진 길 */
export const ThinkIcon = () => <svg viewBox="0 0 64 64"><path d="M4 46q28-14 56 0" fill="none" stroke="#e8d2a8" strokeWidth="10" strokeLinecap="round" /><g transform="translate(4 18) scale(.2)">{ART.star}</g><g transform="translate(22 12) scale(.2)">{ART.flower}</g><g transform="translate(40 18) scale(.2)">{ART.star}</g></svg>

/** 낱말 뒤에 받침에 맞는 조사를 붙인다: jo('연', '을', '를') → '연을', jo('사과', '이', '가') → '사과가' */
export const jo = (w: string, a: string, b: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 > 0 ? a : b) }
