// 소리로 문장을 만드는 작은 극장: 무대 위 공주 친구가 "I see a …" 하고 말을 멈추면, 아이가 그림 카드 하나를 골라 빈자리를 채운다.
// 고른 카드로 문장이 다 만들어져 들리고("I see a cat."), 그 그림이 무대에 나오고 친구가 손을 흔들며 가리킨다.
// 맞고 틀림이 없다: 어느 카드를 골라도 그 아이의 문장이다. 세 문장을 만들면 무대에 나온 것을 눌러 다시 듣는다.
// 넷째 문장은 말 틀을 아이가 고른다: 눈 그림 "I see …" 와 두 손 그림 "I have …" 가운데 하나를 누르고 카드를 고른다.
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
/** 넷째 판에 고르는 말 틀 둘과 그 그림 (눈: 본다, 두 손에 든 선물: 가졌다) */
export const EYE = <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 50c14-20 28-28 42-28s28 8 42 28c-14 20-28 28-42 28S22 70 8 50z" fill="#fff" stroke="#8fc6ea" strokeWidth="6" strokeLinejoin="round" /><circle cx="50" cy="50" r="17" fill="#6aa8de" /><circle cx="50" cy="50" r="8" fill="#3b4a6b" /><circle cx="56" cy="44" r="4" fill="#fff" /></svg>
export const HANDS = <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="28" y="22" width="44" height="38" rx="6" fill="#ff9fb9" /><rect x="46" y="22" width="8" height="38" fill="#ffe08a" /><path d="M50 22c-8-12-20-8-14 0zM50 22c8-12 20-8 14 0z" fill="#ffd25e" /><path d="M10 58c8-4 18-2 26 8l10 12c3 4-1 10-6 8L16 78c-6-3-9-12-6-20zM90 58c-8-4-18-2-26 8L54 78c-3 4 1 10 6 8l24-8c6-3 9-12 6-20z" fill="#ffd9bf" stroke="#f0b892" strokeWidth="3" strokeLinejoin="round" /></svg>
const CHOICE: { f: (typeof FRAMES)[number]; pic: ReactNode; ko: string }[] = [{ f: FRAMES[0], pic: EYE, ko: '보는 말' }, { f: FRAMES[1], pic: HANDS, ko: '가진 말' }]
const ROUNDS = FRAMES.length + 1
const an = (w: string) => { const t = WORDS[w].text; return `${/^[aeiou]/.test(t) ? 'an' : 'a'} ${t}` }
/** 무대 바닥 자리 (가운데 4:3 판의 퍼센트. 바닥은 세로 65% 아래) */
const SPOT: [number, number][] = [[41, 66], [56, 69], [71, 66], [86, 69]]
let plays = 0

export default function Theater({ back }: { back: () => void }) {
  const met = useGame((g) => g.s.english.words)
  // 판마다 다른 카드 아홉 장 (만난 것을 먼저, 모자라면 그림 있는 것으로 채운다). 무작위가 아니라 차례대로
  const cards = useMemo(() => {
    const pool = STAGE_THINGS.filter((w) => WORDS[w] && PICS[w]), known = pool.filter((w) => met[w]), list = [...known, ...pool.filter((w) => !met[w])], n = plays++
    const from = known.length >= 9 ? known : list
    return [0, 1, 2, 3].map((r) => [0, 1, 2].map((k) => from[(n * 3 + r * 3 + k) % from.length]))
  }, [])
  const later = useLater(), tell = useTell()
  const [round, setRound] = useState(0), [busy, setBusy] = useState(true), [made, setMade] = useState<{ w: string; s: string }[]>([]), [wave, setWave] = useState(false), [pick, setPick] = useState(''), [yay, setYay] = useState(0), [mine, setMine] = useState(-1)
  // 넷째 판(고르는 판)은 아이가 틀을 고르기 전에는 카드를 못 고른다
  const free = round >= ROUNDS, choosing = round === FRAMES.length, f = choosing ? CHOICE[Math.max(mine, 0)].f : FRAMES[Math.min(round, FRAMES.length - 1)]
  const asked = !choosing || mine >= 0
  const ask = () => (asked ? sayEn(`${f.lead} a…`) : sayEn('I see… or I have…?'))
  useEffect(() => {
    tell('작은 극장이야! 공주 친구가 말을 하다 멈추면, 그림 카드를 골라서 이어 말해 줘.', "Welcome to the little theater! Pick a card to finish the sentence.")
    later(() => { setBusy(false); sayEn('I see a…') }, 4200)
  }, [])
  const choose = (w: string) => {
    if (busy || free || !asked) return
    const s = f.full(an(w)); setBusy(true); setPick(w); sfx.pop(); boom()
    later(() => { sayEn(s); note(w, 'hear'); keepCard(s, [w]); setMade((m) => [...m, { w, s }]); setPick(''); setWave(true) }, 500)
    later(() => {
      setWave(false); const r = round + 1; setRound(r)
      if (r === FRAMES.length) { tell('이번에는 어떤 말을 할지 골라 봐. 눈 그림은 보는 말, 손 그림은 가진 말이야.', 'Now you choose! I see… or I have…?'); later(() => setBusy(false), 600) }
      else if (r >= ROUNDS) { sfx.yay(); setYay((y) => y + 1); tell('멋진 이야기가 만들어졌어! 무대에 나온 것을 눌러서 다시 들어 봐. 다 놀면 초록 단추를 눌러.', 'What a story! Tap the stage to hear it again. Tap the green button when you finish.') }
      else { const g = FRAMES[r]; sayEn(`${g.lead} a…`); setBusy(false) }
    }, 3600)
  }
  /** 말 틀 고르기: 고르면 그 틀로 말을 멈추고, 다시 눌러 바꿀 수도 있다 */
  const frame = (k: number) => { if (busy) return; sfx.pop(); setMine(k); sayEn(`${CHOICE[k].f.lead} a…`) }
  if (import.meta.env.DEV) (window as unknown as { theater: unknown }).theater = { round, busy, made, choosing, mine, cards: cards[Math.min(round, ROUNDS - 1)] }
  const slotPic: ReactNode = pick ? PICS[pick] : null
  return <div className="room full english mission"><RoomBar back={back}>
      {!free && <Btn label="다시 듣기" className="ehear" onTap={() => { if (!busy) { sfx.tap(); ask() } }}><Sound /></Btn>}
      {free && <Btn label="다 놀았어요" className="go call sfin" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>}
    </RoomBar>
    <div className="splay"><div className="sbox theater" data-round={round}>
      {art('l4-stage-bg', 'sbg')}
      <Thing id="friend" x={22} y={58} w={19} z={40} label="공주 친구" cls="tall" onTap={() => { sfx.tap(); setWave(true); later(() => setWave(false), 1500); if (made.length) sayEn(made[made.length - 1].s); else if (!busy) ask() }}>{art(wave ? 'friend-hello' : 'friend-idle')}</Thing>
      {made.map((m, k) => <Thing key={k} id={`made-${m.w}`} x={SPOT[k][0]} y={SPOT[k][1]} w={19} label={WORDS[m.w].text} cls="drop in" onTap={() => { sfx.tap(); sayEn(m.s); setWave(true); later(() => setWave(false), 1500) }}>{PICS[m.w]}</Thing>)}
      {choosing && <div className="tpick" data-capunder>{CHOICE.map((c, k) => <button key={k} type="button" aria-label={`${c.f.lead} 하고 ${c.ko}`} className={`ssay tsay tframe ${mine === k ? 'on' : ''} ${mine >= 0 && mine !== k ? 'off' : ''}`} onClick={() => frame(k)}><i>{c.pic}</i><b>{c.f.lead}</b>{mine === k && <span className={`sslot ${slotPic ? 'has' : ''}`}>{slotPic}</span>}<b>{c.f.tail}</b></button>)}</div>}
      {!free && !choosing && <button type="button" className="ssay tsay" data-capunder aria-label="문장 다시 듣기" onClick={() => { sfx.tap(); if (!busy) ask() }}><b>{f.lead}</b><span className={`sslot ${slotPic ? 'has' : ''}`}>{slotPic}</span><b>{f.tail}</b></button>}
      {free && <div className="ssay tsay tstory" data-capunder>{made.map((m, k) => <button key={k} type="button" aria-label={`${k + 1}번째 문장 다시 듣기`} onClick={() => { sfx.tap(); sayEn(m.s) }}>{PICS[m.w]}</button>)}</div>}
      {/* 그림 카드 셋: 누르거나 위쪽 빈자리로 끌어 올린다 */}
      {!free && cards[round].map((w, k) => <Thing key={round + w} id={`card-${w}`} x={36 + k * 14} y={90} w={11} z={90} label={`${WORDS[w].text} 카드`} drag={!busy && asked} cls={`tcard ${pick === w ? 'pick' : ''} ${(busy && pick !== w) || !asked ? 'dim' : ''}`} onTap={() => choose(w)} onDrop={(_, y) => { if (y < 45) choose(w) }}>{PICS[w]}</Thing>)}
    </div></div>
    <Confetti k={yay} /><Boom />
  </div>
}
