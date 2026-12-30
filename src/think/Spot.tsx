// 생각 놀이터 F04: 무엇이 달라졌을까? (보고 기억하기).
// 선반 위 물건을 마음껏 본 뒤 '준비' 단추를 누르면 커튼이 내려왔다 올라가고, 물건 하나가 바뀌어 있다. 바뀐 것을 톡 누른다.
// 시간 제한이 없고, 그대로인 것을 누르면 "이건 아까도 있었어"라고만 한다. '다시 보기'를 누르면 처음 모습을 잠깐 다시 보여 준다.
// 차례(무작위 없음): 셋 중 하나 바뀜 → 넷 중 하나 바뀜 → 둘이 자리를 바꿈 → 다섯 중 둘 바뀜 → 다시 만들기 셋 → 다시 만들기 넷.
// 다시 만들기 판(본 것을 다시 만들기): 커튼이 걷히면 선반이 비어 있고 물건은 쟁반에 있다. 아까 자리에 끌어 놓거나 톡 누른다(첫 빈자리).
// 다 놓으면 견주어 본다: 다 같으면 끝, 다른 자리가 있으면 처음 모습을 잠깐 보여 준 뒤 다른 자리의 물건만 쟁반으로 돌아온다 (꾸중 없음).
import { useEffect, useRef, useState } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { jo } from './art'
import bg from '../english/scene/l2-home-bg.webp'
import ball from '../english/word/ball.webp'
import cup from '../english/word/cup.webp'
import book from '../english/word/book.webp'
import hat from '../english/word/hat.webp'
import apple from '../english/word/apple.webp'
import duck from '../english/word/duck.webp'
import lamp from '../english/word/lamp.webp'
import shoe from '../english/word/shoe.webp'
import fish from '../english/word/fish.webp'
import crown from '../english/word/crown.webp'
import cake from '../english/word/cake.webp'
import crayon from '../english/word/crayon.webp'
import bird from '../english/word/bird.webp'

type Thing = 'ball' | 'cup' | 'book' | 'hat' | 'apple' | 'duck' | 'lamp' | 'shoe' | 'fish' | 'crown' | 'cake' | 'crayon' | 'bird'
const PIC: Record<Thing, string> = { ball, cup, book, hat, apple, duck, lamp, shoe, fish, crown, cake, crayon, bird }
const NAME: Record<Thing, [string, string]> = { ball: ['공', 'ball'], cup: ['컵', 'cup'], book: ['책', 'book'], hat: ['모자', 'hat'], apple: ['사과', 'apple'], duck: ['오리', 'duck'], lamp: ['전등', 'lamp'], shoe: ['신발', 'shoe'], fish: ['물고기', 'fish'], crown: ['왕관', 'crown'], cake: ['케이크', 'cake'], crayon: ['크레용', 'crayon'], bird: ['새', 'bird'] }
/** before: 처음 선반, after: 커튼 뒤 선반. 바뀐 칸을 모두 찾으면 끝 */
type Round = { before: Thing[]; after: Thing[]; story: [string, string]; swap?: true; build?: true }
const ROUNDS: Round[] = [
  { before: ['ball', 'cup', 'book'], after: ['ball', 'cup', 'hat'], story: ['책이 모자로 바뀌었어! 모자가 책을 읽고 싶었나 봐.', 'The book turned into a hat!'] },
  { before: ['apple', 'duck', 'lamp', 'shoe'], after: ['apple', 'fish', 'lamp', 'shoe'], story: ['오리가 헤엄치러 가고 물고기가 놀러 왔대!', 'The duck went swimming, and a fish came!'] },
  { before: ['crown', 'ball', 'cup', 'cake'], after: ['crown', 'cake', 'cup', 'ball'], story: ['공과 케이크가 자리를 바꿨어! 숨바꼭질했나 봐.', 'The ball and the cake swapped places!'], swap: true },
  { before: ['book', 'apple', 'crayon', 'cup', 'hat'], after: ['book', 'bird', 'crayon', 'cup', 'crown'], story: ['사과는 새로, 모자는 왕관으로 바뀌었어!', 'Two things changed!'] },
  // 다시 만들기: after 는 쟁반에 놓이는 차례
  { before: ['ball', 'cup', 'book'], after: ['book', 'ball', 'cup'], story: ['아까랑 똑같이 만들었어! 잘 기억했네!', 'Just like before! Great memory!'], build: true },
  { before: ['duck', 'apple', 'hat', 'fish'], after: ['hat', 'fish', 'duck', 'apple'], story: ['네 개 모두 제자리! 선반이 처음 모습 그대로야!', 'All four are back in place!'], build: true },
]

export default function Spot({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0)
  return <Play key={lv} lv={lv} setLv={setLv} back={back} />
}
// 판 하나 (판이 바뀌면 새로 만든다: 앞 판의 상태가 한 번이라도 남지 않게)
function Play({ lv, setLv, back }: { lv: number; setLv: (f: (x: number) => number) => void; back: () => void }) {
  const R = ROUNDS[lv], build = !!R.build
  const diff = build ? R.before.map(() => true) : R.before.map((t, i) => t !== R.after[i])
  const [placed, setPlaced] = useState<(Thing | null)[]>(() => R.before.map(() => null)), shelf = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<'look' | 'hide' | 'find' | 'peek' | 'done'>('look'), [found, setFound] = useState<boolean[]>(() => diff.map(() => false))
  const [nope, setNope] = useState(-1), [party, setParty] = useState(0), timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    setPhase('look'); setFound(diff.map(() => false)); setNope(-1)
    later(() => say(`선반을 잘 봐! ${R.before.map((t) => NAME[t][0]).join(', ')}. 다 봤으면 준비 단추를 눌러 줘.`, 'Look carefully! Then press ready.'), 400)
  }, [lv])
  const ready = () => {
    if (phase !== 'look') return
    setPhase('hide'); sfx.swish(); say('커튼이 내려가요!', 'Curtain down!')
    later(() => { setPhase('find'); sfx.swish(); if (build) say('어, 선반이 비었어! 아까처럼 다시 놓아 줄래?', 'The shelf is empty! Put them back like before.'); else say(R.swap ? '무엇이 자리를 바꿨을까?' : '무엇이 달라졌을까?', R.swap ? 'What moved?' : 'What changed?') }, 1400)
  }
  const peek = () => { if (phase !== 'find') return; setPhase('peek'); sfx.swish(); say('아까는 이랬어!', 'It looked like this.'); later(() => { setPhase('find'); sfx.swish() }, 2200) }
  const tap = (i: number) => {
    if (phase !== 'find') { if (phase === 'look') say(NAME[R.before[i]][0] + '!', NAME[R.before[i]][1] + '!'); return }
    if (!diff[i]) { setNope(i); later(() => setNope(-1), 600); sfx.pop(); return say(`${jo(NAME[R.after[i]][0], '은', '는')} 아까도 여기 있었어!`, `The ${NAME[R.after[i]][1]} was here before.`) }
    if (found[i]) return
    const f = found.map((x, j) => x || j === i); setFound(f); sfx.twinkle()
    if (f.every((x, j) => x || !diff[j])) { setPhase('done'); setParty((p) => p + 1); later(() => { sfx.yay(); say(R.story[0], R.story[1]) }, 500) }
    else say(`${NAME[R.after[i]][0]}! 또 하나 있어!`, `The ${NAME[R.after[i]][1]}! One more!`)
  }
  // 다시 만들기: 놓기·빼기·다 놓으면 견주기
  const putAt = (t: Thing, i: number) => {
    if (phase !== 'find' || i < 0 || placed[i]) return
    const np = placed.map((x, j) => (j === i ? t : x)); setPlaced(np); sfx.snap(); say(NAME[t][0] + '!', NAME[t][1] + '!')
    if (!np.every(Boolean)) return
    const bad = np.map((x, j) => x !== R.before[j])
    if (!bad.some(Boolean)) { setFound(np.map(() => true)); setPhase('done'); setParty((p) => p + 1); later(() => { sfx.yay(); say(R.story[0], R.story[1]) }, 500); return }
    later(() => { setPhase('peek'); sfx.swish(); say('아까는 어땠는지 같이 볼까?', "Let's look at it again.") }, 700)
    later(() => { setPhase('find'); sfx.swish(); setPlaced((p) => p.map((x, j) => (bad[j] ? null : x))); say('다른 자리에 있던 건 쟁반으로 돌아왔어. 다시 놓아 볼까?', 'Try those again!') }, 3200)
  }
  const tapTray = (t: Thing) => putAt(t, placed.findIndex((x) => !x))
  const dropTray = (t: Thing, e: { clientX: number; clientY: number }) => {
    const els = [...(shelf.current?.querySelectorAll('.thing') ?? [])] as HTMLElement[]
    let best = -1, d0 = 1e9
    els.forEach((el, i) => { const r = el.getBoundingClientRect(), d = Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY); if (d < r.width * 0.9 && d < d0 && !placed[i]) { d0 = d; best = i } })
    if (best >= 0) putAt(t, best); else tapTray(t)
  }
  const takeOut = (i: number) => { if (phase !== 'find' || !placed[i]) return; setPlaced((p) => p.map((x, j) => (j === i ? null : x))); sfx.pop() }
  const show: (Thing | null)[] = phase === 'look' || phase === 'peek' ? R.before : build ? placed : R.after
  if (import.meta.env.DEV) (window as unknown as { spot: unknown }).spot = { lv, phase, found, diff, build, placed }

  return <>
    <img className="tbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`찾기 ${lv + 1}`}>{ROUNDS.map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    <div className={`sshelf ${phase}`} style={{ ['--n' as string]: show.length }}>
      <div className="things" ref={shelf}>{show.map((t, i) => t ? <button key={i} type="button" className={`thing ${found[i] && phase !== 'peek' ? 'found' : ''} ${nope === i ? 'nope' : ''}`} aria-label={NAME[t][0]} onClick={() => (build ? takeOut(i) : tap(i))}><img src={PIC[t]} alt="" draggable={false} /></button>
        : <div key={i} className="thing empty" aria-label="빈자리" />)}</div>
      <div className="plank" aria-hidden />
      <div className="curtain" aria-hidden />
    </div>
    {build && phase === 'find' && <div className="tray ttray stray">{R.after.filter((t) => !placed.includes(t)).map((t) => <DragCard key={t} label={NAME[t][0]} art={<img src={PIC[t]} alt="" draggable={false} />} onTap={() => tapTray(t)} onDrop={(e) => dropTray(t, e)} />)}</div>}
    {phase === 'look' && <Btn label="준비" className="go big tgo call" onTap={ready}><ReadyIcon /></Btn>}
    {phase === 'find' && <Btn label="다시 보기" className="big tgo" onTap={peek}><PeekEye /></Btn>}
    {phase === 'done' && <Btn label="다음" className="go big tgo" onTap={() => { sfx.pop(); setLv((x) => (x + 1) % ROUNDS.length) }}><NextIcon /></Btn>}
  </>
}

/** 준비: 감은 눈 */
const ReadyIcon = () => <svg viewBox="0 0 64 64"><path d="M10 30q22 20 44 0" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><path d="M18 38l-5 7M32 42v8M46 38l5 7" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></svg>
/** 다시 보기: 뜬 눈 */
const PeekEye = () => <svg viewBox="0 0 64 64"><path d="M6 32q26-28 52 0-26 28-52 0z" fill="#fff" stroke="#8fb9e0" strokeWidth="5" /><circle cx="32" cy="32" r="10" fill="#8fb9e0" /><circle cx="35" cy="29" r="3.5" fill="#fff" /></svg>
