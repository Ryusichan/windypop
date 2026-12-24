// 영어 모험의 장면 놀이: 낱말을 카드로 고르는 대신, 장면 속 물건을 찾고 옮기고 칠하면서 영어를 듣는다.
// 차례는 어느 날이든 같다: 찾아내기 → 영어를 듣고 해 보기 → 문장 → 마음대로 놀기. 틀림·점수·시간 제한이 없다.
// 장면이 있는 날(SCENES)만 이렇게 놀고, 나머지 날은 예전 낱말 놀이(English.tsx 의 Lesson)로 논다. 1·3·12일은 이 파일에, 나머지 날은 Days.tsx 에 있다.
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { award, edit, useGame } from '../core/store'
import { Btn, CheckIcon, Confetti, RoomBar, UndoIcon } from '../core/ui'
import { sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS, shout, type Day } from './data'
import { PICS } from './pics'
import { note } from './note'
import { PAINT, PICNIC } from './look'
import { Boom, Slot, Thing, Wet as WetPic, boom, dabs, useAsk, useLater, useStep, useTell, type SceneProps } from './kit'
import { MORE } from './Days'
import { MORE2 } from './Days2'
import { MORE3 } from './Days3'
import { MORE4 } from './Days4'
import { MORE5 } from './Days5'
import { MORE6 } from './Days6'
import { MORE7 } from './Days7'
import { MORE8 } from './Days8'
import { MORE9 } from './Days9'
import { MORE10 } from './Days10'

const Show = lazy(() => import('./Show'))
const ShowScene = (p: SceneProps) => <Suspense fallback={null}><Show {...p} /></Suspense>
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/* ───────── 1일째: 고양이의 피크닉 (apple · ball · cat) ─────────
   0 나무를 눌러 사과 찾기 → 1 사과를 바구니에 → 2 풀숲에서 고양이 찾기 → 3 "Find the ball." → 4 공 굴리기 → 5 "It's a cat." → 6 마음대로 */
const P = PICNIC, BASKET: [number, number] = [P.basket.x, P.basket.y], at = ([x, y]: [number, number]) => ({ x, y }), ground = (y: number) => clamp(y, P.ground[0], P.ground[1])
function Picnic({ i, next }: SceneProps) {
  const later = useLater(), tell = useTell(), { busy, step } = useStep(i, next)
  const [apples, setApples] = useState<{ x: number; y: number; in?: boolean }[]>(i >= 2 ? [{ ...at(P.apple.in), in: true }] : i === 1 ? [at(P.apple.drop)] : [])
  const [cat, setCat] = useState<{ x: number; y: number; flip: boolean; hop: number } | null>(i >= 3 ? { x: P.cat.x, y: P.cat.y, flip: false, hop: 0 } : null)
  const [ball, setBall] = useState({ ...at(i >= 4 ? P.ball.out : P.ball.hide), r: 0, g: false })
  const [held, setHeld] = useState(-1), [full, setFull] = useState(false), [wig, setWig] = useState('')
  const line = i === 3 ? 'Find the ball.' : "It's a cat.", asking = !busy && (i === 3 || (i === 5 && !full)), free = i === 6
  const ask = useAsk(asking ? (i === 3 ? 'ball' : 'cat') : null, () => sayEn(line))
  useEffect(() => {
    if (i === 0) tell('사과나무가 흔들흔들! 나무를 눌러 봐.', 'Look at the apple tree! Tap it.')
    if (i === 1) tell('사과를 바구니에 담아 줘!', 'Put the apple in the basket!')
    if (i === 2) tell('풀숲에 누가 숨어 있어! 풀숲을 눌러 봐.', 'Who is in the bush? Tap it.')
    if (i === 3) tell('고양이가 놀고 싶대!', 'The cat wants to play!', 'Find the ball.')
    if (i === 4) tell('공을 굴려서 고양이랑 놀자!', 'Roll the ball to the cat!')
    if (i === 5) tell('누구일까? 맞는 친구를 눌러 줘!', 'Who is it? Tap the right one.', "It's a cat.")
    if (i === 6) tell('다 했어! 마음껏 놀아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Play as you like. Tap the green button when you finish.')
  }, [i])
  const wiggle = (id: string) => { setWig(id); later(() => setWig(''), 500) }
  const hop = () => setCat((c) => c && { ...c, hop: c.hop + 1 })

  const tree = () => {
    wiggle('tree')
    if (i === 0 && !apples.length) { setApples([at(P.apple.drop)]); sfx.pop(); sayEn('Apple!'); note('apple', 'hear'); step(1700) }
    else if (free && apples.length < 4) { setApples([...apples, at(P.apple.more[apples.length - 1] ?? P.apple.drop)]); sfx.pop(); sayEn('Apple!') } else sfx.tap()
  }
  const put = (k: number) => { setApples(apples.map((a, n) => (n === k ? { x: P.apple.in[0] + (((k + 1) % 3) - 1) * 3.4, y: P.apple.in[1] - (k > 2 ? 3 : 0), in: true } : a))); setHeld(-1); sfx.twinkle(); sayEn('Apple!'); if (i === 1) step(1500) }
  const apple = (k: number) => { if (asking) return void ask.pick('apple'); if (i === 1 || free) { setHeld(k); sfx.tap(); sayEn('Apple!') } }
  const basket = () => { if (held >= 0) put(held); else { wiggle('basket'); sfx.tap() } }
  const bush = () => {
    wiggle('bush')
    if (i === 2 && !cat) { setCat({ x: P.cat.x, y: P.cat.y, flip: false, hop: 1 }); sfx.meow(); sayEn('Cat!'); note('cat', 'hear'); step(1800) } else sfx.tap()
  }
  const kitty = () => {
    if (i === 5 && asking) { if (ask.pick('cat')) { setFull(true); hop(); sfx.meow(); sayEn("It's a cat."); step(2800) } return }
    if (asking) return void ask.pick('cat')
    hop(); sfx.meow(); if (free) sayEn('Cat!')
  }
  /** 공이 가면 고양이가 따라간다. 고양이는 공보다 조금 뒤(위)에 서서, 공이 고양이 앞에 보인다 */
  const roll = (x: number, y: number, g: boolean) => {
    setBall({ x, y, r: ball.r + (x - ball.x) * 14, g }); sfx.pop()
    later(() => setCat((c) => c && { ...c, x: clamp(x + (c.x < x ? -11 : 11), 8, 92), y: y - 8, flip: c.x < x, hop: c.hop }), 250); later(hop, 1100)
    if (i === 4) step(2300)
  }
  const ballTap = () => {
    if (i === 3) { if (asking && ask.pick('ball')) { setBall({ ...at(P.ball.out), r: -540, g: true }); sayEn('Ball!'); step(1800) } return }
    if (asking) return void ask.pick('ball')
    if (i === 4 || free) { roll(ball.x > 50 ? 24 : 74, ball.y, true); if (free) sayEn('Ball!') }
  }
  const cls = (id: string) => `${wig === id || ask.no === id ? 'no' : ''} ${ask.hint === id ? 'want' : ''}`
  return <>
    {P.bg}
    <Thing id="tree" x={P.tree.x} y={P.tree.y} w={P.tree.w} z={20} label="사과나무" cls={`${cls('tree')} ${i === 0 ? 'swob' : ''}`} onTap={tree}>{P.tree.pic}</Thing>
    <Thing id="bush" x={P.bush.x} y={P.bush.y} w={P.bush.w} z={30} label="풀숲" cls={`wide ${cls('bush')} ${i === 2 ? 'swob' : ''}`} onTap={bush}>{P.bush.pic}</Thing>
    <Thing id="basket" x={BASKET[0]} y={BASKET[1]} w={P.basket.w} z={66} label="바구니" cls={`${cls('basket')} ${held >= 0 || i === 1 ? 'call' : ''}`} onTap={basket}>{P.basket.pic}</Thing>
    {apples.map((a, k) => <Thing key={k} id={`apple${k}`} x={a.x} y={a.y} w={P.apple.w} z={a.in ? 60 : undefined} label="사과" cls={`drop ${a.in ? 'in' : ''} ${held === k ? 'pick' : ''} ${cls('apple')}`} drag={!a.in && (i === 1 || free)} onTap={() => apple(k)}
      onDrop={(x, y) => (Math.abs(x - BASKET[0]) < 12 && Math.abs(y - BASKET[1]) < 20 ? put(k) : (setApples(apples.map((q, n) => (n === k ? { x: clamp(x, 6, 94), y: ground(y) } : q))), sfx.pop()))}>{P.apple.pic}</Thing>)}
    <Thing id="ball" x={ball.x} y={ball.y} w={P.ball.w} z={i < 4 ? 50 : undefined} label="공" glide={ball.g} cls={`${i < 3 ? 'off' : ''} ${cls('ball')} ${i === 4 ? 'call' : ''}`} drag={i === 4 || free} onTap={ballTap} onDrop={(x, y) => roll(clamp(x, 6, 94), ground(y), false)}><span className="sroll" style={{ transform: `rotate(${ball.r}deg)` }}>{P.ball.pic}</span></Thing>
    {P.deco.map((d, k) => <div key={k} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%` }}>{d.pic}</div>)}
    {cat && <Thing id="cat" x={cat.x} y={cat.y} w={P.cat.w} label="고양이" glide cls={cls('cat')} onTap={kitty}><span key={cat.hop} className={cat.hop ? 'shop' : ''}><span className={cat.flip ? 'flip' : ''}>{P.cat.pic}</span></span></Thing>}
    {i === 5 && <Slot s="It's a cat." w="cat" pic={full ? P.words.cat : null} />}
    {/* 오늘의 낱말 셋: 만난 것은 초록 표시, 지금 찾는 것은 반짝. 누르면 다시 들려준다 (점으로 된 진행 표시 대신) */}
    <div className="stray">{(['apple', 'cat', 'ball'] as const).map((w, k) => { const got = i >= [2, 3, 4][k], now = !got && (k === 0 || i >= [0, 2, 3][k]); return <button key={w} type="button" className={`sword ${got ? 'met' : ''} ${now ? 'now' : ''}`} aria-label={`${WORDS[w].text} 듣기`} onClick={() => { sfx.tap(); if (!asking) sayEn(shout(w)) }}>{P.words[w]}<b>{WORDS[w].text}</b>{got && <i><CheckIcon /></i>}</button> })}</div>
  </>
}

/* ───────── 3일째: 마법 붓 (red · blue · yellow) ─────────
   0 물감 셋을 눌러 보기 → 1~3 들리는 색 물감을 골라 그림 하나를 문질러 칠하기 → 4 "It's red." → 5 마음대로 칠하기 (되돌리기) */
const COLS = PAINT.colors, SHAPES = PAINT.shapes, ORDER = ['yellow', 'red', 'blue']
/** 칠하는 중인 그림: 붓이 처음 닿은 자리(x·y)에서 색이 번져 나간다. p 가 1 이 되면 다 칠해진 것 */
type Wet = { id: string; c: string; p: number; pts: [number, number][] }
function Paint({ i, next, made, keep }: SceneProps) {
  const later = useLater(), tell = useTell(), { busy, step } = useStep(i, next)
  const [seen, setSeen] = useState<string[]>(i > 0 ? Object.keys(COLS) : []), [brush, setBrush] = useState(''), [full, setFull] = useState(false), [wig, setWig] = useState(''), [dab, setDab] = useState('')
  const [wet, setWet] = useState<Wet | null>(null), wetNow = useRef<Wet | null>(null), [hist, setHist] = useState<string[][]>([])
  const on: Record<string, string> = Object.fromEntries(made.map((m) => m.split(':'))), free = i === 5
  const want = i >= 1 && i <= 3 ? ORDER[i - 1] : '', line = i === 4 ? "It's red." : shout(want || 'red')
  const ask = useAsk(busy ? null : want && !brush ? want : i === 4 && !full ? 'red' : null, () => sayEn(line))
  useEffect(() => {
    if (i === 0) tell('물감이 셋 있어! 하나씩 눌러 봐.', 'Three paints! Tap each one.')
    if (i === 1) tell('들리는 색 물감을 골라서 그림을 칠해 줘!', 'Pick the paint you hear, then paint a picture!', shout(want))
    if (i === 2 || i === 3) later(() => sayEn(shout(want)), 500)
    if (i === 4) tell('빨간 것은 어디 있을까? 눌러 줘!', 'Where is red? Tap it.', "It's red.")
    if (i === 5) tell('다 했어! 마음대로 색칠해 봐. 다 놀면 초록 단추를 눌러.', 'All done! Paint as you like. Tap the green button when you finish.')
  }, [i])
  const wiggle = (id: string) => { setWig(id); later(() => setWig(''), 500) }
  const done = () => { setFull(true); sayEn("It's red."); step(2800) }
  /** 물감을 붓에 묻힌다. 묻혔으면 true */
  const dip = (c: string): boolean => {
    if (i === 0) { if (!seen.includes(c)) { const s = [...seen, c]; setSeen(s); note(c, 'hear'); if (s.length === 3) step(1500) } wiggle(c); sfx.twinkle(); sayEn(shout(c)); return false }
    if (i === 4) { if (!full && ask.pick(c)) done(); return false }
    if (busy) return false
    if (want && !brush) { if (!ask.pick(c)) return false; setBrush(c); sayEn(shout(c)); return true }
    if (free) { setBrush(c); sfx.tap(); sayEn(shout(c)); return true }
    return !!brush && c === brush
  }
  const paint = (id: string, c = brush) => {
    if (i === 4) { if (!full) { if (on[id] === 'red') { if (ask.pick('red')) done() } else if (on[id]) ask.pick(on[id]); else wiggle(id) } return }
    if (!c || (!free && on[id])) return void (wiggle(id), sfx.tap(), free && on[id] && sayEn(shout(on[id])))
    if (free) setHist([...hist, made])
    keep([...made.filter((m) => !m.startsWith(id + ':')), `${id}:${c}`]); setDab(id); sfx.pop(); boom(); later(() => setDab(''), 1100); sayEn(shout(c))
    if (want) { setBrush(''); step(1700) }
  }
  /** 지금 붓으로 이 그림을 칠할 수 있나 */
  const can = (id: string) => i !== 4 && !busy && !!brush && on[id] !== brush && (free || !on[id])
  /** 문지른 만큼 색이 번진다 (그림 가로의 두 배 반쯤 문지르면 다 칠해진다). 붓이 지나간 자리만 색이 보이고, 톡톡 다섯 번 눌러도 다 칠해진다 */
  const rub = (id: string, d: number, x: number, y: number) => {
    if (!can(id)) return
    const was = wetNow.current, w = was && was.id === id && was.c === brush ? was : { id, c: brush, p: 0, pts: [] }, p = w.p + d / 250, pts = dabs(w.pts, d, x, y)
    if (p >= 1) { wetNow.current = null; setWet(null); paint(id) } else { wetNow.current = { ...w, p, pts }; setWet(wetNow.current) }
  }
  const undo = () => { const was = hist[hist.length - 1]; if (was) { keep(was); setHist(hist.slice(0, -1)); wetNow.current = null; setWet(null) } }
  /** 그림판: 배경 그림과 칠할 그림들이 함께 놓인 곳. 장면 상자보다 커서 넘치는 곳은 잘린다 */
  const lay = useRef<HTMLDivElement>(null)
  /** 장면 상자 안의 자리(퍼센트)를 그림판 안의 자리로 바꿔, 그 자리에 있는 그림을 찾는다 */
  const over = (bx: number, by: number) => {
    const l = lay.current?.getBoundingClientRect(), b = lay.current?.parentElement?.getBoundingClientRect(); if (!l || !b) return undefined
    const x = ((b.left + (bx / 100) * b.width - l.left) / l.width) * 100, y = ((b.top + (by / 100) * b.height - l.top) / l.height) * 100
    return Object.keys(SHAPES).find((k) => Math.abs(x - SHAPES[k].x) < SHAPES[k].w * 0.6 && Math.abs(y - SHAPES[k].y) < SHAPES[k].w)
  }
  return <>
    <div className="slay" ref={lay}>{PAINT.bg}
    {Object.entries(SHAPES).map(([id, s]) => <Thing key={id} id={id} x={s.x} y={s.y} w={s.w} z={10} label={s.name} cls={`${wig === id || (on[id] && ask.no === on[id]) ? 'no' : ''} ${dab === id ? 'dab' : ''} ${on[id] ? 'done' : ''} ${on[id] && id === 'balloon' ? 'float' : ''} ${brush && (free || !on[id]) ? 'ready' : ''} ${i === 4 && ask.hint && on[id] === 'red' ? 'want' : ''}`} onTap={() => (can(id) ? rub(id, 50, -1, -1) : paint(id))} onRub={(d, x, y) => rub(id, d, x, y)}>
      <svg viewBox="0 0 100 100" data-c={on[id] ?? ''} className={on[id] ? '' : 'blank'}>{s.d(on[id] ? COLS[on[id]] : PAINT.blank)}</svg>
      {wet?.id === id && <WetPic id={`wet-${id}`} pts={wet.pts}>{s.d(COLS[wet.c])}</WetPic>}</Thing>)}</div>
    {Object.keys(COLS).map((c, k) => <Thing key={c} id={c} x={PAINT.pots.x + k * PAINT.pots.gap} y={PAINT.pots.y} w={PAINT.pots.w} z={80} label={`${c} 물감`} drag={i !== 0 && i !== 4} cls={`pot ${wig === c || ask.no === c ? 'no' : ''} ${brush === c ? 'pick' : ''} ${ask.hint === c ? 'want' : ''} ${i === 0 && !seen.includes(c) ? 'call' : ''}`} onTap={() => dip(c)}
      onDrop={(x, y) => { const id = over(x, y); if (id && dip(c)) paint(id, c) }}>{PAINT.potPic[c]}</Thing>)}
    {Object.keys(COLS).map((c, k) => <b key={c} className="spotname" style={{ left: `${PAINT.pots.x + k * PAINT.pots.gap}%` }}>{c}</b>)}
    {free && hist.length > 0 && <Btn label="되돌리기" className="sundo" onTap={undo}><UndoIcon /></Btn>}
    {i === 4 && <Slot s="It's red." w="red" pic={full ? PICS.red : null} />}
  </>
}

/** 장면이 있는 날. n: 칸 수 (마지막 칸은 마음대로 놀기) */
export const SCENES: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  L01D01: { n: 7, cls: 'picnic', C: Picnic }, L01D03: { n: 6, cls: 'paint', C: Paint }, L01D12: { n: 5, cls: 'show', C: ShowScene }, ...MORE, ...MORE2, ...MORE3, ...MORE4, ...MORE5, ...MORE6, ...MORE7, ...MORE8, ...MORE9, ...MORE10,
}

/** 장면 놀이 한 판. 하다 나가도 그 칸부터 이어지고(만든 것도 그대로), 마지막 칸에 닿으면 그날을 해 본 것으로 적는다 */
export function Mission({ day, back, end }: { day: Day; back: () => void; /** 마무리 화면 (오늘의 카드 다시 듣기) */ end: ReactNode }) {
  const M = SCENES[day.id], e0 = useRef(useGame.getState().s.english).current
  const start = e0.at?.day === day.id && e0.at.m ? Math.min(e0.at.step, M.n - 1) : 0
  const [i, setI] = useState(start), [made, setMade] = useState<string[]>(start > 0 ? e0.made?.[day.id] ?? [] : []), [yay, setYay] = useState(0), [fin, setFin] = useState(false)
  const keep = (m: string[]) => { setMade(m); edit((g) => { g.english = { ...g.english, made: { ...g.english.made, [day.id]: m } } }) }
  useEffect(() => {
    if (i === M.n - 1) { edit((g) => { g.english = { ...g.english, at: undefined, done: { ...g.english.done, [day.id]: Date.now() } } }); setYay((n) => n + 1); sfx.yay(); award('english') }
    else edit((g) => { g.english = { ...g.english, at: { day: day.id, step: i, m: 1 } } })
  }, [i])
  const next = () => setI((n) => Math.min(n + 1, M.n - 1))
  return <div className="room full english mission"><RoomBar back={back}><div className="edots" style={i === M.n - 1 || M.cls === 'picnic' ? { display: 'none' } : undefined}>{Array.from({ length: M.n }, (_, k) => <i key={k} className={k < i ? 'was' : k === i ? 'on' : ''} />)}</div>
      {i === M.n - 1 && !fin && <Btn label="다 놀았어요" className="go call sfin" onTap={() => setFin(true)}><CheckIcon /></Btn>}</RoomBar>
    {fin ? <div className="eplay">{end}</div> : <div className="splay"><div className={`sbox ${M.cls}`} data-phase={i}><M.C i={i} next={next} day={day} made={made} keep={keep} /></div></div>}
    <Confetti k={yay} /><Boom />
  </div>
}
