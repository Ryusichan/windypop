// 휴대폰은 가로로만 논다. 세로로 들면 "옆으로 돌려 줘" 그림을 화면 가득 띄운다 (아이패드는 가로·세로 다 된다)
import { useEffect, useState } from 'react'
import { say } from './voice'
import './turn.css'

/** 짧은 쪽이 600px 보다 작으면 휴대폰으로 본다 */
const phone = () => Math.min(screen.width, screen.height) < 600
const tall = () => phone() && innerHeight > innerWidth
const tell = () => say('휴대폰을 옆으로 돌려 줘!', 'Turn the phone sideways!')

export function Turn() {
  const [on, setOn] = useState(tall)
  useEffect(() => {
    const f = () => setOn(tall())
    addEventListener('resize', f); addEventListener('orientationchange', f)
    // 가로로 잠근다. 잠기는 기기(설치한 안드로이드 앱)는 세로로 들어도 화면이 가로 그대로다.
    // 잠글 수 없는 기기(아이폰, 브라우저 탭)만 아래 그림으로 알려 준다. 첫 손길에 한 번 더 해 본다.
    const lock = () => { if (phone()) (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.('landscape').catch(() => { /* 못 잠그는 기기 */ }) }
    lock(); addEventListener('pointerdown', lock, { once: true })
    return () => { removeEventListener('resize', f); removeEventListener('orientationchange', f) }
  }, [])
  useEffect(() => { if (on) { const t = setTimeout(tell, 400); return () => clearTimeout(t) } }, [on])
  if (!on) return null
  return <button type="button" className="turn" aria-label="휴대폰을 옆으로 돌려 줘" onClick={tell}>
    <svg viewBox="0 0 240 240">
      <path d="M52 150a80 80 0 0 1 120-98" fill="none" stroke="#ff9db5" strokeWidth="10" strokeLinecap="round" strokeDasharray="2 20" />
      <path d="M176 28l2 30-30-4z" fill="#ff9db5" stroke="#ff9db5" strokeWidth="8" strokeLinejoin="round" />
      <g className="turn-phone"><rect x="82" y="50" width="76" height="140" rx="16" fill="#fffdf8" stroke="#f6b8c6" strokeWidth="8" /><rect x="96" y="68" width="48" height="96" rx="8" fill="#cfeafc" /><circle cx="120" cy="176" r="5" fill="#f6b8c6" /><circle cx="110" cy="108" r="5" fill="#6b4a3a" /><circle cx="130" cy="108" r="5" fill="#6b4a3a" /><path d="M110 124q10 9 20 0" fill="none" stroke="#6b4a3a" strokeWidth="5" strokeLinecap="round" /></g>
    </svg>
  </button>
}
