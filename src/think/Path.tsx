// 생각 놀이터 F03: 반짝이 길의 다음 조각 (패턴 놀이).
// 풀밭 위 징검다리 길에 반짝이 조각이 규칙대로 놓여 있고 한 칸이 비어 있다. 아래 조각 가운데 하나를 끌거나 톡 눌러 빈칸에 놓고,
// 빈칸이 차면 수레가 저절로 길을 지나간다 (내 마음대로 길에서만 수레 단추를 누른다). 규칙과 다른 조각이면 꾸중 없이 수레가 그 앞에서 멈추고, 처음 조각부터 하나씩 반짝이며
// 규칙을 다시 들려준 뒤 그 조각은 아래로 돌아간다. 차례(무작위 없음): AB 끝 빈칸 → AB 가운데 빈칸 → AAB → ABC → 내 마음대로 길.
// 내 마음대로 길에서는 어떤 조각을 어디에 놓아도 수레가 끝까지 간다 (틀렸다는 표시가 없다).
import { useEffect, useRef, useState } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-garden-bg.webp'
import { ART, type Tile } from './art'
import './think.css'

const NAME: Record<Tile, [string, string]> = { star: ['별', 'Star'], flower: ['꽃', 'Flower'], heart: ['하트', 'Heart'], moon: ['달', 'Moon'] }
const Pic = ({ t }: { t: Tile }) => <svg viewBox="0 0 100 100">{ART[t]}</svg>
/** 길: 보이는 조각들(null 은 빈칸), 아래에 줄 조각 */
const PATHS: { path: (Tile | null)[]; pick: Tile[] }[] = [
  { path: ['star', 'flower', 'star', 'flower', 'star', null], pick: ['star', 'flower'] },
  { path: ['heart', 'moon', 'heart', null, 'heart', 'moon'], pick: ['heart', 'moon'] },
  { path: ['star', 'star', 'flower', 'star', 'star', null], pick: ['star', 'flower', 'heart'] },
  { path: ['flower', 'heart', 'moon', 'flower', 'heart', null], pick: ['flower', 'moon', 'heart'] },
]
const FREE = 7 // 내 마음대로 길의 칸 수
/** 규칙대로라면 i 번째에 올 조각 (앞의 조각에서 반복되는 묶음을 찾는다) */
function rule(path: (Tile | null)[]): Tile[] {
  const known = path.map((t, i) => [t, i] as const).filter(([t]) => t), n = path.length
  for (let k = 1; k <= 3; k++) { const unit: (Tile | null)[] = Array(k).fill(null); let okay = true; for (const [t, i] of known) { const j = i % k; if (unit[j] && unit[j] !== t) { okay = false; break } unit[j] = t } if (okay && unit.every(Boolean)) return Array.from({ length: n }, (_, i) => unit[i % k] as Tile) }
  return path.map((t) => t ?? 'star')
}

export default function Path({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0), free = lv >= PATHS.length
  const base = free ? Array<Tile | null>(FREE).fill(null) : PATHS[lv].path
  const [put, setPut] = useState<(Tile | null)[]>(base), [cart, setCart] = useState<{ at: number; go: boolean } | null>(null)
  const [auto, setAuto] = useState(0)
  const [glow, setGlow] = useState(-1), [done, setDone] = useState(false), [party, setParty] = useState(0), timers = useRef<number[]>([]), row = useRef<HTMLDivElement>(null)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    setPut(free ? Array(FREE).fill(null) : PATHS[lv].path); setCart(null); setDone(false); setGlow(-1)
    later(() => (free ? say('이번엔 내 마음대로 반짝이 길을 만들어 봐!', 'Now make your own sparkly path!') : lv === 0 ? say('반짝이 길이 끊겼어! 빈칸에 올 조각을 골라 줘.', 'The sparkly path is broken! Pick the next piece.') : say('빈칸에는 무엇이 올까?', 'What comes next?')), 500)
  }, [lv])
  const holes = put.map((t, i) => (t === null ? i : -1)).filter((i) => i >= 0)
  const busy = !!cart?.go
  // 조각 놓기: 끌어 놓은 칸(비었으면), 아니면 첫 빈칸
  const place = (t: Tile, i = holes[0]) => {
    if (busy || done || i === undefined || put[i] !== null) return
    setPut((p) => p.map((x, j) => (j === i ? t : x))); sfx.put(); say(NAME[t][0] + '!', NAME[t][1] + '!')
    if (!free && holes.length === 1) setAuto((n) => n + 1) // 마지막 빈칸이 찼다: 조각이 착 들어간 뒤 수레가 저절로 간다
  }
  const slotAt = (e: { clientX: number; clientY: number }) => {
    const els = [...(row.current?.querySelectorAll('.tslot') ?? [])] as HTMLElement[]
    let best = -1, d0 = 1e9
    els.forEach((el, i) => { const r = el.getBoundingClientRect(), d = Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY); if (d < d0 && d < r.width * 1.1) { d0 = d; best = i } })
    return best
  }
  const takeBack = (i: number) => { if (busy || done) return; if (!free && PATHS[lv].path[i] !== null) return; setPut((p) => p.map((x, j) => (j === i ? null : x))); sfx.pop() }
  // 수레 출발: 놓인 길을 한 칸씩 지나간다
  const start = () => {
    if (busy || done) return
    if (holes.length && (!free || holes.length === put.length)) { sfx.tap(); setGlow(holes[0]); later(() => setGlow(-1), 1200); return say('빈칸에 조각을 놓아 줘!', 'Put a piece in the gap!') }
    const want = free ? null : rule(PATHS[lv].path)
    const stop = want ? put.findIndex((t, i) => t !== null && t !== want[i]) : -1
    const end = stop >= 0 ? stop - 1 : put.length - 1
    sfx.whee(); say('출발!', "Let's go!"); setCart({ at: -1, go: true })
    for (let i = 0; i <= end; i++) later(() => { setCart({ at: i, go: true }); sfx.step() }, 500 + i * 520)
    const t = 500 + (end + 1) * 520
    if (stop >= 0) { // 규칙과 다른 조각 앞에서 멈추고, 처음부터 하나씩 짚어 규칙을 보여 준다
      later(() => { sfx.boing(); say('어, 잠깐! 처음부터 같이 볼까?', "Wait! Let's look again.") }, t)
      const show = Math.min(4, PATHS[lv].path.length)
      for (let i = 0; i < show; i++) later(() => { setGlow(i); const k = want![i]; say(NAME[k][0] + '!', NAME[k][1] + '!') }, t + 1700 + i * 900)
      later(() => { setGlow(-1); setPut((p) => p.map((x, j) => (j === stop ? null : x))); setCart(null); sfx.pop(); say('그다음에는 무엇이 올까?', 'What comes next?') }, t + 1700 + show * 900 + 300)
      return
    }
    later(() => { setCart({ at: put.length, go: false }); setDone(true); setParty((p) => p + 1); sfx.yay(); say(free ? '멋진 길이야! 수레가 신났어!' : '길이 이어졌어! 반짝반짝!', free ? 'What a great path!' : 'The path is fixed! Sparkle, sparkle!') }, t + 200)
  }
  const go = useRef(start); go.current = start
  useEffect(() => { if (!auto) return; const id = window.setTimeout(() => go.current(), 900); return () => clearTimeout(id) }, [auto])
  const next = () => { sfx.pop(); setLv((x) => (x >= PATHS.length ? 0 : x + 1)) }
  const picks: Tile[] = free ? ['star', 'flower', 'heart', 'moon'] : PATHS[lv].pick
  if (import.meta.env.DEV) (window as unknown as { think: unknown }).think = { lv, put, done, busy, free }

  return <>
    <img className="tbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`길 ${Math.min(lv, PATHS.length) + 1}`}>{[...PATHS, null].map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    <div className="trow" ref={row} style={{ ['--n' as string]: put.length }}>
      {put.map((t, i) => <button key={lv + '.' + i} type="button" className={`tslot ${t ? 'full' : 'hole'} ${glow === i ? 'glow' : ''} ${(free || PATHS[lv].path[i] === null) && t ? 'mine' : ''}`} aria-label={t ? NAME[t][0] : '빈칸'} onClick={() => (t ? takeBack(i) : undefined)}>{t && <Pic t={t} />}</button>)}
      {cart && <div className="tcart" style={{ ['--at' as string]: cart.at }}><Cart /></div>}
    </div>
    <div className="tray ttray">{picks.map((t) => <DragCard key={t} label={NAME[t][0]} art={<Pic t={t} />} onTap={() => place(t)} onDrop={(e) => { const i = slotAt(e); if (i >= 0 && put[i] === null) place(t, i); else place(t) }} />)}</div>
    {done ? <Btn label="다음 길" className="go big tgo" onTap={next}><NextIcon /></Btn>
      : free && <Btn label="수레 출발" className={`big tgo ${holes.length < put.length ? 'call' : ''}`} onTap={start}><Cart /></Btn>}
  </>
}

/** 작은 나무 수레 (별 하나를 싣고) */
export const Cart = () => <svg viewBox="0 0 100 80"><path d="M14 30h72l-8 26H22z" fill="#e8a26a" /><path d="M14 30h72" stroke="#c9804a" strokeWidth="6" strokeLinecap="round" /><path d="M30 38h40M34 47h32" stroke="#f2c08f" strokeWidth="4" strokeLinecap="round" /><circle cx="32" cy="62" r="10" fill="#8a5a3c" /><circle cx="68" cy="62" r="10" fill="#8a5a3c" /><circle cx="32" cy="62" r="4" fill="#f2c08f" /><circle cx="68" cy="62" r="4" fill="#f2c08f" /><path d="M50 4l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#ffd166" /><path d="M86 30l10-12" stroke="#c9804a" strokeWidth="6" strokeLinecap="round" /></svg>

