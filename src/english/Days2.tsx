// 2단계 "우리 집과 일상"(L02, 15~28일째)의 장면 놀이. 1단계의 찾기(Find)·세어 담기(Count) 틀을 다시 쓰고, 새 틀 다섯을 더했다:
//  크기(Size): 큰 공·작은 공을 듣고 고르고, 공을 하나씩 눌러 열까지 센다 (2일)
//  그리기(Draw): 들리는 도구를 골라 종이에 문질러 그린다 (6일)
//  여닫기(Doors): 문·창문·상자를 옆으로 밀어 열고 닫는다. 열면 안에 친구가 있다 (7일)
//  자리에 놓기(Place): 공·풍선을 끌어서 들리는 자리에 놓는다 (9·10·11일)
//  집 꾸미기(MyHome): 가구를 마음대로 놓는다 (14일)
// 어느 틀이든 차례는 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look3.tsx (지금은 임시 그림).
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { award, keepPhoto, useGame } from '../core/store'
import { Btn, CameraIcon, CheckIcon, UndoIcon } from '../core/ui'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS, phrase, shout } from './data'
import { PICS } from './pics'
import { note } from './note'
import { Slot, Thing, useAsk, useLater, useStep, useTell, type SceneProps } from './kit'
import { Chips, Count, FREE, Find, countN, findN, type CountCfg, type FindCfg } from './Days'
import { AIR, ALL6, DESK, DOORS, FACES, FURN, HOUSE, HOUSE4, MYHOME, PARK, PEOPLE, SIZE, SPOTS, STUDY, type PlaceLook } from './look3'
import { boardShot } from './snap'
import './days2.css'

type Line = [string, string]
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
const NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
export const MEET: Line = ['새 낱말이 셋 있어! 하나씩 눌러 봐.', 'Three new words! Tap each one.']
/** 아래쪽 낱말 단추 셋을 하나씩 눌러 만나기 (첫 칸). 다 누르면 다음 칸으로 */
export function useMeet(words: string[], step: (ms: number) => void, first: boolean) {
  const [seen, setSeen] = useState<string[]>(first ? [] : words)
  return { seen, meet: (w: string) => { if (!seen.includes(w)) { const s = [...seen, w]; setSeen(s); note(w, 'hear'); if (s.length === words.length) step(1700) } sfx.twinkle(); sayEn(shout(w)) } }
}
export const useHop = () => { const [hop, setHop] = useState<Record<string, number>>({}); return { hop, bump: (id: string) => setHop((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 })) } }

/* ───────── 크기 (2일째: ten · big · small) ─────────
   0 낱말 셋 눌러 보기 → 1 "A big ball." → 2 "A small ball." → 3 공 열 개를 하나씩 눌러 세기 → 4 문장 "A big ball." → 5 마음대로 */
const SIZE_W = ['ten', 'big', 'small'], BALL_LINE: Record<string, string> = { big: 'A big ball.', small: 'A small ball.' }
function Size({ i, next }: SceneProps) {
  const L = SIZE, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), { seen, meet } = useMeet(SIZE_W, step, i === 0), { hop, bump } = useHop()
  const [cnt, setCnt] = useState<number[]>([]), [full, setFull] = useState(false), [pos, setPos] = useState<Record<string, [number, number]>>({})
  const want = i === 1 ? 'big' : i === 2 ? 'small' : i === 4 && !full ? 'big' : null, line = BALL_LINE[i === 2 ? 'small' : 'big'], free = i === 5
  const ask = useAsk(busy ? null : want, () => sayEn(line))
  useEffect(() => {
    if (i === 0) tell(...MEET)
    if (i === 1) tell('큰 공과 작은 공이 있어! 잘 듣고, 맞는 공을 눌러 줘.', 'A big ball and a small ball! Listen, and tap the right one.', line)
    if (i === 2) later(() => sayEn(line), 500)
    if (i === 3) tell('공을 하나씩 눌러서 열까지 세어 보자!', "Let's count to ten! Tap each ball.")
    if (i === 4) tell('어떤 공일까? 맞는 공을 눌러 줘!', 'Which ball is it? Tap the right one.', line)
    if (i === 5) tell(...FREE)
  }, [i])
  const pick = (w: string) => {
    if (busy) return
    if (want) { if (ask.pick(w)) { bump(w); sayEn(line); if (i === 4) setFull(true); step(i === 4 ? 2800 : 2100) } return }
    sfx.tap(); if (BALL_LINE[w]) bump(w); sayEn(free && BALL_LINE[w] ? BALL_LINE[w] : shout(w))
  }
  /** 공을 누를 때마다 영어로 센다. 열 개를 다 세면 "Ten balls." */
  const count = (k: number) => {
    if (busy || cnt.includes(k)) return void sfx.tap()
    const c = [...cnt, k]; setCnt(c); bump('c' + k); sfx.pop(); sayEn(shout(NUM[c.length - 1]))
    if (c.length === 10) { note('ten', 'hear'); later(() => { sfx.yay(); sayEn('Ten balls.') }, 1300); step(3600) }
  }
  const cls = (w: string) => `${ask.no === w ? 'no' : ''} ${ask.hint === w ? 'want' : ''}`
  return <>
    <div className="slay2">{L.bg}
    {i === 3 ? L.ten.map(([x, y], k) => <Thing key={k} id={'c' + k} x={x} y={y} w={L.tenW} label={`공 ${k + 1}`} cls={cnt.includes(k) ? '' : 'sdim call'} onTap={() => count(k)}><span key={hop['c' + k] ?? 0} className={hop['c' + k] ? 'shop' : ''}>{L.tenPic}</span></Thing>)
      : (['big', 'small'] as const).map((w) => { const [x, y] = pos[w] ?? [L[w].x, L[w].y]; return <Thing key={w} id={w} x={x} y={y} w={L[w].w} label={w === 'big' ? '큰 공' : '작은 공'} glide drag={free} cls={cls(w)} onTap={() => pick(w)} onDrop={(px, py) => { setPos({ ...pos, [w]: [clamp(px, 8, 92), clamp(py, 26, 72)] }); sfx.pop() }}><span key={hop[w] ?? 0} className={hop[w] ? 'shop' : ''}>{L[w].pic}</span></Thing> })}</div>
    {i === 4 && <Slot s={line} w="big" pic={full ? PICS.big : null} />}
    <Chips words={SIZE_W} cls={(w) => `${cls(w)} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={(w) => (i === 0 ? meet(w) : pick(w))} />
  </>
}

/* ───────── 그리기 (6일째: pencil · crayon · paper) ─────────
   0 셋을 눌러 보기 → 1 "Find the paper." 종이가 가운데로 → 2 연필을 골라 문질러 그리기 → 3 크레용을 골라 문질러 칠하기 → 4 문장 "A pink crayon." → 5 마음대로 그리기
   그린 것은 made 에 "도구:x,y x,y …" 로 남는다 (하다 나갔다 와도 그대로) */
const DRAW_W = ['paper', 'pencil', 'crayon'], DRAW_S = 'A pink crayon.'
function Draw({ i, next, made, keep }: SceneProps) {
  const L = DESK, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), { hop, bump } = useHop()
  const [seen, setSeen] = useState<string[]>(i > 0 ? DRAW_W : []), [tool, setTool] = useState(''), [full, setFull] = useState(false), [out, setOut] = useState(i >= 2), [, redraw] = useState(0)
  const ink = useRef(made), len = useRef(0), timer = useRef(0), dirty = useRef(false)
  const stepWord = i >= 1 && i <= 3 ? DRAW_W[i - 1] : '', drawing = (i === 2 || i === 3) && tool === stepWord, free = i === 5
  const want = i === 1 ? 'paper' : (i === 2 || i === 3) && !drawing ? stepWord : i === 4 && !full ? 'crayon' : null, line = i === 4 ? DRAW_S : `Find the ${stepWord || 'paper'}.`
  const ask = useAsk(busy ? null : want, () => sayEn(line))
  useEffect(() => {
    len.current = 0; if (i === 2 || i === 3) setTool('')
    if (i === 0) tell('그림 그릴 것이 셋 있어! 하나씩 눌러 봐.', 'Three things for drawing! Tap each one.')
    if (i === 1) tell('그림을 그리자! 잘 듣고 찾아 줘.', "Let's draw! Listen, and find it.", line)
    if (i === 2) tell('들리는 것을 고른 다음, 종이에 쓱쓱 문질러 그려 봐!', 'Pick what you hear, then rub on the paper to draw!', line)
    if (i === 3) later(() => sayEn(line), 500)
    if (i === 4) tell('이게 뭘까? 맞는 것을 눌러 줘!', 'What is it? Tap the right one.', line)
    if (i === 5) tell('다 했어! 마음대로 그려 봐. 다 놀면 초록 단추를 눌러.', 'All done! Draw as you like. Tap the green button when you finish.')
  }, [i])
  // 그리던 것은 손을 떼고 조금 뒤에 적어 둔다. 방을 나갈 때 아직 못 적은 것이 있으면 그때 적는다
  const save = () => { clearTimeout(timer.current); dirty.current = true; timer.current = window.setTimeout(() => { dirty.current = false; keep(ink.current) }, 500) }
  useEffect(() => () => { clearTimeout(timer.current); if (dirty.current) keep(ink.current) }, [])
  const tap = (w: string) => {
    if (i === 0) { if (!seen.includes(w)) { const s = [...seen, w]; setSeen(s); note(w, 'hear'); if (s.length === 3) step(1700) } bump(w); sfx.twinkle(); sayEn(shout(w)); return }
    if (busy) return
    if (want) {
      if (!ask.pick(w)) return
      bump(w)
      if (i === 4) { setFull(true); sayEn(DRAW_S); step(2800) } else if (i === 1) { setOut(true); sayEn(shout(w)); step(2000) } else { setTool(w); sayEn(shout(w)) }
      return
    }
    sfx.tap(); bump(w); sayEn(shout(w)); if (free && w !== 'paper') setTool(w)
  }
  /** 종이를 문지르면 고른 도구로 선이 그려진다. 2·3칸에서는 종이 가로의 한 배 반쯤 그리면 다음 칸으로 */
  const rub = (d: number, x: number, y: number) => {
    if (!L.tools[tool] || busy || !(drawing || free)) return
    const a = ink.current, pt = `${Math.round(clamp(x, 0, 100))},${Math.round(clamp(y, 0, 100))}`
    ink.current = d === 0 || !a.length || !a[a.length - 1].startsWith(tool + ':') ? [...a, `${tool}:${pt}`].slice(-60) : [...a.slice(0, -1), `${a[a.length - 1]} ${pt}`]
    len.current += d; redraw((n) => n + 1); save()
    if (drawing && len.current >= 150) { sfx.twinkle(); step(1500) }
  }
  const undo = () => { ink.current = ink.current.slice(0, -1); redraw((n) => n + 1); save(); sfx.tap() }
  const cls = (w: string) => `${ask.no === w ? 'no' : ''} ${ask.hint === w ? 'want' : ''} ${i === 0 && !seen.includes(w) ? 'call' : ''}`
  const [px, py] = out ? L.paper.out : L.paper.home
  return <>
    <div className="slay2">{L.bg}
    <Thing id="paper" x={px} y={py} w={out ? L.paper.outW : L.paper.w} z={20} label="종이" glide cls={`spaper ${cls('paper')} ${drawing && !busy ? 'ready' : ''}`} onTap={() => tap('paper')} onRub={rub}>
      <span key={hop.paper ?? 0} className={hop.paper && !out ? 'shop' : ''}>{L.paper.pic}</span>
      <svg viewBox="0 0 100 100" className="sink">{ink.current.map((s, k) => { const c = s.indexOf(':'), t = L.tools[s.slice(0, c)]; return t && <polyline key={k} points={s.slice(c + 1)} fill="none" stroke={t.ink} strokeWidth={t.thick} strokeLinecap="round" strokeLinejoin="round" /> })}</svg></Thing>
    {Object.entries(L.tools).map(([w, t]) => <Thing key={w} id={w} x={t.x} y={t.y} w={t.w} z={40} label={w === 'pencil' ? '연필' : '크레용'} cls={`${cls(w)} ${tool === w ? 'pick' : ''}`} onTap={() => tap(w)}><span key={hop[w] ?? 0} className={hop[w] ? 'shop' : ''}>{t.pic}</span></Thing>)}</div>
    {free && ink.current.length > 0 && <Btn label="되돌리기" className="sundo" onTap={undo}><UndoIcon /></Btn>}
    {i === 4 && <Slot s={DRAW_S} w="crayon" pic={full ? L.tools.crayon.pic : null} at="l" />}
  </>
}

/* ───────── 여닫기 (7일째: open · close · look) ─────────
   0 낱말 셋 눌러 보기 → 1 "Open the door." 문을 옆으로 밀어 연다 → 2 "Look!" 안에 있는 친구(나 look 단추)를 누른다 → 3 "Close the door." → 4 문장 "Open the door." → 5 마음대로
   다른 것을 열어도 그냥 열리고, 꾸중 없이 다시 들려준다. 오른쪽으로 밀면 열리고 왼쪽으로 밀면 닫힌다 (눌러도 된다) */
const DOOR_W = ['open', 'close', 'look']
function Doors({ i, next }: SceneProps) {
  const L = DOORS, tell = useTell(), { busy, step } = useStep(i, next), { seen, meet } = useMeet(DOOR_W, step, i === 0), { hop, bump } = useHop()
  const [open, setOpen] = useState<Record<string, boolean>>(i === 2 || i === 3 ? { door: true } : {}), [full, setFull] = useState(false)
  const want = i === 1 ? 'open' : i === 2 ? 'look' : i === 3 ? 'close' : i === 4 && !full ? 'open' : null, line = i === 2 ? 'Look!' : i === 3 ? 'Close the door.' : 'Open the door.', free = i === 5, moving = i === 1 || i === 3
  const ask = useAsk(busy ? null : want, () => sayEn(line))
  useEffect(() => {
    if (i === 0) tell(...MEET)
    if (i === 1) tell('문을 옆으로 밀면 열려! 잘 듣고 해 봐.', 'Slide to open! Listen, and try it.', line)
    if (i === 2) tell('안에 누가 있어!', 'Someone is inside!', line)
    if (i === 3) tell('이제 잘 듣고 해 봐.', 'Now listen, and try it.', line)
    if (i === 4) tell('빈자리에 맞는 말을 눌러 줘!', 'Tap the right word.', line)
    if (i === 5) tell('다 했어! 마음대로 열고 닫아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Open and close as you like. Tap the green button when you finish.')
  }, [i])
  /** 열거나 닫는다. to 를 안 주면 지금과 반대로 */
  const act = (id: string, to?: boolean) => {
    const o = to ?? !open[id]
    if (busy || !(moving || free) || o === !!open[id]) return void sfx.tap()
    setOpen({ ...open, [id]: o }); sfx.pop(); bump(id)
    if (free) return void sayEn(o ? 'Open!' : 'Close!')
    // 들린 대로 문을 열거나 닫았으면 다음 칸. 다른 것을 여닫았으면 그대로 두고 다시 들려준다
    if (id === 'door' ? ask.pick(o ? 'open' : 'close') : ask.pick('')) { sayEn(line); step(2300) }
  }
  const look = (id: string) => { bump('in-' + id); if (i === 2 && !busy) { if (ask.pick('look')) { sfx.twinkle(); sayEn('Look!'); step(2300) } } else { sfx.tap(); if (free) sayEn('Look!') } }
  const chip = (w: string) => {
    if (i === 0) return meet(w)
    if (busy) return
    if (i === 2 || i === 4) { if (ask.pick(w)) { if (i === 4) { setFull(true); setOpen({ ...open, door: true }); sayEn(line); step(2800) } else { bump('in-door'); sayEn('Look!'); step(2300) } } return }
    sfx.tap(); sayEn(shout(w))
  }
  return <>
    <div className="slay2">{L.bg}
    {L.objs.map((o) => <Thing key={o.id} id={o.id} x={o.x} y={o.y} w={o.w} z={30} label={o.name} drag={moving || free} cls={`sdoor ${o.open ? 'spic' : ''} ${open[o.id] ? 'sopen' : ''} ${moving && ask.hint && o.id === 'door' ? 'want' : ''}`} onTap={() => act(o.id)} onDrop={(px) => act(o.id, px > o.x + 3 ? true : px < o.x - 3 ? false : undefined)}><span>{open[o.id] && o.open ? o.open : o.pic}</span></Thing>)}
    {/* 열린 그림이 있으면 친구가 그 안에, 없으면 문이 비켜난 왼쪽 반에 보인다. 친구가 문을 가려도 닫을 수 있게, 친구를 왼쪽으로 밀어도 닫힌다 */}
    {L.objs.filter((o) => open[o.id]).map((o) => { const fx = o.open ? o.x + o.w * 0.06 : o.x - o.w * 0.24; return <Thing key={o.id} id={'in-' + o.id} x={fx} y={o.y + (o.open ? o.w * 0.2 : 2)} w={o.w * (o.open ? 0.4 : 0.46)} z={40} label="안에 있는 친구" drag={moving || free} cls={i === 2 && ask.hint && o.id === 'door' ? 'want' : ''} onTap={() => look(o.id)} onDrop={(px) => act(o.id, px < fx - 3 ? false : undefined)}><span key={hop['in-' + o.id] ?? 0} className="shop">{o.inside}</span></Thing> })}</div>
    {i === 4 && <Slot s={line} w="open" pic={full ? PICS.open : null} />}
    <Chips words={DOOR_W} cls={(w) => `${ask.no === w ? 'no' : ''} ${(i === 2 || i === 4) && ask.hint === w ? 'want' : ''} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />
  </>
}

/* ───────── 자리에 놓기 (9·10·11일째) ─────────
   (낱말 셋 눌러 보기) → 들리는 자리에 공을 끌어다 놓기 → (문장) → 마음대로. 놓으면 가까운 자리에 달라붙고 그 자리를 영어로 말해 준다. 자리를 눌러도 간다 */
export interface PlaceCfg { look: PlaceLook; /** 처음 만나는 낱말 (복습 날은 비운다) */ words: string[]; /** 물어볼 자리 차례. 수를 주면 혼자 찾은 적이 적은 것부터 그만큼 (복습 날) */ asks: string[] | number; /** 자리마다 놓으라고 하는 말 */ line: Record<string, string>; sentence?: { s: string; w: string }; say: { ask: Line; sent?: Line } }
export const placeN = (c: PlaceCfg) => (c.words.length ? 1 : 0) + (Array.isArray(c.asks) ? c.asks.length : c.asks) + (c.sentence ? 1 : 0) + 1
export function Place({ i, next, made, keep, cfg }: SceneProps & { cfg: PlaceCfg }) {
  const L = cfg.look, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), m = cfg.words.length ? 1 : 0, { seen, meet } = useMeet(cfg.words, step, i === 0), { hop, bump } = useHop()
  // 복습 날에 물어볼 자리는 한 번 정하면 적어 둔다. 아직 안 만난 낱말(끝에 * 표)은 처음부터 반짝여 보여 주는 시범이다
  const asks = useMemo(() => { if (Array.isArray(cfg.asks)) return cfg.asks; if (made.length) return made; const e = useGame.getState().s.english.words, all = mix(L.spots.map((s) => s.w)), known = all.filter((w) => (e[w]?.n ?? 0) > 0).sort((a, b) => e[a].solo - e[b].solo || e[a].at - e[b].at); return [...known, ...all.filter((w) => !known.includes(w)).map((w) => w + '*')].slice(0, cfg.asks) }, [])
  useEffect(() => { if (!Array.isArray(cfg.asks) && !made.length) keep(asks) }, [])
  const plan = asks.map((w) => w.replace('*', '')), a = i - m, asking = a >= 0 && a < plan.length, sent = !!cfg.sentence && a === plan.length, free = a === plan.length + (cfg.sentence ? 1 : 0)
  const [at, setAt] = useState(''), [xy, setXy] = useState<[number, number] | null>(null), [full, setFull] = useState(false)
  const line = asking ? cfg.line[plan[a]] : cfg.sentence?.s ?? '', ask = useAsk(busy ? null : asking ? plan[a] : sent && !full ? cfg.sentence!.w : null, () => sayEn(line), asking && asks[a].endsWith('*'))
  useEffect(() => {
    if (m && i === 0) tell(...MEET)
    // 첫 물음: 낱말을 만나며 가 있던 자리에서 처음 자리로 돌아온다 (그 자리를 바로 물으면 끌어다 놓을 수가 없다)
    else if (asking) { if (a === 0) { setAt(''); setXy(null); tell(cfg.say.ask[0], cfg.say.ask[1], line) } else later(() => sayEn(line), 500) }
    else if (sent) tell(cfg.say.sent![0], cfg.say.sent![1], line)
    else if (free) tell('다 했어! 마음대로 놓아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Put it where you like. Tap the green button when you finish.')
  }, [i])
  /** 그 자리에 놓는다 */
  const put = (w: string) => {
    if (busy || sent || (m && i === 0)) return void sfx.tap()
    setAt(w); setXy(null); bump('mover')
    if (asking) { if (ask.pick(w)) { sayEn(shout(w)); later(() => sayEn(line), 1100); step(a === plan.length - 1 ? 3200 : 2700) } return }
    sfx.pop(); sayEn(shout(w))
  }
  const drop = (px: number, py: number) => {
    const s = L.spots.map((q) => ({ q, d: Math.hypot(px - q.x, (py - q.y) * 0.75) })).sort((p, q) => p.d - q.d)[0]
    if (s && s.d < 13) return put(s.q.w)
    setAt(''); setXy([clamp(px, 6, 94), clamp(py, 24, 74)]); sfx.pop()
  }
  const chip = (w: string) => {
    if (m && i === 0) { meet(w); setAt(w); setXy(null); return }
    if (busy) return
    if (sent && !full) { if (ask.pick(w)) { setFull(true); setAt(w); setXy(null); sayEn(line); step(2800) } return }
    sfx.tap(); sayEn(shout(w))
  }
  const spot = L.spots.find((s) => s.w === at), [x, y] = xy ?? (spot ? [spot.x, spot.y] : L.mover.home), words = cfg.words.length ? cfg.words : L.spots.map((s) => s.w)
  return <>
    <div className="slay2">{L.bg}
    {L.deco.map((d, k) => <div key={k} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
    {L.spots.map((s) => <Thing key={s.w} id={'at-' + s.w} x={s.x} y={s.y} w={L.mover.w * 1.25} z={5} label={`${WORDS[s.w].text} 자리`} cls={`sspot ${asking && ask.hint === s.w ? 'want' : ''} ${asking && ask.no === s.w ? 'no' : ''} ${at === s.w ? 'on' : ''}`} onTap={() => put(s.w)}><i className="sring" /></Thing>)}
    <Thing id="mover" x={x} y={y} w={L.mover.w} z={spot?.z ?? 50} label={L.mover.name} glide drag={asking || free} cls={asking && !at && !xy && !busy ? 'call' : ''} onTap={() => { bump('mover'); sfx.tap() }} onDrop={drop}><span key={hop.mover ?? 0} className={hop.mover ? 'shop' : ''}>{L.mover.pic}</span></Thing></div>
    {sent && <Slot s={cfg.sentence!.s} w={cfg.sentence!.w} pic={full ? PICS[cfg.sentence!.w] : null} />}
    <Chips words={words} cls={(w) => `${sent && ask.no === w ? 'no' : ''} ${sent && ask.hint === w ? 'want' : ''} ${m && i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />
  </>
}

/* ───────── 집 꾸미기 (14일째: 내 인형의 집) ─────────
   0 아래 가구를 눌러 방에 셋 놓기 → 1 마음대로 (더 놓고, 끌어서 옮기고, 아래로 끌어내리면 치운다). 무엇을 어디에 놓아도 좋다.
   놓은 것은 made 에 "낱말:x:y" 로 남는다. 마음대로 칸에서는 사진기 단추로 내 집을 찍어 사진첩에 남길 수 있다 (묻지 않고 바로 넣는다) */
export interface HomeCfg { look: { bg: ReactNode; items: { w: string; x: number; y: number; size: number; pic: ReactNode }[]; deco?: { x: number; y: number; w: number; z?: number; pic: ReactNode }[] }; /** 첫 칸·마음대로 칸의 안내 */ say: [Line, Line]; /** 놓을 때 들려줄 말 (없으면 It's a ….) */ line?: (w: string) => string }
const HOME: HomeCfg = { look: MYHOME, say: [['내 인형의 집을 꾸미자! 아래 가구를 눌러서 방에 놓아 봐.', "Let's make your doll house! Tap the things below to put them in the room."], ['멋진 집이야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a nice house! Drag things to move them. Tap the green button when you finish.']] }
/** 3단계 14일째(간식 가게 상차림)도 이 틀을 쓴다 (cfg 로 그림과 말만 바꾼다) */
export function MyHome({ i, next, made, keep, cfg = HOME }: SceneProps & { cfg?: HomeCfg }) {
  const L = cfg.look, line = cfg.line ?? phrase, tell = useTell(), { step } = useStep(i, next), { hop, bump } = useHop()
  const board = useRef<HTMLDivElement>(null), [flash, setFlash] = useState(0), [shot, setShot] = useState<string | null>(null)
  const snap = async () => { const b = board.current && (await boardShot(board.current)); if (!b) return; sfx.snap(); setFlash((n) => n + 1); await keepPhoto('doll', b); setShot(URL.createObjectURL(b)); say('찰칵! 사진첩에 넣어 둘게.', 'Say cheese!'); award('photo') }
  const put: Record<string, [number, number]> = Object.fromEntries(made.map((s) => s.split(':')).map(([w, x, y]) => [w, [+x, +y]]))
  useEffect(() => {
    tell(...cfg.say[i === 0 ? 0 : 1])
  }, [i])
  const save = (p: Record<string, [number, number]>) => keep(Object.entries(p).map(([w, [x, y]]) => `${w}:${Math.round(x)}:${Math.round(y)}`))
  const add = (w: string) => {
    const it = L.items.find((t) => t.w === w)!
    if (put[w]) { bump(w); sfx.tap(); return void sayEn(line(w)) }
    const p = { ...put, [w]: [it.x, it.y] as [number, number] }; save(p); bump(w); sfx.pop(); sayEn(line(w))
    if (i === 0) { note(w, 'hear'); if (Object.keys(p).length >= 3) step(2200) }
  }
  const move = (w: string, x: number, y: number) => { const p = { ...put }; if (y > 82) delete p[w]; else p[w] = [clamp(x, 8, 92), clamp(y, 24, 72)]; save(p); sfx.pop() }
  return <>
    <div className="slay2" ref={board}>{L.bg}
    {L.deco?.map((d, k) => <div key={k} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
    {L.items.filter((t) => put[t.w]).map((t) => <Thing key={t.w} id={t.w} x={put[t.w][0]} y={put[t.w][1]} w={t.size} label={WORDS[t.w].text} drag cls="drop" onTap={() => add(t.w)} onDrop={(x, y) => move(t.w, x, y)}><span key={hop[t.w] ?? 0} className={hop[t.w] ? 'shop' : ''}>{t.pic}</span></Thing>)}</div>
    {i > 0 && made.length > 0 && <Btn label="사진 찍기" className="snap splaybtn shomecam" onTap={snap}><CameraIcon /></Btn>}
    {flash > 0 && <div key={flash} className="flash" />}
    {shot && <div className="shot shome"><img src={shot} alt="내가 찍은 사진" /><Btn label="좋아요" className="go" onTap={() => setShot(null)}><CheckIcon /></Btn></div>}
    <Chips words={L.items.map((t) => t.w)} cls={(w) => (put[w] ? 'on' : i === 0 ? 'callme' : '')} onTap={add} />
  </>
}

/* ───────── 날마다의 차림 ───────── */
export const WHAT: Line = ['이게 뭘까? 맞는 것을 눌러 줘!', 'What is it? Tap the right one.']
const FIND: Record<string, FindCfg> = {
  L02D03: { look: HOUSE, meet: true, tray: true, asks: ['window', 'bed', 'door'], sentence: { s: 'This is a door.', w: 'door' }, say: { meet: ['인형의 집이야! 하나씩 눌러 봐.', "It's a doll house! Tap each thing."], ask: ['잘 듣고, 집에서 찾아 줘!', 'Listen, and find it in the house!'], sent: WHAT } },
  L02D04: { look: HOUSE4, meet: false, asks: 5, line: BALL_LINE, say: { ask: ['집에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it in the house! Listen and find."] } },
  L02D05: { look: FURN, meet: true, tray: true, asks: ['chair', 'table', 'lamp'], sentence: { s: 'I see a chair.', w: 'chair' }, say: { meet: ['새 가구가 왔어! 하나씩 눌러 봐.', 'New things for the room! Tap each one.'], ask: ['방을 꾸미자! 잘 듣고, 방에 들여 줘.', "Let's set up the room! Listen, and bring it in."], sent: ['무엇이 보일까? 맞는 것을 눌러 줘!', 'What do you see? Tap the right one.'] } },
  L02D08: { look: STUDY, meet: false, asks: 5, say: { ask: ['방에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it in the room! Listen and find."] } },
  L02D12: { look: PEOPLE, meet: true, tray: true, asks: ['friend', 'teacher', 'family'], sentence: { s: 'This is my friend.', w: 'friend' }, say: { meet: ['집에 손님이 왔어! 하나씩 눌러 봐.', 'Guests are here! Tap each one.'], ask: ['잘 듣고, 집 안으로 모셔 줘!', 'Listen, and bring them in!'], sent: ['누구일까? 맞는 사람을 눌러 줘!', 'Who is it? Tap the right one.'] } },
  L02D13: { look: FACES, meet: true, tray: true, asks: ['happy', 'sleepy', 'sad'], line: { happy: 'Happy!', sad: 'Sad!', sleepy: 'Sleepy!' }, sentence: { s: 'I am happy.', w: 'happy' }, say: { meet: ['인형 얼굴이 셋 있어! 하나씩 눌러 봐.', 'Three doll faces! Tap each one.'], ask: ['잘 듣고, 그 얼굴을 찾아 줘!', 'Listen, and find the face!'], sent: ['어떤 얼굴일까? 맞는 얼굴을 눌러 줘!', 'Which face is it? Tap the right one.'] } },
}
const COUNT: Record<string, CountCfg> = {
  L02D01: { look: PARK, noun: 'ball', words: ['seven', 'eight', 'nine'], orders: [{ n: 8 }, { n: 7 }, { n: 9 }], fun: true, sentence: { s: 'Seven balls.', w: 'seven', n: 7 }, say: { meet: ['더 큰 수를 세어 보자! 하나씩 눌러 봐.', "Let's count more! Tap each one."], ask: ['공 놀이터야! 들리는 만큼 공을 담고 종을 쳐 줘.', 'Ball park! Put in that many balls, then ring the bell.'], sent: ['공이 몇 개일까? 맞는 수를 눌러 줘!', 'How many balls? Tap the right number.'] } },
}
const PUT_BALL = { in: 'Put the ball in the box.', on: 'Put the ball on the table.', under: 'Put the ball under the table.', up: 'Up!', down: 'Down!', here: 'Here!' }
const PLACE: Record<string, PlaceCfg> = {
  L02D09: { look: SPOTS, words: ['in', 'on', 'under'], asks: ['on', 'in', 'under'], line: PUT_BALL, sentence: { s: 'The ball is under the table.', w: 'under' }, say: { ask: ['공을 끌어서, 들리는 자리에 놓아 줘!', 'Drag the ball, and put it where you hear!'], sent: ['공이 어디 있을까? 맞는 말을 눌러 줘!', 'Where is the ball? Tap the right word.'] } },
  L02D10: { look: AIR, words: ['up', 'down', 'here'], asks: ['up', 'down', 'here'], line: { up: 'Up!', down: 'Down!', here: 'Come here!' }, sentence: { s: 'Look here.', w: 'here' }, say: { ask: ['풍선을 끌어서, 들리는 쪽으로 보내 줘!', 'Drag the balloon the way you hear!'], sent: ['빈자리에 맞는 말을 눌러 줘!', 'Tap the right word.'] } },
  L02D11: { look: ALL6, words: [], asks: 5, line: PUT_BALL, say: { ask: ['공을 끌어서, 들리는 자리에 놓아 줘!', 'Drag the ball, and put it where you hear!'] } },
}
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 2단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE2: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(COUNT).map(([d, cfg]) => [d, scene(countN(cfg), cfg.look.cls, (p) => <Count {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(PLACE).map(([d, cfg]) => [d, scene(placeN(cfg), 'room', (p) => <Place {...p} cfg={cfg} />)])),
  L02D02: scene(6, 'room', Size), L02D06: scene(6, 'room', Draw), L02D07: scene(6, 'room', Doors), L02D14: scene(2, 'room', (p) => <MyHome {...p} />),
}
