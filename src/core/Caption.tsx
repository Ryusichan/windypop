// 자막: 안내 음성이 하는 말을 화면 아래 가운데에 잠깐 띄운다 (영어를 켜면 영어로)
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { onCaption } from './voice'
import './caption.css'

/** 자막이 누르는 곳을 가리면 아이가 단추를 못 본다. 가리지 않는 자리를 아래에서부터 찾아 올린다.
 *  화면은 폭마다 한 번만 재고(가운데·옆), 나머지는 셈으로 한다 (말이 나올 때마다 불리므로 가벼워야 한다) */
function place(el: HTMLElement) {
  const H = innerHeight, W = innerWidth
  const spots = [...document.querySelectorAll<HTMLElement>('button, [role=button]')].map((b) => b.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < H)
  const hits = (l: number, t: number, w: number, h: number) => spots.reduce((n, r) => n + Math.max(0, Math.min(l + w, r.right) - Math.max(l, r.left)) * Math.max(0, Math.min(t + h, r.bottom) - Math.max(t, r.top)), 0)
  let best: { x: number; b: number; w: string; n: number } | null = null
  // 가운데 → 왼쪽 → 오른쪽 (옆에 놓을 때는 폭을 줄인다), 아래에서 위로
  for (const [x, w] of [[50, ''], [32, '56vw'], [68, '56vw']] as const) {
    el.style.maxWidth = w
    const cw = el.offsetWidth, ch = el.offsetHeight, l = (W * x) / 100 - cw / 2
    if (l < 4 || l + cw > W - 4) continue
    for (let b = 18; b < H * 0.82 && H - b - ch > 4; b += 28) {
      const n = hits(l, H - b - ch, cw, ch)
      if (!best || n < best.n) best = { x, b, w, n }
      if (n === 0) break
    }
    if (best?.n === 0) break
  }
  if (best) { el.style.left = best.x + '%'; el.style.maxWidth = best.w; el.style.bottom = `calc(env(safe-area-inset-bottom, 0px) + ${best.b}px)` } else el.style.maxWidth = ''
}

export function Caption() {
  const [c, setC] = useState<{ t: string; n: number } | null>(null), box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let timer = 0
    const off = onCaption((x) => { clearTimeout(timer); if (!x.t) return setC(null); setC({ t: x.t, n: x.n }); timer = window.setTimeout(() => setC(null), x.ms) })
    return () => { off(); clearTimeout(timer) }
  }, [])
  // 말이 나올 때 한 번, 조금 뒤(방이 열리며 단추가 생긴 뒤)에 한 번 더 자리를 잡는다
  useLayoutEffect(() => {
    if (!c || !box.current) return
    place(box.current)
    const t = window.setTimeout(() => box.current && place(box.current), 500)
    return () => clearTimeout(t)
  }, [c])
  return c ? <div className="caption" key={c.n} ref={box} aria-live="polite">{c.t}</div> : null
}
