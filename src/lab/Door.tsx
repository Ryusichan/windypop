// 마음 학교: 문 앞에 온 친구 (v2 F02)
// 똑똑! 문을 쓱 밀어 열면 친구가 서 있다. 손 흔들기·꾸벅·방긋 그림으로 인사한다 (소리 없이 골라도, 안 골라도 친구가 먼저 인사해 준다).
// 탁자 위 선물을 끌어다(톡 눌러도) 주면 친구가 고마워한다. 그다음 같이 공놀이를 하거나 잘 가 인사를 하면 문이 닫힌다.
// 다음엔 다른 친구가 온다 (차례는 정해져 있다). 틀림·점수가 없고, 밖으로 보내는 것도 없다.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Btn, Confetti, DragCard, Hand, NextIcon } from '../core/ui'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l2-porch-bg.webp'
import doorShut from '../english/scene/l2-door.webp'
import doorOpen from '../english/scene/l2-door-open.webp'
import idle from '../english/scene/friend-idle.webp'
import hello from '../english/scene/friend-hello.webp'
import withGift from '../english/scene/friend-gift.webp'
import bye from '../english/scene/friend-bye.webp'
import giftBox from '../english/scene/gift.webp'
import rabbit from '../english/word/rabbit.webp'
import dog from '../english/word/dog.webp'
import cookie from '../english/word/cookie.webp'
import { ART } from '../think/art'
import { Frame, useLater } from './kit'
import './door.css'

type Pose = 'idle' | 'hello' | 'gift' | 'bye'
/** 찾아오는 친구들 (차례대로). 공주 친구는 자세 그림이 넷, 동물 친구는 한 그림으로 콩콩 뛴다 */
const VISIT: { ko: string; pic: Record<Pose, string>; animal?: boolean }[] = [
  { ko: '공주 친구', pic: { idle, hello, gift: withGift, bye } },
  { ko: '토끼 친구', pic: { idle: rabbit, hello: rabbit, gift: rabbit, bye: rabbit }, animal: true },
  { ko: '강아지 친구', pic: { idle: dog, hello: dog, gift: dog, bye: dog }, animal: true },
]
type Greet = 'wave' | 'bow' | 'smile'
const GREET: Record<Greet, { ko: string; art: ReactNode }> = {
  wave: { ko: '손 흔들기', art: <g><path d="M30 8c-3 0-5 2-5 5v20l-4-4c-2-2-6-2-7 1-1 2 0 4 1 5l10 15c2 3 5 5 9 5h8c7 0 11-4 12-10l2-14c1-4-2-7-5-7-2 0-3 1-4 2 0-3-2-4-5-4-2 0-3 1-4 2 0-2-2-3-4-3V13c0-3-2-5-4-5z" fill="#ffd9bd" stroke="#f3b79b" strokeWidth="3" strokeLinejoin="round" /><path d="M8 16q-4 6 0 12M14 12q-5 9 0 18" stroke="#ffb02e" strokeWidth="3" fill="none" strokeLinecap="round" /></g> },
  bow: { ko: '꾸벅 인사', art: <g><circle cx="40" cy="22" r="9" fill="#ffd6c2" /><path d="M14 30q16-10 28 0l-6 10H22z" fill="#ff9db5" /><path d="M24 40v16M34 40v16" stroke="#8fb9e0" strokeWidth="6" strokeLinecap="round" /><path d="M52 12l4-4M54 20h6" stroke="#ffb02e" strokeWidth="3" strokeLinecap="round" /></g> },
  smile: { ko: '방긋 웃기', art: <g><circle cx="32" cy="32" r="24" fill="#ffe08a" /><circle cx="23" cy="27" r="3.5" fill="#7a4a3a" /><circle cx="41" cy="27" r="3.5" fill="#7a4a3a" /><path d="M20 37q12 12 24 0" stroke="#7a4a3a" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="16" cy="36" r="4" fill="#ffb3c4" /><circle cx="48" cy="36" r="4" fill="#ffb3c4" /></g> },
}
type Gift = 'flower' | 'cookie' | 'box'
const GIFT: Record<Gift, { ko: string; thanks: string; art: ReactNode }> = {
  flower: { ko: '꽃', thanks: '예쁜 꽃이야! 향기가 좋아.', art: <svg viewBox="0 0 100 100">{ART.flower}</svg> },
  cookie: { ko: '쿠키', thanks: '맛있는 쿠키네! 같이 먹고 싶어.', art: <img src={cookie} alt="" draggable={false} /> },
  box: { ko: '선물 상자', thanks: '선물 상자야! 무엇이 들었을까? 두근두근!', art: <img src={giftBox} alt="" draggable={false} /> },
}
/** 놓은 자리가 문(친구) 둘레 안인지: 끄는 그림이 손가락 밑을 가려도 알 수 있게 자리로 본다 */
const onFriend = (e: { clientX: number; clientY: number }) => { const r = document.querySelector('.ldoor .dframe')?.getBoundingClientRect(); return !!r && e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30 }
type Step = 'knock' | 'hi' | 'gift' | 'thanks' | 'play' | 'bye' | 'end'

export function Door({ back }: { back: () => void }) {
  const [v, setV] = useState(0), [step, setStep] = useState<Step>('knock'), [pose, setPose] = useState<Pose>('idle'), [greet, setGreet] = useState<Greet | null>(null)
  const [gift, setGift] = useState<Gift | null>(null), [toss, setToss] = useState(0), [ball, setBall] = useState(false), [party, setParty] = useState(0)
  const later = useLater(), wait = useRef(0), swipe = useRef<{ x: number } | null>(null), V = VISIT[v]
  const knock = () => { sfx.put(); later(() => sfx.put(), 220) }
  useEffect(() => {
    knock(); later(() => say('똑똑! 누가 왔나 봐. 문을 쓱 밀어서 열어 볼까?', 'Knock, knock!'), 600)
    return () => clearTimeout(wait.current)
  }, [v])
  // 문 열기: 문 위에서 손가락을 옆으로 밀면 (톡 눌러도) 열린다
  const open = () => {
    if (step !== 'knock') return
    sfx.swish(); setStep('hi'); setPose('idle')
    later(() => say(`${V.ko}가 놀러 왔어! 어떻게 인사할까? 그림을 골라 봐.`, 'A friend is here!'), 500)
    // 고르지 않아도 친구가 먼저 인사한다
    clearTimeout(wait.current); wait.current = window.setTimeout(() => sayHi(null), 9000)
  }
  const sayHi = (g: Greet | null) => {
    clearTimeout(wait.current)
    setGreet(g); setPose('hello'); sfx.hi()
    if (g) say(g === 'smile' ? '방긋! 웃는 얼굴로도 인사할 수 있어.' : g === 'bow' ? '꾸벅! 안녕하세요!' : '안녕! 손을 흔들었어.', 'Hello!')
    later(() => sayEn('Hello!'), g ? 1600 : 200)
    later(() => { setStep('gift'); say('친구에게 줄 선물을 골라서 가져다줘!', 'Give a present!') }, g ? 3200 : 1800)
  }
  const give = (k: Gift) => {
    if (step !== 'gift') return
    setGift(k); setStep('thanks'); setPose('gift'); sfx.hug(); setParty((p) => p + 1)
    later(() => say(`우와, 고마워! ${GIFT[k].thanks}`, 'Thank you!'), 300)
    later(() => sayEn('Thank you!'), 3300)
  }
  const welcome = () => { sfx.pop(); sayEn("You're welcome!") }
  const play = () => {
    if (step !== 'thanks') return
    setStep('play'); setPose('hello'); setBall(false); setToss(0); sfx.boing()
    say('같이 놀자! 공을 톡 눌러서 친구에게 굴려 줘.', "Let's play!")
  }
  const roll = () => {
    if (step !== 'play' || ball) return
    setBall(true); sfx.whee()
    later(() => { sfx.boing(); setBall(false); const n = toss + 1; setToss(n); if (n >= 3) later(() => goodbye('재밌었어! 이제 집에 갈 시간이야.'), 500); else say(n === 1 ? '친구가 공을 받아서 다시 굴려 줬어!' : '또 굴려 볼까?', 'Your turn!') }, 1200)
  }
  const goodbye = (ko = '친구가 이제 집에 간대. 잘 가 인사해 볼까?') => {
    setStep('bye'); setPose('bye'); sfx.hi(); say(ko, 'Bye!')
    later(() => sayEn('Bye!'), 2600)
    later(() => { sfx.put(); setStep('end'); setParty((p) => p + 1); say('문이 닫혔어. 또 누가 놀러 올까?', 'See you!') }, 5200)
  }
  const next = () => { sfx.pop(); setV((x) => (x + 1) % VISIT.length); setStep('knock'); setPose('idle'); setGreet(null); setGift(null); setToss(0); setBall(false) }
  if (import.meta.env.DEV) (window as unknown as { door: unknown }).door = { v, step, pose, greet, gift, toss }

  const shut = step === 'knock' || step === 'end'
  return <Frame bg={bg} back={back} steps={VISIT.length} at={v} className="ldoor">
    <Confetti k={party} />
    <div className={`dframe ${step === 'knock' ? 'knock' : ''}`} role="button" aria-label={shut ? '문' : V.ko}
      onPointerDown={(e) => { swipe.current = { x: e.clientX } }}
      onPointerUp={(e) => { const s = swipe.current; swipe.current = null; if (s && Math.abs(e.clientX - s.x) > 30) open() }}
      onClick={() => { if (step === 'knock') open(); else if (step === 'play') roll() }}>
      <img className="ddoor" src={shut ? doorShut : doorOpen} alt="" draggable={false} />
      {!shut && <img key={v + pose} className={`dfriend ${V.animal ? 'animal' : ''} ${pose}`} src={V.pic[pose]} alt="" draggable={false} />}
      {step === 'thanks' && gift && V.animal && <span className="dheld" aria-hidden>{GIFT[gift].art}</span>}
      {step === 'knock' && <svg className="dhint" viewBox="-60 -20 160 140" aria-hidden><Hand x={0} y={0} d="right" /></svg>}
    </div>
    {step === 'play' && <button className={`dball ${ball ? 'go' : ''}`} aria-label="공" onClick={roll}><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#ff9db5" /><path d="M3 20h34M20 3v34" stroke="#fff" strokeWidth="3" /></svg></button>}
    {step === 'hi' && <div className="lpickrow">{(Object.keys(GREET) as Greet[]).map((g) => <Btn key={g} label={GREET[g].ko} className="lpk" onTap={() => sayHi(g)}><svg viewBox="0 0 64 64">{GREET[g].art}</svg></Btn>)}</div>}
    {step === 'gift' && <>
      <svg className="dtable" viewBox="0 0 300 120" aria-hidden><rect x="10" y="10" width="280" height="22" rx="11" fill="#e2b07a" /><rect x="10" y="26" width="280" height="8" fill="#c48a52" /><path d="M40 34v80M260 34v80" stroke="#c48a52" strokeWidth="12" strokeLinecap="round" /></svg>
      <div className="tray dgifts">{(Object.keys(GIFT) as Gift[]).map((k) => <DragCard key={k} label={GIFT[k].ko} art={<span className="dgift">{GIFT[k].art}</span>} onTap={() => give(k)} onDrop={(e) => { if (onFriend(e)) give(k); else say('친구에게 가져다줘!', 'Give it to your friend!') }} />)}</div>
    </>}
    {step === 'thanks' && <div className="lpickrow">
      <Btn label="천만에" className="lpk" onTap={welcome}><svg viewBox="0 0 64 64"><path d="M32 54C14 42 6 32 6 22a13 13 0 0 1 26-5 13 13 0 0 1 26 5c0 10-8 20-26 32z" fill="#ff7b9c" /></svg></Btn>
      <Btn label="같이 놀기" className="lpk" onTap={play}><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#ff9db5" /><path d="M4 20h32M20 4v32" stroke="#fff" strokeWidth="3" /></svg></Btn>
      <Btn label="잘 가 인사" className="lpk" onTap={() => { if (step === 'thanks') goodbye() }}><svg viewBox="0 0 64 64">{GREET.wave.art}</svg></Btn>
    </div>}
    {step === 'bye' && <div className="lpickrow"><Btn label="잘 가" className="lpk" onTap={() => { sfx.hi(); sayEn('Bye!') }}><svg viewBox="0 0 64 64">{GREET.wave.art}</svg></Btn></div>}
    {step === 'end' && <Btn label="다음 친구" className="go big lgo" onTap={next}><NextIcon /></Btn>}
  </Frame>
}

export const DoorIcon = () => <svg viewBox="0 0 100 100"><path d="M24 90V34a26 26 0 0 1 52 0v56z" fill="#ffb3c4" /><path d="M32 90V36a18 18 0 0 1 36 0v54z" fill="#fff0dc" /><circle cx="60" cy="62" r="4" fill="#ffc94d" /><rect x="66" y="66" width="26" height="22" rx="4" fill="#ff9db5" /><rect x="76" y="66" width="6" height="22" fill="#ffe08a" /><path d="M79 66c-8 0-10-8-4-8 3 0 4 4 4 8 0-4 1-8 4-8 6 0 4 8-4 8z" fill="#ffd166" /></svg>
