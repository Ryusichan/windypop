// 영어로 주문하기 (과일 가게): 마이크 없이, 듣고 고르기만 한다.
// 1) 내가 가게 주인: 손님이 "Two apples, please." 하고 주문하면, 선반 위 과일을 접시에 올리고(톡 또는 끌기) 종을 친다.
//    올릴 때마다 영어로 센다. 접시의 과일을 톡 누르면 선반으로 돌아간다. 종은 언제든 칠 수 있다.
//    주문과 같으면 손님이 "Thank you!" 하고 가져간다. 다르면 꾸중 없이 주문을 다시 들려주고, 두 번째부터는 필요한 과일이 반짝인다.
// 2) 내가 손님: 주문 카드(과일 그림과 점)를 고르면 그 문장이 들리고, 고양이 주인이 영어로 세며 담아 준다.
//    "Here you are!" 다음에 '고마워' 카드를 누르면 "Thank you!" → "You're welcome!". 고른 주문은 '내 말 카드'로 남는다.
// 3) 마음대로: 아무 과일이나 담고 종을 치면 접시에 있는 것을 영어로 말해 준다.
// 주문 차례는 정해져 있다 (무작위 없음). 문장은 통째로 읽는다 (복수형을 낱말 조각으로 붙이지 않는다).
import { useEffect, useRef, useState } from 'react'
import { Btn, CheckIcon, Confetti, RoomBar } from '../core/ui'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { PICS, Sound } from './pics'
import { keepCard, note } from './note'
import { Boom, Thing, art, boom, useLater, useTell } from './kit'
import { wall } from './look3'
import apple from './word/apple.webp'
import banana from './word/banana.webp'
import orange from './word/orange.webp'
import berry from './word/strawberry.webp'
import plate from './word/plate.webp'
import bell from './scene/bell.webp'
import table from './scene/l2-table.webp'

type Fruit = 'apple' | 'banana' | 'orange' | 'strawberry'
const FRUIT: Record<Fruit, { pic: string; one: string; many: string; ko: string }> = {
  apple: { pic: apple, one: 'apple', many: 'apples', ko: '사과' },
  banana: { pic: banana, one: 'banana', many: 'bananas', ko: '바나나' },
  orange: { pic: orange, one: 'orange', many: 'oranges', ko: '오렌지' },
  strawberry: { pic: berry, one: 'strawberry', many: 'strawberries', ko: '딸기' },
}
const KINDS = Object.keys(FRUIT) as Fruit[]
const NUM = ['one', 'two', 'three', 'four', 'five', 'six']
const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
type Want = [Fruit, number][]
/** "Two apples and one banana" (문장 맨 앞은 대문자) */
const words = (w: Want) => cap(w.map(([k, n]) => `${NUM[n - 1]} ${n > 1 ? FRUIT[k].many : FRUIT[k].one}`).join(' and '))
const orderLine = (w: Want) => `${words(w)}, please.`
/** 가게 주인일 때 손님 주문 (차례대로) */
const SERVE: { who: 'cat' | 'friend'; want: Want }[] = [
  { who: 'friend', want: [['apple', 2]] },
  { who: 'cat', want: [['banana', 3]] },
  { who: 'friend', want: [['orange', 1], ['strawberry', 2]] },
]
/** 손님일 때 고르는 주문 카드: 판마다 셋 */
const ORDERS: Want[][] = [
  [[['apple', 1]], [['strawberry', 3]], [['banana', 2]]],
  [[['orange', 2]], [['apple', 3]], [['banana', 1], ['apple', 1]]],
]
/** 자리: 4:3 판 안의 퍼센트. 과일은 진열장 위, 접시와 종은 앞 탁자 위, 손님은 문 앞 */
const SHELF: Record<Fruit, [number, number]> = { apple: [17, 44], banana: [31, 44], orange: [46, 44], strawberry: [60, 44] }
const PLATE: [number, number] = [40, 60], BELL: [number, number] = [56, 57], WHO: [number, number] = [80, 49]
/** 접시 위 과일 자리 (접시 가운데에서 떨어진 만큼) */
const ON = [[-4, -1], [3, -2], [-1, 2], [5, 2], [-6, 3], [1, -4]]
type Item = { id: number; k: Fruit; wig?: boolean }

export default function Shop({ back }: { back: () => void }) {
  const later = useLater(), tell = useTell(), ids = useRef(1)
  // round 0~2: 내가 주인, 3~4: 내가 손님, 5: 마음대로
  const [round, setRound] = useState(0), [items, setItems] = useState<Item[]>([]), [busy, setBusy] = useState(true), [miss, setMiss] = useState(0)
  const [happy, setHappy] = useState(false), [yay, setYay] = useState(0), [pulse, setPulse] = useState(0), [thanks, setThanks] = useState(''), [mine, setMine] = useState<Want | null>(null)
  const serve = round < SERVE.length, guest = !serve && round < SERVE.length + ORDERS.length, free = !serve && !guest
  const want: Want | null = serve ? SERVE[round].want : guest ? mine : null
  const who = serve ? SERVE[round].who : 'cat'
  const count = (k: Fruit, list = items) => list.filter((x) => x.k === k).length
  const order = () => { if (serve) sayEn(orderLine(SERVE[round].want)) }

  useEffect(() => {
    setItems([]); setMiss(0); setHappy(false); setMine(null); setThanks('')
    if (round === 0) { tell('과일 가게야! 손님이 영어로 주문하면 선반의 과일을 접시에 올리고 종을 쳐 줘.', 'Welcome to the fruit shop! Listen to the order, put the fruit on the plate, and ring the bell.'); later(() => { setBusy(false); order() }, 5200) }
    else if (serve) { sfx.hi(); later(() => { setBusy(false); order() }, 900) }
    else if (round === SERVE.length) { setBusy(true); tell('이번엔 네가 손님이야! 사고 싶은 주문 카드를 골라 봐.', "Now you are the guest! Pick an order card."); later(() => setBusy(false), 3500) }
    else if (guest) { setBusy(false); say('또 주문해 볼까? 카드를 골라 봐.', 'Pick another order!') }
    else { setBusy(false); sfx.yay(); setYay((y) => y + 1); tell('이제 마음대로 담아 봐! 종을 치면 고양이가 영어로 말해 줘. 다 놀면 초록 단추를 눌러.', 'Now fill the plate any way you like! Ring the bell to hear it. Tap the green button when you finish.') }
  }, [round])

  const add = (k: Fruit) => {
    if (busy || guest) return
    if (items.length >= ON.length) { sfx.tap(); return say('접시가 꽉 찼어! 종을 쳐 볼까?', 'The plate is full! Ring the bell.') }
    const next = [...items, { id: ids.current++, k }]; setItems(next); sfx.put(); boom()
    sayEn(cap(NUM[count(k, next) - 1]) + '!') // 그 과일을 센다
  }
  const takeBack = (id: number) => { if (busy || guest) return; setItems((l) => l.filter((x) => x.id !== id)); sfx.pop() }
  const wiggle = (k: Fruit) => { setItems((l) => l.map((x) => (x.k === k ? { ...x, wig: true } : x))); later(() => setItems((l) => l.map((x) => ({ ...x, wig: false }))), 900) }

  const ring = () => {
    if (busy || guest) return
    sfx.ding()
    if (free) { // 마음대로: 접시에 있는 것을 말해 준다
      const have = KINDS.filter((k) => count(k)).map((k) => [k, count(k)] as [Fruit, number])
      if (!have.length) return sayEn('An empty plate!')
      setHappy(true); later(() => setHappy(false), 1800); return sayEn(`${words(have)}!`)
    }
    const w = want!, extra = items.find((x) => !w.some(([k]) => k === x.k)), short = w.find(([k, n]) => count(k) !== n)
    if (extra || short) {
      const m = miss + 1; setMiss(m); setPulse((p) => p + 1)
      if (extra) wiggle(extra.k)
      if (m >= 2) say(extra ? `${FRUIT[extra.k].ko}는 주문에 없어. 다시 들어 볼까?` : `${FRUIT[short![0]].ko}를 ${short![1]}개 담아 줘. 반짝이는 걸 봐!`, `Listen again!`, () => later(order, 200))
      else order()
      return
    }
    // 주문과 같다: 손님이 기뻐하고 가져간다
    setBusy(true); setHappy(true); setYay((y) => y + 1); sfx.yay()
    w.forEach(([k]) => note(k, miss >= 2 ? 'help' : 'solo', miss < 2))
    w.forEach(([, n]) => note(NUM[n - 1], 'hear'))
    sayEn(`${words(w)}! Thank you!`)
    later(() => { sfx.twinkle(); setRound((r) => r + 1) }, 3600)
  }

  /** 손님 차례: 주문 카드를 고르면 그 말이 들리고 고양이가 하나씩 담아 준다 */
  const pick = (w: Want) => {
    if (busy || !guest || mine) return
    setBusy(true); setMine(w); sfx.pop(); boom(); sayEn(orderLine(w))
    let t = 2400
    w.forEach(([k, n]) => { for (let c = 1; c <= n; c++) { const at = t; later(() => { setItems((l) => [...l, { id: ids.current++, k }]); sfx.put(); sayEn(cap(NUM[c - 1]) + '!') }, at); t += 900 } })
    later(() => { setHappy(true); sayEn('Here you are!'); setThanks('ask') }, t + 300)
    later(() => setBusy(false), t + 1200)
  }
  const thank = () => {
    if (thanks !== 'ask' || busy) return
    setThanks('done'); setBusy(true); sfx.twinkle(); boom(); note('thank_you', 'hear')
    sayEn('Thank you!'); later(() => sayEn("You're welcome!"), 1500)
    keepCard(orderLine(mine!), mine!.flatMap(([k, n]) => Array<string>(n).fill(k))) // 카드에는 수만큼 그림이 나온다
    later(() => { setYay((y) => y + 1); setRound((r) => r + 1) }, 3600)
  }

  const needs = (k: Fruit) => serve && miss >= 2 && want!.some(([w, n]) => w === k && count(k) < n)
  if (import.meta.env.DEV) (window as unknown as { shop: unknown }).shop = { round, busy, want, plate: items.map((x) => x.k), thanks }
  const face = who === 'cat' ? art('picnic-cat') : art(happy ? 'friend-hello' : 'friend-idle')
  return <div className="room full english mission"><RoomBar back={back}>
      {serve && <Btn label="주문 다시 듣기" className="ehear" onTap={() => { if (!busy) { sfx.tap(); order() } }}><Sound /></Btn>}
      {free && <Btn label="다 놀았어요" className="go call sfin" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>}
    </RoomBar>
    <div className="splay"><div className="sbox count shop" data-round={round}>
      <div className="slay2">{wall('l3-shop-bg', '#ffeef2', '#f3d9c0')}
        <img className="shoptable" src={table} alt="" draggable={false} style={{ left: `${PLATE[0] + 6}%`, top: `${PLATE[1] + 10}%` }} />
        {KINDS.map((k) => <Thing key={k} id={`fruit-${k}`} x={SHELF[k][0]} y={SHELF[k][1]} w={10} label={FRUIT[k].one} drag={!busy && !guest} cls={`shopfruit ${needs(k) ? 'want' : ''}`} onTap={() => add(k)} onDrop={(x, y) => { if (Math.abs(x - PLATE[0]) < 16 && Math.abs(y - PLATE[1]) < 16) add(k) }}><img src={FRUIT[k].pic} alt="" draggable={false} /></Thing>)}
        <div className="shopplate" style={{ left: `${PLATE[0]}%`, top: `${PLATE[1]}%` }}><img src={plate} alt="" draggable={false} /></div>
        {items.map((x, n) => <Thing key={x.id} id={`on-${x.k}-${n}`} x={PLATE[0] + ON[n][0]} y={PLATE[1] + ON[n][1] - 3} w={7} z={70 + n} label={`${FRUIT[x.k].one} 빼기`} cls={`shopon ${x.wig ? 'no' : ''}`} onTap={() => takeBack(x.id)}><img src={FRUIT[x.k].pic} alt="" draggable={false} /></Thing>)}
        {!guest && <Thing id="bell" x={BELL[0]} y={BELL[1]} w={7} z={80} label="종" cls={`shopbell ${items.length && !busy ? 'call' : ''}`} onTap={ring}><img src={bell} alt="" draggable={false} /></Thing>}
        <Thing key={round} id="guest" x={WHO[0]} y={WHO[1]} w={15} label={who === 'cat' ? '고양이' : '친구'} cls={`tall shopwho ${happy ? 'happy' : ''}`} onTap={() => { sfx.tap(); if (serve) order(); else if (mine) sayEn(orderLine(mine)); else sayEn('Hello!') }}>{face}</Thing>
      </div>
      {/* 주문 말풍선: 과일 그림과 점. 담은 만큼 점이 찬다. 누르면 다시 듣는다 */}
      {want && <button type="button" key={'b' + round + '.' + pulse} className={`shopbub ${pulse ? 'pulse' : ''}`} aria-label="주문 다시 듣기" onClick={() => { sfx.tap(); if (serve) order(); else sayEn(orderLine(want)) }}>
        {want.map(([k, n]) => <span key={k}><img src={FRUIT[k].pic} alt="" draggable={false} /><em>{Array.from({ length: n }, (_, c) => <i key={c} className={c < count(k) ? 'on' : ''} />)}</em></span>)}
      </button>}
      {guest && !mine && ORDERS[round - SERVE.length].map((w, c) => <Thing key={round + '.' + c} id={`order-${c}`} x={30 + c * 20} y={86} w={16} z={90} label={`주문 카드: ${words(w)}`} cls="shopcard wide" onTap={() => pick(w)}>
        <span className="shopcardin">{w.map(([k, n]) => <span key={k}>{Array.from({ length: n }, (_, d) => <img key={d} src={FRUIT[k].pic} alt="" draggable={false} />)}</span>)}</span></Thing>)}
      {thanks === 'ask' && <Thing id="thanks" x={50} y={86} w={14} z={90} label="고마워요 카드" cls="shopcard call" onTap={thank}>{PICS.thank_you}</Thing>}
    </div></div>
    <Confetti k={yay} /><Boom />
  </div>
}
