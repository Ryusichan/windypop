// 소리로 문장을 만드는 작은 극장: 무대 위 공주 친구가 "I see a …" 하고 말을 멈추면, 아이가 그림 카드 하나를 골라 빈자리를 채운다.
// 고른 카드로 문장이 다 만들어져 들리고("I see a cat."), 그 그림이 무대에 나오고 친구가 손을 흔들며 가리킨다.
// 맞고 틀림이 없다: 어느 카드를 골라도 그 아이의 문장이다. 세 문장을 만들면 무대에 나온 것을 눌러 다시 듣는다.
// 만든 문장은 '내 말 카드'(낱말 카드 방)에 저절로 남는다.
// 문장은 통째로 읽는다 (a/an 을 낱말에 맞춰 고른다). 낱말 조각을 이어 붙여 읽지 않는다.
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useGame } from '../core/store'
import { Btn, CheckIcon, Confetti, RoomBar } from '../core/ui'
import { sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS } from './data'
import { PICS, Sound } from './pics'
import { keepCard, note } from './note'
import { Boom, Thing, art, boom, useLater, useTell } from './kit'

/** 무대에 올릴 수 있는 것 (그림이 있는 것만). 동물·장난감·먹을 것 */
const STAGE_THINGS = ['cat', 'dog', 'rabbit', 'bird', 'duck', 'puppy', 'kitten', 'unicorn', 'fox', 'turtle', 'butterfly', 'ball', 'balloon', 'apple', 'banana', 'cake', 'flower', 'star', 'hat', 'book', 'gift', 'crown', 'cup']
/** 문장 틀: 빈자리 앞 말과 다 만든 문장 */
const FRAMES: { lead: string; tail: string; full: (a: string) => string }[] = [
  { lead: 'I see', tail: '.', full: (a) => `I see ${a}.` },
  { lead: 'I have', tail: '.', full: (a) => `I have ${a}.` },
  { lead: "Look! It's", tail: '!', full: (a) => `Look! It's ${a}!` },
]
const an = (w: string) => { const t = WORDS[w].text; return `${/^[aeiou]/.test(t) ? 'an' : 'a'} ${t}` }
/** 무대 바닥 자리 (가운데 4:3 판의 퍼센트. 바닥은 세로 65% 아래) */
const SPOT: [number, number][] = [[45, 66], [63, 69], [81, 66]]
let plays = 0

export default function Theater({ back }: { back: () => void }) {
  const met = useGame((g) => g.s.english.words)
  // 판마다 다른 카드 아홉 장 (만난 것을 먼저, 모자라면 그림 있는 것으로 채운다). 무작위가 아니라 차례대로
  const cards = useMemo(() => {
    const pool = STAGE_THINGS.filter((w) => WORDS[w] && PICS[w]), known = pool.filter((w) => met[w]), list = [...known, ...pool.filter((w) => !met[w])], n = plays++
    const from = known.length >= 9 ? known : list
    return [0, 1, 2].map((r) => [0, 1, 2].map((k) => from[(n * 3 + r * 3 + k) % from.length]))
  }, [])
  const later = useLater(), tell = useTell()
  const [round, setRound] = useState(0), [busy, setBusy] = useState(true), [made, setMade] = useState<{ w: string; s: string }[]>([]), [wave, setWave] = useState(false), [pick, setPick] = useState(''), [yay, setYay] = useState(0)
  const free = round >= FRAMES.length, f = FRAMES[Math.min(round, FRAMES.length - 1)]
  const ask = () => sayEn(`${f.lead} a…`)
  useEffect(() => {
    tell('작은 극장이야! 공주 친구가 말을 하다 멈추면, 그림 카드를 골라서 이어 말해 줘.', "Welcome to the little theater! Pick a card to finish the sentence.")
    later(() => { setBusy(false); sayEn('I see a…') }, 4200)
  }, [])
  const choose = (w: string) => {
    if (busy || free) return
    const s = f.full(an(w)); setBusy(true); setPick(w); sfx.pop(); boom()
    later(() => { sayEn(s); note(w, 'hear'); keepCard(s, [w]); setMade((m) => [...m, { w, s }]); setPick(''); setWave(true) }, 500)
    later(() => {
      setWave(false); const r = round + 1; setRound(r)
      if (r >= FRAMES.length) { sfx.yay(); setYay((y) => y + 1); tell('멋진 이야기가 만들어졌어! 무대에 나온 것을 눌러서 다시 들어 봐. 다 놀면 초록 단추를 눌러.', 'What a story! Tap the stage to hear it again. Tap the green button when you finish.') }
      else { const g = FRAMES[r]; sayEn(`${g.lead} a…`); setBusy(false) }
    }, 3600)
  }
  if (import.meta.env.DEV) (window as unknown as { theater: unknown }).theater = { round, busy, made, cards: cards[Math.min(round, 2)] }
  const slotPic: ReactNode = pick ? PICS[pick] : null
  return <div className="room full english mission"><RoomBar back={back}>
      {!free && <Btn label="다시 듣기" className="ehear" onTap={() => { if (!busy) { sfx.tap(); ask() } }}><Sound /></Btn>}
      {free && <Btn label="다 놀았어요" className="go call sfin" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>}
    </RoomBar>
    <div className="splay"><div className="sbox theater" data-round={round}>
      {art('l4-stage-bg', 'sbg')}
      <Thing id="friend" x={22} y={58} w={19} z={40} label="공주 친구" cls="tall" onTap={() => { sfx.tap(); setWave(true); later(() => setWave(false), 1500); if (made.length) sayEn(made[made.length - 1].s); else if (!busy) ask() }}>{art(wave ? 'friend-hello' : 'friend-idle')}</Thing>
      {made.map((m, k) => <Thing key={k} id={`made-${m.w}`} x={SPOT[k][0]} y={SPOT[k][1]} w={19} label={WORDS[m.w].text} cls="drop in" onTap={() => { sfx.tap(); sayEn(m.s); setWave(true); later(() => setWave(false), 1500) }}>{PICS[m.w]}</Thing>)}
      {!free && <button type="button" className="ssay tsay" aria-label="문장 다시 듣기" onClick={() => { sfx.tap(); if (!busy) ask() }}><b>{f.lead}</b><span className={`sslot ${slotPic ? 'has' : ''}`}>{slotPic}</span><b>{f.tail}</b></button>}
      {free && <div className="ssay tsay tstory">{made.map((m, k) => <button key={k} type="button" aria-label={`${k + 1}번째 문장 다시 듣기`} onClick={() => { sfx.tap(); sayEn(m.s) }}>{PICS[m.w]}</button>)}</div>}
      {/* 그림 카드 셋: 누르거나 위쪽 빈자리로 끌어 올린다 */}
      {!free && cards[round].map((w, k) => <Thing key={round + w} id={`card-${w}`} x={36 + k * 14} y={90} w={11} z={90} label={`${WORDS[w].text} 카드`} drag={!busy} cls={`tcard ${pick === w ? 'pick' : ''} ${busy && pick !== w ? 'dim' : ''}`} onTap={() => choose(w)} onDrop={(_, y) => { if (y < 45) choose(w) }}>{PICS[w]}</Thing>)}
    </div></div>
    <Confetti k={yay} /><Boom />
  </div>
}
