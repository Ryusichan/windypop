// 생각 놀이터: 생각하는 놀이 일곱 가지를 고르는 곳 (기획 F01~F06 + 키 순서 계단). F06 별이 사라진 방(단서 추론)은 Clue.tsx, 키 순서 계단(크기 순 세우기)은 Size.tsx.
// 반짝이 길(패턴) · 바구니 하나씩(하나씩 짝짓기·나누기) · 모양 바람 친구(모양 맞추기) · 무엇이 달라졌을까(보고 기억하기) · 우체부의 지도(길 잇기).
// 카드에 글자 대신 그림이 있고, 누르면 이름을 들려준다. 어느 놀이든 뒤로 가면 이 카드들로 돌아온다.
import { useEffect, useState } from 'react'
import { go, takeEntry, useGame } from '../core/store'
import { RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l3-garden-bg.webp'
import { ART } from './art'
import Path, { Cart } from './Path'
import Basket from './Basket'
import Shape from './Shape'
import Spot from './Spot'
import Post from './Post'
import Clue from './Clue'
import Size, { SizeArt } from './Size'
import Train, { TrainArt } from './Train'
import './think.css'

type Game = 'path' | 'basket' | 'shape' | 'spot' | 'post' | 'clue' | 'size' | 'train'
const GAMES: { id: Game; name: string; ko: string; en: string; art: JSX.Element }[] = [
  { id: 'path', name: '반짝이 길', ko: '반짝이 길! 빈칸에 올 조각을 찾아 보자!', en: 'The sparkly path!', art: <svg viewBox="0 0 120 100"><g transform="translate(4 52) scale(.34)">{ART.star}</g><g transform="translate(40 52) scale(.34)">{ART.flower}</g><g transform="translate(76 52) scale(.34)">{ART.star}</g><g transform="translate(30 4) scale(.6)"><Cart /></g></svg> },
  { id: 'basket', name: '바구니 하나씩', ko: '바구니 하나씩! 바구니마다 하나씩 넣어 보자!', en: 'One in each basket!', art: <svg viewBox="0 0 120 100"><Bskt x={8} /><Bskt x={64} /><circle cx="30" cy="46" r="11" fill="#e8443a" /><path d="M30 35q2-6 7-7" stroke="#5a8a3a" strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="86" cy="46" r="11" fill="#e8443a" /><path d="M86 35q2-6 7-7" stroke="#5a8a3a" strokeWidth="3" fill="none" strokeLinecap="round" /></svg> },
  { id: 'shape', name: '모양 바람 친구', ko: '모양 바람 친구! 모양 조각으로 바람개비를 만들자!', en: 'Make a wind friend with shapes!', art: <svg viewBox="0 0 120 100"><path d="M60 50 60 8 88 50Z" fill="#ff8fb1" /><path d="M60 50 102 50 60 78Z" fill="#7cc6ff" /><path d="M60 50 60 92 32 50Z" fill="#ffd166" /><path d="M60 50 18 50 60 22Z" fill="#8ad18a" /><circle cx="60" cy="50" r="7" fill="#fff" /></svg> },
  { id: 'spot', name: '무엇이 달라졌을까', ko: '무엇이 달라졌을까? 잘 보고 찾아 보자!', en: 'What changed?', art: <svg viewBox="0 0 120 100"><rect x="6" y="20" width="48" height="56" rx="10" fill="#fff" stroke="#f3dcae" strokeWidth="4" /><rect x="66" y="20" width="48" height="56" rx="10" fill="#fff" stroke="#f3dcae" strokeWidth="4" /><circle cx="30" cy="48" r="12" fill="#e8443a" /><path d="M78 58 90 34 102 58Z" fill="#7cc6ff" /><circle cx="86" cy="80" r="14" fill="none" stroke="#8a5a3c" strokeWidth="6" /><path d="M96 90l12 8" stroke="#8a5a3c" strokeWidth="7" strokeLinecap="round" /></svg> },
  { id: 'post', name: '우체부의 지도', ko: '우체부의 지도! 길을 이어서 편지를 보내자!', en: 'Help the mail carrier!', art: <svg viewBox="0 0 120 100"><path d="M10 70h40V40h40" fill="none" stroke="#e0c19a" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" /><path d="M10 70h40V40h40" fill="none" stroke="#fff3d6" strokeWidth="4" strokeDasharray="6 8" /><path d="M86 22l14-12 14 12v22H86Z" fill="#ff9e7a" /><rect x="96" y="32" width="8" height="12" fill="#8a5a3c" /><rect x="4" y="16" width="34" height="24" rx="4" fill="#fff" stroke="#e8a26a" strokeWidth="3" /><path d="M5 18l16 12 16-12" fill="none" stroke="#e8a26a" strokeWidth="3" /></svg> },
  { id: 'clue', name: '별이 사라진 방', ko: '별이 사라진 방! 단서를 듣고 물건을 찾아 보자!', en: 'Find things from the clues!', art: <svg viewBox="0 0 120 100"><rect x="6" y="14" width="108" height="76" rx="14" fill="#3a3060" /><path d="M60 22l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#ffd166" /><circle cx="34" cy="72" r="9" fill="#5aa8f0" /><rect x="76" y="62" width="18" height="18" rx="3" fill="#f0645a" /><circle cx="92" cy="40" r="12" fill="none" stroke="#fff3b0" strokeWidth="4" /><path d="M100 48l8 8" stroke="#fff3b0" strokeWidth="5" strokeLinecap="round" /></svg> },
  { id: 'size', name: '키 순서 계단', ko: '키 순서 계단! 작은 탑부터 큰 탑까지 세워 보자!', en: 'Small to big steps!', art: <SizeArt /> },
  { id: 'train', name: '꼬마 기차역', ko: '꼬마 기차역! 표와 같은 칸에 손님을 태워 주자!', en: 'The little train station!', art: <TrainArt /> },
]
function Bskt({ x }: { x: number }) { return <g transform={`translate(${x} 0)`}><path d="M4 56h40l-5 30H9z" fill="#d99b5c" /><path d="M4 56h40" stroke="#b9773e" strokeWidth="6" strokeLinecap="round" /><path d="M10 56q14-22 28 0" fill="none" stroke="#b9773e" strokeWidth="4" /><path d="M14 66h20M16 76h16" stroke="#f2c08f" strokeWidth="3" strokeLinecap="round" /></g> }

export default function Think() {
  // 집의 놀이 묶음에서 고른 놀이(entry)가 있으면 바로 연다. 모르는 값이면 카드부터
  const [g, setG] = useState<Game | null>(() => GAMES.find((y) => y.id === useGame.getState().entry)?.id ?? null)
  useEffect(() => { takeEntry(); const x = GAMES.find((y) => y.id === g); if (x) say(x.ko, x.en) }, []) // 읽은 뒤 비우고, 바로 연 놀이면 이름을 들려준다
  const back = () => { sfx.pop(); setG(null); say('또 무엇을 해 볼까?', 'What next?') }
  if (import.meta.env.DEV) (window as unknown as { thinkGame: unknown }).thinkGame = g
  return <div className="room full think">
    {g === 'path' ? <Path back={back} /> : g === 'basket' ? <Basket back={back} /> : g === 'shape' ? <Shape back={back} /> : g === 'spot' ? <Spot back={back} /> : g === 'post' ? <Post back={back} /> : g === 'clue' ? <Clue back={back} /> : g === 'size' ? <Size back={back} /> : g === 'train' ? <Train back={back} /> : <>
      <img className="tbg" src={bg} alt="" draggable={false} />
      <RoomBar back={() => go('home')} />
      <div className={`tmenu ${GAMES.length > 6 ? "m7" : ""}`}>
        {GAMES.map((x) => <button key={x.id} type="button" className="card tcard" aria-label={x.name} onClick={() => { sfx.tap(); say(x.ko, x.en); setG(x.id) }}>{x.art}</button>)}
      </div>
    </>}
  </div>
}
