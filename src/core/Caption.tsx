// 자막: 안내 음성이 하는 말을 화면 아래 가운데에 잠깐 띄운다 (영어를 켜면 영어로)
import { useEffect, useState } from 'react'
import { onCaption } from './voice'
import './caption.css'

export function Caption() {
  const [c, setC] = useState<{ t: string; n: number } | null>(null)
  useEffect(() => {
    let timer = 0
    const off = onCaption((x) => { clearTimeout(timer); if (!x.t) return setC(null); setC({ t: x.t, n: x.n }); timer = window.setTimeout(() => setC(null), x.ms) })
    return () => { off(); clearTimeout(timer) }
  }, [])
  return c ? <div className="caption" key={c.n} aria-live="polite">{c.t}</div> : null
}
