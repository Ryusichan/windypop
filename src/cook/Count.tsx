// 소풍 도시락 세어 담기 (수 놀이, 비미부 대조 3장 라): 원목 도시락 칸마다 빈 동그라미가 주사위 점처럼 그려져 있다.
// 오른쪽 쟁반의 음식(한 번에 셋까지)을 칸에 끌어 놓거나 톡 누르면(처음 빈 칸으로) 빈 동그라미 자리에 하나씩 들어가고, 들어갈 때마다 그 칸을 센다.
// 칸이 다 차면 그 칸이 반짝이며 "셋, 다 찼어!" 한다. 다 찬 칸에는 더 들어가지 않고 음식은 쟁반에 그대로 있다 (꾸중 없이 "여기는 다 찼어" 만).
// 칸 안의 음식을 톡 누르면 쟁반으로 돌아간다. 모든 칸이 차면 뚜껑이 덮이고 고양이가 와서 소풍 가자고 한다 (끝맺음은 도시락에서).
// 차례(무작위 없음): 칸 둘(1·2) → 칸 셋(2·1·3) → 칸 셋(3·2·4) → 칸 셋(4·5·3, 칸 위에 숫자). 끝나면 처음부터. 저장하지 않는다.
import { useEffect, useRef, useState } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/picnic-bg.webp'
import catPic from '../english/scene/picnic-cat.webp'
import berryPic from '../english/word/strawberry.webp'
import eggPic from '../english/word/egg.webp'
import tomatoPic from '../english/word/tomato.webp'
import carrotPic from '../english/word/carrot.webp'
import cornPic from '../english/word/corn.webp'
import cookiePic from '../english/word/cookie.webp'
import bananaPic from '../english/word/banana.webp'
import './count.css'

type Food = 'berry' | 'egg' | 'tomato' | 'carrot' | 'corn' | 'cookie' | 'banana'
const FOOD: Record<Food, { name: [string, string]; pic: string }> = {
  berry: { name: ['딸기', 'strawberry'], pic: berryPic },
  egg: { name: ['달걀', 'egg'], pic: eggPic },
  tomato: { name: ['토마토', 'tomato'], pic: tomatoPic },
  carrot: { name: ['당근', 'carrot'], pic: carrotPic },
  corn: { name: ['옥수수', 'corn'], pic: cornPic },
  cookie: { name: ['쿠키', 'cookie'], pic: cookiePic },
  banana: { name: ['바나나', 'banana'], pic: bananaPic },
}
const KO_N = ['하나', '둘', '셋', '넷', '다섯']
const EN_N = ['One', 'Two', 'Three', 'Four', 'Five']
/** 판: 칸마다 담을 수, 쟁반의 음식(셋까지), 칸 위에 숫자를 보일지 */
const LEVELS: { want: number[]; foods: Food[]; digit?: true }[] = [
  { want: [1, 2], foods: ['berry', 'egg'] },
  { want: [2, 1, 3], foods: ['berry', 'tomato', 'carrot'] },
  { want: [3, 2, 4], foods: ['egg', 'tomato', 'corn'] },
  { want: [4, 5, 3], foods: ['berry', 'cookie', 'banana'], digit: true },
]
/** 주사위 점 자리 (칸 안 %): 수만큼 */
const DOTS: [number, number][][] = [
  [[50, 50]],
  [[30, 30], [70, 70]],
  [[26, 26], [50, 50], [74, 74]],
  [[28, 28], [72, 28], [28, 72], [72, 72]],
  [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
]
type Item = { id: number; k: Food }

export default function Count({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0)
  return <Play key={lv} lv={lv} next={() => setLv((x) => (x + 1) % LEVELS.length)} back={back} />
}
// 판 하나 (판이 바뀌면 새로 만든다: 앞 판의 상태가 남지 않게)
function Play({ lv, next, back }: { lv: number; next: () => void; back: () => void }) {
  const L = LEVELS[lv]
  const [box, setBox] = useState<Item[][]>(() => L.want.map(() => [])), [lit, setLit] = useState(-1), [nope, setNope] = useState(-1)
  const [shut, setShut] = useState(false), [party, setParty] = useState(0)
  const ids = useRef(1), timers = useRef<number[]>([]), cells = useRef<(HTMLDivElement | null)[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { later(() => say(lv === 0 ? '소풍 도시락을 싸자! 칸마다 동그라미만큼 음식을 담아 줘.' : '도시락 칸의 동그라미를 세어 볼까? 그만큼 담아 줘!', lv === 0 ? "Let's pack a picnic box! Fill each spot." : 'Count the circles and fill them!'), 500) }, [])
  const full = (i: number, b = box) => b[i].length >= L.want[i]
  const done = box.every((_, i) => full(i))
  const put = (k: Food, i: number) => {
    if (shut || i < 0) return
    if (full(i)) { sfx.tap(); setNope(i); later(() => setNope(-1), 600); return say(`여기는 다 찼어! 동그라미가 ${KO_N[L.want[i] - 1]}이야.`, `This one is full! ${EN_N[L.want[i] - 1]}.`) }
    const nb = box.map((x, j) => (j === i ? [...x, { id: ids.current++, k }] : x)), c = nb[i].length
    setBox(nb); sfx.put()
    if (c === L.want[i]) { setLit(i); later(() => setLit(-1), 1200); later(() => sfx.twinkle(), 150); say(`${KO_N[c - 1]}, 다 찼어!`, `${EN_N[c - 1]}! Full!`) }
    else say(`${KO_N[c - 1]}!`, `${EN_N[c - 1]}!`)
    if (nb.every((x, j) => x.length >= L.want[j])) { // 다 담았다: 뚜껑이 덮이고 고양이가 온다
      later(() => { setShut(true); sfx.swish() }, 1500)
      later(() => { setParty((p) => p + 1); sfx.yay(); say('도시락 완성! 고양이랑 소풍 가자!', "The picnic box is ready! Let's go!") }, 2300)
    }
  }
  const tap = (k: Food) => put(k, box.findIndex((_, i) => !full(i)))
  const dropAt = (k: Food, e: { clientX: number; clientY: number }) => {
    // 칸 둘레 손가락 한 마디(24px)까지 받는다
    const i = cells.current.findIndex((el) => { const r = el?.getBoundingClientRect(); return !!r && e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 24 && e.clientY < r.bottom + 24 })
    if (i >= 0) put(k, i); else { sfx.tap(); say('도시락 칸에 놓아 봐!', 'Put it in the box!') }
  }
  const takeBack = (i: number, id: number) => { if (shut) return; setBox((b) => b.map((x, j) => (j === i ? x.filter((y) => y.id !== id) : x))); sfx.pop() }
  if (import.meta.env.DEV) (window as unknown as { lunch: unknown }).lunch = { lv, want: L.want, have: box.map((x) => x.length), done, shut }

  return <div className="room full lunchroom">
    <img className="lbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`도시락 ${lv + 1}`}>{LEVELS.map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    <div className={`lbox ${shut ? 'shut' : ''}`} style={{ ['--n' as string]: L.want.length }}>
      <div className="lcells">
        {L.want.map((w, i) => <div key={i} ref={(el) => { cells.current[i] = el }} className={`lcell ${full(i) ? 'full' : ''} ${lit === i ? 'lit' : ''} ${nope === i ? 'nope' : ''}`} aria-label={`${KO_N[w - 1]} 칸`}>
          {L.digit && <span className="ldigit" aria-hidden>{w}</span>}
          {DOTS[w - 1].map(([x, y], j) => { const it = box[i][j]
            return it ? <button key={it.id} type="button" className="lfood" style={{ left: x + '%', top: y + '%' }} aria-label={`${FOOD[it.k].name[0]} 빼기`} onClick={() => takeBack(i, it.id)}><img src={FOOD[it.k].pic} alt="" draggable={false} /></button>
              : <i key={'d' + j} className="lspot" style={{ left: x + '%', top: y + '%' }} aria-hidden /> })}
        </div>)}
      </div>
      <div className="llid" aria-hidden><i /></div>
    </div>
    {shut && <img className="lcat" src={catPic} alt="" draggable={false} />}
    {!shut && <div className="tray ltray">{/* tray: DragCard 가 끌어 놓았는지 이것으로 본다 */}{L.foods.map((k) => <DragCard key={k} label={FOOD[k].name[0]} art={<img src={FOOD[k].pic} alt="" draggable={false} />} onTap={() => tap(k)} onDrop={(e) => dropAt(k, e)} />)}</div>}
    {shut && <Btn label="다음 도시락" className="go big lnext" onTap={() => { sfx.pop(); next() }}><NextIcon /></Btn>}
  </div>
}

/** 차림표·집 카드 그림: 칸 셋 도시락에 딸기·달걀 */
export const CountCardArt = () => <svg viewBox="0 0 400 350">
  <rect x="34" y="104" width="332" height="200" rx="40" fill="#b98a58" /><rect x="34" y="92" width="332" height="200" rx="40" fill="#e3b985" />
  {[0, 1, 2].map((i) => <rect key={i} x={54 + i * 102} y="112" width="88" height="160" rx="24" fill="#c4955f" />)}
  <image href={berryPic} x="66" y="170" width="64" height="64" />
  <image href={eggPic} x="160" y="130" width="64" height="64" /><image href={eggPic} x="168" y="196" width="64" height="64" />
  {[0, 1, 2].map((j) => <circle key={j} cx={300} cy={140 + j * 52} r="18" fill="none" stroke="#f6dcb2" strokeWidth="5" strokeDasharray="7 6" />)}
  <image href={catPic} x="250" y="0" width="120" height="110" />
</svg>
