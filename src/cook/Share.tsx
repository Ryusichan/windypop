// 두 친구의 간식 나누기 (기획 C04): 공주 친구와 고양이 앞에 접시가 하나씩 있다. 오른쪽 쟁반의 간식을 끌어 접시에 놓거나,
// 톡 누르면 두 접시에 번갈아 하나씩 놓인다. 놓을 때마다 그 접시를 센다. 접시의 간식을 톡 누르면 다른 친구 접시로 옮긴다.
// 다 나누면 친구들이 본다: 똑같으면 "똑같이 나눴네!", 다르면 적은 친구가 "하나 나눠 줄래?" 하고 부탁만 한다 (꼭 바꾸지 않아도 된다).
// 종을 치면 그대로 먹는다 ("고양이가 배가 더 고팠대!"처럼 아이의 선택을 고맙게 받는다). 하나가 남는 판에서는 칼로 반씩 나눌 수 있다.
import { useEffect, useRef, useState } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-kitchen-bg.webp'
import bellPic from '../english/scene/bell.webp'
import platePic from '../english/word/plate.webp'
import cookiePic from '../english/word/cookie.webp'
import berryPic from '../english/word/strawberry.webp'
import girlIdle from '../english/scene/friend-idle.webp'
import girlHi from '../english/scene/friend-hello.webp'
import catPic from '../english/scene/picnic-cat.webp'
import './guest.css'

type Snack = 'cookie' | 'berry'
const SNACK: Record<Snack, { ko: string; en: [string, string]; pic: string }> = { cookie: { ko: '쿠키', en: ['cookie', 'cookies'], pic: cookiePic }, berry: { ko: '딸기', en: ['strawberry', 'strawberries'], pic: berryPic } }
/** 차례 (무작위 없음): 넷 → 여섯 → 다섯(하나가 남는다) */
const LEVELS: { k: Snack; n: number }[] = [{ k: 'cookie', n: 4 }, { k: 'berry', n: 6 }, { k: 'cookie', n: 5 }]
const KO_N = ['하나', '둘', '셋', '넷', '다섯', '여섯']
const EN_N = ['One', 'Two', 'Three', 'Four', 'Five', 'Six']
const WHO = [['공주', 'the princess'], ['고양이', 'the cat']] as const
/** 접시 위 자리 (%) */
const SPOT = [[34, 40], [64, 40], [34, 64], [64, 64], [50, 52], [50, 30]]
type Bit = { id: number; half?: boolean }

export default function Share({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0)
  return <Play key={lv} lv={lv} next={() => setLv((x) => (x + 1) % LEVELS.length)} back={back} />
}

function Play({ lv, next, back }: { lv: number; next: () => void; back: () => void }) {
  const L = LEVELS[lv], S = SNACK[L.k]
  const [plates, setPlates] = useState<Bit[][]>([[], []]), [left, setLeft] = useState(L.n), [phase, setPhase] = useState<'share' | 'eat' | 'done'>('share')
  const [happy, setHappy] = useState(false), [party, setParty] = useState(0), [eaten, setEaten] = useState(0)
  const ids = useRef(1), turn = useRef(0), boxes = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)], timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { later(() => say(`${S.ko}를 두 친구에게 나눠 줄래?`, `Share the ${S.en[1]} with two friends!`), 500) }, [])
  const size = (p: Bit[]) => p.reduce((s, b) => s + (b.half ? 0.5 : 1), 0)
  const [a, b] = plates.map(size)
  // 다 나눴을 때 친구들이 본다
  const look = (ps: Bit[][], rest: number) => {
    if (rest) return
    const [x, y] = ps.map(size)
    if (x === y) return eat(ps, `똑같이 나눴네! 둘 다 ${Number.isInteger(x) ? KO_N[x - 1] : '똑같아'}!`, 'We have the same! Thank you!')
    const few = x < y ? 0 : 1
    const cnt = (v: number) => (v ? KO_N[v - 1] : '하나도 없어')
    later(() => { sfx.hi(); say(`나는 ${cnt(Math.min(x, y))}, ${WHO[1 - few][0]}는 ${cnt(Math.max(x, y))}! 하나 나눠 줄래? 이대로 좋으면 종을 쳐 줘.`, 'Can you share one with me?') }, 500)
  }
  const put = (side: number) => {
    if (phase !== 'share' || left <= 0) return
    const ps = plates.map((p, i) => (i === side ? [...p, { id: ids.current++ }] : p)), rest = left - 1
    setPlates(ps); setLeft(rest); sfx.put()
    const c = size(ps[side]); say(KO_N[c - 1] + '!', EN_N[c - 1] + '!')
    look(ps, rest)
  }
  const tap = () => { put(turn.current); turn.current = 1 - turn.current } // 톡: 번갈아 하나씩
  const move = (side: number, id: number) => {
    if (phase !== 'share') return
    const bit = plates[side].find((x) => x.id === id)!, ps = plates.map((p, i) => (i === side ? p.filter((x) => x.id !== id) : [...p, bit]))
    setPlates(ps); sfx.pick(); say(`${WHO[1 - side][0]}에게 줄게!`, `This is for ${WHO[1 - side][1]}!`)
    if (!left) { const [x, y] = ps.map(size); if (x === y) eat(ps, '똑같아졌어! 나눠 줘서 고마워!', 'Now we have the same! Thank you!') }
  }
  const overPlate = (e: { clientX: number; clientY: number }) => boxes.findIndex((r) => { const q = r.current?.getBoundingClientRect(); return !!q && e.clientX > q.left - 30 && e.clientX < q.right + 30 && e.clientY > q.top - 40 && e.clientY < q.bottom + 30 })
  // 칼: 많은 접시의 하나를 반으로 잘라 반쪽씩 나눈다 (하나가 남는 판)
  const cut = () => {
    const big = a > b ? 0 : 1, bit = plates[big].find((x) => !x.half); if (!bit) return
    const ps = plates.map((p, i) => (i === big ? [...p.filter((x) => x.id !== bit.id), { id: ids.current++, half: true }] : [...p, { id: ids.current++, half: true }]))
    setPlates(ps); sfx.cut(); say('반으로 싹둑! 반쪽씩 나눠 먹자.', 'Cut it in half!')
    eat(ps, '반쪽씩 똑같이 나눴네! 고마워!', 'Half and half! Thank you!', 1400)
  }
  const eat = (ps: Bit[][], ko: string, en: string, wait = 600) => {
    setPhase('eat')
    later(() => { setHappy(true); setParty((p) => p + 1); sfx.yay(); say(ko, en) }, wait)
    const all = ps.flatMap((p) => p).length
    for (let i = 1; i <= all; i++) later(() => { setEaten(i); sfx.munch() }, wait + 2000 + i * 500)
    later(() => { setPhase('done'); sfx.twinkle(); say('냠냠, 맛있다! 또 나눠 볼까?', 'Yummy! Share again?') }, wait + 2600 + all * 500)
  }
  const ring = () => {
    if (phase !== 'share') return
    sfx.ding()
    if (left) return say(`${S.ko}가 아직 남았어! 마저 나눠 줄래?`, 'There are more to share!')
    const more = a > b ? 0 : 1
    eat(plates, a === b ? '똑같이 나눴네! 고마워!' : `${WHO[more][0]}가 배가 더 고팠대! 둘 다 고마워!`, 'Thank you for sharing!')
  }
  const odd = !left && phase === 'share' && Math.abs(a - b) === 1 && L.n % 2 === 1
  let order = 0 // 먹는 차례
  if (import.meta.env.DEV) (window as unknown as { share: unknown }).share = { lv, a, b, left, phase }

  return <div className="room full guestroom shareroom">
    <img className="gbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`나누기 ${lv + 1}`}>{LEVELS.map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    {[0, 1].map((side) => <div key={side} className={`sside s${side}`}>
      <img className={`swho ${side ? 'cat' : ''} ${happy ? 'happy' : ''}`} src={side ? catPic : happy ? girlHi : girlIdle} alt="" draggable={false} />
      <div className="splate" ref={boxes[side]}>
        <img className="gplatepic" src={platePic} alt="" draggable={false} />
        {plates[side].map((x, i) => { const gone = order++ < eaten; return <button key={x.id} type="button" className={`gfruit ${gone ? 'eat' : ''} ${x.half ? 'half' : ''}`} aria-label={`${S.ko} ${WHO[1 - side][0]}에게`} style={{ left: SPOT[i][0] + '%', top: SPOT[i][1] + '%' }} onClick={() => move(side, x.id)}><img src={S.pic} alt="" draggable={false} /></button> })}
      </div>
    </div>)}
    <div className="tray gtray stray">{left > 0 && <DragCard key={lv} label={S.ko} art={<span className="bcard"><img src={S.pic} alt="" draggable={false} /><span className="bdots">{Array.from({ length: left }, (_, j) => <i key={j} />)}</span></span>} onTap={tap} onDrop={(e) => { const s = overPlate(e); if (s >= 0) put(s); else { sfx.tap(); say('접시 위에 놓아 봐!', 'Put it on a plate!') } }} />}</div>
    {odd && <Btn label="반으로 나누기" className="big scut call" onTap={cut}><KnifeIcon /></Btn>}
    {phase !== 'done' ? <Btn label="종" className={`gbell ${phase === 'share' && !left ? 'call' : ''}`} onTap={ring}><img src={bellPic} alt="" draggable={false} /></Btn>
      : <Btn label="다음" className="go big gnext" onTap={() => { sfx.pop(); next() }}><NextIcon /></Btn>}
  </div>
}

const KnifeIcon = () => <svg viewBox="0 0 64 64"><path d="M10 46 44 12c4 6 4 14-2 20L24 50z" fill="#dfe6ee" stroke="#9aa9b8" strokeWidth="3" strokeLinejoin="round" /><rect x="4" y="44" width="22" height="10" rx="5" transform="rotate(-45 15 49)" fill="#e8a26a" /></svg>
/** 메뉴판 카드 그림: 접시 둘에 쿠키 둘씩 */
export const ShareCardArt = () => <svg viewBox="0 0 400 350"><image href={platePic} x="10" y="140" width="190" height="190" /><image href={platePic} x="200" y="140" width="190" height="190" /><image href={cookiePic} x="45" y="175" width="70" height="70" /><image href={cookiePic} x="100" y="200" width="70" height="70" /><image href={cookiePic} x="235" y="175" width="70" height="70" /><image href={cookiePic} x="290" y="200" width="70" height="70" /><image href={girlIdle} x="40" y="0" width="110" height="150" /><image href={catPic} x="250" y="20" width="110" height="130" /></svg>
