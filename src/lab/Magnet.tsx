// 자연 탐험: 자석 놀이 (원더빌리지 science_lab_magnet 의 짜임을 윈디팝 규칙에 맞게 옮김. docs/원더빌리지_활용.md W2)
//  자석을 손가락으로 끌고 다닌다. 물건 가까이 가면 쇠로 된 것은 착 달라붙어 자석을 따라다니고, 다른 것은 까딱하고 그대로 있다.
//  물건을 톡 눌러도 자석이 그리로 간다 (끌기가 어려운 아이). 붙은 것을 톡 누르면 제자리로 떨어진다. 끝이 없다.
//  맞음·틀림이 없다: 대 보는 것이 놀이다. "이 자석에 이 물건이 붙었다"만 말하고, 법칙으로 말하지 않는다.
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Confetti, Hand, svgPoint } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bgYard from '../english/scene/l2-yard-bg.webp'
import { jo } from '../think/art'
import { BY as FLOAT } from './Float'
import { Frame, useLater } from './kit'
import './magnet.css'

type T = { id: string; ko: string; en: string; iron: boolean; at: [number, number]; art: ReactNode }
// 붙는 것은 집에서 흔히 쇠로 된 것만 골랐다 (열쇠·동전·숟가락은 안 붙는 것이 많아 뺐다)
const THINGS: T[] = [
  { id: 'crayon', ko: '크레파스', en: 'crayon', iron: false, at: [56, 142], art: <g transform="rotate(-35 32 32)"><rect x="8" y="24" width="40" height="16" rx="4" fill="#ff8a5c" /><rect x="18" y="24" width="18" height="16" fill="#ffd0b8" /><path d="M48 25l12 7-12 7z" fill="#ff8a5c" /></g> },
  { id: 'clip', ko: '클립', en: 'clip', iron: true, at: [128, 142], art: <path d="M22 20v24a10 10 0 0 0 20 0V16a7 7 0 0 0-14 0v26a3 3 0 0 0 6 0V22" fill="none" stroke="#8d99a6" strokeWidth="5" strokeLinecap="round" transform="rotate(30 32 32)" /> },
  { id: 'ball', ko: '공', en: 'ball', iron: false, at: [200, 142], art: FLOAT.ball.art },
  { id: 'can', ko: '깡통', en: 'can', iron: true, at: [272, 142], art: <g><rect x="14" y="12" width="36" height="44" rx="6" fill="#c3ccd6" /><rect x="14" y="24" width="36" height="20" fill="#7cc6ff" /><ellipse cx="32" cy="14" rx="18" ry="5" fill="#e6ebf0" /><path d="M20 28v12" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" /></g> },
  { id: 'button', ko: '단추', en: 'button', iron: false, at: [344, 142], art: <g><circle cx="32" cy="32" r="20" fill="#b78cf0" /><circle cx="32" cy="32" r="13" fill="#c9a6f5" />{[[26, 26], [38, 26], [26, 38], [38, 38]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" fill="#7a55b8" />)}</g> },
  { id: 'cap', ko: '병뚜껑', en: 'bottle cap', iron: true, at: [92, 208], art: <g><path d="M12 30c0-10 9-16 20-16s20 6 20 16v8l-4 4-4-4-4 4-4-4-4 4-4-4-4 4-4-4-4 4-4-4z" fill="#f2c04a" /><ellipse cx="32" cy="27" rx="15" ry="8" fill="#f8d778" /><ellipse cx="27" cy="25" rx="5" ry="2.500" fill="#fff" opacity=".7" /></g> },
  { id: 'block', ko: '나무 블록', en: 'wood block', iron: false, at: [164, 208], art: FLOAT.block.art },
  { id: 'leaf', ko: '나뭇잎', en: 'leaf', iron: false, at: [236, 208], art: FLOAT.leaf.art },
  { id: 'bolt', ko: '나사', en: 'bolt', iron: true, at: [308, 208], art: <g transform="rotate(35 32 32)"><rect x="26" y="20" width="12" height="36" rx="4" fill="#9aa3ad" /><path d="M26 28h12M26 35h12M26 42h12M26 49h12" stroke="#6f7983" strokeWidth="3" /><path d="M18 10h28l5 8-5 8H18l-5-8z" fill="#b4bcc5" /><path d="M22 14h14" stroke="#e6ebf0" strokeWidth="3" strokeLinecap="round" /></g> },
]
const BY = Object.fromEntries(THINGS.map((t) => [t.id, t]))
const SET = { try: ['clip', 'leaf', 'bolt'], more: THINGS.map((t) => t.id), free: THINGS.map((t) => t.id) }
type Phase = keyof typeof SET
const HOME: [number, number] = [200, 78], NEAR = 34, SIZE = 46, GAP = 28
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export const MagnetIcon = () => <svg viewBox="0 0 64 64"><path d="M12 8v24a20 20 0 0 0 40 0V8H38v24a6 6 0 0 1-12 0V8z" fill="#f2545b" /><path d="M12 8h14v12H12zM38 8h14v12H38z" fill="#dfe5eb" /><path d="M22 56l-4 6M32 58v6M42 56l4 6" stroke="#ffd34d" strokeWidth="4" strokeLinecap="round" /></svg>

export function Magnet({ back }: { back: () => void }) {
  const [phase, setPhase] = useState<Phase>('try'), [pos, setPos] = useState(HOME), [stuck, setStuck] = useState<string[]>([]), [met, setMet] = useState<string[]>([])
  const [wob, setWob] = useState<{ id: string; k: number } | null>(null), [party, setParty] = useState(0), [held, setHeld] = useState(false)
  const svg = useRef<SVGSVGElement>(null), near = useRef(new Set<string>()), tap = useRef<{ id: string; x: number; y: number } | null>(null), now = useRef({ phase, stuck, met })
  now.current = { phase, stuck, met }
  const later = useLater()
  useEffect(() => { later(() => say('자석을 끌어서 물건에 대 봐!', 'Move the magnet to the things!'), 400) }, [])

  const touch = (id: string) => {
    const t = BY[id], c = now.current, all = c.met.includes(id) ? c.met : [...c.met, id]
    if (t.iron) { c.stuck = [...c.stuck, id]; setStuck(c.stuck); sfx.snap(); say(`${jo(t.ko, '이', '가')} 자석에 착 붙었어!`, `The ${t.en} sticks!`) }
    else { setWob({ id, k: Date.now() }); sfx.tap(); say(`${jo(t.ko, '은', '는')} 안 붙네.`, `The ${t.en} does not stick.`) }
    if (all === c.met) return
    c.met = all; setMet(all)
    // 차례가 끝나면 다음 차례로. 막지 않는다: 붙은 것은 자석에 그대로 붙어 있다
    if (c.phase !== 'free' && SET[c.phase].every((x) => all.includes(x))) { const was = c.phase; later(() => {
      sfx.yay(); setParty((p) => p + 1)
      if (was === 'try') { setPhase('more'); say('물건이 더 많아졌어! 어떤 게 붙을까?', 'More things! What will stick?') }
      else { setPhase('free'); say('다 대 봤네! 붙은 것을 톡 누르면 떨어져.', 'Tap a thing to drop it.') }
    }, 2600) }
  }
  const go = (e: PointerEvent) => {
    if (!svg.current) return
    // 자석 끝은 손가락보다 조금 위: 손가락에 가려지지 않게
    const q = svgPoint(svg.current, e), x = clamp(q.x, 34, 366), y = clamp(q.y - 20, 66, 238)
    setPos([x, y])
    for (const id of SET[now.current.phase]) {
      if (now.current.stuck.includes(id)) continue
      const [a, b] = BY[id].at, on = Math.hypot(a - x, b - y) < NEAR
      if (on && !near.current.has(id)) { near.current.add(id); touch(id) } else if (!on) near.current.delete(id)
    }
  }
  // 붙은 것을 톡: 제자리로 떨어진다. 자석이 바로 위에 있으면 다음에 움직일 때 다시 붙는다
  const drop = (id: string) => { const t = BY[id]; near.current.delete(id); setStuck((a) => a.filter((x) => x !== id)); sfx.pop(); say(`${jo(t.ko, '이', '가')} 톡 떨어졌어.`, `The ${t.en} drops.`) }
  if (import.meta.env.DEV) (window as unknown as { magnet: unknown }).magnet = { phase, stuck, met, pos }
  const shown = SET[phase]
  return <Frame bg={bgYard} back={back} steps={3} at={['try', 'more', 'free'].indexOf(phase)} className="lmagnet">
    <Confetti k={party} />
    <svg ref={svg} className="lmagnetboard" viewBox="0 0 400 260" aria-label="자석 놀이판"
      onPointerDown={(e) => {
        // 붙은 물건 위에서 시작하면 아직 움직이지 않는다: 그대로 떼면 톡(떨어뜨리기), 끌면 자석 끌기 (자석을 잡는 자리가 바로 붙은 물건 자리라서)
        let on = (e.target as Element).closest?.('[data-stuck]')?.getAttribute('data-stuck') ?? null
        // 붙은 것이 탁자의 물건을 가리고 있을 때: 손가락이 탁자의 물건에 더 가까우면 그 물건을 누른 것으로 본다
        if (on && svg.current) { const q = svgPoint(svg.current, e), c = now.current, i = c.stuck.indexOf(on), mine = Math.hypot(pos[0] + (i - (c.stuck.length - 1) / 2) * GAP - q.x, pos[1] + 20 - q.y)
          if (SET[c.phase].some((id) => !c.stuck.includes(id) && Math.hypot(BY[id].at[0] - q.x, BY[id].at[1] - q.y) < mine)) on = null }
        tap.current = on ? { id: on, x: e.clientX, y: e.clientY } : null
        e.currentTarget.setPointerCapture?.(e.pointerId); setHeld(true); if (!on) go(e)
      }}
      onPointerMove={(e) => { if (!held) return; const t = tap.current; if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 10) return; tap.current = null; go(e) }}
      onPointerUp={() => { setHeld(false); if (tap.current) { drop(tap.current.id); tap.current = null } }} onPointerCancel={() => { setHeld(false); tap.current = null }}>
      <rect width="400" height="260" rx="26" fill="#fff6e6" />
      <rect x="14" y="104" width="372" height="142" rx="20" fill="#f6e2bd" /><rect x="14" y="232" width="372" height="14" rx="7" fill="#e8cfa6" />
      {shown.filter((id) => !stuck.includes(id)).map((id) => { const t = BY[id]; return <g key={id} transform={`translate(${t.at[0] - SIZE / 2} ${t.at[1] - SIZE / 2})`} aria-label={t.ko} data-thing={id} pointerEvents="none">
        <ellipse cx={SIZE / 2} cy={SIZE - 2} rx={SIZE * 0.36} ry="4" fill="#d9b98a" opacity=".6" />
        <g key={wob?.id === id ? wob.k : 0} className={wob?.id === id ? 'mwob' : ''}><g transform={`scale(${SIZE / 64})`}>{t.art}</g></g>
      </g> })}
      {/* 자석: 끝(아래)이 pos. 붙은 것은 끝에 매달려 같이 다닌다 */}
      <g className={held ? 'mgo held' : 'mgo'} style={{ transform: `translate(${pos[0]}px, ${pos[1]}px)` }} aria-label="자석">
        <path d="M-28-62v30a28 28 0 0 0 56 0v-30H10v30a10 10 0 0 1-20 0v-30z" fill="#f2545b" transform="rotate(180 0 -31)" />
        <path d="M-28-14h18V0h-18zM10-14h18V0H10z" fill="#dfe5eb" />
        <path d="M-20-48a20 20 0 0 1 12-10" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".6" />
        {stuck.map((id, i) => { const x = (i - (stuck.length - 1) / 2) * GAP; return <g key={id} transform={`translate(${x - 20} 0)`} role="button" aria-label={`자석에 붙은 ${BY[id].ko}`} className="mstuck" data-stuck={id}>
          <g className="msnap"><g transform="scale(.625)">{BY[id].art}</g></g>
          <rect x="-2" y="-4" width="44" height="50" fill="transparent" />
        </g> })}
      </g>
      {!met.length && !held && <Hand x={pos[0] + 6} y={pos[1] + 4} d="down" />}
    </svg>
  </Frame>
}
