// 자연 탐험 둘째 묶음 (기획 I04·I05·I06)
//  비가 오면 어디로 갈까: 젖으면 안 되는 책·곰인형을 지붕 밑·나무 밑으로 옮기고 구름을 끌어 비를 내린다. 밖에 두면 "젖었네!" 하고 옮길 수 있다.
//    다음엔 지붕 물이 흘러내리는 쪽에 양동이를 놓아 빗물을 모으고, 꽃밭에 부어 꽃을 피운다.
//  종이배의 개울 여행: 갈림길의 수문을 돌려 물길을 정하고 배를 띄운다. 친구가 기다리는 곳에 닿으면 풍경 카드. 속도 겨루기 없음.
//  하루를 여는 작은 마을: 아침·낮·저녁 칸에 하고 싶은 일 카드를 놓고 이어 본다. 무엇을 어디에 놓아도 된다 (집마다 하루가 다르다).
import { useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { Btn, Confetti, DragCard, NextIcon, svgPoint } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bgGarden from '../english/scene/l3-garden-bg.webp'
import bgYard from '../english/scene/l2-yard-bg.webp'
import bgTown from '../english/scene/l6-yard-bg.webp'
import girlIdle from '../english/scene/friend-idle.webp'
import girlHi from '../english/scene/friend-hello.webp'
import catPic from '../english/scene/picnic-cat.webp'
import { jo } from '../think/art'
import { Frame, useLater } from './kit'
import './lab2.css'

const hitAt = (e: { clientX: number; clientY: number }, sel: string) => { for (const dy of [0, 24, -24]) { const el = document.elementFromPoint(e.clientX, e.clientY + dy)?.closest(sel); if (el) return el } return null }

// ---------------------------------------------------------------- I04 비가 오면 어디로 갈까
type Thing = 'book' | 'bear'
type Zone = 'roof' | 'tree' | 'grass'
const THING: Record<Thing, { ko: string; art: ReactNode }> = {
  book: { ko: '그림책', art: <g><path d="M8 14h22v38H8z" fill="#ff9db5" /><path d="M34 14h22v38H34z" fill="#7cc6ff" /><path d="M30 14h4v38h-4z" fill="#fff" /></g> },
  bear: { ko: '곰인형', art: <g><circle cx="20" cy="16" r="8" fill="#c9915a" /><circle cx="44" cy="16" r="8" fill="#c9915a" /><circle cx="32" cy="28" r="15" fill="#d9a46a" /><ellipse cx="32" cy="50" rx="14" ry="12" fill="#d9a46a" /><circle cx="27" cy="26" r="2" fill="#333" /><circle cx="37" cy="26" r="2" fill="#333" /><ellipse cx="32" cy="32" rx="5" ry="4" fill="#f3d4b0" /></g> },
}
const ZONES: Record<Zone, { ko: string; x: number; y: number; w: number; h: number }> = {
  roof: { ko: '지붕 밑', x: 40, y: 150, w: 110, h: 64 }, tree: { ko: '나무 밑', x: 270, y: 160, w: 100, h: 56 }, grass: { ko: '풀밭', x: 190, y: 175, w: 74, h: 50 },
}
const SLOT: Record<Zone, [number, number][]> = { roof: [[66, 208], [124, 208]], tree: [[292, 210], [348, 210]], grass: [[206, 210], [244, 210]] }
export function Rain({ back }: { back: () => void }) {
  const [place, setPlace] = useState<Record<Thing, Zone>>({ book: 'grass', bear: 'grass' }), [cloud, setCloud] = useState(30), [raining, setRaining] = useState(false), [wet, setWet] = useState<Thing[]>([])
  const [phase, setPhase] = useState<'keep' | 'bucket' | 'water' | 'free'>('keep'), [bucket, setBucket] = useState<'left' | 'right' | null>(null), [fill, setFill] = useState(0), [bloom, setBloom] = useState(0), [hold, setHold] = useState(false), [party, setParty] = useState(0)
  const svg = useRef<SVGSVGElement>(null), last = useRef(0), later = useLater()
  useEffect(() => { later(() => say('구름이 몰려와. 젖으면 안 되는 그림책이랑 곰인형을 비를 안 맞는 곳에 옮겨 줘.', 'Rain is coming! Keep them dry.'), 400) }, [])
  const putThing = (t: Thing, z: Zone) => { setPlace((p) => ({ ...p, [t]: z })); setWet((w) => w.filter((x) => x !== t)); sfx.put(); say(`${jo(THING[t].ko, '을', '를')} ${ZONES[z].ko}에!`, '') }
  const rain = () => {
    if (raining) return
    setRaining(true); sfx.water(); say('주룩주룩 비가 와!', 'It is raining!')
    later(() => {
      const out = (Object.keys(place) as Thing[]).filter((t) => place[t] === 'grass')
      setWet(out)
      if (phase === 'keep') {
        if (out.length) say(`앗, ${jo(THING[out[0]].ko, '이', '가')} 젖었네! 지붕 밑이나 나무 밑으로 옮기고 다시 비를 내려 볼까?`, 'Oops, it got wet!')
        else { sfx.yay(); setParty((p) => p + 1); say('하나도 안 젖었어! 이번엔 지붕에서 흘러내리는 빗물을 모아 볼까? 양동이를 물이 떨어지는 쪽에 놓아 줘.', 'All dry! Now catch the rain water.'); setPhase('bucket') }
      }
      if (phase === 'bucket') {
        if (bucket === 'right') { setFill(3); sfx.ding(); say('양동이에 빗물이 가득! 꽃밭에 부어 줄까? 양동이를 끌어 꽃밭에 가져가 봐.', 'The bucket is full!'); setPhase('water') }
        else say(bucket ? '물은 지붕이 기울어진 오른쪽으로 흘러내려. 양동이를 옮겨 볼까?' : '양동이를 지붕 아래에 놓아 줘!', 'The water runs off the right side.')
      }
      setRaining(false)
    }, 2600)
  }
  // 구름 끌기: 정원 위로 끌어오면 비가 온다
  const dragCloud = (e: RPE) => {
    if (!svg.current || !(e.buttons || e.pointerType === 'touch')) return
    const x = Math.max(20, Math.min(330, svgPoint(svg.current, e).x - 40)); setCloud(x)
    if (performance.now() - last.current > 300) { last.current = performance.now(); sfx.swish() }
  }
  const pour = () => {
    if (phase !== 'water' && phase !== 'free') return
    if (fill <= 0) return say('양동이가 비었어. 비를 내려 빗물을 모아 볼까?', 'The bucket is empty.')
    setFill(0); setBloom((b) => Math.min(3, b + 3)); sfx.water(); setParty((p) => p + 1)
    say('꽃들이 물을 마시고 활짝 피었어! 이제 마음대로 구름을 옮겨 비를 내려 봐.', 'The flowers bloomed!'); setPhase('free')
  }
  if (import.meta.env.DEV) (window as unknown as { rain: unknown }).rain = { place, wet, phase, bucket, fill, bloom, raining }
  const things = Object.keys(THING) as Thing[]
  return <Frame bg={bgGarden} back={back} steps={4} at={['keep', 'bucket', 'water', 'free'].indexOf(phase)} className="lrain">
    <Confetti k={party} />
    <svg ref={svg} className="lrainboard" viewBox="0 0 400 260" aria-label="비 오는 정원">
      <rect width="400" height="260" rx="26" fill={raining ? '#c9d8e6' : '#dff1ff'} style={{ transition: 'fill .6s' }} />
      <rect y="200" width="400" height="60" rx="0" fill="#a9dc8e" />
      {/* 집: 지붕은 오른쪽으로 기울어 있다 */}
      <rect x="40" y="130" width="110" height="80" fill="#fff3e0" /><path d="M30 134L60 96h96l-6 38z" fill="#ff8fa8" /><path d="M150 134h16v6h-10" fill="none" stroke="#9aa8b4" strokeWidth="5" />
      <rect x="84" y="166" width="24" height="44" rx="4" fill="#d9a46a" />
      {/* 나무 */}
      <path d="M320 216v-70" stroke="#8a6a50" strokeWidth="14" /><circle cx="320" cy="128" r="50" fill="#7cc46a" /><circle cx="292" cy="116" r="28" fill="#8fd07c" />
      {/* 꽃밭 */}
      <rect x="180" y="226" width="110" height="24" rx="10" fill="#b98a62" />
      {[196, 222, 248, 274].map((x, i) => <g key={x} transform={`translate(${x} 226)`}><path d="M0 0v-14" stroke="#5aa04a" strokeWidth="3" />{bloom > 0 ? <g className="lbloom">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-22" rx="4" ry="6" fill={['#ff8fb1', '#ffd166', '#c9a2f0', '#ffa36b'][i]} transform={`rotate(${a} 0 -16)`} />)}<circle cy="-16" r="3" fill="#fff3b0" /></g> : <circle cy="-16" r="4" fill="#9edc8a" />}</g>)}
      {/* 빗물이 흐르는 곳과 양동이 자리 */}
      {raining && <path className="lflow" d="M160 140v60" stroke="#7cc6ff" strokeWidth="5" strokeDasharray="6 8" />}
      {(['left', 'right'] as const).map((s) => <g key={s} role="button" aria-label={s === 'left' ? '왼쪽 양동이 자리' : '오른쪽 양동이 자리'} onClick={() => { if (phase === 'bucket' || phase === 'free') { setBucket(s); sfx.put() } }}>
        <rect x={s === 'left' ? 6 : 150} y="176" width="34" height="44" fill="transparent" />
        {bucket === s ? <g transform={`translate(${s === 'left' ? 8 : 152} 186)`}><path d="M0 0h30l-4 26H4z" fill="#8fb9e0" /><rect x="3" y={22 - fill * 7} width="24" height={fill * 7} fill="#4fa6f0" opacity=".8" /></g>
          : (phase === 'bucket') && <rect x={s === 'left' ? 10 : 154} y="190" width="26" height="24" rx="6" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="5 5" />}
      </g>)}
      {/* 물건 */}
      {things.map((t) => { const z = place[t], [x, y] = SLOT[z][things.indexOf(t)]; return <g key={t} transform={`translate(${x - 18} ${y - 34}) scale(.56)`}>{THING[t].art}{wet.includes(t) && <g fill="#4fa6f0">{[[12, 8], [40, 18], [26, 44]].map(([a, b]) => <path key={a} d={`M${a} ${b}q5 8 0 12q-5-4 0-12z`} />)}</g>}</g> })}
      {phase === 'keep' && (Object.keys(ZONES) as Zone[]).map((z) => <rect key={z} x={ZONES[z].x} y={ZONES[z].y} width={ZONES[z].w} height={ZONES[z].h} fill="transparent" className="lzone" aria-label={ZONES[z].ko} />)}
      {/* 구름과 비 */}
      <g transform={`translate(${cloud} 6)`} role="button" aria-label="구름" className="lcloud" onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId) }} onPointerMove={dragCloud} onPointerUp={rain}>
        <path d="M14 46c-10 0-14-8-10-16 2-6 10-8 14-6 2-10 14-16 24-10 6-8 22-6 24 6 10-2 16 8 12 16-2 6-8 10-14 10z" fill={raining ? '#9aa8b4' : '#fff'} />
        {raining && [10, 26, 42, 58, 74].map((x, i) => <path key={x} className="ldrop" style={{ animationDelay: `${i * 0.13}s` }} d={`M${x} 54l-3 10`} stroke="#4fa6f0" strokeWidth="3" strokeLinecap="round" />)}
        <rect x="-6" y="0" width="100" height="56" fill="transparent" />
      </g>
    </svg>
    {phase === 'keep' && <div className="tray lthings">{things.map((t) => <DragCard key={t} label={THING[t].ko} art={<svg viewBox="0 0 64 64">{THING[t].art}</svg>} onTap={() => { const next: Zone = place[t] === 'grass' ? 'roof' : place[t] === 'roof' ? 'tree' : 'grass'; putThing(t, next) }} onDrop={(e) => { const z = hitAt(e, '.lzone')?.getAttribute('aria-label'); const k = (Object.keys(ZONES) as Zone[]).find((x) => ZONES[x].ko === z); if (k) putThing(t, k); else say('정원 안에 놓아 줘!', '') }} />)}</div>}
    {(phase === 'water' || phase === 'free') && fill > 0 && <div className="tray lthings"><DragCard label="양동이" art={<svg viewBox="0 0 64 64"><path d="M12 18h40l-6 36H18z" fill="#8fb9e0" /><rect x="16" y="26" width="32" height="24" fill="#4fa6f0" opacity=".8" /><path d="M14 18q18-16 36 0" fill="none" stroke="#6a8aa8" strokeWidth="3" /></svg>} onTap={pour} onDrop={pour} /></div>}
    {!raining && <Btn label="비 내리기" className={`go big lgo ${hold ? '' : 'call'}`} onTap={() => { setHold(true); rain() }}><svg viewBox="0 0 64 64"><path d="M16 34c-8 0-10-8-6-12 2-4 8-4 10-2 2-8 12-10 18-4 6-4 16 0 14 8 6 2 6 10-2 10z" fill="#fff" /><path d="M20 42l-3 8M32 42l-3 8M44 42l-3 8" stroke="#bfe3f8" strokeWidth="4" strokeLinecap="round" /></svg></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- I05 종이배의 개울 여행
/** 물길 조각 (400×260). 갈림길 둘: f1(위·아래), f2(왼·오른). 끝은 셋: 연못·마을 부두·꽃 언덕 */
const PATHS = {
  s: 'M20 40C80 40 100 60 130 90',
  a1: 'M130 90C170 120 190 130 230 140', b1: 'M130 90C120 140 100 190 70 222',
  a2: 'M230 140C270 150 300 120 350 70', b2: 'M230 140C260 170 300 200 350 214',
}
const ENDS = { pond: { ko: '연못', x: 62, y: 228 }, dock: { ko: '마을 부두', x: 356, y: 62 }, hill: { ko: '꽃 언덕', x: 358, y: 218 } }
type End = keyof typeof ENDS
const TRIPS: { goal: End; two: boolean }[] = [{ goal: 'pond', two: false }, { goal: 'dock', two: true }, { goal: 'hill', two: true }]
export function Stream({ back }: { back: () => void }) {
  const [r, setR] = useState(0), [g1, setG1] = useState<'a' | 'b'>('a'), [g2, setG2] = useState<'a' | 'b'>('b'), [boat, setBoat] = useState<{ x: number; y: number } | null>(null), [arrived, setArrived] = useState<End | null>(null), [cards, setCards] = useState<End[]>([]), [party, setParty] = useState(0)
  const refs = useRef<Record<string, SVGPathElement | null>>({}), raf = useRef(0), later = useLater()
  const free = r >= TRIPS.length, T = TRIPS[Math.min(r, TRIPS.length - 1)], two = free || T.two
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  useEffect(() => { later(() => say(`친구가 ${ENDS[TRIPS[0].goal].ko}에서 기다려. 수문을 돌려 물길을 정하고 배를 띄워 봐.`, 'Turn the gate and sail the boat!'), 400) }, [])
  const route = (): string[] => ['s', g1 === 'b' ? 'b1' : 'a1', ...(g1 === 'a' ? [two ? (g2 === 'a' ? 'a2' : 'b2') : 'b2'] : [])]
  const endOf = (rt: string[]): End => (rt[1] === 'b1' ? 'pond' : rt[2] === 'a2' ? 'dock' : 'hill')
  const sail = () => {
    if (boat) return
    const rt = route(), segs = rt.map((k) => refs.current[k]!).filter(Boolean), lens = segs.map((s) => s.getTotalLength()), total = lens.reduce((a, b) => a + b, 0)
    let t0 = 0; sfx.water(); say('둥실둥실, 배가 간다!', 'Off it goes!')
    const step = (now: number) => {
      if (!t0) t0 = now
      let d = ((now - t0) / 4200) * total
      if (d >= total) d = total
      let i = 0; while (i < segs.length - 1 && d > lens[i]) { d -= lens[i]; i++ }
      const p = segs[i].getPointAtLength(Math.min(d, lens[i])); setBoat({ x: p.x, y: p.y })
      if ((now - t0) / 4200 < 1) raf.current = requestAnimationFrame(step); else arrive(endOf(rt))
    }
    raf.current = requestAnimationFrame(step)
  }
  const arrive = (e: End) => {
    setArrived(e); setCards((c) => (c.includes(e) ? c : [...c, e]))
    if (free || e === T.goal) { sfx.yay(); setParty((p) => p + 1); say(`${ENDS[e].ko}에 도착! ${free ? '풍경 카드를 모았어.' : '친구가 반가워해!'}`, 'We made it!') }
    else say(`${ENDS[e].ko}에 왔네! 여기도 멋지다. 친구는 ${ENDS[T.goal].ko}에 있어. 수문을 바꿔서 다시 띄워 볼까?`, `This is the ${e}!`)
    later(() => setBoat(null), 1800)
  }
  const next = () => { const n = r + 1; setR(n); setArrived(null); sfx.pop(); say(n >= TRIPS.length ? '이제 마음대로 수문을 돌려 여행해 봐. 풍경 카드를 모아 보자!' : `이번엔 친구가 ${ENDS[TRIPS[n].goal].ko}에 있어. 갈림길이 둘이야!`, 'Next trip!') }
  const gate = (k: 1 | 2) => { if (boat) return; sfx.snap(); if (k === 1) setG1((g) => (g === 'a' ? 'b' : 'a')); else setG2((g) => (g === 'a' ? 'b' : 'a')); setArrived(null) }
  const won = !!arrived && !free && arrived === T.goal
  if (import.meta.env.DEV) (window as unknown as { stream: unknown }).stream = { r, g1, g2, arrived, sailing: !!boat, cards, free, route: route().join(',') }
  const on = new Set(route())
  return <Frame bg={bgYard} back={back} steps={TRIPS.length + 1} at={r} className="lstream">
    <Confetti k={party} />
    <svg className="lstreamboard" viewBox="0 0 400 260" aria-label="개울">
      <rect width="400" height="260" rx="26" fill="#bfe8a8" />
      {(Object.keys(PATHS) as (keyof typeof PATHS)[]).filter((k) => two || (k !== 'a2')).map((k) => <g key={k}><path d={PATHS[k]} stroke="#8fd0f5" strokeWidth="30" fill="none" strokeLinecap="round" /><path ref={(el) => { refs.current[k] = el }} d={PATHS[k]} stroke={on.has(k) ? '#4fa6f0' : '#b8e2f8'} strokeWidth="12" fill="none" strokeLinecap="round" strokeDasharray={on.has(k) ? '2 14' : undefined} className={on.has(k) ? 'lrun' : ''} /></g>)}
      <ellipse cx="62" cy="232" rx="40" ry="18" fill="#7cc6ff" /><g transform="translate(340 46)"><rect x="0" y="16" width="40" height="8" fill="#b98a62" /><path d="M6 16V2h28v14" fill="#fff3e0" /><path d="M2 4l18-12 18 12z" fill="#ff8fa8" /></g>
      <g transform="translate(346 210)">{[0, 14, 28].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 0 : 6} r="6" fill={['#ff8fb1', '#ffd166', '#c9a2f0'][i]} />)}</g>
      {!free && <g transform={`translate(${ENDS[T.goal].x - 18} ${ENDS[T.goal].y - 52})`} className="lwait"><image href={catPic} width="36" height="36" /></g>}
      {/* 수문 */}
      <g role="button" aria-label="첫째 수문" onClick={() => gate(1)} transform="translate(130 90)"><circle r="20" fill="#fff8ec" stroke="#c9915a" strokeWidth="4" /><path d={g1 === 'a' ? 'M-8 -4l14 8M6 4l-2-8' : 'M-4 -8l-2 16M-6 8l6-4'} stroke="#c9915a" strokeWidth="5" strokeLinecap="round" fill="none" /><circle r="26" fill="transparent" /></g>
      {two && <g role="button" aria-label="둘째 수문" onClick={() => gate(2)} transform="translate(230 140)"><circle r="20" fill="#fff8ec" stroke="#c9915a" strokeWidth="4" /><path d={g2 === 'a' ? 'M-8 6l14-12M6 -6l-8 0' : 'M-8 -4l14 10M6 6l-8 0'} stroke="#c9915a" strokeWidth="5" strokeLinecap="round" fill="none" /><circle r="26" fill="transparent" /></g>}
      {/* 배 */}
      <g transform={`translate(${(boat ?? { x: 20 }).x} ${(boat ?? { y: 40 }).y - 6})`}><path d="M-16 0h32l-6 9h-20z" fill="#ff8fb1" /><path d="M0 -2v-20l13 18z" fill="#fff" /></g>
    </svg>
    {cards.length > 0 && <div className="lcards2" aria-label="풍경 카드">{cards.map((c) => <svg key={c} className="lscene" viewBox="0 0 64 64">{c === 'pond' ? <g><ellipse cx="32" cy="40" rx="26" ry="12" fill="#7cc6ff" /><circle cx="24" cy="38" r="7" fill="#7cc46a" /><circle cx="40" cy="30" r="6" fill="#ff9db5" /></g> : c === 'dock' ? <g><path d="M14 40h36l-6 10H20z" fill="#ff8fb1" /><path d="M32 38V12l16 24z" fill="#fff" stroke="#d0dce6" strokeWidth="2" /><path d="M6 54q13-6 26 0t26 0" stroke="#7cc6ff" strokeWidth="4" fill="none" /></g> : <g>{[16, 32, 48].map((x, i) => <g key={x}><path d={`M${x} 52V34`} stroke="#5aa04a" strokeWidth="3" /><circle cx={x} cy={30} r="8" fill={['#ff8fb1', '#ffd166', '#c9a2f0'][i]} /></g>)}</g>}</svg>)}</div>}
    {!boat && !won && <Btn label="배 띄우기" className="go big lgo call" onTap={sail}><NextIcon /></Btn>}
    {won && !boat && <Btn label="다음" className="go big lgo" onTap={next}><NextIcon /></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- I06 하루를 여는 작은 마을
type Act = 'eat' | 'play' | 'rest' | 'wash' | 'read'
const ACT: Record<Act, { ko: string; say: string; art: ReactNode }> = {
  eat: { ko: '밥 먹기', say: '밥을 냠냠 먹어요', art: <g><ellipse cx="32" cy="40" rx="22" ry="10" fill="#fff" stroke="#f3dcae" strokeWidth="3" /><path d="M16 36q16-20 32 0z" fill="#fffaf0" /><path d="M50 12l-6 28M56 14l-6 28" stroke="#c9915a" strokeWidth="3" strokeLinecap="round" /></g> },
  play: { ko: '놀기', say: '공을 차며 신나게 놀아요', art: <g><circle cx="32" cy="34" r="18" fill="#ff9db5" /><path d="M14 34h36M32 16v36" stroke="#fff" strokeWidth="4" /></g> },
  rest: { ko: '쉬기', say: '포근하게 쉬어요', art: <g><rect x="8" y="34" width="48" height="16" rx="6" fill="#8fb9e0" /><rect x="10" y="28" width="16" height="10" rx="5" fill="#fff" /><text x="40" y="24" fontSize="14" fill="#8fb9e0" fontWeight="bold">z</text><text x="48" y="14" fontSize="10" fill="#8fb9e0" fontWeight="bold">z</text></g> },
  wash: { ko: '씻기', say: '보글보글 깨끗하게 씻어요', art: <g><path d="M10 34h44v6c0 8-8 14-22 14S10 48 10 40z" fill="#bfe3f8" />{[18, 30, 42].map((x) => <circle key={x} cx={x} cy={26} r="6" fill="#fff" stroke="#bfe3f8" strokeWidth="2" />)}</g> },
  read: { ko: '책 읽기', say: '재미있는 책을 읽어요', art: <g><path d="M8 18h22v32H8z" fill="#ffd166" /><path d="M34 18h22v32H34z" fill="#9edc8a" /><path d="M30 18h4v32h-4z" fill="#fff" /></g> },
}
const ACTS = Object.keys(ACT) as Act[]
const TIMES = [{ ko: '아침', sky: '#ffe0c2', sun: 70 }, { ko: '낮', sky: '#bfe6ff', sun: 20 }, { ko: '저녁', sky: '#c9b8e8', sun: 80 }]
export function Day({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0), slots = lv ? [0, 1, 2] : [0, 2]
  const [plan, setPlan] = useState<(Act | null)[]>([null, null, null]), [pick, setPick] = useState<Act | null>(null), [playing, setPlaying] = useState(-1), [party, setParty] = useState(0), [watched, setWatched] = useState(0)
  const later = useLater()
  useEffect(() => { later(() => say('작은 마을의 하루야. 아침이랑 저녁에 무엇을 할까? 카드를 칸에 놓아 줘.', 'Plan the day!'), 400) }, [])
  const putAct = (i: number, a: Act | null = pick) => {
    if (playing >= 0) return
    if (!a) return say('먼저 아래에서 카드를 골라 줘!', 'Pick a card first!')
    setPlan((p) => p.map((x, j) => (j === i ? a : x))); setPick(null); sfx.put(); say(`${TIMES[i].ko}에는 ${ACT[a].ko}!`, '')
  }
  const watch = () => {
    sfx.twinkle(); setWatched((n) => n + 1)
    slots.forEach((i, n) => later(() => { setPlaying(i); const a = plan[i]!; say(`${TIMES[i].ko}에는 ${ACT[a].say}.${i === 0 && a === 'rest' ? ' 아침에 더 쉬고 싶은 날도 있지!' : ''}`, '') }, 300 + n * 3000))
    later(() => { setPlaying(-1); setParty((p) => p + 1); sfx.yay(); say(lv ? '멋진 하루였어! 우리 집의 하루는 어떤지 가족에게 이야기해 볼까?' : '좋은 하루였어! 이번엔 낮도 넣어 볼까?', 'What a nice day!') }, 300 + slots.length * 3000)
  }
  const ready = slots.every((i) => plan[i])
  if (import.meta.env.DEV) (window as unknown as { day: unknown }).day = { lv, plan, playing, watched }
  return <Frame bg={bgTown} back={back} steps={2} at={lv} className="lday">
    <Confetti k={party} />
    <div className="ltimes">{slots.map((i) => <button key={i} type="button" className={`ltime ${playing === i ? 'now' : ''}`} style={{ background: TIMES[i].sky }} aria-label={TIMES[i].ko + ' 칸'} onClick={() => putAct(i)}>
      <svg className="lsky" viewBox="0 0 100 40" aria-hidden>{i === 2 ? <path d="M60 8a14 14 0 1 0 12 22 11 11 0 0 1-12-22z" fill="#fff6c8" /> : <circle cx={TIMES[i].sun} cy={i === 0 ? 30 : 16} r="10" fill={i === 0 ? '#ffb36b' : '#ffd84d'} />}</svg>
      {plan[i] ? <svg className="lact" viewBox="0 0 64 64">{ACT[plan[i]!].art}</svg> : <svg className="lact empty" viewBox="0 0 64 64"><path d="M32 18v28M18 32h28" stroke="#ffffffcc" strokeWidth="6" strokeLinecap="round" /></svg>}
      {playing === i && <img className="lkid" src={girlHi} alt="" />}
    </button>)}</div>
    {playing < 0 && <img className="lkidside" src={girlIdle} alt="" />}
    <div className="tray lacts">{ACTS.map((a) => <DragCard key={a} label={ACT[a].ko} on={pick === a} art={<svg viewBox="0 0 64 64">{ACT[a].art}</svg>} onTap={() => { setPick(a); sfx.pick(); say(ACT[a].ko + '!', '') }} onDrop={(e) => { const n = hitAt(e, '.ltime')?.getAttribute('aria-label'); const i = TIMES.findIndex((t) => t.ko + ' 칸' === n); if (i >= 0) putAct(i, a); else { setPick(a); say('시간 칸에 놓아 줘!', '') } }} />)}</div>
    {ready && playing < 0 && <Btn label="하루 이어 보기" className="go big lgo call" onTap={watch}><NextIcon /></Btn>}
    {watched > 0 && !lv && playing < 0 && <div className="ldaymore"><Btn label="낮도 넣기" className="big call" onTap={() => { setLv(1); sfx.pop(); say('이번엔 아침, 낮, 저녁! 셋을 채워 볼까?', 'Morning, afternoon and evening!') }}><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="#ffd84d" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M32 8v8" stroke="#ffb02e" strokeWidth="5" strokeLinecap="round" transform={`rotate(${a} 32 32)`} />)}</svg></Btn></div>}
  </Frame>
}

export const RainIcon = () => <svg viewBox="0 0 100 100"><path d="M24 44c-12 0-14-12-8-18 4-6 12-6 14-2 4-12 20-14 26-4 10-6 24 0 20 12 10 2 8 14-2 14z" fill="#9aa8b4" /><path d="M30 54l-4 10M46 54l-4 10M62 54l-4 10" stroke="#4fa6f0" strokeWidth="5" strokeLinecap="round" /><path d="M54 92V76h30v16z" fill="#fff3e0" /><path d="M50 78l19-12 19 12z" fill="#ff8fa8" /><path d="M14 80h26l-4 14H18z" fill="#8fb9e0" /></svg>
export const StreamIcon = () => <svg viewBox="0 0 100 100"><path d="M8 20C40 20 44 40 50 50s10 30 42 30M50 50c10-10 20-20 42-22" stroke="#7cc6ff" strokeWidth="12" fill="none" strokeLinecap="round" /><circle cx="50" cy="50" r="8" fill="#fff8ec" stroke="#c9915a" strokeWidth="3" /><path d="M20 22h20l-4 6H24z" fill="#ff8fb1" /><path d="M30 20V8l8 10z" fill="#fff" /></svg>
export const DayIcon = () => <svg viewBox="0 0 100 100"><rect x="6" y="26" width="28" height="48" rx="8" fill="#ffe0c2" /><rect x="36" y="26" width="28" height="48" rx="8" fill="#bfe6ff" /><rect x="66" y="26" width="28" height="48" rx="8" fill="#c9b8e8" /><circle cx="20" cy="40" r="6" fill="#ffb36b" /><circle cx="50" cy="38" r="6" fill="#ffd84d" /><path d="M82 34a7 7 0 1 0 6 11 5 5 0 0 1-6-11z" fill="#fff6c8" /></svg>
