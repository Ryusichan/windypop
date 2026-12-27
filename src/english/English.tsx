// 영어 모험: 하루에 낱말 셋을 그림과 소리로 만난다. 틀림·점수·시간 제한·출석이 없다.
// 다른 그림을 고르면 제자리로 돌아가고 다시 들려준다. 두 번 그러면 맞는 그림이 반짝여 함께 끝낸다.
// 어느 날이든 눌러서 할 수 있고(잠긴 날이 없다), 하다 나가도 그 자리부터 이어진다.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPE, type RefObject } from 'react'
import { award, discard, edit, go, peekEntry, takeEntry, uid, useGame } from '../core/store'
import { Btn, CheckIcon, Confetti, HoldBtn, NextIcon, PlusIcon, RoomBar, TrashIcon } from '../core/ui'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { LEVELS, VISIT, WORDS, nextDay, phrase, shout, stepsOf, type Day } from './data'
import { Basket, BookIcon, Door, PICS, Sound } from './pics'
import { hear, note } from './note'
import { Mission, SCENES } from './Mission'
import Abc, { AbcBlocks } from './Abc'
import Hunt from './Hunt'
import Picnic from './Picnic'
import Brush from './Brush'
import Theater from './Theater'
import Shop from './Shop'
import Story from './Story'
import Author, { AuthorIcon } from './Author'
import './english.css'


/** 작은 극장 단추: 막이 열린 무대 */
const TheaterIcon = () => <svg viewBox="0 0 64 64"><path d="M8 12h48v40H8z" fill="#ffe7a8" /><path d="M8 10h48v8H8z" fill="#e0607e" /><path d="M8 18c6 10 8 22 4 34H8zM56 18c-6 10-8 22-4 34h4z" fill="#ff8fab" /><path d="M24 40a8 8 0 0 1 16 0" fill="#fff" /><circle cx="32" cy="30" r="6" fill="#fff" /></svg>
/** 과일 가게 단추: 차양 아래 과일 */
const ShopIcon = () => <svg viewBox="0 0 64 64"><path d="M10 26h44v28H10z" fill="#ffe7c4" /><path d="M6 12h52l-4 14H10z" fill="#ff8fab" /><path d="M19 12l-3 14M32 12v14M45 12l3 14" stroke="#fff" strokeWidth="5" /><circle cx="22" cy="42" r="7" fill="#f4576b" /><circle cx="38" cy="43" r="7" fill="#ffa94d" /><path d="M46 34c6 2 8 8 6 14-5-1-8-6-6-14z" fill="#ffd43b" /></svg>
/** 영어 놀이터 단추: 풍선 셋 */
const YardIcon = () => <svg viewBox="0 0 64 64"><path d="M20 36l12 22M44 34L32 58M32 30v28" stroke="#b08a6a" strokeWidth="2.5" /><ellipse cx="18" cy="24" rx="10" ry="12" fill="#ff8fab" /><ellipse cx="46" cy="22" rx="10" ry="12" fill="#8fcdf4" /><ellipse cx="32" cy="16" rx="10" ry="12" fill="#ffd166" /><circle cx="28" cy="11" r="3" fill="#fff" opacity=".7" /></svg>
/** 마법 붓 놀이 단추: 물감이 묻은 붓 */
const BrushIcon = () => <svg viewBox="0 0 64 64"><path d="M40 8l16 16-20 20-8-8z" fill="#c9a37a" /><path d="M36 12l16 16-4 4-16-16z" fill="#e7c9a6" /><path d="M28 36l-6 6c-6 0-10 4-10 12 8 0 12-4 12-10l6-6z" fill="#f4576b" /><circle cx="14" cy="22" r="6" fill="#4f8fe6" /><circle cx="24" cy="12" r="5" fill="#ffd43b" /></svg>
/** 낱말 카드: 그림 + 큰 영어 글자 */
const Card = ({ w, word = true }: { w: string; word?: boolean }) => <>{PICS[w]}{word && <b>{WORDS[w].text}</b>}</>

/** 복습 날의 그림: 그날 다시 만나는 낱말 하나 (날마다 다르게). 복습 날이 모두 같은 바구니라 가려볼 수 없었다 */
const again = (d: Day) => { const pool = [...d.wordIds, ...(d.reviewWordIds ?? [])].filter((w) => PICS[w]); return pool.length ? PICS[pool[(d.day * 5) % pool.length]] : null }
export default function English() {
  // 집의 '고양이 피크닉' 카드(entry picnic)로 오면 영어 묻기 없는 자유 피크닉을 연다. 뒤로 가면 집
  const [first] = useState(peekEntry); useEffect(() => { takeEntry() }, [])
  const e = useGame((g) => g.s.english), [view, setView] = useState<'map' | 'dex' | 'play' | 'abc' | 'yard' | 'hunt' | 'brush' | 'theater' | 'shop' | 'story' | 'author' | 'picnic'>(first === 'picnic' ? 'picnic' : 'map'), [day, setDay] = useState<Day | null>(null)
  const next = nextDay(e)
  // 보여 줄 단계: 하던 날이나 다음에 하면 좋은 날이 있는 단계부터. 잠긴 단계는 없어서 화살표로 어느 단계든 간다
  const [lv, setLv] = useState(() => Math.max(0, LEVELS.findIndex((l) => l.days.some((d) => d.id === (e.at?.day ?? next?.id))))), level = LEVELS[lv]
  const turn = (n: number) => { sfx.pop(); setLv(lv + n); say(n > 0 ? '다음 길이야!' : '앞의 길이야!', n > 0 ? 'The next path!' : 'The path before!') }
  useEffect(() => { if (view === 'map') say(e.at ? '어서 와! 하던 영어 모험을 이어서 해 볼까?' : '영어 모험이야! 반짝이는 꽃을 눌러 봐.', e.at ? "Welcome back! Let's keep going." : "Let's play in English! Tap a flower.") }, [view])
  const open = (d: Day) => { if (e.at && e.at.day !== d.id) edit((g) => { g.english = { ...g.english, at: undefined } }); setDay(d); setView('play') }
  if (view === 'play' && day && SCENES[day.id]) return <Mission key={day.id} day={day} back={() => setView('map')} end={<End day={day} back={() => setView('map')} />} />
  if (view === 'play' && day) return <Lesson key={day.id} day={day} back={() => setView('map')} />
  if (view === 'abc') return <Abc back={() => setView('map')} />
  // 다시 할 수 있는 놀이들은 '영어 놀이터'에 모여 있다. 놀이를 마치면 놀이터로 돌아온다
  const toYard = () => setView('yard')
  if (view === 'picnic') return <Picnic back={() => go('home')} />
  if (view === 'hunt') return <Hunt back={toYard} />
  if (view === 'brush') return <Brush back={toYard} />
  if (view === 'theater') return <Theater back={toYard} />
  if (view === 'shop') return <Shop back={toYard} />
  if (view === 'story') return <Story back={toYard} />
  if (view === 'author') return <Author back={toYard} />
  if (view === 'yard') return <div className="room full english"><RoomBar back={() => setView('map')} /><div className="eyard">
    {([['hunt', '듣고 찾아 피크닉', <Basket />], ['brush', '말하는 마법 붓', <BrushIcon />], ['theater', '작은 극장', <TheaterIcon />], ['shop', '영어로 주문하기', <ShopIcon />], ['story', '이야기 속 영어 문', <Door />], ['author', '그림책 작가', <AuthorIcon />]] as const).map(([v, label, icon]) =>
      <button key={v} type="button" className="card eyardk" aria-label={label} onClick={() => { sfx.pop(); setView(v) }}>{icon}</button>)}
  </div></div>
  if (view === 'dex') return <div className="room full english"><RoomBar back={() => setView('map')} /><div className="edex">
    {/* 내 말 카드: 극장·가게에서 만든 문장. 누르면 문장을 통째로 들려준다 */}
    {(e.cards ?? []).map((c) => <button key={c.s} className="card eword esay" aria-label={`내 말 카드: ${c.s}`} onClick={() => { sfx.tap(); sayEn(c.s) }}>{c.w.slice(0, 3).map((w, k) => <span key={k}>{PICS[w]}</span>)}<Sound /></button>)}
    {Object.keys(WORDS).filter((w) => e.words[w] && PICS[w]).map((w) => <button key={w} className="card eword" aria-label={WORDS[w].text} onClick={() => { sfx.tap(); hear(w) }}><Card w={w} /></button>)}</div></div>
  const seen = Object.keys(e.words).length
  return <div className="room full english"><RoomBar>
      {seen > 0 && <Btn label="내 낱말 카드" onTap={() => { setView('dex'); say('내가 만난 낱말들이야. 눌러서 들어 봐!', 'Here are your words. Tap to listen!') }}><BookIcon /></Btn>}
      <Btn label="글자 놀이" onTap={() => { sfx.pop(); setView('abc') }}><AbcBlocks /></Btn>
      <Btn label="영어 놀이터" className="ehunt" onTap={() => { sfx.pop(); setView('yard'); say('영어 놀이터야! 하고 싶은 놀이를 골라 봐.', 'Pick a game!') }}><YardIcon /></Btn>
      {lv > 0 && <Btn label="앞 단계" className="elv back" onTap={() => turn(-1)}><NextIcon /></Btn>}
      {lv < LEVELS.length - 1 && <Btn label="다음 단계" className="elv" onTap={() => turn(1)}><NextIcon /></Btn>}
    </RoomBar>
    <div className="emap" data-level={level.id}>{level.days.map((d) => {
      const done = !!e.done[d.id], now = (e.at ? e.at.day : next?.id) === d.id, pic = d.kind === 'learn' ? PICS[d.wordIds[0]] : d.kind === 'review' ? (again(d) ? <>{again(d)}<span className="ebask"><Basket /></span></> : <Basket />) : SCENES[d.id] ? <Door /> : <BookIcon star />
      return <button key={d.id} className={`enode ${d.kind} ${done ? 'done' : ''} ${now ? 'now' : ''}`} aria-label={`${d.day}일째 ${d.topicKo}`} data-day={d.id} onClick={() => { sfx.pop(); open(d) }}>{pic}{done && <span className="eflower"><CheckIcon /></span>}</button>
    })}</div>
  </div>
}

function Lesson({ day, back }: { day: Day; back: () => void }) {
  const e = useGame((g) => g.s.english)
  const steps = useMemo(() => stepsOf(day, e), [day.id]), [i, setI] = useState(() => (e.at?.day === day.id ? Math.min(e.at.step, steps.length - 1) : 0)), [yay, setYay] = useState(0)
  const step = steps[i]
  // 어디까지 했는지 적어 둔다 (나갔다 와도 이어서). 마지막 칸에 닿으면 그날을 해 본 것으로 적는다
  useEffect(() => {
    if (step.k === 'end') { edit((g) => { g.english = { ...g.english, at: undefined, done: { ...g.english.done, [day.id]: Date.now() } } }); setYay((n) => n + 1); sfx.yay(); award('english') }
    else edit((g) => { g.english = { ...g.english, at: { day: day.id, step: i } } })
  }, [i])
  const go1 = () => setI((n) => Math.min(n + 1, steps.length - 1))
  return <div className="room full english"><RoomBar back={back}><div className="edots">{steps.map((_, k) => <i key={k} className={k < i ? 'was' : k === i ? 'on' : ''} />)}</div></RoomBar>
    <div className="eplay" key={i}>
      {step.k === 'meet' && <Meet w={step.w} done={go1} />}
      {step.k === 'tap' && <Choose key={i} words={[step.w]} opts={step.opts} done={go1} first={steps.findIndex((s) => s.k === 'tap') === i} />}
      {step.k === 'basket' && <Choose key={i} words={step.w} opts={step.w.length > 3 ? step.w : (day.wordIds.length ? day.wordIds : step.w)} zone="basket" done={go1} />}
      {step.k === 'phrase' && <Choose key={i} words={[step.w]} opts={step.opts} zone="slot" sentence={step.s} done={go1} />}
      {step.k === 'book' && <Book pool={day.reviewWordIds ?? []} done={go1} />}
      {step.k === 'end' && <End day={day} back={back} />}
    </div>
    <Confetti k={yay} />
  </div>
}

/** 새 낱말 만나기: 구름에 가려진 카드를 눌러 하나씩 연다. 연 카드는 눌러서 또 듣는다 */
function Meet({ w, done }: { w: string[]; done: () => void }) {
  const [open, setOpen] = useState<string[]>([])
  useEffect(() => { say('새 친구가 숨어 있어! 구름을 눌러 봐.', 'New words! Tap a cloud.') }, [])
  const tap = (x: string) => { if (!open.includes(x)) { setOpen([...open, x]); sfx.twinkle(); note(x, 'hear') } else sfx.tap(); hear(x) }
  return <><div className="erow">{w.map((x) => <button key={x} className={`card eword big ${open.includes(x) ? 'open' : 'hid'}`} aria-label={open.includes(x) ? WORDS[x].text : '숨은 낱말'} data-w={x} onClick={() => tap(x)}>{open.includes(x) ? <Card w={x} /> : <Puff />}</button>)}</div>
    <div className="efoot">{open.length === w.length && <Btn label="다음" className="go big call" onTap={done}><NextIcon /></Btn>}</div></>
}
const Puff = () => <svg viewBox="0 0 100 100"><path d="M28 74c-12 0-20-8-20-18 0-9 6-16 16-18 3-13 14-21 26-21 13 0 24 9 26 22 9 2 14 9 14 17 0 10-8 18-19 18z" fill="#dff1fc" /><path d="M44 42c0-9 14-9 14 0 0 7-7 6-7 13M51 63v1" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></svg>

/**
 * 듣고 고르기. 세 가지 놀이가 이것 하나다:
 *  - 구역 없음: 들은 그림을 누른다
 *  - basket: 들은 그림을 바구니에 끌어다 넣는다 (눌러도 들어간다). 낱말 여러 개를 차례로
 *  - slot: 문장의 빈자리에 그림을 끌어다 넣는다
 * 다른 그림을 고르면 제자리로 돌아가고 다시 들려준다. 두 번째부터는 맞는 그림이 반짝인다.
 */
function Choose({ words, opts, zone, sentence, done, first }: { words: string[]; opts: string[]; zone?: 'basket' | 'slot'; sentence?: string; done: () => void; first?: boolean }) {
  const [n, setN] = useState(0), [miss, setMiss] = useState(0), [gone, setGone] = useState<string[]>([]), [shake, setShake] = useState(''), [full, setFull] = useState(false)
  const target = words[Math.min(n, words.length - 1)], box = useRef<HTMLDivElement>(null), timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const ask = () => (sentence ? sayEn(sentence) : hear(target))
  useEffect(() => {
    if (n === 0 && zone === 'basket') say('들리는 것을 바구니에 쏙 넣어 줘!', 'Put it in the basket!', () => later(ask, 250))
    else if (n === 0 && zone === 'slot') say('빈자리에 맞는 그림을 넣어 줘!', 'Make a sentence!', () => later(ask, 250))
    else if (n === 0 && first) say('잘 듣고 그림을 눌러 봐!', 'Listen and tap!', () => later(ask, 250))
    else later(ask, 350)
    // 안내가 끝났다는 신호가 안 오는 기기에서도 낱말은 꼭 들려준다
    if (n === 0 && (zone || first)) later(() => { if (!heard.current) ask() }, 4200)
    if (n < words.length) note(target, 'hear')
  }, [n])
  const heard = useRef(false)
  useEffect(() => { heard.current = false; const t = setTimeout(() => { heard.current = true }, 4000); return () => clearTimeout(t) }, [n])
  const choose = (w: string) => {
    if (full || gone.includes(w)) return
    if (w !== target) { sfx.pop(); setShake(w); setMiss(miss + 1); later(() => setShake(''), 500); heard.current = true; ask(); return }
    heard.current = true; note(w, miss ? 'help' : 'solo'); sfx.twinkle(); setMiss(0)
    if (zone === 'slot') { setFull(true); sayEn(sentence!); later(done, 2600); return }
    sayEn(shout(w)); setGone([...gone, w])
    if (n + 1 < words.length) later(() => setN(n + 1), 1300); else later(done, 1300)
  }
  const [a, b] = sentence ? sentence.split(new RegExp(`\\b${WORDS[words[0]].text}\\b`, 'i')) : ['', '']
  return <>
    <div className="etop">
      <Btn label="다시 듣기" className="snap big" onTap={ask}><Sound /></Btn>
      {zone === 'basket' && <div className={`ezone ebasket ${gone.length ? 'has' : ''}`} ref={box}><Basket />{gone.length > 0 && <span className="ein" key={gone.length}>{PICS[gone[gone.length - 1]]}</span>}</div>}
      {zone === 'slot' && <div className="esent">{a.trim() && <b>{a.trim()}</b>}<div className={`ezone eslot ${full ? 'has' : ''}`} ref={box}>{full && <Card w={words[0]} word={false} />}</div>{b.replace(/^[.!?]$/, '').trim() && <b>{b.trim()}</b>}</div>}
    </div>
    <div className="erow">{opts.map((w) => <Pick key={w} w={w} zone={zone ? box : undefined} hide={gone.includes(w) || (full && w === target)} glow={miss >= 2 && w === target} shake={shake === w} onPick={() => choose(w)} />)}</div>
  </>
}
/** 고르는 그림 한 장. 누르거나, 구역이 있으면 끌어다 놓는다 (구역 밖에 놓으면 제자리로) */
function Pick({ w, zone, hide, glow, shake, onPick }: { w: string; zone?: RefObject<HTMLDivElement>; hide: boolean; glow: boolean; shake: boolean; onPick: () => void }) {
  const [d, setD] = useState<[number, number] | null>(null), from = useRef<[number, number]>([0, 0]), moved = useRef(false)
  const down = (e: RPE<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = [e.clientX, e.clientY]; moved.current = false; setD([0, 0]) }
  const move = (e: RPE) => { if (!d) return; const x = e.clientX - from.current[0], y = e.clientY - from.current[1]; if (Math.hypot(x, y) > 12) moved.current = true; if (zone && moved.current) setD([x, y]) }
  const up = (e: RPE, ok: boolean) => {
    if (!d) return; setD(null); if (!ok) return
    if (!moved.current) return onPick()
    const r = zone?.current?.getBoundingClientRect()
    if (r && e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30) onPick(); else sfx.pop()
  }
  const on = !!d && moved.current && !!zone
  return <button className={`card eword pick ${hide ? 'gone' : ''} ${glow ? 'want' : ''} ${shake ? 'no' : ''} ${on ? 'held' : ''}`} aria-label={WORDS[w].text} data-w={w} style={on ? ({ transform: `translate(${d![0]}px, ${d![1]}px) scale(1.06)`, transition: 'none' } as CSSProperties) : undefined}
    onPointerDown={down} onPointerMove={move} onPointerUp={(e) => up(e, true)} onPointerCancel={(e) => up(e, false)}><Card w={w} word={false} /></button>
}

/** 표지 색 (1단계에서 만난 색 낱말 여섯) */
const COVER: Record<string, string> = { pink: '#ffb3c9', red: '#ff8f8f', yellow: '#ffd95e', green: '#9fe0ac', blue: '#8ccbf5', white: '#fffdf9' }
/** 그림책 표지: 고른 색 바탕에 첫 장 그림 */
const Cover = ({ b }: { b: { cover: string; pages: string[]; mark?: string } }) => <span className="ecover" style={{ background: COVER[b.cover] ?? COVER.pink }}>{PICS[b.mark && b.pages.includes(b.mark) ? b.mark : b.pages[0]]}<b>My Book</b></span>

/** 내 영어 그림책: 좋아하는 그림을 네 장까지 고르고, 표지 색을 정해, 한 장씩 넘기며 듣는다. 무엇을 골라도 좋다.
 * 만든 책은 책꽂이에 남아 다시 읽을 수 있다. 치우려면 길게 누른다 (보호자 방에서 되살린다) */
/** 그림책 한 권에 담을 수 있는 장 수 */
const PAGES = 6
function Book({ pool, done }: { pool: string[]; done: () => void }) {
  // 이야기책(그림책 작가가 만든 것)은 그쪽 책꽂이에 따로 둔다
  const saved = useGame((g) => g.s.english.book), books = useGame((g) => g.s.ebooks).filter((b) => !b.story)
  const [view, setView] = useState<'shelf' | 'make' | 'cover' | 'read'>(books.length ? 'shelf' : 'make')
  const [pages, setPages] = useState<string[]>(books.length ? [] : saved.filter((w) => PICS[w]).slice(0, PAGES)), [cover, setCover] = useState('pink'), [read, setRead] = useState(-1), [old, setOld] = useState(false), [mark, setMark] = useState<string | undefined>()
  useEffect(() => {
    if (view === 'shelf') say('내가 만든 그림책이야! 읽고 싶은 책을 눌러 봐. 새 책도 만들 수 있어.', 'Here are your books! Tap one to read, or make a new one.')
    if (view === 'make') say('내 영어 그림책을 만들자! 좋아하는 그림을 골라 봐. 여섯 장까지 담을 수 있어.', "Let's make a book! Pick the pictures you like, up to six.")
    if (view === 'cover') say('표지 색을 골라 줘! 책을 누르면 표지 그림이 바뀌어.', 'Pick a colour for the cover! Tap the book to change the picture.')
  }, [view])
  const keep = (p: string[]) => { setPages(p); edit((g) => { g.english = { ...g.english, book: p } }) }
  const put = (w: string) => { if (pages.includes(w)) keep(pages.filter((x) => x !== w)); else if (pages.length < PAGES) { keep([...pages, w]); note(w, 'hear') } else return say('책이 꽉 찼어! 책 속 그림을 누르면 빼낼 수 있어.', 'The book is full!'); hear(w) }
  // 책 속 그림을 끌어 다른 장 위에 놓으면 두 장의 차례가 바뀐다. 짧게 누르면 빼낸다
  const row = useRef<HTMLDivElement>(null), [drag, setDrag] = useState<{ k: number; x: number; y: number; dx: number; dy: number; far: boolean } | null>(null)
  const swap = (k: number, x: number, y: number) => {
    const to = [...(row.current?.querySelectorAll<HTMLElement>('.page') ?? [])].findIndex((el) => { const r = el.getBoundingClientRect(), cx = r.left + r.width / 2 - (+el.dataset.k! === k && drag ? drag.dx : 0); return +el.dataset.k! !== k && Math.abs(x - cx) < r.width / 2 + 6 && y > r.top - 40 && y < r.bottom + 40 })
    if (to < 0 || !pages[to]) return void sfx.pop()
    const p = [...pages];[p[k], p[to]] = [p[to], p[k]]; keep(p); sfx.twinkle()
  }
  const line = () => (read < 0 ? 'My book!' : phrase(pages[read]))
  useEffect(() => { if (view === 'read') sayEn(line()) }, [view, read])
  const open = (b: { cover: string; pages: string[]; mark?: string }, was: boolean) => { setPages(b.pages); setCover(b.cover); setMark(b.mark); setOld(was); setRead(-1); setView('read') }
  // 새 책은 읽기 시작할 때 바로 책꽂이에 꽂는다 (읽다 나가도 남는다)
  const bind = () => { edit((g) => { g.ebooks = [{ id: uid(), cover, pages, at: Date.now(), ...(mark ? { mark } : {}) }, ...g.ebooks] }); sfx.twinkle(); open({ cover, pages, mark }, false) }
  // 표지를 누르면 표지 그림이 책 속 다음 그림으로 바뀐다
  const turn = () => { const now = mark && pages.includes(mark) ? mark : pages[0], w = pages[(pages.indexOf(now) + 1) % pages.length]; sfx.pop(); setMark(w); hear(w) }
  if (view === 'shelf') return <><div className="eshelf ebooks">{books.map((b) => <div key={b.id} className="cell"><button className="ebk" aria-label="내 그림책 읽기" data-id={b.id} onClick={() => { sfx.tap(); open(b, true) }}><Cover b={b} /></button>
      <HoldBtn label="그림책 치우기" className="bin" onDone={() => { discard('ebook', b.id); say('휴지통에 넣었어. 보호자 방에서 되살릴 수 있어.') }}><TrashIcon /></HoldBtn></div>)}</div>
    <div className="efoot"><Btn label="새 책 만들기" className="big" onTap={() => { keep([]); setMark(undefined); setView('make') }}><PlusIcon /></Btn><Btn label="다 했어요" className="go big call" onTap={done}><CheckIcon /></Btn></div></>
  if (view === 'read') { const last = read + 1 >= pages.length
    return <><div className="epage" key={read}>{read < 0 ? <button className="ebk huge" aria-label="표지" onClick={() => sayEn(line())}><Cover b={{ cover, pages, mark }} /></button> : <button className="card eword huge" aria-label={WORDS[pages[read]].text} onClick={() => sayEn(line())}>{PICS[pages[read]]}<b>{line()}</b></button>}</div>
      <div className="efoot"><Btn label={last ? '다 읽었어요' : '다음 장'} className="go big call" onTap={() => (!last ? setRead(read + 1) : old ? setView('shelf') : done())}>{last ? <CheckIcon /> : <NextIcon />}</Btn></div></> }
  if (view === 'cover') return <><div className="epage"><button className="ebk huge" aria-label="표지 그림 바꾸기" onClick={turn}><Cover b={{ cover, pages, mark }} /></button></div>
    <div className="ecolors">{Object.keys(COVER).map((c) => <button key={c} className={`edot ${c === cover ? 'on' : ''}`} aria-label={WORDS[c].text} data-w={c} style={{ background: COVER[c] }} onClick={() => { sfx.tap(); setCover(c); note(c, 'hear'); sayEn(shout(c)) }} />)}
      <Btn label="책 읽기" className="go big call" onTap={bind}><BookIcon star /></Btn></div></>
  return <><div className="etop ebook" ref={row}>{Array.from({ length: PAGES }, (_, k) => k).map((k) => <button key={pages[k] ?? k} className={`card eword page ${pages[k] ? '' : 'empty'} ${drag?.k === k && drag.far ? 'held' : ''}`} aria-label={pages[k] ? `${WORDS[pages[k]].text} 빼기` : '빈 장'} data-k={k} style={drag?.k === k && drag.far ? ({ transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.06)`, transition: 'none', zIndex: 5 } as CSSProperties) : undefined}
        onPointerDown={(e) => { if (pages[k]) { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ k, x: e.clientX, y: e.clientY, dx: 0, dy: 0, far: false }) } }}
        onPointerMove={(e) => { if (drag?.k === k) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; setDrag({ ...drag, dx, dy, far: drag.far || Math.hypot(dx, dy) > 12 }) } }}
        onPointerUp={(e) => { if (drag?.k === k) { setDrag(null); if (drag.far) swap(k, e.clientX, e.clientY); else put(pages[k]) } }} onPointerCancel={() => setDrag(null)}>{pages[k] && <Card w={pages[k]} word={false} />}</button>)}
      {pages.length > 0 && <Btn label="표지 고르기" className="go big call" onTap={() => setView('cover')}><NextIcon /></Btn>}</div>
    <div className="eshelf">{pool.map((w) => <button key={w} className={`card eword ${pages.includes(w) ? 'on' : ''}`} aria-label={WORDS[w].text} data-w={w} onClick={() => { sfx.tap(); put(w) }}><Card w={w} word={false} /></button>)}</div></>
}

/** 마무리: 오늘 만난 카드를 다시 눌러 듣는다. 지도로 돌아가거나, 낱말을 만날 수 있는 방으로 놀러 간다 */
function End({ day, back }: { day: Day; back: () => void }) {
  const e = useGame((g) => g.s.english), words = day.kind === 'project' ? (SCENES[day.id] ? (e.made?.[day.id] ?? []).map((m) => m.split(':')[0]) : e.book) : day.kind === 'review' ? (day.reviewWordIds ?? []).slice(0, 6) : day.wordIds, room = VISIT[day.id]
  const said = useRef(false)
  useEffect(() => { if (!said.current) { said.current = true; say('다 했어! 오늘 만난 영어 카드야. 눌러서 들어 봐!', 'All done! Tap a card to listen.') } }, [])
  return <><div className="erow end">{words.filter((w) => PICS[w]).map((w) => <button key={w} className="card eword" aria-label={WORDS[w].text} onClick={() => { sfx.tap(); sayEn(day.kind === 'project' ? phrase(w) : shout(w)) }}><Card w={w} /></button>)}</div>
    {day.modelSentence && <button className="esay" aria-label="오늘의 문장 듣기" onClick={() => { sfx.tap(); sayEn(day.modelSentence!) }}><span className="espeak"><Sound /></span><b>{day.modelSentence}</b></button>}
    <div className="efoot">{room && <Btn label="놀러 가기" className="big" onTap={() => go(room, 'en:' + day.id)}><Door /></Btn>}<Btn label="다 했어요" className="go big call" onTap={back}><CheckIcon /></Btn></div></>
}
