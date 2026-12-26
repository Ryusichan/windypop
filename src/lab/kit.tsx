// 놀이 마을 놀이들이 같이 쓰는 것: 잠시 뒤에 하기(나갈 때 모두 멈춘다), 배경과 위쪽 막대
import { useEffect, useRef, type ReactNode } from 'react'
import { RoomBar } from '../core/ui'

export function useLater() {
  const t = useRef<number[]>([])
  useEffect(() => () => t.current.forEach(clearTimeout), [])
  return (f: () => void, ms: number) => { t.current.push(window.setTimeout(f, ms)) }
}
/** 놀이 한 판의 바탕: 배경 그림, 뒤로 단추, 가운데 차례 점 */
export function Frame({ bg, back, steps, at, children, className = '' }: { bg: string; back: () => void; steps?: number; at?: number; children: ReactNode; className?: string }) {
  return <div className={`lplay ${className}`}>
    <img className="lbg" src={bg} alt="" draggable={false} />
    <RoomBar back={back}>{steps ? <div className="prog" aria-label={`${(at ?? 0) + 1}번째`}>{Array.from({ length: steps }, (_, i) => <i key={i} className={i < (at ?? 0) ? 'ok' : i === at ? 'now' : ''} />)}</div> : null}</RoomBar>
    {children}
  </div>
}
