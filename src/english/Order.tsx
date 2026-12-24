// 순서 맞추기(Order): 그림 카드 세 장을 벽의 이야기판 첫째·다음·마지막 칸에 끌어다 놓는 놀이 틀.
// 7단계 10일(하루 일), 12일(끼니), 10단계 9일(소풍 준비)에 쓴다. 생김새는 각 단계의 look 파일에 있다.
//   0 낱말 셋 눌러 보기 → 1·2·3 "First, …" "Next, …" "Last, …" 를 듣고 그 카드를 빛나는 칸에 끌어다 놓기 → 4 문장 → 5 마음대로
// 다른 카드를 놓으면 꾸중 없이 그 이름을 들려주고 탁자로 돌아간다. 마음대로 칸에서는 아무 순서로 바꿔 놓아도 되고, 칸이나 카드를 누르면 그 낱말을 들려준다.
import { useEffect, useState, type ReactNode } from 'react'
import { sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { shout } from './data'
import { pic } from './look3'
import { TOP, on } from './look4'
import { PICS, ph } from './pics'
import { Slot, Thing, useAsk, useLater, useStep, useTell, type SceneProps } from './kit'
import { Chips } from './Days'
import { MEET, useHop, useMeet } from './Days2'

type Line = [string, string]

/* ── 생김새: 벽에 걸린 이야기판(칸 셋, 칸 아래 점 하나·둘·셋)과 그 아래 긴 탁자. 카드는 탁자 위에 섞여 놓인다 ──
   휴대폰 가로에서는 판의 위아래가 잘리니 누르는 것은 높이 24~72 안에 둔다 (칸 31, 카드 58쯤) */
const SLOT_X = [28, 50, 72], SLOT_Y = 31, CARD = 13, TABLE_Y = 90, TABLE_W = 84
const BOARD = <svg viewBox="0 0 100 46" style={{ display: 'block', width: '100%' }}>
  <rect x="1" y="1" width="98" height="44" rx="6" fill="#f3d3a8" /><rect x="3" y="3" width="94" height="40" rx="5" fill="#f8e2c2" />
  {SLOT_X.map((x, n) => { const cx = ((x - 15) / 70) * 100; return <g key={n}><rect x={cx - 11.5} y="8" width="23" height="30" rx="4" fill="#fff8ec" />
    {Array.from({ length: n + 1 }, (_, d) => <circle key={d} cx={cx + (d - n / 2) * 4} cy="41.5" r="1.5" fill="#e9a86b" />)}</g> })}
  <circle cx="50" cy="2.5" r="1.6" fill="#e48a8a" />
</svg>
/** 이야기판 그림 (나중에 그림이 오면 key 로 바꿔 넣는다) */
export const orderLook = (bg: ReactNode, words: string[], pics: ReactNode[], board: ReactNode = BOARD, table: ReactNode = pic('l2-table', ph('table', 1))): OrderLook => {
  const top = TOP(TABLE_Y, TABLE_W), mix = [2, 0, 1] // 첫째 카드는 오른쪽, 마지막 카드는 가운데에 놓여 있다
  return {
    bg, w: CARD, pics: Object.fromEntries(words.map((w, n) => [w, pics[n]])), slots: SLOT_X.map((x) => [x, SLOT_Y]),
    home: words.map((w, n) => [SLOT_X[mix[n]], on(w, top, CARD)]),
    deco: [{ x: 50, y: 31, w: 70, z: 1, pic: board }, { x: 50, y: TABLE_Y, w: TABLE_W, z: 2, pic: table }],
  }
}
export interface OrderLook {
  bg: ReactNode; deco: { x: number; y: number; w: number; z?: number; pic: ReactNode }[]
  /** 이야기판의 세 칸 (첫째·다음·마지막) */ slots: [number, number][]
  /** 카드가 처음 놓이는 탁자 위 자리 (낱말 차례와 다르게 섞어 둔다) */ home: [number, number][]
  /** 카드 크기 (판 가로의 퍼센트) */ w: number
  /** 낱말마다의 카드 그림 */ pics: Record<string, ReactNode>
}
export interface OrderCfg {
  look: OrderLook
  /** 맞는 차례의 낱말 셋 */ words: string[]
  /** 칸마다 들려줄 말 ("First, I wake up.") */ line: Record<string, string>
  sentence: { s: string; w: string }
  say: { ask: Line; free: Line }
}
export function Order({ i, next, cfg }: SceneProps & { cfg: OrderCfg }) {
  const L = cfg.look, W = cfg.words, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), { seen, meet } = useMeet(W, step, i === 0), { hop, bump } = useHop()
  // 카드마다 놓인 칸 (없으면 탁자 위). 하다 나갔다 와도 앞 칸에서 놓은 것은 그대로다
  const [at, setAt] = useState<Record<string, number>>(() => Object.fromEntries(W.slice(0, Math.max(0, Math.min(i - 1, 3))).map((w, k) => [w, k])))
  const [full, setFull] = useState(false)
  const k = i >= 1 && i <= 3 ? i - 1 : -1, want = k >= 0 ? W[k] : null, free = i === 5
  const line = k >= 0 ? cfg.line[W[k]] : cfg.sentence.s
  const ask = useAsk(busy ? null : want ?? (i === 4 && !full ? cfg.sentence.w : null), () => sayEn(line))
  useEffect(() => {
    if (i === 0) tell(...MEET)
    if (i === 1) tell(cfg.say.ask[0], cfg.say.ask[1], line)
    if (i === 2 || i === 3) later(() => sayEn(line), 500)
    if (i === 4) { setAt(Object.fromEntries(W.map((w, n) => [w, n]))); tell('빈자리에 맞는 말을 눌러 줘!', 'Tap the right word.', line) }
    if (i === 5) tell(...cfg.say.free)
  }, [i])
  /** 카드를 칸에 넣는다. 그 칸에 다른 카드가 있으면 자리를 바꾼다 */
  const put = (w: string, n: number | null) => setAt((a) => {
    const b = { ...a }, was = b[w], other = n === null ? undefined : Object.keys(b).find((x) => b[x] === n && x !== w)
    if (other) { if (was === undefined) delete b[other]; else b[other] = was }
    if (n === null) delete b[w]; else b[w] = n
    return b
  })
  const nearSlot = (px: number, py: number) => { const d = L.slots.map(([x, y], n) => ({ n, d: Math.hypot(px - x, (py - y) * 0.75) })).sort((a, b) => a.d - b.d)[0]; return d.d < L.w * 1.2 ? d.n : null }
  /** 놓기: 묻는 칸에서는 맞는 카드만 그 칸에 들어간다. 마음대로 칸에서는 어디든 */
  const drop = (w: string, px: number, py: number) => {
    if (busy) return
    if (want) {
      if (at[w] !== undefined) return
      if (ask.pick(w)) { put(w, k); bump(w); sayEn(line); step(2200) }
      return
    }
    if (free) { const n = nearSlot(px, py); put(w, n); sfx.pop(); if (n !== null) { bump(w); sayEn(shout(w)) } }
  }
  const tap = (w: string) => {
    if (busy) return
    if (want && at[w] === undefined) { if (ask.pick(w)) { put(w, k); bump(w); sayEn(line); step(2200) } return }
    sfx.tap(); bump(w); sayEn(shout(w))
  }
  const chip = (w: string) => {
    if (i === 0) return meet(w)
    if (busy) return
    if (i === 4 && !full) { if (ask.pick(w)) { setFull(true); bump(cfg.sentence.w); sayEn(line); step(2800) } return }
    sfx.tap(); sayEn(shout(w))
  }
  const ready = i >= 1
  return <>
    <div className="slay2">{L.bg}
      {L.deco.map((d, n) => <div key={n} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
      {L.slots.map(([x, y], n) => <Thing key={n} id={'slot-' + n} x={x} y={y} w={L.w * 1.15} z={5} label={['첫째 칸', '다음 칸', '마지막 칸'][n]} cls={`sspot ${k === n && !busy ? 'want' : ''} ${Object.values(at).includes(n) ? 'on' : ''}`}
        onTap={() => { const w = Object.keys(at).find((x) => at[x] === n); if (w) tap(w); else sfx.tap() }}><i className="sring" /></Thing>)}
      {W.map((w, n) => { const s = at[w], [x, y] = s !== undefined ? L.slots[s] : L.home[n]; return <Thing key={w} id={w} x={x} y={y} w={L.w} z={s !== undefined ? 30 : 40} glide label={WORDS_KO(w)} drag={ready && !busy && (free || (!!want && s === undefined))}
        cls={`${ask.no === w ? 'no' : ''} ${ask.hint === w ? 'want' : ''}`} onTap={() => tap(w)} onDrop={(px, py) => drop(w, px, py)}><span key={hop[w] ?? 0} className={hop[w] ? 'shop' : ''}>{L.pics[w]}</span></Thing> })}
    </div>
    {i === 4 && <Slot s={cfg.sentence.s} w={cfg.sentence.w} pic={full ? L.pics[cfg.sentence.w] ?? PICS[cfg.sentence.w] : null} />}
    <Chips words={W} cls={(w) => `${i === 4 && ask.no === w ? 'no' : ''} ${i === 4 && ask.hint === w ? 'want' : ''} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />
  </>
}
/** 카드 이름표 (보호자 화면·화면 읽기용). 낱말 그대로 둔다 */
const WORDS_KO = (w: string) => w.replace(/_/g, ' ')
