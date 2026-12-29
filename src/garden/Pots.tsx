// 물 한 방울과 두 화분 (기획 v2.0 D03): 같은 씨앗을 심은 화분 둘. 물·햇빛을 화분마다 다르게 해 보고
// 시계 단추로 시간을 빨리 보내며 두 화분이 어떻게 다르게 자라는지 견준다.
//  - 손가락 놀이: 씨앗 봉투·물뿌리개·해·구름을 화분으로 끌어 놓는다 (물뿌리개는 화분 위에 대고 있으면 졸졸 계속 준다). 톡 골라서 화분을 눌러도 된다.
//  - 실패가 없다: 물을 안 주면 그대로 기다리고(시들지 않는다), 그늘이면 햇빛을 찾아 키만 쭉 크고, 물이 많으면 받침에 물이 고여 천천히 자란다. 언젠가는 둘 다 꽃이 핀다.
//  - 빨리 감기는 진짜 시간이 아니라고 말해 준다 (시계 단추에도 빨리 감기 표시).
//  - 노는 동안만 남는다 (만든 작품이 아니라 실험이라 저장하지 않는다).
import { useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { Btn, RoomBar } from '../core/ui'
import { say, sayEnMore } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-garden-bg.webp'
import './pots.css'

type Tool = 'seed' | 'can' | 'sun' | 'cloud'
interface Pot { seed: boolean; g: number; w: number; shade: boolean }
const NAME = ['분홍 화분', '파란 화분'], NAME_EN = ['The pink pot', 'The blue pot'], POT = ['#f3a0b5', '#8fcdf4'], RIM = ['#e07f99', '#62b2e6']
const PETAL = ['#ff8fb1', '#ffd166', '#c9a2f0', '#ff9e7a']
const STEM = [0, 40, 80, 110, 125]
const HINT: [string, string][] = [
  ['구름을 화분 하나에만 올려 볼까? 그러고 나서 시계를 눌러 봐.', 'Put the cloud on one pot. Then tap the clock.'],
  ['이번엔 한 화분에만 물을 줘 볼까?', 'This time, water just one pot.'],
  ['이번엔 한 화분에 물을 아주 많이 줘 볼까?', 'Give one pot lots of water.'],
]
const fresh = (): Pot[] => [{ seed: false, g: 0, w: 0, shade: false }, { seed: false, g: 0, w: 0, shade: false }]
/** 물·햇빛에 따라 한 번에 자라는 만큼 (물이 없으면 0, 많거나 그늘이면 절반) */
const rate = (p: Pot) => (!p.w ? 0 : p.w >= 3 ? 0.5 : 1) * (p.shade ? 0.5 : 1)
const stemH = (p: Pot) => { const a = Math.floor(p.g), b = Math.min(4, a + 1), k = p.g - a; return (STEM[a] + (STEM[b] - STEM[a]) * k) * (p.shade ? 1.35 : 1) }

export default function Pots({ back }: { back: () => void }) {
  const [pots, setPots] = useState(fresh), [tool, setTool] = useState<Tool | null>(null), [pred, setPred] = useState(-1), [round, setRound] = useState(0)
  const [night, setNight] = useState(0), [done, setDone] = useState(false), [pour, setPour] = useState(-1), [grew, setGrew] = useState<number[]>([])
  const [fly, setFly] = useState<{ t: Tool; x: number; y: number } | null>(null)
  const st = useRef({ pots, pred, round, done, busy: false, said: new Set<string>() }); Object.assign(st.current, { pots, pred, round, done }) // 같은 상자를 고쳐 쓴다 (새로 만들면 기다리는 일이 옛 상자를 고친다)
  const tapAt = useRef<[number, number] | null>(null), potEl = useRef<(HTMLDivElement | null)[]>([]), timers = useRef<number[]>([]), drag = useRef<{ t: Tool; x: number; y: number; moved: boolean; over: number; tick: number } | null>(null)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => {
    later(() => say('두 화분에 같은 씨앗을 심어 볼까? 씨앗 봉투를 화분으로 끌어 봐!', "Let's plant the same seed in two pots!"), 400)
    return () => { timers.current.forEach(clearTimeout); clearInterval(drag.current?.tick) }
  }, [])
  const planted = pots[0].seed && pots[1].seed
  /** 처음 한 번만 영어 한 줄 (한국어 말이 끝난 뒤) */
  const once = (k: string, ko: string, koEn: string, en: string) => { if (st.current.said.has(k)) return say(ko, koEn); st.current.said.add(k); say(ko, koEn, () => sayEnMore(en)) }
  const set = (i: number, f: (p: Pot) => Pot) => { const n = st.current.pots.map((p, j) => (j === i ? f(p) : p)); st.current.pots = n; setPots(n); return n }

  /** 도구를 화분 i 에 쓴다 */
  const use = (t: Tool, i: number) => {
    const p = st.current.pots[i]
    if (st.current.busy) return
    if (t === 'seed') {
      if (p.seed) { sfx.tap(); return say(`${NAME[i]}에는 벌써 씨앗이 있어!`, `${NAME_EN[i]} has a seed!`) }
      sfx.put(); const n = set(i, (q) => ({ ...q, seed: true }))
      if (n[0].seed && n[1].seed) {
        setTool(null)
        return say('씨앗을 다 심었어! 물을 주고 시계를 눌러 봐. 진짜 식물은 여러 날 걸리는데, 여기서는 빨리 보여 줄게.', 'All planted! Water them and tap the clock.', () => { sayEnMore('Plant a seed.'); later(() => say(...HINT[Math.min(st.current.round, HINT.length - 1)]), 2200) })
      }
      return once('seed', '콕! 씨앗을 심었어. 다른 화분에도 심어 줘.', 'We planted a seed!', 'Plant a seed.')
    }
    if (!p.seed) { sfx.tap(); return say('먼저 씨앗을 심어 볼까?', 'Plant a seed first!') }
    if (t === 'can') {
      if (p.w >= 3) { sfx.tap(); return say('이제 충분해! 받침에 물이 고였어.', "That's plenty!") }
      sfx.water(); const w = p.w + 1; set(i, (q) => ({ ...q, w }))
      if (w === 3) return say('물이 너무 많아서 받침에 물이 고였어. 뿌리도 숨을 쉬어야 해!', 'Too much water! The roots need air too.')
      return once('water', w === 1 ? '촉촉! 물을 줬어.' : '물을 조금 더 줬어.', 'Splash!', 'Water the plant.')
    }
    if (t === 'cloud') {
      if (p.shade) { sfx.tap(); return say(`${NAME[i]}은 벌써 그늘이야.`, `${NAME_EN[i]} is in the shade.`) }
      sfx.pop(); set(i, (q) => ({ ...q, shade: true })); return say(`${NAME[i]}에 구름이 와서 그늘이 됐어. 어느 화분이 더 잘 자랄까?`, `${NAME_EN[i]} is in the shade. Which will grow more?`)
    }
    if (p.shade) { sfx.twinkle(); set(i, (q) => ({ ...q, shade: false })); return say(`${NAME[i]}에 햇빛이 반짝!`, `Sunshine on ${NAME_EN[i].toLowerCase()}!`) }
    sfx.tap(); say(`${NAME[i]}은 벌써 햇빛을 받고 있어.`, `${NAME_EN[i]} is in the sun.`)
  }
  /** 도구 없이 화분을 누르면: 심었으면 '이 화분이 더 잘 자랄 것 같아' 고르기 (안 골라도 된다) */
  const tapPot = (i: number) => {
    if (tool) return use(tool, i)
    const p = st.current.pots[i]
    if (!p.seed) { sfx.tap(); return say('씨앗 봉투를 끌어다 심어 줘!', 'Plant a seed!') }
    if (st.current.done) return say(`${NAME[i]}의 꽃이야! 예쁘다.`, `${NAME_EN[i]} has a flower!`)
    sfx.pop(); setPred(i); say(`${NAME[i]}이 더 잘 자랄 것 같아? 시계를 눌러 보자!`, `You think ${NAME_EN[i].toLowerCase()} will grow more? Tap the clock!`)
  }

  /** 시간을 빨리 보낸다: 밤이 한 번 지나고 두 화분이 물·햇빛만큼 자라고 물을 하나씩 쓴다 */
  const time = () => {
    const c = st.current
    if (c.busy || !planted || c.done) return
    c.busy = true; setTool(null); sfx.swish(); setNight((k) => k + 1)
    later(() => {
      const old = c.pots, add = old.map(rate), n = old.map((p, i) => ({ ...p, g: Math.min(4, p.g + add[i]), w: Math.max(0, p.w - 1) }))
      c.pots = n; setPots(n); c.busy = false
      setGrew(add.map((a, i) => (a > 0 && n[i].g > old[i].g ? i : -1)).filter((i) => i >= 0)); later(() => setGrew([]), 900)
      const d = n[0].g - n[1].g, big = d > 0 ? 0 : 1, small = 1 - big, why = (p: Pot, i: number) =>
        !old[i].w ? `${NAME[i]}은 물을 기다리고 있어.` : old[i].shade ? `${NAME[i]}은 그늘에서 햇빛을 찾아 키만 쭉 컸어.` : old[i].w >= 3 ? `${NAME[i]}은 받침에 물이 고여서 천천히 자라.` : p.g >= 4 ? `${NAME[i]}은 벌써 꽃이 피었어.` : ''
      let ko: string, en: string
      if (!add[0] && !add[1]) { sfx.tap(); ko = '두 화분 다 흙이 말라서 물을 기다리고 있어. 물을 줄까?'; en = 'Both pots are waiting for water.' }
      else if (Math.abs(d) < 0.01) { sfx.twinkle(); ko = add[0] === add[1] && !old[0].shade && old[0].w && old[0].w < 3 ? '두 화분이 똑같이 쑥쑥 자랐어!' : '두 화분이 똑같이 자랐어!'; en = 'They grew the same!' }
      else { sfx.twinkle(); ko = `${NAME[big]}이 더 많이 자랐어! ${why(n[small], small)}`; en = `${NAME_EN[big]} grew more!` }
      if (c.pred >= 0 && Math.abs(d) >= 0.01) { ko = (c.pred === big ? '생각한 대로야! ' : '와, 생각과 달랐네! ') + ko; setPred(-1) }
      const bloom = n.findIndex((p, i) => p.g >= 4 && old[i].g < 4)
      if (n[0].g >= 4 && n[1].g >= 4) {
        c.done = true; setDone(true); sfx.yay() // 색종이 대신 활짝 핀 두 꽃이 결과다
        return once('flower' + c.round, '두 화분 모두 꽃이 피었어! 진짜 꽃은 종류마다 좋아하는 물과 햇빛이 달라. 새로 심어서 다르게 해 볼까?', 'Both pots have flowers! Real flowers each like different water and sun.', 'I see a flower.')
      }
      if (bloom >= 0) return once('flower' + c.round, `${ko} ${NAME[bloom]}에 꽃이 피었어!`, `${en} A flower!`, 'I see a flower.')
      say(ko, en)
    }, 1500)
  }
  const again = () => {
    sfx.pop(); const r = round + 1; setRound(r); setDone(false); setPred(-1); const n = fresh(); st.current.pots = n; setPots(n); st.current.done = false
    say('새 씨앗이야! 다시 두 화분에 심어 볼까?', "New seeds! Let's plant them again.")
  }

  // ---- 끌기: 도구를 누른 채 움직이면 따라오고, 화분 위에서 놓으면 쓴다. 물뿌리개는 화분 위에 있는 동안 졸졸 준다
  const potAt = (x: number, y: number) => potEl.current.findIndex((el) => { const r = el?.getBoundingClientRect(); return !!r && x >= r.left && x <= r.right && y >= r.top - 40 && y <= r.bottom })
  const down = (t: Tool) => (e: RPE) => { drag.current = { t, x: e.clientX, y: e.clientY, moved: false, over: -1, tick: 0 }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e: RPE) => {
    const d = drag.current; if (!d) return
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return
    if (!d.moved) { d.moved = true; sfx.pick() }
    setFly({ t: d.t, x: e.clientX, y: e.clientY })
    if (d.t !== 'can') return
    const o = potAt(e.clientX, e.clientY)
    if (o === d.over) return
    d.over = o; clearInterval(d.tick); clearTimeout(d.tick); setPour(-1)
    // 지나가기만 하면 붓지 않는다: 화분 위에 잠깐 머물면 그때부터 졸졸
    if (o >= 0) d.tick = window.setTimeout(() => { if (drag.current !== d || d.over !== o) return; setPour(o); use('can', o); d.tick = window.setInterval(() => { if (st.current.pots[o].w < 3) use('can', o) }, 900) }, 350)
  }
  const up = (e: RPE) => {
    const d = drag.current; drag.current = null; setFly(null); setPour(-1)
    if (!d) return
    clearInterval(d.tick); clearTimeout(d.tick)
    if (!d.moved) { sfx.tap(); const on = tool === d.t ? null : d.t; setTool(on); if (on) say(...TOOL_SAY[on]); return }
    if (d.t === 'can') return
    const o = potAt(e.clientX, e.clientY); if (o >= 0) use(d.t, o)
  }
  const tools: Tool[] = planted ? ['can', 'sun', 'cloud'] : ['seed', 'can', 'sun', 'cloud']

  if (import.meta.env.DEV) (window as unknown as { pots: unknown }).pots = { pots, pred, round, done, tool }
  return <div className="pots">
    <img className="pbg" src={bg} alt="" draggable={false} />
    <RoomBar back={back} />
    <div className="pstand" aria-hidden><i /><b /><b /></div>
    {pots.map((p, i) => <div key={i} ref={(el) => { potEl.current[i] = el }} className={`ppot p${i} ${grew.includes(i) ? 'grew' : ''} ${pour === i ? 'wet' : ''}`}>
      <button type="button" className="ptap" aria-label={NAME[i] + (p.seed ? '' : ' (빈 화분)')} onPointerDown={(e) => { tapAt.current = [e.clientX, e.clientY] }}
        onPointerUp={(e) => { const a = tapAt.current; tapAt.current = null; if (a && Math.hypot(e.clientX - a[0], e.clientY - a[1]) < 14) tapPot(i) }} onClick={(e) => { if (!e.detail) tapPot(i) }}>
        <PotArt p={p} i={i} round={round} pred={pred === i} />
      </button>
    </div>)}
    <div className={`ptools ${planted ? 'n3' : ''}`}>
      {tools.map((t) => <button key={t} type="button" aria-label={TOOL_NAME[t]} aria-pressed={tool === t} className={`btn ptool ${tool === t ? 'on' : ''} ${t === 'seed' && !planted ? 'call' : ''}`}
        onPointerDown={down(t)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { clearInterval(drag.current?.tick); drag.current = null; setFly(null); setPour(-1) }}>{ICON[t]}</button>)}
    </div>
    {planted && !done && <Btn label="시간 빨리 보내기 (진짜보다 빨라요)" className={`ptime ${tool ? '' : 'call'}`} onTap={time}>{CLOCK}</Btn>}
    {done && <Btn label="새로 심기" className="ptime call" onTap={again}>{ICON.seed}</Btn>}
    {fly && <div className={`pfly ${fly.t} ${pour >= 0 ? 'pour' : ''}`} style={{ left: fly.x, top: fly.y }} aria-hidden>{ICON[fly.t]}</div>}
    {night > 0 && <div className="pnight" key={night} aria-hidden><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="22" fill="#fff3b0" /><circle cx="60" cy="42" r="20" fill="#2c3e78" /></svg></div>}
  </div>
}

const TOOL_NAME: Record<Tool, string> = { seed: '씨앗 봉투', can: '물뿌리개', sun: '햇빛', cloud: '구름 그늘' }
const TOOL_SAY: Record<Tool, [string, string]> = {
  seed: ['씨앗이야! 화분을 눌러서 심어 줘.', 'Seeds! Tap a pot.'],
  can: ['물뿌리개! 물을 줄 화분을 눌러 봐.', 'Watering can! Tap a pot.'],
  sun: ['햇빛! 햇빛을 줄 화분을 눌러 봐.', 'Sunshine! Tap a pot.'],
  cloud: ['구름! 그늘을 만들 화분을 눌러 봐.', 'A cloud! Tap a pot.'],
}
const V = (d: ReactNode) => <svg viewBox="0 0 64 64">{d}</svg>
const ICON: Record<Tool, ReactNode> = {
  seed: V(<><path d="M14 12h36l-3 44H17z" fill="#f2d3a0" /><path d="M14 12h36v8H14z" fill="#e0b070" /><circle cx="32" cy="36" r="7" fill="#ffd166" />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="32" cy="27" r="5" fill="#ff8fb1" transform={`rotate(${a} 32 36)`} />)}<circle cx="32" cy="36" r="4" fill="#ffd166" /><ellipse cx="24" cy="50" rx="3" ry="4" fill="#8a5a3c" /><ellipse cx="40" cy="50" rx="3" ry="4" fill="#8a5a3c" /></>),
  can: V(<><path d="M18 26H44L46 54Q46 58 42 58H20Q16 58 16 54Z" fill="#7fbde6" /><path d="M17 36 4 20M2 24 10 15" stroke="#7fbde6" strokeWidth="7" strokeLinecap="round" /><path d="M44 30Q60 28 57 42 55 50 45 48" fill="none" stroke="#5aa2d2" strokeWidth="6" strokeLinecap="round" /><rect x="15" y="23" width="32" height="7" rx="3.5" fill="#a9d8f5" /><path d="M31 37q-7 9 0 12 7-3 0-12z" fill="#fff" /></>),
  sun: V(<><circle cx="32" cy="32" r="13" fill="#ffd166" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M32 12V5" stroke="#ffc233" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45} 32 32)`} />)}</>),
  cloud: V(<path d="M18 48c-7 0-12-5-12-11 0-6 5-10 11-10 2-8 8-13 15-13 9 0 15 6 16 14 6 0 10 5 10 10 0 6-5 10-11 10z" fill="#b9c8de" />),
}
const CLOCK = V(<><circle cx="30" cy="34" r="22" fill="#fff8e6" /><circle cx="30" cy="34" r="22" fill="none" stroke="#ffb45c" strokeWidth="5" /><path d="M30 20v14l9 6" stroke="#8a5a3c" strokeWidth="5" strokeLinecap="round" fill="none" /><path d="M44 6l9 7-9 7zM52 6l9 7-9 7z" fill="#69c48a" /></>)

/** 화분 하나: 위쪽은 식물이 자랄 자리, 아래는 화분과 받침. 화분 몸에 물방울 세 칸 */
function PotArt({ p, i, round, pred }: { p: Pot; i: number; round: number; pred: boolean }) {
  const s = Math.floor(p.g), h = stemH(p), top = 200 - h, leaf = p.shade ? '#b9dc8e' : '#6fc274', petal = PETAL[round % PETAL.length]
  return <svg viewBox="0 0 200 300" aria-hidden>
    {!p.shade && p.seed && <circle cx="100" cy="90" r="80" fill={`url(#psun${i})`} />}
    <defs><radialGradient id={`psun${i}`}><stop offset="0" stopColor="#fff3b0" stopOpacity=".7" /><stop offset="1" stopColor="#fff3b0" stopOpacity="0" /></radialGradient></defs>
    {p.seed && s >= 1 && <path d={`M100 200V${top}`} stroke={p.shade ? '#8fbf6a' : '#4f9a48'} strokeWidth={p.shade ? 5 : 8} strokeLinecap="round" />}
    {p.seed && s >= 1 && <path d="M100 190c-18 0-30-10-30-24 18 0 30 10 30 24zM100 184c16 0 28-12 28-26-16 0-28 12-28 26z" fill={leaf} />}
    {p.seed && s >= 2 && <g transform={`translate(0 ${(top + 60) - 140})`}><path d="M100 150c-22 0-36-12-36-28 22 0 36 12 36 28zM100 142c20 0 34-14 34-30-20 0-34 14-34 30z" fill={leaf} /></g>}
    {p.seed && s === 3 && <ellipse cx="100" cy={top - 8} rx="11" ry="17" fill={petal} />}
    {p.seed && s >= 4 && <g transform={`translate(100 ${top - 6})`}>{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="0" cy="-17" rx="11" ry="16" fill={petal} transform={`rotate(${a})`} />)}<circle r="10" fill="#ffd166" /></g>}
    {/* 받침 */}
    <ellipse cx="100" cy="289" rx="80" ry="11" fill="#d9a374" />
    {p.w >= 3 && <ellipse className="ppuddle" cx="100" cy="287" rx="76" ry="8" fill="#4fa8ea" />}
    {/* 화분 */}
    <path d="M42 206h116l-14 78H56z" fill={POT[i]} />
    <rect x="36" y="196" width="128" height="18" rx="9" fill={RIM[i]} />
    <ellipse cx="100" cy="201" rx="56" ry="6" fill={p.w ? '#6a4a30' : '#b08860'} />
    {!p.w && p.seed && <path d="M76 201l6-3M112 200l7 2M96 203l4-3" stroke="#8a6440" strokeWidth="2" strokeLinecap="round" />}
    {p.seed && s === 0 && <ellipse cx="100" cy="199" rx="9" ry="5" fill="#5a3a2a" />}
    {[0, 1, 2].map((k) => <path key={k} d={`M${76 + k * 24} 236q-8 11 0 15 8-4 0-15z`} fill={k < p.w ? '#4fa8ea' : '#ffffff88'} />)}
    {p.shade && <path className="pcloud" d="M58 46c-12 0-20-7-20-16s8-15 18-15c3-10 12-16 23-16 13 0 22 8 24 19 9 0 15 6 15 13 0 8-7 15-16 15z" fill="#b9c8de" opacity=".92" transform={`translate(30 ${Math.max(-40, Math.min(4, top - (s >= 3 ? 92 : 62)))})`} />}
    {pred && <path className="pstar" d="M178 14l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd166" />}
  </svg>
}
