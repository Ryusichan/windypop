import { useEffect, useState } from 'react'
import { discard, useGame } from '../core/store'
import type { Photo } from '../core/types'
import { HoldBtn, RoomBar, TrashIcon } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { Necklace } from '../doll/beads'
import { Pic } from '../album/Pic'
import { PAGES, PageArt, homePages, homeUrl } from './pages'
import { Paper, isArt } from './Paper'
import { BeadTable } from './Beads'

type Now = { page: string; pic?: Photo } | { beads: true; first?: { id: string; list: string[] } } | null
/** 다락 그림방: 빈 종이, 색칠 공부, 구슬 꿰기 */
export default function Art() {
  const s = useGame((g) => g.s), arg = useGame((g) => g.arg), [n, setN] = useState(0)
  const [now, setNow] = useState<Now>(() => { const p = isArt(arg); return p ? { page: p.of ?? '', pic: p } : arg === 'beads' ? { beads: true } : arg === 'en:L01D03' || arg === 'en:L05D06' || arg === 'en:L05D07' || arg === 'en:L05D12' ? { page: '' } : null }) // 영어 모험 그림 날(1단계 3일, 5단계 6·7·12일)에서 오면 바로 빈 종이
  const arts = s.photos.filter((p) => p.kind === 'art'), [home, setHome] = useState<string[]>([])
  useEffect(() => { void homePages().then(setHome) }, [])
  useEffect(() => { if (!now) say('무엇을 해 볼까? 그림도 그리고, 구슬도 꿰고!', 'What shall we make?') }, [!now])
  const open = (x: Now) => { sfx.pop(); setN(n + 1); setNow(x) }, back = () => setNow(null)
  if (now && 'beads' in now) return <BeadTable key={n} first={now.first} back={back} />
  if (now) return <Paper key={n} page={now.page} pic={now.pic} back={back} />
  return <div className="room full artmenu"><RoomBar /><div className="menu">
    <button className="card" aria-label="하얀 종이" onClick={() => open({ page: '' })}><svg viewBox="0 0 400 300"><rect x="20" y="14" width="360" height="272" rx="20" fill="#fff" /><path d="M70 210Q120 90 180 170T300 120" fill="none" stroke="#ff9fbc" strokeWidth="18" strokeLinecap="round" /><path d="M90 250Q190 200 300 240" fill="none" stroke="#9fd6f7" strokeWidth="18" strokeLinecap="round" /><g transform="translate(316 96) rotate(35) scale(1.5)"><path d="M-12-30 0-50 12-30V36H-12Z" fill="#ffd166" /><path d="M-12-20H12V20H-12Z" fill="#fff" opacity=".7" /></g></svg></button>
    <button className="card" aria-label="구슬 꿰기" onClick={() => open({ beads: true })}><svg viewBox="140 244 120 90"><Necklace c="round:pink,star:butter,round:sky,heart:red,round:mint,flower:lavender,round:peach" /></svg></button>
    {home.map((k) => <button key={k} className="card" aria-label="색칠 그림" onClick={() => open({ page: k })}><img className="homepage" src={homeUrl(k)} alt="" draggable={false} loading="lazy" /></button>)}
    {Object.entries(PAGES).map(([k, p]) => <button key={k} className="card" aria-label={p.name[0] + ' 색칠하기'} onClick={() => open({ page: k })}><svg viewBox="0 0 800 600"><PageArt k={k} /></svg></button>)}
    {arts.map((p) => <div key={p.id} className="cell"><button className="card mine" aria-label="내가 그린 그림" onClick={() => open({ page: p.of ?? '', pic: p })}><Pic id={p.id} k={p.at} /></button><HoldBtn label="그림 치우기" className="bin" onDone={() => { discard('photo', p.id); say('휴지통에 넣었어. 보호자 방에서 되살릴 수 있어.') }}><TrashIcon /></HoldBtn></div>)}
    {[...s.beads].reverse().map((b) => <div key={b.id} className="cell"><button className="card mine" aria-label="내가 만든 목걸이" onClick={() => open({ beads: true, first: b })}><svg viewBox="140 244 120 90"><Necklace c={b.list.join()} /></svg></button><HoldBtn label="목걸이 치우기" className="bin" onDone={() => { discard('beads', b.id); say('휴지통에 넣었어. 보호자 방에서 되살릴 수 있어.') }}><TrashIcon /></HoldBtn></div>)}
  </div></div>
}
