import type { ReactNode } from 'react'
import { shade } from '../core/colors'

export const HAIR_COLORS: Record<string, string> = {
  black: '#4a3f4d', brown: '#8a5a3c', gold: '#f3c766', pink: '#ff9fc0', purple: '#a98be0', rainbow: 'url(#rainbow)', red: '#d9694f', blue: '#7fb2ea', mint: '#8ed8c0', silver: '#cfd0e2',
}
export const HAIR_COLOR_NAMES: Record<string, [string, string]> = {
  black: ['까만 머리', 'Black hair'], brown: ['갈색 머리', 'Brown hair'], gold: ['금빛 머리', 'Golden hair'], pink: ['분홍 머리', 'Pink hair'], purple: ['보라 머리', 'Purple hair'], rainbow: ['무지개 머리', 'Rainbow hair'], red: ['붉은 머리', 'Red hair'], blue: ['파란 머리', 'Blue hair'], mint: ['민트 머리', 'Mint hair'], silver: ['은빛 머리', 'Silver hair'],
}
interface Ink { f: string; back: string; line: string }
/** 머리 색, 안쪽(뒤쪽) 색, 결 색 */
export const hairInk = (c: string): Ink => {
  const f = HAIR_COLORS[c] ?? c
  return c === 'rainbow' ? { f, back: 'url(#rainbowBack)', line: '#ffffff' } : { f, back: shade(f, -0.2), line: shade(f, -0.3) }
}

interface Style { name: [string, string]; back: (k: Ink) => ReactNode; front: (k: Ink) => ReactNode; over?: (k: Ink) => ReactNode }

const CAP = 'M110 180C98 92 148 60 200 60 252 60 302 92 290 180'
const bangs = {
  full: `${CAP}C285 170 279 160 275 147Q262 154 248 143 232 154 214 144 198 154 181 144 165 154 150 143 138 154 125 147C121 160 115 170 110 180Z`,
  side: `${CAP}C286 152 272 130 243 113 214 137 164 143 133 139 121 151 114 164 110 180Z`,
  center: `${CAP}C286 156 244 142 203 98 160 142 114 156 110 180Z`,
  swoop: `${CAP}C288 150 268 136 236 138 190 141 160 124 150 108 140 130 116 150 110 180Z`,
}
const Front = ({ d, k }: { d: string; k: Ink }) => <><path d={d} fill={k.f} /><path d="M140 92Q196 62 258 92 200 78 140 92Z" fill="#fff" opacity=".38" /></>
/** 뒤통수 (모든 머리의 바탕) */
const Skull = ({ k, y = 190 }: { k: Ink; y?: number }) => <path d={`M106 ${y}C92 84 146 56 200 56 254 56 308 84 294 ${y}Q288 ${y + 22} 262 ${y + 16}H138Q112 ${y + 22} 106 ${y}Z`} fill={k.back} />
const both = (n: ReactNode) => <>{n}<g transform="matrix(-1 0 0 1 400 0)">{n}</g></>
const strands = (k: Ink, ds: string[]) => ds.map((d) => <path key={d} d={d} fill="none" stroke={k.line} strokeWidth="3" strokeLinecap="round" opacity=".35" />)

export const HAIR: Record<string, Style> = {
  long: {
    name: ['긴 머리', 'Long hair'],
    back: (k) => <><path d="M106 170C92 84 146 56 200 56 254 56 308 84 294 170 300 240 310 310 298 366Q280 380 262 368 200 380 138 368 120 380 102 366C90 310 100 240 106 170Z" fill={k.back} />{strands(k, ['M122 250Q116 310 122 356', 'M278 250Q284 310 278 356'])}</>,
    front: (k) => <Front d={bangs.full} k={k} />,
  },
  wavy: {
    name: ['구불구불 머리', 'Wavy hair'],
    back: (k) => <><path d="M106 170C92 84 146 56 200 56 254 56 308 84 294 170C296 196 318 210 308 236 300 256 324 274 314 302 306 324 324 344 308 366 292 388 270 372 262 384 240 398 224 380 200 386 176 380 160 398 138 384 130 372 108 388 92 366 76 344 94 324 86 302 76 274 100 256 92 236 82 210 104 196 106 170Z" fill={k.back} />{strands(k, ['M112 240Q104 270 116 300 104 330 116 358', 'M288 240Q296 270 284 300 296 330 284 358'])}</>,
    front: (k) => <Front d={bangs.side} k={k} />,
  },
  bob: {
    name: ['단발머리', 'A bob cut'],
    back: (k) => <path d="M106 170C92 84 146 56 200 56 254 56 308 84 294 170 302 206 308 236 298 258 284 274 262 264 254 250L146 250C138 264 116 274 102 258 92 236 98 206 106 170Z" fill={k.back} />,
    front: (k) => <><Front d={bangs.full} k={k} />{both(<path d="M110 168C102 200 98 232 106 250 118 258 130 246 128 232 120 212 118 190 124 150Z" fill={k.f} />)}</>,
  },
  twin: {
    name: ['양갈래 머리', 'Twin tails'],
    back: (k) => <><Skull k={k} y={206} />{both(<><path d="M116 116C64 92 34 150 42 214 46 262 60 300 78 306 90 296 84 280 94 262 108 232 122 190 126 150Z" fill={k.f} />{strands(k, ['M96 130Q62 170 68 262', 'M110 144Q86 190 82 240'])}</>)}</>,
    front: (k) => <><Front d={bangs.full} k={k} />{both(<g transform="translate(114 122) rotate(-25) scale(1.7)"><path d="M0 0C-4-8-11-7-11-5V5C-11 7-4 8 0 0 4-8 11-7 11-5V5C11 7 4 8 0 0Z" fill="#ff7f9f" /><circle r="3" fill="#f0567c" /></g>)}</>,
  },
  pony: {
    name: ['말총머리', 'A ponytail'],
    back: (k) => <><path d="M200 66C236 6 336 26 346 124 352 206 336 262 306 284 296 276 304 258 298 236 288 186 262 132 222 100Z" fill={k.f} />{strands(k, ['M250 66Q322 100 318 232', 'M240 84Q296 130 304 200'])}<Skull k={k} y={204} /></>,
    front: (k) => <><Front d={bangs.swoop} k={k} /><ellipse cx="226" cy="64" rx="18" ry="10" fill="#8fd0f5" transform="rotate(14 226 64)" /></>,
  },
  braid: {
    name: ['땋은 머리', 'Braids'],
    back: (k) => <Skull k={k} y={214} />,
    front: (k) => <Front d={bangs.center} k={k} />,
    over: (k) => both(<>{[0, 1, 2, 3, 4].map((i) => <g key={i}><ellipse cx={121 - i * 2} cy={226 + i * 23} rx={19 - i * 1.6} ry="16" fill={k.f} /><path d={`M${108 - i * 2} ${220 + i * 23}q13 14 26 0`} fill="none" stroke={k.line} strokeWidth="3" strokeLinecap="round" opacity=".4" /></g>)}<path d="M106 336q6 24 4 30 8-4 14 0-1-12 0-30z" fill={k.f} /><circle cx="113" cy="336" r="8" fill="#ffd166" /></>),
  },
  bun: {
    name: ['만두 머리', 'Two buns'],
    back: (k) => <>{both(<><circle cx="126" cy="80" r="34" fill={k.f} /><path d="M108 78a18 18 0 1 1 18 20" fill="none" stroke={k.line} strokeWidth="4" strokeLinecap="round" opacity=".4" /></>)}<Skull k={k} y={204} /></>,
    front: (k) => <><Front d={bangs.full} k={k} />{both(<ellipse cx="145" cy="98" rx="17" ry="7" fill="#ff8fa9" transform="rotate(-42 145 98)" />)}</>,
  },
  short: {
    name: ['짧은 머리', 'Short hair'],
    back: (k) => <Skull k={k} y={212} />,
    front: (k) => <><Front d={bangs.swoop} k={k} /><path d="M196 62C190 40 206 34 214 40 208 46 210 54 216 60Z" fill={k.f} />{both(<path d="M110 168C104 190 106 210 114 220 122 208 122 190 124 158Z" fill={k.f} />)}</>,
  },
  puff: {
    name: ['방울 머리', 'Puffs'],
    back: (k) => <>{both(<>{[[92, 92, 34], [66, 112, 26], [72, 72, 26], [104, 62, 24], [86, 130, 24]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={k.f} />)}</>)}<Skull k={k} y={200} /></>,
    front: (k) => <><path d={`${CAP}C284 150 262 124 200 122 138 124 116 150 110 180Z`} fill={k.f} /><path d="M140 92Q196 66 258 92 200 80 140 92Z" fill="#fff" opacity=".25" />{both(<ellipse cx="121" cy="108" rx="8" ry="17" fill="#ffd166" transform="rotate(32 121 108)" />)}</>,
  },
  curly: {
    name: ['뽀글뽀글 머리', 'Curly hair'],
    back: (k) => <>{[[200, 74, 46], [146, 84, 44], [254, 84, 44], [108, 122, 40], [292, 122, 40], [92, 172, 38], [308, 172, 38], [98, 222, 34], [302, 222, 34], [124, 252, 26], [276, 252, 26]].map(([x, y, r]) => <circle key={x + ',' + y} cx={x} cy={y} r={r} fill={k.back} />)}<rect x="110" y="90" width="180" height="140" fill={k.back} /></>,
    front: (k) => <>{[[134, 122, 24], [160, 106, 27], [196, 100, 29], [234, 104, 28], [264, 122, 25], [118, 148, 19], [282, 148, 19]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={k.f} />)}<path d="M150 88Q200 66 250 88 200 80 150 88Z" fill="#fff" opacity=".3" /></>,
  },
}
