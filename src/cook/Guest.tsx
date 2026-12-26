// 손님을 위한 과일 접시: 손님이 "사과 두 개 주세요!" 하고 주문하면, 아래 바구니의 과일을 접시에 하나씩 올리고(끌거나 톡)
// 종을 친다. 올릴 때마다 그 과일을 센다. 접시의 과일을 톡 누르면 바구니로 돌아간다. 종은 언제든 칠 수 있다.
// 주문과 같으면 손님이 하나씩 집어 먹으며 세고 고마워한다. 다르면 꾸중 없이 무엇이 더 필요한지 점으로 보여 주고 같이 센다.
// 주문 말풍선의 점은 올린 만큼 채워져서, 몇 개 더 필요한지 그림으로 보인다 (글을 몰라도 된다).
import { useEffect, useRef, useState } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-kitchen-bg.webp'
import bellPic from '../english/scene/bell.webp'
import platePic from '../english/word/plate.webp'
import applePic from '../english/word/apple.webp'
import berryPic from '../english/word/strawberry.webp'
import bananaPic from '../english/word/banana.webp'
import orangePic from '../english/word/orange.webp'
import girlIdle from '../english/scene/friend-idle.webp'
import girlHi from '../english/scene/friend-hello.webp'
import catPic from '../english/scene/picnic-cat.webp'
import './guest.css'

type Fruit = 'apple' | 'berry' | 'banana' | 'orange'
/** 과일: 이름 [한국어, 영어 하나, 영어 여럿], 그림 */
const FRUIT: Record<Fruit, { name: [string, string, string]; pic: string }> = {
  apple: { name: ['사과', 'apple', 'apples'], pic: applePic },
  berry: { name: ['딸기', 'strawberry', 'strawberries'], pic: berryPic },
  banana: { name: ['바나나', 'banana', 'bananas'], pic: bananaPic },
  orange: { name: ['오렌지', 'orange', 'oranges'], pic: orangePic },
}
const KINDS = Object.keys(FRUIT) as Fruit[]
const KO_N = ['하나', '둘', '셋', '넷', '다섯', '여섯']
const KO_EA = ['한 개', '두 개', '세 개', '네 개', '다섯 개', '여섯 개']
const EN_N = ['One', 'Two', 'Three', 'Four', 'Five', 'Six']
/** 주문 차례 (무작위 없음): 한 가지 적게 → 한 가지 많게 → 두 가지. 끝나면 처음부터 */
const ORDERS: { who: 'girl' | 'cat'; want: Partial<Record<Fruit, number>> }[] = [
  { who: 'girl', want: { apple: 2 } },
  { who: 'cat', want: { berry: 3 } },
  { who: 'girl', want: { banana: 1, orange: 2 } },
  { who: 'cat', want: { apple: 1, berry: 4 } },
  { who: 'girl', want: { orange: 3 } },
  { who: 'cat', want: { banana: 2, apple: 2 } },
]
const wants = (o: (typeof ORDERS)[number]) => Object.entries(o.want) as [Fruit, number][]
const orderKo = (o: (typeof ORDERS)[number]) => wants(o).map(([k, n]) => `${FRUIT[k].name[0]} ${KO_EA[n - 1]}`).join('랑 ') + ' 주세요!'
const enCount = (k: Fruit, n: number) => `${EN_N[n - 1]} ${FRUIT[k].name[n > 1 ? 2 : 1]}`
const orderEn = (o: (typeof ORDERS)[number]) => wants(o).map(([k, n], i) => (i ? enCount(k, n).toLowerCase() : enCount(k, n))).join(' and ') + ', please.'
/** 접시 위 자리 (접시 그림 안 %, 가운데). 여섯까지 */
const SPOT = [[34, 42], [56, 36], [74, 48], [40, 62], [60, 62], [50, 48]]
const MAX = SPOT.length
type Item = { id: number; k: Fruit; eat?: boolean; wig?: boolean }

export default function Guest({ back }: { back: () => void }) {
  const [n, setN] = useState(0), [plate, setPlate] = useState<Item[]>([]), [phase, setPhase] = useState<'order' | 'eat' | 'done'>('order')
  const [pulse, setPulse] = useState(0), [party, setParty] = useState(0), [happy, setHappy] = useState(false)
  const order = ORDERS[n % ORDERS.length], ids = useRef(1), timers = useRef<number[]>([]), plateBox = useRef<HTMLDivElement>(null)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  // 손님이 들어오면 주문한다
  useEffect(() => { setHappy(false); later(() => { sfx.hi(); say(orderKo(order), orderEn(order)) }, 700) }, [n])
  const have = (k: Fruit, list = plate) => list.filter((x) => x.k === k && !x.eat).length
  const add = (k: Fruit) => {
    if (phase !== 'order') return
    if (plate.length >= MAX) { sfx.tap(); say('접시가 꽉 찼어! 종을 쳐 볼까?', 'The plate is full! Ring the bell!'); return }
    const next = [...plate, { id: ids.current++, k }]
    setPlate(next); sfx.put()
    const c = have(k, next); say(`${KO_N[c - 1]}!`, `${EN_N[c - 1]}!`) // 그 과일을 센다 (빨리 올리면 앞의 수는 끊기고 마지막 수만 남는다)
  }
  const takeBack = (id: number) => { if (phase !== 'order') return; setPlate((p) => p.filter((x) => x.id !== id)); sfx.pop() }
  const overPlate = (e: { clientX: number; clientY: number }) => { const r = plateBox.current?.getBoundingClientRect(); return !!r && e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30 }
  const wiggle = (pick: (x: Item) => boolean) => { setPlate((p) => p.map((x) => (pick(x) ? { ...x, wig: true } : x))); later(() => setPlate((p) => p.map((x) => ({ ...x, wig: false }))), 900) }
  const ring = () => {
    if (phase !== 'order') return
    sfx.ding()
    const extra = plate.find((x) => !order.want[x.k])
    if (extra) { // 주문에 없는 과일: 그 과일이 살짝 흔들리고, 주문을 다시 들려준다
      wiggle((x) => x.k === extra.k); setPulse((p) => p + 1)
      return say(`${FRUIT[extra.k].name[0]}는 주문에 없어. 다시 들어 볼까? ${orderKo(order)}`, `Listen again! ${orderEn(order)}`)
    }
    for (const [k, w] of wants(order)) {
      const h = have(k)
      if (h < w) { setPulse((p) => p + 1); return say(`${FRUIT[k].name[0]} ${KO_EA[w - h - 1]} 더! 빈 점을 봐.`, `${enCount(k, w - h)} more, please!`) }
      if (h > w) { // 많을 때: 그 과일을 하나씩 짚으며 같이 센다
        say('우와, 많다! 같이 세어 볼까?', "Wow, so many! Let's count!")
        plate.filter((x) => x.k === k).forEach((x, i) => later(() => { wiggle((y) => y.id === x.id); say(`${KO_N[i]}!`, `${EN_N[i]}!`) }, 1500 + i * 800))
        later(() => say(`${FRUIT[k].name[0]}는 ${KO_EA[w - 1]}면 돼!`, `Just ${enCount(k, w).toLowerCase()}, please!`), 1500 + h * 800)
        return
      }
    }
    // 주문과 같다: 손님이 기뻐하고 하나씩 집어 먹으며 센다
    setPhase('eat'); setHappy(true); setParty((p) => p + 1); sfx.yay()
    say(`고마워! ${wants(order).map(([k, w]) => `${FRUIT[k].name[0]} ${KO_EA[w - 1]}`).join('랑 ')}!`, `${orderEn(order).replace(', please.', '')}! Thank you!`)
    const list = [...plate]
    list.forEach((x, i) => later(() => { setPlate((p) => p.map((y) => (y.id === x.id ? { ...y, eat: true } : y))); sfx.munch() }, 2200 + i * 750))
    later(() => { setPlate([]); setPhase('done'); sfx.twinkle(); say('냠냠, 맛있어! 다음 손님도 받아 볼까?', 'Yummy! Next guest?') }, 2200 + list.length * 750 + 600)
  }
  const nextGuest = () => { sfx.pop(); setPlate([]); setPhase('order'); setN((x) => x + 1) }
  const guestPic = order.who === 'cat' ? catPic : happy ? girlHi : girlIdle
  if (import.meta.env.DEV) (window as unknown as { guest: unknown }).guest = { order: order.want, plate: plate.filter((x) => !x.eat).map((x) => x.k), phase }

  return <div className="room full guestroom">
    <img className="gbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back} />
    <img key={n} className={`gwho ${order.who} ${happy ? 'happy' : ''}`} src={guestPic} alt="" draggable={false} />
    {/* 주문 말풍선: 과일 그림과 점. 누르면 주문을 다시 들려준다 */}
    <button type="button" key={'o' + n + '.' + pulse} className={`gorder ${pulse ? 'pulse' : ''}`} aria-label="주문 다시 듣기" onClick={() => { sfx.pop(); say(orderKo(order), orderEn(order)) }}>
      {wants(order).map(([k, w]) => <span key={k} className="gwant"><img src={FRUIT[k].pic} alt="" draggable={false} /><span className="gdots">{Array.from({ length: w }, (_, i) => <i key={i} className={i < have(k) ? 'on' : ''} />)}</span></span>)}
    </button>
    <div className="gplate" ref={plateBox}>
      <img className="gplatepic" src={platePic} alt="" draggable={false} />
      {plate.map((x, i) => <button key={x.id} type="button" className={`gfruit ${x.eat ? 'eat' : ''} ${x.wig ? 'wig' : ''}`} aria-label={`${FRUIT[x.k].name[0]} 바구니로`} style={{ left: SPOT[i][0] + '%', top: SPOT[i][1] + '%' }} onClick={() => takeBack(x.id)}><img src={FRUIT[x.k].pic} alt="" draggable={false} /></button>)}
    </div>
    <div className="tray gtray">{/* tray: 카드를 바구니 밖으로 끌어 놓았는지 DragCard 가 이것으로 본다 */}{KINDS.map((k) => <DragCard key={k} label={FRUIT[k].name[0]} art={<img src={FRUIT[k].pic} alt="" draggable={false} />} onTap={() => add(k)} onDrop={(e) => { if (overPlate(e)) add(k); else { sfx.tap(); say('접시 위에 놓아 봐!', 'Put it on the plate!') } }} />)}</div>
    {phase !== 'done' ? <Btn label="종" className={`gbell ${phase === 'order' && plate.length ? 'call' : ''}`} onTap={ring}><img src={bellPic} alt="" draggable={false} /></Btn>
      : <Btn label="다음 손님" className="go big gnext" onTap={nextGuest}><NextIcon /></Btn>}
  </div>
}

/** 메뉴판 카드 그림: 접시 위 사과 둘과 종 */
export const GuestCardArt = () => <svg viewBox="0 0 400 350"><image href={platePic} x="60" y="120" width="250" height="250" /><image href={applePic} x="110" y="150" width="90" height="90" /><image href={applePic} x="175" y="160" width="90" height="90" /><image href={bellPic} x="280" y="40" width="110" height="110" /><image href={catPic} x="10" y="10" width="120" height="140" /></svg>
