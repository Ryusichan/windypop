// 영어 모험 1단계 9일(book·cup·bag)에서 집 앞마당에 놀러 왔을 때: 마당의 낮은 탁자에 책과 컵이 있고 옆 땅에 가방이 있다.
// 책·컵을 끌어서 가방에 넣으면 "A book! In the bag!" 하고 말한다. 가방 밖에 놓아도 꾸중 없이 탁자로 돌아가며 이름을 들려준다.
// 둘 다 넣으면 셋을 이어 말하고, 조금 뒤 다시 탁자 위로 꺼내 놓아 또 놀 수 있다. 집 3D 마당 위에 drei Html 로 세운다.
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Html } from '@react-three/drei'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { PICS } from './pics'
import './peek.css'

const ITEMS = ['book', 'cup'] as const
type Drag = { k: number; id: number; x: number; y: number; moved: boolean }

export default function Tidy({ at }: { at: [number, number, number] }) {
  const [inBag, setInBag] = useState<number[]>([]), [off, setOff] = useState<[number, number][]>([[0, 0], [0, 0]]), [hop, setHop] = useState(0)
  const drag = useRef<Drag | null>(null), bag = useRef<HTMLButtonElement>(null), later = useRef<number[]>([])
  useEffect(() => { later.current.push(window.setTimeout(() => say('마당에 책이랑 컵이 나와 있네! 끌어서 가방에 넣어 줘.', 'Put the book and the cup in the bag!'), 2600)); return () => later.current.forEach(clearTimeout) }, [])
  useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { tidy: { inBag } }) }, [inBag])
  const down = (k: number) => (e: PointerEvent) => { e.stopPropagation(); if (inBag.includes(k)) return; (e.currentTarget as Element).setPointerCapture?.(e.pointerId); drag.current = { k, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; sfx.tap() }
  const move = (e: PointerEvent) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return
    e.stopPropagation(); const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 8) d.moved = true
    setOff((o) => o.map((v, i) => (i === d.k ? [dx, dy] : v)) as [number, number][])
  }
  const up = (e: PointerEvent) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return
    drag.current = null; setOff([[0, 0], [0, 0]])
    const r = bag.current?.getBoundingClientRect(), pad = 30
    const hit = r && e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad
    const name = ITEMS[d.k], A = `A ${name}!`
    if (!d.moved || !hit) { sayEn(A); if (d.moved) sfx.put(); return }
    const now = [...inBag, d.k]; setInBag(now); setHop((n) => n + 1); sfx.pop()
    if (now.length < ITEMS.length) return sayEn(`${A} In the bag!`)
    sfx.twinkle(); sayEn('A book, a cup, and a bag! All in the bag!')
    later.current.push(window.setTimeout(() => setInBag([]), 6000)) // 조금 뒤 다시 꺼내 놓는다
  }
  return <Html position={at} zIndexRange={[20, 0]} wrapperClass="peekw">
    <div className="tidy">
      <svg className="tidyt" viewBox="0 0 200 110" aria-hidden><rect x="8" y="34" width="184" height="18" rx="9" fill="#e6b98a" /><rect x="8" y="46" width="184" height="6" rx="3" fill="#c99468" /><rect x="22" y="50" width="14" height="56" rx="6" fill="#c99468" /><rect x="164" y="50" width="14" height="56" rx="6" fill="#c99468" /></svg>
      {ITEMS.map((w, k) => <button key={w} type="button" className={`tidyi tidy${k} ${inBag.includes(k) ? 'gone' : ''} ${drag.current?.k === k ? 'held' : ''}`} aria-label={w} data-tidy={w}
        style={{ transform: `translate(${off[k][0]}px, ${off[k][1]}px)` }} onPointerDown={down(k)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>{PICS[w]}</button>)}
      <button ref={bag} key={hop} type="button" className={`tidyb ${hop ? 'hop' : ''}`} aria-label="bag" data-tidy="bag" onPointerDown={(e) => { e.stopPropagation(); sfx.tap(); sayEn('A bag!') }}>{PICS.bag}</button>
    </div>
  </Html>
}
