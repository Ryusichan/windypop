import { Suspense, lazy, useEffect } from 'react'
import { useGame } from './core/store'
import { startMusic } from './core/sfx'
import { ac } from './core/audio'
import { hush } from './core/voice'
import { Cloud } from './core/ui'
import { StickerToast } from './core/stickers'

// 방은 들어갈 때 내려받는다 (첫 화면을 가볍게)
const G = import.meta.glob('./*/*.tsx') as Record<string, () => Promise<{ default: () => JSX.Element }>>
const at = (p: string) => lazy(G[p] ?? (async () => ({ default: () => <div>{p}</div> })))
const ROOMS = { home: at('./home/Home.tsx'), fashion: at('./fashion/Studio.tsx'), cook: at('./cook/Kitchen.tsx'), blocks: at('./blocks/Blocks.tsx'), pets: at('./pets/PetRoom.tsx'), album: at('./album/Album.tsx'), village: at('./village/Village.tsx'), party: at('./party/Party.tsx'), parent: at('./album/Parent.tsx') }
const Gallery = import.meta.env.DEV ? lazy(() => import('./Gallery')) : null

const Wait = () => <div className="wait"><Cloud /></div>

export default function App() {
  const { ready, room } = useGame()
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
  return <><Suspense fallback={<Wait />}><R key={room} /></Suspense><StickerToast /></>
}
