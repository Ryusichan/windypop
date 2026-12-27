// 마을 작은 카페 (기획 C06): 손님이 그림 말풍선으로 주문하면(처음엔 하나, 다음엔 둘·여럿·색까지) 진열대에서 접시에 담고(끌거나 톡) 종을 쳐서 내준다.
// 다르게 담으면 손님이 필요한 것을 다시 말해 준다 (꾸중·실패 없음). 내준 뒤엔 탁자에 꽃·초·냅킨을 놓아 꾸민다.
// 마지막 손님은 "아무거나 좋아!" 하는 자유 주문. 돈·값·사고팔기는 없다.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-shop-bg.webp'
import bellPic from '../english/scene/bell.webp'
import platePic from '../english/word/plate.webp'
import cookiePic from '../english/word/cookie.webp'
import girlIdle from '../english/scene/friend-idle.webp'
import girlHi from '../english/scene/friend-hello.webp'
import catPic from '../english/scene/picnic-cat.webp'
import rabbitPic from '../english/word/rabbit.webp'
import { jo } from '../think/art'
import './cafe.css'

type Item = 'cakeP' | 'cakeY' | 'juiceO' | 'juiceB' | 'cookie'
const ITEM: Record<Item, { ko: string; art: ReactNode }> = {
  cakeP: { ko: '딸기 컵케이크', art: <Cake c="#ff9db5" /> },
  cakeY: { ko: '레몬 컵케이크', art: <Cake c="#ffe27a" /> },
  juiceO: { ko: '오렌지 주스', art: <Juice c="#ffa63d" /> },
  juiceB: { ko: '블루베리 주스', art: <Juice c="#8a9cf5" /> },
  cookie: { ko: '쿠키', art: <image href={cookiePic} x="6" y="6" width="52" height="52" /> },
}
const ITEMS = Object.keys(ITEM) as Item[]
function Cake({ c }: { c: string }) { return <g><path d="M14 34h36l-5 22H19z" fill="#e8b27a" /><path d="M16 36h32M20 46h24" stroke="#d08e52" strokeWidth="2" /><path d="M12 36c0-14 8-22 20-22s20 8 20 22z" fill={c} /><circle cx="32" cy="12" r="5" fill="#f0645a" /></g> }
function Juice({ c }: { c: string }) { return <g><path d="M38 6l-6 20" stroke="#ff6f91" strokeWidth="4" strokeLinecap="round" /><path d="M16 18h32l-4 38H20z" fill="#eaf6ff" /><path d="M18 26h28l-3 30H21z" fill={c} /><path d="M22 30v20" stroke="#fff" strokeWidth="3" opacity=".6" strokeLinecap="round" /></g> }
type Guest = { who: 'girl' | 'cat' | 'rabbit'; order: Partial<Record<Item, number>> | null; ko: string }
const WHO = { girl: { ko: '공주 친구', idle: girlIdle, hi: girlHi }, cat: { ko: '고양이', idle: catPic, hi: catPic }, rabbit: { ko: '토끼', idle: rabbitPic, hi: rabbitPic } }
const GUESTS: Guest[] = [
  { who: 'girl', order: { cakeP: 1 }, ko: '딸기 컵케이크 하나 주세요!' },
  { who: 'cat', order: { juiceO: 1, cookie: 1 }, ko: '오렌지 주스랑 쿠키 하나씩 주세요!' },
  { who: 'rabbit', order: { cakeY: 2 }, ko: '레몬 컵케이크 두 개 주세요!' },
  { who: 'girl', order: { cakeP: 1, juiceB: 2 }, ko: '딸기 컵케이크 하나, 블루베리 주스 두 잔 주세요!' },
  { who: 'cat', order: null, ko: '아무거나 좋아! 네가 골라 줘.' },
]
const NUM = ['', '하나', '두 개', '세 개', '네 개', '다섯 개']
type Deco = 'flower' | 'candle' | 'napkin'
const DECO: Record<Deco, { ko: string; art: ReactNode }> = {
  flower: { ko: '꽃병', art: <g><path d="M24 58h16l2-18H22z" fill="#8fd0f5" /><path d="M32 40V20M32 30l-8-6M32 28l8-8" stroke="#5aa04a" strokeWidth="3" /><circle cx="32" cy="16" r="6" fill="#ff8fb1" /><circle cx="22" cy="22" r="5" fill="#ffd166" /><circle cx="42" cy="18" r="5" fill="#c9a2f0" /></g> },
  candle: { ko: '초', art: <g><rect x="26" y="26" width="12" height="30" rx="3" fill="#fff6e0" /><path d="M32 26v-4" stroke="#8a6a50" strokeWidth="2" /><path d="M32 8c5 6 5 10 0 14-5-4-5-8 0-14z" fill="#ffb02e" /><rect x="20" y="54" width="24" height="5" rx="2.5" fill="#e9b949" /></g> },
  napkin: { ko: '냅킨', art: <path d="M10 50l22-30 22 30z" fill="#ffd1dc" stroke="#ff9db5" strokeWidth="3" strokeLinejoin="round" /> },
}

export default function Cafe({ back }: { back: () => void }) {
  const [g, setG] = useState(0), G = GUESTS[g % GUESTS.length], W = WHO[G.who]
  const [plate, setPlate] = useState<Item[]>([]), [served, setServed] = useState(false), [deco, setDeco] = useState<Deco[]>([]), [party, setParty] = useState(0), [hint, setHint] = useState<Item | null>(null)
  const timers = useRef<number[]>([]), plateBox = useRef<HTMLDivElement>(null), miss = useRef(0)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { later(() => say('어서 오세요, 마을 작은 카페예요! 손님 말을 잘 듣고 접시에 담아 줘.', 'Welcome to the little cafe!'), 300); later(() => say(`${GUESTS[0].ko}`, ''), 3600) }, [])
  const add = (it: Item) => {
    if (served) return
    if (plate.length >= 5) { sfx.tap(); return say('접시가 꽉 찼어! 종을 쳐 볼까?', 'The plate is full!') }
    setPlate((p) => [...p, it]); sfx.put(); setHint(null)
  }
  const take = (i: number) => { if (served) return; setPlate((p) => p.filter((_, j) => j !== i)); sfx.pop() }
  const count = (list: Item[]) => list.reduce<Partial<Record<Item, number>>>((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {})
  const ring = () => {
    if (served) return
    sfx.ding()
    if (!plate.length) return say('접시가 비었어! 손님이 주문한 것을 담아 줘.', 'The plate is empty!')
    const have = count(plate), want = G.order
    if (want) {
      const missing = ITEMS.find((k) => (have[k] ?? 0) < (want[k] ?? 0)), extra = ITEMS.find((k) => (have[k] ?? 0) > (want[k] ?? 0))
      if (missing || extra) {
        miss.current += 1
        if (missing) { if (miss.current >= 2) setHint(missing); const n = (want[missing] ?? 0) - (have[missing] ?? 0); return later(() => say(`${W.ko}: ${ITEM[missing].ko}${n > 1 ? ` ${NUM[n]}가` : '가'} 더 있으면 좋겠어!`, 'I need one more!'), 400) }
        return later(() => say(`${W.ko}: ${jo(ITEM[extra!].ko, '은', '는')} 이번엔 괜찮아. 접시에서 눌러서 빼 줄래?`, 'I do not need that one.'), 400)
      }
    }
    setServed(true); miss.current = 0; setParty((p) => p + 1); sfx.yay()
    later(() => say(`${W.ko}: 고마워요! 정말 맛있겠다. 탁자를 예쁘게 꾸며 줄래?`, 'Thank you! It looks yummy!'), 500)
  }
  const putDeco = (d: Deco) => { if (!served || deco.includes(d)) return; setDeco((x) => [...x, d]); sfx.pop(); say(DECO[d].ko + '!', '') }
  const next = () => { const n = g + 1; setG(n); setPlate([]); setServed(false); setDeco([]); setHint(null); miss.current = 0; sfx.pop(); const NG = GUESTS[n % GUESTS.length]; later(() => say(`새 손님이 왔어! ${NG.ko}`, 'A new guest!'), 400) }
  const overPlate = (e: { clientX: number; clientY: number }) => { const r = plateBox.current?.getBoundingClientRect(); return !!r && e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 40 && e.clientY < r.bottom + 30 }
  if (import.meta.env.DEV) (window as unknown as { cafe: unknown }).cafe = { g, plate, served, deco, hint }
  return <div className="room full cafe">
    <img className="cbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`${(g % GUESTS.length) + 1}번째 손님`}>{GUESTS.map((_, i) => <i key={i} className={i < g % GUESTS.length ? 'ok' : i === g % GUESTS.length ? 'now' : ''} />)}</div></RoomBar>
    <div className="cguest" key={g}>
      <img src={served ? W.hi : W.idle} alt="" draggable={false} className={served ? 'happy' : ''} />
      {!served && <button type="button" className="cbubble" aria-label="주문 다시 듣기" onClick={() => say(G.ko, '')}>
        {G.order ? ITEMS.filter((k) => G.order![k]).map((k) => <span key={k} className="corder">{Array.from({ length: G.order![k]! }, (_, i) => <svg key={i} viewBox="0 0 64 64">{ITEM[k].art}</svg>)}</span>)
          : <svg viewBox="0 0 64 64"><path d="M32 54C14 42 6 32 6 22a13 13 0 0 1 26-5 13 13 0 0 1 26 5c0 10-8 20-26 32z" fill="#ff7b9c" /></svg>}
      </button>}
    </div>
    <div className="ctable">
      {deco.map((d) => <svg key={d} className={`cdeco ${d}`} viewBox="0 0 64 64">{DECO[d].art}</svg>)}
      <div className="cplate" ref={plateBox}><img src={platePic} alt="" draggable={false} />
        <div className="con">{plate.map((it, i) => <button key={i} type="button" className="cfood" aria-label={ITEM[it].ko + ' 빼기'} onClick={() => take(i)}><svg viewBox="0 0 64 64">{ITEM[it].art}</svg></button>)}</div>
      </div>
    </div>
    {!served ? <div className="tray ctray">{ITEMS.map((k) => <DragCard key={k} label={ITEM[k].ko} className={hint === k ? 'call' : ''} art={<svg viewBox="0 0 64 64">{ITEM[k].art}</svg>} onTap={() => add(k)} onDrop={(e) => { if (overPlate(e)) add(k); else { sfx.tap(); say('접시에 놓아 줘!', 'On the plate!') } }} />)}</div>
      : <div className="cdecos">{(Object.keys(DECO) as Deco[]).map((d) => <Btn key={d} label={DECO[d].ko + ' 놓기'} on={deco.includes(d)} className="cdecob" onTap={() => putDeco(d)}><svg viewBox="0 0 64 64">{DECO[d].art}</svg></Btn>)}</div>}
    {!served && <Btn label="종" className="go big cbell" onTap={ring}><img src={bellPic} alt="" draggable={false} /></Btn>}
    {served && <Btn label="다음 손님" className="go big cnext" onTap={next}><NextIcon /></Btn>}
  </div>
}

export const CafeCardArt = () => <svg viewBox="0 0 400 350"><rect x="20" y="262" width="360" height="30" rx="15" fill="#d9a46a" /><g transform="translate(14 74) scale(3)"><Cake c="#ff9db5" /></g><g transform="translate(170 64) scale(3.1)"><Juice c="#ffa63d" /></g><image href={bellPic} x="290" y="150" width="110" height="110" /></svg>
