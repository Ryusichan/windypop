import type { ReactNode } from 'react'
import { KINDS } from './PetModel'

/** 동물 얼굴 그림 (고르는 단추, 스티커, 사진첩) */
export const PetFace = ({ id, shut }: { id: string; shut?: boolean }): ReactNode => {
  const k = KINDS[id] ?? KINDS.choco, line = '#5b3d33'
  return <svg viewBox="0 0 100 100">
    {k.ear === 'bunny' && [0, 1].map((i) => <g key={i} transform={`rotate(${i ? 10 : -10} 50 40)`}><ellipse cx={i ? 64 : 36} cy="20" rx="10" ry="24" fill={k.fur} /><ellipse cx={i ? 64 : 36} cy="22" rx="5" ry="17" fill={k.dark} /></g>)}
    {k.ear === 'fox' && [0, 1].map((i) => <g key={i} transform={i ? 'matrix(-1 0 0 1 100 0)' : undefined}><path d="M14 46 16 10Q17 5 22 8L48 28Z" fill={k.fur} stroke={k.fur} strokeWidth="4" strokeLinejoin="round" /><path d="M15 24 16 10Q17 5 22 8L30 14Z" fill={k.dark} stroke={k.dark} strokeWidth="3" strokeLinejoin="round" /><path d="M22 34 23 20 34 28Z" fill="#fff5ea" /></g>)}
    {k.ear === 'unicorn' && <><path d="M50 2 58 30H42Z" fill="#e8b46a" stroke="#e8b46a" strokeWidth="3" strokeLinejoin="round" /><path d="M45 20h10M44 25h12" stroke="#f6d49c" strokeWidth="2.500" strokeLinecap="round" />{[0, 1].map((i) => <path key={i} transform={i ? 'matrix(-1 0 0 1 100 0)' : undefined} d="M22 40 24 18Q30 20 36 30Z" fill={k.fur} stroke={k.fur} strokeWidth="4" strokeLinejoin="round" />)}</>}
    {k.ear === 'lop' && [0, 1].map((i) => <ellipse key={i} cx={i ? 85 : 15} cy="56" rx="11" ry="25" fill={k.dark} transform={`rotate(${i ? -8 : 8} ${i ? 85 : 15} 40)`} />)}
    {k.ear === 'bunny' || k.ear === 'fox' || k.ear === 'lop' || k.ear === 'unicorn' ? null : k.ear === 'flop' ? [0, 1].map((i) => <ellipse key={i} cx={i ? 84 : 16} cy="48" rx="11" ry="22" fill={k.dark} transform={`rotate(${i ? -12 : 12} ${i ? 84 : 16} 40)`} />)
      : [0, 1].map((i) => <g key={i} transform={i ? 'matrix(-1 0 0 1 100 0)' : undefined}><path d="M16 42 18 12Q19 7 24 10L46 26Z" fill={k.fur} stroke={k.fur} strokeWidth="4" strokeLinejoin="round" /><path d="M23 32 24 18 36 27Z" fill="#ffb9c4" stroke="#ffb9c4" strokeWidth="3" strokeLinejoin="round" /></g>)}
    {k.fluffy && [15.5, 13].map((r) => [[16, 46], [84, 46], [22, 70], [78, 70], [34, 24], [50, 18], [66, 24], [50, 84]].map(([x, y]) => <circle key={x + '.' + y + r} cx={x} cy={y} r={r} fill={r > 14 ? '#eadbd0' : k.fur} />))}
    <ellipse cx="50" cy="53" rx="38" ry="34" fill={k.fur} />
    {k.patch && [0, 1].map((i) => <path key={i} transform={i ? 'matrix(-1 0 0 1 100 0)' : undefined} d="M14 50Q16 26 44 22 46 40 40 58 26 66 14 50Z" fill={k.patch} />)}
    {k.ear === 'unicorn' && <path d="M20 40Q30 14 62 18 50 26 46 40 38 30 30 44Z" fill={k.dark} />}
    {k.ear === 'fox' && <path d="M50 50Q66 48 84 62 70 86 50 86T16 62Q34 48 50 50Z" fill={k.soft} />}
    {k.mask && <path d="M50 44Q70 46 74 66 66 86 50 86T26 66Q30 46 50 44Z" fill={k.soft} />}
    {!k.cat && k.ear === 'flop' && k.glb == null && <path d="M50 22Q58 34 55 50H45Q42 34 50 22Z" fill={k.soft} />}
    {k.stripes && [40, 50, 60].map((x) => <path key={x} d={`M${x} 22v9`} stroke={k.dark} strokeWidth="5" strokeLinecap="round" />)}
    <ellipse cx="50" cy="66" rx="17" ry="12.500" fill={k.soft} />
    {[32, 68].map((x) => shut ? <path key={x} d={`M${x - 6} 53q6-7 12 0`} fill="none" stroke={line} strokeWidth="3.500" strokeLinecap="round" /> : <g key={x}><ellipse cx={x} cy="52" rx="6" ry="7" fill="#3a2a26" /><circle cx={x + 2} cy="49" r="2.200" fill="#fff" /></g>)}
    {[22, 78].map((x) => <ellipse key={x} cx={x} cy="64" rx="6" ry="4" fill="#ff9fa6" opacity=".75" />)}
    <ellipse cx="50" cy="60" rx={k.cat ? 3.5 : 5.5} ry={k.cat ? 2.6 : 4} fill={k.cat ? '#f08a9c' : '#4a3430'} />
    <path d="M42 67q4 5 8 0 4 5 8 0" fill="none" stroke={line} strokeWidth="2.800" strokeLinecap="round" />
    {k.cat && [[12, 60, 24, 62], [12, 70, 24, 68], [88, 60, 76, 62], [88, 70, 76, 68]].map((l, i) => <path key={i} d={`M${l[0]} ${l[1]}L${l[2]} ${l[3]}`} stroke="#fff" strokeWidth="2.200" strokeLinecap="round" />)}
  </svg>
}
