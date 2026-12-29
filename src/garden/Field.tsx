// 작은 정원 관찰 도감 (기획 v2.0 D06): 돋보기를 끌고 다니며 정원의 작은 생물·식물을 살펴보고, 사진기로 도감에 넣는다.
//  - 손가락 놀이: 돋보기를 끌어 대고 잠깐 머물면 커지며 살펴본다 (톡 눌러도 돋보기가 날아가 살펴본다).
//  - 진짜 특징을 하나씩 말해 준다 (나비 날개 넷·빨대 같은 입, 오리 물갈퀴, 물고기 아가미…). 잡거나 가두지 않는다: 사진만 찍는다.
//  - 도감에 넣으면 바로 앞에 넣은 것과 같은 점·다른 점을 말해 준다 ("나비와 무당벌레는 둘 다 다리가 여섯 개인 곤충이야!").
//  - 낮·저녁을 바꾸면 나오는 친구가 다르다 (저녁엔 달팽이·토끼·오리·물고기). 정답·점수 없음.
//  - 도감은 저장된다 (Save.field, 넣은 차례).
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE, type ReactNode } from 'react'
import { Btn, BackIcon, CameraIcon, Confetti, RoomBar } from '../core/ui'
import { edit, useGame } from '../core/store'
import { say, sayEnMore } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-garden-bg.webp'
import butterflyPic from '../english/word/butterfly.webp'
import birdPic from '../english/word/bird.webp'
import turtlePic from '../english/word/turtle.webp'
import duckPic from '../english/word/duck.webp'
import fishPic from '../english/word/fish.webp'
import rabbitPic from '../english/word/rabbit.webp'
import strawberryPic from '../english/word/strawberry.webp'
import leafPic from '../english/scene/l3-leaf.webp'
import tulipPic from '../english/scene/tulip.svg'
import './field.css'

type G = 'insect' | 'bird' | 'plant' | 'soft' | 'water' | 'shell' | 'fur'
/** 무리마다: '…이고' (다를 때 앞), '…이야' (다를 때 뒤·같을 때) */
const GROUP: Record<G, [string, string]> = {
  insect: ['다리가 여섯 개인 곤충이고', '다리가 여섯 개인 곤충이야'],
  bird: ['깃털이 있는 새고', '깃털이 있는 새야'],
  plant: ['햇빛을 받아 자라는 식물이고', '햇빛을 받아 자라는 식물이야'],
  soft: ['뼈 없이 말랑한 몸이고', '뼈 없이 말랑한 몸이야'],
  water: ['물속에 사는 물고기고', '물속에 사는 물고기야'],
  shell: ['단단한 등딱지가 있고', '단단한 등딱지가 있어'],
  fur: ['털이 복슬복슬한 동물이고', '털이 복슬복슬한 동물이야'],
}
const V = (d: ReactNode) => <svg viewBox="0 0 100 100">{d}</svg>
const LADYBUG = V(<><path d="M30 34l-12-8M28 52H12M32 68l-12 10M70 34l12-8M72 52h16M68 68l12 10" stroke="#3a2a2a" strokeWidth="4" strokeLinecap="round" /><circle cx="50" cy="26" r="12" fill="#3a2a2a" /><ellipse cx="50" cy="56" rx="28" ry="30" fill="#e8453c" /><path d="M50 27v58" stroke="#3a2a2a" strokeWidth="3" /><circle cx="38" cy="46" r="6" fill="#3a2a2a" /><circle cx="62" cy="46" r="6" fill="#3a2a2a" /><circle cx="36" cy="66" r="5" fill="#3a2a2a" /><circle cx="64" cy="66" r="5" fill="#3a2a2a" /><circle cx="45" cy="23" r="3" fill="#fff" /><circle cx="55" cy="23" r="3" fill="#fff" /></>)
const SNAIL = V(<><path d="M8 80c10-4 20-6 34-6h40c6 0 8-6 6-10l-6-4c-2 6-8 8-14 8" fill="#e9c9a0" /><path d="M80 62l4-22M88 64l8-20" stroke="#d9b088" strokeWidth="4" strokeLinecap="round" /><circle cx="84" cy="39" r="4" fill="#5a3a2a" /><circle cx="96" cy="43" r="4" fill="#5a3a2a" /><circle cx="44" cy="52" r="26" fill="#c98d52" /><path d="M44 52m-4 0a4 4 0 1 1 8 0 10 10 0 1 1-18 0 16 16 0 1 1 30 0" fill="none" stroke="#8a5a3c" strokeWidth="4" strokeLinecap="round" /></>)
const SPROUT = V(<><path d="M10 84q40-14 80 0v6H10z" fill="#8a5a3c" /><path d="M50 84V52" stroke="#5aa84e" strokeWidth="6" strokeLinecap="round" /><path d="M50 56c-4-14-18-22-32-18 2 14 16 22 32 18z" fill="#7cc77e" /><path d="M50 56c4-14 18-22 32-18-2 14-16 22-32 18z" fill="#6fc274" /></>)

interface Thing { id: string; ko: string; en: string; pic: string | ReactNode; g: G; fact: string; x: number; y: number; s: number; when: 'day' | 'eve' | 'both' }
export const THINGS: Thing[] = [
  { id: 'butterfly', ko: '나비', en: 'butterfly', pic: butterflyPic, g: 'insect', fact: '나비는 날개가 네 장이야. 빨대처럼 돌돌 말린 입으로 꽃꿀을 마셔.', x: 27, y: 46, s: 9, when: 'day' },
  { id: 'tulip', ko: '튤립', en: 'tulip', pic: tulipPic, g: 'plant', fact: '튤립 꽃잎은 컵처럼 동그랗게 모여 있어. 봄에 피는 꽃이야.', x: 19, y: 62, s: 10, when: 'both' },
  { id: 'bird', ko: '새', en: 'bird', pic: birdPic, g: 'bird', fact: '새는 몸이 깃털로 덮여 있어. 부리로 먹이를 콕콕 쪼아 먹어.', x: 44, y: 47, s: 9, when: 'day' },
  { id: 'leaf', ko: '나뭇잎', en: 'leaf', pic: leafPic, g: 'plant', fact: '나뭇잎에는 가는 줄이 쭉쭉 있어. 잎맥이라고 해. 물이 지나가는 길이야.', x: 58, y: 67, s: 9, when: 'both' },
  { id: 'ladybug', ko: '무당벌레', en: 'ladybug', pic: LADYBUG, g: 'insect', fact: '무당벌레는 빨간 등에 까만 점이 있어. 진딧물을 먹어서 식물을 도와줘.', x: 66, y: 56, s: 6, when: 'day' },
  { id: 'sprout', ko: '새싹', en: 'sprout', pic: SPROUT, g: 'plant', fact: '새싹은 떡잎 두 장으로 시작해. 그다음에 본잎이 나와.', x: 41, y: 80, s: 8, when: 'both' },
  { id: 'strawberry', ko: '딸기', en: 'strawberry', pic: strawberryPic, g: 'plant', fact: '딸기는 겉에 작은 씨가 콕콕 박혀 있어. 씨가 밖에 있는 열매야.', x: 68, y: 84, s: 8, when: 'both' },
  { id: 'turtle', ko: '거북이', en: 'turtle', pic: turtlePic, g: 'shell', fact: '거북이 등딱지는 단단한 집이야. 놀라면 머리를 쏙 넣어.', x: 31, y: 87, s: 9, when: 'day' },
  { id: 'snail', ko: '달팽이', en: 'snail', pic: SNAIL, g: 'soft', fact: '달팽이는 동그란 껍데기 집을 지고 다녀. 촉촉한 저녁을 좋아해. 머리의 긴 더듬이 끝에 눈이 있어.', x: 53, y: 72, s: 7, when: 'eve' },
  { id: 'rabbit', ko: '토끼', en: 'rabbit', pic: rabbitPic, g: 'fur', fact: '토끼는 귀가 길어서 작은 소리도 잘 들어. 해 질 무렵에 많이 움직여.', x: 72, y: 66, s: 10, when: 'eve' },
  { id: 'duck', ko: '오리', en: 'duck', pic: duckPic, g: 'bird', fact: '오리는 발가락 사이에 물갈퀴가 있어서 헤엄을 잘 쳐.', x: 12, y: 78, s: 9, when: 'eve' },
  { id: 'fish', ko: '물고기', en: 'fish', pic: fishPic, g: 'water', fact: '물고기는 아가미로 물속에서 숨을 쉬어. 지느러미로 헤엄쳐.', x: 21, y: 86, s: 7, when: 'eve' },
]
const byId = (id: string) => THINGS.find((t) => t.id === id)!
/** 받침이 붙는 말인가 (은/는, 와/과 고르기) */
const jong = (w: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0 }
const eun = (w: string) => w + (jong(w) ? '은' : '는'), wa = (w: string) => w + (jong(w) ? '과' : '와')
export const compare = (a: Thing, b: Thing) => a.g === b.g ? `${wa(b.ko)} ${a.ko}, 둘 다 ${GROUP[a.g][1]}!` : `${eun(b.ko)} ${GROUP[b.g][0]}, ${eun(a.ko)} ${GROUP[a.g][1]}.`
const Pic = ({ t }: { t: Thing }) => typeof t.pic === 'string' ? <img src={t.pic} alt="" draggable={false} /> : <>{t.pic}</>

export default function Field({ back }: { back: () => void }) {
  const field = useGame((g) => g.s.field ?? [])
  const [eve, setEve] = useState(false), [lens, setLens] = useState({ x: 86, y: 72 }), [near, setNear] = useState<string | null>(null), [show, setShow] = useState<string | null>(null)
  const [book, setBook] = useState(false), [party, setParty] = useState(0), [flash, setFlash] = useState(0), [hint, setHint] = useState<string | null>(null), [seen, setSeen] = useState<string[]>([])
  const dwell = useRef<{ id: string | null; t: number }>({ id: null, t: 0 }), grab = useRef<{ dx: number; dy: number } | null>(null), timers = useRef<number[]>([]), idle = useRef(0)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  const here = THINGS.filter((t) => t.when === 'both' || t.when === (eve ? 'eve' : 'day'))
  useEffect(() => {
    later(() => say('돋보기를 끌어서 정원을 살펴보자! 작은 친구들이 숨어 있어.', "Let's look around the garden with the magnifier!", () => sayEnMore('Look at the tree.')), 400)
    return () => { timers.current.forEach(clearTimeout); clearTimeout(dwell.current.t); clearTimeout(idle.current) }
  }, [])
  // 한참 가만히 있으면 아직 안 본 것 하나가 살짝 반짝인다 (말 없이)
  const poke = () => { clearTimeout(idle.current); setHint(null); idle.current = window.setTimeout(() => { const t = THINGS.find((x) => (x.when === 'both' || x.when === (eve ? 'eve' : 'day')) && !seen.includes(x.id)); if (t) setHint(t.id) }, 9000) }
  useEffect(poke, [eve, seen.length])

  /** 살펴보기: 크게 보여 주고 특징 하나를 말한다 */
  const look = (id: string) => {
    const t = byId(id); setShow(id); setNear(null); sfx.twinkle(); poke()
    if (!seen.includes(id)) setSeen((s) => [...s, id])
    say(`${t.ko}! ${t.fact}`, `A ${t.en}!`, () => sayEnMore(id === 'leaf' ? 'A leaf.' : `I see a ${t.en}.`))
  }
  const keep = () => {
    const t = byId(show!)
    if (field.includes(t.id)) { sfx.tap(); return say(`${eun(t.ko)} 벌써 도감에 있어!`, `The ${t.en} is in the book!`) }
    const prev = field.length ? byId(field[field.length - 1]) : null
    sfx.snap(); setFlash((k) => k + 1); edit((s) => { s.field = [...(s.field ?? []), t.id] })
    const all = field.length + 1 === THINGS.length
    if (all) { later(() => { setParty((k) => k + 1); sfx.yay() }, 600) }
    say(`찰칵! ${t.ko}${jong(t.ko) ? '을' : '를'} 도감에 넣었어.` + (prev ? ' ' + compare(t, prev) : '') + (all ? ' 도감이 가득 찼어!' : ''), `The ${t.en} is in the book!`)
  }

  // ---- 돋보기 끌기 (화면 % 자리)
  const pct = (e: { clientX: number; clientY: number }) => ({ x: (e.clientX / innerWidth) * 100, y: (e.clientY / innerHeight) * 100 })
  const nearest = (x: number, y: number) => {
    const r = (Math.min(innerWidth, innerHeight) * 0.09), px = (x * innerWidth) / 100, py = (y * innerHeight) / 100
    let best: Thing | null = null, d0 = r
    for (const t of here) { const d = Math.hypot((t.x * innerWidth) / 100 - px, (t.y * innerHeight) / 100 - py); if (d < d0) { d0 = d; best = t } }
    return best?.id ?? null
  }
  const lensDown = (e: RPE) => { e.currentTarget.setPointerCapture(e.pointerId); const p = pct(e); grab.current = { dx: lens.x - p.x, dy: lens.y - p.y }; sfx.pick(); poke() }
  const lensMove = (e: RPE) => {
    const g = grab.current; if (!g || show || book) return
    const p = pct(e), x = Math.max(3, Math.min(97, p.x + g.dx)), y = Math.max(14, Math.min(97, p.y + g.dy)); setLens({ x, y })
    const id = nearest(x, y)
    if (id === dwell.current.id) return
    clearTimeout(dwell.current.t); dwell.current = { id, t: 0 }; setNear(id)
    if (id) dwell.current.t = window.setTimeout(() => { if (dwell.current.id === id && grab.current) look(id) }, 550)
  }
  const lensUp = () => { grab.current = null; clearTimeout(dwell.current.t); dwell.current = { id: null, t: 0 }; setNear(null) }
  /** 톡 눌러도: 돋보기가 날아가서 살펴본다 */
  const tapThing = (t: Thing) => { if (show || book) return; setLens({ x: t.x, y: t.y }); setNear(t.id); later(() => look(t.id), 450) }
  // 낮·저녁 말은 '오늘 이 정원에서 본 것'으로 한다 (그 동물이 늘 그렇다는 규칙처럼 들리지 않게)
  const toggleTime = () => { const e = !eve; setEve(e); setShow(null); sfx[e ? 'pop' : 'twinkle'](); say(e ? '해가 졌어. 오늘 저녁 이 정원에는 누가 나와 있을까?' : '아침이야! 오늘 낮 이 정원에는 누가 있을까?', e ? "It's evening. Who is in this garden now?" : "It's daytime! Who is in this garden now?") }
  const shown = show ? byId(show) : null

  if (import.meta.env.DEV) (window as unknown as { field: unknown }).field = { eve, show, near, book, seen: seen.length, lens }
  return <div className={`field ${eve ? 'eve' : ''}`}>
    <img className="fbg" src={bg} alt="" draggable={false} />
    <div className="fdusk" aria-hidden />
    <RoomBar back={back} />
    <Confetti k={party} />
    {/* 물건이 놓이는 자리: 연못, 새가 앉는 말뚝, 달팽이 돌, 새싹 흙 */}
    <svg className="fprop" style={{ left: '3%', top: '72%', width: '27%', height: '22%' }} viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden><ellipse cx="50" cy="25" rx="48" ry="22" fill="#9fd4ef" /><ellipse cx="50" cy="25" rx="40" ry="16" fill="#7cc6ec" /><path d="M24 22q8-4 16 0M58 30q8-4 16 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>
    <div className="fprop fpost" style={{ left: '44%', top: '51%' }} aria-hidden />
    <div className="fprop fstone" style={{ left: '53%', top: '74%' }} aria-hidden />
    {THINGS.map((t) => { const on = here.includes(t); return <button key={t.id} type="button" className={`fthing ${on ? '' : 'gone'} ${near === t.id ? 'near' : ''} ${hint === t.id ? 'hint' : ''} ${t.g === 'water' ? 'under' : ''} ${field.includes(t.id) ? 'kept' : ''}`} tabIndex={on ? 0 : -1} aria-hidden={!on}
      style={{ left: t.x + '%', top: t.y + '%', '--s': t.s + 'vmin' } as CSSProperties} aria-label={t.ko + ' 살펴보기'} onClick={() => on && tapThing(t)}><Pic t={t} /></button> })}
    <div className={`flens ${near ? 'on' : ''}`} style={{ left: lens.x + '%', top: lens.y + '%' }} role="button" aria-label="돋보기" onPointerDown={lensDown} onPointerMove={lensMove} onPointerUp={lensUp} onPointerCancel={lensUp}>
      <svg viewBox="0 0 100 100" aria-hidden><path d="M68 68l24 24" stroke="#c98d52" strokeWidth="12" strokeLinecap="round" /><circle cx="42" cy="42" r="34" fill="#dff3ff55" stroke="#ffb45c" strokeWidth="8" /><path d="M24 30q6-10 16-12" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /></svg>
    </div>
    <div className="fside">
      <Btn label={eve ? '낮으로 바꾸기' : '저녁으로 바꾸기'} className="ftime" onTap={toggleTime}>{eve ? <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="13" fill="#ffd166" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M32 12V5" stroke="#ffc233" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45} 32 32)`} />)}</svg> : <svg viewBox="0 0 64 64"><path d="M40 8a24 24 0 1 0 16 38A20 20 0 0 1 40 8z" fill="#ffd98a" /><circle cx="18" cy="14" r="2.5" fill="#ffe7a8" /><circle cx="52" cy="20" r="2" fill="#ffe7a8" /></svg>}</Btn>
      <Btn label="관찰 도감" className={`fbookb ${flash ? 'fgot' : ''}`} onTap={() => { sfx.pop(); setBook(true); setShow(null); say(field.length ? `도감에 ${field.length}가지가 있어! 누르면 다시 들려줄게.` : '아직 비어 있어. 돋보기로 찾아서 사진을 찍어 봐!', field.length ? `${field.length} in the book!` : 'The book is empty.') }}>
        <svg viewBox="0 0 64 64"><path d="M8 14c8-4 16-4 24 2v38c-8-6-16-6-24-2z" fill="#a8e0c8" /><path d="M56 14c-8-4-16-4-24 2v38c8-6 16-6 24-2z" fill="#8fd0b4" /><circle cx="20" cy="30" r="5" fill="#ff8fb1" /><path d="M42 26c-4 0-6 4-4 8 2-2 6-2 8 0 2-4 0-8-4-8z" fill="#6fc274" /></svg>
        <i key={flash}>{field.length}</i>
      </Btn>
    </div>
    {flash > 0 && <div className="fflash" key={flash} aria-hidden />}
    {shown && <div className="fzoom" key={shown.id}>
      <div className="fcard"><div className="fbig"><Pic t={shown} /></div>
        <div className="frow">
          <Btn label="닫기" className="fclose" onTap={() => { sfx.pop(); setShow(null) }}><BackIcon /></Btn>
          <Btn label="사진 찍어 도감에 넣기" className={`fsnap ${field.includes(shown.id) ? '' : 'call'}`} onTap={keep}><CameraIcon /></Btn>
        </div>
      </div>
    </div>}
    {book && <div className="fzoom">
      <div className="fcard fbook">
        <div className="fslots">{THINGS.map((t) => { const has = field.includes(t.id); return has
          ? <Btn key={t.id} label={t.ko} className="fslot has" onTap={() => say(`${t.ko}! ${t.fact}`, `A ${t.en}!`)}><Pic t={t} /></Btn>
          : <span key={t.id} className="fslot" aria-hidden /> })}</div>
        <div className="frow"><Btn label="닫기" className="fclose" onTap={() => { sfx.pop(); setBook(false) }}><BackIcon /></Btn></div>
      </div>
    </div>}
  </div>
}
