// 2·4~11·13일째의 장면 놀이. 날마다 새로 짜지 않고 놀이 틀 넷을 돌려 쓴다:
//  찾기(Find): 숨은 것을 찾아내고, "Find the dog." 를 듣고 장면에서 찾는다 (2·4·9·10·11일)
//  칠하기(Dye): 들리는 색 물감으로 문질러 칠한다 (5일)
//  세어 담기(Count): "Three apples." 를 듣고 그만큼 담은 뒤 종을 친다 (6·7·8일)
//  인사(Greet): 친구가 오고, 선물을 주고, 돌아간다 (13일)
// 어느 틀이든 차례는 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look2.tsx.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useGame } from '../core/store'
import { Btn, CheckIcon, UndoIcon } from '../core/ui'
import { sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS, cap, shout } from './data'
import { PICS } from './pics'
import { note } from './note'
import { Slot, Thing, Wet as WetPic, boom, dabs, useAsk, useLater, useStep, useTell, type SceneProps } from './kit'
import { CLOSET, DYE, FEST, FOREST, GATE, MEADOW, ROOM, SHOP, SLIDE, TRIP, type CountLook, type FThing, type FindLook } from './look2'
import './days.css'

type Line = [string, string]
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
const COLORS = ['red', 'blue', 'yellow', 'green', 'pink', 'white'], NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
/** 찾으라고 할 때 하는 말: 물건·동물은 "Find the cat.", 색은 "Red!" */
const findLine = (w: string) => (COLORS.includes(w) ? shout(w) : `Find the ${WORDS[w].text}.`)
export const FREE: Line = ['다 했어! 마음껏 놀아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Play as you like. Tap the green button when you finish.']
/** 낱말 그림 단추 줄 (아래쪽). 누르면 그 낱말을 한다 */
/** 긴 낱말은 단추 안에 들어가게 글자를 줄인다 */
export const long = (t: string) => (t.length > 7 ? 'long' : t.length > 5 ? 'mid' : '')
export const Chips = ({ words, cls, onTap }: { words: string[]; cls: (w: string) => string; onTap: (w: string) => void }) => <div className="schips">{words.map((w) => <button key={w} type="button" className={`card eword ${cls(w)}`} aria-label={WORDS[w].text} data-w={w} onClick={() => onTap(w)}>{PICS[w]}<b className={long(WORDS[w].text)}>{WORDS[w].text}</b></button>)}</div>

/* ───────── 찾기 ───────── */
export interface FindCfg { look: FindLook; /** 찾으라는 말을 낱말마다 따로 정할 때 (없으면 "Find the ….") */ line?: Record<string, string>; /** 처음에 하나씩 찾아내는 칸이 있나 (복습 날은 없다) */ meet: boolean; /** 물어볼 낱말 차례. 수를 주면 혼자 찾은 적이 적은 낱말부터 그만큼 고른다 (복습 날) */ asks: string[] | number; sentence?: { s: string; w: string }; tray?: boolean; /** 마지막 것을 찾으면 모두 기뻐하며 하는 말 */ cheer?: string; say: { meet?: Line; ask: Line; sent?: Line } }
export const findN = (c: FindCfg) => (c.meet ? 1 : 0) + (Array.isArray(c.asks) ? c.asks.length : c.asks) + (c.sentence ? 1 : 0) + 1
export function Find({ i, next, made, keep, cfg }: SceneProps & { cfg: FindCfg }) {
  const L = cfg.look, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), m = cfg.meet ? 1 : 0
  // 복습 날에 물어볼 낱말은 한 번 정하면 적어 둔다 (하다 나갔다 와도 같은 차례)
  const asks = useMemo(() => { if (Array.isArray(cfg.asks)) return cfg.asks; if (made.length) return made; const e = useGame.getState().s.english.words, all = mix(L.things.map((t) => t.w)), known = all.filter((w) => (e[w]?.n ?? 0) > 0).sort((a, b) => e[a].solo - e[b].solo || e[a].at - e[b].at); return [...known, ...all.filter((w) => !known.includes(w)).map((w) => w + '*')].slice(0, cfg.asks) }, [])
  // 복습 날: 만난 적 있는 낱말만 묻는다 (혼자 찾은 적이 적은 것부터). 모자라면 안 만난 낱말(끝에 * 표)을 반짝여 보여 주는 시범으로 채운다
  const plan = asks.map((w) => w.replace('*', '')), things = Array.isArray(cfg.asks) ? L.things : L.things.filter((t) => plan.includes(t.w))
  useEffect(() => { if (!Array.isArray(cfg.asks) && !made.length) keep(asks) }, [])
  const a = i - m, asking = a >= 0 && a < plan.length, sent = !!cfg.sentence && a === plan.length, free = a === plan.length + (cfg.sentence ? 1 : 0), show = asking && asks[a].endsWith('*')
  const [seen, setSeen] = useState<string[]>(i >= m ? L.things.map((t) => t.id) : [])
  const [there, setThere] = useState<string[]>(() => L.things.filter((t) => t.dest && plan.includes(t.w) && plan.indexOf(t.w) < a).map((t) => t.id))
  const [pos, setPos] = useState<Record<string, [number, number]>>({}), [hop, setHop] = useState<Record<string, number>>({}), [wig, setWig] = useState(''), [full, setFull] = useState(false)
  // 마음대로 칸: 친구를 숨는 곳(집·풀숲·나무)에 끌어다 놓으면 숨고, 그곳을 누르면 다시 나온다. 한 번에 한 친구만 숨는다
  const [hid, setHid] = useState<{ id: string; at: string } | null>(null), covers = things.filter((t) => t.cover).map((t) => t.cover!)
  const line = asking ? cfg.line?.[plan[a]] ?? findLine(plan[a]) : cfg.sentence?.s ?? '', ask = useAsk(busy ? null : asking ? plan[a] : sent && !full ? cfg.sentence!.w : null, () => sayEn(line), show)
  useEffect(() => {
    if (cfg.meet && i === 0) tell(...cfg.say.meet!)
    else if (asking) { if (a === 0) tell(cfg.say.ask[0], cfg.say.ask[1], line); else later(() => sayEn(line), 500) }
    else if (sent) tell(cfg.say.sent![0], cfg.say.sent![1], line)
    else if (free) tell(...FREE)
  }, [i])
  const bump = (id: string) => setHop((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 })), wiggle = (id: string) => { setWig(id); later(() => setWig(''), 500) }
  const meet = (t: FThing) => { if (!seen.includes(t.id)) { const s = [...seen, t.id]; setSeen(s); note(t.w, 'hear'); if (s.length === things.length) step(1800) } bump(t.id); sfx.twinkle(); sayEn(shout(t.w)) }
  const tap = (t: FThing) => {
    if (cfg.meet && i === 0) return meet(t)
    if (asking || (sent && !full)) {
      if (busy || !ask.pick(t.w)) return
      bump(t.id)
      if (sent) { setFull(true); sayEn(line); step(2800) }
      else if (cfg.cheer && a === plan.length - 1) { if (t.dest) setThere((x) => [...x, t.id]); sayEn(shout(t.w)); later(() => { sayEn(cfg.cheer!); sfx.yay(); setHop((h) => Object.fromEntries(things.map((x) => [x.id, (h[x.id] ?? 0) + 1]))) }, 1400); step(3600) }
      else { if (t.dest) setThere((x) => [...x, t.id]); sayEn(shout(t.w)); step(1900) }
      return
    }
    if (!free) return
    bump(t.id); sfx.tap(); sayEn(shout(t.w))
    if (t.dest) { setThere((x) => (x.includes(t.id) ? x.filter((k) => k !== t.id) : [...x, t.id])); setPos(({ [t.id]: _, ...rest }) => rest) }
  }
  const cover = (t: FThing) => {
    wiggle(t.cover!.id)
    if (cfg.meet && i === 0 && !seen.includes(t.id)) return meet(t)
    const who = free && hid?.at === t.cover!.id ? things.find((x) => x.id === hid.id) : null
    if (who) { setHid(null); setPos(({ [who.id]: _, ...rest }) => rest); bump(who.id); sfx.twinkle(); sayEn(shout(who.w)) } else sfx.tap()
  }
  const drop = (t: FThing, px: number, py: number) => {
    const c = free && covers.find((k) => Math.abs(px - k.x) < k.w * 0.5 && Math.abs(py - k.y) < k.w * 0.7)
    if (c) { setHid({ id: t.id, at: c.id }); setThere((x) => x.filter((k) => k !== t.id)); wiggle(c.id); sfx.pop(); return }
    setPos((p) => ({ ...p, [t.id]: [clamp(px, 6, 94), clamp(py, 16, 82)] })); sfx.pop()
  }
  const sentThing = cfg.sentence && L.things.find((t) => t.w === cfg.sentence!.w), sentPic = sentThing?.card ?? sentThing?.pic
  return <>
    <div className="slay2">{L.bg}
    {L.deco?.map((d, k) => <div key={k} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
    {things.filter((t) => t.cover).map((t) => <Thing key={t.cover!.id} id={t.cover!.id} x={t.cover!.x} y={t.cover!.y} w={t.cover!.w} z={20} label={t.cover!.label} cls={`${t.cover!.wide ? 'wide' : ''} ${wig === t.cover!.id ? 'no' : ''} ${(cfg.meet && i === 0 && !seen.includes(t.id)) || (free && hid?.at === t.cover!.id) ? 'swob' : ''}`} onTap={() => cover(t)}>{t.cover!.pic}</Thing>)}
    {things.filter((t) => (seen.includes(t.id) || !t.cover) && hid?.id !== t.id).map((t) => { const on = there.includes(t.id), [x, y] = pos[t.id] ?? (on ? t.dest! : t.home); return <Thing key={t.id} id={t.id} x={x} y={y} w={on && !pos[t.id] ? t.destSize ?? t.size : t.size} z={t.z} label={t.name} glide drag={free}
      cls={`${on && !pos[t.id] && t.worn ? 'tall worn' : ''} ${t.tall && !(on && !pos[t.id] && t.at) ? 'tall' : ''} ${ask.no === t.w ? 'no' : ''} ${ask.hint === t.w ? 'want' : ''} ${cfg.meet && i === 0 && !seen.includes(t.id) ? 'call' : ''}`} onTap={() => tap(t)} onDrop={(px, py) => drop(t, px, py)}><span key={hop[t.id] ?? 0} className={hop[t.id] ? 'shop' : ''}>{on && !pos[t.id] && (t.worn || t.at) ? t.worn ?? t.at : t.pic}</span></Thing> })}</div>
    {sent && <Slot s={cfg.sentence!.s} w={cfg.sentence!.w} pic={full ? sentPic : null} at={L.slot} />}
    {cfg.tray && <div className="stray">{things.map((t) => <button key={t.id} type="button" className={`sword ${seen.includes(t.id) ? 'met' : ''}`} aria-label={`${WORDS[t.w].text} 듣기`} onClick={() => { sfx.tap(); if (!asking && !sent) sayEn(shout(t.w)) }}>{t.card ?? t.pic}<b>{WORDS[t.w].text}</b>{seen.includes(t.id) && <i><CheckIcon /></i>}</button>)}</div>}
  </>
}

/* ───────── 칠하기 (5일째) ───────── 0 물감 셋 눌러 보기 → 1~3 들리는 색으로 그림 하나 칠하기 → 4 "It's pink." → 5 마음대로 */
type Wet = { id: string; c: string; p: number; pts: [number, number][] }
const DYE_ORDER = ['pink', 'white', 'green'], DYE_S = "It's pink.", DYE_W = 'pink'
function Dye({ i, next, made, keep }: SceneProps) {
  const later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), COLS = DYE.colors, SHAPES = DYE.shapes
  const [seen, setSeen] = useState<string[]>(i > 0 ? Object.keys(COLS) : []), [brush, setBrush] = useState(''), [full, setFull] = useState(false), [wig, setWig] = useState(''), [dab, setDab] = useState('')
  const [wet, setWet] = useState<Wet | null>(null), wetNow = useRef<Wet | null>(null), [hist, setHist] = useState<string[][]>([])
  const on: Record<string, string> = Object.fromEntries(made.map((x) => x.split(':'))), free = i === 5
  const want = i >= 1 && i <= 3 ? DYE_ORDER[i - 1] : '', line = i === 4 ? DYE_S : shout(want || DYE_W)
  const ask = useAsk(busy ? null : want && !brush ? want : i === 4 && !full ? DYE_W : null, () => sayEn(line))
  useEffect(() => {
    if (i === 0) tell('물감이 셋 있어! 하나씩 눌러 봐.', 'Three paints! Tap each one.')
    if (i === 1) tell('공주님의 파티 옷을 꾸미자! 들리는 색 물감을 골라서 칠해 줘.', "Let's make a party dress! Pick the paint you hear, then paint.", shout(want))
    if (i === 2 || i === 3) later(() => sayEn(shout(want)), 500)
    if (i === 4) tell('분홍색은 어디 있을까? 눌러 줘!', 'Where is pink? Tap it.', DYE_S)
    if (i === 5) tell('친구가 내가 칠한 드레스를 입었어! 마음대로 색칠해 봐. 다 놀면 초록 단추를 눌러.', 'Our friend is wearing your dress! Paint as you like. Tap the green button when you finish.')
  }, [i])
  const wiggle = (id: string) => { setWig(id); later(() => setWig(''), 500) }
  const done = () => { setFull(true); sayEn(DYE_S); step(2800) }
  const dip = (c: string): boolean => {
    if (i === 0) { if (!seen.includes(c)) { const s = [...seen, c]; setSeen(s); note(c, 'hear'); if (s.length === 3) step(1500) } wiggle(c); sfx.twinkle(); sayEn(shout(c)); return false }
    if (i === 4) { if (!full && ask.pick(c)) done(); return false }
    if (busy) return false
    if (want && !brush) { if (!ask.pick(c)) return false; setBrush(c); sayEn(shout(c)); return true }
    if (free) { setBrush(c); sfx.tap(); sayEn(shout(c)); return true }
    return !!brush && c === brush
  }
  const paint = (id: string, c = brush) => {
    if (i === 4) { if (!full) { if (on[id] === DYE_W) { if (ask.pick(DYE_W)) done() } else if (on[id]) ask.pick(on[id]); else wiggle(id) } return }
    if (!c || (!free && on[id])) return void (wiggle(id), sfx.tap(), free && on[id] && sayEn(shout(on[id])))
    if (free) setHist([...hist, made])
    keep([...made.filter((x) => !x.startsWith(id + ':')), `${id}:${c}`]); setDab(id); sfx.pop(); boom(); later(() => setDab(''), 1100); sayEn(shout(c))
    if (want) { setBrush(''); step(1700) }
  }
  const can = (id: string) => i !== 4 && !busy && !!brush && on[id] !== brush && (free || !on[id])
  const rub = (id: string, d: number, x: number, y: number) => {
    if (!can(id)) return
    const was = wetNow.current, w = was && was.id === id && was.c === brush ? was : { id, c: brush, p: 0, pts: [] }, p = w.p + d / 250, pts = dabs(w.pts, d, x, y)
    if (p >= 1) { wetNow.current = null; setWet(null); paint(id) } else { wetNow.current = { ...w, p, pts }; setWet(wetNow.current) }
  }
  const undo = () => { const was = hist[hist.length - 1]; if (was) { keep(was); setHist(hist.slice(0, -1)); wetNow.current = null; setWet(null) } }
  const over = (x: number, y: number) => Object.keys(SHAPES).find((k) => Math.abs(x - SHAPES[k].x) < SHAPES[k].w * 0.6 && Math.abs(y - SHAPES[k].y) < SHAPES[k].w)
  const P = DYE.pots
  return <>
    <div className="slay2">{DYE.bg}
    {Object.entries(SHAPES).map(([id, s]) => <Thing key={id} id={id} x={s.x} y={s.y} w={s.w} z={10} label={s.name} cls={`${wig === id || (on[id] && ask.no === on[id]) ? 'no' : ''} ${dab === id ? 'dab' : ''} ${brush && can(id) ? 'ready' : ''} ${i === 4 && ask.hint && on[id] === DYE_W ? 'want' : ''}`} onTap={() => (can(id) ? rub(id, 50, -1, -1) : paint(id))} onRub={(d, x, y) => rub(id, d, x, y)}>
      <svg viewBox="0 0 100 100" data-c={on[id] ?? ''} className={on[id] ? '' : 'blank'}>{s.d(on[id] ? COLS[on[id]] : DYE.blank)}</svg>
      {wet?.id === id && <WetPic id={`wet-${id}`} pts={wet.pts}>{s.d(COLS[wet.c])}</WetPic>}</Thing>)}
    {Object.keys(COLS).map((c, k) => <Thing key={c} id={c} x={P.x + k * P.gap} y={P.y} w={P.w} z={80} label={`${c} 물감`} drag={i !== 0 && i !== 4} cls={`pot ${wig === c || ask.no === c ? 'no' : ''} ${brush === c ? 'pick' : ''} ${ask.hint === c ? 'want' : ''} ${i === 0 && !seen.includes(c) ? 'call' : ''}`} onTap={() => dip(c)}
      onDrop={(x, y) => { const id = over(x, y); if (id && dip(c)) paint(id, c) }}>{DYE.potPic[c]}</Thing>)}
    {/* 마음대로 칸: 친구가 내가 칠한 드레스를 입고 서 있다. 드레스 색을 바꾸면 친구 옷도 바뀐다 */}
    {free && <div className="sdeco sdoll" data-c={on.dress ?? ''} style={{ left: `${DYE.doll.x}%`, top: `${DYE.doll.y}%`, width: `${DYE.doll.w}%`, zIndex: 40 }}>{DYE.doll.pic}{on.dress && <span key={on.dress} className="swear">{DYE.doll.dress[on.dress]}</span>}</div>}
    {Object.keys(COLS).map((c, k) => <b key={c} className="spotname" style={{ left: `${P.x + k * P.gap}%` }}>{c}</b>)}</div>
    {free && hist.length > 0 && <Btn label="되돌리기" className="sundo" onTap={undo}><UndoIcon /></Btn>}
    {i === 4 && <Slot s={DYE_S} w={DYE_W} pic={full ? DYE.potPic[DYE_W] : null} />}
  </>
}

/* ───────── 세어 담기 ───────── */
interface Order { n: number; color?: string; /** 주문하는 손님 (낱말 그림) */ guest?: string }
export interface CountCfg { look: CountLook; /** 세는 것의 이름 (하나일 때) */ noun: string; /** 처음 만나는 수 낱말 (복습 날은 비운다) */ words: string[]; orders: Order[]; sentence?: { s: string; w: string; n: number }; /** 다 담으면 공이 굴러다니며 논다 */ fun?: boolean; /** 마지막 주문을 마치면 하는 말 */ cheer?: string; say: { meet?: Line; ask: Line; sent?: Line } }
export const countN = (c: CountCfg) => (c.words.length ? 1 : 0) + c.orders.length + (c.sentence ? 1 : 0) + 1
export function Count({ i, next, cfg }: SceneProps & { cfg: CountCfg }) {
  const L = cfg.look, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), m = cfg.words.length ? 1 : 0
  const o = i - m, ordering = o >= 0 && o < cfg.orders.length, sent = !!cfg.sentence && o === cfg.orders.length, free = o === cfg.orders.length + (cfg.sentence ? 1 : 0)
  /** 다 만든 장식: 물건 번호 → 걸린 자리. 하다 나갔다 오면 그 색의 앞에서부터 걸려 있는 것으로 한다 */
  const hungOf = (upto: number) => { const h: Record<number, [number, number]> = {}; if (L.hang) cfg.orders.slice(0, upto).forEach((d, j) => L.pool.map((_, k) => k).filter((k) => !d.color || L.colors?.[k] === d.color).slice(0, d.n).forEach((k, q) => { h[k] = [L.hang!.x + q * L.hang!.gap, L.hang!.y + j * L.hang!.row] })); return h }
  const [seen, setSeen] = useState<string[]>(i >= m ? cfg.words : []), [on, setOn] = useState<number[]>(sent ? L.pool.slice(0, cfg.sentence!.n).map((_, k) => k) : []), [miss, setMiss] = useState(0), [full, setFull] = useState(false), [wig, setWig] = useState<string[]>([]), [yay, setYay] = useState(0), [give, setGive] = useState(false), [hung, setHung] = useState(() => hungOf(Math.max(0, Math.min(o, cfg.orders.length))))
  const known = useRef(useGame.getState().s.english.words).current
  const phrase = (n: number, color?: string) => `${cap(WORDS[NUM[n - 1]].text)} ${color ? WORDS[color].text + ' ' : ''}${cfg.noun}${n > 1 ? 's' : ''}.`
  const order = ordering ? cfg.orders[o] : null, plain = order ? phrase(order.n, order.color) : '', line = order ? (order.guest ? plain.replace('.', ', please!') : plain) : cfg.sentence?.s ?? ''
  /** 복습 날인데 아직 안 만난 수·색이면 시범으로: 담을 자리와 그 색 공을 처음부터 보여 주고, 들었다고만 적는다 */
  const show = !!order && !m && !((known[NUM[order.n - 1]]?.n ?? 0) > 0 && (!order.color || (known[order.color]?.n ?? 0) > 0))
  const match = !!order && on.length === order.n && (!order.color || on.every((k) => L.colors![k] === order.color))
  const ask = useAsk(sent && !full && !busy ? cfg.sentence!.w : null, () => sayEn(line))
  useEffect(() => {
    setMiss(0); setGive(false)
    if (m && i === 0) tell(...cfg.say.meet!)
    else if (ordering) { setOn([]); if (o === 0) tell(cfg.say.ask[0], cfg.say.ask[1], line); else later(() => sayEn(line), 600) }
    else if (sent) { setOn(L.pool.slice(0, cfg.sentence!.n).map((_, k) => k)); tell(cfg.say.sent![0], cfg.say.sent![1], line) }
    else if (free) { setOn([]); tell('다 했어! 마음대로 담아 봐. 종을 치면 몇 개인지 말해 줘. 다 놀면 초록 단추를 눌러.', 'All done! Put in as many as you like. Ring the bell to hear how many.') }
  }, [i])
  const wiggle = (...ids: string[]) => { setWig(ids); later(() => setWig([]), 500) }
  /** 물건을 접시에 올리거나 내린다. 올릴 때마다 영어로 센다 (빨리 여러 개를 올리면 마지막 수만 말한다) */
  const move = (k: number, to?: boolean) => {
    if (busy || sent || (!ordering && !free) || hung[k]) return
    const has = on.includes(k), put = to ?? !has
    if (put === has) return
    if (!put) { setOn(on.filter((x) => x !== k)); sfx.tap(); return }
    if (on.length >= L.plate.length) return wiggle('i' + k)
    setOn([...on, k]); sfx.pop(); sayEn(shout(NUM[on.length]))
  }
  const sameColor = () => (L.colors && on.length && on.every((k) => L.colors![k] === L.colors![on[0]]) ? L.colors[on[0]] : undefined)
  const ring = () => {
    if (busy || sent) return
    if (!on.length) return void (wiggle('bell'), sfx.tap())
    sfx.twinkle(); wiggle('bell')
    if (free) { setYay((n) => n + 1); return void sayEn(phrase(on.length, sameColor())) }
    if (!order) return
    if (match) {
      boom()
      const how = show ? 'hear' : miss ? 'help' : 'solo'
      note(NUM[order.n - 1], how, how === 'solo'); if (order.color) note(order.color, how, how === 'solo')
      setYay((n) => n + 1); sfx.yay(); sayEn(plain)
      if (L.hang) later(() => setHung((h) => ({ ...h, ...Object.fromEntries(on.map((k, q) => [k, [L.hang!.x + q * L.hang!.gap, L.hang!.y + o * L.hang!.row]])) })), 1300)
      if (order.guest) { later(() => setGive(true), 900); later(() => sayEn('Thank you!'), 1900); step(3800) }   // 손님이 받아 가고 고맙다고 한다
      else if (cfg.cheer && o === cfg.orders.length - 1) { later(() => sayEn(cfg.cheer!), 1900); step(3800) }
      else step(cfg.fun ? 3200 : 2600)
    } else {
      // 꾸중 없이 다시 들려준다. 많으면 하나를, 색이 다르면 그 공들을 살짝 흔들어 알려 준다. 모자라면 담을 자리가 보인다
      const odd = order.color ? on.filter((k) => L.colors![k] !== order.color) : []
      setMiss(miss + 1); sayEn(line); wiggle('bell', ...(odd.length ? odd : on.length > order.n ? on.slice(order.n) : []).map((k) => 'i' + k))
    }
  }
  // 딱 맞게 담고도 종을 치지 않으면: 조금 뒤 "Ring the bell." 하고, 더 있으면 함께 쳐 준다 (막힌 채 두지 않는다)
  const ringNow = useRef(ring); ringNow.current = ring
  useEffect(() => { if (!match || busy) return; const a = window.setTimeout(() => sayEn('Ring the bell.'), 7000), b = window.setTimeout(() => ringNow.current(), 14000); return () => { clearTimeout(a); clearTimeout(b) } }, [match, busy, i])
  const chip = (w: string) => {
    if (m && i === 0) { if (!seen.includes(w)) { const s = [...seen, w]; setSeen(s); note(w, 'hear'); if (s.length === cfg.words.length) step(1700) } sfx.twinkle(); sayEn(shout(w)); return }
    if (sent && !full) { if (!busy && ask.pick(w)) { setFull(true); setYay((n) => n + 1); sayEn(line); step(2800) } return }
    if (!busy) { sfx.tap(); sayEn(shout(w)) }
  }
  const G = L.guest
  return <>
    <div className="slay2">{L.bg}
    {L.deco?.map((d, k) => <div key={'d' + k} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
    {/* 한 번 다르게 담았거나 시범이면 담을 자리를 동그라미로 보여 준다 (함께 세기) */}
    {order && (miss > 0 || show) && !give && L.plate.slice(0, order.n).map(([x, y], k) => <div key={k} className="sghost" style={{ left: `${x}%`, top: `${y}%`, width: `${L.itemW}%` }} />)}
    {order?.guest && G && <Thing id="guest" x={G.x} y={G.y} w={G.w} z={28} label="손님" onTap={() => { sfx.tap(); sayEn(line) }}><span key={give ? 1 : 0} className={give ? 'shop' : ''}>{PICS[order.guest]}</span></Thing>}
    {L.pool.map(([hx, hy], k) => { const at = on.indexOf(k), up = hung[k], gone = give && at >= 0 && G, [x, y] = up ?? (gone ? [G!.x + (at - (on.length - 1) / 2) * 4, G!.y + 9] : at >= 0 ? L.plate[at] : [hx, hy])
      return <Thing key={k} id={'i' + k} x={x} y={y} w={up ? L.hang!.w : gone ? L.itemW * 0.6 : L.itemW} z={30 + k} label={`${cfg.noun} ${k + 1}`} glide drag={(ordering || free) && !up} cls={`${at >= 0 ? 'on' : ''} ${up ? 'hung' : ''} ${wig.includes('i' + k) ? 'no' : ''} ${show && at < 0 && !up && order?.color && L.colors?.[k] === order.color && !busy ? 'want' : ''}`} onTap={() => move(k)} onDrop={(px) => move(k, px > 50)}>
      <span key={at >= 0 ? yay : 0} className={at >= 0 && yay ? (cfg.fun && ordering ? `sfun${o % 3}` : 'shop') : ''} style={cfg.fun ? { animationDelay: `${Math.max(at, 0) * 110}ms` } : undefined}>{L.item(L.colors?.[k])}</span></Thing> })}
    <Thing id="bell" x={L.bell.x} y={L.bell.y} w={L.bell.w} z={70} label="다 담았어요" cls={`${wig.includes('bell') ? 'no' : ''} ${(ordering ? match : free && on.length > 0) && !busy ? 'call' : ''}`} onTap={ring}>{L.bell.pic}</Thing></div>
    {sent && <Slot s={cfg.sentence!.s} w={cfg.sentence!.w} pic={full ? PICS[cfg.sentence!.w] : null} />}
    {cfg.words.length > 0 && <Chips words={cfg.words} cls={(w) => `${ask.no === w ? 'no' : ''} ${ask.hint === w ? 'want' : ''} ${m && i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />}
  </>
}

/* ───────── 인사 (13일째) ───────── 0 말 셋 눌러 보기 → 1 친구가 온다 "Hello!" → 2 선물을 준다 "Thank you!" → 3 집에 간다 "Bye!" → 4 마음대로 */
const TALK = ['hello', 'thank_you', 'bye']
function Greet({ i, next }: SceneProps) {
  const later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), G = GATE
  const [seen, setSeen] = useState<string[]>(i > 0 ? TALK : []), [here, setHere] = useState(i >= 2 && i <= 3), [gift, setGift] = useState<'' | 'held' | 'given'>(i === 3 ? 'given' : ''), [hop, setHop] = useState(0), [love, setLove] = useState(0), [pose, setPose] = useState<'idle' | 'hello' | 'bye'>('idle')
  const want = i >= 1 && i <= 3 ? TALK[i - 1] : '', ask = useAsk(want && !busy ? want : null, () => sayEn(shout(want)))
  useEffect(() => {
    if (i === 0) tell('인사하는 말이 셋 있어! 하나씩 눌러 봐.', 'Three things to say! Tap each one.')
    if (i === 1) { later(() => setHere(true), 300); tell('친구가 놀러 왔어! 잘 듣고, 들리는 말을 눌러 줘.', 'A friend is here! Listen, and tap what you hear.', 'Hello!') }
    if (i === 2) { setGift('held'); tell('친구가 선물을 가져왔어!', 'Your friend has a gift for you!', 'Thank you!') }
    if (i === 3) tell('친구가 이제 집에 간대.', 'Your friend is going home now.', 'Bye!')
    if (i === 4) tell('다 했어! 마음껏 인사해 봐. 다 놀면 초록 단추를 눌러.', 'All done! Say hello as much as you like. Tap the green button when you finish.')
  }, [i])
  /** 선물을 든 친구를 누르면 선물을 받아 의자에 놓는다 (그다음 "Thank you!" 를 고른다). 말에 따라 친구가 움직인다: 인사하면 오고, 고맙다고 하면 선물을 주고, 잘 가라고 하면 손을 흔들며 간다 */
  const act = (w: string) => {
    sayEn(shout(w)); setHop((n) => n + 1)
    setPose(w === 'hello' ? 'hello' : w === 'bye' ? 'bye' : 'idle'); if (w !== 'bye') later(() => setPose('idle'), 2200)
    if (w === 'hello') { setHere(true); sfx.pop() }
    if (w === 'thank_you') { setHere(true); setGift('given'); setLove((n) => n + 1); sfx.twinkle(); later(() => sayEn("You're welcome!"), 1500) }   // 고맙다고 하면 친구가 대답한다
    if (w === 'bye') { later(() => setHere(false), 700); sfx.pop() }
  }
  const chip = (w: string) => {
    if (busy) return
    if (i === 0) { if (!seen.includes(w)) { const s = [...seen, w]; setSeen(s); note(w, 'hear'); if (s.length === 3) step(1700) } sfx.twinkle(); sayEn(shout(w)); return }
    if (want) { if (ask.pick(w)) { act(w); step(w === 'thank_you' ? 3800 : 2400) } return }
    if (w === 'thank_you' && gift !== 'held') setGift('held')
    later(() => act(w), w === 'thank_you' && gift !== 'held' ? 500 : 0)
  }
  const [fx, fy] = here ? G.friend.in : G.friend.out, [gx, gy] = gift === 'given' ? G.gift.given : G.gift.held
  return <>
    <div className="slay2">{G.bg}
    <Thing id="friend" x={fx} y={fy} w={G.friend.w} label="친구" glide cls={`tall ${here ? '' : 'off'}`} onTap={() => { setHop((n) => n + 1); if (i === 2 && gift === 'held' && !busy) { setGift('given'); sfx.pop(); later(() => sayEn('Thank you!'), 500) } else sfx.tap() }}><span key={hop} className={hop ? 'shop' : ''} data-pose={gift === 'held' ? 'gift' : pose}>{G.friend.pics[gift === 'held' ? 'gift' : pose]}</span></Thing>
    {gift && here && <Thing id="gift" x={gx} y={gy} w={G.gift.w} z={70} label="선물" glide cls={gift === 'held' ? 'hid' : ''} onTap={() => sfx.twinkle()}>{G.gift.pic}</Thing>}
    {love > 0 && <div key={love} className="sheart" />}</div>
    <Chips words={TALK} cls={(w) => `${ask.no === w ? 'no' : ''} ${ask.hint === w ? 'want' : ''} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />
  </>
}

/* ───────── 날마다의 차림 ───────── */
const FIND: Record<string, FindCfg> = {
  L01D02: { look: FOREST, meet: true, tray: true, asks: ['rabbit', 'bird', 'dog'], sentence: { s: 'I see a dog.', w: 'dog' }, say: { meet: ['숲에 친구들이 숨어 있어! 흔들리는 곳을 눌러 봐.', 'Friends are hiding! Tap the wiggly spots.'], ask: ['잘 듣고, 그 친구를 찾아 줘!', 'Listen, and find the friend!'], sent: ['누가 보일까? 맞는 친구를 눌러 줘!', 'Who do you see? Tap the right one.'] } },
  L01D04: { look: MEADOW, meet: false, asks: 5, cheer: "Let's have a picnic!", say: { ask: ['피크닉 파티를 준비하자! 잘 듣고, 돗자리로 불러 줘.', "Let's get the picnic party ready! Listen, and bring it to the mat."] } },
  L01D09: { look: ROOM, meet: true, tray: true, asks: ['book', 'cup', 'bag'], sentence: { s: 'I see a book.', w: 'book' }, say: { meet: ['방이 어질러졌네! 바닥에 있는 물건을 하나씩 눌러 봐.', 'The room is messy! Tap each thing on the floor.'], ask: ['방을 정리하자! 잘 듣고, 제자리에 놓아 줘.', "Let's tidy up! Listen, and put it back."], sent: ['무엇이 보일까? 맞는 것을 눌러 줘!', 'What do you see? Tap the right one.'] } },
  L01D10: { look: CLOSET, meet: true, tray: true, asks: ['dress', 'hat', 'shoe'], sentence: { s: "It's a dress.", w: 'dress' }, say: { meet: ['옷이 걸려 있어! 하나씩 눌러 봐.', 'Look at the clothes! Tap each one.'], ask: ['잘 듣고, 입힐 것을 찾아 줘!', 'Listen, and find it to dress up!'], sent: ['이게 뭘까? 맞는 것을 눌러 줘!', 'What is it? Tap the right one.'] } },
  L01D11: { look: TRIP, meet: false, asks: 5, cheer: "Let's go!", say: { ask: ['마을에 놀러 가자! 잘 듣고 챙겨 줘.', "Let's go to the village! Listen and get it ready."] } },
}
const COUNT: Record<string, CountCfg> = {
  L01D06: { look: SHOP, noun: 'apple', words: ['one', 'two', 'three'], orders: [{ n: 2, guest: 'rabbit' }, { n: 1, guest: 'dog' }, { n: 3, guest: 'cat' }], sentence: { s: 'Three apples.', w: 'three', n: 3 }, say: { meet: ['수를 세어 보자! 하나씩 눌러 봐.', "Let's count! Tap each one."], ask: ['사과 가게에 손님이 왔어! 손님이 말하는 만큼 접시에 담고 종을 쳐 줘.', 'A guest is at the apple shop! Put that many on the plate, then ring the bell.'], sent: ['사과가 몇 개일까? 맞는 수를 눌러 줘!', 'How many apples? Tap the right number.'] } },
  L01D07: { look: SLIDE, noun: 'ball', words: ['four', 'five', 'six'], orders: [{ n: 5 }, { n: 4 }, { n: 6 }], fun: true, sentence: { s: 'Four balls.', w: 'four', n: 4 }, say: { meet: ['수를 세어 보자! 하나씩 눌러 봐.', "Let's count! Tap each one."], ask: ['공 놀이터야! 들리는 만큼 공을 담고 종을 치면 공들이 놀아.', 'Ball park! Put in that many balls and ring the bell. Then the balls will play.'], sent: ['공이 몇 개일까? 맞는 수를 눌러 줘!', 'How many balls? Tap the right number.'] } },
  L01D08: { look: FEST, noun: 'ball', words: [], orders: [{ n: 2, color: 'green' }, { n: 4, color: 'pink' }, { n: 3, color: 'white' }, { n: 5, color: 'pink' }].slice(0, 3), cheer: "Let's celebrate!", say: { ask: ['축제를 꾸미자! 들리는 색 공을 들리는 만큼 담고 종을 쳐 줘.', "Let's decorate! Put in the balls you hear, then ring the bell."] } },
}
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 이 파일의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(COUNT).map(([d, cfg]) => [d, scene(countN(cfg), cfg.look.cls, (p) => <Count {...p} cfg={cfg} />)])),
  L01D05: scene(6, 'dye', Dye), L01D13: scene(5, 'gate', Greet),
}
