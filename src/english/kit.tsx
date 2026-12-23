// 영어 모험 장면 놀이의 공통 부품: 장면 위에 놓는 것(Thing), 문장 빈자리(Slot), 말하기·묻기 도우미.
// 장면은 가로 5 : 세로 3 인 상자(.sbox)이고, 그 안의 자리는 모두 퍼센트로 적는다 (화면이 달라도 같은 자리).
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE, type ReactNode } from 'react'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS, type Day } from './data'
import { note } from './note'

/** 장면 하나가 받는 것. i: 지금 칸, next: 다음 칸으로, made: 이 날 만든 것(칠한 색·공연 차례), keep: 만든 것을 적어 둔다 */
export interface SceneProps { i: number; next: () => void; day: Day; made: string[]; keep: (m: string[]) => void }

const ART = import.meta.glob('./scene/*.{svg,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
/** 장면 그림. 받은 그림(webp: docs/소스와라이선스.md)이 있으면 그것을, 없으면 받아 온 svg(tools/english-pics.mjs 의 SCENE)를 쓴다 */
export const artSrc = (k: string) => ART[`./scene/${k}.webp`] ?? ART[`./scene/${k}.svg`]
export const art = (k: string, cls?: string) => <img className={cls} src={ART[`./scene/${k}.webp`] ?? ART[`./scene/${k}.svg`]} alt="" draggable={false} />
/** 눈을 깜박이는 동물 (scene/blink-*.webp: 눈 뜸·반쯤·감음 세 칸을 english.css 의 sblink 가 넘긴다). 새는 폴짝 뛸 때 날갯짓(fly-bird, 여섯 칸)을 한다 */
const BLINK: Record<string, number> = { cat: 4.3, dog: 3.7, rabbit: 5.1, bird: 3.1 }
export const blink = (k: string) => <em className={`sblink ${k}`} style={{ backgroundImage: `url(${artSrc('blink-' + k)})`, ['--t' as string]: `${BLINK[k]}s` }}>{k === 'bird' && <em className="sfly" style={{ backgroundImage: `url(${artSrc('fly-bird')})` }} />}</em>

/** 조금 뒤에 할 일. 장면을 떠나면 모두 그만둔다 */
export function useLater() {
  const t = useRef<number[]>([])
  useEffect(() => () => t.current.forEach(clearTimeout), [])
  return (f: () => void, ms: number) => { t.current.push(window.setTimeout(f, ms)) }
}
/** 안내하는 말(설정한 말로)을 하고, 이어서 배울 영어를 들려준다. 안내가 끝났다는 신호가 안 오는 기기에서도 영어는 꼭 들려준다 */
export function useTell() {
  const later = useLater()
  return (ko: string, en: string, then?: string) => { let did = false; const go = () => { if (!did && then) { did = true; sayEn(then) } }; say(ko, en, () => later(go, 250)); if (then) later(go, 4500) }
}
/** 맞혔을 때 터지는 작은 폭죽. 방금 손가락이 닿은 자리에서 터진다 (점수나 칭찬 글은 없다. 반짝임뿐이다) */
let fire: ((x: number, y: number) => void) | null = null, touch: [number, number] | null = null
export const boom = () => fire?.(...(touch ?? [innerWidth / 2, innerHeight / 2] as [number, number]))
const SPARK = ['#ff9db5', '#ffd166', '#8fe0b0', '#8fcdf4', '#cdb8f0', '#ffb347']
export function Boom() {
  const [list, setList] = useState<{ k: number; x: number; y: number }[]>([]), n = useRef(0), later = useLater()
  useEffect(() => {
    const at = (e: PointerEvent) => { touch = [e.clientX, e.clientY] }
    window.addEventListener('pointerdown', at, true); window.addEventListener('pointerup', at, true)
    fire = (x, y) => { const k = ++n.current; setList((l) => [...l.slice(-3), { k, x, y }]); later(() => setList((l) => l.filter((b) => b.k !== k)), 1400) }
    return () => { window.removeEventListener('pointerdown', at, true); window.removeEventListener('pointerup', at, true); fire = null }
  }, [])
  return <div className="sboom" aria-hidden>{list.map((b) => <div key={b.k} style={{ left: b.x, top: b.y }}><u /><u />
    {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--a': `${i * 15 + (i % 2) * 6}deg`, '--d': `${[170, 115, 75][i % 3]}px`, background: SPARK[i % 6], animationDelay: `${(i % 3) * 0.06}s` } as CSSProperties} />)}</div>)}</div>
}

/** 한 칸을 마치고 조금 뒤 다음 칸으로. 넘어가는 동안(busy)에는 또 고르지 않게 한다 */
export function useStep(i: number, next: () => void) {
  const later = useLater(), [busy, setBusy] = useState(false), on = useRef(false)
  useEffect(() => { on.current = false; setBusy(false) }, [i])
  return { busy, step: (ms: number) => { if (!on.current) { on.current = true; setBusy(true); later(next, ms) } } }
}
/**
 * 듣고 고르기. 다른 것을 고르면 꾸중 없이 그 낱말을 말해 주고("A ball!") 찾을 것을 다시 들려준다. 두 번 그러면 맞는 것이 반짝인다(hint).
 * 한동안 가만히 있으면 다시 들려주고, 더 있으면 맞는 것이 반짝인다 (시간으로 재촉하거나 점수를 매기지 않는다).
 * 반짝임 없이 고르면 '혼자 찾아 썼다', 반짝인 뒤면 '함께 했다'로 적는다. show: 아직 안 배운 낱말이라 처음부터 반짝여 보여 주는 시범 (들었다고만 적는다).
 * 마음대로 노는 칸에서는 쓰지 않는다 (기록을 부풀리지 않는다).
 */
export function useAsk(target: string | null, ask: () => void, show = false) {
  const [miss, setMiss] = useState(0), [no, setNo] = useState(''), [idle, setIdle] = useState(false), later = useLater(), fn = useRef(ask), seq = useRef(0), wait = useRef<number[]>([])
  fn.current = ask
  const rest = () => { wait.current.forEach(clearTimeout); wait.current = target ? [window.setTimeout(() => fn.current(), 12000), window.setTimeout(() => setIdle(true), 20000)] : [] }
  useEffect(() => { seq.current++; setMiss(0); setIdle(false); rest(); return () => wait.current.forEach(clearTimeout) }, [target])
  const pick = (w: string) => {
    if (!target) return false
    const n = ++seq.current
    if (w === target) { wait.current.forEach(clearTimeout); const seen = show || miss >= 2 || idle; note(w, show ? 'hear' : seen ? 'help' : 'solo', !seen); sfx.twinkle(); boom(); return true }
    sfx.pop(); setNo(w); setMiss((m) => m + 1); later(() => setNo(''), 500); rest()
    // 고른 것의 이름을 먼저 말해 주고, 이어서 찾을 것을 다시 들려준다 (그사이 다른 것을 골랐으면 그만둔다)
    const again = () => { if (seq.current === n) { seq.current++; fn.current() } }
    if (WORDS[w]) { sayEn(WORDS[w].text[0].toUpperCase() + WORDS[w].text.slice(1) + '!', () => later(again, 200)); later(again, 1700) } else ask()
    return false
  }
  return { pick, hint: show || miss >= 2 || idle ? target : null, no }
}

/** 앞뒤 차례: 발(칸의 아래쪽)이 더 아래에 있는 것이 앞에 온다. 가운데 높이로 정하면 큰 고양이와 작은 공이 만날 때 공이 뒤로 가 버린다.
 * 칸 높이의 반을 4:3 판의 세로 퍼센트로 어림한다 (네모 칸은 w×2/3, 가로로 넓은 칸은 덜, 세로로 긴 칸은 더). 아래 낱말 줄(95)은 넘지 않는다 */
const foot = (y: number, w: number, cls: string) => Math.min(94, Math.round(y + w * (/\btall\b/.test(cls) ? 8 / 9 : /\bwide\b/.test(cls) ? 7 / 15 : 2 / 3)))

/** 장면 위의 물건 하나. 누르거나(onTap), drag 면 끌어다 놓는다(onDrop 에 장면 안 자리가 퍼센트로 온다).
 * onRub: 손가락으로 문지를 때마다 온다 (움직인 길이와 닿은 자리. 모두 이 물건 가로·세로의 퍼센트) */
export function Thing({ id, x, y, w, z, label, cls = '', drag, glide, onTap, onDrop, onRub, children }: { id: string; x: number; y: number; w: number; z?: number; label: string; cls?: string; drag?: boolean; /** 자리가 바뀌면 미끄러지듯 간다 */ glide?: boolean; onTap?: () => void; onDrop?: (x: number, y: number) => void; onRub?: (d: number, x: number, y: number) => void; children: ReactNode }) {
  const [d, setD] = useState<[number, number] | null>(null), from = useRef<[number, number]>([0, 0]), last = useRef<[number, number]>([0, 0]), moved = useRef(false)
  // 끌다가 놓으면 놓은 그 자리에서 새 자리로 미끄러져 간다. (그냥 두면 처음 자리로 휙 돌아갔다가 다시 온다: 끌던 만큼의 밀림은 바로 사라지고 자리만 천천히 바뀌어서)
  const el = useRef<HTMLButtonElement>(null), let_go = useRef<[number, number] | null>(null), tidy = useRef(0)
  useLayoutEffect(() => {
    const from0 = let_go.current, b = el.current; let_go.current = null; if (!from0 || !b) return
    b.style.transition = 'none'; const r = b.getBoundingClientRect(), dx = from0[0] - (r.left + r.width / 2), dy = from0[1] - (r.top + r.height / 2)
    if (Math.hypot(dx, dy) < 3) { b.style.transition = ''; return }
    b.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`; b.getBoundingClientRect()
    b.style.transition = 'transform .45s cubic-bezier(.3, .8, .4, 1)'; b.style.transform = ''
    clearTimeout(tidy.current); tidy.current = window.setTimeout(() => { if (el.current) el.current.style.transition = '' }, 500)
  })
  useEffect(() => () => clearTimeout(tidy.current), [])
  const rub = (e: RPE<HTMLButtonElement>, first: boolean) => { if (!onRub) return; const r = e.currentTarget.getBoundingClientRect(), len = first ? 0 : Math.hypot(e.clientX - last.current[0], e.clientY - last.current[1]); last.current = [e.clientX, e.clientY]; onRub((len / r.width) * 100, ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100) }
  const down = (e: RPE<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = [e.clientX, e.clientY]; moved.current = false; setD([0, 0]); rub(e, true) }
  const move = (e: RPE<HTMLButtonElement>) => { if (!d) return; const a = e.clientX - from.current[0], b = e.clientY - from.current[1]; if (Math.hypot(a, b) > 12) moved.current = true; if (drag && moved.current) setD([a, b]); if (moved.current) rub(e, false) }
  const up = (e: RPE<HTMLButtonElement>, ok: boolean) => {
    if (!d) return; setD(null); if (!ok) return
    if (!moved.current || (!drag && !onRub)) return onTap?.()
    if (!drag) return
    const me = e.currentTarget.getBoundingClientRect(); let_go.current = [me.left + me.width / 2, me.top + me.height / 2]
    const r = e.currentTarget.parentElement!.getBoundingClientRect(); onDrop?.(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
  }
  const on = !!d && moved.current && !!drag
  return <button ref={el} type="button" className={`sthing ${cls} ${glide && !on ? 'glide' : ''} ${on ? 'held' : ''}`} aria-label={label} data-id={id}
    style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, zIndex: on ? 99 : z ?? foot(y, w, cls), ...(on ? { transform: `translate(calc(-50% + ${d![0]}px), calc(-50% + ${d![1]}px)) scale(1.08)` } : {}) } as CSSProperties}
    onPointerDown={down} onPointerMove={move} onPointerUp={(e) => up(e, true)} onPointerCancel={(e) => up(e, false)}>{children}</button>
}

/** 붓 자국: 문지른 자리들(그림 칸 안의 퍼센트). 손가락이 지나간 사이를 메워 넣는다. x 가 0 보다 작으면(톡 누름) 자리는 더하지 않는다 */
export type Dab = [number, number]
export const dabs = (pts: Dab[], d: number, x: number, y: number): Dab[] => {
  if (x < 0) return pts
  const l = pts[pts.length - 1], out = [...pts]
  if (d > 0 && l) { const n = Math.min(14, Math.floor(Math.hypot(x - l[0], y - l[1]) / 5)); for (let k = 1; k < n; k++) out.push([l[0] + ((x - l[0]) * k) / n, l[1] + ((y - l[1]) * k) / n]) }
  out.push([x, y]); return out.slice(-260)
}
/** 칠하는 중인 색: 붓이 지나간 자리(동그라미들)만 보인다. 붓은 그림 가로의 사분의 일쯤 */
export function Wet({ id, pts, children }: { id: string; pts: Dab[]; children: ReactNode }) {
  return <svg viewBox="0 0 100 100" className="swet"><defs><clipPath id={id}>{pts.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="12" />)}</clipPath></defs><g clipPath={`url(#${id})`}>{children}</g></svg>
}

/** 문장과 빈자리. 빈자리에 맞는 것을 장면에서 눌러 채운다. 글을 몰라도 되게 소리와 그림이 함께 나온다 */
/** at: 문장 칸이 가운데 그림을 덮는 장면에서는 왼쪽('l')·오른쪽('r')으로 비켜 놓는다 */
export function Slot({ s, w, pic, at = '' }: { s: string; w: string; pic: ReactNode | null; at?: string }) {
  const [a, b] = s.split(new RegExp(`\\b${WORDS[w].text}\\b`, 'i'))
  return <button type="button" className={`ssay ${at}`} aria-label="문장 다시 듣기" onClick={() => { sfx.tap(); sayEn(s) }}>{a.trim() && <b>{a.trim()}</b>}<span className={`sslot ${pic ? 'has' : ''}`}>{pic}</span>{b.trim() && <b>{b.trim()}</b>}</button>
}
