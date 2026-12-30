// 놀이 마을: 새 공간 넷(미술·빛 연구소, 소리 극장, 마을·자연 탐험, 마음 이야기 학교)을 한 방에 모았다 (기획 G·H·I·J 의 첫 놀이 열둘).
// 먼저 공간 카드 넷 → 공간마다 놀이 카드 여섯(둘째 묶음 G04~J06 은 *2.tsx). 카드는 그림뿐이고 누르면 이름을 들려준다. 어느 놀이든 뒤로 가면 한 칸씩 돌아온다.
import { useEffect, useState, type ReactNode } from 'react'
import { go, takeEntry, useGame } from '../core/store'
import { RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l6-yard-bg.webp'
import { Boat, Stamp, Mix } from './Art'
import { Glass, Shadow, Show, GlassIcon, ShadowIcon, ShowIcon } from './Art2'
import { Which, Garden, Band } from './Sound'
import { Forest, Echo, Festival, ForestIcon, EchoIcon, FestIcon } from './Sound2'
import { Grow, Parcel, Look } from './Nature'
import { Rain, Stream, Day, RainIcon, StreamIcon, DayIcon } from './Nature2'
import { Float, FloatIcon } from './Float'
import { Magnet, MagnetIcon } from './Magnet'
import { Scale, ScaleIcon } from './Scale'
import { Feel, Turn, Calm } from './Heart'
import { Clinic, Letter, Book, ClinicIcon, LetterIcon, BookIcon } from './Heart2'
import { Door, DoorIcon } from './Door'
import { ICON } from './icons'
import './lab.css'

type G = { id: string; name: string; ko: string; en: string; icon: ReactNode; play: (p: { back: () => void }) => JSX.Element }
const AREAS: { id: string; name: string; ko: string; en: string; icon: ReactNode; games: G[] }[] = [
  { id: 'art', name: '미술 연구소', ko: '미술 연구소! 그리고 칠하고 섞어 보자!', en: 'The art lab!', icon: ICON.palette, games: [
    { id: 'boat', name: '살아나는 종이배', ko: '종이배를 그려서 띄워 보자!', en: "Let's draw a paper boat!", icon: ICON.boat, play: Boat },
    { id: 'stamp', name: '꽃밭 그림 도장', ko: '꽃 도장을 콩콩 찍어 보자!', en: "Let's stamp flowers!", icon: ICON.stamp, play: Stamp },
    { id: 'mix', name: '물감 실험', ko: '물감을 섞으면 무슨 색이 될까?', en: "Let's mix paints!", icon: ICON.drops, play: Mix },
    { id: 'glass', name: '빛을 모으는 색유리 창', ko: '창에 색유리를 끼우고 햇빛을 비춰 보자!', en: 'Colored glass and light!', icon: <GlassIcon />, play: Glass },
    { id: 'shadow', name: '동물 그림자 극장', ko: '등불 앞에 인형을 세워 그림자를 만들어 보자!', en: 'The shadow theater!', icon: <ShadowIcon />, play: Shadow },
    { id: 'show', name: '나의 전시회', ko: '내 작품을 액자에 걸어 전시회를 열자!', en: 'My art show!', icon: <ShowIcon />, play: Show },
  ] },
  { id: 'sound', name: '소리 극장', ko: '소리 극장! 귀를 쫑긋!', en: 'The sound theater!', icon: ICON.note, games: [
    { id: 'which', name: '어디서 나는 소리일까', ko: '어디서 나는 소리일까? 잘 들어 봐!', en: 'Where is the sound from?', icon: ICON.ear, play: Which },
    { id: 'garden', name: '내가 만든 소리 정원', ko: '소리를 줄줄이 놓아 노래를 만들자!', en: "Let's make a sound garden!", icon: ICON.bells, play: Garden },
    { id: 'band', name: '동물 밴드', ko: '동물 친구들의 공연 순서를 정해 줘!', en: 'The animal band!', icon: ICON.band, play: Band },
    { id: 'forest', name: '숲의 소리 산책', ko: '숲에서 무슨 소리가 날까? 귀를 기울여 봐.', en: 'A sound walk in the forest!', icon: <ForestIcon />, play: Forest },
    { id: 'echo', name: '리듬을 이어주는 손님', ko: '친구가 들려준 소리를 똑같이 따라 해 볼까?', en: 'Play it back!', icon: <EchoIcon />, play: Echo },
    { id: 'fest', name: '우리 마을 축제 공연', ko: '축제 공연을 만들어 보자!', en: 'The village festival show!', icon: <FestIcon />, play: Festival },
  ] },
  { id: 'nature', name: '자연 탐험', ko: '마을과 자연 탐험! 같이 살펴보자!', en: "Let's explore!", icon: ICON.leaf, games: [
    { id: 'grow', name: '꽃이 피려면', ko: '씨앗을 심고 꽃을 피워 볼까?', en: "Let's grow a flower!", icon: ICON.sprout, play: Grow },
    { id: 'parcel', name: '크고 작은 소포 배달', ko: '소포를 상자에 담아 배달하자!', en: "Let's deliver parcels!", icon: ICON.box, play: Parcel },
    { id: 'look', name: '정원의 작은 연구자', ko: '돋보기로 정원을 살펴보자!', en: "Let's look closely!", icon: ICON.glass, play: Look },
    { id: 'rain', name: '비가 오면 어디로 갈까', ko: '비가 와! 무엇을 어디로 옮길까?', en: 'Rain is coming!', icon: <RainIcon />, play: Rain },
    { id: 'stream', name: '종이배의 개울 여행', ko: '수문을 돌려 종이배를 띄워 보자!', en: 'Sail the paper boat!', icon: <StreamIcon />, play: Stream },
    { id: 'day', name: '하루를 여는 작은 마을', ko: '마을 친구의 하루를 꾸며 보자!', en: 'A day in the village!', icon: <DayIcon />, play: Day },
    { id: 'float', name: '뜰까 가라앉을까', ko: '물통에 넣으면 뜰까, 가라앉을까?', en: 'Will it float or sink?', icon: <FloatIcon />, play: Float },
    { id: 'magnet', name: '자석 놀이', ko: '자석을 끌어서 대 보자. 무엇이 붙을까?', en: 'What sticks to the magnet?', icon: <MagnetIcon />, play: Magnet },
    { id: 'scale', name: '저울 놀이', ko: '저울에 올려 보자. 어느 쪽이 내려갈까?', en: 'Which side goes down?', icon: <ScaleIcon />, play: Scale },
  ] },
  { id: 'heart', name: '마음 학교', ko: '마음 이야기 학교! 친구 마음을 들어 보자.', en: 'The heart school!', icon: ICON.heart, games: [
    { id: 'feel', name: '친구의 마음', ko: '친구는 어떤 마음일까?', en: 'How does my friend feel?', icon: ICON.faces, play: Feel },
    { id: 'turn', name: '기다려 줄게 같이 놀자', ko: '블록 상자는 하나, 친구는 둘! 어떻게 할까?', en: "Let's play together!", icon: ICON.blocks, play: Turn },
    { id: 'calm', name: '조용한 바람개비', ko: '바람개비를 천천히 돌려 봐. 쉬고 싶을 때 언제든.', en: 'A quiet pinwheel.', icon: ICON.pinwheel, play: Calm },
    { id: 'clinic', name: '작은 인형 병원', ko: '놀란 인형 친구를 도와줄까?', en: 'The little doll clinic.', icon: <ClinicIcon />, play: Clinic },
    { id: 'letter', name: '편지를 쓰는 우체국', ko: '친구에게 편지를 보내 보자!', en: 'Write a letter!', icon: <LetterIcon />, play: Letter },
    { id: 'door', name: '문 앞에 온 친구', ko: '똑똑! 누가 놀러 왔을까?', en: 'Knock, knock!', icon: <DoorIcon />, play: Door },
    { id: 'book', name: '나의 마을 그림책', ko: '나만의 그림책을 만들어 보자!', en: 'Make your own picture book!', icon: <BookIcon />, play: Book },
  ] },
]

export default function Lab() {
  // 집의 놀이 묶음에서 고른 놀이(entry): 놀이 id 면 그 놀이를, 공간 id 면 그 공간 카드를 바로 연다. 모르는 값이면 처음부터
  const [first] = useState(() => { const e = useGame.getState().entry, a = AREAS.findIndex((x) => x.id === e || x.games.some((g) => g.id === e)); return a < 0 ? null : { a, g: AREAS[a].games.find((g) => g.id === e) ?? null } })
  const [area, setArea] = useState<number | null>(first?.a ?? null), [game, setGame] = useState<string | null>(first?.g?.id ?? null)
  useEffect(() => { takeEntry(); if (first?.g) say(first.g.ko, first.g.en); else if (first) say(AREAS[first.a].ko, AREAS[first.a].en) }, [])
  const A = area === null ? null : AREAS[area], Game = A?.games.find((g) => g.id === game)?.play
  if (import.meta.env.DEV) (window as unknown as { lab: unknown }).lab = { area: A?.id ?? null, game }
  const backToArea = () => { sfx.pop(); setGame(null); say('또 무엇을 해 볼까?', 'What next?') }
  return <div className="room full lab">
    {Game ? <Game back={backToArea} /> : <>
      <img className="lbg" src={bg} alt="" draggable={false} />
      <RoomBar back={A ? () => { sfx.pop(); setArea(null) } : () => go('home')} />
      <div className={`lmenu ${A ? 'games' : ''} ${A && A.games.length > 6 ? 'g7' : ''}`}>
        {A ? A.games.map((g) => <button key={g.id} type="button" className="card lcard" aria-label={g.name} onClick={() => { sfx.tap(); say(g.ko, g.en); setGame(g.id) }}>{g.icon}</button>)
          : AREAS.map((x, i) => <button key={x.id} type="button" className={`card lcard area ${x.id}`} aria-label={x.name} onClick={() => { sfx.tap(); say(x.ko, x.en); setArea(i) }}>{x.icon}</button>)}
      </div>
    </>}
  </div>
}
