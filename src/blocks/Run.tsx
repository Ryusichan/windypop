// 공 굴리기 코스 (기획 v2.0 B06 '놀이공원의 움직이는 장치'): 덜 된 공 굴리기 길의 빈 자리에 길 조각을 놓고 공을 굴린다.
//  - 손가락 놀이: 내리막·직선·굽은 길·오르막 조각을 빈 자리로 끌어 놓는다 (톡 골라서 빈 자리를 눌러도 된다). 놓인 조각 위에 다른 조각을 놓으면 바뀐다.
//  - 고른 것이 움직임으로 보인다: 내리막은 공이 빨라지고, 직선은 조금씩 느려지고, 오르막은 힘이 있어야 넘는다.
//  - 실패가 없다: 길이 끊기면 폭신한 방석 앞에서, 힘이 모자라면 길 위에서 공이 얌전히 멈춘다. 왜 멈췄는지 말해 주고 고쳐 보게 한다.
//  - 빠르기 겨루기·시간·점수가 없다. 도착하는 길은 여러 가지다. 동물 친구가 옆에서 지켜본다.
//  - 정해진 판 넷은 노는 동안만 남는다. 다섯째 '내 코스'(여섯 자리, 마음대로)는 놓을 때마다 저절로 저장되어 다음에 그대로 열린다 (v3 P1-08).
//  - 도착의 기쁨은 색종이가 아니라 장면으로 보인다: 별이 뜨고 지켜보던 친구가 폴짝 뛴다.
import { useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { Btn, NextIcon, RoomBar } from '../core/ui'
import { say, sayEnMore } from '../core/voice'
import { useGame } from '../core/store'
import { sfx } from '../core/sfx'
import catPic from '../english/word/cat.webp'
import './run.css'

type Part = 'down' | 'flat' | 'curve' | 'up'
type Why = '' | 'gap' | 'flat' | 'up' | 'goal'
const PARTS: Part[] = ['down', 'curve', 'flat', 'up']
const NAME: Record<Part, string> = { down: '내리막', flat: '직선 길', curve: '굽은 길', up: '오르막' }
const COLOR: Record<Part, string> = { down: '#ff8fab', flat: '#ffc94d', curve: '#7fc4ee', up: '#8fd08a' }
/** 조각을 지나면 달라지는 높이 (칸), 그리고 굴러가며 잃는 힘 */
const DY: Record<Part, number> = { down: -2, flat: 0, curve: -1, up: 1 }, LOSS: Record<Part, number> = { down: 0.2, flat: 0.5, curve: 0.2, up: 0.2 }
const U = 100, R = 16
/** 판마다: 빈 자리 수, 출발대 높이(칸). 낮은 출발은 처음 힘이 작다 */
const ROUNDS = [{ n: 3, d0: 1 }, { n: 4, d0: 1 }, { n: 4, d0: 0.3 }, { n: 5, d0: 1 }, { n: 6, d0: 1 }]
/** 다섯째는 '내 코스': 여섯 자리를 마음대로 채우고, 저절로 저장된다 */
const MINE = 4
const isPart = (x: unknown): x is Part => x === 'down' || x === 'flat' || x === 'curve' || x === 'up'
/** 저장해 둔 내 코스 (없거나 꼴이 다르면 빈 여섯 자리) */
const mine = (): (Part | null)[] => { const s = useGame.getState().s.run?.slots; return Array.from({ length: ROUNDS[MINE].n }, (_, i) => (s && isPart(s[i]) ? s[i] : null)) }
/** 조각 안에서 t(0~1)만큼 갔을 때의 높이 변화 (굽은 길은 부드러운 S 모양) */
const shape = (k: Part, t: number) => (k === 'curve' ? DY.curve * (3 * t * t - 2 * t * t * t) : DY[k] * t)
const heights = (slots: (Part | null)[]) => { const h = [0]; slots.forEach((k, i) => h.push(h[i] + (k ? DY[k] : 0))); return h }
const startAt = (d0: number, HU: number): [number, number] => [-86, -d0 * HU * (86 / 110) - R - 7]

/** 공이 굴러갈 길을 미리 셈한다: [x, y, 초] 들과 멈춘 까닭 */
function sim(slots: (Part | null)[], d0: number, HU: number) {
  const h = heights(slots), f: [number, number, number][] = [], s0 = startAt(d0, HU)
  let t = 0, E = 0.05
  const go = (x: number, y: number, e: number, slow = 1) => { const l = f[f.length - 1], d = Math.hypot(x - l[0], y - l[1]); t += d / ((0.45 + 1.15 * Math.sqrt(Math.max(e, 0))) * U * slow); f.push([x, y, t]) }
  f.push([s0[0], s0[1], 0])
  for (let k = 1; k <= 6; k++) { const x = s0[0] * (1 - k / 6); E = 0.05 + (d0 - 0.05) * (k / 6); go(x, -d0 * HU * (-x / 110) - R - 7, E) }
  for (let i = 0; i < slots.length; i++) {
    const p = slots[i], y0 = -h[i] * HU - R - 7
    if (!p) { go(i * U + 4, y0, 0.1); return { f, why: 'gap' as Why, at: i, E } }
    for (let k = 1; k <= 12; k++) {
      const tt = k / 12, e = E - shape(p, tt) - LOSS[p] * tt
      if (e <= 0) {
        if (p === 'up') { for (let b = k - 1; b >= 0; b--) go(i * U + (b / 12) * U, y0 - shape(p, b / 12) * HU, 0.15, 0.8) }
        return { f, why: p === 'up' ? 'up' as Why : 'flat' as Why, at: i, E: 0 }
      }
      go(i * U + tt * U, y0 - shape(p, tt) * HU, e)
    }
    E = E - DY[p] - LOSS[p]
  }
  const n = slots.length, yn = -h[n] * HU - R - 7
  go(n * U + 62, yn, E); go(n * U + 95, yn + 12, E)
  return { f, why: 'goal' as Why, at: n, E }
}

export default function Run({ back }: { back: () => void }) {
  const [round, setRound] = useState(0), cfg = ROUNDS[round % ROUNDS.length]
  const [slots, setSlots] = useState<(Part | null)[]>(() => Array(ROUNDS[0].n).fill(null))
  const [tool, setTool] = useState<Part | null>(null), [phase, setPhase] = useState<'idle' | 'roll' | 'stop' | 'goal'>('idle'), [why, setWhy] = useState<Why>('')
  const [rest, setRest] = useState<[number, number] | null>(null), [mark, setMark] = useState(-1), [fast, setFast] = useState(false)
  const [fly, setFly] = useState<{ t: Part; x: number; y: number } | null>(null)
  const st = useRef({ slots, round, hu: 50, busy: false, said: new Set<string>() }); Object.assign(st.current, { slots, round }) // 같은 상자를 고쳐 쓴다
  const ball = useRef<SVGGElement | null>(null), slotEl = useRef<(SVGRectElement | null)[]>([]), raf = useRef(0), timers = useRef<number[]>([]), tapAt = useRef<[number, number] | null>(null)
  const drag = useRef<{ t: Part; x: number; y: number; moved: boolean } | null>(null), [win, setWin] = useState<[number, number]>([innerWidth, innerHeight])
  useEffect(() => { const f = () => setWin([innerWidth, innerHeight]); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  useEffect(() => {
    timers.current.push(window.setTimeout(() => say('공 굴리기 길이 덜 됐어! 길 조각을 빈 자리에 끌어다 놓고, 공 단추를 눌러 굴려 봐.', "The ball run isn't finished! Drag the pieces in, then roll the ball."), 400))
    return () => { timers.current.forEach(clearTimeout); cancelAnimationFrame(raf.current) }
  }, [])
  const once = (k: string, ko: string, koEn: string, en: string) => { if (st.current.said.has(k)) return say(ko, koEn); st.current.said.add(k); say(ko, koEn, () => sayEnMore(en)) }
  const home = () => { setRest(null); setPhase('idle'); setWhy(''); setMark(-1) }

  /** 조각을 빈 자리 i 에 놓는다 (있던 조각은 바뀐다) */
  const put = (t: Part, i: number) => {
    const c = st.current; if (c.busy) return
    sfx.put(); const n = c.slots.map((p, j) => (j === i ? t : p)); c.slots = n; setSlots(n); home()
    if (c.round % ROUNDS.length === MINE) useGame.getState().edit((g) => { g.run = { slots: n } }) // 내 코스는 묻지 않고 저장한다
    if (t === 'down') return once('down', '내리막이야! 공이 내려가면서 빨라져.', 'Down! The ball gets faster.', 'Down.')
    if (t === 'up') return once('up', '오르막이야! 힘이 있어야 넘어갈 수 있어.', 'Up! The ball needs a push.', 'Up.')
    if (t === 'curve') return say('굽은 길이야! 부드럽게 내려가.', 'A curvy road! Down it goes.')
    say('직선 길이야! 굴러가다 조금씩 느려져.', 'A flat road! The ball slows down.')
  }
  const tapSlot = (i: number) => {
    if (st.current.busy) return
    if (tool) return put(tool, i)
    const p = st.current.slots[i]; sfx.tap()
    if (!p) return say('빈 자리야! 아래 길 조각을 끌어다 놓아 줘.', 'An empty spot! Drag a piece here.')
    say(`${NAME[p]}이야. 다른 조각을 놓으면 바꿀 수 있어.`, 'You can change it with another piece.')
  }

  /** 공을 굴린다 */
  const roll = () => {
    const c = st.current; if (c.busy) return
    const r = sim(c.slots, cfg.d0, c.hu), f = r.f, end = f[f.length - 1][2]
    c.busy = true; setTool(null); setMark(-1); setWhy(''); setRest(null); setPhase('roll'); sfx.swish()
    const t0 = performance.now(); let k = 0
    const step = (now: number) => {
      const t = Math.min(end, (now - t0) / 1000)
      while (k < f.length - 2 && f[k + 1][2] < t) k++
      const a = f[k], b = f[k + 1], u = b[2] > a[2] ? (t - a[2]) / (b[2] - a[2]) : 1, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u
      ball.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((x / R) * 57.3).toFixed(0)})`)
      if (t < end) { raf.current = requestAnimationFrame(step); return }
      c.busy = false; setRest([x, y]); setWhy(r.why); setPhase(r.why === 'goal' ? 'goal' : 'stop')
      if (r.why === 'goal') {
        const quick = r.E >= 3; setFast(quick); sfx.yay()
        if (quick) return once('fast', '쌩! 공이 빠르게 도착했어! 친구가 깜짝 놀랐어.', 'Whoosh! The ball is fast!', 'The ball is fast.')
        return say('데굴데굴, 공이 천천히 도착했어! 친구가 손뼉을 쳐. 다른 길로도 만들어 볼까?', 'Roll, roll! The ball made it. Try another way?')
      }
      sfx.pop(); setMark(r.at)
      if (r.why === 'gap') return say(c.slots.every((p) => !p) ? '길이 아직 없어서 공이 방석 앞에서 멈췄어. 빈 자리에 길 조각을 놓아 줘!' : '길이 끊긴 곳에서 공이 방석 앞에 멈췄어. 반짝이는 빈 자리에 길을 놓아 줘!', 'The road stops here. Put a piece in!')
      if (r.why === 'up') return say('오르막을 다 못 올라가고 살살 내려와서 멈췄어. 앞에 내리막을 놓으면 힘이 생겨!', 'Not enough push to go up. Try a slope before it!')
      say('직선 길에서 공이 천천히 멈췄어. 내리막을 놓으면 더 멀리 갈까?', 'The ball slowed down and stopped. Try a slope!')
    }
    raf.current = requestAnimationFrame(step)
  }
  /** 다음 판으로 (to 를 주면 그 판으로). 내 코스는 저장해 둔 길을 그대로 편다 */
  const again = (to?: number) => {
    const r = to ?? round + 1, c2 = ROUNDS[r % ROUNDS.length], n = r % ROUNDS.length === MINE ? mine() : Array<Part | null>(c2.n).fill(null)
    setRound(r); st.current.slots = n; setSlots(n); home(); setTool(null)
    if (r % ROUNDS.length === MINE) return say(n.some(Boolean) ? '내 코스야! 지난번에 만든 길이 그대로 있어. 고쳐서 또 굴려 볼까?' : '내 코스야! 여섯 자리를 마음대로 채워 봐. 만든 길은 그대로 남아.', n.some(Boolean) ? 'Your own course! It is just as you left it.' : 'Your own course! Fill six spots any way you like.')
    if (c2.d0 < 1) say('새 코스야! 이번엔 출발하는 곳이 낮아서 처음 힘이 작아. 어떻게 하면 끝까지 갈까?', 'A new course! The start is low this time.')
    else say('새 코스야! 이번엔 길이 더 길어. 어떤 길을 만들까?', 'A new course! What will you build?')
  }

  // ---- 끌기: 조각을 누른 채 움직이면 따라오고, 빈 자리 위에서 놓으면 놓인다
  const slotAt = (x: number, y: number) => slotEl.current.findIndex((el) => { const r = el?.getBoundingClientRect(); return !!r && x >= r.left && x <= r.right && y >= r.top - 20 && y <= r.bottom + 20 })
  const down = (t: Part) => (e: RPE) => { drag.current = { t, x: e.clientX, y: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e: RPE) => {
    const d = drag.current; if (!d) return
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return
    if (!d.moved) { d.moved = true; sfx.pick() }
    setFly({ t: d.t, x: e.clientX, y: e.clientY }); setMark(slotAt(e.clientX, e.clientY))
  }
  const up = (e: RPE) => {
    const d = drag.current; drag.current = null; setFly(null)
    if (!d) return
    if (!d.moved) { sfx.tap(); const on = tool === d.t ? null : d.t; setTool(on); if (on) say(`${NAME[on]}! 놓을 자리를 눌러 봐.`, 'Tap a spot!'); return }
    setMark(-1); const o = slotAt(e.clientX, e.clientY); if (o >= 0) put(d.t, o)
  }

  // ---- 그리기: 길 전체가 화면에 들어오게 맞춘다 (같은 비율로 줄이고 옮긴다. 기울기는 그대로)
  // 높이 한 칸(HU)은 보통 50. 낮은 화면에서 길이 높아지면 길 자리가 56px 보다 작아지므로, 그때는 높이 칸을 줄여 자리 크기를 지킨다 (기울기 차이는 그대로 보인다)
  const n = slots.length, h = heights(slots), tray = Math.max(84, Math.min(132, win[1] * 0.19)), sh = Math.max(120, win[1] - tray), vw = Math.max(700, (500 * win[0]) / sh)
  const span = Math.max(cfg.d0, ...h) - Math.min(...h), kmin = Math.min(1.4, 60 / ((sh / 500) * U)), HU = Math.max(14, Math.min(50, (372 / kmin - 170) / Math.max(1, span)))
  st.current.hu = HU
  const ys = h.map((v) => -v * HU), top = Math.min(-cfg.d0 * HU, ...ys) - 70, gy = Math.max(...ys) + 84
  const x0 = -150, x1 = n * U + 250, k = Math.min((vw - 80) / (x1 - x0), 372 / (gy + 16 - top), 1.4), tx = vw / 2 - (k * (x0 + x1)) / 2, ty = 482 - k * (gy + 16)
  const s0 = startAt(cfg.d0, HU), at = rest ?? s0, full = slots.every(Boolean)
  const rail = (i: number, p: Part) => 'M' + Array.from({ length: 13 }, (_, j) => `${(i * U + (j / 12) * U).toFixed(1)} ${(ys[i] - shape(p, j / 12) * HU).toFixed(1)}`).join('L')

  if (import.meta.env.DEV) (window as unknown as { run: unknown }).run = { slots, round, phase, why, tool, fast, mine: round % ROUNDS.length === MINE }
  return <div className="run">
    <RoomBar back={back} />
    <svg className="rstage" viewBox={`0 0 ${vw.toFixed(0)} 500`} aria-hidden={false}>
      <g className="rworld" style={{ transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(3)})` }}>
        <rect x="-4000" y={gy} width="9000" height="4000" fill="#9bd18a" /><rect x="-4000" y={gy} width="9000" height="10" fill="#b6e3a0" />
        {/* 기둥: 길은 모두 기둥 위에 놓인다 */}
        {ys.map((y, i) => <rect key={i} x={i * U - 6} y={y} width="12" height={gy - y} rx="5" fill="#d8b089" />)}
        <rect x={n * U + 89} y={ys[n]} width="12" height={gy - ys[n]} rx="5" fill="#d8b089" />
        {/* 출발대 */}
        <path d={`M-118 ${-cfg.d0 * HU - 4}H-96V${gy}H-118z`} fill="#c9a2f0" /><path d={`M-110 ${-cfg.d0 * HU}L0 0`} stroke="#b48ae6" strokeWidth="14" strokeLinecap="round" />
        <path d={`M-112 ${-cfg.d0 * HU - 6}v-44l26 11-26 11`} fill="#ff8fab" stroke="#ff8fab" strokeWidth="4" strokeLinejoin="round" />
        {/* 도착 바구니 */}
        <path d={`M${n * U} ${ys[n]}H${n * U + 64}`} stroke="#b48ae6" strokeWidth="14" strokeLinecap="round" />
        <path d={`M${n * U + 62} ${ys[n] - 26}v30q0 12 12 12h42q12 0 12-12v-30`} fill="none" stroke="#ffb45c" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <path className={phase === 'goal' ? 'rstar on' : 'rstar'} d="M0-22l6 13 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z" fill="#ffd166" transform={`translate(${n * U + 95} ${ys[n] - 62})`} />
        {/* 길 조각과 빈 자리 */}
        {slots.map((p, i) => <g key={i}>
          {p ? <><path d={rail(i, p)} fill="none" stroke={COLOR[p]} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /><path d={rail(i, p)} fill="none" stroke="#ffffff66" strokeWidth="4" strokeLinecap="round" transform="translate(0 -3)" /></>
            : <><rect className={`rhole ${mark === i ? 'call' : ''}`} x={i * U + 8} y={ys[i] - 26} width={U - 16} height="52" rx="18" /><path d={`M${i * U + 50} ${ys[i] - 12}v24M${i * U + 38} ${ys[i]}h24`} stroke="#fff" strokeWidth="6" strokeLinecap="round" />
              {(i === 0 || slots[i - 1]) && <ellipse cx={i * U + 26} cy={ys[i] - 30} rx="12" ry="18" fill="#ffc2d1" />}</>}
          <rect ref={(el) => { slotEl.current[i] = el }} className={`rslot ${p && mark === i ? 'call' : ''}`} role="button" tabIndex={0} aria-label={`길 자리 ${i + 1}` + (p ? ` (${NAME[p]})` : ' (빈 자리)')} x={i * U} y={Math.min(ys[i], ys[i + 1]) - 50} width={U} height={Math.abs(ys[i + 1] - ys[i]) + 100} rx="20"
            onPointerDown={(e) => { tapAt.current = [e.clientX, e.clientY] }} onPointerUp={(e) => { const a = tapAt.current; tapAt.current = null; if (a && Math.hypot(e.clientX - a[0], e.clientY - a[1]) < 14) tapSlot(i) }} onKeyDown={(e) => { if (e.key === 'Enter') tapSlot(i) }} />
        </g>)}
        {/* 지켜보는 동물 친구 (땅 위에 서 있다) */}
        <image className={`rpet ${phase}`} href={catPic} x={n * U + 140} y={gy - 96} width="100" height="100" />
        <g ref={ball} transform={`translate(${at[0].toFixed(1)} ${at[1].toFixed(1)})`}><circle r={R} fill="#f4576b" /><path d={`M-${R - 3} 0A${R - 3} ${R - 3} 0 0 1 ${R - 3} 0`} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><circle cx="-5" cy="-6" r="3.5" fill="#ffffffaa" /></g>
      </g>
    </svg>
    <div className="rtray">
      {PARTS.map((t) => <button key={t} type="button" aria-label={NAME[t]} aria-pressed={tool === t} className={`btn rpart ${tool === t ? 'on' : ''}`}
        onPointerDown={down(t)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; setFly(null); setMark(-1) }}>{ICON[t]}</button>)}
      <Btn label="공 굴리기" className={`rgo ${full && phase === 'idle' && !tool ? 'call' : ''}`} onTap={roll}>{GO}</Btn>
      {phase === 'goal' && <Btn label="새 코스" className="rnext call" onTap={() => again()}><NextIcon /></Btn>}
      {round % ROUNDS.length !== MINE && phase !== 'roll' && <Btn label="내 코스" className="rmine" onTap={() => again(MINE)}>{MINE_ICON}</Btn>}
    </div>
    {fly && <div className="rfly" style={{ left: fly.x, top: fly.y }} aria-hidden>{ICON[fly.t]}</div>}
  </div>
}

const V = (d: ReactNode) => <svg viewBox="0 0 64 64">{d}</svg>
const line = (t: Part, d: string) => V(<><path d={d} fill="none" stroke={COLOR[t]} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 58h48" stroke="#d8b089" strokeWidth="5" strokeLinecap="round" /></>)
const ICON: Record<Part, ReactNode> = { down: line('down', 'M9 12 55 46'), flat: line('flat', 'M9 32H55'), curve: line('curve', 'M9 16C30 16 34 44 55 44'), up: line('up', 'M9 46 55 22') }
const GO = V(<><circle cx="26" cy="34" r="20" fill="#f4576b" /><path d="M11 34a15 15 0 0 1 30 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M46 20l14 12-14 12z" fill="#69c48a" stroke="#69c48a" strokeWidth="4" strokeLinejoin="round" /></>)
const MINE_ICON = V(<><path d="M8 52C20 52 22 36 34 36s14 12 24 12" fill="none" stroke="#c9a2f0" strokeWidth="9" strokeLinecap="round" /><path d="M32 28c-9-7-13-10-13-16a6.5 6.5 0 0 1 13-2 6.5 6.5 0 0 1 13 2c0 6-4 9-13 16z" fill="#ff8fab" /></>)
/** 집의 놀이 묶음 카드 그림 */
export const RunIcon = () => V(<><path d="M6 60h52" stroke="#9bd18a" strokeWidth="6" strokeLinecap="round" /><path d="M10 14v44M34 38v20M56 44v14" stroke="#d8b089" strokeWidth="5" strokeLinecap="round" /><path d="M8 14 34 38" stroke="#ff8fab" strokeWidth="8" strokeLinecap="round" /><path d="M34 38C44 38 46 46 58 46" fill="none" stroke="#7fc4ee" strokeWidth="8" strokeLinecap="round" /><circle cx="20" cy="15" r="8" fill="#f4576b" /><path d="M15 15a5 5 0 0 1 10 0" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></>)
