// 마음 이야기 학교 (기획 J01·J02·J03). 정답이 없다.
//  친구의 마음: 일이 생긴 친구를 보고 "어떤 마음일까?" 얼굴 하나를 고른다. 무엇을 골라도 "그렇게 생각했구나!" 하고 친구가 제 마음을 말해 준다.
//  기다려 줄게, 같이 놀자: 블록 상자는 하나, 친구는 둘(다음엔 셋). 차례로 하기·나눠 쓰기·같이 만들기 가운데 골라 보면 친구들이 그대로 논다. 어느 것도 틀리지 않다.
//  조용한 바람개비: 천천히 도는 바람개비. 손가락으로 돌리거나 가운데를 눌러 멈춘다. 소리는 고를 때만, 장면은 정원·별밤. 보상도 끝도 없다.
import { useEffect, useRef, useState, type PointerEvent as RPE } from 'react'
import { Btn, NextIcon } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { tone } from '../core/audio'
import bgRoom from '../english/scene/l2-home-bg.webp'
import bgYard from '../english/scene/l6-yard-bg.webp'
import bgGarden from '../english/scene/l3-garden-bg.webp'
import dollSad from '../english/scene/l2-doll-sad.webp'
import dollHappy from '../english/scene/l2-doll-happy.webp'
import gift from '../english/scene/friend-gift.webp'
import sleepy from '../english/scene/l2-doll-sleepy.webp'
import wave from '../english/scene/l2-friend-wave.webp'
import girl from '../english/scene/friend-idle.webp'
import cat from '../english/scene/picnic-cat.webp'
import rabbit from '../english/word/rabbit.webp'
import { Frame, useLater } from './kit'

// ---------------------------------------------------------------- J01 친구의 마음
type Mood = 'happy' | 'sad' | 'wow' | 'sleepy'
const MOOD: Record<Mood, { ko: string; en: string; c: string; mouth: string }> = {
  happy: { ko: '기쁜', en: 'happy', c: '#ffd166', mouth: 'M20 36q10 9 20 0' }, sad: { ko: '속상한', en: 'sad', c: '#9ad0f5', mouth: 'M20 40q10-8 20 0' },
  wow: { ko: '깜짝 놀란', en: 'surprised', c: '#ffb38a', mouth: 'M30 38m-5 0a5 6 0 1 0 10 0a5 6 0 1 0-10 0' }, sleepy: { ko: '졸린', en: 'sleepy', c: '#c9b8f0', mouth: 'M24 38h12' },
}
const Face = ({ m }: { m: Mood }) => <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill={MOOD[m].c} />{m === 'sleepy' ? <path d="M16 26q5 4 10 0M34 26q5 4 10 0" fill="none" stroke="#5a3a2a" strokeWidth="3" strokeLinecap="round" /> : <><circle cx="21" cy="25" r={m === 'wow' ? 4 : 3} fill="#5a3a2a" /><circle cx="39" cy="25" r={m === 'wow' ? 4 : 3} fill="#5a3a2a" /></>}<path d={MOOD[m].mouth} fill={m === 'wow' ? '#5a3a2a' : 'none'} stroke="#5a3a2a" strokeWidth="3" strokeLinecap="round" /></svg>
const STORIES: { pic: string; after?: string; ko: string; en: string; mine: string; mineEn: string }[] = [
  { pic: dollSad, after: dollHappy, ko: '인형이 아끼는 장난감을 떨어뜨렸어.', en: 'The doll dropped her toy.', mine: '나는 조금 속상했어. 그래도 다시 주우니 괜찮아!', mineEn: 'I felt a little sad. Now I am okay!' },
  { pic: gift, ko: '친구가 선물 상자를 받았어.', en: 'My friend got a present.', mine: '나는 깜짝 놀라고, 기뻤어!', mineEn: 'I was surprised and happy!' },
  { pic: sleepy, ko: '밤이 늦었어. 인형이 눈을 비벼.', en: "It's late at night.", mine: '나는 졸려. 이제 코 자고 싶어.', mineEn: 'I am sleepy.' },
  { pic: wave, ko: '멀리서 친구가 손을 흔들어.', en: 'A friend is waving.', mine: '나는 반가워서 신났어!', mineEn: 'I am happy to see you!' },
]
export function Feel({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0), S = STORIES[lv], [pick, setPick] = useState<Mood | null>(null)
  const later = useLater()
  useEffect(() => { later(() => say(`${S.ko} 어떤 마음일까?`, `${S.en} How does it feel?`), 500) }, [lv])
  const choose = (m: Mood) => { if (pick) return; setPick(m); sfx.hug(); say(`${MOOD[m].ko} 마음일 거라고 생각했구나!`, `You think it feels ${MOOD[m].en}.`); later(() => say(S.mine, S.mineEn), 2600) }
  if (import.meta.env.DEV) (window as unknown as { feel: unknown }).feel = { lv, pick }
  return <Frame bg={bgRoom} back={back} steps={STORIES.length} at={lv}>
    <img className="lstory" key={lv + (pick ? 'a' : 'b')} src={pick && S.after ? S.after : S.pic} alt="" draggable={false} />
    <div className="lmoods">{(Object.keys(MOOD) as Mood[]).map((m) => <Btn key={m} label={MOOD[m].ko + ' 얼굴'} on={pick === m} className="lmood" onTap={() => choose(m)}><Face m={m} /></Btn>)}</div>
    {pick && <Btn label="다음" className="go big lgo" onTap={() => { sfx.pop(); setPick(null); setLv((x) => (x + 1) % STORIES.length) }}><NextIcon /></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- J02 기다려 줄게, 같이 놀자
type Way = 'turn' | 'split' | 'together'
const PALS = [girl, cat, rabbit]
const BCOL = ['#ff8fb1', '#7cc6ff', '#ffd166', '#8ad18a', '#c9a2f0', '#ffa36b']
export function Turn({ back }: { back: () => void }) {
  const [three, setThree] = useState(false), n = three ? 3 : 2, [way, setWay] = useState<Way | null>(null), [towers, setTowers] = useState<number[][]>([]), [now, setNow] = useState(-1)
  const later = useLater()
  const play = (w: Way) => {
    if (way) return
    setWay(w); sfx.pop()
    const t: number[][] = w === 'together' ? [[]] : Array.from({ length: n }, () => [])
    setTowers(t.map((x) => [...x]))
    const steps = 6
    say(w === 'turn' ? '차례로 하자! 먼저 하고, 기다렸다가 다음 친구!' : w === 'split' ? '블록을 나눠서 각자 만들자!' : '다 같이 하나를 만들자!', w === 'turn' ? "Let's take turns!" : w === 'split' ? "Let's share the blocks!" : "Let's build together!")
    for (let i = 0; i < steps; i++) later(() => {
      const who = w === 'turn' ? Math.floor(i / (steps / n)) % n : i % n
      setNow(who); sfx.put()
      setTowers((ts) => ts.map((x, j) => ((w === 'together' ? j === 0 : j === who) ? [...x, i] : x)))
    }, 1800 + i * 700)
    later(() => { setNow(-1); sfx.yay(); say(w === 'turn' ? '기다려 줘서 고마워! 둘 다 멋지게 만들었어.' : w === 'split' ? '나눠 쓰니 모두 만들 수 있었어!' : '같이 만드니 아주 높은 탑이 됐어!', 'We did it together!') }, 1800 + steps * 700 + 200)
  }
  const again = () => { sfx.pop(); setWay(null); setTowers([]); const t = !three; setThree(t); later(() => say(t ? '이번엔 친구가 셋이야! 어떻게 놀까?' : '친구 둘이 블록 상자 하나로 놀고 싶대. 어떻게 할까?', 'How shall we play?'), 300) }
  if (import.meta.env.DEV) (window as unknown as { turn: unknown }).turn = { n, way, blocks: towers.flat().length, now }
  return <Frame bg={bgYard} back={back}>
    <div className="lpals">{PALS.slice(0, n).map((p, i) => <div key={i} className={`lpal ${now === i || (way === 'together' && now >= 0) ? 'go' : ''}`}><img src={p} alt="" draggable={false} />{way === 'turn' && <span className={`lturn ${now === i ? 'on' : ''}`} aria-hidden>{i + 1}</span>}</div>)}</div>
    <div className="ltowers">{towers.map((t, j) => <div key={j} className="ltower">{t.map((b) => <i key={b} style={{ background: BCOL[b % BCOL.length] }} />)}</div>)}{!way && <div className="lbox1" aria-hidden><svg viewBox="0 0 100 70"><rect x="6" y="20" width="88" height="46" rx="8" fill="#e2b07a" />{BCOL.slice(0, 4).map((c, i) => <rect key={i} x={14 + i * 20} y="8" width="16" height="16" rx="3" fill={c} />)}</svg></div>}</div>
    {!way ? <div className="lways">
      <Btn label="차례로 하기" className="lway" onTap={() => play('turn')}><svg viewBox="0 0 80 60"><circle cx="20" cy="30" r="14" fill="#ff8fb1" /><path d="M38 30h14" stroke="#c9a27a" strokeWidth="5" strokeLinecap="round" /><path d="M48 24l6 6-6 6" fill="none" stroke="#c9a27a" strokeWidth="5" strokeLinecap="round" /><circle cx="64" cy="30" r="10" fill="#ffd9e4" /></svg></Btn>
      <Btn label="나눠 쓰기" className="lway" onTap={() => play('split')}><svg viewBox="0 0 80 60"><rect x="8" y="22" width="20" height="20" rx="4" fill="#7cc6ff" /><rect x="52" y="22" width="20" height="20" rx="4" fill="#7cc6ff" /><path d="M40 12v36" stroke="#c9a27a" strokeWidth="4" strokeDasharray="5 5" /></svg></Btn>
      <Btn label="같이 만들기" className="lway" onTap={() => play('together')}><svg viewBox="0 0 80 60"><rect x="30" y="34" width="20" height="18" rx="4" fill="#ffd166" /><rect x="30" y="14" width="20" height="18" rx="4" fill="#8ad18a" /><path d="M14 40q6-10 12-4M66 40q-6-10-12-4" fill="none" stroke="#ff8fb1" strokeWidth="5" strokeLinecap="round" /></svg></Btn>
    </div> : now < 0 && <Btn label="다음" className="go big lgo" onTap={again}><NextIcon /></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- J03 조용한 바람개비
export function Calm({ back }: { back: () => void }) {
  const [ang, setAng] = useState(0), [run, setRun] = useState(true), [night, setNight] = useState(false), [hum, setHum] = useState(false)
  const v = useRef(0.25), a = useRef(0), drag = useRef<number | null>(null), box = useRef<HTMLDivElement>(null)
  useEffect(() => { let raf = 0; const f = () => { if (drag.current === null) { const base = run ? 0.25 : 0; v.current += (base - v.current) * 0.02; a.current += v.current; setAng(a.current) } raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf) }, [run])
  useEffect(() => { if (!hum) return; const id = window.setInterval(() => { tone(392, 392, 1.4, 'sine', 0.025); tone(587, 587, 1.2, 'sine', 0.015, 0.4) }, 4200); return () => clearInterval(id) }, [hum])
  const angle = (e: RPE) => { const r = box.current!.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI }
  const down = (e: RPE) => { (e.target as Element).setPointerCapture?.(e.pointerId); drag.current = angle(e) }
  const move = (e: RPE) => { if (drag.current === null) return; const b = angle(e); let d = b - drag.current; if (d > 180) d -= 360; if (d < -180) d += 360; drag.current = b; a.current += d; v.current = Math.max(-3, Math.min(3, d)); setAng(a.current) }
  if (import.meta.env.DEV) (window as unknown as { calm: unknown }).calm = { run, night, hum, ang: Math.round(ang) }
  return <Frame bg={bgGarden} back={back} className={night ? 'night' : ''}>
    {night && <div className="lnight" aria-hidden>{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 41) % 100}%`, top: `${(i * 23) % 60}%`, animationDelay: `${(i % 6) * 0.5}s` }} />)}</div>}
    <div className="lpin" ref={box} role="button" aria-label="바람개비 돌리기" onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
      <svg viewBox="0 0 200 260"><path d="M100 100V256" stroke="#c9a27a" strokeWidth="8" strokeLinecap="round" /><g transform={`rotate(${ang} 100 100)`}><path d="M100 100 100 20 150 100Z" fill="#c9a2f0" /><path d="M100 100 180 100 100 150Z" fill="#9ad0f5" /><path d="M100 100 100 180 50 100Z" fill="#ffd9e4" /><path d="M100 100 20 100 100 50Z" fill="#c8ecc0" /></g><circle cx="100" cy="100" r="10" fill="#fff" /></svg>
    </div>
    <div className="lside">
      <Btn label={run ? '멈추기' : '천천히 돌기'} on={!run} onTap={() => setRun((r) => !r)}>{run ? <svg viewBox="0 0 64 64"><rect x="18" y="16" width="10" height="32" rx="4" fill="#c9a2f0" /><rect x="36" y="16" width="10" height="32" rx="4" fill="#c9a2f0" /></svg> : <svg viewBox="0 0 64 64"><path d="M22 14l26 18-26 18z" fill="#c9a2f0" /></svg>}</Btn>
      <Btn label={hum ? '소리 끄기' : '조용한 소리'} on={hum} onTap={() => setHum((h) => !h)}><svg viewBox="0 0 64 64"><path d="M10 24h10l14-12v40L20 40H10z" fill="#9ad0f5" />{hum && <path d="M42 24q6 8 0 16" fill="none" stroke="#9ad0f5" strokeWidth="5" strokeLinecap="round" />}</svg></Btn>
      <Btn label={night ? '낮 정원' : '별밤'} on={night} onTap={() => setNight((n) => !n)}><svg viewBox="0 0 64 64">{night ? <circle cx="32" cy="32" r="13" fill="#ffd166" /> : <path d="M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10z" fill="#c9b8f0" />}</svg></Btn>
    </div>
  </Frame>
}
