// 드레스 살롱의 '옷 공방 놀이' (기획 A02·A04·A05). 초대장 화면 위쪽 단추로 들어온다. 카드 셋:
//  무늬 직조기(A05): 리본 무늬의 빈 줄을 채우고 스카프로 펄럭인다 → 마지막은 내 마음대로 무늬.
//  가방 속 작은 모험(A04): 갈 곳을 고르고 가방에 물건 셋을 담아 간다. 빠뜨린 것은 친구가 빌려 준다 (실패 없음).
//  비 오는 날의 축제(A02): 창밖 날씨를 보고 우산·장화·비옷·모자를 고른다. 무엇을 골라도 나가서 놀 수 있고, 고른 것마다 반응이 있다.
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Btn, Confetti, DragCard, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bgRoom from '../english/scene/closet-bg.webp'
import bgPicnic from '../english/scene/picnic-bg.webp'
import bgPaint from '../english/scene/paint-bg.webp'
import bgGarden from '../english/scene/l3-garden-bg.webp'
import bgYard from '../english/scene/l2-yard-bg.webp'
import girl from '../english/scene/friend-idle.webp'
import girlHi from '../english/scene/friend-hello.webp'
import matPic from '../english/scene/picnic-mat.webp'
import waterPic from '../english/word/water.webp'
import applePic from '../english/word/apple.webp'
import crayonPic from '../english/word/crayon.webp'
import paperPic from '../english/word/paper.webp'
import brushPic from '../english/word/brush.webp'
import hatPic from '../english/word/hat.webp'
import plantPic from '../english/word/plant.webp'
import ballPic from '../english/word/ball.webp'
import bootsPic from '../english/word/boots.webp'
import coatPic from '../english/word/coat.webp'
import bagPic from '../english/word/bag.webp'
import './workshop.css'
import './stage.css'
// 무대 감독(A06)은 손님 그림(Salon.tsx)을 쓰므로, 서로 부르는 고리가 생기지 않게 필요할 때 연다
const Stage = lazy(() => import('./Stage'))

type Game = 'loom' | 'bag' | 'rain' | 'stage'
/** 카드를 누를 때와, 집의 놀이 묶음에서 바로 들어올 때 하는 첫마디 (무대 감독은 스스로 말한다) */
const INTRO: Record<Exclude<Game, 'stage'>, [string, string]> = { loom: ['무늬 직조기! 리본으로 무늬를 짜 보자!', "Let's weave a pattern!"], bag: ['가방 속 작은 모험! 가방에 무엇을 넣을까?', 'What goes in the bag?'], rain: ['비 오는 날의 축제! 밖에 비가 와!', "It's raining outside!"] }
export default function Workshop({ back, first }: { back: () => void; first?: string }) {
  const [g, setG] = useState<Game | null>((first as Game) ?? null)
  const out = () => { sfx.pop(); setG(null); say('또 무엇을 해 볼까?', 'What next?') }
  useEffect(() => { if (!g) say('옷 공방 놀이! 무엇을 해 볼까?', 'Workshop games!'); else if (g !== 'stage') say(...INTRO[g]) }, [])
  return <div className="room full workshop">
    {g === 'loom' ? <Loom back={out} /> : g === 'bag' ? <Bag back={out} /> : g === 'rain' ? <Rain back={out} /> : g === 'stage' ? <Suspense fallback={null}><Stage back={out} /></Suspense> : <>
      <img className="wbg" src={bgRoom} alt="" draggable={false} />
      <RoomBar back={back} />
      <div className="wmenu">
        <button type="button" className="card wcard" aria-label="무늬 직조기" onClick={() => { sfx.tap(); say(...INTRO.loom); setG('loom') }}><svg viewBox="0 0 120 100">{['#ff8fb1', '#7cc6ff', '#ff8fb1', '#7cc6ff', '#ff8fb1'].map((c, i) => <rect key={i} x="18" y={14 + i * 15} width="84" height="12" rx="6" fill={c} />)}<path d="M14 8v86M106 8v86" stroke="#b9773e" strokeWidth="7" strokeLinecap="round" /></svg></button>
        <button type="button" className="card wcard" aria-label="가방 속 작은 모험" onClick={() => { sfx.tap(); say(...INTRO.bag); setG('bag') }}><img src={bagPic} alt="" draggable={false} /></button>
        <button type="button" className="card wcard" aria-label="비 오는 날의 축제" onClick={() => { sfx.tap(); say(...INTRO.rain); setG('rain') }}><svg viewBox="0 0 120 100"><Umbrella /><path d="M30 80l-4 10M60 84l-4 10M92 80l-4 10" stroke="#7cc6ff" strokeWidth="5" strokeLinecap="round" /></svg></button>
        <button type="button" className="card wcard" aria-label="나만의 무대 감독" onClick={() => { sfx.tap(); setG('stage') }}><svg viewBox="0 0 120 100"><rect x="10" y="8" width="100" height="84" rx="12" fill="#5a3a5e" /><ellipse cx="60" cy="84" rx="34" ry="7" fill="#fff" opacity=".5" /><path d="M60 8 40 84h40z" fill="#fff6a8" opacity=".55" /><circle cx="60" cy="44" r="8" fill="#ffcfa8" /><path d="M60 52l-14 30h28z" fill="#ff8fb1" /><path d="M10 8h30q-4 40 4 84H10zM110 8H80q4 40-4 84h34z" fill="#e2546b" /><path d="M10 8h100v12H10z" fill="#c23a55" /></svg></button>
      </div>
    </>}
  </div>
}
const Umbrella = () => <g><path d="M14 50a46 40 0 0 1 92 0q-11-8-23 0-12-8-23 0-12-8-23 0-12-8-23 0z" fill="#ff8fb1" /><path d="M60 50v30q0 8-8 8" fill="none" stroke="#8a5a3c" strokeWidth="5" strokeLinecap="round" /><path d="M60 10v-4" stroke="#8a5a3c" strokeWidth="5" strokeLinecap="round" /></g>

// ---------------------------------------------------------------- A05 무늬 직조기
type Rib = 'pink' | 'blue' | 'yellow' | 'mint' | 'purple'
const RIB: Record<Rib, [string, string, string]> = { pink: ['분홍', 'Pink', '#ff8fb1'], blue: ['파랑', 'Blue', '#7cc6ff'], yellow: ['노랑', 'Yellow', '#ffd166'], mint: ['연두', 'Green', '#8ad18a'], purple: ['보라', 'Purple', '#c9a2f0'] }
const PATS: { rows: (Rib | null)[]; pick: Rib[] }[] = [
  { rows: ['pink', 'blue', 'pink', 'blue', 'pink', null], pick: ['pink', 'blue'] },
  { rows: ['yellow', 'yellow', 'mint', 'yellow', 'yellow', null], pick: ['yellow', 'mint', 'pink'] },
  { rows: ['pink', 'mint', 'purple', 'pink', null, 'purple'], pick: ['pink', 'mint', 'purple'] },
]
const FREE = 6
function rule(rows: (Rib | null)[]): Rib[] {
  const known = rows.map((t, i) => [t, i] as const).filter(([t]) => t)
  for (let k = 1; k <= 3; k++) { const u: (Rib | null)[] = Array(k).fill(null); let ok = true; for (const [t, i] of known) { if (u[i % k] && u[i % k] !== t) { ok = false; break } u[i % k] = t } if (ok && u.every(Boolean)) return rows.map((_, i) => u[i % k] as Rib) }
  return rows.map((t) => t ?? 'pink')
}
function Loom({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0)
  return <LoomPlay key={lv} lv={lv} next={() => setLv((x) => (x + 1) % (PATS.length + 1))} back={back} />
}
function LoomPlay({ lv, next, back }: { lv: number; next: () => void; back: () => void }) {
  const free = lv >= PATS.length, base = free ? Array<Rib | null>(FREE).fill(null) : PATS[lv].rows
  const [rows, setRows] = useState(base), [glow, setGlow] = useState(-1), [done, setDone] = useState(false), [party, setParty] = useState(0), [busy, setBusy] = useState(false)
  const timers = useRef<number[]>([]), loom = useRef<HTMLDivElement>(null)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => { later(() => say(free ? '이번엔 내 마음대로 무늬를 짜 봐!' : lv ? '빈 줄에는 어떤 리본이 올까?' : '리본 무늬에 빈 줄이 있어! 어떤 리본이 올까?', free ? 'Weave your own pattern!' : 'Which ribbon comes next?'), 400); return () => timers.current.forEach(clearTimeout) }, [])
  const holes = rows.map((t, i) => (t ? -1 : i)).filter((i) => i >= 0)
  const finish = () => { setDone(true); setParty((p) => p + 1); sfx.yay(); later(() => say(free ? '나만의 스카프 완성! 펄럭펄럭!' : '무늬 완성! 스카프가 됐어! 펄럭펄럭!', 'The scarf is ready!'), 300) }
  const put = (c: Rib, i = holes[0]) => {
    if (done || busy || i === undefined || rows[i]) return
    const r = rows.map((x, j) => (j === i ? c : x)); setRows(r); sfx.put(); say(RIB[c][0] + '!', RIB[c][1] + '!')
    if (r.some((x) => !x)) return
    if (free) return finish()
    const want = rule(PATS[lv].rows)
    if (r[i] === want[i]) return finish()
    // 규칙과 다르면: 처음 줄부터 하나씩 반짝이며 들려주고, 그 리본은 돌아온다
    setBusy(true); later(() => { sfx.boing(); say('어, 잠깐! 위에서부터 같이 볼까?', "Let's look from the top!") }, 500)
    for (let k = 0; k < 4; k++) later(() => { setGlow(k); say(RIB[want[k]][0] + '!', RIB[want[k]][1] + '!') }, 2000 + k * 900)
    later(() => { setGlow(-1); setRows((x) => x.map((y, j) => (j === i ? null : y))); setBusy(false); sfx.pop(); say('그다음에는 무엇이 올까?', 'What comes next?') }, 2000 + 4 * 900 + 300)
  }
  const rowAt = (e: { clientX: number; clientY: number }) => { const els = [...(loom.current?.querySelectorAll('.lrow') ?? [])] as HTMLElement[]; return els.findIndex((el) => { const q = el.getBoundingClientRect(); return e.clientY > q.top - 10 && e.clientY < q.bottom + 10 && e.clientX > q.left - 40 && e.clientX < q.right + 40 }) }
  const picks: Rib[] = free ? ['pink', 'blue', 'yellow', 'mint', 'purple'] : PATS[lv].pick
  if (import.meta.env.DEV) (window as unknown as { loom: unknown }).loom = { lv, rows, done, busy, free }
  return <>
    <img className="wbg" src={bgRoom} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`무늬 ${lv + 1}`}>{[...PATS, null].map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    {!done ? <div className="loom" ref={loom}>
      {rows.map((t, i) => <div key={i} className={`lrow ${t ? 'on' : 'hole'} ${glow === i ? 'glow' : ''}`} style={t ? { background: RIB[t][2] } : undefined} aria-label={t ? RIB[t][0] : '빈 줄'} />)}
    </div> : <svg className="scarf" viewBox="0 0 400 200" aria-label="스카프"><g className="wave">{rows.map((t, i) => <rect key={i} x="20" y={20 + i * (160 / rows.length)} width="360" height={160 / rows.length + 1} fill={RIB[t!][2]} />)}<path d="M20 20v160M380 20v160" stroke="#fff8" strokeWidth="6" strokeDasharray="4 10" /></g></svg>}
    {!done && <div className="tray wtray">{picks.map((c) => <DragCard key={c} label={RIB[c][0] + ' 리본'} art={<svg viewBox="0 0 60 60"><rect x="6" y="20" width="48" height="20" rx="10" fill={RIB[c][2]} /></svg>} onTap={() => put(c)} onDrop={(e) => { const i = rowAt(e); put(c, i >= 0 && !rows[i] ? i : undefined) }} />)}</div>}
    {done && <Btn label="다음" className="go big wgo" onTap={() => { sfx.pop(); next() }}><NextIcon /></Btn>}
  </>
}

// ---------------------------------------------------------------- A04 가방 속 작은 모험
type It = 'mat' | 'water' | 'apple' | 'crayon' | 'paper' | 'brush' | 'hat' | 'plant' | 'ball'
const IT: Record<It, { ko: string; en: string; pic: string; use: string }> = {
  mat: { ko: '돗자리', en: 'mat', pic: matPic, use: '돗자리를 쫙 폈어!' }, water: { ko: '물', en: 'water', pic: waterPic, use: '물을 꿀꺽꿀꺽!' }, apple: { ko: '사과', en: 'apple', pic: applePic, use: '사과를 나눠 먹었어!' },
  crayon: { ko: '크레용', en: 'crayon', pic: crayonPic, use: '크레용으로 쓱쓱!' }, paper: { ko: '종이', en: 'paper', pic: paperPic, use: '종이를 쫙 폈어!' }, brush: { ko: '붓', en: 'brush', pic: brushPic, use: '붓으로 알록달록 칠했어!' },
  hat: { ko: '모자', en: 'hat', pic: hatPic, use: '모자로 햇빛을 가렸어!' }, plant: { ko: '새싹', en: 'plant', pic: plantPic, use: '새싹을 콕 심었어!' }, ball: { ko: '공', en: 'ball', pic: ballPic, use: '공을 뻥 찼어!' },
}
const PLACES: { id: string; ko: string; en: string; bg: string; need: It[] }[] = [
  { id: 'picnic', ko: '소풍', en: 'a picnic', bg: bgPicnic, need: ['mat', 'apple', 'water'] },
  { id: 'paint', ko: '그림 수업', en: 'art class', bg: bgPaint, need: ['paper', 'crayon', 'brush'] },
  { id: 'garden', ko: '정원', en: 'the garden', bg: bgGarden, need: ['plant', 'water', 'hat'] },
]
const ITEMS: It[] = ['mat', 'water', 'apple', 'crayon', 'paper', 'brush', 'hat', 'plant', 'ball']
function Bag({ back }: { back: () => void }) {
  const [place, setPlace] = useState(-1), [bag, setBag] = useState<It[]>([]), [phase, setPhase] = useState<'pack' | 'there'>('pack'), [used, setUsed] = useState(-1), [party, setParty] = useState(0)
  const timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const P = PLACES[place]
  const choose = (i: number) => { setPlace(i); setBag([]); setPhase('pack'); setUsed(-1); sfx.pop(); later(() => say(`${PLACES[i].ko}에 가자! 무엇이 필요할까? 가방에 세 개를 넣어 줘.`, `Let's go to ${PLACES[i].en}! Pack three things.`), 200) }
  const add = (t: It) => { if (phase !== 'pack' || bag.includes(t)) return; if (bag.length >= 3) { sfx.tap(); return say('가방이 꽉 찼어! 가방에서 빼려면 톡 눌러 줘.', 'The bag is full!') } setBag((b) => [...b, t]); sfx.put(); say(IT[t].ko + '!', IT[t].en + '!') }
  const takeOut = (t: It) => { if (phase !== 'pack') return; setBag((b) => b.filter((x) => x !== t)); sfx.pop() }
  const go = () => {
    if (!bag.length) { sfx.tap(); return say('가방에 무엇을 넣을까?', 'What goes in the bag?') }
    setPhase('there'); sfx.whee(); say(`${P.ko} 도착!`, `We're at ${P.en}!`)
    const missing = P.need.filter((x) => !bag.includes(x)), all = [...bag, ...missing]
    all.forEach((t, i) => later(() => { setUsed(i); sfx.pop(); say(missing.includes(t) ? `${IT[t].ko}가 없네? 친구가 빌려 줬어! ${IT[t].use}` : IT[t].use, IT[t].en + '!') }, 1500 + i * 2600))
    later(() => { setParty((p) => p + 1); sfx.yay(); say(`즐거운 ${P.ko}였어! 다른 곳에도 가 볼까?`, 'What a fun day!') }, 1500 + all.length * 2600)
  }
  const missing = P ? P.need.filter((x) => !bag.includes(x)) : []
  if (import.meta.env.DEV) (window as unknown as { bag: unknown }).bag = { place, bag, phase, used }
  return <>
    <img className="wbg" src={P && phase === 'there' ? P.bg : bgRoom} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={place >= 0 ? () => { sfx.pop(); setPlace(-1) } : back} />
    {place < 0 ? <div className="wmenu">{PLACES.map((x, i) => <button key={x.id} type="button" className="card wcard wplace" aria-label={x.ko} onClick={() => choose(i)}><img src={x.bg} alt="" draggable={false} /></button>)}</div>
      : phase === 'pack' ? <>
        <div className="wplacepic" aria-hidden><img src={P.bg} alt="" /></div>
        <div className="wbag" aria-label="가방"><img className="wbagpic" src={bagPic} alt="" draggable={false} /><div className="win">{bag.map((t) => <button key={t} type="button" className="wthing" aria-label={IT[t].ko + ' 빼기'} onClick={() => takeOut(t)}><img src={IT[t].pic} alt="" draggable={false} /></button>)}</div></div>
        <div className="tray wtray witems">{ITEMS.filter((t) => !bag.includes(t)).map((t) => <DragCard key={t} label={IT[t].ko} art={<img src={IT[t].pic} alt="" draggable={false} />} onTap={() => add(t)} onDrop={() => add(t)} />)}</div>
        <Btn label="출발" className={`go big wgo ${bag.length === 3 ? 'call' : ''}`} onTap={go}><NextIcon /></Btn>
      </> : <div className="wthere">
        <img className="wgirl" src={used >= 0 ? girlHi : girl} alt="" draggable={false} />
        <div className="wused">{[...bag, ...missing].map((t, i) => <span key={t} className={`wuse ${i <= used ? 'on' : ''} ${missing.includes(t) ? 'lent' : ''}`}><img src={IT[t].pic} alt="" /></span>)}</div>
      </div>}
  </>
}

// ---------------------------------------------------------------- A02 비 오는 날의 축제
type Wear = 'umbrella' | 'boots' | 'coat' | 'hat'
const WEAR: Record<Wear, { ko: string; en: string; rain: string; sun: string }> = {
  umbrella: { ko: '우산', en: 'umbrella', rain: '우산이 빗방울을 톡톡 막아 줘!', sun: '우산으로 그늘도 만들 수 있네!' },
  boots: { ko: '장화', en: 'boots', rain: '장화 신고 물웅덩이에서 찰박찰박!', sun: '장화 신고 콩콩 걸어!' },
  coat: { ko: '비옷', en: 'raincoat', rain: '비옷이 있으니 젖지 않아!', sun: '비옷도 멋지다!' },
  hat: { ko: '모자', en: 'hat', rain: '모자가 머리를 가려 줘!', sun: '모자가 햇볕을 가려 줘서 시원해!' },
}
const WearPic = ({ w }: { w: Wear }) => w === 'umbrella' ? <svg viewBox="0 0 120 100"><Umbrella /></svg> : <img src={w === 'boots' ? bootsPic : w === 'coat' ? coatPic : hatPic} alt="" draggable={false} />
function Rain({ back }: { back: () => void }) {
  const [sky, setSky] = useState<'rain' | 'sun'>('rain'), [on, setOn] = useState<Wear[]>([]), [out, setOut] = useState(false), [party, setParty] = useState(0)
  const timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => { later(() => say('창밖을 봐! 비가 와. 축제에 가려면 무엇을 챙길까?', "Look! It's raining. What should we take?"), 400); return () => timers.current.forEach(clearTimeout) }, [])
  const toggle = (w: Wear) => { if (out) return; setOn((x) => (x.includes(w) ? x.filter((y) => y !== w) : [...x, w])); sfx.wear(); say(WEAR[w].ko + '!', WEAR[w].en + '!') }
  const goOut = () => {
    setOut(true); sfx.whee(); say(sky === 'rain' ? '축제에 나가자! 비가 주룩주룩!' : '해가 쨍쨍! 축제에 나가자!', "Let's go to the festival!")
    const list = on
    list.forEach((w, i) => later(() => { sfx[w === 'boots' && sky === 'rain' ? 'water' : 'pop'](); say(WEAR[w][sky], WEAR[w].en + '!') }, 1800 + i * 2400))
    later(() => {
      setParty((p) => p + 1); sfx.yay()
      if (sky === 'rain') { say(list.length ? '와, 비가 그치고 해가 났어! 이번엔 무엇을 챙길까?' : '빗방울이 차갑다! 다음엔 무엇을 챙겨 볼까? 어, 해가 났어!', 'The sun is out!'); later(() => { setSky('sun'); setOut(false) }, 2600) }
      else say('신나는 축제였어!', 'What a fun festival!')
    }, 1800 + list.length * 2400)
  }
  if (import.meta.env.DEV) (window as unknown as { rain: unknown }).rain = { sky, on, out }
  return <>
    <img className={`wbg ${sky === 'rain' && out ? 'dim' : ''}`} src={out ? bgYard : bgRoom} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back} />
    {!out && <div className={`wwindow ${sky}`} aria-label={sky === 'rain' ? '비 오는 창밖' : '해 뜬 창밖'}>{sky === 'rain' ? <svg viewBox="0 0 200 150"><rect width="200" height="150" fill="#9fb6c8" /><path d="M40 50q0-20 24-20 8-16 30-10 26-4 30 18 22 0 20 18H40z" fill="#e6eef5" />{Array.from({ length: 14 }, (_, i) => <path key={i} className="drop" d={`M${12 + i * 13} ${80 + (i % 3) * 18}l-4 12`} stroke="#eaf6ff" strokeWidth="4" strokeLinecap="round" style={{ animationDelay: `${(i % 5) * 0.15}s` }} />)}</svg>
      : <svg viewBox="0 0 200 150"><rect width="200" height="150" fill="#bfe3f8" /><circle cx="100" cy="70" r="30" fill="#ffd166" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M100 28v-14" stroke="#ffd166" strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 45} 100 70)`} />)}</svg>}</div>}
    <div className={`wkid ${out ? 'out' : ''}`}>
      <img src={on.length && out ? girlHi : girl} alt="" draggable={false} />
      {on.map((w) => <span key={w} className={`wwear ${w}`} aria-hidden><WearPic w={w} /></span>)}
      {out && sky === 'rain' && <svg className="wrain" viewBox="0 0 200 300" aria-hidden>{Array.from({ length: 22 }, (_, i) => <path key={i} className={`drop ${on.includes('umbrella') && i % 5 > 0 && i > 4 && i < 18 ? 'stop' : ''}`} d={`M${8 + i * 9} ${(i * 37) % 120}l-4 14`} stroke="#9ad0f5" strokeWidth="4" strokeLinecap="round" style={{ animationDelay: `${(i % 7) * 0.12}s` }} />)}</svg>}
      {out && sky === 'rain' && on.includes('boots') && <span className="wsplash" aria-hidden />}
    </div>
    {!out && <div className="tray wtray">{(Object.keys(WEAR) as Wear[]).map((w) => <DragCard key={w} label={WEAR[w].ko} on={on.includes(w)} art={<WearPic w={w} />} onTap={() => toggle(w)} onDrop={() => { if (!on.includes(w)) toggle(w) }} />)}</div>}
    {!out && <Btn label="나가기" className="go big wgo call" onTap={goOut}><NextIcon /></Btn>}
  </>
}
