// 놀이 마을 놀이들이 같이 쓰는 것: 잠시 뒤에 하기(나갈 때 모두 멈춘다), 배경과 위쪽 막대
import { useEffect, useRef, type ReactNode } from 'react'
import { RoomBar } from '../core/ui'

export function useLater() {
  const t = useRef<number[]>([])
  useEffect(() => () => t.current.forEach(clearTimeout), [])
  return (f: () => void, ms: number) => { t.current.push(window.setTimeout(f, ms)) }
}
/** 놀이판 SVG 를 사진(JPEG)으로 굽는다. 그림 파일(<image>)이 없고 색·모양이 속성으로만 적힌 SVG 여야 한다 (CSS 는 따라가지 않는다) */
export async function snapSvg(svg: SVGSVGElement, w = 1200): Promise<Blob | null> {
  const vb = svg.viewBox.baseVal, h = Math.round((w * vb.height) / vb.width)
  const c = svg.cloneNode(true) as SVGSVGElement
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', String(w)); c.setAttribute('height', String(h)); c.removeAttribute('class'); c.removeAttribute('style')
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml' }))
  try {
    const img = new Image(); img.src = url; await img.decode()
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h
    const x = cv.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h)
    return await new Promise<Blob | null>((r) => cv.toBlob(r, 'image/jpeg', 0.86))
  } catch { return null } finally { URL.revokeObjectURL(url) }
}
/** 놀이 한 판의 바탕: 배경 그림, 뒤로 단추, 가운데 차례 점 */
export function Frame({ bg, back, steps, at, children, className = '' }: { bg: string; back: () => void; steps?: number; at?: number; children: ReactNode; className?: string }) {
  return <div className={`lplay ${className}`}>
    <img className="lbg" src={bg} alt="" draggable={false} />
    <RoomBar back={back}>{steps ? <div className="prog" aria-label={`${(at ?? 0) + 1}번째`}>{Array.from({ length: steps }, (_, i) => <i key={i} className={i < (at ?? 0) ? 'ok' : i === at ? 'now' : ''} />)}</div> : null}</RoomBar>
    {children}
  </div>
}
