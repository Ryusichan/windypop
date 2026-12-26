// 그림을 보고 만드는 성 (따라 짓기, 기획 B06): 반짝이는 자리(점선) 없이, 작은 그림 카드만 보고 똑같이 짓는다.
// 그림 카드는 두 방향: 앞에서 본 모습과 옆에서 본 모습. 뒤에 숨은 조각은 옆 그림을 봐야 안다.
// 어디에 짓든(땅 위 어느 자리든) 모양과 놓인 짜임이 같으면 된다. 색은 달라도 괜찮다 (색만 다르면 맞은 것으로 친다).
// 맞게 놓은 조각은 그림 카드에서 바로 진해진다 (아직 안 놓은 조각은 흐린 점선). 틀림·점수 없이, 다 맞으면 성에 불이 켜지고 마음대로 꾸민다.
import { useState } from 'react'
import type { Block } from '../core/types'
import { COLORS } from '../core/colors'
import { SHAPES } from './shapes'
import './look.css'

const b = (k: string, x: number, z: number, y = 0, c?: string, r = 0): Block => ({ k, x, y, z, r, c: c ?? SHAPES[k].c })
/** 세 그림: 조각 셋 → 여섯 → 여덟 (셋째는 뒤에 숨은 탑이 있어 옆 그림이 필요하다) */
export const LOOKS: { name: [string, string]; blocks: Block[] }[] = [
  { name: ['탑 두 개 성', 'Two towers'], blocks: [b('tower', 0, 0, 0, 'pink'), b('rampart', 2, 0, 0, 'white'), b('tower', 4, 0, 0, 'pink')] },
  { name: ['성문이 있는 성', 'A castle with a gate'], blocks: [b('tower', 0, 0, 0, 'pink'), b('gate', 2, 0, 0, 'white'), b('tower', 5, 0, 0, 'pink'), b('cone', 0, 0, 3, 'lavender'), b('cone', 5, 0, 3, 'lavender'), b('flag', 3, 0, 3, 'sky')] },
  { name: ['뒤에 높은 탑이 있는 성', 'A castle with a tower behind'], blocks: [b('tower', 0, 2, 0, 'pink'), b('rampart', 2, 2, 0, 'white'), b('rampart', 4, 2, 0, 'white'), b('tower', 6, 2, 0, 'pink'), b('cone', 0, 2, 3, 'lavender'), b('cone', 6, 2, 3, 'lavender'), b('tower', 3, 0, 0, 'sky'), b('dome', 3, 0, 3, 'butter')] },
]
/** 칸 수 (돌리면 가로세로가 바뀐다) */
const dims = (p: Block) => { const s = SHAPES[p.k]; return p.r % 2 ? [s.d, s.w, s.h] : [s.w, s.d, s.h] }
/** 본보기의 어느 조각이 놓였는지: 아이가 지은 것을 앞뒤좌우로 옮겨 가장 많이 겹치는 자리를 찾는다 (색은 보지 않는다).
 * 가로세로가 다른 조각은 놓인 방향(가로·세로)도 같아야 한다 */
export function matchLook(want: Block[], list: Block[]): boolean[] {
  const same = (t: Block, c: Block, dx: number, dz: number, dy: number) => c.k === t.k && c.x === t.x + dx && c.z === t.z + dz && Math.abs(c.y - (t.y + dy)) < 0.01 && (SHAPES[t.k].w === SHAPES[t.k].d || c.r % 2 === t.r % 2)
  let best: boolean[] = want.map(() => false), n = 0
  for (const t of want) for (const c of list) {
    if (c.k !== t.k) continue
    const dx = c.x - t.x, dz = c.z - t.z, dy = c.y - t.y
    if (Math.abs(dy) > 0.01) continue // 땅 위에 짓는다 (떠 있는 자리로 옮기지 않는다)
    const got = want.map((w) => list.some((q) => same(w, q, dx, dz, 0))), m = got.filter(Boolean).length
    if (m > n) { n = m; best = got }
  }
  return best
}

/** 조각 하나의 옆모습 (가로 w, 높이 h 칸. 왼쪽 아래가 0,0. 한 칸 = 10) */
function Side({ k, x, y, w, h, c, on }: { k: string; x: number; y: number; w: number; h: number; c: string; on: boolean }) {
  const X = x * 10, Y = -(y + h) * 10, W = w * 10, H = h * 10, f = on ? c : '#ffffff', st = on ? '#00000022' : '#c9b8ad', dash = on ? undefined : '3 2.4'
  const p = { fill: f, stroke: st, strokeWidth: 1.4, strokeDasharray: dash, strokeLinejoin: 'round' as const, className: on ? 'lon' : 'loff' }
  if (k === 'cone') return <path d={`M${X} ${Y + H}L${X + W / 2} ${Y}L${X + W} ${Y + H}z`} {...p} />
  if (k === 'dome') return <path d={`M${X} ${Y + H}A${W / 2} ${H} 0 0 1 ${X + W} ${Y + H}z`} {...p} />
  if (k === 'flag') return <g className={p.className}><path d={`M${X + W / 2} ${Y + H}V${Y + 1}`} stroke={on ? '#b07a56' : st} strokeWidth="1.6" strokeDasharray={dash} /><path d={`M${X + W / 2} ${Y + 1}l${W * 0.9} ${H * 0.16}l${-W * 0.9} ${H * 0.16}z`} {...p} className={undefined} /></g>
  if (k === 'gate') return <path d={`M${X} ${Y + H}V${Y}H${X + W}V${Y + H}H${X + W * 0.68}V${Y + H * 0.55}A${W * 0.18} ${W * 0.18} 0 0 0 ${X + W * 0.32} ${Y + H * 0.55}V${Y + H}z`} {...p} />
  if (k === 'tower' || k === 'rampart') { const n = Math.max(2, Math.round(w * 1.5)), u = W / (2 * n - 1); return <path d={`M${X} ${Y + H}V${Y}${Array.from({ length: n - 1 }, () => `h${u}v3h${u}v-3`).join('')}h${u}V${Y + H}z`} {...p} /> }
  return <rect x={X} y={Y} width={W} height={H} rx="1.5" {...p} />
}
/** 그림 카드 한 쪽: 앞(side=false: 가로 x)·옆(side=true: 가로 z, 앞이 오른쪽) */
function View({ want, got, side }: { want: Block[]; got: boolean[]; side: boolean }) {
  const all = want.map((p, i) => { const [w, d, h] = dims(p); return { p, i, a: side ? p.z : p.x, len: side ? d : w, h, depth: side ? -p.x : p.z } })
  const lo = Math.min(...all.map((q) => q.a)), hi = Math.max(...all.map((q) => q.a + q.len)), top = Math.max(...all.map((q) => q.p.y + q.h))
  // 먼 것부터 그린다 (앞의 조각이 뒤의 조각을 가린다). 옆 그림은 앞(z 큰 쪽)이 오른쪽
  const order = [...all].sort((m, n) => m.depth - n.depth)
  const vb = `${-4} ${-(top * 10) - 4} ${(hi - lo) * 10 + 8} ${top * 10 + 10}`
  return <svg viewBox={vb} aria-hidden="true"><path d={`M-4 0H${(hi - lo) * 10 + 4}`} stroke="#a8d89a" strokeWidth="3" strokeLinecap="round" />
    {order.map(({ p, i, a, len, h }) => <Side key={i} k={p.k} x={a - lo} y={p.y} w={len} h={h} c={COLORS[p.c] ?? p.c} on={got[i]} />)}</svg>
}
/** 그림 카드: 앞에서 본 그림과 옆에서 본 그림. 누르면 크게 */
export function LookCard({ want, got }: { want: Block[]; got: boolean[] }) {
  const [big, setBig] = useState(false)
  return <button type="button" className={`lookcard ${big ? 'big' : ''}`} aria-label={big ? '그림 카드 작게' : '그림 카드 크게'} onClick={() => setBig(!big)}>
    <span className="lookv"><i className="lookeye front" /><View want={want} got={got} side={false} /></span>
    <span className="lookv"><i className="lookeye side" /><View want={want} got={got} side /></span>
  </button>
}
/** 따라 짓기 메뉴 카드 그림: 작은 그림 카드 옆에 블록 성 */
export const LookCardArt = () => <svg viewBox="0 0 100 100"><rect x="6" y="14" width="40" height="50" rx="8" fill="#fff" stroke="#f0dfd3" strokeWidth="3" /><path d="M12 54V34h6v-4h3v4h4v-4h3v4h6v20z" fill="#ffb3c7" /><path d="M24 34l6-10 6 10z" fill="#c9b3f2" /><path d="M10 56h32" stroke="#a8d89a" strokeWidth="3" strokeLinecap="round" /><path d="M54 88V56h12v-6h5v6h6v-6h5v6h12v32z" fill="#ff9db5" /><path d="M66 50l10-16 10 16z" fill="#a07fd6" /><circle cx="74" cy="24" r="6" fill="#ffd866" /></svg>
