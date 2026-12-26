// 반죽부터 피어나는 빵 (기획 C02): 재료를 그릇에 넣고(끌거나 톡, 넣는 차례는 마음대로) → 그릇을 빙글빙글 문질러 섞고
// → 반죽 모양을 고르고 → 반죽 판을 오븐에 넣어 단추를 누르면 빵이 부풀어 구워진다 → 위에 얹어 꾸미고 → 칼로 쓱 그어 잘라 친구들과 나눠 먹는다.
// 처음 판은 네 단계를 차례로 안내하고(다음 그림이 반짝인다), 둘째 판부터는 레시피 그림 여섯 장을 보고 아이가 다음 단계를 고른다.
// 아직 할 수 없는 단계를 고르면 꾸중 없이 "먼저 ○○ 해 볼까?" 하고 그 그림을 반짝여 준다. 진짜 오븐은 어른이 쓴다고 말해 준다.
import { useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { Btn, CheckIcon, Confetti, DragCard, NextIcon, RoomBar, svgPoint } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-kitchen-bg.webp'
import bowlPic from '../english/word/bowl.webp'
import ovenPic from '../english/word/oven.webp'
import eggPic from '../english/word/egg.webp'
import milkPic from '../english/word/milk.webp'
import berryPic from '../english/word/strawberry.webp'
import platePic from '../english/word/plate.webp'
import girlHi from '../english/scene/friend-hello.webp'
import catPic from '../english/scene/picnic-cat.webp'
import { jo } from '../think/art'
import './bread.css'

type St = 'put' | 'mix' | 'knead' | 'shape' | 'rest' | 'oven'
const PLANS: St[][] = [['put', 'mix', 'shape', 'oven'], ['put', 'mix', 'knead', 'shape', 'rest', 'oven']]
const STEP: Record<St, { ko: string; intro: [string, string] }> = {
  put: { ko: '재료 넣기', intro: ['재료를 그릇에 넣어 줘. 넣는 차례는 마음대로야!', 'Put everything in the bowl.'] },
  mix: { ko: '섞기', intro: ['그릇을 빙글빙글 문질러 섞어 볼까?', 'Stir round and round!'] },
  knead: { ko: '주무르기', intro: ['반죽을 꾹꾹 눌러 주물러 보자!', 'Press the dough!'] },
  shape: { ko: '모양 만들기', intro: ['어떤 모양 빵을 만들까? 틀을 골라 봐.', 'What shape will it be?'] },
  rest: { ko: '쉬게 하기', intro: ['반죽이 쉬면 몽글몽글 부풀어. 보자기를 덮어 줄까?', 'Let the dough rest.'] },
  oven: { ko: '굽기', intro: ['반죽 판을 오븐에 넣어 줘. 진짜 오븐은 뜨거우니까 어른이 해 줘요.', 'Put it in the oven.'] },
}
type Ing = 'flour' | 'egg' | 'milk' | 'butter'
const ING: Record<Ing, { ko: string; en: string }> = { flour: { ko: '밀가루', en: 'Flour' }, egg: { ko: '달걀', en: 'An egg' }, milk: { ko: '우유', en: 'Milk' }, butter: { ko: '버터', en: 'Butter' } }
const INGS: Ing[][] = [['flour', 'egg', 'milk'], ['flour', 'egg', 'milk', 'butter']]
type Shape = 'round' | 'heart' | 'star' | 'bear'
const circ = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
const star = () => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 50 : 104; return `${i ? 'L' : 'M'}${(150 + Math.cos(a) * r).toFixed(1)} ${(128 + Math.sin(a) * r).toFixed(1)}` }).join('') + 'z'
/** 빵 모양 (300×240 안, 가운데 150,120) */
const SHAPE: Record<Shape, { ko: string; d: string }> = {
  round: { ko: '동그라미', d: 'M40 130c0-50 50-80 110-80s110 30 110 80-50 70-110 70S40 180 40 130z' },
  heart: { ko: '하트', d: 'M150 204C62 150 40 104 66 72c22-26 62-22 84 8 22-30 62-34 84-8 26 32 4 78-84 132z' },
  star: { ko: '별', d: star() },
  bear: { ko: '곰돌이', d: circ(150, 138, 78) + circ(88, 70, 32) + circ(212, 70, 32) },
}
const SHAPES = Object.keys(SHAPE) as Shape[]
const LUMP = 'M78 150c0-36 32-56 72-56s72 20 72 56-32 46-72 46-72-10-72-46z'
type Top = 'seed' | 'choco' | 'berry' | 'sugar'
const TOPS: Record<Top, string> = { seed: '깨', choco: '초코칩', berry: '딸기', sugar: '설탕 별' }
const TOPK = Object.keys(TOPS) as Top[]
const DOUGH = '#f6e2b4', BAKED = '#dc9a52'
const BX = 80, BY = 46, BS = 0.8 // 도마 위 빵 자리
type View = 'bowl' | 'board' | 'oven' | 'deco' | 'cut' | 'party'

export default function Bread({ back }: { back: () => void }) {
  const [n, setN] = useState(0)
  if (import.meta.env.DEV) (window as unknown as { breadRound: unknown }).breadRound = setN // 시험이 둘째 판으로 바로 가게
  return <Play key={n} lv={n > 0 ? 1 : 0} again={() => setN((x) => x + 1)} back={back} />
}

function Play({ lv, again, back }: { lv: number; again: () => void; back: () => void }) {
  const plan = PLANS[lv], ings = INGS[lv]
  const [done, setDone] = useState<St[]>([]), [cur, setCur] = useState<St | null>(lv ? null : 'put'), [hint, setHint] = useState<St | null>(null)
  const [jar, setJar] = useState<Ing[]>([]), [mix, setMix] = useState(0), [press, setPress] = useState(0), [squish, setSquish] = useState(0)
  const [shape, setShape] = useState<Shape | null>(null), [cover, setCover] = useState<'no' | 'on' | 'up'>('no'), [inOven, setInOven] = useState(false), [bake, setBake] = useState<'no' | 'on' | 'yes'>('no')
  const [after, setAfter] = useState<'deco' | 'cut' | 'party' | null>(null), [tool, setTool] = useState<Top>('seed'), [tops, setTops] = useState<{ k: Top; x: number; y: number }[]>([]), [cuts, setCuts] = useState<number[]>([]), [party, setParty] = useState(0)
  const timers = useRef<number[]>([]), last = useRef<[number, number] | null>(null), spun = useRef(0), tick = useRef(0), bowlBox = useRef<HTMLDivElement>(null), ovenBox = useRef<HTMLDivElement>(null)
  const breadSvg = useRef<SVGSVGElement>(null), swipe = useRef<{ x: number; y: number; t: number } | null>(null), taps = useRef(0)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    later(() => lv ? say('이번에는 레시피 그림을 보고 해 보자! 무엇부터 할까? 그림을 눌러 봐.', "Look at the recipe. What's first?")
      : say('말랑말랑 빵을 만들자! ' + STEP.put.intro[0], "Let's bake bread! " + STEP.put.intro[1]), 500)
  }, [])

  const begin = (st: St) => { setCur(st); setHint(null); say(STEP[st].intro[0], STEP[st].intro[1]) }
  const finish = (st: St) => {
    const d = [...done, st]; setDone(d); setCur(null)
    if (st === 'oven') return
    const nx = plan[d.length]
    if (!lv) later(() => begin(nx), 1300)
    else later(() => say('잘했어! 다음은 무엇을 할까? 레시피 그림을 골라 봐.', 'What comes next?'), 1100)
  }
  // 레시피 그림 누르기: 할 수 있는 단계면 시작, 앞 단계가 남았으면 그 그림을 반짝여 알려 준다
  const choose = (st: St) => {
    if (after || bake === 'on') return
    if (done.includes(st)) { sfx.tap(); return say(`${jo(STEP[st].ko, '은', '는')} 벌써 했어!`, 'Done already!') }
    if (cur === st) return say(STEP[st].intro[0], STEP[st].intro[1])
    if (cur) { sfx.tap(); return say(`지금은 ${jo(STEP[cur].ko, '을', '를')} 하는 중이야. 이것부터 끝내 볼까?`, "Let's finish this first.") }
    const need = plan.slice(0, plan.indexOf(st)).find((x) => !done.includes(x)) // 아직 안 한 가장 앞 단계
    if (need && !done.includes(need)) {
      sfx.tap(); setHint(need)
      return say(`${jo(STEP[st].ko, '을', '를')} 하려면 먼저 ${jo(STEP[need].ko, '을', '를')} 해야 해. 반짝이는 그림을 볼까?`, `First, ${STEP[need].intro[1].toLowerCase()}`)
    }
    sfx.pop(); begin(st)
  }

  // 재료 넣기
  const overBox = (b: HTMLDivElement | null, e: { clientX: number; clientY: number }) => { const r = b?.getBoundingClientRect(); return !!r && e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 40 && e.clientY < r.bottom + 30 }
  const add = (f: Ing) => {
    if (cur !== 'put') return
    if (jar.includes(f)) { sfx.tap(); return say(`${jo(ING[f].ko, '은', '는')} 벌써 넣었어!`, 'Already in!') }
    const j = [...jar, f]; setJar(j); sfx.put(); say(ING[f].ko + '!', ING[f].en + '!')
    if (j.length === ings.length) later(() => { sfx.ding(); finish('put') }, 700)
  }
  // 섞기: 그릇 위를 문지른 만큼 섞인다
  const rub = (e: RPE) => {
    if (cur !== 'mix') return
    const p: [number, number] = [e.clientX, e.clientY], q = last.current; last.current = p
    if (!q) return
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 2) return
    const s0 = spun.current, t = Math.min(100, s0 + d / 14); spun.current = t; setMix(t)
    if (performance.now() - tick.current > 140) { tick.current = performance.now(); sfx.rub(1 + t / 100) }
    if (t >= 100 && s0 < 100) later(() => { sfx.yay(); say('말랑말랑 반죽이 됐어!', "It's dough now!"); finish('mix') }, 60)
  }
  // 주무르기: 반죽을 꾹 누를 때마다 납작해졌다 돌아온다 (다섯 번)
  const knead = () => {
    if (cur !== 'knead') return
    const k = press + 1; setPress(k); setSquish((x) => x + 1); sfx.squeak()
    if (k < 5) say(['꾹!', '꾹꾹!', '조물조물!', '한 번 더!'][k - 1], ['Press!', 'Press, press!', 'Squish!', 'One more!'][k - 1])
    else { say('반죽이 아주 부드러워졌어!', 'So soft!'); later(() => finish('knead'), 600) }
  }
  const pickShape = (sh: Shape) => { if (cur !== 'shape') return; setShape(sh); sfx.pop(); say(`${SHAPE[sh].ko} 빵! 다 됐으면 반짝이는 단추를 눌러 줘.`, `A ${sh} bread!`) }
  // 쉬게 하기: 보자기를 덮으면 반죽이 부푼다
  const rest = () => {
    if (cur !== 'rest' || cover !== 'no') return
    setCover('on'); sfx.swish(); say('쉿, 반죽이 쉬고 있어. 몽글몽글…', 'Shh… it is growing.')
    later(() => { setCover('up'); sfx.twinkle(); say('우와, 반죽이 부풀었어!', 'It grew!'); later(() => finish('rest'), 900) }, 2600)
  }
  // 굽기: 반죽 판을 오븐에 넣고 단추를 누른다
  const putIn = () => { if (cur !== 'oven' || inOven) return; setInOven(true); sfx.put(); say('오븐에 쏙! 이제 단추를 눌러 볼까?', 'Now push the button!') }
  const bakeIt = () => {
    if (!inOven || bake !== 'no') return
    setBake('on'); sfx.snap(); say('오븐이 따뜻해진다. 빵아, 부풀어라!', 'Bake, bake!')
    later(() => { setBake('yes'); sfx.ding(); say('띵! 빵이 다 구워졌어! 어른이 꺼내 주었어.', 'Ding! The bread is ready!'); finish('oven') }, 3200)
    later(() => { setAfter('deco'); say('빵 위에 무엇을 얹을까? 고르고 빵을 톡 눌러 봐.', 'Decorate your bread!') }, 5000)
  }
  // 꾸미기
  const place = (e: { clientX: number; clientY: number }, k: Top = tool) => {
    const svg = breadSvg.current; if (!svg || after !== 'deco') return
    const p = svgPoint(svg, e), x = (p.x - BX) / BS, y = (p.y - BY) / BS // 빵 그림은 400×300 안에서 (BX,BY)부터 BS배
    if (x < 30 || x > 270 || y < 20 || y > 220) { sfx.tap(); return say('빵 위에 얹어 줘!', 'Put it on the bread!') }
    if (tops.length >= 40) return say('빵이 꽉 찼어! 반짝이는 단추를 눌러 봐.', 'So full!')
    setTops((t) => [...t, { k, x, y }]); sfx.pop()
  }
  // 자르기: 빵 위를 위에서 아래로 쓱 긋는다. 톡 누르기만 해도 두 번째부터는 그 자리를 잘라 준다
  const cutAt = (x: number) => {
    if (cuts.length >= 3 || cuts.some((c) => Math.abs(c - x) < 30)) return
    const c = [...cuts, Math.max(70, Math.min(230, x))].sort((a, b) => a - b); setCuts(c); sfx.cut()
    say(c.length === 1 ? '싹둑! 두 조각이 됐어. 더 자를까?' : `싹둑! ${['', '', '세', '네'][c.length]} 조각!`, 'Cut!')
  }
  const swipeEnd = (e: { clientX: number; clientY: number }) => {
    const s = swipe.current, svg = breadSvg.current; swipe.current = null
    if (!s || !svg || after !== 'cut') return
    const a = svgPoint(svg, { clientX: s.x, clientY: s.y }), b = svgPoint(svg, e)
    if (Math.abs(b.y - a.y) > 60) return cutAt(((a.x + b.x) / 2 - BX) / BS)
    taps.current += 1
    if (taps.current >= 2) cutAt((b.x - BX) / BS)
    else say('칼로 위에서 아래로 쓱 그어 봐!', 'Swipe down to cut!')
  }
  const toParty = () => { setAfter('party'); setParty((p) => p + 1); sfx.yay(); say(`친구들이랑 나눠 먹자! ${shape ? SHAPE[shape].ko + ' 빵' : '빵'}, 정말 맛있대. 고마워!`, 'Thank you! Yummy bread!') }

  const view: View = after ?? (cur === 'oven' || bake !== 'no' ? 'oven' : done.includes('mix') ? 'board' : 'bowl')
  const grown = cover === 'up' || !plan.includes('rest') ? 1 : cover === 'on' ? 1 : 0.86
  if (import.meta.env.DEV) (window as unknown as { bread: unknown }).bread = { lv, cur, done, jar, mix, press, shape, cover, inOven, bake, after, view, tops: tops.length, cuts: cuts.length }

  const doughD = shape ? SHAPE[shape].d : LUMP
  const calls = (st: St) => hint === st || (!lv && plan[done.length] === st && cur !== st && !after)
  return <div className="room full bread">
    <img className="bbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back} />
    {view !== 'party' && <div className={`bsteps ${lv ? 'six' : ''}`}>{plan.map((st, i) => <Btn key={st} label={`${i + 1}. ${STEP[st].ko}`} on={cur === st} className={`bstep ${done.includes(st) ? 'did' : ''} ${calls(st) ? 'call' : ''}`} onTap={() => choose(st)}><StepIcon st={st} />{done.includes(st) && <i className="bdid"><CheckIcon /></i>}</Btn>)}</div>}

    {view === 'bowl' && <div className="bwork bbowl" ref={bowlBox} role="button" aria-label="그릇 문질러 섞기" onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); last.current = [e.clientX, e.clientY] }} onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') rub(e) }} onPointerUp={() => { last.current = null }}>
      <svg viewBox="0 0 320 320" className="bin" aria-hidden>
        <clipPath id="bmouth"><path d="M30 118a130 50 0 0 0 260 0V40H30z" /></clipPath>
        <g clipPath="url(#bmouth)">
          {mix < 100 ? <g className="bswirl" style={{ transform: `rotate(${mix * 7}deg)`, transformOrigin: '160px 110px' }}>
            {jar.map((f) => <g key={f} className="bdrop" opacity={1 - mix / 140}>{f === 'flour' ? <path d="M90 120q30-56 70-50 40-6 70 50z" fill="#fffdf6" /> : f === 'egg' ? <g><ellipse cx="200" cy="108" rx="30" ry="16" fill="#fff" /><circle cx="200" cy="106" r="12" fill="#ffc83d" /></g> : f === 'milk' ? <ellipse cx="128" cy="116" rx="48" ry="14" fill="#f4f8ff" /> : <rect x="150" y="84" width="40" height="26" rx="6" fill="#ffe27a" />}</g>)}
            {mix > 0 && <path d="M100 118q60-50 120 0" fill="none" stroke={DOUGH} strokeWidth={10 + mix / 4} strokeLinecap="round" opacity={mix / 100} />}
          </g> : <path d="M98 122c0-30 28-48 62-48s62 18 62 48z" fill={DOUGH} className="bpop" />}
        </g>
      </svg>
      <img className="bimg" src={bowlPic} alt="" draggable={false} />
      {cur === 'mix' && <svg className="bring" viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="44" fill="none" stroke="#fff6" strokeWidth="7" /><circle cx="50" cy="50" r="44" fill="none" stroke="#ffd166" strokeWidth="7" strokeDasharray={`${(mix / 100) * 276} 276`} transform="rotate(-90 50 50)" strokeLinecap="round" /></svg>}
      {cur === 'mix' && mix === 0 && <span className="bhint" aria-hidden><svg viewBox="0 0 100 100"><path d="M78 50a28 28 0 1 1-8-20" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><path d="M76 16l-2 18-17-5z" fill="#fff" /></svg></span>}
    </div>}

    {(view === 'board' || view === 'deco' || view === 'cut') && <div className="bwork bboard">
      <svg viewBox="0 0 400 300" ref={breadSvg} className={view === 'cut' ? 'bknife' : ''}
        onPointerDown={(e) => { if (view === 'cut') { (e.target as Element).setPointerCapture?.(e.pointerId); swipe.current = { x: e.clientX, y: e.clientY, t: performance.now() } } }}
        onPointerUp={(e) => { if (view === 'cut') swipeEnd(e); else if (view === 'deco') place(e) }}>
        <rect x="14" y="180" width="372" height="108" rx="40" fill="#e4b47c" /><rect x="14" y="180" width="372" height="22" rx="11" fill="#efc896" /><circle cx="360" cy="234" r="9" fill="#c9915a" />
        {view === 'board' && <g style={{ transform: `translate(200px, ${cover === 'on' ? 150 : 140}px) scale(${0.72 * grown})`, transition: 'transform 2.4s ease-in-out' }}>
          <g className={squish ? 'bsq' + (squish % 2) : ''}><g transform="translate(-150 -120)"><path d={doughD} fill={DOUGH} stroke={DOUGH} strokeWidth="18" strokeLinejoin="round" /><path d="M110 92q40-20 80 0" fill="none" stroke="#fffaf0" strokeWidth="9" strokeLinecap="round" opacity=".7" /></g></g>
        </g>}
        {view === 'board' && cur === 'knead' && <rect x="100" y="40" width="200" height="200" fill="transparent" role="button" aria-label="반죽 꾹 누르기" onPointerDown={knead} />}
        {view === 'board' && cover !== 'no' && <g className={`bcloth ${cover}`}><path d="M70 214q-6-120 130-130 136 10 130 130z" fill="#ffb3c4" />{[[130, 150], [200, 120], [270, 150], [160, 190], [240, 190], [200, 165]].map(([x, y]) => <circle key={x * y} cx={x} cy={y} r="9" fill="#fff" opacity=".85" />)}<path d="M70 214q15 12 26 0t26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0" fill="none" stroke="#ff8fab" strokeWidth="6" strokeLinecap="round" /></g>}
        {view !== 'board' && <g transform={`translate(${BX} ${BY}) scale(${BS})`}><BreadArt shape={shape ?? 'round'} tops={tops} cuts={cuts} /></g>}
      </svg>
      {view === 'board' && cur === 'knead' && <span className="bpress" aria-hidden>{Array.from({ length: 5 }, (_, i) => <i key={i} className={i < press ? 'on' : ''} />)}</span>}
    </div>}

    {view === 'oven' && <div className="bwork boven" ref={ovenBox}>
      <img className="bimg" src={ovenPic} alt="" draggable={false} />
      <div className={`bglow ${bake}`} />
      {inOven && <svg className={`binside ${bake}`} viewBox="0 0 300 240" aria-hidden><path d={doughD} fill={bake !== 'no' ? BAKED : DOUGH} stroke={bake !== 'no' ? BAKED : DOUGH} strokeWidth="18" strokeLinejoin="round" /></svg>}
      {inOven && bake === 'no' && <Btn label="오븐 단추 누르기" className="go big bbake call" onTap={bakeIt}><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="20" fill="#fff" /><path d="M32 18v14l9 6" stroke="#ff8fab" strokeWidth="6" strokeLinecap="round" fill="none" /></svg></Btn>}
      {bake === 'on' && <svg className="bwait" viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="40" fill="#fff8" /><circle cx="50" cy="50" r="40" fill="none" stroke="#ffd166" strokeWidth="10" strokeDasharray="252" className="bfill" transform="rotate(-90 50 50)" /></svg>}
    </div>}

    {view === 'party' && <div className="bparty">
      <img className="bfriend" src={girlHi} alt="" draggable={false} />
      <div className="bplate"><img src={platePic} alt="" draggable={false} /><svg viewBox="0 0 300 240"><BreadArt shape={shape ?? 'round'} tops={tops} cuts={cuts} /></svg></div>
      <img className="bfriend cat" src={catPic} alt="" draggable={false} />
    </div>}

    {view === 'bowl' && cur === 'put' && <div className="tray btray">{ings.map((f) => <DragCard key={f} label={ING[f].ko} on={jar.includes(f)} art={<IngArt f={f} />} onTap={() => add(f)} onDrop={(e) => { if (overBox(bowlBox.current, e)) add(f); else { sfx.tap(); say('그릇에 넣어 봐!', 'Put it in the bowl!') } }} />)}</div>}
    {view === 'board' && cur === 'shape' && <div className="btray bshapes">{SHAPES.map((sh) => <Btn key={sh} label={SHAPE[sh].ko + ' 틀'} on={shape === sh} className="bcut" onTap={() => pickShape(sh)}><svg viewBox="0 0 300 240"><path d={SHAPE[sh].d} fill="#fff8ec" stroke="#f0a35e" strokeWidth="16" strokeLinejoin="round" /></svg></Btn>)}</div>}
    {view === 'board' && cur === 'shape' && shape && <Btn label="모양 다 됐어" className="go big bok call" onTap={() => { sfx.ding(); finish('shape') }}><CheckIcon /></Btn>}
    {view === 'board' && cur === 'rest' && cover === 'no' && <div className="tray btray"><DragCard label="보자기" art={<svg viewBox="0 0 64 64"><path d="M8 50q-2-34 24-36 26 2 24 36z" fill="#ffb3c4" /><path d="M14 44h36" stroke="#fff" strokeWidth="4" strokeDasharray="4 5" /></svg>} onTap={rest} onDrop={rest} /></div>}
    {view === 'oven' && cur === 'oven' && !inOven && <div className="tray btray"><DragCard label="반죽 판" art={<svg viewBox="0 0 300 240"><rect x="10" y="150" width="280" height="40" rx="14" fill="#b8c4cf" /><g transform="translate(40 10) scale(.74)"><path d={doughD} fill={DOUGH} stroke={DOUGH} strokeWidth="18" strokeLinejoin="round" /></g></svg>} onTap={putIn} onDrop={(e) => { if (overBox(ovenBox.current, e)) putIn(); else { sfx.tap(); say('오븐에 넣어 봐!', 'Put it in the oven!') } }} /></div>}
    {view === 'deco' && <div className="tray btray">{TOPK.map((k) => <DragCard key={k} label={TOPS[k]} on={tool === k} art={<TopArt k={k} />} onTap={() => { setTool(k); sfx.pick(); say(TOPS[k] + '!', '') }} onDrop={(e) => { setTool(k); place(e, k) }} />)}</div>}
    {view === 'deco' && tops.length > 0 && <Btn label="꾸미기 다 됐어" className="go big bok call" onTap={() => { sfx.ding(); setAfter('cut'); say('이제 칼로 빵을 쓱 그어 잘라 보자! 친구들이랑 나눠 먹게.', "Let's cut the bread!") }}><CheckIcon /></Btn>}
    {view === 'cut' && cuts.length > 0 && <Btn label="친구들에게 가져가기" className="go big bok call" onTap={toParty}><CheckIcon /></Btn>}
    {view === 'party' && <Btn label="또 만들기" className="go big bnext" onTap={() => { sfx.pop(); again() }}><NextIcon /></Btn>}
  </div>
}

/** 구운 빵: 모양·얹은 것·자른 자리가 그대로 (300×240) */
function BreadArt({ shape, tops, cuts }: { shape: Shape; tops: { k: Top; x: number; y: number }[]; cuts: number[] }) {
  const edges = [0, ...cuts, 300], d = SHAPE[shape].d
  const body = <g><path d={d} fill={BAKED} stroke={BAKED} strokeWidth="18" strokeLinejoin="round" /><path d={d} fill="#f0bd76" opacity=".75" transform="translate(150 118) scale(.8) translate(-150 -118)" /><path d="M100 80q50-26 100 0" fill="none" stroke="#fff4d6" strokeWidth="10" strokeLinecap="round" opacity=".6" />
    {tops.map((t, i) => <g key={i} transform={`translate(${t.x} ${t.y})`}><TopMark k={t.k} i={i} /></g>)}</g>
  if (!cuts.length) return body
  const uid = `bc${shape}`
  return <g>{edges.slice(1).map((r, i) => { const l = edges[i]; return <g key={i} transform={`translate(${(i - cuts.length / 2) * 10} 0)`}><clipPath id={`${uid}${i}`}><rect x={l} y="-20" width={r - l} height="280" /></clipPath><g clipPath={`url(#${uid}${i})`}>{body}</g></g> })}</g>
}
function TopMark({ k, i }: { k: Top; i: number }) {
  return <g transform="scale(1.6)"><Mark k={k} i={i} /></g>
}
function Mark({ k, i }: { k: Top; i: number }) {
  const r = (i * 47) % 180
  if (k === 'seed') return <g transform={`rotate(${r})`}><ellipse rx="5" ry="2.6" cx="-6" fill="#fff6dc" /><ellipse rx="5" ry="2.6" cx="6" cy="4" fill="#fff6dc" /><ellipse rx="5" ry="2.6" cy="-6" fill="#fff6dc" /></g>
  if (k === 'choco') return <path d="M-8 6q8-20 16 0z" fill="#6b3f2a" transform={`rotate(${r / 6 - 15})`} />
  if (k === 'berry') return <image href={berryPic} x="-18" y="-18" width="36" height="36" />
  return <path d="M0-10l3 7h7l-6 4 2 8-6-5-6 5 2-8-6-4h7z" fill={['#ff9db5', '#8fd0ff', '#ffd166', '#b9e88a'][i % 4]} />
}
const TopArt = ({ k }: { k: Top }) => <svg viewBox="-30 -30 60 60">{k === 'berry' ? <image href={berryPic} x="-26" y="-26" width="52" height="52" /> : [[-10, -8], [10, -4], [-2, 10], [12, 14], [-14, 12]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(1.3)`}><Mark k={k} i={i} /></g>)}</svg>

function IngArt({ f }: { f: Ing }) {
  if (f === 'egg') return <img src={eggPic} alt="" draggable={false} />
  if (f === 'milk') return <img src={milkPic} alt="" draggable={false} />
  if (f === 'flour') return <svg viewBox="0 0 64 64"><path d="M14 18l4-10h28l4 10v34c0 3-2 5-5 5H19c-3 0-5-2-5-5z" fill="#fffaf0" stroke="#e8d6b4" strokeWidth="2.5" /><path d="M18 8l4 8 4-8 4 8 4-8 4 8 4-8" fill="none" stroke="#e8d6b4" strokeWidth="2" /><path d="M32 26v22M32 30l-6-4M32 30l6-4M32 37l-6-4M32 37l6-4M32 44l-6-4M32 44l6-4" stroke="#f0b14a" strokeWidth="3" strokeLinecap="round" /></svg>
  return <svg viewBox="0 0 64 64"><rect x="6" y="38" width="52" height="12" rx="6" fill="#d9e6f2" /><path d="M12 40V24c0-3 2-5 5-5h30c3 0 5 2 5 5v16z" fill="#ffe27a" /><path d="M12 26l12-7h28" fill="none" stroke="#fff3b8" strokeWidth="4" /></svg>
}

function StepIcon({ st }: { st: St }) {
  const m: Record<St, ReactNode> = {
    put: <g><path d="M10 34h44q-2 20-22 20T10 34z" fill="#ff9db5" /><path d="M20 30q12-20 24 0z" fill="#fffaf0" /><circle cx="44" cy="14" r="7" fill="#fff" stroke="#f3dcae" strokeWidth="2" /></g>,
    mix: <g><path d="M10 34h44q-2 20-22 20T10 34z" fill="#ff9db5" /><path d="M44 48A14 8 0 1 1 46 36" fill="none" stroke="#f0a35e" strokeWidth="4" strokeLinecap="round" /><path d="M38 8l-8 32" stroke="#c9915a" strokeWidth="5" strokeLinecap="round" /></g>,
    knead: <g><ellipse cx="32" cy="48" rx="22" ry="9" fill={DOUGH} stroke="#e8c98a" strokeWidth="2" /><path d="M22 36V18c0-3 5-3 5 0v10V12c0-3 5-3 5 0v16V14c0-3 5-3 5 0v16-8c0-3 5-3 5 0v14c0 6-4 10-10 10h-4c-4 0-7-3-6-8z" fill="#ffd6c2" stroke="#e9a88a" strokeWidth="2" /></g>,
    shape: <path d="M32 8l6 14 15 1-11 10 4 15-14-8-14 8 4-15-11-10 15-1z" fill="#fff8ec" stroke="#f0a35e" strokeWidth="4" strokeLinejoin="round" />,
    rest: <g><ellipse cx="32" cy="50" rx="24" ry="6" fill={DOUGH} /><path d="M8 50q0-30 24-32 24 2 24 32z" fill="#ffb3c4" /><text x="44" y="20" fontSize="12" fill="#8fb9e0" fontWeight="bold">z</text><text x="50" y="12" fontSize="9" fill="#8fb9e0" fontWeight="bold">z</text></g>,
    oven: <image href={ovenPic} x="4" y="4" width="56" height="56" />,
  }
  return <svg viewBox="0 0 64 64">{m[st]}</svg>
}

/** 메뉴판 카드 그림: 곰돌이 빵과 그릇 */
export const BreadCardArt = () => <svg viewBox="0 0 400 350"><image href={bowlPic} x="200" y="150" width="180" height="180" /><g transform="translate(30 70) scale(.8)"><BreadArt shape="bear" tops={[{ k: 'choco', x: 120, y: 130 }, { k: 'choco', x: 180, y: 130 }, { k: 'berry', x: 150, y: 170 }]} cuts={[]} /></g></svg>
