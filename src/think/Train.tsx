// 생각 놀이터: 꼬마 기차역 (원더빌리지 train_station_* 일곱 놀이를 한 이야기로 모음. docs/원더빌리지_활용.md W4)
//  손님마다 표를 들고 있다. 표와 같은 표시가 붙은 칸에 태운다 (끌어도 되고, 손님을 톡 누른 뒤 칸을 톡 눌러도 된다).
//  규칙은 하나("표와 같은 칸")이고 판마다 표시만 바뀐다: 색 둘 → 색 셋 → 모양 → 점의 수 → 색과 모양 함께.
//  다른 칸에 태우려 하면 칸이 살짝 흔들리며 무슨 칸인지 들려주고, 손님은 그대로 기다린다 (틀렸다는 말·점수·시간 없음).
//  모두 타면 기차가 칙칙폭폭 떠난다. 차례는 정해져 있다 (무작위 없음).
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-garden-bg.webp'
import './train.css'

type Hue = 'red' | 'yellow' | 'blue'
type Form = 'circle' | 'tri' | 'sq'
type Mark = { c?: Hue; s?: Form; n?: number }
const HUE: Record<Hue, [string, string, string]> = { red: ['#f2545b', '빨간', 'red'], yellow: ['#ffc93c', '노란', 'yellow'], blue: ['#4fa6f0', '파란', 'blue'] }
const FORM: Record<Form, [string, string]> = { circle: ['동그라미', 'circle'], tri: ['세모', 'triangle'], sq: ['네모', 'square'] }
const DOTS = [['', ''], ['점 하나', 'one dot'], ['점 둘', 'two dots'], ['점 셋', 'three dots']]
const koOf = (m: Mark) => m.n ? DOTS[m.n][0] : [m.c && HUE[m.c][1], m.s && FORM[m.s][0]].filter(Boolean).join(' ')
const enOf = (m: Mark) => m.n ? DOTS[m.n][1] : [m.c && HUE[m.c][2], m.s && FORM[m.s][1]].filter(Boolean).join(' ')
/** 표시 그림: 색만이면 색 동그란 판, 모양이면 그 모양(색이 없으면 보라), 점이면 점 */
function MarkArt({ m }: { m: Mark }) {
  if (m.n) return <g fill="#6b4a3a">{Array.from({ length: m.n }, (_, i) => <circle key={i} cx={20 + (i - (m.n! - 1) / 2) * 11} cy="20" r="4.500" />)}</g>
  const f = m.c ? HUE[m.c][0] : '#a98ae8'
  if (!m.s) return <rect x="7" y="7" width="26" height="26" rx="13" fill={f} />
  return m.s === 'circle' ? <circle cx="20" cy="20" r="12" fill={f} /> : m.s === 'tri' ? <path d="M20 7 33 31H7z" fill={f} strokeLinejoin="round" stroke={f} strokeWidth="2" /> : <rect x="9" y="9" width="22" height="22" rx="3" fill={f} />
}
type Who = 'cat' | 'bear' | 'rabbit' | 'chick' | 'frog'
const WHO: Record<Who, [string, ReactNode]> = {
  cat: ['고양이', <g><path d="M12 26 16 8l12 10zM52 26 48 8 36 18z" fill="#f6a24b" /><circle cx="32" cy="36" r="22" fill="#f6a24b" /><circle cx="24" cy="33" r="3" fill="#4a3428" /><circle cx="40" cy="33" r="3" fill="#4a3428" /><path d="M29 41h6l-3 4z" fill="#e2647a" /><path d="M14 42h8M42 42h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></g>],
  bear: ['곰', <g><circle cx="15" cy="18" r="8" fill="#b9814f" /><circle cx="49" cy="18" r="8" fill="#b9814f" /><circle cx="32" cy="36" r="22" fill="#b9814f" /><ellipse cx="32" cy="43" rx="10" ry="8" fill="#f0d2ae" /><circle cx="24" cy="32" r="3" fill="#4a3428" /><circle cx="40" cy="32" r="3" fill="#4a3428" /><ellipse cx="32" cy="40" rx="3.500" ry="2.500" fill="#4a3428" /></g>],
  rabbit: ['토끼', <g><ellipse cx="23" cy="14" rx="6" ry="14" fill="#fff" stroke="#f3c6d0" strokeWidth="2" /><ellipse cx="41" cy="14" rx="6" ry="14" fill="#fff" stroke="#f3c6d0" strokeWidth="2" /><circle cx="32" cy="40" r="20" fill="#fff" stroke="#f3c6d0" strokeWidth="2" /><circle cx="25" cy="37" r="3" fill="#4a3428" /><circle cx="39" cy="37" r="3" fill="#4a3428" /><path d="M29 44h6l-3 4z" fill="#f08aa0" /></g>],
  chick: ['병아리', <g><circle cx="32" cy="36" r="22" fill="#ffd95a" /><path d="M28 14q4-8 8 0" fill="none" stroke="#f0b92c" strokeWidth="4" strokeLinecap="round" /><circle cx="24" cy="32" r="3" fill="#4a3428" /><circle cx="40" cy="32" r="3" fill="#4a3428" /><path d="M26 40h12l-6 7z" fill="#ff9a3c" /></g>],
  frog: ['개구리', <g><circle cx="20" cy="20" r="9" fill="#7fca6a" /><circle cx="44" cy="20" r="9" fill="#7fca6a" /><ellipse cx="32" cy="38" rx="23" ry="19" fill="#7fca6a" /><circle cx="20" cy="20" r="4" fill="#fff" /><circle cx="44" cy="20" r="4" fill="#fff" /><circle cx="20" cy="20" r="2" fill="#4a3428" /><circle cx="44" cy="20" r="2" fill="#4a3428" /><path d="M22 42q10 8 20 0" fill="none" stroke="#3f8a35" strokeWidth="3" strokeLinecap="round" /></g>],
}
type Level = { cars: Mark[]; riders: [Who, number][]; ko: string; en: string }
const LEVELS: Level[] = [
  { cars: [{ c: 'red' }, { c: 'blue' }], riders: [['cat', 0], ['bear', 1], ['rabbit', 0]], ko: '손님이 표를 들고 있어. 표와 색이 같은 칸에 태워 줘!', en: 'Match the ticket to the car!' },
  { cars: [{ c: 'red' }, { c: 'yellow' }, { c: 'blue' }], riders: [['chick', 1], ['frog', 2], ['cat', 0], ['bear', 1]], ko: '칸이 셋이 됐어! 표와 색이 같은 칸에 태워 줘.', en: 'Three cars! Match the color!' },
  { cars: [{ s: 'circle' }, { s: 'tri' }, { s: 'sq' }], riders: [['rabbit', 2], ['cat', 0], ['frog', 1], ['chick', 0]], ko: '이번엔 모양이야! 표와 모양이 같은 칸에 태워 줘.', en: 'Now match the shape!' },
  { cars: [{ n: 1 }, { n: 2 }, { n: 3 }], riders: [['bear', 1], ['rabbit', 2], ['cat', 0], ['chick', 2], ['frog', 1]], ko: '이번엔 점이야! 표와 점의 수가 같은 칸에 태워 줘.', en: 'Now match the dots!' },
  { cars: [{ c: 'red', s: 'circle' }, { c: 'blue', s: 'circle' }, { c: 'red', s: 'tri' }], riders: [['cat', 2], ['frog', 0], ['bear', 1], ['rabbit', 0], ['chick', 2]], ko: '이번엔 색도 모양도 같아야 해! 잘 보고 태워 줘.', en: 'Now match the color and the shape!' },
]
const CW = 92, ENGINE = 304
const hitCar = (e: { clientX: number; clientY: number }) => { for (const dy of [0, -30, 30]) { const el = document.elementFromPoint(e.clientX, e.clientY + dy)?.closest('[data-car]'); if (el) return +el.getAttribute('data-car')! } return -1 }

export const TrainArt = () => <svg viewBox="0 0 120 100"><path d="M6 82h108" stroke="#b08a5a" strokeWidth="5" strokeLinecap="round" /><rect x="10" y="40" width="46" height="34" rx="8" fill="#f2545b" /><rect x="18" y="47" width="12" height="12" rx="3" fill="#fff" /><rect x="36" y="47" width="12" height="12" rx="3" fill="#fff" /><path d="M62 74V44h20l14 14v16z" fill="#4fa6f0" /><rect x="66" y="26" width="10" height="18" rx="3" fill="#6b4a3a" /><circle cx="71" cy="16" r="6" fill="#fff" opacity=".9" /><circle cx="82" cy="9" r="4" fill="#fff" opacity=".8" /><rect x="80" y="50" width="10" height="10" rx="2" fill="#fff" />{[22, 44, 72, 90].map((x) => <circle key={x} cx={x} cy="78" r="7" fill="#6b4a3a" />)}</svg>

export default function Train({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0)
  return <Play key={lv} lv={lv} setLv={setLv} back={back} />
}
// 판 하나 (판이 바뀌면 새로 만든다: 앞 판의 상태가 남지 않게)
function Play({ lv, setLv, back }: { lv: number; setLv: (f: (x: number) => number) => void; back: () => void }) {
  const L = LEVELS[lv]
  const [seat, setSeat] = useState<number[][]>(() => L.cars.map(() => [])), [sel, setSel] = useState(-1), [shake, setShake] = useState(-1), [done, setDone] = useState(false), [gone, setGone] = useState(false), [party, setParty] = useState(0)
  const timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => { later(() => say(L.ko, L.en), 700); return () => timers.current.forEach(clearTimeout) }, [])
  const seated = seat.flat(), left = L.riders.map((_, k) => k).filter((k) => !seated.includes(k))
  const ride = (k: number, car: number) => {
    if (done || seated.includes(k) || car < 0) return
    const want = L.riders[k][1], m = L.cars[car]
    if (car !== want) { sfx.boing(); setShake(car); later(() => setShake(-1), 600); return say(`이 칸은 ${koOf(m)} 표 칸이야!`, `This car is for ${enOf(m)} tickets!`) }
    const next = seat.map((a, i) => (i === car ? [...a, k] : a))
    setSeat(next); setSel(-1); sfx.put()
    if (next.flat().length < L.riders.length) return say('탔어!', 'On the train!')
    setDone(true)
    later(() => { sfx.yay(); setParty((p) => p + 1); say('모두 탔어! 기차가 출발해요. 칙칙폭폭!', 'All aboard! Choo choo!') }, 500)
    later(() => { setGone(true); sfx.whee() }, 2600)
  }
  // 손님을 톡: 표를 들려주고 골라 둔다. 그다음 칸을 톡 누르면 탄다
  const pick = (k: number) => { if (done) return; const m = L.cars[L.riders[k][1]]; setSel(k); sfx.pick(); say(`${koOf(m)} 표! 같은 표시가 있는 칸에 태워 줘.`, `A ${enOf(m)} ticket! Find the same car.`) }
  const tapCar = (car: number) => { if (done) return; if (sel >= 0) return ride(sel, car); sfx.tap(); say(`${koOf(L.cars[car])} 표 칸이야.`, `This car is for ${enOf(L.cars[car])} tickets!`) }
  if (import.meta.env.DEV) (window as unknown as { train: unknown }).train = { lv, seat, sel, done, gone, left }
  const n = L.cars.length, cap = L.cars.map((_, i) => L.riders.filter((r) => r[1] === i).length)
  return <>
    <img className="tbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`기차 ${lv + 1}`}>{LEVELS.map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    <svg className="trboard" viewBox="0 0 400 170" aria-label="기차역">
      <path d="M0 152h400" stroke="#b08a5a" strokeWidth="6" />{Array.from({ length: 14 }, (_, i) => <rect key={i} x={8 + i * 29} y="149" width="8" height="12" rx="2" fill="#8a6a45" />)}
      <g className={`trgo ${gone ? 'gone' : 'in'}`}>
        {/* 기관차 (오른쪽) */}
        <path d={`M${ENGINE} 142V84h44l30 30v28z`} fill="#4fa6f0" /><rect x={ENGINE + 10} y="56" width="16" height="30" rx="4" fill="#6b4a3a" /><rect x={ENGINE + 36} y="94" width="20" height="18" rx="4" fill="#fff" />
        <g className="trpuff"><circle cx={ENGINE + 18} cy="42" r="9" fill="#fff" opacity=".9" /><circle cx={ENGINE + 34} cy="28" r="6" fill="#fff" opacity=".8" /></g>
        {[ENGINE + 16, ENGINE + 56].map((x) => <circle key={x} cx={x} cy="144" r="10" fill="#6b4a3a" />)}
        {L.cars.map((m, i) => { const x = ENGINE - (n - i) * (CW + 6); return <g key={i} transform={`translate(${x} 0)`}>
          <g className={shake === i ? 'trshake' : ''}>
            <rect x={CW - 2} y="126" width="10" height="6" fill="#6b4a3a" />
            <rect y="78" width={CW} height="64" rx="12" fill={m.c ? HUE[m.c][0] : '#f3b56b'} /><rect y="78" width={CW} height="14" rx="7" fill="#00000018" />
            {/* 지붕 위 표시판 */}
            <rect x={CW / 2 - 24} y="32" width="48" height="48" rx="14" fill="#fff" stroke="#e3c79b" strokeWidth="4" /><g transform={`translate(${CW / 2 - 20} 36)`}><MarkArt m={m} /></g>
            {Array.from({ length: cap[i] }, (_, j) => { const wx = CW / 2 + (j - (cap[i] - 1) / 2) * 28 - 12, k = seat[i][j]; return <g key={j} transform={`translate(${wx} 98)`}><rect width="24" height="24" rx="6" fill="#fff8ea" />{k !== undefined && <g transform="translate(1 1) scale(.344)"><g className="trsit">{WHO[L.riders[k][0]][1]}</g></g>}</g> })}
            {[18, CW - 18].map((wx) => <circle key={wx} cx={wx} cy="144" r="9" fill="#6b4a3a" />)}
          </g>
          <rect data-car={i} role="button" aria-label={`${koOf(m)} 표 칸`} x="-3" y="26" width={CW + 6} height="134" fill="transparent" onClick={() => tapCar(i)} />
        </g> })}
      </g>
    </svg>
    <div className="tray ttray trtray">{left.map((k) => { const [who, car] = L.riders[k], m = L.cars[car]; return <DragCard key={k} label={`${WHO[who][0]} 손님`} on={sel === k} art={<svg viewBox="0 0 64 64"><g transform="translate(0 -2) scale(.72)">{WHO[who][1]}</g><g transform="translate(34 34)"><rect width="29" height="29" rx="8" fill="#fff" stroke="#e3c79b" strokeWidth="3" /><g transform="translate(.5 .5) scale(.7)"><MarkArt m={m} /></g></g></svg>} onTap={() => pick(k)} onDrop={(e) => { const c = hitCar(e); if (c >= 0) ride(k, c); else pick(k) }} />})}</div>
    {gone && <Btn label="다음" className="go big tgo" onTap={() => { sfx.pop(); setLv((x) => (x + 1) % LEVELS.length) }}><NextIcon /></Btn>}
  </>
}
