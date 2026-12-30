// 생각 놀이터 F01: 모양이 만드는 바람 친구 (모양 맞추기 → 바람으로 움직이기).
// 점선 그림자(바람개비·연·돛단배·새)에 세모·네모·동그라미·반달 자리가 있다. 아래 조각을 끌어 같은 모양 자리에 놓거나, 톡 누르면 그 모양의 빈자리로 간다.
// 다른 모양 자리에 놓으면 자리가 살짝 흔들리며 "여기는 동그라미 자리야!"라고 알려 주고 조각은 아래에 그대로 있다.
// 놓은 조각은 차례대로 다른 색이 되고, 놓은 조각을 톡 누르면 색이 바뀐다 (색은 아이 마음대로). 다 채우면 바람 단추로 움직인다.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar, svgPoint } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { jo, shade, ToyDefs } from './art'
import bg from '../english/scene/l3-garden-bg.webp'

type Kind = 'tri' | 'sq' | 'circle' | 'semi'
const KNAME: Record<Kind, [string, string]> = { tri: ['세모', 'Triangle'], sq: ['네모', 'Square'], circle: ['동그라미', 'Circle'], semi: ['반달', 'Half circle'] }
type Slot = { k: Kind; x: number; y: number; s: number; r?: number }
type Toy = { id: 'pinwheel' | 'kite' | 'boat' | 'bird'; ko: string; en: string; slots: Slot[]; under: ReactNode; over?: ReactNode; pivot: [number, number] }
const TOYS: Toy[] = [
  { id: 'pinwheel', ko: '바람개비', en: 'pinwheel', pivot: [200, 140], under: <path d="M200 140V296" stroke="#b9773e" strokeWidth="10" strokeLinecap="round" />,
    slots: [{ k: 'tri', x: 200, y: 74, s: 58 }, { k: 'tri', x: 266, y: 140, s: 58, r: 90 }, { k: 'tri', x: 200, y: 206, s: 58, r: 180 }, { k: 'tri', x: 134, y: 140, s: 58, r: 270 }, { k: 'circle', x: 200, y: 140, s: 18 }] },
  { id: 'kite', ko: '연', en: 'kite', pivot: [200, 110], under: <path d="M200 160Q170 200 190 235T205 292" fill="none" stroke="#8a5a3c" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" />,
    slots: [{ k: 'sq', x: 200, y: 105, s: 50, r: 45 }, { k: 'tri', x: 180, y: 205, s: 17, r: 90 }, { k: 'tri', x: 202, y: 250, s: 17, r: 270 }] },
  { id: 'boat', ko: '돛단배', en: 'sailboat', pivot: [200, 200], under: <><path d="M200 70V215" stroke="#b9773e" strokeWidth="7" strokeLinecap="round" /><path d="M40 262q30-14 60 0t60 0 60 0 60 0 60 0" fill="none" stroke="#7cc6ff" strokeWidth="8" strokeLinecap="round" /></>,
    slots: [{ k: 'semi', x: 200, y: 212, s: 105 }, { k: 'tri', x: 166, y: 150, s: 54 }, { k: 'tri', x: 236, y: 165, s: 36 }] },
  { id: 'bird', ko: '새', en: 'bird', pivot: [200, 150],
    under: <path d="M175 205v36M205 205v36M165 241h20M195 241h20" stroke="#e8a26a" strokeWidth="6" strokeLinecap="round" />,
    slots: [{ k: 'circle', x: 190, y: 160, s: 50 }, { k: 'circle', x: 258, y: 102, s: 28 }, { k: 'tri', x: 296, y: 106, s: 12, r: 90 }, { k: 'tri', x: 176, y: 120, s: 36, r: -20 }, { k: 'tri', x: 124, y: 172, s: 24, r: 270 }],
    over: <circle cx="266" cy="96" r="5" fill="#5a3a2a" /> },
]
const COLORS = ['#ff8fb1', '#7cc6ff', '#ffd166', '#8ad18a', '#c9a2f0', '#ffa36b']
/** 모양 하나 (가운데가 0,0) */
function shape(k: Kind, s: number) {
  if (k === 'tri') return `M0 ${-s}L${s * 0.92} ${s * 0.62}H${-s * 0.92}Z`
  if (k === 'sq') return `M${-s} ${-s}H${s}V${s}H${-s}Z`
  if (k === 'circle') return `M${-s} 0A${s} ${s} 0 1 0 ${s} 0A${s} ${s} 0 1 0 ${-s} 0Z`
  return `M${-s} 0A${s} ${s * 0.75} 0 0 0 ${s} 0Z`
}
/** 아래 고를 조각: 두께가 있는 장난감 조각 (아래 짙은 면 + 위 밝은 면 + 빛) */
const Piece = ({ k, c }: { k: Kind; c: string }) => { const d = shape(k, k === 'semi' ? 42 : k === 'circle' ? 36 : 34), t = k === 'semi' ? 'translate(0 -14)' : k === 'tri' ? 'translate(0 2)' : 'translate(0 -3)'
  return <svg viewBox="-50 -50 100 100"><g transform={t}><path d={d} transform="translate(0 7)" fill={shade(c, .72)} stroke={shade(c, .72)} strokeWidth="6" strokeLinejoin="round" /><path d={d} fill={c} stroke={c} strokeWidth="6" strokeLinejoin="round" /><ellipse cx={k === 'semi' ? -16 : -10} cy={k === 'semi' ? 8 : -12} rx="10" ry="5" fill="#fff" opacity=".5" transform="rotate(-30)" /></g></svg> }

export default function Shape({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0)
  return <Play key={lv} lv={lv} setLv={setLv} back={back} />
}
// 판 하나 (판이 바뀌면 새로 만든다: 앞 판의 상태가 한 번이라도 남지 않게)
function Play({ lv, setLv, back }: { lv: number; setLv: (f: (x: number) => number) => void; back: () => void }) {
  const T = TOYS[lv]
  const [fill, setFill] = useState<(string | null)[]>(() => T.slots.map(() => null)), [shake, setShake] = useState(-1), [wind, setWind] = useState(0), [party, setParty] = useState(0)
  const svg = useRef<SVGSVGElement>(null), used = useRef(0), timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    setFill(T.slots.map(() => null)); setWind(0); setShake(-1)
    later(() => say(`모양 조각으로 ${jo(T.ko, '을', '를')} 만들어 볼까? 같은 모양 자리에 놓아 줘.`, `Let's make a ${T.en} with shapes!`), 400)
  }, [lv])
  const full = fill.every(Boolean)
  const put = (k: Kind, i: number) => {
    if (fill[i]) return
    if (T.slots[i].k !== k) { sfx.boing(); setShake(i); later(() => setShake(-1), 600); return say(`여기는 ${KNAME[T.slots[i].k][0]} 자리야!`, `This spot is for a ${KNAME[T.slots[i].k][1].toLowerCase()}!`) }
    const c = COLORS[used.current++ % COLORS.length], next = fill.map((x, j) => (j === i ? c : x))
    setFill(next); sfx.snap(); say(KNAME[k][0] + '!', KNAME[k][1] + '!')
    if (next.every(Boolean)) later(() => { sfx.twinkle(); say(`${T.ko} 완성! 바람을 불어 볼까?`, `The ${T.en} is ready! Let's blow the wind!`) }, 700)
  }
  const tap = (k: Kind) => { const i = T.slots.findIndex((s, j) => s.k === k && !fill[j]); if (i >= 0) put(k, i) }
  const drop = (k: Kind, e: { clientX: number; clientY: number }) => {
    if (!svg.current) return tap(k)
    const p = svgPoint(svg.current, e); let best = -1, d0 = 1e9
    T.slots.forEach((s, i) => { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < Math.max(36, s.s * 1.3) && d < d0 && !fill[i]) { d0 = d; best = i } })
    if (best >= 0) put(k, best); else tap(k)
  }
  const recolor = (i: number) => { if (!fill[i]) return; const c = COLORS[(COLORS.indexOf(fill[i]!) + 1) % COLORS.length]; setFill((f) => f.map((x, j) => (j === i ? c : x))); sfx.pop() }
  const blow = () => { setWind((w) => w + 1); sfx.blow(); setParty((p) => p + 1); say(wind ? '한 번 더 휘이잉!' : '바람아 불어라! 휘이잉!', 'Whoosh!') }
  const kinds = [...new Set(T.slots.map((s) => s.k))]
  if (import.meta.env.DEV) (window as unknown as { shape: unknown }).shape = { lv, fill, full, wind }

  return <>
    <img className="tbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`바람 친구 ${lv + 1}`}>{TOYS.map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    <svg className="sboard" ref={svg} viewBox="0 0 400 300" aria-label={T.ko}>
      <ToyDefs />
      {/* 원목 퍼즐판: 아래 두께 + 윗면 + 위쪽 빛 */}
      <rect x="10" y="14" width="380" height="290" rx="40" fill="#b98a58" />
      <rect x="10" y="4" width="380" height="290" rx="40" fill="url(#toyk-wood)" />
      <g className={`stoy ${T.id} ${wind ? 'go' : ''}`} key={wind} style={{ transformOrigin: `${T.pivot[0]}px ${T.pivot[1]}px` }}>
        {T.id !== 'pinwheel' && T.under}
        <g className="spin" style={{ transformOrigin: `${T.pivot[0]}px ${T.pivot[1]}px` }}>
          {T.id === 'pinwheel' && T.under}
          {/* 빈자리는 판에 파인 홈 (아래 가장자리에 빛, 안쪽은 짙게), 놓은 조각은 두께가 있게 올라와 있다 */}
          {T.slots.map((s, i) => !fill[i] && <g key={'r' + i} transform={`translate(${s.x} ${s.y + 2.5}) rotate(${s.r ?? 0})`} aria-hidden><path d={shape(s.k, s.s)} fill="#f6dcb2" stroke="#f6dcb2" strokeWidth="5" strokeLinejoin="round" /></g>)}
          {T.slots.map((s, i) => !fill[i] && <g key={'h' + i} transform={`translate(${s.x} ${s.y}) rotate(${s.r ?? 0})`} aria-hidden><path d={shape(s.k, s.s)} fill="#a87640" stroke="#a87640" strokeWidth="4" strokeLinejoin="round" /></g>)}
          {T.slots.map((s, i) => { const d = shape(s.k, s.s), rot = `rotate(${s.r ?? 0})`, c = fill[i]
            return <g key={lv + '.' + i} transform={`translate(${s.x} ${s.y})`} data-i={i} className={`sslot ${shake === i ? 'shake' : ''} ${c ? 'on' : ''}`} onClick={() => recolor(i)} role={c ? 'button' : undefined} aria-label={c ? KNAME[s.k][0] + ' 색 바꾸기' : undefined}><g className="sk">
              {c ? <>
                <g transform="translate(0 5)"><path d={d} transform={rot} fill={shade(c, .72)} stroke={shade(c, .72)} strokeWidth="4" strokeLinejoin="round" /></g>
                <path d={d} transform={rot} fill={c} stroke={c} strokeWidth="4" strokeLinejoin="round" />
                <ellipse cx={-s.s * .3} cy={-s.s * .35} rx={Math.max(4, s.s * .22)} ry={Math.max(2, s.s * .1)} fill="#fff" opacity=".45" transform="rotate(-30)" />
              </> : <>
                <g transform="translate(0 2.5)"><path d={d} transform={`${rot} scale(.9)`} fill="#b7854d" /></g>
                <path d={d} transform={`${rot} scale(.78)`} fill="none" stroke="#fff3dc" strokeWidth="3" strokeDasharray="7 7" strokeLinejoin="round" opacity=".85" />
              </>}
            </g></g> })}
          {T.over}
        </g>
      </g>
    </svg>
    <div className="tray ttray">{kinds.map((k) => <DragCard key={k + lv} label={KNAME[k][0]} art={<Piece k={k} c={COLORS[used.current % COLORS.length]} />} onTap={() => tap(k)} onDrop={(e) => drop(k, e)} />)}</div>
    {full && (wind ? <Btn label="다음" className="go big tgo" onTap={() => { sfx.pop(); setLv((x) => (x + 1) % TOYS.length) }}><NextIcon /></Btn>
      : <Btn label="바람 불기" className="big tgo call" onTap={blow}><WindIcon /></Btn>)}
    {full && wind > 0 && <Btn label="바람 한 번 더" className="big swind" onTap={blow}><WindIcon /></Btn>}
  </>
}

export const WindIcon = () => <svg viewBox="0 0 64 64"><path d="M8 24h30a8 8 0 1 0-8-8M8 36h40a8 8 0 1 1-8 8M8 48h18" fill="none" stroke="#7cc6ff" strokeWidth="6" strokeLinecap="round" /></svg>
