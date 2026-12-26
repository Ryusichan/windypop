// 무지개 스무디 실험 (기획 C05): 과일을 믹서에 넣고(끌거나 톡, 셋까지), 무슨 색이 될지 마음속으로 골라 본 뒤(고르지 않아도 된다)
// 믹서를 손가락으로 빙글빙글 문질러 갈면 과일 색이 섞인 스무디가 된다. 컵에 따르고 빨대·크림·딸기를 얹는다.
// 섞인 색은 과일 색을 섞어 계산한다 (맞히기가 아니라 보는 놀이: 고른 색과 달라도 "이런 색이 됐네!"라고만 한다).
import { useEffect, useRef, useState, type PointerEvent as RPE } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-kitchen-bg.webp'
import berryPic from '../english/word/strawberry.webp'
import bananaPic from '../english/word/banana.webp'
import orangePic from '../english/word/orange.webp'
import milkPic from '../english/word/milk.webp'
import carrotPic from '../english/word/carrot.webp'
import { jo } from '../think/art'
import './smoothie.css'

type Fruit = 'berry' | 'banana' | 'orange' | 'milk' | 'carrot'
const FRUIT: Record<Fruit, { ko: string; en: string; pic: string; c: [number, number, number] }> = {
  berry: { ko: '딸기', en: 'strawberry', pic: berryPic, c: [236, 64, 96] },
  banana: { ko: '바나나', en: 'banana', pic: bananaPic, c: [255, 226, 110] },
  orange: { ko: '오렌지', en: 'orange', pic: orangePic, c: [255, 160, 50] },
  milk: { ko: '우유', en: 'milk', pic: milkPic, c: [255, 255, 250] },
  carrot: { ko: '당근', en: 'carrot', pic: carrotPic, c: [250, 120, 40] },
}
const KINDS = Object.keys(FRUIT) as Fruit[]
/** 색 이름: 가장 가까운 것을 고른다 */
const NAMES: { ko: string; en: string; c: [number, number, number] }[] = [
  { ko: '빨강', en: 'red', c: [236, 64, 96] }, { ko: '분홍', en: 'pink', c: [246, 150, 170] }, { ko: '연분홍', en: 'light pink', c: [250, 200, 210] },
  { ko: '주황', en: 'orange', c: [252, 140, 45] }, { ko: '살구색', en: 'peach', c: [250, 180, 120] }, { ko: '노랑', en: 'yellow', c: [255, 226, 110] },
  { ko: '연노랑', en: 'light yellow', c: [255, 240, 180] }, { ko: '하양', en: 'white', c: [255, 255, 250] }, { ko: '산호색', en: 'coral', c: [246, 110, 80] },
]
const mix = (fs: Fruit[]): [number, number, number] => { const s = [0, 0, 0]; fs.forEach((f) => FRUIT[f].c.forEach((v, i) => (s[i] += v / fs.length))); return s.map(Math.round) as [number, number, number] }
const near = (c: number[]) => NAMES.reduce((b, n) => (Math.hypot(...n.c.map((v, i) => v - c[i])) < Math.hypot(...b.c.map((v, i) => v - c[i])) ? n : b))
const rgb = (c: number[]) => `rgb(${c.join(',')})`
const MAX = 3
type Top = 'straw' | 'cream' | 'berry'

export default function Smoothie({ back }: { back: () => void }) {
  const [n, setN] = useState(0)
  return <Play key={n} again={() => setN((x) => x + 1)} back={back} />
}

function Play({ again, back }: { again: () => void; back: () => void }) {
  const [jar, setJar] = useState<Fruit[]>([]), [guess, setGuess] = useState<number | null>(null), [spin, setSpin] = useState(0), [phase, setPhase] = useState<'fill' | 'blend' | 'cup'>('fill')
  const [tops, setTops] = useState<Top[]>([]), [party, setParty] = useState(0)
  const jarBox = useRef<HTMLDivElement>(null), last = useRef<[number, number] | null>(null), timers = useRef<number[]>([]), tick = useRef(0), spun = useRef(0)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { later(() => say('무지개 스무디를 만들자! 과일을 믹서에 넣어 줘.', "Let's make a rainbow smoothie! Put fruit in the blender."), 500) }, [])
  const color = mix(jar.length ? jar : ['milk']), name = near(color)
  // 고를 색 카드: 넣은 과일 색들과 섞인 색 (차례는 정해져 있다)
  const chips = jar.length >= 2 ? [...new Set([...jar.map((f) => near(FRUIT[f].c).ko), name.ko])].map((ko) => NAMES.find((x) => x.ko === ko)!) : []
  const add = (f: Fruit) => {
    if (phase !== 'fill') return
    if (jar.length >= MAX) { sfx.tap(); return say('믹서가 꽉 찼어! 빙글빙글 돌려 볼까?', 'The blender is full! Spin it!') }
    const j = [...jar, f]; setJar(j); setGuess(null); sfx.put(); say(FRUIT[f].ko + '!', FRUIT[f].en + '!')
    if (j.length === 2) later(() => say('무슨 색이 될까? 색을 골라 봐도 되고, 믹서를 빙글빙글 문질러도 돼.', 'What color will it be? Rub the blender round and round!'), 900)
  }
  const overJar = (e: { clientX: number; clientY: number }) => { const r = jarBox.current?.getBoundingClientRect(); return !!r && e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 40 && e.clientY < r.bottom + 30 }
  const pickGuess = (i: number) => { if (phase !== 'fill') return; setGuess(i); sfx.pop(); say(`${jo(chips[i].ko, '이', '가')} 될 것 같아? 돌려 보자!`, `${chips[i].en}? Let's see!`) }
  // 믹서 문지르기: 손가락이 움직인 만큼 간다
  const rub = (e: RPE) => {
    if (!jar.length || phase === 'cup') return
    const p: [number, number] = [e.clientX, e.clientY], q = last.current; last.current = p
    if (!q) return
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 2) return
    if (phase === 'fill') { setPhase('blend'); say('빙글빙글! 위잉!', 'Spin, spin!') }
    const s0 = spun.current, t = Math.min(100, s0 + d / 14); spun.current = t; setSpin(t)
    if (performance.now() - tick.current > 140) { tick.current = performance.now(); sfx.rub(1 + t / 100) }
    if (t >= 100 && s0 < 100) later(done, 50)
  }
  const done = () => {
    setPhase('cup'); setParty((p) => p + 1); sfx.yay()
    const g = guess !== null ? chips[guess] : null
    say(`${name.ko} 스무디가 됐어!${g ? (g.ko === name.ko ? ' 생각한 색이랑 같네!' : ` ${jo(g.ko, '을', '를')} 생각했는데 ${jo(name.ko, '이', '가')} 됐네! 신기하다.`) : ''} 위에 무엇을 얹을까?`, `It's a ${name.en} smoothie!`)
  }
  const topping = (t: Top) => { if (phase !== 'cup' || tops.includes(t)) return; setTops((x) => [...x, t]); sfx.pop(); say({ straw: '빨대!', cream: '크림!', berry: '딸기!' }[t], { straw: 'A straw!', cream: 'Cream!', berry: 'A strawberry!' }[t]) }
  if (import.meta.env.DEV) (window as unknown as { smoothie: unknown }).smoothie = { jar, phase, spin, name: name.ko, tops }

  return <div className="room full smoothie">
    <img className="mbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back} />
    {phase !== 'cup' ? <div className="mblender" ref={jarBox} aria-label="믹서 문지르기" role="button" onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); last.current = [e.clientX, e.clientY] }} onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') rub(e) }} onPointerUp={() => { last.current = null }}>
      <svg viewBox="0 0 200 300">
        <path d="M40 30h120l-14 190H54z" fill="#eaf6ff" opacity=".9" />
        <clipPath id="mjar"><path d="M42 32h116l-14 186H56z" /></clipPath>
        <g clipPath="url(#mjar)">
          {phase === 'fill' ? jar.map((f, i) => <rect key={i} x="30" y={218 - (i + 1) * 54} width="140" height="56" fill={rgb(FRUIT[f].c)} className="mlayer" />)
            : <g><rect x="30" y={218 - Math.max(jar.length, 1) * 54} width="140" height="200" fill={rgb(spin >= 100 ? color : mix(jar))} /><g className="mswirl" style={{ transform: `rotate(${spin * 9}deg)`, transformOrigin: '100px 160px' }}>{jar.map((f, i) => <path key={i} d={`M100 160q${30 + i * 10} -40 ${50 - i * 10} ${-60 + i * 20}`} stroke={rgb(FRUIT[f].c)} strokeWidth="16" fill="none" opacity={1 - spin / 100} strokeLinecap="round" />)}</g></g>}
        </g>
        <path d="M40 30h120l-14 190H54z" fill="none" stroke="#bcd6e8" strokeWidth="6" strokeLinejoin="round" />
        <rect x="34" y="18" width="132" height="16" rx="8" fill="#9ad0f5" />
        <path d="M46 222h108l10 52H36z" fill="#ff9db5" /><circle cx="100" cy="250" r="12" fill="#fff" opacity=".8" />
      </svg>
      {jar.length > 0 && <svg className="mring" viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="44" fill="none" stroke="#fff6" strokeWidth="7" /><circle cx="50" cy="50" r="44" fill="none" stroke="#ffd166" strokeWidth="7" strokeDasharray={`${(spin / 100) * 276} 276`} transform="rotate(-90 50 50)" strokeLinecap="round" /></svg>}
      {jar.length > 0 && phase === 'fill' && <span className="mhint" aria-hidden><svg viewBox="0 0 100 100"><path d="M78 50a28 28 0 1 1-8-20" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><path d="M76 16l-2 18-17-5z" fill="#fff" /></svg></span>}
    </div>
      : <div className="mcup" aria-label={name.ko + ' 스무디'}>
        <svg viewBox="0 0 200 300">
          {tops.includes('straw') && <path d="M120 20l-14 120" stroke="#ff6f91" strokeWidth="12" strokeLinecap="round" />}
          <path d="M44 80h112l-16 196H60z" fill={rgb(color)} />
          <path d="M44 80h112l-16 196H60z" fill="none" stroke="#ffffffaa" strokeWidth="6" strokeLinejoin="round" />
          <path d="M62 100l8 150" stroke="#ffffff66" strokeWidth="8" strokeLinecap="round" />
          {tops.includes('cream') && <path d="M48 84q10-34 30-26 10-24 32-12 22-12 28 14 18 2 12 24z" fill="#fffaf0" />}
          {tops.includes('berry') && <image href={berryPic} x="118" y="30" width="60" height="60" />}
        </svg>
      </div>}
    {phase === 'fill' && chips.length > 0 && <div className="mchips">{chips.map((c, i) => <Btn key={c.ko} label={c.ko + ' 색 고르기'} on={guess === i} className="mchip" onTap={() => pickGuess(i)}><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill={rgb(c.c)} stroke="#fff" strokeWidth="4" /></svg></Btn>)}</div>}
    {phase !== 'cup' ? <div className="tray mtray">{KINDS.map((f) => <DragCard key={f} label={FRUIT[f].ko} art={<img src={FRUIT[f].pic} alt="" draggable={false} />} onTap={() => add(f)} onDrop={(e) => { if (overJar(e)) add(f); else { sfx.tap(); say('믹서에 넣어 봐!', 'Put it in the blender!') } }} />)}</div>
      : <div className="mtops">{(['straw', 'cream', 'berry'] as Top[]).map((t) => <Btn key={t} label={{ straw: '빨대', cream: '크림', berry: '딸기 얹기' }[t]} on={tops.includes(t)} className="mtop" onTap={() => topping(t)}>{t === 'straw' ? <svg viewBox="0 0 60 60"><path d="M38 6 24 54" stroke="#ff6f91" strokeWidth="9" strokeLinecap="round" /></svg> : t === 'cream' ? <svg viewBox="0 0 60 60"><path d="M8 44q4-20 18-16 6-18 20-8 12-4 10 24z" fill="#fffaf0" stroke="#f3dcae" strokeWidth="3" /></svg> : <img src={berryPic} alt="" draggable={false} />}</Btn>)}</div>}
    {phase === 'cup' && <Btn label="또 만들기" className="go big mnext" onTap={() => { sfx.pop(); again() }}><NextIcon /></Btn>}
  </div>
}

/** 메뉴판 카드 그림: 알록달록 스무디 컵 */
export const SmoothieCardArt = () => <svg viewBox="0 0 400 350"><path d="M110 90h120l-16 230h-88z" fill="#f69aaa" /><path d="M116 90h108l-4 60H120z" fill="#ffe26e" /><path d="M120 150h100l-4 60H124z" fill="#ffa032" /><path d="M200 20l-16 120" stroke="#ff6f91" strokeWidth="14" strokeLinecap="round" /><image href={berryPic} x="250" y="190" width="110" height="110" /><image href={bananaPic} x="250" y="60" width="110" height="110" /></svg>
