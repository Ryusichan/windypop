import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type PointerEvent as RPE } from 'react'
import { go } from './store'
import { again } from './voice'
import { sfx } from './sfx'
import { lastSound } from './audio'

/** 둥근 그림 버튼. label 은 화면 읽기용이고 화면에는 나오지 않는다 */
/** 누른 곳이 제 소리를 내지 않았을 때만 기본 소리를 낸다 */
const quiet = (f: () => void, ms = 60) => { if (performance.now() - lastSound() > ms) f() }
// 어느 단추든 눌렀는데 소리가 없으면 '톡' (방마다 빠뜨린 곳을 한 번에 메운다). 방의 처리가 끝난 뒤에 듣는다
if (typeof window !== 'undefined') window.addEventListener('click', (e) => { const b = (e.target as Element | null)?.closest?.('button, [role="button"]'); if (b && !(b as HTMLButtonElement).disabled) quiet(sfx.tap) })

// 무대 위에서 무언가를 끌다가 놓았는데 소리가 없으면 '톡' 내려놓는 소리 (그림 그리는 종이와 3D 화면은 빼고)
if (typeof window !== 'undefined') {
  let from: { x: number; y: number; id: number } | null = null
  window.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, id: e.pointerId } }, { capture: true, passive: true })
  window.addEventListener('pointerup', (e) => {
    const f = from; from = null; if (!f || f.id !== e.pointerId || Math.hypot(e.clientX - f.x, e.clientY - f.y) < 16) return
    const t = e.target as Element | null; if (!t?.closest?.('.stage') || t.closest('canvas, .easel, .tray, .cards')) return
    setTimeout(() => quiet(sfx.put, 160), 0)
  }, { passive: true })
}

export function Btn({ label, on, onTap, children, className = '', style }: { label: string; on?: boolean; onTap: () => void; children: ReactNode; className?: string; style?: CSSProperties }) {
  // 빠르게 문지른 바로 뒤에 누르면 브라우저가 누름(click)을 안 보낼 때가 있다. 손가락이 이 단추에서 닿았다 떨어졌는데 누름이 안 오면 대신 눌러 준다 (두 번 눌리지 않게 바로 뒤에 온 누름은 흘린다)
  const wait = useRef(0), done = useRef(0), held = useRef(-1), from = useRef([0, 0]), act = useRef(onTap); act.current = onTap
  useEffect(() => () => clearTimeout(wait.current), [])
  const fire = () => { clearTimeout(wait.current); wait.current = 0; sfx.tap(); act.current() }
  const up = (e: RPE<HTMLButtonElement>) => { const mine = held.current === e.pointerId; held.current = -1; if (e.pointerType !== 'touch' || !mine || Math.hypot(e.clientX - from.current[0], e.clientY - from.current[1]) > 10) return; /* 문지르다 지나간 손가락은 누름이 아니다 */ const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; clearTimeout(wait.current); wait.current = window.setTimeout(() => { done.current = performance.now(); fire() }, 120) }
  return <button type="button" aria-label={label} aria-pressed={on} className={`btn ${on ? 'on' : ''} ${className}`} style={style} onPointerDown={(e) => { held.current = e.pointerId; from.current = [e.clientX, e.clientY] }} onPointerUp={up} onPointerCancel={() => { held.current = -1; clearTimeout(wait.current) }} onClick={() => { if (performance.now() - done.current < 500) return; fire() }}>{children}</button>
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
export function Hand({ x, y, d = 'tap' }: { x: number; y: number; d?: 'tap' | 'rub' | 'circle' | 'down' | 'right' | 'up' }) {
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

// 카드를 휙 끌고 바로 다른 단추를 누르면, 브라우저가 그 톡을 "넘기기 멈춤"으로 보고 삼켜 버린다.
// 카드의 누르기·끌기·넘기기는 전부 pointer 로 직접 하므로, 카드에서 시작한 손짓은 브라우저가 해석하지 않게 한다
addEventListener('touchstart', (e) => { if ((e.target as Element).closest?.('.card.grab')) e.preventDefault() }, { passive: false })

/** 누르거나(onTap) 판 밖으로 끌어다 놓을 수 있는(onDrop) 칸 */
export function DragCard({ label, on, art, onTap, onDrop, onMove, className = '' }: { className?: string; /** 무대 위를 지나는 동안의 자리 (밖이거나 끝나면 null). 있으면 무대 위에서는 그림 대신 이것이 보여 준다 */ onMove?: (e: { clientX: number; clientY: number } | null) => void; label: string; on?: boolean; art: ReactNode; onTap: () => void; onDrop: (e: { clientX: number; clientY: number }) => void }) {
  const [fly, setFly] = useState<{ x: number; y: number } | null>(null), skip = useRef(false)
  // 브라우저에 맡기면 비스듬히 끌 때 "넘기기"로 알고 끌기를 끊어 버린다. 그래서 넘기기도 직접 한다:
  // 넘칠 때만, 넘기는 쪽으로 움직이면 넘기고, 판 밖으로 나가면 언제든 끌기가 된다.
  const g = useRef<{ x: number; y: number; px: number; py: number; v: number; go: '' | 'drag' | 'pan' } | null>(null)
  const start = (e: RPE) => { g.current = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, v: 0, go: '' } }
  const move = (e: RPE) => {
    const s = g.current; if (!s) return
    const box = e.currentTarget.closest('.cards') as HTMLElement | null, t = e.currentTarget.closest('.tray')?.getBoundingClientRect(), out = !!t && (e.clientX < t.left || e.clientY < t.top)
    const wide = !!box && box.scrollWidth > box.clientWidth + 4, tall = !!box && box.scrollHeight > box.clientHeight + 4
    if (!s.go) {
      const dx = Math.abs(e.clientX - s.x), dy = Math.abs(e.clientY - s.y); if (Math.hypot(dx, dy) < 12) return
      s.go = (tall && dy > dx * 1.2) || (wide && dx > dy * 1.2) ? 'pan' : 'drag'; e.currentTarget.setPointerCapture(e.pointerId); if (s.go === 'drag') sfx.pick()
    }
    if (s.go === 'pan' && out) { s.go = 'drag'; sfx.pick() }
    if (s.go === 'pan') { const d = tall ? s.py - e.clientY : s.px - e.clientX; if (tall) box!.scrollTop += d; else box!.scrollLeft += d; s.v = s.v * 0.5 + d * 0.5 }
    else if (onMove) { onMove(out ? { clientX: e.clientX, clientY: e.clientY - 24 } : null); setFly(out ? null : { x: e.clientX, y: e.clientY }) } else setFly({ x: e.clientX, y: e.clientY })
    s.px = e.clientX; s.py = e.clientY
  }
  const end = (e: RPE, ok: boolean) => {
    const was = g.current; g.current = null; setFly(null); if (was?.go === 'drag') onMove?.(null)
    if (!was) return
    // 끌고 난 바로 뒤의 톡 누르기는 브라우저가 click 으로 알려 주지 않을 때가 있다. 손을 뗄 때 바로 센다
    skip.current = true; setTimeout(() => { skip.current = false }, 400)
    if (!was.go) {
      if (!ok) return
      // 누른 순간 판의 모양이 바뀌면, 뒤따라오는 click 이 그 자리에 새로 나타난 단추를 눌러 버린다. 그 한 번만 막는다
      const me = e.currentTarget, stop = (c: MouseEvent) => { if (!me.contains(c.target as Node)) { c.stopPropagation(); c.preventDefault() } }
      addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, { capture: true }), 120)
      onTap(); quiet(sfx.tap); return
    }
    if (was.go === 'pan') {
      const box = e.currentTarget.closest('.cards') as HTMLElement, tall = box.scrollHeight > box.clientHeight + 4; let v = was.v
      const f = () => { v *= 0.93; if (Math.abs(v) < 0.4) return; if (tall) box.scrollTop += v; else box.scrollLeft += v; requestAnimationFrame(f) }; f(); return
    }
    const t = e.currentTarget.closest('.tray')?.getBoundingClientRect()
    if (ok && t && (e.clientX < t.left || e.clientY < t.top)) { onDrop({ clientX: e.clientX, clientY: e.clientY - 24 }); quiet(sfx.put) }
  }
  return <><button type="button" className={`card grab ${on ? 'on' : ''} ${className}`} aria-label={label}
    onPointerDown={start} onPointerMove={move} onPointerUp={(e) => end(e, true)} onPointerCancel={(e) => end(e, false)} onClick={() => { if (!skip.current) { onTap(); quiet(sfx.tap) } }}>{art}</button>
    {fly && <div className="fly" style={{ left: fly.x, top: fly.y }}>{art}</div>}</>
}
export const TurnIcon = () => <svg viewBox="0 0 64 64"><path d="M50 32a18 18 0 1 1-6-13.400" fill="none" stroke="#c9a2f0" strokeWidth="8" strokeLinecap="round" /><path d="M51 8v15H36z" fill="#c9a2f0" stroke="#c9a2f0" strokeWidth="5" strokeLinejoin="round" /></svg>
export const CopyIcon = () => <svg viewBox="0 0 64 64"><rect x="9" y="9" width="32" height="32" rx="9" fill="#bfe3f8" /><rect x="22" y="22" width="34" height="34" rx="9" fill="#7fbde6" /><path d="M39 31v16M31 39h16" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></svg>
export const HandIcon = () => <svg viewBox="-34 -8 80 100"><path d="M0 0c-7 0-11 5-11 11v36l-9-8c-5-4-12-3-14 2-2 4-1 7 1 10l18 27c4 6 9 9 17 9h15c12 0 20-8 22-19l4-25c1-7-3-12-9-12-3 0-5 1-7 3-1-5-4-7-9-7-3 0-6 1-8 4-1-4-4-6-8-6V11C12 5 7 0 0 0z" fill="#ffd9bd" stroke="#f3b79b" strokeWidth="5" strokeLinejoin="round" /></svg>
export const PeekIcon = () => <svg viewBox="0 0 64 64"><path d="M32 8 7 28c-2 2-1 5 2 5h46c3 0 4-3 2-5z" fill="#ffc2d1" transform="translate(0 -4) rotate(-9 32 20)" /><path d="M13 36h38v15c0 3-2 5-5 5H18c-3 0-5-2-5-5z" fill="#ffe6cf" /><circle cx="32" cy="45" r="6" fill="#8fb9e0" /><circle cx="34" cy="43" r="2" fill="#fff" /></svg>
export const GiftIcon = () => <svg viewBox="0 0 64 64"><rect x="10" y="28" width="44" height="28" rx="7" fill="#ffc2d1" /><rect x="6" y="18" width="52" height="14" rx="6" fill="#ff9db5" /><rect x="27" y="18" width="10" height="38" fill="#ffe08a" /><path d="M32 18C20 18 16 6 24 6c6 0 8 8 8 12 0-4 2-12 8-12 8 0 4 12-8 12z" fill="#ffd166" /></svg>
