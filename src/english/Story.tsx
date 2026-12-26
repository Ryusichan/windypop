// 이야기 속 영어 문: 짧은 이야기를 듣고 따라가며, 아는 낱말을 처음 보는 장면에서 알아듣는다. 마지막에는 길을 골라 끝이 달라진다.
// 1) 집 앞 문 둘: "Open the blue door." → 문을 열면 강아지가 나온다 "I see a dog!" (다른 문을 열면 고양이가 인사하고 닫힌다. 꾸중 없음)
// 2) 마당: 강아지가 놀고 싶대 "Find the ball." → 공을 찾아 주면 강아지가 폴짝
// 3) 갈림길: 팻말 둘(성 / 집) 가운데 마음대로 고르면 그쪽 끝 장면이 나온다. 맞고 틀림이 없다.
// 끝 장면의 문장은 '내 말 카드'로 남는다. 다시 하면 다른 길로 가 볼 수 있다. 무작위 없음.
import { useEffect, useState } from 'react'
import { Btn, CheckIcon, Confetti, NextIcon, RoomBar } from '../core/ui'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { PICS, Sound } from './pics'
import { keepCard, note } from './note'
import { Boom, Thing, art, blink, boom, useAsk, useLater, useTell } from './kit'
import { wall } from './look3'

/** 갈림길 끝: 팻말 그림, 끝 장면 배경, 들려줄 말 */
const ENDS = {
  castle: { bg: 'picnic-bg', line: "We have a picnic at the castle!", ko: '성 옆에서 소풍을 했어!', card: ['dog', 'apple'] },
  house: { bg: 'l2-home-bg', line: 'We are home. Let\'s eat cake!', ko: '집에 와서 케이크를 먹어!', card: ['dog', 'cake'] },
} as const
type End = keyof typeof ENDS
/** 마당에서 찾는 것 (풀밭 위) */
const YARD: [string, number, number][] = [['hat', 30, 76], ['ball', 52, 82], ['book', 74, 76]]

/** 작은 성 그림 (팻말에 넣는다) */
const Castle = () => <svg viewBox="0 0 100 100"><path d="M14 40h16v-12h-6v-8h-4v8h-6zM70 40h16v-12h-6v-8h-4v8h-6z" fill="#ffb3c7" /><rect x="14" y="40" width="72" height="50" rx="4" fill="#ffd9e3" /><path d="M36 40V24l14-14 14 14v16z" fill="#ff8fab" /><path d="M42 90V70a8 8 0 0 1 16 0v20z" fill="#c9a37a" /><circle cx="50" cy="30" r="4" fill="#fff" /></svg>
/** 작은 집 그림 (팻말에 넣는다) */
const Home = () => <svg viewBox="0 0 100 100"><path d="M10 48L50 14l40 34z" fill="#ff8fab" /><rect x="20" y="46" width="60" height="44" rx="4" fill="#fff3dc" /><path d="M43 90V68a7 7 0 0 1 14 0v22z" fill="#c9a37a" /><rect x="26" y="56" width="12" height="12" rx="2" fill="#8fcdf4" /><rect x="62" y="56" width="12" height="12" rx="2" fill="#8fcdf4" /></svg>
/** 길 팻말: 나무 기둥 위 판에 그림 하나 */
const Sign = ({ pic }: { pic: React.ReactNode }) => <span className="stsign"><svg viewBox="0 0 100 130"><rect x="44" y="50" width="12" height="76" rx="5" fill="#c9a37a" /><rect x="6" y="6" width="88" height="62" rx="16" fill="#f4dcbc" stroke="#d9b48c" strokeWidth="5" /></svg><span>{pic}</span></span>

export default function Story({ back }: { back: () => void }) {
  const later = useLater(), tell = useTell()
  // scene 0 문 / 1 마당 / 2 갈림길 / 3 끝
  const [scene, setScene] = useState(0), [busy, setBusy] = useState(true), [open, setOpen] = useState(''), [out, setOut] = useState(false), [found, setFound] = useState(false), [end, setEnd] = useState<End | null>(null), [yay, setYay] = useState(0), [hop, setHop] = useState(false)
  const target = busy ? null : scene === 0 && !out ? 'blue' : scene === 1 && !found ? 'ball' : null
  const line = scene === 0 ? 'Open the blue door.' : 'Find the ball.'
  const ask = useAsk(target, () => sayEn(line))
  const doTell = () => { if (scene <= 1) sayEn(line); else if (scene === 2) sayEn('Where shall we go?'); else if (end) sayEn(ENDS[end].line) }

  useEffect(() => {
    if (scene === 0) { tell('이야기 문이야! 친구 말을 잘 듣고 문을 열어 봐.', "Let's open a story door! Listen to your friend.", 'Open the blue door.'); later(() => setBusy(false), 4000) }
    if (scene === 1) { setBusy(true); tell('강아지가 마당에서 놀고 싶대!', 'The dog wants to play!', 'Find the ball.'); later(() => setBusy(false), 3000) }
    if (scene === 2) { setBusy(true); say('어디로 갈까? 가고 싶은 길의 팻말을 눌러 봐.', 'Where shall we go? Tap a sign.', () => later(() => sayEn('Where shall we go?'), 200)); later(() => setBusy(false), 2500) }
  }, [scene])

  const door = (c: 'red' | 'blue') => {
    if (busy || scene !== 0 || out || open) return
    sfx.pop(); setOpen(c)
    if (ask.pick(c)) { setBusy(true); later(() => { setOut(true); sfx.yay(); note('dog', 'hear'); sayEn('I see a dog!') }, 700); later(() => setScene(1), 3600) }
    else later(() => { sayEn('Meow! Hello!'); note('cat', 'hear') }, 1800) // 다른 문: 고양이가 인사하고 닫힌다
    if (c === 'red') later(() => setOpen(''), 3200)
  }
  const thing = (w: string) => {
    if (busy || scene !== 1 || found) return
    if (ask.pick(w)) { setFound(true); setBusy(true); setHop(true); sfx.boing(); sayEn('A ball! Thank you!'); later(() => setHop(false), 1600); later(() => setScene(2), 3400) }
  }
  const go = (e: End) => {
    if (busy || scene !== 2) return
    setBusy(true); setEnd(e); sfx.twinkle(); boom(); sayEn(e === 'castle' ? 'To the castle!' : 'To the house!')
    later(() => { setScene(3); setYay((y) => y + 1); sfx.yay(); say(ENDS[e].ko, ENDS[e].line, () => later(() => sayEn(ENDS[e].line), 200)); keepCard(ENDS[e].line, [...ENDS[e].card]) }, 1800)
    later(() => setBusy(false), 5200)
  }
  const again = () => { sfx.pop(); setOpen(''); setOut(false); setFound(false); setEnd(null); setBusy(true); setScene(0) }
  if (import.meta.env.DEV) (window as unknown as { story: unknown }).story = { scene, busy, open, out, found, end, hint: ask.hint }

  const bg = scene === 0 ? 'l2-porch-bg' : scene === 3 && end ? ENDS[end].bg : 'gate-bg'
  return <div className="room full english mission"><RoomBar back={back}>
      {scene < 3 && <Btn label="다시 듣기" className="ehear" onTap={() => { if (!busy) { sfx.tap(); doTell() } }}><Sound /></Btn>}
      {scene === 3 && !busy && <><Btn label="다른 길로 다시" className="ehear" onTap={again}><NextIcon /></Btn><Btn label="다 놀았어요" className="go call sfin" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn></>}
    </RoomBar>
    <div className="splay"><div className="sbox count story" data-scene={scene}>
      <div className="slay2" key={bg}>{wall(bg, '#dff1fc', '#cfe9c0')}
        {scene === 0 && <>
          {(['red', 'blue'] as const).map((c, k) => <Thing key={c} id={`door-${c}`} x={k ? 70 : 30} y={50} w={22} z={30} label={c === 'red' ? '빨간 문' : '파란 문'} cls={`tall stdoor ${c} ${ask.hint === c ? 'want' : ''} ${ask.no === c ? 'no' : ''}`} onTap={() => door(c)}>{art(open === c || (c === 'blue' && out) ? 'l2-door-open' : 'l2-door')}</Thing>)}
          {open === 'red' && <Thing id="peek-cat" x={30} y={56} w={11} z={35} label="고양이" cls="stpeek">{blink('cat')}</Thing>}
          {(open === 'blue' || out) && <Thing id="peek-dog" x={out ? 54 : 70} y={out ? 70 : 56} w={out ? 15 : 11} z={out ? 60 : 35} glide label="강아지" cls="stpeek" onTap={() => { sfx.tap(); sayEn('Woof! Hello!') }}>{blink('dog')}</Thing>}
          <Thing id="friend" x={50} y={56} w={13} z={40} label="친구" cls="tall" onTap={() => { sfx.tap(); doTell() }}>{art(out ? 'friend-hello' : 'friend-idle')}</Thing>
        </>}
        {(scene === 1 || scene === 2) && <>
          <Thing id="dog" x={scene === 2 ? 46 : 18} y={scene === 2 ? 70 : 64} w={15} z={60} glide label="강아지" cls={`sdog ${hop ? 'hop' : ''}`} onTap={() => { sfx.tap(); sayEn('Woof!') }}>{blink('dog')}</Thing>
          <Thing id="friend" x={scene === 2 ? 58 : 86} y={58} w={13} z={40} label="친구" cls="tall" onTap={() => { sfx.tap(); doTell() }}>{art('friend-idle')}</Thing>
          {scene === 1 && YARD.map(([w, x, y]) => !(found && w === 'ball') && <Thing key={w} id={`yard-${w}`} x={x} y={y} w={11} label={w} cls={`${ask.hint === w ? 'want' : ''} ${ask.no === w ? 'no' : ''}`} onTap={() => thing(w)}>{PICS[w]}</Thing>)}
          {scene === 2 && <>
            <Thing id="sign-castle" x={22} y={62} w={18} z={50} label="성으로 가는 팻말" cls={`tall ${!busy ? 'call' : ''}`} onTap={() => go('castle')}><Sign pic={<Castle />} /></Thing>
            <Thing id="sign-house" x={80} y={62} w={18} z={50} label="집으로 가는 팻말" cls={`tall ${!busy ? 'call' : ''}`} onTap={() => go('house')}><Sign pic={<Home />} /></Thing>
          </>}
        </>}
        {scene === 3 && end === 'castle' && <>
          {art('picnic-mat', 'stmat')}
          <Thing id="end-basket" x={44} y={70} w={12} z={55} label="바구니" onTap={() => { sfx.tap(); sayEn(ENDS.castle.line) }}>{art('picnic-basket')}</Thing>
          <Thing id="end-apple" x={56} y={74} w={7} z={56} label="apple" onTap={() => { sfx.tap(); sayEn('An apple!') }}>{PICS.apple}</Thing>
        </>}
        {scene === 3 && end === 'house' && <>
          {art('l2-table', 'sttable')}
          <Thing id="end-cake" x={50} y={62} w={10} z={55} label="cake" onTap={() => { sfx.tap(); sayEn('Cake! Yummy!') }}>{PICS.cake}</Thing>
        </>}
        {scene === 3 && <>
          <Thing id="end-dog" x={30} y={72} w={15} z={60} label="강아지" cls="sdog hop" onTap={() => { sfx.tap(); sayEn('Woof!') }}>{blink('dog')}</Thing>
          <Thing id="end-friend" x={74} y={62} w={14} z={40} label="친구" cls="tall" onTap={() => { sfx.tap(); if (end) sayEn(ENDS[end].line) }}>{art('friend-hello')}</Thing>
        </>}
      </div>
    </div></div>
    <Confetti k={yay} /><Boom />
  </div>
}
