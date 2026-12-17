import type { ReactNode } from 'react'
import { hex, shade } from '../core/colors'

/** 작은 장식 그림. 가운데가 (0,0), 반지름 10 안팎. 얼굴 스티커·손톱·케이크·일기장이 함께 쓴다 */
export const DECO: Record<string, (c: string) => ReactNode> = {
  heart: (c) => <><path d="M0 9C-14-1-9-11-3-9-1-8 0-6 0-5 0-6 1-8 3-9 9-11 14-1 0 9Z" fill={c} /><ellipse cx="-5" cy="-4" rx="2" ry="1.5" fill="#fff" opacity=".7" /></>,
  star: (c) => <path d="M0-10 3-3.5 10-3 4.7 1.5 6.5 9 0 5-6.5 9-4.7 1.5-10-3-3-3.5Z" fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" />,
  flower: (c) => <>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-6" rx="4.2" ry="5" fill={c} transform={`rotate(${a})`} />)}<circle r="3.4" fill="#ffe08a" /></>,
  butterfly: (c) => <>{[1, -1].map((s) => <g key={s} transform={`scale(${s} 1)`}><ellipse cx="6" cy="-4" rx="6" ry="5" fill={c} transform="rotate(-25 6 -4)" /><ellipse cx="5" cy="4" rx="4.2" ry="4" fill={shade(c, 0.35)} /><circle cx="7" cy="-4.5" r="1.8" fill="#fff" opacity=".8" /></g>)}<rect x="-1.2" y="-6" width="2.4" height="13" rx="1.2" fill="#8a6252" /></>,
  gem: (c) => <><path d="M-6-7H6L10-2 0 10-10-2Z" fill={c} stroke={c} strokeWidth="1.5" strokeLinejoin="round" /><path d="M-6-7-3-2H3L6-7M-10-2H10M-3-2 0 10 3-2" fill="none" stroke="#fff" strokeWidth="1" opacity=".75" /></>,
  moon: (c) => <path d="M4-9A9.5 9.5 0 1 0 9 4 8 8 0 0 1 4-9Z" fill={c} />,
  rainbow: () => <>{['#ff8fa3', '#ffc078', '#ffe08a', '#9fe0c4', '#9fd6f7', '#c9b3f2'].map((c, i) => <path key={c} d={`M${-10 + i * 1.5} 6A${10 - i * 1.5} ${10 - i * 1.5} 0 0 1 ${10 - i * 1.5} 6`} fill="none" stroke={c} strokeWidth="1.8" />)}<circle cx="-7" cy="6" r="3.5" fill="#fff" /><circle cx="7" cy="6" r="3.5" fill="#fff" /></>,
  cat: (c) => <><path d="M-9 8C-11 0-10-9-8-9L-4-5H4L8-9C10-9 11 0 9 8-3 11 3 11-9 8Z" fill={c} /><circle cx="-4" cy="1" r="1.3" fill="#6b4a3a" /><circle cx="4" cy="1" r="1.3" fill="#6b4a3a" /><path d="M-2 4Q-1 5.5 0 4 1 5.5 2 4" fill="none" stroke="#6b4a3a" strokeWidth="1" strokeLinecap="round" /></>,
  bow: (c) => <><path d="M0 0C-4-8-11-7-11-5V5C-11 7-4 8 0 0 4-8 11-7 11-5V5C11 7 4 8 0 0Z" fill={c} /><circle r="3" fill={shade(c, -0.25)} /></>,
  sparkle: (c) => <path d="M0-10Q1.5-1.5 10 0 1.5 1.5 0 10-1.5 1.5-10 0-1.5-1.5 0-10Z" fill={c} />,
  berry: () => <><path d="M0 10C-9 5-9-5-5-6H5C9-5 9 5 0 10Z" fill="#f4566d" /><path d="M0-4C-3-3-6-4-7-7-3-6-2-8 0-9 2-8 3-6 7-7 6-4 3-3 0-4Z" fill="#7cc47f" />{[[-3, 0], [3, 0], [0, 3], [-1, 6.5]].map(([x, y]) => <ellipse key={x + ',' + y} cx={x} cy={y} rx=".7" ry="1" fill="#ffe08a" />)}</>,
  crown: (c) => <><path d="M-10 7V-5L-5 0 0-8 5 0 10-5V7Z" fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" /><circle cy="3" r="2" fill="#fff" /><circle cx="-6" cy="3" r="1.4" fill="#ff9fbc" /><circle cx="6" cy="3" r="1.4" fill="#9fd6f7" /></>,
  paw: (c) => <><ellipse cy="4" rx="6" ry="5" fill={c} />{[[-7, -2], [-2.6, -6], [2.6, -6], [7, -2]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="2.3" ry="3" fill={c} />)}</>,
}
export const DECO_NAMES: Record<string, [string, string]> = {
  heart: ['하트', 'A heart'], star: ['별', 'A star'], flower: ['꽃', 'A flower'], butterfly: ['나비', 'A butterfly'], gem: ['보석', 'A gem'], moon: ['달', 'The moon'], rainbow: ['무지개', 'A rainbow'], cat: ['고양이', 'A cat'], bow: ['리본', 'A ribbon'], sparkle: ['반짝이', 'Sparkle'], berry: ['딸기', 'A strawberry'], crown: ['왕관', 'A crown'], paw: ['발바닥', 'A paw'],
}
export const Deco = ({ k, c = 'pink', x = 0, y = 0, s = 1, r = 0 }: { k: string; c?: string; x?: number; y?: number; s?: number; r?: number }) =>
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{DECO[k]?.(hex(c))}</g>
/** 버튼 안에 넣는 장식 그림 */
export const DecoIcon = ({ k, c }: { k: string; c?: string }) => <svg viewBox="-13 -13 26 26"><Deco k={k} c={c} /></svg>
