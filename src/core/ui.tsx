import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type PointerEvent as RPE } from 'react'
import { go } from './store'
import { again } from './voice'
import { sfx } from './sfx'

/** 둥근 그림 버튼. label 은 화면 읽기용이고 화면에는 나오지 않는다 */
export function Btn({ label, on, onTap, children, className = '', style }: { label: string; on?: boolean; onTap: () => void; children: ReactNode; className?: string; style?: CSSProperties }) {
  return <button type="button" aria-label={label} aria-pressed={on} className={`btn ${on ? 'on' : ''} ${className}`} style={style} onClick={() => { sfx.tap(); onTap() }}>{children}</button>
}

/** 길게 눌러야 되는 버튼 (지우기처럼 아이가 실수로 누르면 안 되는 것). 누르는 동안 고리가 찬다 */
export function HoldBtn({ label, ms = 1200, onDone, children, className = '' }: { label: string; ms?: number; onDone: () => void; children: ReactNode; className?: string }) {
  const [t, setT] = useState(0), raf = useRef(0)
  const stop = () => { cancelAnimationFrame(raf.current); setT(0) }
  useEffect(() => stop, [])
  const start = (e: RPE) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const t0 = performance.now()
    const f = () => {
      const k = (performance.now() - t0) / ms
      if (k >= 1) { stop(); sfx.pop(); onDone(); return }
      setT(k); raf.current = requestAnimationFrame(f)
    }
    raf.current = requestAnimationFrame(f)
  }
  return <button type="button" aria-label={label + ' (길게 누르기)'} className={`btn hold ${className}`} style={{ '--k': t } as CSSProperties} onPointerDown={start} onPointerUp={stop} onPointerCancel={stop}>{children}</button>
}

/** 모든 방의 왼쪽 위: 집으로. 오른쪽 위: 다시 말해 주는 구름이 */
export function RoomBar({ children, back }: { children?: ReactNode; back?: () => void }) {
  return <div className="bar">
    <Btn label={back ? '뒤로' : '집으로'} className="home" onTap={back ?? (() => go('home'))}>{back ? <BackIcon /> : <HomeIcon />}</Btn>
    <div className="bar-mid">{children}</div>
    <Btn label="다시 듣기" className="cloud" onTap={again}><Cloud /></Btn>
  </div>
}

/** 놀이를 알려 주는 손. d 는 움직이는 모양 */
export function Hand({ x, y, d = 'tap' }: { x: number; y: number; d?: 'tap' | 'rub' | 'circle' | 'down' | 'right' }) {
  return <g transform={`translate(${x} ${y})`} pointerEvents="none"><g className={`hand ${d}`}>
    <path d="M0 0c-7 0-11 5-11 11v36l-9-8c-5-4-12-3-14 2-2 4-1 7 1 10l18 27c4 6 9 9 17 9h15c12 0 20-8 22-19l4-25c1-7-3-12-9-12-3 0-5 1-7 3-1-5-4-7-9-7-3 0-6 1-8 4-1-4-4-6-8-6V11C12 5 7 0 0 0z" fill="#fff" stroke="#f3b79b" strokeWidth="5" strokeLinejoin="round" />
  </g></g>
}

const BITS = ['#ff9db5', '#ffe08a', '#a8e0c8', '#a9d8f5', '#cdb8f0', '#ffc9a3']
/** 축하 종이 가루. k 가 바뀔 때마다 한 번 */
export function Confetti({ k }: { k: number }) {
  if (!k) return null
  return <div className="confetti" key={k} aria-hidden>{Array.from({ length: 46 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: BITS[i % 6], animationDelay: `${(i % 9) * 0.07}s`, borderRadius: i % 3 ? 4 : 99, '--x': `${((i * 53) % 120) - 60}px` } as CSSProperties} />)}</div>
}

/** 화면 좌표 → SVG 좌표 */
export function svgPoint(svg: SVGSVGElement, e: { clientX: number; clientY: number }) {
  const m = svg.getScreenCTM()
  return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : new DOMPoint()
}

export const HomeIcon = () => <svg viewBox="0 0 64 64"><path d="M32 8 7 31c-2 2-1 5 2 5h5v15c0 3 2 5 5 5h26c3 0 5-2 5-5V36h5c3 0 4-3 2-5z" fill="#ff9db5" /><path d="M26 56V43c0-8 12-8 12 0v13z" fill="#fff6ea" /></svg>
export const BackIcon = () => <svg viewBox="0 0 64 64"><path d="M38 14 20 32l18 18" fill="none" stroke="#ff9db5" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /></svg>
export const Cloud = () => <svg viewBox="0 0 64 64"><path d="M18 50c-8 0-13-5-13-12 0-6 4-11 11-12 2-9 9-14 17-14 9 0 16 6 17 15 6 1 9 6 9 11 0 7-5 12-12 12z" fill="#bfe3f8" /><circle cx="25" cy="34" r="3" fill="#6b4a3a" /><circle cx="40" cy="34" r="3" fill="#6b4a3a" /><path d="M28 40q4.500 5 9 0" fill="none" stroke="#6b4a3a" strokeWidth="2.800" strokeLinecap="round" /><circle cx="19" cy="39" r="3.500" fill="#ffb3c4" /><circle cx="46" cy="39" r="3.500" fill="#ffb3c4" /></svg>
export const CheckIcon = () => <svg viewBox="0 0 64 64"><path d="m14 34 13 13 24-28" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /></svg>
export const CameraIcon = () => <svg viewBox="0 0 64 64"><rect x="6" y="18" width="52" height="36" rx="11" fill="#fff" /><path d="M22 20l4-7h12l4 7z" fill="#fff" /><circle cx="32" cy="36" r="11" fill="#ff9db5" /><circle cx="32" cy="36" r="5.500" fill="#fff" /></svg>
export const UndoIcon = () => <svg viewBox="0 0 64 64"><path d="M20 14 9 25l11 11M11 25h26c10 0 16 6 16 14s-6 13-15 13H24" fill="none" stroke="#8fb9e0" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></svg>
export const TrashIcon = () => <svg viewBox="0 0 64 64"><path d="M16 22h32l-3 30c0 3-2 5-5 5H24c-3 0-5-2-5-5z" fill="#c9d3dc" /><rect x="11" y="14" width="42" height="8" rx="4" fill="#aebbc7" /><rect x="25" y="8" width="14" height="8" rx="4" fill="#aebbc7" /></svg>
export const NextIcon = () => <svg viewBox="0 0 64 64"><path d="m26 14 18 18-18 18" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /></svg>
export const PlusIcon = () => <svg viewBox="0 0 64 64"><path d="M32 14v36M14 32h36" stroke="#ff9db5" strokeWidth="11" strokeLinecap="round" /></svg>

/** 누르거나(onTap) 판 밖으로 끌어다 놓을 수 있는(onDrop) 칸 */
export function DragCard({ label, on, art, onTap, onDrop }: { label: string; on?: boolean; art: ReactNode; onTap: () => void; onDrop: (e: { clientX: number; clientY: number }) => void }) {
  const [fly, setFly] = useState<{ x: number; y: number } | null>(null), g = useRef<{ x: number; y: number; go: boolean } | null>(null), skip = useRef(false)
  const end = (e: RPE, ok: boolean) => {
    const was = g.current; g.current = null; setFly(null)
    if (!was?.go) return
    skip.current = true; setTimeout(() => { skip.current = false }, 60)
    const t = e.currentTarget.closest('.tray')?.getBoundingClientRect()
    if (ok && t && (e.clientX < t.left || e.clientY < t.top)) onDrop({ clientX: e.clientX, clientY: e.clientY - 24 })
  }
  return <><button type="button" className={`card ${on ? 'on' : ''}`} aria-label={label}
    onPointerDown={(e) => { g.current = { x: e.clientX, y: e.clientY, go: false } }}
    onPointerMove={(e) => { const s = g.current; if (!s) return; if (!s.go && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 12) { s.go = true; e.currentTarget.setPointerCapture(e.pointerId) } if (s.go) setFly({ x: e.clientX, y: e.clientY }) }}
    onPointerUp={(e) => end(e, true)} onPointerCancel={(e) => end(e, false)} onClick={() => { if (!skip.current) onTap() }}>{art}</button>
    {fly && <div className="fly" style={{ left: fly.x, top: fly.y }}>{art}</div>}</>
}
