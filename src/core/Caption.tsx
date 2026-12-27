// 자막: 안내 음성이 하는 말을 화면 위 가운데에 잠깐 띄운다 (아래·가운데는 놀이가 벌어지는 자리라 가리지 않는다) (영어를 켜면 영어로)
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { onCaption } from './voice'
import './caption.css'

/** 자막이 누르는 곳을 가리면 아이가 단추를 못 본다. 가리지 않는 자리를 위에서부터 찾아 내린다.
 *  화면은 폭마다 한 번만 재고(가운데·옆), 나머지는 셈으로 한다 (말이 나올 때마다 불리므로 가벼워야 한다) */
function place(el: HTMLElement) {
  const H = innerHeight, W = innerWidth
  // 위쪽 띠의 단추(뒤로·다시 듣기)와 문장 칸은 꼭 보여야 하니 훨씬 무겁게 센다. 놀이 그림은 조금 가려도 된다.
  // 다른 것에 덮여 안 보이는 단추(덮개 뒤의 것)는 세지 않는다. 받은 스티커(.got)는 자막보다 먼저다
  const seen = (b: HTMLElement, r: DOMRect) => { const t = document.elementFromPoint(Math.min(W - 1, Math.max(0, r.left + r.width / 2)), Math.min(H - 1, Math.max(0, r.top + r.height / 2))); return !t || b.contains(t) || t.contains(b) || t === el }
  const spots = [...document.querySelectorAll<HTMLElement>('button, [role=button], .ssay, .sstrip, .got')].map((b) => ({ b, r: b.getBoundingClientRect(), k: b.closest('.bar') ? 40 : b.matches('.ssay, .sstrip, .got') ? 6 : 1 })).filter(({ b, r }) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < H && (b.matches('.got') || seen(b, r)))
  const hits = (l: number, t: number, w: number, h: number) => spots.reduce((n, { r, k }) => n + k * Math.max(0, Math.min(l + w, r.right) - Math.max(l, r.left)) * Math.max(0, Math.min(t + h, r.bottom) - Math.max(t, r.top)), 0)
  const put = (x: number, t: number, w: string) => { el.style.left = x + 'px'; el.style.maxWidth = w; el.style.top = `calc(env(safe-area-inset-top, 0px) + ${t}px)` }
  // 1) 늘 위 가운데가 먼저다 (보호자 요청, 2026-12-23: 휴대폰 가로에서 왼쪽에 놓인 자막이 화면 밖으로 넘어갔다)
  el.style.maxWidth = ''
  let cw = el.offsetWidth, ch = el.offsetHeight
  if (cw <= W - 8 && hits(W / 2 - cw / 2, 12, cw, ch) === 0) return put(W / 2, 12, '')
  // 2) 위 가운데가 막혔으면(옆에 고르는 판이 있는 방) 맨 위 줄의 가장 넓은 빈칸에 넣는다. 좁으면 줄을 바꿔 넣는다.
  //    아래로 내리면 인형 얼굴이나 놀이 한가운데를 덮는다 (2026-12-24 아이 눈으로 돌아보기)
  for (let band = ch, turn = 0; turn < 3; turn++) {
    // 이 높이의 띠에 걸리는 것들을 빼고 남는 가장 넓은 칸
    const cut = spots.filter(({ r }) => r.top < 12 + band && r.bottom > 12).map(({ r }) => [r.left - 8, r.right + 8]).sort((p, q) => p[0] - q[0])
    let at = 8, gap = [0, 0]
    for (const [l, r] of [...cut, [W - 8, W]]) { if (l - at > gap[1] - gap[0]) gap = [at, l]; at = Math.max(at, r) }
    const room = Math.floor(gap[1] - gap[0])
    if (room < 220) break
    el.style.maxWidth = room + 'px'; cw = el.offsetWidth; const h = el.offsetHeight
    if (h > band + 2) { band = h; continue } // 줄이 늘었다: 그 높이의 띠로 다시 잰다
    const mid = Math.min(Math.max(W / 2, gap[0] + cw / 2), gap[1] - cw / 2) // 빈칸 안에서 화면 가운데에 가장 가까운 자리
    if (hits(mid - cw / 2, 12, cw, h) === 0) {
      // 빈칸이 좁아 자막이 길쭉해졌는데(여러 줄), 놀이가 '내 아래는 비어 있다'고 표시한 칸(data-capunder)이 있으면 그 바로 아래 가운데로
      // (아이패드 1024 폭의 작은 극장: 문장 칸 옆 구석에서 여섯 줄이 되었다)
      const u = h > ch * 2 ? document.querySelector<HTMLElement>('[data-capunder]')?.getBoundingClientRect() : undefined
      if (u) { el.style.maxWidth = ''; const fw = el.offsetWidth, fh = el.offsetHeight, t = Math.round(u.bottom + 10); if (t + fh < H * 0.6 && hits(W / 2 - fw / 2, t, fw, fh) === 0) return put(W / 2, t, '') }
      return put(mid, 12, room + 'px')
    }
    break
  }
  // 3) 그래도 자리가 없으면 가운데에서 아래로 내리며 가장 덜 가리는 곳
  el.style.maxWidth = ''; cw = el.offsetWidth; ch = el.offsetHeight
  const l = W / 2 - cw / 2
  let best = { t: 12, n: Infinity }
  for (let t = 12; t < H * 0.82 && t + ch < H - 4; t += 28) /* 고르는 카드가 위를 다 채운 화면(블록 고르기)은 카드 아래 빈 곳까지 내려간다 */ { const n = hits(l, t, cw, ch); if (n < best.n) best = { t, n }; if (n === 0) break }
  put(W / 2, best.t, '')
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
