import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { COLORS, COLOR_NAMES, hex, shade } from '../core/colors'
import { Btn, CheckIcon, DragCard, Hand, UndoIcon, svgPoint } from '../core/ui'
import { lastLine, say } from '../core/voice'
import { sfx } from '../core/sfx'
import type { Dish, Placed, Stroke } from '../core/types'
import { ToolIcon } from '../fashion/art'
import { line } from '../doll/Doll'
import { COOKIES, DishArt, FILL, FOOD, Food, LAYERS, RAINBOW, TOP, TopIcon } from './food'
import type { Step } from './recipes'
import { take } from '../garden/food'

export interface StepProps<T extends Step['t']> { step: Extract<Step, { t: T }>; dish: Dish; set: (f: (d: Dish) => Dish) => void; done: () => void }
type P = { x: number; y: number }
const NUM = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟'], NUM_EN = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']
const count = (i: number) => say(`${NUM[i] ?? ''}!`, `${NUM_EN[i] ?? ''}!`)
/** 받침이 있으면 을, 없으면 를 */
const obj = (w: string) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '을' : '를')

/** 조리대. 손가락을 조리대 좌표(1000×620)로 바꿔 준다 */
function Table({ children, down, move, up }: { children: ReactNode; down?: (p: P) => void; move?: (p: P, q: P) => void; up?: (p: P) => void }) {
  const svg = useRef<SVGSVGElement>(null), last = useRef<P | null>(null)
  const at = (e: RPE) => { const p = svgPoint(svg.current!, e); return { x: p.x, y: p.y } }
  const end = (e: RPE) => { if (!last.current) return; last.current = null; up?.(at(e)) }
  return <svg ref={svg} className="table" viewBox="0 0 1000 620" onPointerDown={(e) => { if (last.current) return; svg.current!.setPointerCapture(e.pointerId); last.current = at(e); down?.(last.current) }}
    onPointerMove={(e) => { const q = last.current; if (!q) return; const p = at(e); last.current = p; move?.(p, q) }} onPointerUp={end} onPointerCancel={end}>{children}</svg>
}
/** 정원에서 딴 재료면 하나 꺼내 쓰고 자랑한다. 없으면 평소처럼 */
function useHarvest(foods: string[], ko: string, en: string) {
  const [mine, setMine] = useState<string[]>([]), did = useRef(false)
  useEffect(() => { if (did.current) return; did.current = true; const got = take([...new Set(foods)]); setMine(got)
    if (!got.length) { say(ko, en); return }
    // 두 말로 나누어 하나씩 녹음할 수 있게: 자랑 → (끝나면, 그사이 다른 말이 없었을 때만) 할 일
    const brag = `우리 정원에서 딴 ${FOOD[got[0]].name[0]}네!`
    say(brag, undefined, () => { if (lastLine() === brag) say(ko, en) })
  }, [])
  return mine
}
/** 정원에서 왔다는 표시: 작은 바구니 */
const FromGarden = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`} className="plop"><circle r="34" fill="#fffdf8" /><path d="M-14-2Q-14-20 0-20T14-2" fill="none" stroke="#c99468" strokeWidth="5" /><path d="M-20-4H20L16 18Q15 21 11 21H-11Q-15 21-16 18Z" fill="#e3b98a" /><path d="M-4-6Q-16-14-14-22 0-20 1-6ZM3-6Q14-12 13-19 3-18 1-6Z" fill="#7cc47f" /></g>
/** 한 번만 끝내기 */
const useOnce = (done: () => void) => { const r = useRef(false); return (ms = 900) => { if (r.current) return; r.current = true; sfx.twinkle(); setTimeout(done, ms) } }
const beat = { t: 0 }
const soft = (f: () => void, ms = 120) => { const n = performance.now(); if (n - beat.t > ms) { beat.t = n; f() } }

const Bowl = ({ c, level = 1, turn = 0, children }: { c: string; level?: number; turn?: number; children?: ReactNode }) => <>
  <ellipse cx="500" cy="572" rx="200" ry="24" fill="#a8604022" /><path d="M270 330H730C726 500 640 580 500 580S274 500 270 330Z" fill="#9fd6f7" /><path d="M270 330H730L727 366Q500 420 273 366Z" fill="#bfe6fb" />
  <ellipse cx="500" cy="330" rx="230" ry="70" fill="#eaf6ff" />
  {level > 0 && <><ellipse cx="500" cy={352 - level * 14} rx={160 + level * 50} ry={44 + level * 18} fill={c === 'rainbow' ? RAINBOW[0] : c} />
    {c === 'rainbow' && RAINBOW.slice(1).map((r, i) => <ellipse key={r} cx="500" cy="338" rx={170 - i * 38} ry={50 - i * 11} fill={r} />)}
    <g transform="translate(500 338) scale(1 .3)"><path d="M0 0C30-20 60 20 20 50-40 80-110 20-80-50-40-130 90-130 130-30" fill="none" stroke={shade(c === 'rainbow' ? '#ffffff' : c, -0.12)} strokeWidth="9" strokeLinecap="round" opacity=".55" transform={`rotate(${turn})`} /></g></>}
  {children}
  <path d="M270 330A230 70 0 0 0 730 330" fill="none" stroke="#bfe6fb" strokeWidth="9" />
</>

// ---------------------------------------------------------------- 담기
function Gather({ step, done }: StepProps<'gather'>) {
  const fin = useOnce(done), n = step.items.length
  const home = (i: number) => ({ x: 500 + (i - (n - 1) / 2) * Math.min(230, 860 / n), y: 130 + (i % 2) * 30 })
  const [inn, setIn] = useState<boolean[]>(() => step.items.map(() => false)), [held, setHeld] = useState<{ i: number } & P | null>(null)
  const start = useRef<P>({ x: 0, y: 0 })
  const mine = useHarvest(step.items, '재료를 그릇에 쏙쏙 담아 볼까?', "Let's put everything in the bowl!")
  const add = (i: number) => {
    const next = inn.map((v, k) => v || k === i), k = next.filter(Boolean).length
    setIn(next); sfx.put(); const f = FOOD[step.items[i]]; say(`${f.name[0]} 퐁당!`, `${f.name[1]}!`)
    if (k === n) fin(1200)
  }
  return <Table down={(p) => { let b = -1, m = 100; step.items.forEach((_, i) => { if (inn[i]) return; const h = home(i), d = Math.hypot(h.x - p.x, h.y - p.y); if (d < m) { m = d; b = i } }); if (b >= 0) { start.current = p; setHeld({ i: b, ...p }); sfx.pop() } }}
    move={(p) => setHeld((h) => h && { ...h, ...p })}
    up={(p) => { const h = held; setHeld(null); if (!h) return; const tap = Math.hypot(p.x - start.current.x, p.y - start.current.y) < 24; if (tap || (p.y > 230 && Math.abs(p.x - 500) < 320)) add(h.i) }}>
    <rect x="40" y="206" width="920" height="22" rx="11" fill="#e3b98a" />
    <Bowl c="#fffaf0" level={inn.some(Boolean) ? 0.5 : 0}>{step.items.map((k, i) => inn[i] && <g key={i} className="plop"><Food k={k} x={500 + (i - (n - 1) / 2) * 74} y={310 + (i % 2) * 16} s={1.15} r={(i % 3 - 1) * 14} /></g>)}</Bowl>
    {step.items.map((k, i) => { if (inn[i]) return null; const on = held?.i === i, h = home(i); return <g key={i}><Food k={k} x={on ? held!.x : h.x} y={on ? held!.y - 20 : h.y} s={on ? 2 : 1.75} />{!on && mine.includes(k) && <FromGarden x={h.x + 56} y={h.y - 46} />}</g> })}
    {!inn.some(Boolean) && !held && <Hand x={home(0).x + 20} y={250} d="down" />}
  </Table>
}

// ---------------------------------------------------------------- 씻기
function Wash({ step, done }: StepProps<'wash'>) {
  const fin = useOnce(done), n = step.items.length, at = (i: number) => 500 + (i - (n - 1) / 2) * 230
  const [v, setV] = useState<number[]>(() => step.items.map(() => 0)), cur = useRef(v), [touch, setTouch] = useState(false)
  const mine = useHarvest(step.items, '뽀득뽀득 문질러서 씻어 줘!', "Let's wash them!")
  const rub = (p: P, q: P) => {
    const i = step.items.findIndex((_, k) => Math.abs(at(k) - p.x) < 115)
    if (i < 0 || cur.current[i] >= 1) return
    const was = cur.current[i], now = Math.min(1, was + Math.hypot(p.x - q.x, p.y - q.y) / 900)
    cur.current = cur.current.map((x, k) => (k === i ? now : x)); setV(cur.current); soft(sfx.foam)
    if (was < 1 && now >= 1) { sfx.ding(); say(`${FOOD[step.items[i]].name[0]}, 깨끗해!`, 'All clean!'); if (cur.current.every((x) => x >= 1)) fin(1100) }
  }
  return <Table down={() => setTouch(true)} move={rub}>
    <path d="M470 0V70Q470 100 500 100" fill="none" stroke="#b8c6d3" strokeWidth="34" strokeLinecap="round" /><ellipse cx="500" cy="106" rx="30" ry="12" fill="#a3b3c2" />
    <rect x="90" y="300" width="820" height="250" rx="60" fill="#dfe9f2" /><rect x="120" y="322" width="760" height="200" rx="46" fill="#b9e2f8" />
    <g className="flow"><rect x="482" y="108" width="36" height="260" rx="18" fill="#bfe8fb" opacity=".85" /></g>
    {step.items.map((k, i) => <g key={i}><Food k={k} x={at(i)} y={400} s={2.3} />{mine.includes(k) && <FromGarden x={at(i) - 76} y={322} />}
      {v[i] < 1 && [[-40, -20], [30, 10], [-10, 40], [44, -40]].map(([x, y], j) => <ellipse key={j} cx={at(i) + x} cy={400 + y} rx="15" ry="11" fill="#b98f6a" opacity={Math.max(0, 0.6 - v[i] * 0.7)} />)}
      {v[i] > 0.05 && v[i] < 1 && Array.from({ length: 9 }, (_, j) => <circle key={j} cx={at(i) + Math.cos(j * 2.4) * (30 + j * 8)} cy={400 + Math.sin(j * 2.4) * (24 + j * 6)} r={9 + (j % 3) * 6} fill="#fff" opacity=".85" />)}
      {v[i] >= 1 && <g transform={`translate(${at(i) + 60} 330) scale(3)`} className="plop"><path d="M0-10Q1.500-1.500 10 0 1.500 1.500 0 10-1.500 1.500-10 0-1.500-1.500 0-10Z" fill="#fff6c9" /></g>}</g>)}
    {!touch && <Hand x={at(0) + 20} y={440} d="rub" />}
  </Table>
}

// ---------------------------------------------------------------- 자르기
function Cut({ step, done }: StepProps<'cut'>) {
  const fin = useOnce(done), n = step.n, S = 4.4, half = 200
  const lines = useMemo(() => Array.from({ length: n }, (_, i) => 500 - half + ((i + 1) * half * 2) / (n + 1)), [n])
  const [cut, setCut] = useState<boolean[]>(() => lines.map(() => false)), c = useRef(cut), run = useRef<Record<number, number>>({}), [knife, setKnife] = useState<P | null>(null)
  const mine = useHarvest([step.item], `점선을 따라 ${obj(FOOD[step.item].name[0])} 쓱싹 잘라 봐!`, 'Cut, cut, cut!')
  const slice = (p: P, q: P) => {
    setKnife(p)
    // 가장 가까운 점선 하나에 위아래 움직임을 모은다
    let b = -1, m = 70; lines.forEach((x, i) => { if (!c.current[i] && Math.abs(x - p.x) < m) { m = Math.abs(x - p.x); b = i } })
    if (b < 0) return
    run.current[b] = (run.current[b] ?? 0) + Math.abs(p.y - q.y)
    if (run.current[b] > 170) {
      c.current = c.current.map((v, i) => v || i === b); setCut(c.current); sfx.cut(); const k = c.current.filter(Boolean).length; count(k - 1)
      if (k === n) fin(1200)
    }
  }
  return <Table down={(p) => setKnife(p)} move={slice} up={() => setKnife(null)}>
    <rect x="150" y="130" width="700" height="420" rx="50" fill="#e3b07a" /><rect x="170" y="146" width="660" height="376" rx="40" fill="#f2cc9c" /><circle cx="790" cy="190" r="16" fill="#d99f66" />
    <defs>{Array.from({ length: n + 1 }, (_, i) => <clipPath key={i} id={'cut' + i}><rect x={i ? lines[i - 1] : 0} width={(lines[i] ?? 1000) - (i ? lines[i - 1] : 0)} y="0" height="620" /></clipPath>)}</defs>
    {Array.from({ length: n + 1 }, (_, i) => { const left = cut.slice(0, i).filter(Boolean).length, all = cut.filter(Boolean).length; return <g key={i} style={{ transform: `translateX(${(left - all / 2) * 34}px)`, transition: 'transform .25s' }}><g clipPath={`url(#cut${i})`}><Food k={step.item} x={500} y={335} s={S} /></g></g> })}
    {lines.map((x, i) => !cut[i] && <path key={x} d={`M${x} 150V520`} stroke="#fff" strokeWidth="8" strokeDasharray="18 16" strokeLinecap="round" />)}
    {mine.length > 0 && <FromGarden x={216} y={186} />}
    {knife && <g transform={`translate(${knife.x} ${knife.y})`} pointerEvents="none"><path d="M-8-150H16Q26-70 4 10L-8 10Z" fill="#dfe7ee" /><rect x="-10" y="-250" width="28" height="104" rx="13" fill="#ff9fbc" /></g>}
    {!cut.some(Boolean) && !knife && <Hand x={lines[0] + 8} y={300} d="down" />}
  </Table>
}

// ---------------------------------------------------------------- 달걀 깨기
function Crack({ step, done }: StepProps<'crack'>) {
  const fin = useOnce(done), [i, setI] = useState(0), [hit, setHit] = useState(0), wait = useRef(false)
  useEffect(() => { say('달걀을 톡톡톡 두드려 봐!', `${NUM_EN[step.n - 1]} eggs, please!`) }, [step.n])
  const tap = () => {
    if (wait.current || i >= step.n) return
    sfx.crack()
    if (hit < 2) return setHit(hit + 1)
    wait.current = true; setHit(3); count(i); sfx.foam()
    setTimeout(() => { wait.current = false; setHit(0); setI(i + 1); if (i + 1 === step.n) fin(700) }, 850)
  }
  return <Table down={tap}>
    <Bowl c="#fff3cf" level={i ? 0.6 : 0}>{Array.from({ length: i }, (_, k) => <g key={k}><ellipse cx={500 + (k - (step.n - 1) / 2) * 120} cy="332" rx="58" ry="24" fill="#fff" opacity=".8" /><ellipse cx={500 + (k - (step.n - 1) / 2) * 120} cy="326" rx="30" ry="16" fill="#ffb93d" /></g>)}</Bowl>
    {Array.from({ length: step.n - i - 1 }, (_, k) => <Food key={k} k="egg" x={830 + k * 90 - (step.n - 2) * 30} y={180} s={1.4} />)}
    {i < step.n && (hit < 3 ? <g key={i + '.' + hit} className={hit ? 'shake' : ''}><Food k="egg" x={500} y={186} s={3.3} />{hit > 0 && <path d="M410 190l36-26 28 30 34-34 32 32 30-26 24 20" fill="none" stroke="#a9745a" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />}{hit > 1 && <path d="M446 164l-8-34 22-16M508 160l10-36 26-8M540 192l-4 34 22 18" fill="none" stroke="#a9745a" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />}</g>
      : <><g className="shell l"><path d="M392 170C400 90 440 40 490 40V150l-20-18-24 30-26-20Z" fill="#fff8ee" stroke="#f0cdb0" strokeWidth="5" /></g><g className="shell r"><path d="M608 170C600 90 560 40 510 40V150l20-18 24 30 26-20Z" fill="#fff8ee" stroke="#f0cdb0" strokeWidth="5" /></g><g className="fall"><ellipse cx="500" cy="190" rx="60" ry="30" fill="#fff" opacity=".9" /><circle cx="500" cy="186" r="28" fill="#ffb93d" /></g></>)}
    {hit === 0 && i === 0 && <Hand x={540} y={200} d="tap" />}
  </Table>
}

// ---------------------------------------------------------------- 젓기
const mix = (a: string, b: string, t: number) => { const f = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const x = f(a), y = f(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }
function Stir({ step, done }: StepProps<'stir'>) {
  const fin = useOnce(done), [v, setV] = useState(0), r = useRef(0), [tip, setTip] = useState<P | null>(null), said = useRef(false)
  useEffect(() => { say('빙글빙글 저어 줘!', 'Stir, stir, stir!') }, [])
  const go = (p: P, q: P) => {
    setTip(p); r.current += Math.min(90, Math.hypot(p.x - q.x, (p.y - q.y) * 2.2)); setV(r.current); soft(() => sfx.rub(0.6), 150)
    if (r.current > 2600 && !said.current) { said.current = true; say('잘 섞이고 있어!', 'Well done!') }
    if (r.current > 5200) fin(800)
  }
  const k = Math.min(1, v / 5200), c = step.to === 'rainbow' ? (k > 0.6 ? 'rainbow' : mix(step.from, '#ffd9e6', k / 0.6)) : mix(step.from, step.to, k)
  const x = tip ? Math.max(330, Math.min(670, tip.x)) : 560, y = tip ? Math.max(290, Math.min(380, tip.y)) : 330
  return <Table down={setTip} move={go} up={() => setTip(null)}>
    <Bowl c={c} turn={v / 6}>{step.bits && Array.from({ length: 14 }, (_, i) => { const a = i * 2.4 + v / 260, d = 30 + i * 10; return <circle key={i} cx={500 + Math.cos(a) * d} cy={338 + Math.sin(a) * d * 0.28} r="8" fill={step.bits![i % step.bits!.length]} /> })}</Bowl>
    <g transform={`translate(${x} ${y}) rotate(${(x - 500) / 14})`} pointerEvents="none"><path d="M0 24C-44 0-36-70 0-104 36-70 44 0 0 24ZM0 24C-18 0-16-70 0-104 16-70 18 0 0 24Z" fill="none" stroke="#c6d2dc" strokeWidth="8" /><rect x="-11" y="-250" width="22" height="150" rx="11" fill="#ffb3c8" /></g>
    {!v && <Hand x={540} y={350} d="circle" />}
  </Table>
}

// ---------------------------------------------------------------- 반죽 밀기
function Roll({ done }: StepProps<'roll'>) {
  const fin = useOnce(done), [v, setV] = useState(0), r = useRef(0), [y, setY] = useState(330)
  useEffect(() => { say('밀대로 쭉쭉 밀어 봐!', 'Roll it out!') }, [])
  const k = Math.min(1, v / 2200)
  return <Table down={(p) => setY(p.y)} move={(p, q) => { setY(Math.max(200, Math.min(480, p.y))); r.current += Math.min(80, Math.hypot(p.x - q.x, p.y - q.y)); setV(r.current); soft(() => sfx.rub(0.5), 150); if (r.current > 2200) fin(700) }}>
    <rect x="60" y="130" width="880" height="440" rx="50" fill="#f2cc9c" />{[[180, 200], [820, 230], [240, 500], [760, 520], [880, 420]].map(([x, yy]) => <ellipse key={x} cx={x} cy={yy} rx="46" ry="16" fill="#fff" opacity=".7" />)}
    <ellipse cx="500" cy={352} rx={130 + k * 240} ry={96 + k * 94} fill="#e5c48c" /><ellipse cx="500" cy={340 - (1 - k) * 26} rx={130 + k * 240} ry={96 + k * 94} fill="#f7dda9" />
    <g transform={`translate(500 ${y})`} pointerEvents="none"><rect x="-400" y="-15" width="800" height="30" rx="15" fill="#ff9fbc" /><rect x="-310" y="-38" width="620" height="76" rx="34" fill="#e3b07a" /><path d="M-280-16H280" stroke="#f2cc9c" strokeWidth="10" strokeLinecap="round" /></g>
    {!v && <Hand x={520} y={380} d="down" />}
  </Table>
}

// ---------------------------------------------------------------- 쿠키 모양 찍기
function Stamp({ set, dish, done }: StepProps<'stamp'>) {
  const fin = useOnce(done), [k, setK] = useState('bear'), made = dish.layers ?? []
  const spot = [[280, 250], [440, 210], [600, 250], [360, 390], [530, 390]]
  useEffect(() => { say('어떤 모양으로 찍을까? 골라서 반죽을 콕!', 'Pick a shape!') }, [])
  const NAME: Record<string, string> = { bear: '곰', cat: '고양이', bunny: '토끼', star: '별', heart: '하트' }
  const press = (p: P) => {
    if (p.y > 500) { const i = Math.round((p.x - 240) / 130); const n = Object.keys(COOKIES)[i]; if (n) { setK(n); sfx.pop(); say(NAME[n] + '!') } return }
    if (made.length >= 5) return
    set((d) => ({ ...d, layers: [...(d.layers ?? []), k] })); sfx.put(); count(made.length)
    if (made.length === 4) fin(900)
  }
  return <Table down={press}>
    <ellipse cx="440" cy="310" rx="330" ry="185" fill="#e5c48c" /><ellipse cx="440" cy="298" rx="330" ry="185" fill="#f7dda9" />
    {made.map((m, i) => <g key={i} transform={`translate(${spot[i].join(' ')}) scale(1.450)`} className="plop"><path d={COOKIES[m]} fill="#f3c98d" stroke="#e0b075" strokeWidth="5" strokeLinejoin="round" /></g>)}
    {Object.keys(COOKIES).map((c, i) => <g key={c} transform={`translate(${240 + i * 130} 560)`}><circle r="58" fill={k === c ? '#ffe1e9' : '#fff'} stroke={k === c ? '#ff9db5' : '#f3e2d6'} strokeWidth="6" /><path d={COOKIES[c]} fill="#bfe0f5" stroke="#8fbfe0" strokeWidth="6" strokeLinejoin="round" transform="scale(.750)" /></g>)}
    {!made.length && <Hand x={spot[0][0] + 10} y={spot[0][1]} d="tap" />}
  </Table>
}

// ---------------------------------------------------------------- 붓기
function Pour({ step, dish, done }: StepProps<'pour'>) {
  const fin = useOnce(done), [v, setV] = useState(0), [on, setOn] = useState(false), raf = useRef(0)
  const c = step.c === 'juice' ? hex(dish.colors.juice ?? 'peach') : step.c
  useEffect(() => { say('꾹 누르고 있으면 쪼르르 따라져!', 'Pour it in!') }, [])
  useEffect(() => {
    if (!on) return
    let last = performance.now()
    const f = (t: number) => { const d = (t - last) / 2600; last = t; soft(sfx.water, 260); setV((x) => Math.min(1, x + d)); raf.current = requestAnimationFrame(f) }
    raf.current = requestAnimationFrame(f)
    return () => cancelAnimationFrame(raf.current)
  }, [on])
  useEffect(() => { if (v >= 1) { setOn(false); fin(700) } }, [v >= 1])
  const top = 560 - v * (step.into === 'glass' ? 270 : 130)
  return <Table down={() => v < 1 && setOn(true)} up={() => setOn(false)}>
    {on && <path d={`M470 190Q500 190 500 230V${top}`} fill="none" stroke={c} strokeWidth="32" strokeLinecap="round" />}
    {step.into === 'glass' && <><path d="M385 240H615L585 570H415Z" fill="#ffffff99" /><clipPath id="glass"><path d="M395 240H605L577 562H423Z" /></clipPath><rect x="380" y={top} width="240" height="400" fill={c} clipPath="url(#glass)" /><path d="M420 270 438 530" stroke="#fff" strokeWidth="12" strokeLinecap="round" opacity=".7" /></>}
    {step.into === 'tin' && <><clipPath id="tin"><path d="M300 420H700V570Q500 600 300 570Z" /></clipPath><path d="M290 420H710V570Q500 606 290 570Z" fill="#cfd9e2" /><rect x="300" y={top} width="400" height="300" fill={c} clipPath="url(#tin)" /><path d="M280 412H720V430H280Z" fill="#b5c3cf" /></>}
    {step.into === 'cups' && [300, 500, 700].map((x, i) => <g key={x}><path d={`M${x - 80} 430H${x + 80}L${x + 56} 580H${x - 56}Z`} fill={['#ff9fbc', '#9fd6f7', '#ffdf7e'][i]} /><ellipse cx={x} cy="432" rx="78" ry="18" fill="#fff" /><ellipse cx={x} cy={434} rx={78 * Math.min(1, Math.max(0, v * 3 - i))} ry={18 * Math.min(1, Math.max(0, v * 3 - i))} fill={c} /></g>)}
    {step.into === 'pot' && <><clipPath id="pot"><path d="M290 390H710V540Q700 580 660 580H340Q300 580 290 540Z" /></clipPath><path d="M280 390H720V540Q710 590 660 590H340Q290 590 280 540Z" fill="#ff9d94" /><rect x="292" y={top} width="416" height="300" fill={c} clipPath="url(#pot)" /><rect x="220" y="410" width="70" height="34" rx="17" fill="#f27a70" /><rect x="710" y="410" width="70" height="34" rx="17" fill="#f27a70" /></>}
    <g style={{ transition: 'transform .3s', transformOrigin: '340px 180px', transform: on ? 'rotate(52deg)' : 'none' }}><path d="M230 60H430L460 100 430 130V270Q430 300 400 300H260Q230 300 230 270Z" fill="#fff" /><path d="M238 150H422V268Q422 292 400 292H260Q238 292 238 268Z" fill={c} opacity=".9" /><path d="M230 110C150 100 150 250 230 240" fill="none" stroke="#fff" strokeWidth="24" /></g>
    {!on && v < 1 && <Hand x={350} y={230} d="tap" />}
  </Table>
}

// ---------------------------------------------------------------- 익히기
function Heat(p: StepProps<'heat'>) { return p.step.by === 'oven' ? <Oven {...p} /> : p.step.by === 'pan' ? <Pan {...p} /> : p.step.by === 'pot' ? <Pot {...p} /> : <Blender {...p} /> }
function Oven({ step, dish, set, done }: StepProps<'heat'>) {
  const fin = useOnce(done), [at, setAt] = useState<P | null>(null), [st, setSt] = useState<'out' | 'in' | 'done'>('out')
  const raw: Dish = step.what === 'dish' ? dish : { ...dish, recipe: step.what, colors: {}, toppings: [], lines: [] }
  useEffect(() => { say('오븐에 쏙 넣어 줘!', 'Into the oven!') }, [])
  const put = () => {
    setSt('in'); sfx.put(); say('노릇노릇 맛있게 구워져라!', 'Baking...')
    const t = setInterval(() => sfx.sizzle(), 700)
    setTimeout(() => { clearInterval(t); setSt('done'); sfx.ding(); if (step.what === 'dish') set((d) => ({ ...d, colors: { ...d.colors, melt: '1' } })); say('띵동! 다 구워졌어!', 'Ding! Ready!'); fin(2000) }, 3600)
  }
  const item = (s: number) => <g transform={`scale(${s}) translate(-200 -220)`} opacity={1}><DishArt d={raw} /></g>
  return <Table down={(p) => { if (st === 'out') setAt(p) }} move={(p) => st === 'out' && setAt(p)} up={(p) => { setAt(null); if (st === 'out' && (p.x > 420 || p.x < 360)) put() }}>
    <rect x="450" y="60" width="480" height="510" rx="46" fill="#ffd0dc" /><rect x="450" y="60" width="480" height="100" rx="46" fill="#ffb3c8" />{[530, 600, 670].map((x) => <circle key={x} cx={x} cy="110" r="20" fill="#fff" />)}<rect x="760" y="90" width="120" height="40" rx="20" fill="#fff" />
    {st === 'in' && <rect x="766" y="96" className="timer" width="108" height="28" rx="14" fill="#ffb347" />}
    <rect x="500" y="190" width="380" height="320" rx="36" fill={st === 'in' ? '#ffb45e' : '#8f7284'} className={st === 'in' ? 'glow' : ''} /><path d="M520 440H860M520 464H860" stroke="#cfb9c6" strokeWidth="8" strokeLinecap="round" />
    {st !== 'out' && <g transform="translate(690 350)" className={st === 'done' ? 'plop' : ''}>{item(0.8)}</g>}
    {st !== 'done' && <rect x="500" y="190" width="380" height="320" rx="36" fill="#fff" opacity={st === 'in' ? 0.22 : 0} />}
    {st === 'out' && <g transform={`translate(${at?.x ?? 220} ${at?.y ?? 370})`}>{item(at ? 0.8 : 0.95)}</g>}
    {st === 'done' && [600, 690, 780].map((x, i) => <path key={x} className="steam" style={{ animationDelay: i * 0.3 + 's' }} d={`M${x} 250q-20-30 0-60t0-60`} fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" />)}
    {st === 'out' && !at && <Hand x={270} y={400} d="right" />}
  </Table>
}
function Pan({ done }: StepProps<'heat'>) {
  const fin = useOnce(done), [flip, setFlip] = useState(0), go = useRef(false), y0 = useRef(0)
  useEffect(() => { say('위로 휙! 하고 뒤집어 봐!', 'Flip it!'); const t = setInterval(sfx.sizzle, 900); return () => clearInterval(t) }, [])
  const toss = () => { if (go.current || flip >= 3) return; go.current = true; sfx.whee(); setFlip((n) => n + 1); setTimeout(() => { go.current = false; sfx.put(); count(flip); if (flip === 2) fin(700) }, 700) }
  return <Table down={(p) => { y0.current = p.y }} move={(p) => { if (y0.current - p.y > 50) { y0.current = -999; toss() } }} up={(p) => { if (Math.abs(p.y - y0.current) < 20) toss() }}>
    <rect x="200" y="500" width="600" height="80" rx="30" fill="#dfe7ee" />{[380, 440, 500, 560].map((x) => <path key={x} className="flame" d={`M${x} 470q20 26 0 44-20-18 0-44z`} fill="#ff9d4d" />)}
    <rect x="720" y="386" width="250" height="34" rx="17" fill="#b07a56" /><ellipse cx="470" cy="416" rx="280" ry="80" fill="#6f6474" /><ellipse cx="470" cy="404" rx="252" ry="62" fill="#85798b" />
    <g key={flip} className={flip ? 'toss' : ''} transform-origin="470 380"><g transform="translate(470 384) scale(3.400 2.600)"><ellipse rx="38" ry="20" cy="5" fill={shade('#c77a5c', -0.1 * flip)} /><ellipse rx="38" ry="20" fill={mix('#e79a86', '#9a6148', flip / 3)} />{flip > 0 && <path d="M-22-6 0 10M-8-13 18 6M8-15 26-2" stroke="#7d4d39" strokeWidth="3.500" strokeLinecap="round" />}</g></g>
    {[330, 600, 470].map((x, i) => <path key={x} className="steam" style={{ animationDelay: i * 0.4 + 's' }} d={`M${x} 300q-20-30 0-60t0-60`} fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" />)}
    {!flip && <g transform="rotate(180 500 300)"><Hand x={500} y={240} d="down" /></g>}
  </Table>
}
function Pot({ dish, set, done }: StepProps<'heat'>) {
  const fin = useOnce(done), [v, setV] = useState(0), r = useRef(0), [tip, setTip] = useState<P | null>(null)
  const pick = ['red', 'peach', 'pink', 'brown']
  useEffect(() => { say('보글보글! 주걱으로 저어 줘. 양념 색도 골라 봐!', 'Bubble, bubble!'); const t = setInterval(sfx.foam, 700); return () => clearInterval(t) }, [])
  const soup = dish.colors.soup ?? 'red'
  return <Table down={(p) => { if (p.x > 840) { const i = Math.floor((p.y - 120) / 110); if (pick[i]) { set((d) => ({ ...d, colors: { ...d.colors, soup: pick[i] } })); sfx.pop(); say(COLOR_NAMES[pick[i]][0] + ' 양념!') } } else setTip(p) }}
    move={(p, q) => { if (!tip) return; setTip(p); r.current += Math.min(80, Math.hypot(p.x - q.x, p.y - q.y)); setV(r.current); if (r.current > 3600) fin(800) }} up={() => setTip(null)}>
    {[360, 430, 500, 570, 640].map((x) => <path key={x} className="flame" d={`M${x} 540q22 30 0 52-22-22 0-52z`} fill="#ff9d4d" />)}
    <path d="M230 290H770V450Q760 530 690 530H310Q240 530 230 450Z" fill="#ff9d94" /><rect x="160" y="320" width="76" height="38" rx="19" fill="#f27a70" /><rect x="764" y="320" width="76" height="38" rx="19" fill="#f27a70" />
    <ellipse cx="500" cy="290" rx="270" ry="84" fill="#ffc5be" /><ellipse cx="500" cy="296" rx="248" ry="70" fill={hex(soup)} />
    {Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + v / 500, d = 60 + (i % 4) * 44; return <g key={i} transform={`translate(${500 + Math.cos(a) * d} ${294 + Math.sin(a) * d * 0.3}) rotate(${i * 47 + v / 30})`}>{i % 4 === 3 ? <path d="M-24 14 0-18 24 14Z" fill="#f4d3a4" stroke="#e7b77b" strokeWidth="5" strokeLinejoin="round" /> : <rect x="-36" y="-11" width="72" height="22" rx="11" fill={shade(soup, 0.62)} />}</g> })}
    {Array.from({ length: 8 }, (_, i) => <circle key={i} className="bub" style={{ animationDelay: `${(i % 5) * 0.23}s` }} cx={330 + i * 48} cy={300 + (i % 3) * 16} r={8 + (i % 3) * 5} fill={shade(soup, 0.4)} />)}
    {tip && <g transform={`translate(${Math.max(290, Math.min(710, tip.x))} ${Math.max(260, Math.min(330, tip.y))}) rotate(14)`}><rect x="-12" y="-240" width="24" height="210" rx="12" fill="#c99468" /><ellipse rx="34" ry="44" fill="#d9ae86" /></g>}
    {pick.map((c, i) => <circle key={c} cx="905" cy={175 + i * 110} r="44" fill={hex(c)} stroke={soup === c ? '#ff7f9c' : '#fff'} strokeWidth="9" />)}
    {!v && !tip && <Hand x={520} y={320} d="circle" />}
  </Table>
}
function Blender({ dish, set, done }: StepProps<'heat'>) {
  const fin = useOnce(done), [on, setOn] = useState(false), [v, setV] = useState(0), pick = ['peach', 'pink', 'green', 'purple', 'butter', 'blue']
  const c = hex(dish.colors.juice ?? 'peach')
  useEffect(() => { say('단추를 꾹 눌러서 위이잉 갈아 봐! 색도 골라 봐!', 'Blend it!') }, [])
  useEffect(() => { if (!on) return; const t = setInterval(() => { sfx.rub(0.4); setV((x) => Math.min(1, x + 0.045)) }, 100); return () => clearInterval(t) }, [on])
  useEffect(() => { if (v >= 1) { setOn(false); say('다 갈았다!', 'Yummy!'); fin(1000) } }, [v >= 1])
  return <Table down={(p) => { if (p.x > 790) { const i = Math.floor((p.y - 30) / 96); if (pick[i]) { set((d) => ({ ...d, colors: { ...d.colors, juice: pick[i] } })); sfx.pop(); say(COLOR_NAMES[pick[i]][0] + ' 주스!', COLOR_NAMES[pick[i]][1] + ' juice!') } } else if (v < 1) setOn(true) }} up={() => setOn(false)}>
    <g className={on ? 'buzz' : ''}><path d="M360 60H640L606 400H394Z" fill="#ffffffaa" /><clipPath id="jar"><path d="M370 70H630L598 392H402Z" /></clipPath>
      <g clipPath="url(#jar)"><rect x="350" y={300 - v * 150} width="300" height="400" fill={c} opacity={0.35 + v * 0.65} />{v < 1 && ['orange', 'berry', 'kiwi', 'berry', 'orange'].map((k, i) => <Food key={i} k={k} x={430 + (i % 3) * 70 + (on ? Math.sin(v * 90 + i) * 16 : 0)} y={350 - Math.floor(i / 3) * 80 + (on ? Math.cos(v * 80 + i * 2) * 20 : 0)} s={1.15 * (1 - v * 0.8)} r={v * 900 + i * 40} />)}</g>
      <rect x="350" y="36" width="300" height="34" rx="17" fill="#ffb3c8" /><path d="M380 400H620L660 560H340Z" fill="#ffb3c8" strokeLinejoin="round" stroke="#ffb3c8" strokeWidth="20" /></g>
    <circle cx="500" cy="484" r="46" fill="#fff" /><circle cx="500" cy={on ? 488 : 480} r="36" fill="#7fcf9a" />
    {pick.map((k, i) => <circle key={k} cx="860" cy={78 + i * 96} r="38" fill={hex(k)} stroke={hex(dish.colors.juice ?? 'peach') === hex(k) ? '#ff7f9c' : '#fff'} strokeWidth="8" />)}
    {!on && !v && <Hand x={512} y={500} d="tap" />}
  </Table>
}

// ---------------------------------------------------------------- 문질러 바르기
const AREA: Record<string, { d: string; box: [number, number, number, number]; w: number }> = {
  cake: { d: 'M80 170C80 108 320 108 320 170V206Q300 250 200 250T80 206Z', box: [92, 134, 308, 226], w: 62 }, cupcake: { d: 'M118 208C110 150 160 100 200 96 240 100 290 150 282 208 270 236 130 236 118 208Z', box: [138, 122, 262, 214], w: 52 },
  pizza: { d: 'M57 220A143 112 0 0 0 343 220 143 112 0 0 0 57 220Z', box: [84, 134, 316, 306], w: 66 }, seaweed: { d: 'M70 120H330V300H70Z', box: [84, 134, 316, 288], w: 62 },
}
AREA.rainbow = AREA.cake
function Spread({ step, dish, set, done }: StepProps<'spread'>) {
  const fin = useOnce(done), a = AREA[step.on], rice = step.on === 'seaweed', [c, setC] = useState(step.choices[0] ?? 'white'), [st, setSt] = useState<Stroke[]>([]), [tip, setTip] = useState<P | null>(null), [full, setFull] = useState(false)
  const pts = useRef<{ x: number; y: number; hit: boolean }[]>([])
  if (!pts.current.length) { const [x0, y0, x1, y1] = a.box; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / 6, y = y0 + ((y1 - y0) * (j + 0.5)) / 4; if (rice || ((x - 200) / ((x1 - x0) / 2)) ** 2 + ((y - (y0 + y1) / 2) / ((y1 - y0) / 2)) ** 2 < 0.95) pts.current.push({ x, y, hit: false }) } }
  useEffect(() => { say(step.say) }, [step.say])
  // 조리대 좌표 → 요리 좌표
  const K = 1.5, X = 200, Y = -10, to = (p: P) => ({ x: (p.x - X) / K, y: (p.y - Y) / K })
  const paint = (p: P, first: boolean) => {
    if (full) return
    const q = to(p); setTip(p)
    setSt((l) => { if (first || !l.length) return [...l, { t: 'cream', c: hex(c), w: a.w, p: [q.x, q.y] }]; const s = l[l.length - 1]; return [...l.slice(0, -1), { ...s, p: [...s.p, q.x, q.y] }] })
    soft(() => sfx.rub(0.7), 140)
    for (const s of pts.current) if (Math.hypot(s.x - q.x, s.y - q.y) < 40) s.hit = true
    if (pts.current.filter((s) => s.hit).length >= pts.current.length * 0.82) { setFull(true); setTip(null); set((d) => ({ ...d, colors: { ...d.colors, [step.key]: c } })); say(rice ? '밥을 고르게 폈어!' : `${COLOR_NAMES[c][0]} 크림, 참 잘 발랐어!`.replace('크림', step.key === 'sauce' ? '소스' : '크림'), rice ? 'Nice!' : `${COLOR_NAMES[c][1]}! So pretty!`); fin(1500) }
  }
  return <div className="split"><Table down={(p) => paint(p, true)} move={(p) => paint(p, false)} up={() => setTip(null)}>
    <g transform={`translate(${X} ${Y}) scale(${K})`}>
      {rice ? <><rect x="40" y="90" width="320" height="250" rx="10" fill="#e3c07a" />{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M40 ${104 + i * 16}H360`} stroke="#cfa65c" strokeWidth="2.500" />)}<rect x="64" y="112" width="272" height="206" rx="8" fill="#3f6653" /></> : <DishArt d={{ ...dish, recipe: step.on }} />}
      {!full && <><clipPath id="area"><path d={a.d} /></clipPath><g clipPath="url(#area)">{st.map((s, i) => <path key={i} d={line(s.p)} fill="none" stroke={s.c} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />)}</g></>}
      {full && rice && <rect x="70" y="118" width="260" height="184" rx="14" fill="#fffdf6" />}
    </g>
    {tip && <g transform={`translate(${tip.x} ${tip.y}) rotate(30)`} pointerEvents="none"><rect x="-34" y="-20" width="68" height="36" rx="14" fill="#dfe7ee" /><rect x="-12" y="-170" width="24" height="152" rx="12" fill="#ff9fbc" /></g>}
    {!st.length && <Hand x={520} y={270} d="rub" />}
  </Table>
    {step.choices.length > 1 && <div className="foot"><div className="panel dots wrap">{step.choices.map((k) => <button key={k} className={`dot ${c === k ? 'on' : ''}`} aria-label={COLOR_NAMES[k][0]} style={{ background: COLORS[k] }} onClick={() => { sfx.tap(); setC(k); say(COLOR_NAMES[k][0] + '!', COLOR_NAMES[k][1] + '!') }} />)}</div></div>}</div>
}

// ---------------------------------------------------------------- 마음대로 쌓기
function Lay({ step, dish, set, done }: StepProps<'lay'>) {
  const list = dish.layers ?? [], roll = step.into === 'gimbap'
  useEffect(() => { say(roll ? '김밥에 무엇을 넣을까? 마음대로 올려 봐!' : '마음대로 쌓아 봐! 높이높이!', 'What would you like?') }, [roll])
  const add = (k: string) => {
    if (list.length >= (roll ? 7 : 12)) { say('우와, 꽉 찼어!', "It's full!"); return }
    set((d) => ({ ...d, layers: [...(d.layers ?? []), k] })); sfx.put(); const n = (LAYERS[k] ?? TOP[k])?.name ?? FOOD[k].name; say(n[0] + '!', n[1] + '!')
  }
  return <><div className="stage cookstage"><svg viewBox="0 30 400 350">
    {roll ? <><rect x="40" y="90" width="320" height="250" rx="10" fill="#e3c07a" />{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M40 ${104 + i * 16}H360`} stroke="#cfa65c" strokeWidth="2.500" />)}<rect x="64" y="112" width="272" height="206" rx="8" fill="#3f6653" /><rect x="70" y="140" width="260" height="162" rx="14" fill="#fffdf6" />
      {list.map((k, i) => <rect key={i} className="plop" x="76" y={280 - i * 20} width="248" height="17" rx="8" fill={FILL[k] ?? '#ccc'} />)}</> : <DishArt d={{ ...dish, recipe: step.into }} />}
  </svg>
    <div className="foot">{list.length > 0 && <><Btn label="하나 빼기" onTap={() => { set((d) => ({ ...d, layers: (d.layers ?? []).slice(0, -1) })) }}><UndoIcon /></Btn><Btn label="다 했어요" className="go call" onTap={() => { sfx.twinkle(); done() }}><CheckIcon /></Btn></>}</div></div>
    <div className="tray plain"><div className="cards">{step.items.map((k) => <DragCard key={k} label={(LAYERS[k] ?? TOP[k]).name[0]} onTap={() => add(k)} onDrop={() => add(k)} art={k === 'sauce' ? <svg viewBox="-60 -30 120 60">{LAYERS.sauce.art(50)}</svg> : FOOD[k] ? <svg viewBox="-48 -48 96 96"><Food k={k} /></svg> : <TopIcon k={k} />} />)}</div><i /></div></>
}

// ---------------------------------------------------------------- 돌돌 말기
function Wrap({ step, dish, done }: StepProps<'wrap'>) {
  const fin = useOnce(done), [v, setV] = useState(0), r = useRef(0), egg = step.what === 'eggroll'
  useEffect(() => { say('아래에서 위로 쓱쓱 밀어서 돌돌 말아 봐!', 'Roll it up!') }, [])
  const y = 520 - v * 340, fill = dish.layers ?? []
  return <Table move={(p, q) => { const d = q.y - p.y; if (d > 0) { const was = r.current; r.current = Math.min(1, was + d / 1100); setV(r.current); soft(() => sfx.rub(0.6), 150); if (was < 1 && r.current >= 1) { say('돌돌돌, 다 말았다!', 'All rolled up!'); fin(1300) } } }}>
    {egg ? <><rect x="180" y="90" width="640" height="500" rx="50" fill="#6f6474" /><rect x="204" y="112" width="592" height="456" rx="38" fill="#85798b" /><rect x="460" y="570" width="80" height="60" rx="20" fill="#b07a56" /></> : <><rect x="170" y="80" width="660" height="510" rx="20" fill="#e3c07a" />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M170 ${100 + i * 25}H830`} stroke="#cfa65c" strokeWidth="4" />)}</>}
    {v < 1 && <><rect x="230" y="130" width="540" height={Math.max(0, y - 130)} rx="12" fill={egg ? '#ffd45e' : '#3f6653'} />{!egg && <rect x="240" y="150" width="520" height={Math.max(0, y - 160)} rx="14" fill="#fffdf6" />}
      {egg && [[300, 180], [420, 240], [560, 170], [680, 250], [350, 330], [500, 330], [640, 360], [430, 430], [700, 440], [290, 440]].map(([a, b], i) => b < y && <rect key={a} x={a} y={b} width="20" height="20" rx="5" fill={i % 2 ? '#7cc47f' : '#ff9d4d'} />)}
      {!egg && fill.map((k, i) => { const fy = 480 - i * 44; return fy < y - 20 && <rect key={i} x="250" y={fy} width="500" height="34" rx="15" fill={FILL[k] ?? '#ccc'} /> })}</>}
    {v > 0 && <g><rect x="226" y={y - 40 - v * 22} width="548" height={66 + v * 44} rx={33 + v * 22} fill={egg ? '#f7c24a' : '#35584a'} /><path d={`M250 ${y - 22 - v * 12}H750`} stroke="#fff" strokeWidth="9" opacity=".25" strokeLinecap="round" /></g>}
    {!v && <g transform="rotate(180 500 340)"><Hand x={500} y={230} d="down" /></g>}
  </Table>
}

// ---------------------------------------------------------------- 주먹밥 뭉치기
function Pat({ done }: StepProps<'pat'>) {
  const fin = useOnce(done), [n, setN] = useState(0)
  useEffect(() => { say('두 손으로 조물조물! 톡톡 눌러 줘.', 'Squeeze, squeeze!') }, [])
  const k = Math.min(1, n / 7)
  return <Table down={() => { if (n >= 7) return; sfx.pop(); setN(n + 1); count(n); if (n === 6) fin(1100) }}>
    <g key={n} className={n ? 'squish' : ''} transform-origin="500 350"><g transform="translate(500 330) scale(1.500)">
      <path d={`M0 ${-70 - k * 34}C${60 - k * 24} ${-70 - k * 34} ${110} ${20 + k * 30} ${100} ${50 + k * 12} 96 ${84} -96 ${84} -100 ${50 + k * 12} -110 ${20 + k * 30} ${-60 + k * 24} ${-70 - k * 34} 0 ${-70 - k * 34}Z`} fill="#fffdf6" />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={Math.cos(i * 2.4) * (12 + i * 5.500)} cy={18 + Math.sin(i * 2.4) * (8 + i * 4)} r="6" fill={['#ff9d4d', '#3f6653', '#8fc7ee'][i % 3]} />)}</g></g>
    {[1, -1].map((s) => <g key={s} transform={`translate(${500 + s * (270 - (n % 2) * 24)} 380) scale(${s} 1)`}><path d="M-60-60C-90 0-80 80-20 120H180V-40C120-80 60-60 20-70-10-76-40-100-60-60Z" fill="#ffdfc9" /><path d="M-52-30q30 0 46 22M-60 10q30-2 48 16M-56 50q28-4 44 10" stroke="#efc3a8" strokeWidth="6" fill="none" strokeLinecap="round" /></g>)}
    {!n && <Hand x={520} y={340} d="tap" />}
  </Table>
}

// ---------------------------------------------------------------- 마음껏 꾸미기
const SAUCE = ['#f4566d', '#ffcf5c', '#8f5a3f', '#ffffff', '#ff9fbc', '#8fdcb8', '#8fcdf5', '#b394ee']
function Top({ step, dish, set, done }: StepProps<'top'>) {
  const svg = useRef<SVGSVGElement>(null), [k, setK] = useState(step.items[0]), [c, setC] = useState('pink'), [sc, setSc] = useState(SAUCE[0]), [draw, setDraw] = useState(false)
  const held = useRef<number | null>(null), pen = useRef<Stroke | null>(null), [live, setLive] = useState<Stroke | null>(null), past = useRef<Dish[]>([])
  useEffect(() => { say('마음껏 올리고 꾸며 봐!', 'Decorate it any way you like!') }, [])
  const keep = () => { past.current = [...past.current.slice(-40), dish] }
  const pt = (e: { clientX: number; clientY: number }) => { const p = svgPoint(svg.current!, e); return { x: Math.round(Math.max(20, Math.min(380, p.x))), y: Math.round(Math.max(44, Math.min(364, p.y))) } }
  const place = (kk: string, p: P) => {
    keep(); sfx.put(); const n = dish.toppings.filter((t) => t.k === kk).length
    set((d) => ({ ...d, toppings: [...d.toppings.slice(-79), { k: kk, x: p.x, y: p.y, c, r: ['eye', 'smile', 'candle', 'straw', 'parasol', 'crown', 'scoop', 'whip'].includes(kk) ? 0 : Math.round(Math.random() * 40 - 20) }] }))
    if (n < 8) say(`${TOP[kk].name[0]} ${NUM[n]}!`, `${TOP[kk].name[1]}! ${NUM_EN[n]}!`)
  }
  const down = (e: RPE) => {
    svg.current!.setPointerCapture(e.pointerId)
    const p = pt(e)
    if (draw) { keep(); pen.current = { t: 'sauce', c: sc, w: 9, p: [p.x, p.y] }; setLive(pen.current); sfx.foam(); return }
    // 이미 올린 것을 짚으면 옮긴다
    let b = -1, m = 24; dish.toppings.forEach((t: Placed, i) => { const r = Math.hypot(t.x - p.x, t.y - p.y); if (r < m) { m = r; b = i } })
    if (b >= 0 && dish.toppings[b].k === k) { keep(); held.current = b; sfx.pop() } else place(k, p)
  }
  const move = (e: RPE) => {
    const p = pt(e)
    if (pen.current) { const q = pen.current.p; if (Math.hypot(p.x - q[q.length - 2], p.y - q[q.length - 1]) > 3) { pen.current = { ...pen.current, p: [...q, p.x, p.y] }; setLive(pen.current); soft(() => sfx.rub(1.2), 160) } }
    else if (held.current !== null) { const i = held.current; set((d) => ({ ...d, toppings: d.toppings.map((t, j) => (j === i ? { ...t, ...p } : t)) })) }
  }
  const up = () => { const s = pen.current; pen.current = null; held.current = null; setLive(null); if (s) set((d) => ({ ...d, lines: [...d.lines.slice(-39), s] })) }
  const tint = ['scoop', 'whip', 'candy', 'candle', 'heart', 'star', 'flower', 'straw', 'parasol'].includes(k)
  return <><div className="stage cookstage"><svg ref={svg} viewBox="0 30 400 350" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><DishArt d={live ? { ...dish, lines: [...dish.lines, live] } : dish} /></svg>
    <div className="foot">{past.current.length > 0 && <Btn label="되돌리기" onTap={() => { const p = past.current.pop(); if (p) set(() => p) }}><UndoIcon /></Btn>}<Btn label="다 했어요" className="go" onTap={() => { sfx.twinkle(); done() }}><CheckIcon /></Btn></div></div>
    <div className="tray plain"><div className="cards">
      {step.sauce && <button className={`card tool ${draw ? 'on' : ''}`} aria-label="소스로 그리기" onClick={() => { sfx.tap(); setDraw(true); say('소스로 그림을 그려 봐!', 'Draw with sauce!') }}><ToolIcon k="art" c={sc} /></button>}
      {[...new Set(step.items)].map((i) => <DragCard key={i} label={TOP[i].name[0]} on={!draw && k === i} art={<TopIcon k={i} c={c} />} onTap={() => { setDraw(false); setK(i); sfx.pop(); say(TOP[i].name[0] + '!', TOP[i].name[1] + '!') }} onDrop={(e) => { setDraw(false); setK(i); place(i, pt(e)) }} />)}
    </div>
      <div className="dots">{draw ? SAUCE.map((x, i) => <button key={x} className={`dot ${sc === x ? 'on' : ''}`} aria-label={`소스 색 ${i + 1}`} style={{ background: x }} onClick={() => { sfx.tap(); setSc(x) }} />) : tint && Object.keys(COLORS).map((x) => <button key={x} className={`dot ${c === x ? 'on' : ''}`} aria-label={COLOR_NAMES[x][0]} style={{ background: COLORS[x] }} onClick={() => { sfx.tap(); setC(x); say(COLOR_NAMES[x][0] + '!', COLOR_NAMES[x][1] + '!') }} />)}</div></div></>
}

export const STEPS = { gather: Gather, wash: Wash, cut: Cut, crack: Crack, stir: Stir, roll: Roll, stamp: Stamp, pour: Pour, heat: Heat, spread: Spread, lay: Lay, wrap: Wrap, pat: Pat, top: Top }
/** 넓은 조리대 대신 고르는 판이 필요한 단계 */
export const WITH_TRAY = new Set<Step['t']>(['lay', 'top'])
