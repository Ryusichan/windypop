// 생각 놀이터 F02: 바구니 하나씩 (하나씩 짝짓기 → 남는 것·모자란 것 → 색으로 나누기 → 쓰임으로 나누기
// → 기준 바꾸기(v2 E04): 먹는 것·입는 것으로 나눈 여덟 개를 다시 쏟아서 이번엔 색으로 나눈다).
// 선반 위에 바구니가 나란히 있고, 아래 쟁반의 물건을 끌거나 톡 눌러 넣는다. 하나씩 넣는 판에서는 톡 누르면 빈 바구니로 간다.
// 나누는 판에서는 끌어서 넣는다. 바구니 표시와 다르면 바구니가 살짝 흔들리며 무엇을 담는 바구니인지 들려주고, 물건은 쟁반에 그대로 있다.
// 차례는 정해져 있다 (무작위 없음). 다 넣으면 하나씩 함께 세고, 바구니에 꽃이 핀다.
import { useEffect, useRef, useState } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-kitchen-bg.webp'
import basketPic from '../english/scene/l3-basket.webp'
import apple from '../english/word/apple.webp'
import strawberry from '../english/word/strawberry.webp'
import carrot from '../english/word/carrot.webp'
import tomato from '../english/word/tomato.webp'
import banana from '../english/word/banana.webp'
import corn from '../english/word/corn.webp'
import cheese from '../english/word/cheese.webp'
import cookie from '../english/word/cookie.webp'
import hat from '../english/word/hat.webp'
import shoe from '../english/word/shoe.webp'
import socks from '../english/word/socks.webp'
import iceCream from '../english/word/ice_cream.webp'
import cake from '../english/word/cake.webp'
import orange from '../english/word/orange.webp'
import skirt from '../english/word/skirt.webp'
import pants from '../english/word/pants.webp'
import coat from '../english/word/coat.webp'
import { ART, jo } from './art'

type Item = 'apple' | 'strawberry' | 'carrot' | 'tomato' | 'banana' | 'corn' | 'cheese' | 'cookie' | 'hat' | 'shoe' | 'socks' | 'iceCream' | 'cake' | 'orange' | 'skirt' | 'pants' | 'coat'
const PIC: Record<Item, string> = { apple, strawberry, carrot, tomato, banana, corn, cheese, cookie, hat, shoe, socks, iceCream, cake, orange, skirt, pants, coat }
const NAME: Record<Item, [string, string]> = { apple: ['사과', 'apple'], strawberry: ['딸기', 'strawberry'], carrot: ['당근', 'carrot'], tomato: ['토마토', 'tomato'], banana: ['바나나', 'banana'], corn: ['옥수수', 'corn'], cheese: ['치즈', 'cheese'], cookie: ['쿠키', 'cookie'], hat: ['모자', 'hat'], shoe: ['신발', 'shoe'], socks: ['양말', 'socks'], iceCream: ['아이스크림', 'ice cream'], cake: ['케이크', 'cake'], orange: ['오렌지', 'orange'], skirt: ['치마', 'skirt'], pants: ['바지', 'pants'], coat: ['외투', 'coat'] }
/** 나누기 바구니의 표시 */
type Tag = 'red' | 'yellow' | 'eat' | 'wear' | 'pink' | 'other'
const TAG: Record<Tag, { ko: string; en: string; has: Item[] }> = {
  red: { ko: '빨간 것', en: 'red things', has: ['apple', 'strawberry', 'tomato'] },
  yellow: { ko: '노란 것', en: 'yellow things', has: ['banana', 'corn', 'cheese'] },
  eat: { ko: '먹는 것', en: 'things we eat', has: ['apple', 'banana', 'cookie', 'iceCream', 'cake', 'orange'] },
  wear: { ko: '입고 신는 것', en: 'things we wear', has: ['hat', 'shoe', 'socks', 'skirt', 'pants', 'coat'] },
  pink: { ko: '분홍색인 것', en: 'pink things', has: ['iceCream', 'cake', 'hat', 'skirt'] },
  other: { ko: '다른 색인 것', en: 'other colors', has: ['cookie', 'orange', 'pants', 'coat'] },
}
/** then: 다 나누면 같은 물건을 다시 쏟아서 이 표시로 한 번 더 나눈다 (기준 바꾸기) */
type Level = { baskets: number; items: Item[]; tags?: Tag[]; then?: Tag[] }
const LEVELS: Level[] = [
  { baskets: 3, items: ['apple', 'apple', 'apple'] },
  { baskets: 4, items: ['strawberry', 'strawberry', 'strawberry', 'strawberry', 'strawberry'] }, // 하나가 남는다
  { baskets: 5, items: ['carrot', 'carrot', 'carrot', 'carrot'] }, // 바구니 하나가 빈다
  { baskets: 2, tags: ['red', 'yellow'], items: ['apple', 'banana', 'strawberry', 'corn', 'tomato', 'cheese'] },
  { baskets: 2, tags: ['eat', 'wear'], items: ['hat', 'apple', 'shoe', 'banana', 'socks', 'cookie'] },
  { baskets: 2, tags: ['eat', 'wear'], then: ['pink', 'other'], items: ['iceCream', 'pants', 'cake', 'hat', 'cookie', 'coat', 'skirt', 'orange'] },
]
const NUM = ['하나', '둘', '셋', '넷', '다섯', '여섯']
const NUM_EN = ['One', 'Two', 'Three', 'Four', 'Five', 'Six']

export default function Basket({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0)
  return <Play key={lv} lv={lv} setLv={setLv} back={back} />
}
// 판 하나 (판이 바뀌면 새로 만든다: 앞 판의 상태가 한 번이라도 남지 않게)
function Play({ lv, setLv, back }: { lv: number; setLv: (f: (x: number) => number) => void; back: () => void }) {
  const L = LEVELS[lv]
  const [inB, setInB] = useState<Item[][]>(() => Array.from({ length: L.baskets }, () => []))
  const [left, setLeft] = useState<Item[]>(L.items), [shake, setShake] = useState(-1), [count, setCount] = useState(-1), [done, setDone] = useState(false), [party, setParty] = useState(0)
  const [ph, setPh] = useState(0) // 기준 바꾸기 판: 0 첫 나누기, 1 다시 나누기
  const tags = ph && L.then ? L.then : L.tags
  const timers = useRef<number[]>([]), shelf = useRef<HTMLDivElement>(null)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clear, [])
  useEffect(() => {
    clear(); setInB(Array.from({ length: L.baskets }, () => [])); setLeft(L.items); setDone(false); setCount(-1); setShake(-1)
    const t = L.tags
    later(() => t ? say(`${TAG[t[0]].ko}은 이 바구니, ${TAG[t[1]].ko}은 저 바구니! 끌어서 나눠 담아 봐.`, `Sort the ${TAG[t[0]].en} and the ${TAG[t[1]].en}!`)
      : say(`바구니마다 ${jo(NAME[L.items[0]][0], '을', '를')} 하나씩 넣어 줘!`, `Put one ${NAME[L.items[0]][1]} in each basket!`), 400)
  }, [lv])
  const sorting = !!tags
  // 바구니 하나에 들어갈 수: 하나씩 판은 하나, 나누기 판은 그 표시에 맞는 물건 수만큼
  const capOf = (b: number) => tags ? L.items.filter((it) => TAG[tags[b]].has.includes(it)).length : 1
  // 다 넣었는지: 하나씩 판은 바구니가 다 찼거나 물건이 다 없어지면, 나누기 판은 물건이 다 없어지면
  const finish = (bs: Item[][], rest: Item[]) => {
    const full = bs.every((b, i) => b.length >= capOf(i))
    if (rest.length && !(full && !sorting)) return
    setDone(true)
    if (sorting && L.then && !ph) {
      // 기준 바꾸기: 다 나눈 것을 칭찬하고, 쟁반에 다시 쏟은 뒤 새 표시로 바꾼다
      const t = L.then
      later(() => { sfx.yay(); setParty((p) => p + 1); say(`다 나눴어! 이번엔 똑같은 것들을 색으로 나눠 볼까? ${TAG[t[0]].ko}, ${TAG[t[1]].ko}!`, `Now sort by color: ${TAG[t[0]].en} and ${TAG[t[1]].en}!`) }, 500)
      later(() => { sfx.swish(); setInB(Array.from({ length: L.baskets }, () => [])); setLeft(L.items); setPh(1); setDone(false) }, 4200)
      return
    }
    if (sorting) { later(() => { sfx.yay(); setParty((p) => p + 1); say(L.then ? '와, 같은 물건도 다르게 나눌 수 있네! 먹는 것끼리, 그리고 색깔끼리!' : '다 나눴어! 바구니마다 같은 것끼리 모였네.', 'All sorted!') }, 500); return }
    const n = bs.filter((b) => b.length).length
    for (let i = 0; i < n; i++) later(() => { setCount(i); sfx.ding(); say(NUM[i] + '!', NUM_EN[i] + '!') }, 500 + i * 800)
    later(() => {
      setCount(99); sfx.yay(); setParty((p) => p + 1)
      if (rest.length) say(`바구니는 다 찼는데 ${NAME[rest[0]][0]} 하나가 남았네! 남은 건 접시에 둘게.`, `One ${NAME[rest[0]][1]} is left over!`)
      else if (!full) say(`${jo(NAME[L.items[0]][0], '이', '가')} 모자라서 바구니 하나는 비었어!`, 'One basket is empty!')
      else say('바구니마다 하나씩! 딱 맞아!', 'One in each basket!')
    }, 500 + n * 800 + 200)
  }
  const putIn = (k: number, b: number) => {
    if (done || k < 0 || k >= left.length) return
    const it = left[k]
    if (inB[b].length >= capOf(b)) { sfx.boing(); setShake(b); later(() => setShake(-1), 600); return say(sorting ? '이 바구니는 꽉 찼어!' : '이 바구니엔 벌써 하나 있어! 빈 바구니를 찾아 줘.', sorting ? 'This basket is full!' : 'This one already has one!') }
    if (tags && !TAG[tags[b]].has.includes(it)) { sfx.boing(); setShake(b); later(() => setShake(-1), 600); return say(`이 바구니는 ${TAG[tags[b]].ko} 바구니야!`, `This basket is for ${TAG[tags[b]].en}!`) }
    const bs = inB.map((x, i) => (i === b ? [...x, it] : x)), rest = left.filter((_, i) => i !== k)
    setInB(bs); setLeft(rest); sfx.put(); say(NAME[it][0] + '!', NAME[it][1] + '!')
    finish(bs, rest)
  }
  const tap = (k: number) => {
    if (done) return
    if (sorting) { const it = left[k]; sfx.pick(); return say(`${NAME[it][0]}! 어느 바구니에 넣을까? 끌어서 넣어 줘.`, `${NAME[it][1]}! Which basket?`) }
    const b = inB.findIndex((x) => x.length === 0); if (b >= 0) putIn(k, b)
  }
  const basketAt = (e: { clientX: number; clientY: number }) => {
    const els = [...(shelf.current?.querySelectorAll('.bk') ?? [])] as HTMLElement[]
    return els.findIndex((el) => { const r = el.getBoundingClientRect(); return e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 60 && e.clientY < r.bottom + 20 })
  }
  const cards = done && !sorting ? [] : left.map((it, k) => ({ it, k, n: 1 })) // 물건은 낱개로 조리대 위에 놓인다 (하나씩 집어 옮긴다). 남은 것은 끝나면 접시로 간다
  if (import.meta.env.DEV) (window as unknown as { basket: unknown }).basket = { lv, ph, inB, left, done }

  return <>
    <img className="tbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`바구니 ${lv + 1}`}>{LEVELS.map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    <div className={`bshelf ${sorting ? 'sort' : ''} ${L.items.length > 6 ? 'bmany' : ''}`} ref={shelf} style={{ ['--n' as string]: L.baskets }}>
      {inB.map((b, i) => <div key={lv + '.' + i} className={`bk ${shake === i ? 'shake' : ''} ${b.length ? 'got' + (b.length % 2) : ''} ${count >= i && b.length ? 'lit' : ''}`} aria-label={tags ? TAG[tags[i]].ko + ' 바구니' : `바구니 ${i + 1}`}>
        {tags && <span key={tags[i]} className={`btag ${tags[i]}`} aria-hidden><TagArt t={tags[i]} /></span>}
        <div className="bin">{b.map((it, j) => <img key={j} src={PIC[it]} alt="" draggable={false} style={{ ['--j' as string]: j }} />)}</div>
        <img className="bpic" src={basketPic} alt="" draggable={false} />
        {count >= 99 && b.length > 0 && <svg className="bloom" viewBox="0 0 100 100" aria-hidden>{ART.flower}</svg>}
      </div>)}
      <div className="board" aria-hidden />
    </div>
    {done && !sorting && left.length > 0 && <div className="bplate" aria-hidden>{left.map((it, j) => <img key={j} src={PIC[it]} alt="" />)}</div>}
    <div className={`tray ttray btray ${sorting ? '' : 'loose'} ${cards.length > 6 ? 'bmany' : ''}`}>{cards.map(({ it, k, n }) => <DragCard key={it + k + '.' + lv} label={NAME[it][0]} art={<span className="bcard"><img src={PIC[it]} alt="" draggable={false} />{n > 1 && <span className="bdots">{Array.from({ length: n }, (_, j) => <i key={j} />)}</span>}</span>} onTap={() => tap(k)} onDrop={(e) => { const b = basketAt(e); if (b >= 0) putIn(k, b); else tap(k) }} />)}</div>
    {done && <Btn label="다음" className="go big tgo" onTap={() => { sfx.pop(); setLv((x) => (x + 1) % LEVELS.length) }}><NextIcon /></Btn>}
  </>
}

/** 나누기 바구니 표시: 빨강·노랑 동그라미, 숟가락과 포크, 옷걸이 */
function TagArt({ t }: { t: Tag }) {
  if (t === 'red') return <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#e8443a" /></svg>
  if (t === 'yellow') return <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#ffd23f" /></svg>
  if (t === 'pink') return <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#ff8fc0" /></svg>
  // 다른 색: 초록·주황·하늘·갈색 점 넷
  if (t === 'other') return <svg viewBox="0 0 40 40"><circle cx="13" cy="13" r="7.5" fill="#7fd08a" /><circle cx="27" cy="13" r="7.5" fill="#ff9a3c" /><circle cx="13" cy="27" r="7.5" fill="#7cc6ff" /><circle cx="27" cy="27" r="7.5" fill="#b07a4a" /></svg>
  if (t === 'eat') return <svg viewBox="0 0 40 40"><ellipse cx="14" cy="11" rx="5" ry="7" fill="#9aa9b8" /><path d="M14 17v18" stroke="#9aa9b8" strokeWidth="4" strokeLinecap="round" /><path d="M24 5v9q0 4 4 4t4-4V5M28 18v17" fill="none" stroke="#9aa9b8" strokeWidth="3.5" strokeLinecap="round" /></svg>
  return <svg viewBox="0 0 40 40"><path d="M20 12a4 4 0 1 1 4-4" fill="none" stroke="#8a5a3c" strokeWidth="3" strokeLinecap="round" /><path d="M20 13 4 28h32z" fill="none" stroke="#8a5a3c" strokeWidth="3.5" strokeLinejoin="round" /><path d="M8 26h24v6H8z" fill="#7cc6ff" /></svg>
}
