import { useEffect, useRef, useState, type ComponentType } from 'react'
import { award, edit, go, takeEntry, uid, upsert, useGame } from '../core/store'
import type { Dish } from '../core/types'
import { Btn, Confetti, RoomBar, Hand, HomeIcon } from '../core/ui'
import { say, sayEn, named, talking } from '../core/voice'
import { sfx } from '../core/sfx'
import { DollArt, type Mood } from '../doll/Doll'
import { DishArt, DishSvg, TOP } from './food'
import { RECIPES } from './recipes'
import { STEPS, WITH_TRAY, type StepProps } from './steps'
import type { Step } from './recipes'
import Guest, { GuestCardArt } from './Guest'
import Share, { ShareCardArt } from './Share'
import Smoothie, { SmoothieCardArt } from './Smoothie'
import Bread, { BreadCardArt } from './Bread'
import Cafe, { CafeCardArt } from './Cafe'
import Count, { CountCardArt } from './Count'
import './serve.css'

const at = (list: [string, number, number, string?][]) => list.map(([k, x, y, c]) => ({ k, x, y, c }))
/** 메뉴판에 보여 줄 본보기 (이대로 만들 필요는 없다) */
const SAMPLE: Record<string, Partial<Dish>> = {
  cake: { colors: { cream: 'pink' }, toppings: at([['berry', 130, 160], ['berry', 200, 146], ['berry', 270, 160], ['berry', 165, 184], ['berry', 235, 184]]) },
  rainbow: { colors: { cream: 'white' }, toppings: at([['star', 140, 164, 'butter'], ['heart', 200, 150, 'pink'], ['star', 260, 164, 'sky'], ['sprinkle', 200, 184]]) },
  cupcake: { colors: { cream: 'lavender' }, toppings: at([['berry', 200, 94], ['sprinkle', 180, 160], ['sprinkle', 226, 190]]) },
  cookie: { layers: ['bear', 'cat', 'bunny', 'star', 'heart'], colors: {}, toppings: at([['eye', 96, 190], ['eye', 124, 190], ['eye', 186, 170], ['eye', 214, 170], ['eye', 277, 196], ['eye', 303, 196]]) },
  pizza: { colors: { sauce: 'red', melt: '1' }, toppings: at([['tomato', 140, 180], ['mushroom', 220, 170], ['ham', 270, 230], ['corn', 180, 240], ['onion', 130, 250], ['tomato', 225, 282]]) },
  burger: { layers: ['patty', 'cheese', 'tomato', 'lettuce'] }, sandwich: { layers: ['ham', 'cheese', 'cucumber', 'lettuce', 'eggy'] }, gimbap: { layers: ['carrot', 'cucumber', 'ham', 'eggy'] },
  riceball: { toppings: at([['eye', 174, 190], ['eye', 226, 190], ['smile', 200, 208]]) }, tteok: { colors: { soup: 'red' }, toppings: at([['eggy', 150, 196], ['onion', 240, 206]]) }, eggroll: { toppings: at([['onion', 200, 276]]) },
  juice: { colors: { juice: 'peach' }, toppings: at([['straw', 236, 70, 'pink'], ['orange', 136, 94]]) }, parfait: { colors: { cream: 'pink' }, toppings: at([['berry', 200, 52], ['sprinkle', 156, 110]]) },
  free: { toppings: at([['fish', 160, 210], ['candy', 240, 190, 'mint'], ['star', 200, 260, 'butter'], ['eggy', 250, 250]]) },
}
const blank = (recipe: string): Dish => ({ id: uid(), recipe: RECIPES[recipe].art, colors: { ...RECIPES[recipe].start }, layers: [], toppings: [], lines: [], at: Date.now() })
const sample = (r: string): Dish => ({ ...blank(r), ...SAMPLE[r] })

const Wall = () => <svg className="bgart" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice"><rect x="-600" y="-600" width="2200" height="1800" fill="#fff0dc" />{Array.from({ length: 30 }, (_, i) => Array.from({ length: 8 }, (_, j) => <rect key={i + '.' + j} x={-600 + i * 76} y={-160 + j * 62} width="70" height="56" rx="10" fill={(i + j) % 2 ? '#ffe6cf' : '#ffebd6'} />))}<rect x="-600" y="330" width="2200" height="900" fill="#ffd2ab" /><rect x="-600" y="330" width="2200" height="20" fill="#f5be92" /></svg>

/** 단계 그림 표시 (글자 없이 몇 단계 남았는지) */
const Dots = ({ n, i }: { n: number; i: number }) => <div className="prog" aria-label={`${n}단계 중 ${i + 1}`}>{Array.from({ length: n }, (_, k) => <i key={k} className={k < i ? 'ok' : k === i ? 'now' : ''} />)}</div>

/** 영어 모험 3단계 1·2일, 5단계 10일에서 놀러 오면: 내 마음대로 요리에 그날 과일·채소를 올릴 때마다 영어로 한 번, 셋 다 올리면 이어서 말한다 */
const EN_TOP: Record<string, { ko: string; en: string; items: Record<string, string>; all: string }> = {
  'en:L03D01': { ko: '영어 모험에서 만난 과일이야! 내 마음대로 요리에 딸기, 바나나, 오렌지를 올려 봐.', en: 'Strawberry, banana, orange!', items: { berry: 'I want a strawberry!', banana: 'I want a banana!', orange: 'I want an orange!' }, all: 'Strawberry, banana, and orange! Yummy!' },
  'en:L05D10': { ko: '영어 모험에서 만난 모양이야! 내 마음대로 요리에 별, 하트, 꽃을 올려 봐.', en: 'Star, heart, flower!', items: { star: 'A star!', heart: 'A heart!', flower: 'A flower!' }, all: 'A star, a heart, and a flower! So pretty!' },
  'en:L03D02': { ko: '영어 모험에서 만난 채소야! 내 마음대로 요리에 당근, 토마토, 옥수수를 올려 봐.', en: 'Carrot, tomato, corn!', items: { carrot: 'I see a carrot!', tomato: 'I see a tomato!', corn: 'I see corn!' }, all: 'Carrot, tomato, and corn! Yummy!' },
}
/** 영어 모험 3단계 6일(cake·cookie·ice cream): 그 요리 카드가 반짝이고, 누르면 영어로 말한다 */
const EN_MENU: Record<string, { ko: string; en: string; items: Record<string, string> }> = {
  'en:L03D06': { ko: '영어 모험에서 만난 간식이야! 반짝이는 요리를 골라 봐.', en: 'Cake, cookies, ice cream!', items: { cake: 'A cake!', cookie: 'Cookies!', parfait: 'Ice cream!' } },
}
export default function Kitchen() {
  const s = useGame((g) => g.s), arg = useGame((g) => g.arg)
  // 집의 놀이 묶음에서 고른 놀이(entry)가 있으면 차림표를 건너뛰고 바로 연다. 모르는 값이면 차림표부터
  const [entry] = useState(() => useGame.getState().entry); useEffect(() => { takeEntry() }, [])
  const [pick, setPick] = useState<string | null>(() => (entry && RECIPES[entry] ? entry : null)), [i, setI] = useState(0), [dish, setDish] = useState<Dish | null>(() => (entry && RECIPES[entry] ? blank(entry) : null))
  const [served, setServed] = useState<Dish | null>(() => s.dishes.find((d) => d.id === arg) ?? null), [party, setParty] = useState(0)
  // 영어 모험 6일(one·two·three)에서 놀러 오면: 올리고 쌓는 것을 셋까지 영어로 센다. 다 만들어 먹을 때도 한 입씩 센다 (Serve)
  const en = arg === 'en:L01D06', seen = useRef(0)
  const top = EN_TOP[arg ?? ''], menu = EN_MENU[arg ?? ''], [tops, setTops] = useState<string[]>([]), [menus, setMenus] = useState<string[]>([])
  const guide = top ?? menu
  const [guest, setGuest] = useState(entry === 'guest') // 손님 과일 접시 (Guest.tsx)
  const [extra, setExtra] = useState<'share' | 'smoothie' | 'bread' | 'cafe' | 'count' | null>(() => (entry === 'share' || entry === 'smoothie' || entry === 'bread' || entry === 'cafe' || entry === 'count' ? entry : null)) // 간식 나누기 (Share.tsx) · 무지개 스무디 (Smoothie.tsx) · 반죽 빵 (Bread.tsx) · 작은 카페 (Cafe.tsx)
  useEffect(() => { if (entry && RECIPES[entry]) say(`${RECIPES[entry].name[0]}! 만들어 보자!`, `${RECIPES[entry].name[1]}!`); else if (!served && !guest && !extra) say(en ? '영어 모험에서 배운 수! 반짝이는 접시에 하나씩 올리면서 영어로 세어 보자.' : guide ? guide.ko : '무엇을 만들어 볼까? 골라 봐!', en ? "Let's count in English!" : guide ? guide.en : 'What shall we cook?') }, [])
  const many = dish ? (dish.toppings?.length ?? 0) + (dish.layers?.length ?? 0) : 0
  useEffect(() => {
    if (!en || !dish) { seen.current = 0; return }
    if (many > seen.current && seen.current < 3) { const k = Math.min(3, many), top = dish.toppings?.[dish.toppings.length - 1], nm = top && TOP[top.k] ? TOP[top.k].name[1].replace(/^(A|An) /, '') + '! ' : ''; sayEn(k === 3 ? nm + 'Three! One, two, three!' : nm + ['One!', 'Two!'][k - 1]) } // 요리 단계가 한 말(한국어일 수 있다) 위에 영어로 센다
    seen.current = Math.max(seen.current, many)
  }, [many, dish?.id])
  // 과일·채소 날: 방금 올린 것이 그날 낱말이고 처음이면 영어로 (요리 단계가 한 말 위에)
  const lastTop = dish?.toppings?.[dish.toppings.length - 1]?.k
  useEffect(() => {
    if (!top || !lastTop || !top.items[lastTop] || tops.includes(lastTop)) return
    const u = [...tops, lastTop]; setTops(u); sayEn(u.length === Object.keys(top.items).length ? top.items[lastTop] + ' ' + top.all : top.items[lastTop])
  }, [dish?.toppings?.length])
  if (import.meta.env.DEV) (window as unknown as { enCook: unknown }).enCook = { tops, menus }

  if (guest) return <Guest back={() => { setGuest(false); say('또 무엇을 만들까?', 'What next?') }} />
  if (extra) { const out = () => { setExtra(null); say('또 무엇을 만들까?', 'What next?') }; return extra === 'share' ? <Share back={out} /> : extra === 'bread' ? <Bread back={out} /> : extra === 'cafe' ? <Cafe back={out} /> : extra === 'count' ? <Count back={out} /> : <Smoothie back={out} /> }
  if (served) return <Serve dish={served} count={en} again={() => { setServed(null); setPick(null); setDish(null); say('또 무엇을 만들까?', 'What next?') }} k={party} />
  if (!pick || !dish) return <div className="room full"><Wall /><RoomBar />
    <div className="menu"><button className="card guestcard" aria-label="손님 과일 접시" onClick={() => { sfx.pop(); setGuest(true) }}><GuestCardArt /></button><button className="card guestcard" aria-label="간식 나누기" onClick={() => { sfx.pop(); setExtra('share') }}><ShareCardArt /></button><button className="card guestcard" aria-label="무지개 스무디" onClick={() => { sfx.pop(); setExtra('smoothie') }}><SmoothieCardArt /></button><button className="card guestcard" aria-label="반죽부터 피어나는 빵" onClick={() => { sfx.pop(); setExtra('bread') }}><BreadCardArt /></button><button className="card guestcard" aria-label="마을 작은 카페" onClick={() => { sfx.pop(); setExtra('cafe') }}><CafeCardArt /></button><button className="card guestcard" aria-label="도시락 세어 담기" onClick={() => { sfx.pop(); setExtra('count') }}><CountCardArt /></button>{Object.entries(RECIPES).map(([k, r]) => <button key={k} className={`card ${(en || top) && k === 'free' ? 'call' : ''} ${menu?.items[k] && !menus.includes(k) ? 'call' : ''}`} aria-label={r.name[0]} onClick={() => { sfx.pop(); if (menu?.items[k]) { setMenus((m) => (m.includes(k) ? m : [...m, k])); window.setTimeout(() => window.setTimeout(() => sayEn(menu.items[k]), talking()), 200) /* 요리 첫 단계의 안내가 끝난 뒤에 */ } else say(`${r.name[0]}! 만들어 보자!`, `${r.name[1]}!`); setPick(k); setI(0); setDish(blank(k)) }}><DishSvg d={sample(k)} /></button>)}
</div></div>

  const steps = RECIPES[pick].steps, step = steps[i], S = STEPS[step.t] as unknown as ComponentType<StepProps<Step['t']>>
  const done = () => {
    if (i + 1 < steps.length) return setI(i + 1)
    const d = { ...dish, at: Date.now() }
    edit((g) => { g.dishes = upsert(g.dishes, d) })
    const n = useGame.getState().s.dishes.length
    setParty((x) => x + 1); setServed(d); sfx.yay(); say(`우와! ${RECIPES[pick].name[0]} 완성! 같이 먹어 볼까?`, "Yummy! Let's eat!")
    setTimeout(() => award(n >= 5 ? 'chef' : 'cake'), 2600)
  }
  return <div data-step={step.t} data-i={i} className={`room ${WITH_TRAY.has(step.t) ? "" : "full"}`}>
    <Wall />
    <RoomBar back={() => { setPick(null); setDish(null) }}><Dots n={steps.length} i={i} /></RoomBar>
    <S key={i} step={step} dish={dish} set={(f) => setDish((d) => d && f(d))} done={done} />
  </div>
}

// ---------------------------------------------------------------- 피자 나누기 미리 보기 (v2 C04)
// 다 구운 피자를 두·세·네 조각 가운데 골라 손가락으로 쓱 그어 자른다. 저장한 피자는 그대로 두고 보기만 나눈다.
const PC = [200, 222] // 피자 가운데 (DishArt 자리)
const pt = (a: number, r: number) => [PC[0] + Math.cos((a * Math.PI) / 180) * r, PC[1] + Math.sin((a * Math.PI) / 180) * r * 0.82]
/** 조각 수마다: 한 번 그을 때 생기는 칼금(각도들), 조각 가장자리 각도 */
const CUTS: Record<number, { strokes: number[][]; edges: number[] }> = {
  2: { strokes: [[90, 270]], edges: [90, 270] },
  3: { strokes: [[270], [30], [150]], edges: [270, 30, 150] },
  4: { strokes: [[45, 225], [135, 315]], edges: [45, 135, 225, 315] },
}
/** 조각 하나의 자리 (가운데에서 바깥으로 넓게, 가장자리를 따라 30도마다 점) */
const wedge = (a: number, b: number) => { const e = b > a ? b : b + 360, ps = [PC]; for (let t = a; t < e; t += 30) ps.push(pt(t, 260)); ps.push(pt(e, 260)); return 'M' + ps.map((q) => q.join(' ')).join('L') + 'Z' }
const PIECE_KO = ['', '', '두', '세', '네']
/** 조각 고르기 단추 그림: 피자에 칼금, 아래에 점 */
const SliceIcon = ({ n }: { n: number }) => <svg viewBox="0 0 64 64"><circle cx="32" cy="28" r="22" fill="#f3c98d" /><circle cx="32" cy="28" r="17" fill="#e8574a" /><circle cx="32" cy="28" r="15" fill="#ffe08a" />{CUTS[n].edges.map((a) => <path key={a} d={`M32 28L${32 + Math.cos((a * Math.PI) / 180) * 23} ${28 + Math.sin((a * Math.PI) / 180) * 23}`} stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />)}{Array.from({ length: n }, (_, i) => <circle key={i} cx={32 + (i - (n - 1) / 2) * 10} cy="58" r="3.6" fill="#ff8fa8" />)}</svg>

// ---------------------------------------------------------------- 같이 먹기
const BITES = [[300, 150, 62], [96, 190, 60], [210, 300, 70], [250, 210, 80], [130, 260, 90], [200, 160, 130]]
function Serve({ dish, again, k, count }: { dish: Dish; again: () => void; k: number; count?: boolean }) {
  const s = useGame((g) => g.s), [who, setWho] = useState(s.doll), [n, setN] = useState(0), [mood, setMood] = useState<Mood>('open'), t = useRef(0)
  const d = s.dolls.find((x) => x.id === who) ?? s.dolls[0]
  // 피자 나누기: pieces 고른 조각 수(0 안 나눔), cuts 지금까지 그은 수, swipe 쓱 긋는 손가락
  const pizza = dish.recipe === 'pizza', [pieces, setPieces] = useState(0), [cuts, setCuts] = useState(0), swipe = useRef<{ x: number; y: number; at: number } | null>(null), lastSwipe = useRef(0)
  const need = pieces ? CUTS[pieces].strokes.length : 0, cutting = pieces > 0 && cuts < need, split = pieces > 0 && cuts >= need
  useEffect(() => () => clearTimeout(t.current), [])
  useEffect(() => { if (pizza) { const id = window.setTimeout(() => say('피자를 몇 조각으로 나눌까? 골라 봐! 그냥 먹어도 돼.', 'How many pieces?'), 2600); return () => clearTimeout(id) } }, [])
  const choose = (k: number) => { sfx.pop(); setPieces(k); setCuts(0); say(`${PIECE_KO[k]} 조각! 피자 위를 손가락으로 쓱 그어 봐.`, `${['', '', 'Two', 'Three', 'Four'][k]} pieces!`) }
  const cutOnce = () => {
    const c = cuts + 1; setCuts(c); sfx.cut()
    if (c >= need) window.setTimeout(() => { sfx.yay(); say(`${PIECE_KO[pieces]} 조각이 됐어! 한 조각씩 나눠 먹자.`, `${['', '', 'Two', 'Three', 'Four'][pieces]} pieces! Let's share.`) }, 350)
  }
  const down = (e: React.PointerEvent) => { if (cutting) swipe.current = { x: e.clientX, y: e.clientY, at: Date.now() } }
  const up = (e: React.PointerEvent) => { const w = swipe.current; swipe.current = null; if (!w || !cutting) return; if (Math.hypot(e.clientX - w.x, e.clientY - w.y) > 50) { lastSwipe.current = Date.now(); cutOnce() } }
  const eat = () => {
    if (Date.now() - lastSwipe.current < 400) return // 쓱 그은 손가락이 떨어질 때 눌린 것으로 치지 않는다
    if (cutting) return say('손가락으로 피자 위를 쓱 그어 봐!', 'Swipe to cut!')
    if (n >= BITES.length) return
    setN(n + 1); setMood('eat'); sfx.munch(); clearTimeout(t.current)
    if (count && n < 3) { sayEn(['One!', 'Two!', 'Three! Yummy!'][n]); t.current = window.setTimeout(() => setMood('joy'), 900); return } // 영어 모험 6일: 세 입까지 영어로 센다
    t.current = window.setTimeout(() => { setMood('joy'); if (n + 1 === BITES.length) { sfx.yay(); say('냠냠, 정말 맛있었어! 고마워!', 'Thank you! It was delicious!') } else if (n === 0) say('음! 맛있다!', 'Yum!') }, 900)
  }
  const next = () => { const i = s.dolls.findIndex((x) => x.id === d.id); const x = s.dolls[(i + 1) % s.dolls.length]; setWho(x.id); setN(0); setMood('open'); sfx.pop(); say(x.name ? `${named(x.name)}도 먹고 싶대!` : '나도 먹을래!', 'Me too!') }
  return <div className="room full"><Confetti k={k} />
    <svg className="serve" viewBox={innerWidth > innerHeight ? '0 160 1000 460' : '230 60 540 570'} preserveAspectRatio="xMidYMax meet">
      <rect x="-600" y="-600" width="2200" height="1800" fill="#ffe9c9" />{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={-560 + i * 92} cy={60 + (i % 3) * 110} r="12" fill="#ffdba8" />)}
      <path d="M-600 40Q-300 140 0 40 250 130 500 40 750 130 1000 40 1300 140 1600 40" fill="none" stroke="#fff" strokeWidth="5" />{Array.from({ length: 25 }, (_, i) => <path key={i} d={`M${-560 + i * 84} ${62 + Math.abs(Math.sin(i * 1.05)) * 24}h40l-20 46z`} fill={['#ff9fbc', '#9fd6f7', '#ffdf7e', '#9fe0c4'][i % 4]} />)}
      <g onClick={next} transform="translate(330 186) scale(.85)"><DollArt d={{ ...d, pose: mood === 'joy' && n >= BITES.length ? 'hooray' : 'stand' }} mood={mood} /></g>
      <path d="M-600 440H1600V1200H-600Z" fill="#fff" /><path d="M-600 440H1600V476H-600Z" fill="#ffd0dc" />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${-600 + i * 120} 476h120q-60 60-120 0z`} fill="#ffd0dc" />)}
      <g className="servedish" transform="translate(330 296) scale(.850)" onClick={eat} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { swipe.current = null }} style={{ cursor: 'pointer', touchAction: 'none' }}><defs><mask id="bites"><rect width="400" height="420" fill="#fff" />{BITES.slice(0, n).map(([x, y, r]) => <circle key={x + '.' + y} cx={x} cy={y} r={r} fill="#000" />)}</mask>
          {split && CUTS[pieces].edges.map((a, i, es) => <clipPath key={i} id={`slice${i}`}><path d={wedge(a, es[(i + 1) % es.length])} /></clipPath>)}</defs>
        <ellipse cx="200" cy="300" rx="170" ry="50" fill="#f2e9e2" />
        <g mask="url(#bites)">{split ? CUTS[pieces].edges.map((a, i, es) => { const b = es[(i + 1) % es.length], m = (a + (b > a ? b : b + 360)) / 2, [dx, dy] = pt(m, 14); return <g key={i} className="slice" style={{ ['--dx' as string]: `${dx - PC[0]}px`, ['--dy' as string]: `${dy - PC[1]}px` }}><g clipPath={`url(#slice${i})`}><DishArt d={dish} /></g></g> }) : <DishArt d={dish} />}</g>
        {cutting && CUTS[pieces].strokes.map((st, j) => st.map((a) => { const [x, y] = pt(a, 176); return <path key={j + '.' + a} className={j < cuts ? 'kcut' : 'kline'} d={`M${PC[0]} ${PC[1]}L${x} ${y}`} /> }))}
        <rect x="20" y="60" width="360" height="300" fill="#fff" opacity="0" /></g>
      {n === 0 && !cutting && <Hand x={510} y={470} d="tap" />}
      {cutting && <Hand x={470} y={430} d="right" />}
    </svg>
    <RoomBar />
    {pizza && n === 0 && <div className="cutpick">{[2, 3, 4].map((k) => <Btn key={k} label={`${PIECE_KO[k]} 조각`} className={pieces === k ? 'on' : ''} onTap={() => choose(k)}><SliceIcon n={k} /></Btn>)}</div>}
    <div className="side"><Btn label="잔치 열기" className="big" onTap={() => go('party', dish.id)}><PartyIcon /></Btn><Btn label="또 만들기" className="big" onTap={again}><PotIcon /></Btn><Btn label="집에 가기" className="big" onTap={() => go('home')}><HomeIcon /></Btn></div>
  </div>
}
export const PartyIcon = () => <svg viewBox="0 0 64 64"><path d="M14 56 26 22 44 42Z" fill="#ffc94d" stroke="#ffc94d" strokeWidth="5" strokeLinejoin="round" /><path d="M20 40 34 50M24 29 42 45" stroke="#ff9fbc" strokeWidth="5" /><circle cx="46" cy="16" r="5" fill="#9fd6f7" /><circle cx="54" cy="30" r="4" fill="#ff9fbc" /><circle cx="34" cy="10" r="4" fill="#9fe0c4" /><path d="M36 22q8-4 6-12M44 30q8 0 12-8" stroke="#c9b3f2" strokeWidth="4" fill="none" strokeLinecap="round" /></svg>
const PotIcon = () => <svg viewBox="0 0 64 64"><path d="M12 28H52V44Q52 56 40 56H24Q12 56 12 44Z" fill="#ff9d94" /><rect x="4" y="32" width="12" height="7" rx="3.500" fill="#f27a70" /><rect x="48" y="32" width="12" height="7" rx="3.500" fill="#f27a70" /><rect x="9" y="20" width="46" height="9" rx="4.500" fill="#ffc5be" /><circle cx="32" cy="15" r="5" fill="#f27a70" /></svg>
