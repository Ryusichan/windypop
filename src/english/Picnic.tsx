// 고양이의 작은 피크닉 (기획 v2.0 F01의 '일반 놀이' 판): 영어 1일째 소풍 장면을 영어 묻기 없이 마음대로 노는 놀이.
// 집 → 이야기 마을 → '고양이 피크닉' 카드로 연다 (영어 방이 entry `picnic`을 받으면 이것을 연다. 뒤로 가면 집).
//  - 손가락 놀이: 나무를 톡 → 사과가 떨어진다 → 사과를 바구니로 끌어 담는다. 풀숲을 톡 → 고양이. 공을 끌어 굴리면 고양이가 쫓아간다.
//  - 돗자리 무늬 셋과 손님 셋(토끼·강아지·새)을 고른다. 사과를 손님에게 끌어 주면 손님이 받는다 (사과는 고양이 먹이가 아니다: 고양이는 공놀이를 좋아한다).
//  - 정해진 차례·정답·점수가 없다. 셋(사과 담기·고양이와 공놀이·손님에게 사과)을 다 하면 색종이가 한 번 날리고 계속 논다.
//  - 물건은 놓은 자리에 그대로 있다 (자유 배치). 노는 동안만 남는다.
//  - 부엌에서 만든 음식이 있으면 고르는 줄에 '내가 만든 음식'이 나온다. 누르면 그 음식이 만든 모습 그대로 돗자리에 놓인다 (v3.1 S3: 내 음식이 다른 놀이에 이어진다).
//    한 번 더 누르면 그 앞에 만든 음식으로 바뀌고(가장 새것 셋), 끝까지 가면 치운다. 원래 음식은 그대로 남는다. 동물 손님에게 먹이지 않는다 (구경만 한다).
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Confetti, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { useGame } from '../core/store'
import { DishSvg } from '../cook/food'
import { sfx } from '../core/sfx'
import { PICNIC as P } from './look'
import { Boom, Thing, art, blink, useLater } from './kit'

type Apple = { x: number; y: number; in?: boolean; to?: boolean }
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), ground = (y: number) => clamp(y, P.ground[0], P.ground[1])
const BASKET: [number, number] = [P.basket.x, P.basket.y], SEAT: [number, number] = [67, 70]
/** 내가 만든 음식이 놓이는 자리 (돗자리 위) */
const FOOD_AT: [number, number] = [89, 80]
const GUESTS = [{ k: 'rabbit', ko: '토끼', en: 'The rabbit', w: 13 }, { k: 'dog', ko: '강아지', en: 'The dog', w: 14 }, { k: 'bird', ko: '새', en: 'The bird', w: 9 }]
const MATS = ['빨간 돗자리', '파란 돗자리', '초록 돗자리'], HUE = [0, 200, 100]
const hue = (k: number): CSSProperties => (HUE[k] ? { filter: `hue-rotate(${HUE[k]}deg)` } : {})
/** 받침 없는 이름 뒤엔 '가', 있으면 '이' */
const ga = (w: string) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '이' : '가')

export default function Picnic({ back }: { back: () => void }) {
  const later = useLater()
  const [apples, setApples] = useState<Apple[]>([]), [held, setHeld] = useState(-1), [wig, setWig] = useState('')
  const [cat, setCat] = useState<{ x: number; y: number; flip: boolean; hop: number } | null>(null)
  const [ball, setBall] = useState({ x: P.ball.out[0], y: P.ball.out[1], r: 0, g: false })
  const [mat, setMat] = useState(0), [guest, setGuest] = useState(-1), [ghop, setGhop] = useState(0), [played, setPlayed] = useState(false), [yay, setYay] = useState(0)
  const done = useRef(false), G = GUESTS[guest]
  // 내가 만든 음식 (가장 새것 셋). food: 돗자리에 놓인 음식 번호, -1 이면 없음
  const mine = useGame((g) => g.s.dishes), dishes = [...mine].sort((a, b) => b.at - a.at).slice(0, 3), [food, setFood] = useState(-1), [fpos, setFpos] = useState<[number, number]>(FOOD_AT), [fhop, setFhop] = useState(0)
  const pickFood = () => { sfx.pop(); const k = food + 1 >= dishes.length ? -1 : food + 1; setFood(k); setFpos(FOOD_AT); setFhop((h) => h + 1); if (k < 0) say('음식을 치웠어. 또 놓고 싶으면 눌러 줘.', 'All tidy.'); else { if (G) later(() => setGhop((h) => h + 1), 500); say(k ? '이번엔 이 음식을 놓았어! 이것도 네가 만든 거야.' : '네가 만든 음식을 돗자리에 놓았어! 소풍이 더 근사해졌네.', 'You made this! It is on the mat.') } }
  const foodTap = () => { sfx.tap(); setFhop((h) => h + 1); if (G) setGhop((h) => h + 1); say(G ? `${ga(G.ko)} 네가 만든 음식을 구경해. "와, 멋지다!"` : '네가 만든 음식이야! 맛있어 보인다.', 'You made this! It looks yummy.') }
  const packed = apples.some((a) => a.in), gave = apples.some((a) => a.to)
  useEffect(() => { later(() => say('소풍 왔어! 나무도 풀숲도 공도 눌러 봐. 마음대로 놀자!', "It's a picnic! Tap the tree, the bush and the ball."), 400) }, [])
  useEffect(() => {
    if (done.current || !packed || !gave || !played) return
    done.current = true; later(() => { setYay((n) => n + 1); sfx.yay(); say('멋진 소풍이 됐어! 더 놀아도 좋아.', 'What a lovely picnic! Keep playing.') }, 2600)
  }, [packed, gave, played])
  const wiggle = (id: string) => { setWig(id); later(() => setWig(''), 500) }
  const cls = (id: string) => (wig === id ? 'no' : '')

  const tree = () => {
    wiggle('tree')
    const out = apples.filter((a) => !a.in && !a.to).length
    if (apples.length >= 6 || out >= 4) { sfx.tap(); return say('사과가 많이 떨어졌어! 바구니에 담아 볼까?', 'Lots of apples! Put them in the basket.') }
    const p = [P.apple.drop, ...P.apple.more][out % 4]
    setApples([...apples, { x: p[0], y: p[1] }]); sfx.pop(); say(apples.length ? '사과가 또 떨어졌어!' : '톡! 사과가 떨어졌어. 바구니로 끌어다 담아 줘.', apples.length ? 'Another apple!' : 'An apple! Drag it to the basket.')
  }
  const inAt = (k: number): [number, number] => [P.apple.in[0] + ((k % 3) - 1) * 3.4, P.apple.in[1] - (k > 2 ? 3 : 0)]
  const put = (k: number) => {
    const n = apples.filter((a) => a.in).length, [x, y] = inAt(n)
    setApples(apples.map((a, i) => (i === k ? { x, y, in: true } : a))); setHeld(-1); sfx.twinkle()
    say(n ? `사과가 ${['', '둘', '셋', '넷', '다섯', '여섯'][n] ?? '많이'}! 바구니가 차고 있어.` : '사과를 바구니에 담았어!', 'An apple in the basket!')
  }
  const give = (k: number) => {
    if (!G) return
    if (gave) { sfx.tap(); setHeld(-1); setGhop((h) => h + 1); return say(`${ga(G.ko)} "사과 벌써 받았어, 고마워!" 하고 웃어.`, 'Thank you! I have one.') }
    setApples(apples.map((a, i) => (i === k ? { x: SEAT[0] + 6, y: SEAT[1] + 6, to: true } : a))); setHeld(-1); setGhop((h) => h + 1); sfx.twinkle()
    say(`${ga(G.ko)} 사과를 받았어! "고마워!"`, `Here you are! ${G.en} says thank you!`)
  }
  const apple = (k: number) => { sfx.tap(); setHeld(held === k ? -1 : k); if (held !== k) say('사과야! 바구니나 손님을 눌러 봐.', 'An apple! Tap the basket or a friend.') }
  const drop = (k: number, x: number, y: number) => {
    if (Math.abs(x - BASKET[0]) < 12 && Math.abs(y - BASKET[1]) < 20) return put(k)
    if (G && Math.abs(x - SEAT[0]) < 9 && Math.abs(y - SEAT[1]) < 16) return give(k)
    setApples(apples.map((a, i) => (i === k ? { x: clamp(x, 6, 94), y: ground(y) } : a))); sfx.pop()
    if (cat && Math.abs(x - cat.x) < 10 && Math.abs(y - cat.y) < 16) { hop(); say('고양이는 사과보다 공놀이가 좋대! 공을 굴려 줄까?', 'The cat likes the ball best! Roll the ball.') }
  }
  const basket = () => {
    if (held >= 0 && !apples[held].in) return put(held)
    wiggle('basket'); sfx.tap()
    // 담긴 사과를 하나 꺼내 든다 (손님에게 주려고)
    const k = apples.map((a, i) => (a.in ? i : -1)).filter((i) => i >= 0).pop()
    if (k === undefined) return say('빈 바구니야. 사과를 담아 볼까? 나무를 눌러 봐.', 'An empty basket! Tap the tree.')
    if (held === k) { setHeld(-1); return }
    setHeld(k); say(G ? `사과를 하나 꺼냈어! ${G.ko}를 눌러서 줘 볼까?` : '사과를 하나 꺼냈어! 손님을 불러서 줘 볼까?', 'You took an apple out. Who gets it?')
  }
  const hop = () => setCat((c) => c && { ...c, hop: c.hop + 1 })
  const bush = () => {
    wiggle('bush')
    if (cat) { sfx.tap(); return }
    setCat({ x: P.cat.x, y: P.cat.y, flip: false, hop: 1 }); sfx.meow(); say('야옹! 풀숲에서 고양이가 나왔어. 공을 굴려서 같이 놀자!', 'Meow! A cat! Roll the ball to play.')
  }
  const kitty = () => { hop(); sfx.meow(); if (held >= 0) { setHeld(-1); say('고양이는 사과보다 공놀이가 좋대! 공을 굴려 줄까?', 'The cat likes the ball best!') } }
  /** 공이 가면 고양이가 따라간다 (고양이가 아직 없으면 공만 굴러간다) */
  const roll = (x: number, y: number, g: boolean) => {
    setBall({ x, y, r: ball.r + (x - ball.x) * 14, g }); sfx.pop()
    if (!cat) return say('공이 데굴데굴! 풀숲에 누가 보고 있나 봐.', 'The ball rolls! Someone is in the bush.')
    later(() => setCat((c) => c && { ...c, x: clamp(x + (c.x < x ? -11 : 11), 8, 92), y: y - 8, flip: c.x < x }), 250); later(hop, 1100)
    if (!played) { setPlayed(true); say('고양이가 공을 쫓아가! 신났어.', 'The cat runs after the ball!') }
  }
  const pickMat = (k: number) => { sfx.pop(); setMat(k); say(`${MATS[k]}를 깔았어!`, 'A new picnic mat!') }
  const pickGuest = (k: number) => {
    sfx.pop(); const g = GUESTS[k]
    if (guest === k) { setGhop((h) => h + 1); return say(`${ga(g.ko)} 돗자리에 앉아 있어.`, `${g.en} is on the mat.`) }
    // 앞 손님은 받은 사과를 들고 돌아간다
    setApples(apples.filter((a) => !a.to)); setGuest(k); setGhop((h) => h + 1)
    say(`${ga(g.ko)} 소풍에 왔어! 사과를 끌어다 줘 볼까?`, `${g.en} came to the picnic! Give an apple.`)
  }
  const guestTap = () => { if (held >= 0) return give(held); setGhop((h) => h + 1); sfx.tap(); if (G) say(gave ? `${ga(G.ko)} 사과를 들고 좋아해.` : `${ga(G.ko)} 사과를 기다려.`, gave ? 'Yummy!' : 'An apple, please!') }

  if (import.meta.env.DEV) (window as unknown as { picnic: unknown }).picnic = { apples, cat: !!cat, mat, guest, gave, packed, played, held, done: done.current, ball, food, dishes: dishes.length }
  const chip = (key: string, label: string, on: boolean, tap: () => void, pic: ReactNode) => <button key={key} type="button" className={`sword met ${on ? 'pon' : ''}`} aria-label={label} aria-pressed={on} onClick={tap}>{pic}</button>
  return <div className="room full english mission"><RoomBar back={back} />
    <div className="splay"><div className="sbox picnic pfree" style={{ ['--mat' as string]: `${HUE[mat]}deg` }}>
      {P.bg}
      <Thing id="tree" x={P.tree.x} y={P.tree.y} w={P.tree.w} z={20} label="사과나무" cls={`${cls('tree')} ${apples.length ? '' : 'swob'}`} onTap={tree}>{P.tree.pic}</Thing>
      <Thing id="bush" x={P.bush.x} y={P.bush.y} w={P.bush.w} z={30} label="풀숲" cls={`wide ${cls('bush')} ${cat ? '' : 'swob'}`} onTap={bush}>{P.bush.pic}</Thing>
      <Thing id="basket" x={BASKET[0]} y={BASKET[1]} w={P.basket.w} z={66} label="바구니" cls={`${cls('basket')} ${held >= 0 && !apples[held]?.in ? 'call' : ''}`} onTap={basket}>{P.basket.pic}</Thing>
      {G && <Thing id={`guest-${G.k}`} x={SEAT[0]} y={SEAT[1]} w={G.w} z={62} label={`손님 ${G.ko}`} cls={held >= 0 && !gave ? 'call' : ''} onTap={guestTap}><span key={G.k + ghop} className="shop">{blink(G.k)}</span></Thing>}
      {apples.map((a, k) => <Thing key={k} id={`apple${k}`} x={a.x} y={a.y} w={a.to ? 6 : P.apple.w} z={a.in ? 60 : a.to ? 64 : undefined} glide={!!a.to} label={a.to ? '손님이 받은 사과' : '사과'} cls={`drop ${a.in ? 'in' : ''} ${a.to ? 'pgiven' : ''} ${held === k ? 'pick' : ''}`} drag={!a.in && !a.to} onTap={() => { if (!a.in && !a.to) apple(k) }}
        onDrop={(x, y) => drop(k, x, y)}>{P.apple.pic}</Thing>)}
      <Thing id="ball" x={ball.x} y={ball.y} w={P.ball.w} label="공" glide={ball.g} drag onTap={() => roll(ball.x > 50 ? 24 : 58, ball.y, true)} onDrop={(x, y) => roll(clamp(x, 6, 94), ground(y), false)}><span className="sroll" style={{ transform: `rotate(${ball.r}deg)` }}>{P.ball.pic}</span></Thing>
      {food >= 0 && dishes[food] && <Thing id="myfood" x={fpos[0]} y={fpos[1]} w={12} z={68} label="내가 만든 음식" drag glide onTap={foodTap} onDrop={(x, y) => { setFpos([clamp(x, 8, 92), ground(y)]); sfx.put() }}><span key={fhop} className="shop"><DishSvg d={dishes[food]} /></span></Thing>}
      {cat && <Thing id="cat" x={cat.x} y={cat.y} w={P.cat.w} label="고양이" glide onTap={kitty}><span key={cat.hop} className={cat.hop ? 'shop' : ''}><span className={cat.flip ? 'flip' : ''}>{P.cat.pic}</span></span></Thing>}
      {/* 고르는 줄: 돗자리 셋, 손님 셋 */}
      <div className="stray ptray">
        {MATS.map((m, k) => chip('m' + k, m, mat === k, () => pickMat(k), <img src={MAT} alt="" draggable={false} style={hue(k)} />))}
        <span className="pgap" aria-hidden />
        {GUESTS.map((g, k) => chip(g.k, `손님 ${g.ko} 부르기`, guest === k, () => pickGuest(k), blink(g.k)))}
        {dishes.length > 0 && <><span className="pgap" aria-hidden />{chip('food', '내가 만든 음식 놓기', food >= 0, pickFood, <DishSvg d={dishes[Math.max(0, food + 1 >= dishes.length ? 0 : food + 1)]} />)}</>}
      </div>
    </div></div>
    <Confetti k={yay} /><Boom />
  </div>
}
const MAT = (art('picnic-mat').props as { src: string }).src

