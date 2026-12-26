// 듣고 찾아 피크닉: 1일째 소풍 장면에서 다시 노는 놀이 (날 놀이와 따로, 몇 번이든).
// "Find the apple." 을 듣고 돗자리 위의 물건을 눌러 바구니에 담는다. 세 번 찾으면 바구니가 가득 차고 마음껏 논다.
// 다른 것을 누르면 그 이름을 말해 주고 다시 들려준다. 두 번 그러면 찾는 것이 반짝인다 (틀림·점수·시간 제한 없다).
// 셋째 번은 처음 찾은 낱말을 다른 모양(다른 색 공·다른 사과)·다른 자리에서 다시 찾는다: 그림을 외워서가 아니라 소리로 찾는지.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useGame } from '../core/store'
import { Btn, CheckIcon, Confetti, RoomBar } from '../core/ui'
import { sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS, shout } from './data'
import { PICS, Sound } from './pics'
import { hear, note } from './note'
import { PICNIC as P } from './look'
import { Boom, Thing, art, blink, useAsk, useLater, useTell } from './kit'

/** 소풍 바구니에 담을 수 있는 것 (그림이 있는 것만 쓴다). 동물은 담지 않는다: 고양이는 돗자리에서 같이 논다 */
const PICNIC_THINGS = ['apple', 'ball', 'banana', 'orange', 'strawberry', 'cake', 'cookie', 'sandwich', 'cup', 'hat', 'book', 'carrot', 'egg', 'bread', 'cheese', 'juice', 'milk', 'crayon', 'block', 'flower']
/** 같은 낱말의 다른 모양: 셋째 번에 이 그림으로 다시 찾는다 */
const OTHER: Record<string, ReactNode[]> = { apple: [art('picnic-apple'), PICS.apple], ball: [art('picnic-ball'), art('ball-green'), art('ball-pink'), art('ball-white')] }
const look = (w: string, k: number) => { const o = OTHER[w]; return o ? o[k % o.length] : PICS[w] }
/** 하나 "An apple!", 셀 수 없는 것은 "Milk!" */
const STUFF = ['bread', 'cheese', 'juice', 'milk']
const one = (w: string) => { const t = WORDS[w].text; return STUFF.includes(w) ? shout(w) : `${/^[aeiou]/.test(t) ? 'An' : 'A'} ${t}!` }
const find = (w: string) => `Find the ${WORDS[w].text}.`

/** 풀밭 위 자리 (한 판마다 자리가 바뀐다). HID 는 바구니 뒤에 살짝 숨은 자리 (1일째 공이 숨던 곳) */
const SPOTS: [number, number][][] = [[[38, 72], [58, 72]], [[30, 68], [46, 74], [62, 68]], [[28, 74], [44, 68], [62, 74]]]
const HID: [number, number] = [91, 66]
const BASKET: [number, number] = [P.basket.x, P.basket.y]
const IN = (k: number): [number, number] => [P.apple.in[0] + ((k % 3) - 1) * 3.4, P.apple.in[1] - (k > 2 ? 3 : 0)]

type Item = { k: number; w: string; pic: ReactNode; x: number; y: number; hid?: boolean; in?: boolean }
/** 몇 번째 놀이인지 (판마다 다른 낱말이 나온다. 무작위가 아니라 차례대로) */
let plays = 0

/** 이번 판: 찾을 낱말 셋 (첫째·둘째, 셋째는 첫째를 다른 모양으로)과 섞어 둘 것 */
function plan(met: Record<string, unknown>) {
  const pool = PICNIC_THINGS.filter((w) => WORDS[w] && PICS[w])
  // 만난 낱말을 먼저, 사과·공은 늘 들어간다
  const known = pool.filter((w) => met[w] || w === 'apple' || w === 'ball'), rest = pool.filter((w) => !known.includes(w))
  // 아는 것이 둘 넘게 있으니(사과·공) 잇단 두 차례는 늘 다른 낱말이다
  const n = plays++, L = known.length, a = known[(n * 2) % L], b = known[(n * 2 + 1) % L]
  const others = [...known, ...rest].filter((w) => w !== a && w !== b), pick = (k: number) => others[(n * 3 + k) % others.length]
  return { want: [a, b, a], others: [[pick(0)], [pick(1), pick(2)], [b, pick(3)]] }
}

export default function Hunt({ back }: { back: () => void }) {
  const met = useGame((g) => g.s.english.words)
  const p = useMemo(() => plan(met), [])
  const later = useLater(), tell = useTell()
  const [round, setRound] = useState(0), [items, setItems] = useState<Item[]>([]), [busy, setBusy] = useState(true), [hop, setHop] = useState(0), [yay, setYay] = useState(0), [big, setBig] = useState(-1)
  const n = useRef(0), bk = useRef(0), free = round >= 3, want = free ? null : p.want[round]
  const ask = useAsk(busy || free ? null : want, () => want && sayEn(find(want)))

  /** 한 판을 차린다: 바구니에 담긴 것은 두고, 돗자리에 새것을 놓는다 */
  const lay = (r: number) => {
    const w = p.want[r], all = [w, ...p.others[r]], spots = SPOTS[r]
    // 맞는 것의 자리를 판마다 바꾼다. 셋째 판에서는 바구니 뒤에 살짝 숨긴다
    const at = r === 2 ? -1 : (r + plays) % spots.length
    const fresh: Item[] = all.map((x, i) => {
      const k = n.current++, s = r === 2 && i === 0 ? HID : spots[(i === 0 ? at : i <= at ? i - 1 : i) % spots.length]
      return { k, w: x, pic: look(x, i === 0 && r === 2 ? 1 : 0), x: s[0], y: s[1], hid: r === 2 && i === 0 }
    })
    setItems((l) => [...l.filter((t) => t.in), ...fresh])
    // 아직 못 들은 낱말이면 먼저 보여 주며 들려준다 ("Apple. An apple.")
    if (!met[w] && r < 2) {
      const me = fresh[0].k
      later(() => { setBig(me); sayEn(`${shout(w).slice(0, -1)}. ${one(w).slice(0, -1)}.`) }, 600)
      later(() => { setBig(-1); sayEn(find(w)); setBusy(false) }, 3600)
    } else later(() => { sayEn(find(w)); setBusy(false) }, 700)
  }

  useEffect(() => {
    tell('피크닉 가자! 들리는 것을 찾아서 바구니에 담아 줘.', "Let's go on a picnic! Find what you hear and put it in the basket.")
    later(() => lay(0), 3200)
  }, [])

  const tap = (t: Item) => {
    // 다 찾은 뒤에 누르는 것은 들은 것으로만 적는다 (자유놀이는 골랐다고 세지 않는다)
    if (t.in || free) { sfx.tap(); hear(t.w); if (free) { note(t.w, 'hear'); setHop((h) => h + 1) } return }
    if (busy || !want) return
    if (!ask.pick(t.w)) return
    // 맞았다: 바구니로 날아가고 "An apple!", 고양이가 폴짝
    const got = items.filter((q) => q.in).length, spot = IN(got)
    setBusy(true); setItems((l) => l.map((q) => (q.k === t.k ? { ...q, x: spot[0], y: spot[1], in: true, hid: false } : q)))
    later(() => { sayEn(one(t.w)); setHop((h) => h + 1) }, 450)
    later(() => {
      const r = round + 1
      // 돗자리에 남은 것은 치운다 (바구니에 담긴 것만 남긴다)
      setItems((l) => (r >= 3 ? l : l.filter((q) => q.in))); setRound(r)
      if (r >= 3) { sfx.yay(); setYay((y) => y + 1); tell('바구니가 가득 찼어! 마음껏 눌러 봐. 다 놀면 초록 단추를 눌러.', 'The basket is full! Tap anything you like. Tap the green button when you finish.') }
      else lay(r)
    }, 2200)
  }

  /** 바구니: 찾는 중에는 찾을 것을 다시 들려주고, 다 찾은 뒤에는 담긴 것을 하나씩 들려준다 (담긴 것은 바구니에 가려 따로 누르기 어렵다) */
  const basket = () => {
    sfx.tap()
    if (!free) { if (want && !busy) sayEn(find(want)); return }
    const g = items.filter((t) => t.in); if (!g.length) return
    const t = g[bk.current++ % g.length]; hear(t.w); note(t.w, 'hear'); setHop((h) => h + 1)
  }
  if (import.meta.env.DEV) (window as unknown as { hunt: unknown }).hunt = { want, busy, round, items }
  const cls = (t: Item) => `drop ${t.in ? 'in' : ''} ${t.hid ? 'peek' : ''} ${ask.no === t.w && !t.in ? 'no' : ''} ${ask.hint === t.w && !t.in ? 'want' : ''} ${big === t.k ? 'big' : ''}`
  const got = items.filter((t) => t.in)
  return <div className="room full english mission"><RoomBar back={back}>
      {!free && <Btn label="다시 듣기" className="ehear" onTap={() => { if (want && !busy) { sfx.tap(); sayEn(find(want)) } }}><Sound /></Btn>}
      {free && <Btn label="다 놀았어요" className="go call sfin" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>}
    </RoomBar>
    <div className="splay"><div className="sbox picnic hunt" data-round={round}>
      {P.bg}
      <Thing id="tree" x={P.tree.x} y={P.tree.y} w={P.tree.w} z={20} label="사과나무" onTap={() => sfx.tap()}>{P.tree.pic}</Thing>
      <Thing id="bush" x={P.bush.x} y={P.bush.y} w={P.bush.w} z={30} label="풀숲" cls="wide" onTap={() => sfx.tap()}>{P.bush.pic}</Thing>
      <Thing id="basket" x={BASKET[0]} y={BASKET[1]} w={P.basket.w} z={66} label="바구니" cls={free ? '' : 'call'} onTap={basket}>{P.basket.pic}</Thing>
      {items.map((t) => <Thing key={t.k} id={`hunt-${t.w}`} x={t.x} y={t.y} w={t.in ? 7 : 10} z={t.in ? 60 : t.hid ? 50 : undefined} glide label={WORDS[t.w].text} cls={cls(t)} onTap={() => tap(t)}>{t.pic}</Thing>)}
      <Thing id="cat" x={11} y={79} w={15} label="고양이" onTap={() => { sfx.meow(); setHop((h) => h + 1); if (free) sayEn('Cat!') }}><span key={hop} className={hop ? 'shop' : ''}>{blink('cat')}</span></Thing>
      {/* 찾을 것 셋: 찾은 것은 그림, 지금 찾는 것은 소리 단추 (도움이 나올 때만 그림이 보인다) */}
      <div className="stray">{p.want.map((w, k) => { const done = k < got.length, now = k === round && !free, pic = done ? got[k]?.pic : now && ask.hint ? look(w, k === 2 ? 1 : 0) : null
        return <button key={k} type="button" className={`sword ${done ? 'met' : ''} ${now ? 'now' : ''}`} aria-label={done ? `${WORDS[w].text} 듣기` : '다시 듣기'} onClick={() => { sfx.tap(); if (done) hear(w); else if (now && want) sayEn(find(want)) }}>
          {pic ?? <span className="shear"><Sound /></span>}</button> })}</div>
    </div></div>
    <Confetti k={yay} /><Boom />
  </div>
}
