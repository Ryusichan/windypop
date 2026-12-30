// 생각 놀이터: 키 순서 계단 (크기 순으로 세우기, 비미부 대조 3장 나).
// 원목 판 위 자리에 블록 탑을 작은 것부터 큰 것까지 세운다. 아래 쟁반의 탑을 끌어 자리에 놓거나, 톡 누르면 첫 빈자리로 간다.
// 앞의 두 판은 자리마다 탑 그림자(점선)가 있어서 그 키의 탑만 들어간다 (다른 탑은 쟁반에 그대로, "여기는 더 큰 탑 자리야"만).
// 뒤의 두 판은 그림자가 없다: 아무 탑이나 놓을 수 있고, 다 놓으면 토끼가 계단을 올라간다. 내려가는 곳이 있으면 토끼가 그 앞에서 멈추고
// 두 탑이 흔들리며 "여기는 내려가는 길이야, 바꿔 볼까?"라고 한다 (꾸중 없음). 놓은 탑을 톡 누르면 쟁반으로 돌아간다.
// 다 맞으면 토끼가 꼭대기까지 깡충깡충 올라가 별을 딴다 (끝맺음은 그 계단에서). 차례(무작위 없음): 셋 → 넷 → 넷(그림자 없음) → 다섯(그림자 없음).
import { useEffect, useRef, useState } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar, svgPoint } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { shade } from './art'
import bg from '../english/scene/l3-garden-bg.webp'
import bunny from '../english/word/rabbit.webp'

const KO_N = ['한', '두', '세', '네', '다섯']
/** 판: 쟁반에 놓인 탑 키(차례대로), 탑 색, 그림자를 보일지 */
const LEVELS: { tray: number[]; colors: string[]; ghost: boolean }[] = [
  { tray: [3, 1, 2], colors: ['#ff8fb1', '#ffd166', '#8ad18a'], ghost: true },
  { tray: [2, 4, 1, 3], colors: ['#7cc6ff', '#ff8fb1', '#ffd166', '#c9a2f0'], ghost: true },
  { tray: [4, 1, 3, 2], colors: ['#8ad18a', '#ffa36b', '#7cc6ff', '#ff8fb1'], ghost: false },
  { tray: [3, 5, 1, 4, 2], colors: ['#ffd166', '#c9a2f0', '#ff8fb1', '#8ad18a', '#7cc6ff'], ghost: false },
]
const U = 30, BASE = 228, W = 50 // 블록 한 칸 높이, 판 바닥 y, 탑 폭 (판 400×260 안)
const slotX = (i: number, n: number) => 200 + (i - (n - 1) / 2) * 68
/** 블록 탑: h 칸, 칸마다 두께와 빛 (x 는 가운데, 바닥이 y) */
function Tower({ h, c, x = 0, y = 0 }: { h: number; c: string; x?: number; y?: number }) {
  return <g transform={`translate(${x} ${y})`}>{Array.from({ length: h }, (_, j) => { const top = -(j + 1) * U
    return <g key={j}><rect x={-W / 2} y={top + 4} width={W} height={U - 2} rx="8" fill={shade(c, .72)} /><rect x={-W / 2} y={top} width={W} height={U - 4} rx="8" fill={c} /><ellipse cx={-W / 2 + 13} cy={top + 7} rx="7" ry="3" fill="#fff" opacity=".5" /></g> })}</g>
}

export default function Size({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0)
  return <Play key={lv} lv={lv} next={() => setLv((x) => (x + 1) % LEVELS.length)} back={back} />
}
// 판 하나 (판이 바뀌면 새로 만든다: 앞 판의 상태가 남지 않게)
function Play({ lv, next, back }: { lv: number; next: () => void; back: () => void }) {
  const L = LEVELS[lv], n = L.tray.length
  const color = (h: number) => L.colors[L.tray.indexOf(h)]
  const [put, setPut] = useState<(number | null)[]>(() => Array(n).fill(null)), [shake, setShake] = useState<number[]>([])
  const [hop, setHop] = useState(-1), [done, setDone] = useState(false), [busy, setBusy] = useState(false), [party, setParty] = useState(0)
  const svg = useRef<SVGSVGElement>(null), timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { later(() => say(lv === 0 ? '토끼가 계단을 오르고 싶대! 작은 탑부터 큰 탑까지 차례로 세워 줘.' : L.ghost ? '작은 탑부터 차례로 세워 볼까?' : '이번엔 그림자가 없어! 작은 탑부터 큰 탑까지 세워 봐.', lv === 0 ? 'Build steps from small to big!' : 'Small to big!'), 500) }, [])
  const left = L.tray.filter((h) => !put.includes(h))
  const climb = (list: (number | null)[]) => { // 토끼가 왼쪽부터 오른다: 내려가는 곳 앞에서 멈춘다
    const hs = list as number[], stop = hs.findIndex((h, i) => i > 0 && h < hs[i - 1])
    const end = stop < 0 ? n - 1 : stop - 1
    setBusy(true); sfx.whee(); say('토끼야, 올라가 볼까?', 'Hop, bunny!')
    for (let i = 0; i <= end; i++) later(() => { setHop(i); sfx.step() }, 700 + i * 560)
    const t = 700 + (end + 1) * 560
    if (stop >= 0) {
      later(() => { sfx.boing(); setShake([stop - 1, stop]); say('어, 여기는 내려가는 길이야! 탑 자리를 바꿔 볼까?', 'Oops, this goes down! Swap them?') }, t)
      later(() => { setShake([]); setHop(-1); setBusy(false) }, t + 1600)
      return
    }
    later(() => { setDone(true); setParty((p) => p + 1); sfx.yay(); say('꼭대기까지 올라갔어! 작은 탑부터 큰 탑까지 계단이 됐네!', 'To the top! Small to big!') }, t)
  }
  const place = (h: number, i: number) => {
    if (busy || done || i < 0 || put[i] !== null) return
    if (L.ghost && h !== i + 1) { // 그림자와 키가 다르다: 쟁반에 그대로
      sfx.tap(); setShake([i]); later(() => setShake([]), 600)
      return say(h > i + 1 ? '여기는 더 작은 탑 자리야!' : '여기는 더 큰 탑 자리야!', h > i + 1 ? 'A smaller one goes here!' : 'A bigger one goes here!')
    }
    const np = put.map((x, j) => (j === i ? h : x)); setPut(np); sfx.snap(); say(`${KO_N[h - 1]} 칸!`, ['One', 'Two', 'Three', 'Four', 'Five'][h - 1] + '!')
    if (np.every((x) => x !== null)) later(() => climb(np), 800)
  }
  const tap = (h: number) => {
    if (L.ghost) return place(h, h - 1) // 그림자 판: 그 키의 자리로
    place(h, put.findIndex((x) => x === null))
  }
  const drop = (h: number, e: { clientX: number; clientY: number }) => {
    if (!svg.current) return tap(h)
    const p = svgPoint(svg.current, e); let best = -1, d0 = 1e9
    for (let i = 0; i < n; i++) { const d = Math.abs(slotX(i, n) - p.x); if (d < 46 && d < d0 && p.y > 40 && p.y < 260 && put[i] === null) { d0 = d; best = i } }
    if (best >= 0) place(h, best); else tap(h)
  }
  const takeBack = (i: number) => { if (busy || done || put[i] === null) return; setPut((p) => p.map((x, j) => (j === i ? null : x))); sfx.pop() }
  const bx = hop < 0 ? slotX(0, n) - 62 : slotX(hop, n), by = hop < 0 ? BASE : BASE - (put[hop] ?? 0) * U
  if (import.meta.env.DEV) (window as unknown as { size: unknown }).size = { lv, put, done, busy, hop, ghost: L.ghost }

  return <>
    <img className="tbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`계단 ${lv + 1}`}>{LEVELS.map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    <svg className="zboard" ref={svg} viewBox="0 0 400 260" aria-label="키 순서 계단">
      <rect x="10" y="40" width="380" height="216" rx="34" fill="#b98a58" /><rect x="10" y="30" width="380" height="216" rx="34" fill="#e3b985" />
      <rect x="30" y={BASE} width="340" height="10" rx="5" fill="#c4955f" />
      {/* 작은 것 → 큰 것: 판 위쪽 화살표 */}
      <g opacity=".75"><circle cx="40" cy="54" r="6" fill="#fff6e6" /><circle cx="360" cy="52" r="12" fill="#fff6e6" /><path d="M54 54H336" stroke="#fff6e6" strokeWidth="5" strokeDasharray="2 10" strokeLinecap="round" /></g>
      {put.map((h, i) => <g key={i} data-i={i} className={`zslot ${shake.includes(i) ? 'shake' : ''}`} role={h ? 'button' : undefined} aria-label={h ? `${KO_N[h - 1]} 칸 탑 빼기` : undefined} onClick={() => takeBack(i)}>
        <ellipse cx={slotX(i, n)} cy={BASE + 2} rx="30" ry="6" fill="#a87640" />
        {h ? <g className="zt"><Tower h={h} c={color(h)} x={slotX(i, n)} y={BASE} /></g>
          : L.ghost && <rect x={slotX(i, n) - W / 2} y={BASE - (i + 1) * U} width={W} height={(i + 1) * U} rx="9" fill="#d3a56d" stroke="#fff3dc" strokeWidth="3" strokeDasharray="7 6" />}
        {h && <rect x={slotX(i, n) - 34} y={BASE - h * U - 6} width="68" height={h * U + 12} fill="transparent" />}
      </g>)}
      <g className="zbunny" style={{ transform: `translate(${bx}px, ${by}px)` }}><image href={bunny} x="-26" y="-58" width="52" height="58" />{done && <path className="tstar" d="M0 -96l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z" fill="#ffd166" stroke="#fff" strokeWidth="3" />}</g>
    </svg>
    {!done && left.length > 0 && <div className="tray ttray ztray">{left.map((h) => <DragCard key={h} label={`${KO_N[h - 1]} 칸 탑`} art={<svg viewBox="-34 -160 68 166"><Tower h={h} c={color(h)} /></svg>} onTap={() => tap(h)} onDrop={(e) => drop(h, e)} />)}</div>}
    {done && <Btn label="다음" className="go big tgo" onTap={() => { sfx.pop(); next() }}><NextIcon /></Btn>}
  </>
}

/** 놀이 고르기 카드 그림: 키 순서 블록 계단과 토끼 */
export const SizeArt = () => <svg viewBox="0 0 120 100">{[1, 2, 3].map((h, i) => <g key={h} transform={`translate(${26 + i * 34} 92) scale(.55)`}><Tower h={h} c={['#ff8fb1', '#ffd166', '#8ad18a'][i]} /></g>)}<image href={bunny} x="72" y="-6" width="42" height="48" /></svg>
