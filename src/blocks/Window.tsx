// 창문 뒤의 수수께끼 (블록 방 '따라 짓기' 끝 카드): 벽에 뚫린 창틀 모양을 보고, 그 면을 가진 블록을 끌어다(또는 눌러) 맞춘다.
// 네모 창 = 네모 블록의 앞면, 동그라미 창 = 둥근 블록의 윗면, 세모 창 = 세모 지붕의 옆면, 반달 창 = 동그란 지붕, 계단 창 = 계단의 옆면.
// 모양이 다르면 꾸중 없이 다시 보게 하고, 두 번째부터 맞는 블록이 반짝인다. 모양은 맞는데 방향이 다르면 '돌리기'로 한 칸씩 돌린다.
// 맞으면 창에 유리가 끼워지고 햇빛이 바닥에 그 모양대로 들어온다. 다섯 창을 다 맞추면 창을 눌러 유리 색을 마음대로 바꾼다 (정답 없음).
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Block } from '../core/types'
import { Btn, CheckIcon, Confetti, DragCard, RoomBar, TurnIcon } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { award, edit, useGame } from '../core/store'
import { SHAPES } from './shapes'
import { usePic } from './pic'
import './window.css'

/** 블록 그림 (블록 상자 카드와 같은 그림) */
const One = ({ k }: { k: string }) => { const b = useMemo<Block[]>(() => [{ k, x: 0, y: 0, z: 0, r: 0, c: SHAPES[k].c }], [k]), u = usePic(`s${k}.`, b); return u ? <img src={u} alt="" draggable={false} /> : null }

/** 블록마다 창에 맞는 면: 100×100 안의 모양, 돌려도 같아 보이는 수(1 이면 어느 쪽이든 맞다), 이름 */
const FACE: Record<string, { d: string; sym: number; ko: string; en: string }> = {
  cube: { d: 'M22 22H78V78H22Z', sym: 1, ko: '네모', en: 'A square!' },
  cyl: { d: 'M50 18A32 32 0 1 1 49.9 18Z', sym: 1, ko: '동그라미', en: 'A circle!' },
  roof: { d: 'M50 18L84 78H16Z', sym: 4, ko: '세모', en: 'A triangle!' },
  dome: { d: 'M16 66A34 34 0 0 1 84 66Z', sym: 4, ko: '반달', en: 'A half circle!' },
  stairs: { d: 'M18 82V64H36V46H54V28H82V82Z', sym: 4, ko: '계단', en: 'Stairs!' },
}
/** 차례 (무작위 없음): 창 모양과 그 방향(90도씩), 고를 블록들 */
const ROUNDS: { k: string; rot: number; pick: string[] }[] = [
  { k: 'cube', rot: 0, pick: ['cyl', 'cube'] },
  { k: 'cyl', rot: 0, pick: ['cube', 'roof', 'cyl'] },
  { k: 'roof', rot: 0, pick: ['roof', 'dome', 'cube'] },
  { k: 'dome', rot: 1, pick: ['stairs', 'dome', 'roof'] },
  { k: 'stairs', rot: 3, pick: ['cube', 'dome', 'stairs'] },
]
const GLASS = ['#fff6c8', '#ffc2d1', '#bfe6ff', '#c9f0d6', '#e3d4ff', '#ffd9b0']

/** 창틀 하나: 벽에 뚫린 구멍(하늘이 보인다), 끼운 조각, 다 맞으면 유리 */
function Frame({ k, rot, put, glass, glow }: { k: string; rot: number; put?: { k: string; rot: number; bad?: boolean } | null; glass?: string; glow?: boolean }) {
  const f = FACE[k], p = put ? FACE[put.k] : null
  return <svg viewBox="0 0 100 100" className="wframe">
    <defs><linearGradient id={'sky' + k} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd8ff" /><stop offset="1" stopColor="#dff3ff" /></linearGradient></defs>
    <g transform={`rotate(${rot * 90} 50 50)`}><path d={f.d} fill={glass ?? `url(#sky${k})`} stroke="#c9a37a" strokeWidth="7" strokeLinejoin="round" opacity={glass ? 0.92 : 1} />{glow && <path d={f.d} fill="#fff" opacity=".45" className="wshine" />}</g>
    {p && !glass && <g className={`wpiece ${put!.bad ? 'bad' : ''}`} style={{ transform: `rotate(${put!.rot * 90}deg)` }}><path d={p.d} fill={put!.bad ? '#ffb3c7' : '#ffd866'} opacity=".85" /></g>}
  </svg>
}

export default function Window({ back }: { back: () => void }) {
  const [n, setN] = useState(0), [put, setPut] = useState<{ k: string; rot: number; bad?: boolean } | null>(null), [miss, setMiss] = useState(0), [busy, setBusy] = useState(false), [yay, setYay] = useState(0)
  // 유리 색은 저장에 남는다
  const kept = useGame((g) => g.s.glass), glass = ROUNDS.map((_, i) => kept?.[i] ?? 0), frame = useRef<HTMLDivElement>(null), timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const free = n >= ROUNDS.length, r = ROUNDS[Math.min(n, ROUNDS.length - 1)], fit = !!put && !put.bad && (put.rot - r.rot + 8) % FACE[r.k].sym === 0
  useEffect(() => {
    if (n === 0) say('창문에 맞는 블록을 찾아 줘! 창틀 모양이랑 똑같은 면이 있는 블록을 끌어다 넣어 봐.', 'Find the block that fits the window!')
    else if (!free) say(`이번 창문은 ${FACE[r.k].ko} 모양이야!`, FACE[r.k].en)
    else { setYay((y) => y + 1); sfx.yay(); award('castle'); say('창문 다섯 개에 햇빛이 다 들어왔어! 창문을 눌러서 유리 색을 바꿔 봐.', 'Tap a window to change the glass!') }
  }, [n])
  // 맞으면: 유리를 끼우고 햇빛이 들어온다
  useEffect(() => {
    if (!fit || busy) return
    setBusy(true); sfx.twinkle(); later(() => sfx.yay(), 300)
    say(`딱 맞았어! ${FACE[r.k].ko} 창문으로 햇빛이 들어와!`, FACE[r.k].en)
    later(() => { setPut(null); setMiss(0); setBusy(false); setN((x) => x + 1) }, 3200)
  }, [fit])

  const choose = (k: string) => {
    if (busy || free) return
    if (k !== r.k) { // 모양이 다르다: 잠깐 대 보고 돌아간다
      sfx.pop(); setPut({ k, rot: 0, bad: true }); setMiss((m) => m + 1)
      say(miss >= 1 ? `${FACE[k].ko} 모양은 안 들어가네. 반짝이는 블록을 대 볼까?` : `${FACE[k].ko} 모양은 안 들어가네. 창틀 모양을 잘 봐!`, 'Look at the window!')
      later(() => setPut((p) => (p?.bad ? null : p)), 1300); return
    }
    sfx.put(); setPut({ k, rot: 0 })
    if ((0 - r.rot + 8) % FACE[k].sym !== 0) say('모양은 맞아! 방향이 달라. 돌리기를 눌러 빙글 돌려 봐.', 'Turn it!')
  }
  const turn = () => { if (!put || put.bad || busy) return; sfx.pop(); setPut({ ...put, rot: put.rot + 1 }) }
  const over = (e: { clientX: number; clientY: number }) => { const b = frame.current?.getBoundingClientRect(); return !!b && e.clientX > b.left - 40 && e.clientX < b.right + 40 && e.clientY > b.top - 40 && e.clientY < b.bottom + 40 }
  if (import.meta.env.DEV) (window as unknown as { win: unknown }).win = { n, put, fit, busy, free, miss }

  return <div className="room full windowroom">
    <RoomBar back={back}>{free && <Btn label="다 했어요" className="go call" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>}</RoomBar>
    <div className="wwall" />
    <div className="wfloor" />
    {!free ? <>
      <div className="wone" ref={frame}><Frame k={r.k} rot={r.rot} put={put} glow={fit} /></div>
      {/* 햇빛: 맞으면 바닥에 창 모양 그대로 비친다 */}
      {fit && <svg className="wlight" viewBox="0 0 100 100" preserveAspectRatio="none"><g transform={`rotate(${r.rot * 90} 50 50)`}><path d={FACE[r.k].d} fill="#fff3a8" /></g></svg>}
      {put && !put.bad && !fit && <Btn label="돌리기" className="wturn call" onTap={turn}><TurnIcon /></Btn>}
      <div className="tray wtray"><div className="cards">{r.pick.map((k) => <DragCard key={n + k} className={miss >= 2 && k === r.k && !put ? 'want' : ''} label={SHAPES[k].name[0]} art={<One k={k} />} onTap={() => choose(k)} onDrop={(e) => { if (over(e)) choose(k); else { sfx.tap(); say('창문에 대 봐!', 'Put it in the window!') } }} />)}</div></div>
      <div className="wdots">{ROUNDS.map((_, i) => <i key={i} className={i < n ? 'on' : i === n ? 'now' : ''} />)}</div>
    </> : <>
      <div className="wall5">{ROUNDS.map((w, i) => <button key={i} type="button" className="wsmall" aria-label={`${FACE[w.k].ko} 창문 유리 색 바꾸기`} onClick={() => { sfx.twinkle(); edit((s) => { s.glass = glass.map((c, j) => (j === i ? (c + 1) % GLASS.length : c)) }) }}><Frame k={w.k} rot={w.rot} glass={GLASS[glass[i]]} /></button>)}</div>
      <div className="wfloor5">{ROUNDS.map((w, i) => <svg key={i} viewBox="0 0 100 100" preserveAspectRatio="none"><g transform={`rotate(${w.rot * 90} 50 50)`}><path d={FACE[w.k].d} fill={GLASS[glass[i]]} /></g></svg>)}</div>
    </>}
    <Confetti k={yay} />
  </div>
}

/** 메뉴 카드 그림: 벽에 동그라미·세모·네모 창 */
export const WindowCardArt = () => <svg viewBox="0 0 160 140"><rect width="160" height="96" fill="#ffe7d6" /><rect y="96" width="160" height="44" fill="#f1cfa8" /><circle cx="36" cy="46" r="20" fill="#bfe6ff" stroke="#c9a37a" strokeWidth="5" /><path d="M80 24l22 40H58z" fill="#ffc2d1" stroke="#c9a37a" strokeWidth="5" strokeLinejoin="round" /><rect x="110" y="28" width="36" height="36" fill="#fff6c8" stroke="#c9a37a" strokeWidth="5" /><path d="M26 112h20l6 14H20zM70 110h20l8 16H62z" fill="#fff3a8" opacity=".8" /></svg>
