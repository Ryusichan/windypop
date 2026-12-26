// 발자국 따라 나들이 (동물 방 '놀아 주기'): 마당 길에 찍힌 발자국을 하나씩 눌러 따라가면 덤불에 닿는다.
// 덤불 앞에서 "누구 발자국일까?" 발자국 카드 둘 가운데 같은 모양을 고르면(다르면 발가락을 같이 세어 보고, 두 번째부터 맞는 카드가 반짝) 덤불에서 그 동물이 나온다.
// 발자국 모양은 실제 특징대로: 강아지(발가락 넷 + 발톱), 고양이(발가락 넷, 발톱 자국 없음, 둥글다), 새(앞 발가락 셋 + 뒤 하나), 토끼(길쭉한 뒷발).
// 차례는 정해져 있다 (무작위 없음). 찾은 친구는 아래 도감에 모이고, 누르면 다시 울음소리와 이름을 들려준다. 틀림·점수·시간 없음.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Btn, CheckIcon, Confetti, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { award, edit, useGame } from '../core/store'
import { art, blink } from '../english/kit'
import { wall } from '../english/look3'
import '../english/days.css' // 눈 깜박이는 동물 그림(sblink)
import './tracks.css'

type Kind = 'dog' | 'bird' | 'rabbit' | 'cat'
/** 발자국 한 개 (위쪽이 가는 방향). 100×100 */
const PRINT: Record<Kind, ReactNode> = {
  dog: <g fill="#8a6a52"><path d="M50 52c12 0 22 10 20 22-2 10-12 12-20 12s-18-2-20-12c-2-12 8-22 20-22z" /><ellipse cx="26" cy="40" rx="7" ry="9" /><ellipse cx="40" cy="28" rx="7" ry="9" /><ellipse cx="60" cy="28" rx="7" ry="9" /><ellipse cx="74" cy="40" rx="7" ry="9" /><path d="M24 27l2-6M40 15l1-6M60 15l-1-6M76 27l-2-6" stroke="#8a6a52" strokeWidth="3.5" strokeLinecap="round" /></g>,
  cat: <g fill="#8a6a52"><path d="M50 50c11 0 19 8 19 17 0 5-3 7-6 9-4 2-5 8-13 8s-9-6-13-8c-3-2-6-4-6-9 0-9 8-17 19-17z" /><circle cx="29" cy="40" r="7" /><circle cx="42" cy="30" r="7" /><circle cx="58" cy="30" r="7" /><circle cx="71" cy="40" r="7" /></g>,
  bird: <g stroke="#8a6a52" strokeWidth="5" strokeLinecap="round" fill="none"><path d="M50 60V86M50 60L30 26M50 60V18M50 60L70 26" /><circle cx="50" cy="60" r="5" fill="#8a6a52" /></g>,
  rabbit: <g fill="#8a6a52"><ellipse cx="38" cy="38" rx="9" ry="22" /><ellipse cx="62" cy="38" rx="9" ry="22" /><circle cx="42" cy="78" r="7" /><circle cx="58" cy="86" r="7" /></g>,
}
const KO: Record<Kind, string> = { dog: '강아지', bird: '새', rabbit: '토끼', cat: '고양이' }
const EN: Record<Kind, string> = { dog: 'A dog!', bird: 'A bird!', rabbit: 'A rabbit!', cat: 'A cat!' }
/** 다르게 생긴 점 (다른 카드를 골랐을 때 같이 살펴보는 말) */
const LOOK: Record<Kind, string> = { dog: '발가락이 넷이고 끝에 발톱 자국이 있어', cat: '발가락이 넷이고 동글동글, 발톱 자국은 없어', bird: '가느다란 발가락이 앞으로 셋, 뒤로 하나야', rabbit: '뒷발이 길쭉하고 앞발은 작고 동그래' }
const VOICE: Record<Kind, () => void> = { dog: () => sfx.bark(), cat: () => sfx.meow(), bird: () => sfx.twinkle(), rabbit: () => sfx.boing() }
/** 판마다: 누구 발자국인지, 비교할 다른 카드, 덤불 두 곳 중 어디로 이어지는지 */
const ROUNDS: { k: Kind; other: Kind; to: 0 | 1 }[] = [
  { k: 'dog', other: 'bird', to: 1 },
  { k: 'bird', other: 'rabbit', to: 0 },
  { k: 'rabbit', other: 'cat', to: 1 },
  { k: 'cat', other: 'dog', to: 0 },
]
/** 덤불 자리 (4:3 판 안의 퍼센트, 풀밭 위) */
const BUSH: [number, number][] = [[22, 56], [78, 56]]
/** 출발(아래 가운데, 휴대폰 가로에서도 보이는 높이)에서 덤불까지 발자국 여섯 */
const trail = (to: 0 | 1) => Array.from({ length: 6 }, (_, i) => { const u = (i + 1) / 7, [bx, by] = BUSH[to]; return { x: 50 + (bx - 50) * u + (i % 2 ? 2.2 : -2.2), y: 84 + (by + 8 - 84) * u, a: Math.atan2(bx - 50, -(by + 8 - 84)) * 180 / Math.PI } })

export default function Tracks({ back }: { back: () => void }) {
  const [n, setN] = useState(0), [step, setStep] = useState(0), [phase, setPhase] = useState<'walk' | 'cards' | 'out'>('walk'), [miss, setMiss] = useState(0), [shake, setShake] = useState(-1)
  // 찾은 친구 도감은 저장에 남는다 (다음에 와도 그대로)
  const found = (useGame((g) => g.s.tracks) ?? []) as Kind[], [yay, setYay] = useState(0), timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const done = n >= ROUNDS.length, r = ROUNDS[Math.min(n, ROUNDS.length - 1)], t = trail(r.to)
  useEffect(() => {
    setStep(0); setPhase('walk'); setMiss(0)
    if (n === 0) say('마당에 발자국이 있어! 반짝이는 발자국을 하나씩 눌러서 따라가 볼까?', 'Follow the footprints!')
    else if (!done) say('또 다른 발자국이야! 따라가 보자.', 'More footprints!')
    else { award('friend'); say('친구들을 다 찾았어! 아래 도감의 친구를 눌러 봐.', 'You found everyone!') }
  }, [n])

  /** 발자국 하나를 눌렀다: 다음 것이 보인다. 다 따라가면 덤불 앞에서 카드 비교 */
  const tapPrint = (i: number) => {
    if (phase !== 'walk' || i !== step) return
    sfx.pop(); const s = step + 1; setStep(s)
    if (s >= t.length) { setPhase('cards'); later(() => say('덤불에 누가 숨었을까? 이 발자국이랑 똑같은 카드를 골라 봐.', 'Whose footprints?'), 300) }
  }
  const tapBush = (b: number) => {
    if (phase === 'walk') { sfx.tap(); setShake(b); later(() => setShake(-1), 500); return say(b === r.to && step >= t.length - 1 ? '발자국을 끝까지 따라가 보자!' : '바스락! 발자국은 어디로 이어질까?', 'Rustle!') }
    if (phase === 'cards') { sfx.tap(); setShake(b); later(() => setShake(-1), 500); say('먼저 발자국 카드를 골라 볼까?', 'Pick a card!') }
  }
  const pick = (k: Kind) => {
    if (phase !== 'cards') return
    if (k !== r.k) { sfx.pop(); setMiss((m) => m + 1); return say(`${KO[k]} 발자국은 ${LOOK[k]}. 길에 있는 발자국을 다시 볼까?`, 'Look again!') }
    setPhase('out'); setShake(r.to); later(() => setShake(-1), 600); VOICE[k](); setYay((y) => y + 1)
    say(`${KO[k]}였구나! ${LOOK[k]}.`, EN[k])
    if (!found.includes(k)) edit((s) => { s.tracks = [...(s.tracks ?? []), k] })
    later(() => setN((x) => x + 1), 4200)
  }
  if (import.meta.env.DEV) (window as unknown as { tracks: unknown }).tracks = { n, step, phase, miss, want: r.k, to: r.to }

  const cards = (r.to ? [r.other, r.k] : [r.k, r.other]) as Kind[]
  return <div className="room full tracksroom">
    <RoomBar back={back}>{done && <Btn label="다 놀았어요" className="go call" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>}</RoomBar>
    <div className="tbox"><div className="tlay">{wall('picnic-bg', '#dff1fc', '#cfe9c0')}
      {!done && <>
        {/* 발자국: 누른 것까지 진하게, 다음 하나가 반짝인다 */}
        {t.map((p, i) => i <= step && <button key={n + '.' + i} type="button" className={`tprint ${i === step && phase === 'walk' ? 'next' : 'seen'}`} aria-label={`${i + 1}번째 발자국`} style={{ left: p.x + '%', top: p.y + '%', transform: `translate(-50%, -50%) rotate(${p.a}deg)` }} onClick={() => tapPrint(i)}><svg viewBox="0 0 100 100">{PRINT[r.k]}</svg></button>)}
        {BUSH.map(([x, y], b) => <button key={b} type="button" className={`tbush ${shake === b ? 'shake' : ''}`} aria-label={b ? '오른쪽 덤불' : '왼쪽 덤불'} style={{ left: x + '%', top: y + '%' }} onClick={() => tapBush(b)}>
          {phase === 'out' && b === r.to && <span className="tpop">{blink(r.k)}</span>}{art('picnic-bush')}</button>)}
      </>}
    </div></div>
    {/* 발자국 카드 둘 */}
    {phase === 'cards' && !done && <div className="tcards">{cards.map((k) => <button key={k} type="button" className={`card tcard ${miss >= 2 && k === r.k ? 'want' : ''}`} aria-label={`${KO[k]} 발자국 카드`} data-k={k} onClick={() => pick(k)}><svg viewBox="0 0 100 100">{PRINT[k]}</svg></button>)}</div>}
    {/* 도감: 찾은 친구와 그 발자국 */}
    <div className="tdex">{found.map((k) => <button key={k} type="button" className="card tdexk" aria-label={`도감: ${KO[k]}`} onClick={() => { VOICE[k](); say(`${KO[k]}! ${LOOK[k]}.`, EN[k]) }}><span className="tdexpic">{blink(k)}</span><svg viewBox="0 0 100 100">{PRINT[k]}</svg></button>)}</div>
    <Confetti k={yay} />
  </div>
}

/** 놀이 고르기 단추 그림: 발자국 셋 */
export const TracksIcon = () => <svg viewBox="0 0 64 64"><g fill="#8a6a52"><ellipse cx="18" cy="48" rx="6" ry="5" /><circle cx="12" cy="40" r="2.6" /><circle cx="17" cy="37" r="2.6" /><circle cx="23" cy="38" r="2.6" /><ellipse cx="34" cy="32" rx="6" ry="5" /><circle cx="28" cy="24" r="2.6" /><circle cx="33" cy="21" r="2.6" /><circle cx="39" cy="22" r="2.6" /><ellipse cx="48" cy="16" rx="5" ry="4" /></g></svg>
