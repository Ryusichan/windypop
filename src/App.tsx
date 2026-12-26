import { Component, Suspense, lazy, useEffect, type ReactNode } from 'react'
import { go, useGame } from './core/store'
import { startMusic } from './core/sfx'
import { ac } from './core/audio'
import { hush } from './core/voice'
import { Cloud } from './core/ui'
import { StickerToast } from './core/stickers'
import { Caption } from './core/Caption'
import { Turn } from './core/Turn'
import { Undo } from './core/Undo'

// 방은 들어갈 때 내려받는다 (첫 화면을 가볍게)
const ROOMS = {
  home: lazy(() => import('./home/Home')),
  fashion: lazy(() => import('./fashion/Studio')),
  cook: lazy(() => import('./cook/Kitchen')),
  blocks: lazy(() => import('./blocks/Blocks')),
  pets: lazy(() => import('./pets/PetRoom')),
  album: lazy(() => import('./album/Album')),
  village: lazy(() => import('./village/Village')),
  party: lazy(() => import('./party/Party')),
  garden: lazy(() => import('./garden/Garden')),
  art: lazy(() => import('./art/Art')),
  salon: lazy(() => import('./salon/Salon')),
  english: lazy(() => import('./english/English')),
  think: lazy(() => import('./think/Think')), // 생각 놀이터 (놀이 다섯)
  lab: lazy(() => import('./lab/Lab')), // 놀이 마을 (미술·소리·자연·마음)
  parent: lazy(() => import('./album/Parent')),
}
// 영어 모험에서 놀러 왔을 때만 내려받는다 (낱말 그림이 잠깐 뜬다)
const Visit = lazy(() => import('./english/Visit'))
const Gallery = import.meta.env.DEV ? lazy(() => import('./Gallery')) : null

/**
 * 안전망: 방 안에서 무언가 잘못되면 흰 화면 대신 집으로 돌려보낸다.
 * 집마저 안 되면 구름이를 보여 주고, 누르면 처음부터 다시 연다. 만든 것은 이미 저장되어 있다.
 */
class Net extends Component<{ room: string; children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch(e: unknown) { console.warn('방을 다시 엽니다', e); if (this.props.room !== 'home') go('home') }
  componentDidUpdate(was: { room: string }) { if (was.room !== this.props.room && this.state.bad) this.setState({ bad: false }) }
  render() { return this.state.bad ? <button className="wait" aria-label="다시 열기" onClick={() => location.reload()}><Cloud /></button> : this.props.children }
}
const Wait = () => <div className="wait"><Cloud /></div>

export default function App() {
  const { ready, room, arg } = useGame()
  useEffect(() => {
    // 첫 손길에 소리를 켠다 (브라우저가 그때부터 허락한다)
    const on = () => { if (ac()) startMusic() }
    addEventListener('pointerdown', on)
    return () => removeEventListener('pointerdown', on)
  }, [])
  useEffect(() => hush, [room])
  if (Gallery && location.hash.startsWith('#gallery')) return <Suspense fallback={<Wait />}><Gallery /></Suspense>
  if (!ready) return <Wait />
  const R = ROOMS[room]
  return <><Net room={room}><Suspense fallback={<Wait />}><R key={room} /></Suspense></Net>{arg?.startsWith('en:') && <Suspense fallback={null}><Visit /></Suspense>}<StickerToast /><Undo /><Caption /><Turn /></>
}
