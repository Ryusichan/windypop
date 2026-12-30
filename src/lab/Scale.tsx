// 자연 탐험: 저울 놀이 (원더빌리지 market_scale 의 짜임을 윈디팝 규칙에 맞게 옮김. docs/원더빌리지_활용.md W3)
//  양팔 저울의 두 접시에 물건을 올린다 (끌어도, 톡 눌러도 된다). 무거운 쪽이 내려가고, 같으면 나란해진다.
//  접시 위의 물건을 톡 누르면 내려놓는다. 차례: 둘 → 다섯 → 마음대로(일곱). 끝이 없다.
//  맞음·틀림이 없다. "똑같게 만들 수 있을까?"는 해 보자는 말일 뿐, 안 해도 된다. 같아지면 반짝하고 기뻐해 준다.
//  이 저울에서 어느 쪽이 내려갔는지만 말한다 (장난감 무게다. "~은 ~보다 늘 무겁다"로 말하지 않는다).
import { useEffect, useState, type ReactNode } from 'react'
import { Confetti, DragCard, Hand } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bgYard from '../english/scene/l2-yard-bg.webp'
import { BY as FLOAT } from './Float'
import { Frame, useLater } from './kit'
import './scale.css'

type T = { id: string; ko: string; en: string; w: number; art: ReactNode }
// 무게는 장난감 수: 사과 = 공, 오리 = 블록, 오리 + 블록 + 나뭇잎 = 돌멩이, 돌멩이 + 사과 = 수박 (찾으면 나란해진다)
const THINGS: T[] = [
  { id: 'rock', ko: '돌멩이', en: 'rock', w: 5, art: FLOAT.rock.art },
  { id: 'leaf', ko: '나뭇잎', en: 'leaf', w: 1, art: FLOAT.leaf.art },
  { id: 'apple', ko: '사과', en: 'apple', w: 3, art: FLOAT.apple.art },
  { id: 'ball', ko: '공', en: 'ball', w: 3, art: FLOAT.ball.art },
  { id: 'duck', ko: '오리 장난감', en: 'toy duck', w: 2, art: FLOAT.duck.art },
  { id: 'block', ko: '나무 블록', en: 'wood block', w: 2, art: FLOAT.block.art },
  { id: 'melon', ko: '수박', en: 'watermelon', w: 8, art: <g><circle cx="32" cy="34" r="24" fill="#4fae5a" /><path d="M20 13c-6 12-6 30 0 42M32 10v48M44 13c6 12 6 30 0 42" fill="none" stroke="#2f7d3c" strokeWidth="5" strokeLinecap="round" /><ellipse cx="22" cy="24" rx="5" ry="8" fill="#fff" opacity=".35" /></g> },
]
const BY = Object.fromEntries(THINGS.map((t) => [t.id, t]))
const SET = { try: ['rock', 'leaf'], more: ['rock', 'leaf', 'apple', 'ball', 'duck'], free: THINGS.map((t) => t.id) }
type Phase = keyof typeof SET
type Side = 'L' | 'R'
const PIVOT = [200, 74], ARM = 118, ROOM = 4, SIZE = 42
const sum = (a: string[]) => a.reduce((n, id) => n + BY[id].w, 0)
const hitAt = (e: { clientX: number; clientY: number }, sel: string) => { for (const dy of [0, 24, -24]) { const el = document.elementFromPoint(e.clientX, e.clientY + dy)?.closest(sel); if (el) return el } return null }

export const ScaleIcon = () => <svg viewBox="0 0 64 64"><path d="M32 12v40M20 54h24" stroke="#c9965a" strokeWidth="6" strokeLinecap="round" /><path d="M10 22l44-8" stroke="#e3b77e" strokeWidth="6" strokeLinecap="round" /><path d="M2 40h18a9 9 0 0 1-18 0zM44 32h18a9 9 0 0 1-18 0z" fill="#ffd34d" /><circle cx="11" cy="34" r="6" fill="#f2545b" /><path d="M11 24v14M53 16v14" stroke="#c9965a" strokeWidth="2" /></svg>

export function Scale({ back }: { back: () => void }) {
  const [phase, setPhase] = useState<Phase>('try'), [pan, setPan] = useState<{ L: string[]; R: string[] }>({ L: [], R: [] }), [met, setMet] = useState<string[]>([]), [party, setParty] = useState(0), [even, setEven] = useState(0)
  const later = useLater()
  useEffect(() => { later(() => say('저울에 물건을 올려 볼까? 어느 쪽이 내려갈까?', 'Put things on the scale!'), 400) }, [])
  const l = sum(pan.L), r = sum(pan.R), tilt = Math.max(-15, Math.min(15, (r - l) * 4)), rad = tilt * Math.PI / 180
  const end = (s: Side) => { const k = s === 'R' ? 1 : -1; return [PIVOT[0] + k * ARM * Math.cos(rad), PIVOT[1] + k * ARM * Math.sin(rad)] }

  const tell = (p: { L: string[]; R: string[] }) => {
    const a = sum(p.L), b = sum(p.R)
    if (!p.L.length || !p.R.length) { const one = p.L[0] ?? p.R[0]; if (one && p.L.length + p.R.length === 1) say('접시가 아래로 내려갔어! 다른 쪽에도 올려 볼까?', 'It goes down!'); return }
    if (a === b) { setEven((k) => k + 1); sfx.twinkle(); say('우아, 양쪽이 똑같아!', 'They are the same!'); return }
    const heavy = a > b ? p.L : p.R
    if (heavy.length === 1) say(`${BY[heavy[0]].ko} 쪽이 더 무거워!`, `The ${BY[heavy[0]].en} is heavier!`)
    else say('이쪽이 더 무거워!', 'This side is heavier!')
  }
  const put = (id: string, want?: Side) => {
    if (pan.L.includes(id) || pan.R.includes(id)) return
    // 톡 누르면 덜 찬 쪽으로 (같으면 왼쪽). 고른 쪽이 꽉 찼으면 다른 쪽으로
    let s: Side = want ?? (pan.R.length < pan.L.length ? 'R' : 'L')
    if (pan[s].length >= ROOM) s = s === 'L' ? 'R' : 'L'
    if (pan[s].length >= ROOM) { say('접시가 꽉 찼어. 하나를 톡 눌러 내려놓아 볼까?', 'The scale is full.'); return }
    const next = { ...pan, [s]: [...pan[s], id] }, all = met.includes(id) ? met : [...met, id]
    setPan(next); setMet(all); sfx.put(); later(() => tell(next), 650)
    // 차례가 끝나면 물건이 늘어난다. 막지 않는다: 올려 둔 것은 그대로 있다
    if (all !== met && phase !== 'free' && SET[phase].every((x) => all.includes(x))) { const was = phase; later(() => {
      sfx.yay(); setParty((p) => p + 1)
      if (was === 'try') { setPhase('more'); say('물건이 더 생겼어! 이것저것 올려 봐.', 'More things! Which is heavier?') }
      else { setPhase('free'); say('이제 마음대로 놀아 봐! 양쪽을 똑같게 만들 수 있을까?', 'Can you make them the same?') }
    }, 3400) }
  }
  const take = (id: string) => { const next = { L: pan.L.filter((x) => x !== id), R: pan.R.filter((x) => x !== id) }; setPan(next); sfx.pop(); if (next.L.length && next.R.length) later(() => tell(next), 650) }
  if (import.meta.env.DEV) (window as unknown as { scale: unknown }).scale = { phase, L: pan.L, R: pan.R, tilt, met }
  const cards = SET[phase].filter((id) => !pan.L.includes(id) && !pan.R.includes(id)).slice(0, 4)
  return <Frame bg={bgYard} back={back} steps={3} at={['try', 'more', 'free'].indexOf(phase)} className="lscale">
    <Confetti k={party} />
    <svg className="lscaleboard" viewBox="0 0 400 260" aria-label="저울">
      <rect width="400" height="260" rx="26" fill="#fff6e6" />
      <rect y="236" width="400" height="24" fill="#e8cfa6" /><rect y="236" width="400" height="5" fill="#d9b98a" />
      {/* 기둥과 받침 */}
      <path d="M200 70v150" stroke="#c9965a" strokeWidth="12" strokeLinecap="round" /><path d="M150 236c0-14 22-20 50-20s50 6 50 20z" fill="#c9965a" />
      {/* 팔: 무거운 쪽으로 기운다 */}
      <g className="sbeam" style={{ transform: `rotate(${tilt}deg)`, transformOrigin: `${PIVOT[0]}px ${PIVOT[1]}px` }}><rect x={PIVOT[0] - ARM - 8} y={PIVOT[1] - 6} width={ARM * 2 + 16} height="12" rx="6" fill="#e3b77e" /></g>
      <circle cx={PIVOT[0]} cy={PIVOT[1]} r="11" fill="#ffd34d" /><circle cx={PIVOT[0]} cy={PIVOT[1]} r="4" fill="#fff" />
      {(['L', 'R'] as Side[]).map((s) => { const [x, y] = end(s), a = pan[s]; return <g key={s} className="span" style={{ transform: `translate(${x}px, ${y}px)` }}>
        <path d="M0 0l-52 84M0 0l52 84" stroke="#c9965a" strokeWidth="3" fill="none" />
        <path d="M-62 84h124a62 22 0 0 1-124 0z" fill="#ffd34d" /><ellipse cx="0" cy="84" rx="62" ry="7" fill="#ffe48a" />
        {even > 0 && l === r && a.length > 0 && <ellipse key={even} className="seven" cx="0" cy="84" rx="62" ry="7" fill="none" stroke="#fff" strokeWidth="5" />}
        <rect data-pan={s} role="button" aria-label={s === 'L' ? '왼쪽 접시' : '오른쪽 접시'} x="-70" y="-10" width="140" height="124" fill="transparent" />
        {a.map((id, i) => <g key={id} transform={`translate(${-SIZE + 2 + (i % 2) * (SIZE - 4)} ${84 - SIZE + 4 - Math.floor(i / 2) * (SIZE - 8)})`} role="button" aria-label={`접시 위의 ${BY[id].ko}`} data-on={s} className="son" onClick={() => take(id)}>
          <g className="sput"><g transform={`scale(${SIZE / 64})`}>{BY[id].art}</g></g>
          <rect x="-2" y="-2" width={SIZE + 4} height={SIZE + 4} fill="transparent" />
        </g>)}
      </g> })}
      {!met.length && <Hand x={end('L')[0]} y={end('L')[1] + 20} d="down" />}
    </svg>
    <div className="tray lthings">{cards.map((id) => <DragCard key={id} label={BY[id].ko} art={<svg viewBox="0 0 64 64">{BY[id].art}</svg>} onTap={() => put(id)} onDrop={(e) => { const s = hitAt(e, '[data-pan], [data-on]'); if (s) put(id, (s.getAttribute('data-pan') ?? s.getAttribute('data-on')) as Side); else if (hitAt(e, '.lscaleboard')) put(id); else say('저울 접시에 올려 줘!', 'Put it on the scale!') }} />)}</div>
  </Frame>
}
