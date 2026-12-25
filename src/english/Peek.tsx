// 영어 모험 1단계 2일(dog·rabbit·bird)에서 정원에 놀러 왔을 때: 울타리 뒤 덤불 셋에 친구가 숨어 있다.
// 덤불을 문지르면(눌러도 된다) 친구가 고개를 내밀고 "I see a rabbit!" 하고 말한다. 다 찾으면 셋을 이어서 말한다.
// 정원의 3D 땅 위에 drei Html 로 세운다. 그림은 영어 모험 낱말 그림(pics.tsx)을 그대로 쓴다.
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Html } from '@react-three/drei'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { PICS } from './pics'
import './peek.css'

const FRIENDS = ['rabbit', 'bird', 'dog'] as const
/** 덤불 자리: 울타리 바로 안쪽, 밭과 밭 사이 땅 위. 휴대폰 가로에서도 위로 나온 친구가 잘리지 않는 깊이 (세로는 맞추지 않지만 보이게만 둔다) */
const SPOTS = (land: boolean): [number, number, number][] => (land ? [[-1.95, 0, -2.3], [0, 0, -2.45], [1.95, 0, -2.3]] : [[-1.7, 0, -6.4], [0, 0, -6.8], [1.7, 0, -6.4]])
/** 이만큼 문지르면(화면 px) 친구가 나온다. 한 번 톡 눌러도 반쯤 찬다 */
const RUB = 140

export default function Peek({ land }: { land: boolean }) {
  const [out, setOut] = useState<number[]>([]), [shake, setShake] = useState([0, 0, 0]), rub = useRef([0, 0, 0]), last = useRef<{ x: number; y: number } | null>(null)
  useEffect(() => { const t = window.setTimeout(() => say('영어 모험 친구들이 덤불 뒤에 숨었어! 덤불을 문질러 봐.', 'Friends are hiding! Rub the bushes.'), 2600); return () => clearTimeout(t) }, [])
  useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { peek: { out, rub: rub.current } }) }, [out])
  const add = (i: number, d: number) => {
    if (out.includes(i)) return
    rub.current[i] += d; setShake((s) => s.map((v, k) => (k === i ? v + 1 : v)))
    if (rub.current[i] < RUB) { if (d > 30) sfx.tap(); return }
    const now = [...out, i]; setOut(now); sfx.pop()
    if (now.length < FRIENDS.length) sayEn(`I see a ${FRIENDS[i]}!`)
    else { sfx.twinkle(); sayEn(`I see a ${FRIENDS[now[0]]}, a ${FRIENDS[now[1]]}, and a ${FRIENDS[now[2]]}!`) }
  }
  const down = (i: number) => (e: PointerEvent) => { e.stopPropagation(); (e.currentTarget as Element).setPointerCapture?.(e.pointerId); last.current = { x: e.clientX, y: e.clientY }; if (out.includes(i)) return sayEn(`I see a ${FRIENDS[i]}!`); add(i, RUB / 2) }
  const move = (i: number) => (e: PointerEvent) => { const l = last.current; if (!l) return; e.stopPropagation(); const d = Math.hypot(e.clientX - l.x, e.clientY - l.y); last.current = { x: e.clientX, y: e.clientY }; if (d > 2) add(i, d) }
  const up = () => { last.current = null }
  return <>{SPOTS(land).map((p, i) => <Html key={i} position={p} zIndexRange={[20, 0]} wrapperClass="peekw">
    <button type="button" className={`peek ${out.includes(i) ? 'out' : ''}`} aria-label={out.includes(i) ? FRIENDS[i] : '덤불'} data-peek={i}
      onPointerDown={down(i)} onPointerMove={move(i)} onPointerUp={up} onPointerCancel={up}>
      <span className="peekf">{PICS[FRIENDS[i]]}</span>
      <svg className="peekb" key={shake[i] % 2} viewBox="0 0 120 80" aria-hidden><circle cx="30" cy="50" r="28" fill="#6fbf73" /><circle cx="90" cy="50" r="28" fill="#6fbf73" /><circle cx="60" cy="36" r="34" fill="#82cf84" /><circle cx="48" cy="28" r="8" fill="#a5e0a3" /><circle cx="80" cy="44" r="6" fill="#a5e0a3" /><rect x="4" y="62" width="112" height="18" rx="9" fill="#5aa95e" /></svg>
    </button>
  </Html>)}</>
}
