// 마을·자연 탐험 (기획 I01·I02·I03)
//  꽃이 피려면: 씨앗을 심고 물뿌리개와 해를 써 본다. 물과 햇빛이 다 있으면 한 단계씩 자란다 (시간은 빨리 감기). 물이 많으면 물웅덩이, 해가 없으면 "햇빛이 필요해".
//  크고 작은 소포 배달: 소포에 맞는 상자를 고르고(작으면 안 들어가고, 크면 빈 곳이 남는다), 소포 그림과 같은 동물 집에 배달한다.
//  정원의 작은 연구자: 돋보기로 정원 곳곳을 눌러 숨은 생물과 식물을 찾고, 찾은 것마다 하나씩 알아본다 (점수 없이 관찰 카드로 모인다).
import { useRef, useState } from 'react'
import { Btn, Confetti, NextIcon } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { ART } from '../think/art'
import bgRoom from '../english/scene/l5-room-bg.webp'
import bgTown from '../english/scene/l4-yard-bg.webp'
import bgGarden from '../english/scene/l3-garden-bg.webp'
import catPic from '../english/word/cat.webp'
import dogPic from '../english/word/dog.webp'
import rabbitPic from '../english/word/rabbit.webp'
import butterflyPic from '../english/word/butterfly.webp'
import birdPic from '../english/word/bird.webp'
import turtlePic from '../english/word/turtle.webp'
import plantPic from '../english/word/plant.webp'
import leafPic from '../english/scene/l3-leaf.webp'
import tulipPic from '../english/scene/tulip.svg'
import { Frame, useLater } from './kit'

// ---------------------------------------------------------------- I01 꽃이 피려면
const FLOWER = ['#ff8fb1', '#ffd166', '#c9a2f0']
export function Grow({ back }: { back: () => void }) {
  const [stage, setStage] = useState(-1), [water, setWater] = useState(0), [sun, setSun] = useState(false), [puddle, setPuddle] = useState(false), [col, setCol] = useState(0), [party, setParty] = useState(0)
  const later = useLater(), v = useRef({ st: -1, w: 0, s: false, busy: false }) // 기다리는 동안에도 맞는 값을 보게 (상태는 그리기용)
  const sync = () => { setStage(v.current.st); setWater(v.current.w); setSun(v.current.s) }
  // 물과 햇빛이 다 있으면 한 단계 자라고 물을 하나 쓴다. 남은 물이 있으면 또 자란다
  const tick = () => {
    const c = v.current
    if (c.busy || c.st < 0 || c.st >= 4) return
    if (!c.w) return later(() => say('흙이 말랐어. 물을 줄까?', 'The soil is dry. Water it?'), 600)
    if (!c.s) return later(() => say('어두워서 잘 자라지 않네. 햇빛이 필요해!', 'It needs sunshine!'), 600)
    c.busy = true
    later(() => {
      c.st++; c.w--; c.busy = false; sync(); sfx.twinkle()
      say(['싹이 났어!', '잎이 쑥쑥!', '꽃봉오리가 생겼어!', '꽃이 피었어! 무슨 색으로 할까?'][c.st - 1], ['A sprout!', 'Leaves!', 'A bud!', 'A flower!'][c.st - 1])
      if (c.st === 4) setParty((p) => p + 1); else tick()
    }, 1800)
  }
  const plant = () => { if (v.current.st >= 0) return; v.current.st = 0; sync(); sfx.put(); say('씨앗을 콕 심었어! 무엇이 필요할까?', 'We planted a seed! What does it need?') }
  const pour = () => {
    const c = v.current
    if (c.st < 0) { sfx.tap(); return say('먼저 씨앗을 심어 볼까?', 'Plant the seed first!') }
    sfx.water(); c.w++
    if (c.w >= 3) { c.w = 2; setPuddle(true); say('물이 넘쳐서 물웅덩이가 생겼어! 햇볕이 말려 줄 거야.', 'Too much water! The sun will dry it.'); later(() => setPuddle(false), 3500) }
    else if (!c.busy) say('촉촉!', 'Splash!')
    sync(); tick()
  }
  const shine = () => { const c = v.current; c.s = !c.s; sync(); sfx[c.s ? 'twinkle' : 'pop'](); say(c.s ? '햇빛이 반짝!' : '해가 구름 뒤로 숨었어.', c.s ? 'Sunshine!' : 'The sun is hiding.'); if (c.s) tick() }
  if (import.meta.env.DEV) (window as unknown as { grow: unknown }).grow = { stage, water, sun }
  return <Frame bg={bgRoom} back={back} steps={5} at={Math.max(0, stage)}>
    <Confetti k={party} />
    <div className={`lsun ${sun ? 'on' : ''}`} aria-hidden><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="22" fill="#ffd166" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M50 18V6" stroke="#ffd166" strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 45} 50 50)`} />)}</svg></div>
    <svg className="lplant" viewBox="0 0 200 260" aria-label="화분">
      {stage >= 1 && <path d={`M100 190V${190 - [0, 40, 80, 110, 120][stage]}`} stroke="#5a9a4a" strokeWidth="8" strokeLinecap="round" />}
      {stage >= 1 && <path d="M100 176c-18 0-30-10-30-24 18 0 30 10 30 24zM100 168c16 0 28-12 28-26-16 0-28 12-28 26z" fill="#8ad18a" />}
      {stage >= 2 && <path d="M100 140c-22 0-36-12-36-28 22 0 36 12 36 28zM100 130c20 0 34-14 34-30-20 0-34 14-34 30z" fill="#8ad18a" />}
      {stage === 3 && <ellipse cx="100" cy="76" rx="12" ry="18" fill={FLOWER[col]} />}
      {stage >= 4 && <g transform="translate(50 20)">{ART.flower}</g>}
      {stage >= 4 && <circle cx="100" cy="70" r="40" fill={FLOWER[col]} opacity=".45" style={{ mixBlendMode: 'multiply' }} />}
      <path d="M44 190h112l-12 64H56z" fill="#e8a26a" /><rect x="38" y="180" width="124" height="18" rx="9" fill="#c9804a" />
      <ellipse cx="100" cy="186" rx="56" ry="7" fill={water ? '#6a4a30' : '#9a7050'} />
      {stage === 0 && <ellipse cx="100" cy="184" rx="8" ry="5" fill="#5a3a2a" />}
      {puddle && <ellipse className="lpuddle" cx="100" cy="252" rx="80" ry="8" fill="#7cc6ff99" />}
    </svg>
    <div className="ltools">
      {stage < 0 && <Btn label="씨앗 심기" className="big call" onTap={plant}><svg viewBox="0 0 64 64"><ellipse cx="32" cy="34" rx="12" ry="16" fill="#8a5a3c" /><path d="M32 20c-4-8 2-14 8-14" fill="none" stroke="#8ad18a" strokeWidth="5" strokeLinecap="round" /></svg></Btn>}
      <Btn label="물 주기" className="big" onTap={pour}><svg viewBox="0 0 64 64"><path d="M14 26h28v22a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#7cc6ff" /><path d="M42 32l14-10" stroke="#7cc6ff" strokeWidth="6" strokeLinecap="round" /><path d="M18 26q10-16 20 0" fill="none" stroke="#5aa6df" strokeWidth="4" /></svg></Btn>
      <Btn label="햇빛" on={sun} className="big" onTap={shine}><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="13" fill="#ffd166" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M32 12V5" stroke="#ffd166" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45} 32 32)`} />)}</svg></Btn>
    </div>
    {stage >= 4 && <div className="lcolors">{FLOWER.map((c, i) => <Btn key={c} label={['분홍', '노랑', '보라'][i] + ' 꽃'} on={col === i} className="lcolor" onTap={() => { setCol(i); sfx.pop() }}><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill={c} /></svg></Btn>)}</div>}
  </Frame>
}

// ---------------------------------------------------------------- I02 크고 작은 소포 배달
type Sz = 0 | 1 | 2
const WHO = [{ ko: '고양이', en: 'cat', pic: catPic }, { ko: '강아지', en: 'dog', pic: dogPic }, { ko: '토끼', en: 'rabbit', pic: rabbitPic }]
const PARCELS: { size: Sz; to: number }[] = [{ size: 0, to: 0 }, { size: 2, to: 1 }, { size: 1, to: 2 }, { size: 2, to: 0 }]
const SZ = ['작은', '중간', '큰']
export function Parcel({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0), P = PARCELS[lv], [box, setBox] = useState<Sz | null>(null), [sent, setSent] = useState(false), [party, setParty] = useState(0), [nope, setNope] = useState(-1)
  const later = useLater()
  const pickBox = (b: Sz) => {
    if (box !== null) return
    if (b < P.size) { sfx.boing(); setNope(b); later(() => setNope(-1), 600); return say('어, 안 들어가네! 조금 더 큰 상자가 필요해.', "It doesn't fit! A bigger box?") }
    setBox(b); sfx.put()
    say(b === P.size ? '딱 맞아! 이제 누구에게 보낼까? 소포 그림을 봐.' : '들어갔어! 상자가 커서 빈 곳이 많이 남았네. 이제 누구에게 보낼까?', b === P.size ? 'It fits! Who is it for?' : 'It fits, with lots of room! Who is it for?')
  }
  const deliver = (h: number) => {
    if (box === null || sent) { if (box === null) { sfx.tap(); say('먼저 상자에 담아 줘!', 'Put it in a box first!') } return }
    if (h !== P.to) { sfx.pop(); return say(`여기는 ${WHO[h].ko}네 집이야! 소포에 그려진 친구를 찾아 줘.`, `This is the ${WHO[h].en}'s house!`) }
    setSent(true); setParty((p) => p + 1); sfx.yay(); say(`${WHO[h].ko}가 소포를 받았어! 고마워!`, `The ${WHO[h].en} says thank you!`)
  }
  const next = () => { sfx.pop(); setLv((x) => (x + 1) % PARCELS.length); setBox(null); setSent(false); later(() => say('새 소포가 왔어! 어떤 상자에 담을까?', 'A new parcel! Which box?'), 300) }
  if (import.meta.env.DEV) (window as unknown as { parcel: unknown }).parcel = { lv, box, sent }
  return <Frame bg={bgTown} back={back} steps={PARCELS.length} at={lv}>
    <Confetti k={party} />
    <div className="lhouses">{WHO.map((w, i) => <button key={i} type="button" className={`card lhouse ${sent && i === P.to ? 'got' : ''}`} aria-label={w.ko + '네 집'} onClick={() => deliver(i)}><svg viewBox="0 0 100 90"><path d="M50 6 6 40h88z" fill={['#ff9e7a', '#7cc6ff', '#c9a2f0'][i]} /><rect x="14" y="38" width="72" height="48" rx="6" fill="#fff3d6" /></svg><img src={w.pic} alt="" draggable={false} /></button>)}</div>
    <div className={`lparcel s${P.size} ${box !== null ? 'in b' + box : ''} ${sent ? 'sent' : ''}`} aria-label="소포" key={lv}><svg viewBox="0 0 100 100"><rect x="10" y="20" width="80" height="70" rx="8" fill="#e2b07a" /><path d="M50 20v70M10 50h80" stroke="#ff8fb1" strokeWidth="8" /></svg><img src={WHO[P.to].pic} alt="" draggable={false} /></div>
    {box === null && <div className="lboxes">{([0, 1, 2] as Sz[]).map((b) => <button key={b} type="button" className={`lbox z${b} ${nope === b ? 'nope' : ''}`} aria-label={SZ[b] + ' 상자'} onClick={() => pickBox(b)}><svg viewBox="0 0 100 80"><path d="M6 24h88v50H6z" fill="#d99b5c" /><path d="M6 24l12-16h64l12 16" fill="#f2c08f" /></svg></button>)}</div>}
    {sent && <Btn label="다음" className="go big lgo" onTap={next}><NextIcon /></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- I03 정원의 작은 연구자
const FINDS: { id: string; ko: string; en: string; pic: string; x: number; y: number; fact: string }[] = [
  { id: 'butterfly', ko: '나비', en: 'butterfly', pic: butterflyPic, x: 18, y: 44, fact: '나비 날개는 양쪽 무늬가 똑같아!' },
  { id: 'leaf', ko: '나뭇잎', en: 'leaf', pic: leafPic, x: 78, y: 60, fact: '나뭇잎에는 가는 줄이 쭉쭉 있어. 물이 지나가는 길이야!' },
  { id: 'turtle', ko: '거북이', en: 'turtle', pic: turtlePic, x: 40, y: 78, fact: '거북이 등은 단단한 집이야. 느릿느릿!' },
  { id: 'bird', ko: '새', en: 'bird', pic: birdPic, x: 64, y: 30, fact: '새는 부리로 콕콕 먹이를 먹어!' },
  { id: 'plant', ko: '새싹', en: 'sprout', pic: plantPic, x: 88, y: 82, fact: '새싹은 작은 잎 두 장으로 시작해!' },
  { id: 'tulip', ko: '튤립', en: 'tulip', pic: tulipPic, x: 8, y: 80, fact: '튤립 꽃잎은 컵처럼 동그랗게 모여 있어!' },
]
export function Look({ back }: { back: () => void }) {
  const [found, setFound] = useState<string[]>([]), [show, setShow] = useState<string | null>(null), [party, setParty] = useState(0)
  const later = useLater()
  const look = (id: string) => {
    const f = FINDS.find((x) => x.id === id)!; setShow(id); sfx.twinkle(); say(`${f.ko}! ${f.fact}`, `A ${f.en}!`)
    if (!found.includes(id)) { const n = [...found, id]; setFound(n); if (n.length === FINDS.length) later(() => { setParty((p) => p + 1); sfx.yay(); say('정원 친구들을 다 만났어! 관찰 카드가 가득해!', 'You found them all!') }, 3500) }
  }
  if (import.meta.env.DEV) (window as unknown as { look: unknown }).look = { found: found.length }
  return <Frame bg={bgGarden} back={back}>
    <Confetti k={party} />
    {FINDS.map((f) => <button key={f.id} type="button" className={`lfind ${found.includes(f.id) ? 'seen' : ''}`} style={{ left: f.x + '%', top: f.y + '%' }} aria-label={f.ko + ' 살펴보기'} onClick={() => look(f.id)}><img src={f.pic} alt="" draggable={false} /></button>)}
    {show && <div className="lzoom" key={show} aria-hidden><img src={FINDS.find((x) => x.id === show)!.pic} alt="" /></div>}
    <div className="lcards" aria-label="관찰 카드">{FINDS.map((f) => <span key={f.id} className={`lobs ${found.includes(f.id) ? 'on' : ''}`}>{found.includes(f.id) && <img src={f.pic} alt="" />}</span>)}</div>
  </Frame>
}
