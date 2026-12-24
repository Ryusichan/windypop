// 4단계 "나의 동물 친구"(L04) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days4.tsx 에 있다.
// 낱말 그림이 아직 없어 모두 낱말을 적은 동그라미(pics.tsx 의 ph)로 나온다. src/english/word/낱말.webp 를 넣으면 저절로 바뀐다.
// 장면에만 나오는 그림은 아래 pic('l4-이름', …)의 이름대로 src/english/scene/이름.webp 를 넣으면 바뀐다:
//  l4-yard-bg · l4-home-bg · l4-stage-bg (배경. 없으면 2단계의 마당·집 배경을 쓴다), l4-puppy-big · l4-duck-big · l4-kitten-face (몸을 짚어 보는 큰 그림),
//  l4-food · l4-water-bowl · l4-sponge (돌보는 물건), l4-낱말 (장면에서만 다르게 보일 낱말 그림. 예: l4-run 은 달리는 말)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 동물은 풀밭·바닥에 서 있고, 돌보는 물건은 탁자 위에, 낱말 그림은 선반 위에 놓는다.
import type { ReactNode } from 'react'
import { art, artSrc } from './kit'
import { PICS, ph } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall } from './look3'
import { RACK_AT, ROW, TOP, on } from './look4'

/** 배경: 4단계 그림이 오기 전에는 2단계의 마당·집을 쓴다 */
const bg = (k: string, old: string, top: string, floor: string) => wall(artSrc(k) ? k : old, top, floor)
const YARD = bg('l4-yard-bg', 'l2-yard-bg', '#dff1fc', '#cfe9c0'), HOME = bg('l4-home-bg', 'l2-home-bg', '#fdeee4', '#f3d9c0'), STAGE = bg('l4-stage-bg', 'l2-home-bg', '#fdeee4', '#f3d9c0')
/** 낱말 그림을 장면 그림으로 쓴다. scene/l4-낱말.webp 가 생기면 그것으로 바뀐다 */
const ani = (w: string) => pic('l4-' + w, PICS[w])
const NAME: Record<string, string> = { puppy: '강아지', kitten: '아기 고양이', unicorn: '유니콘', fox: '여우', horse: '말', duck: '오리', fish: '물고기', turtle: '거북이', butterfly: '나비', tail: '꼬리', paw: '발', wing: '날개', ear: '귀', nose: '코', mouth: '입', head: '머리', eye: '눈', hand: '손', feed: '밥 주기', wash: '씻기기', brush: '빗질하기', run: '달리기', walk: '걷기', hop: '폴짝 뛰기', sleep: '잠자기', play: '놀기', dance: '춤추기', hungry: '배고파', thirsty: '목말라', clean: '깨끗해' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: ani(w), size, home, ...more })
const TABLE = pic('l2-table', ph('table', 1)), FRIEND = pic('l2-friend', ph('friend', 4))
/* 여기서 그린 작은 꾸밈: 연못, 바위, 깔개, 무대 바닥 (그림이 따로 없다) */
const svg = (vb: string, kids: ReactNode) => <svg viewBox={vb} style={{ display: 'block', width: '100%' }}>{kids}</svg>
const POND = svg('0 0 200 80', <><ellipse cx="100" cy="40" rx="98" ry="38" fill="#a9dcf2" /><ellipse cx="100" cy="37" rx="86" ry="29" fill="#cdeefb" /><ellipse cx="66" cy="28" rx="20" ry="5" fill="#fff" opacity=".6" /></>)
const ROCK = svg('0 0 100 50', <><ellipse cx="50" cy="30" rx="48" ry="20" fill="#d9cfc4" /><ellipse cx="42" cy="22" rx="26" ry="9" fill="#ebe3da" /></>)
const HILL = svg('0 0 200 40', <><ellipse cx="100" cy="44" rx="104" ry="32" fill="#8ed65a" /><ellipse cx="100" cy="46" rx="100" ry="30" fill="#a4e06c" /></>)
const RUG = svg('0 0 200 60', <><ellipse cx="100" cy="30" rx="98" ry="28" fill="#ffc9d8" /><ellipse cx="100" cy="30" rx="80" ry="20" fill="#ffe1ea" /></>)
const FLOOR = svg('0 0 240 26', <><rect x="2" y="6" width="236" height="18" rx="9" fill="#f3b7c9" /><rect x="2" y="2" width="236" height="16" rx="8" fill="#ffd9e3" /></>)
/** 몸을 짚는 자리: 큰 그림이 있으면 반짝이는 고리로, 아직 동그라미뿐이면 낱말을 적은 동그라미로 보인다 */
const RING = svg('0 0 100 100', <><circle cx="50" cy="50" r="40" fill="#fff" opacity=".28" /><circle cx="50" cy="50" r="40" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="3 13" strokeLinecap="round" /></>)
const spot = (w: string, big: string) => pic('l4-' + w + '-spot', artSrc(big) ? RING : PICS[w])
const part = (w: string, big: string, home: [number, number], size = 11): FThing => ({ id: w, w, name: NAME[w], pic: spot(w, big), card: PICS[w], size, home, z: 30 })
const PUP = pic('l4-puppy-big', ph('puppy', 0)), DUCK = pic('l4-duck-big', ph('duck', 5)), KIT = pic('l4-kitten-face', ph('kitten', 1))

/* ── 1일째: 어린 동물 셋이 풀밭에 서 있다 ── */
export const PETS: FindLook = { cls: 'room', bg: YARD, things: [thing('puppy', [22, 62], 18), thing('kitten', [50, 62], 18), thing('unicorn', [78, 62], 18)] }
/* ── 2일째: 풀숲을 누르면 동물이 나온다 ── */
export const HIDE: FindLook = {
  cls: 'room', bg: YARD,
  things: [['fox', 20], ['horse', 50], ['duck', 80]].map(([w, x], k) => thing(w as string, [(x as number) + 5, 67], 14, { cover: { id: 'bush' + k, label: '풀숲', pic: art('picnic-bush'), x: x as number, y: 56, w: 24, wide: true } })),
}
/* ── 3일째: 연못의 물고기, 바위 위의 거북이, 꽃 위의 나비 ── */
export const POOL: FindLook = {
  cls: 'room', bg: YARD, deco: [{ x: 26, y: 68, w: 42, z: 3, pic: POND }, { x: 58, y: 70, w: 20, z: 3, pic: ROCK }, { x: 83, y: 72, w: 15, z: 3, pic: art('paint-flower') }],
  // 꽃과 나비는 집 문을 가리지 않게 풀밭 쪽으로 내려 둔다
  things: [thing('fish', [26, 65], 13), thing('turtle', [58, 61], 13), thing('butterfly', [83, 55], 12)],
}
/* ── 4일째 복습: 동물 아홉이 두 줄로 풀밭에 서 있다 (물어볼 다섯만 보인다). 물고기는 작은 연못에, 나비는 꽃 위에 ── */
export const REVIEW1: FindLook = {
  // 뒷줄 동물은 언덕 위에 서 있다 (하늘에 떠 보이지 않게)
  cls: 'room', bg: YARD, deco: [{ x: 50, y: 56, w: 104, z: 1, pic: HILL }, { x: 58, y: 71, w: 24, z: 3, pic: POND }, { x: 85, y: 70, w: 13, z: 3, pic: art('paint-flower') }],
  things: [...['puppy', 'kitten', 'unicorn', 'fox', 'horse'].map((w, k) => thing(w, grid([14, 32, 50, 68, 86], [46])[k], 13)), thing('duck', [14, 68], 13), thing('turtle', [34, 68], 13), thing('fish', [58, 68], 12), thing('butterfly', [85, 56], 12)],
}
/* ── 5일째: 강아지의 꼬리와 발, 오리의 날개를 짚어 본다. 큰 그림(l4-puppy-big·l4-duck-big)이 오면 자리를 그림에 맞춰 고친다 ── */
export const BODY: FindLook = {
  cls: 'room', bg: YARD, deco: [{ x: 30, y: 52, w: 36, z: 3, pic: PUP }, { x: 74, y: 54, w: 28, z: 3, pic: DUCK }],
  things: [part('tail', 'l4-puppy-big', [43.5, 42]), part('paw', 'l4-puppy-big', [22, 70]), part('wing', 'l4-duck-big', [82, 60])],
}
/* ── 6일째: 아기 고양이 얼굴에서 귀·코·입을 짚어 본다 ── */
export const FACE: FindLook = {
  cls: 'room', bg: HOME, slot: 'r', deco: [{ x: 36, y: 53, w: 50, z: 3, pic: KIT }],
  // 얼굴을 크게 그려 코와 입 고리가 휴대폰에서도 겹치지 않게 한다
  things: [part('ear', 'l4-kitten-face', [19, 32]), part('nose', 'l4-kitten-face', [35.5, 60]), part('mouth', 'l4-kitten-face', [35.2, 73])],
}
/* ── 7일째: 친구의 머리·눈·손을 짚어 본다 (친구 그림 l2-friend 에 맞춘 자리) ── */
export const KID: FindLook = {
  // 친구는 왼쪽에 서 있고, 문장 칸은 머리를 가리지 않게 오른쪽에 뜬다
  cls: 'room', bg: HOME, slot: 'r', deco: [{ x: 34, y: 52, w: 34, z: 3, pic: FRIEND }],
  things: [part('head', 'l2-friend', [28, 25.5]), part('eye', 'l2-friend', [40, 36.5], 10.5), part('hand', 'l2-friend', [34, 58])],
}
/* ── 8일째 복습: 강아지·오리·친구에게서 여섯 군데 가운데 다섯을 짚는다 (코·입·눈은 서로 붙어 있어 이날은 뺐다) ── */
export const REVIEW2: FindLook = {
  cls: 'room', bg: HOME, deco: [{ x: 20, y: 52, w: 30, z: 3, pic: PUP }, { x: 52, y: 58, w: 22, z: 3, pic: DUCK }, { x: 83, y: 52, w: 26, z: 3, pic: FRIEND }],
  things: [part('ear', 'l4-puppy-big', [21, 44.5]), part('tail', 'l4-puppy-big', [32, 43.5]), part('paw', 'l4-puppy-big', [15, 69]), part('wing', 'l4-duck-big', [56.5, 59]), part('head', 'l2-friend', [83, 31]), part('hand', 'l2-friend', [83, 57])],
}
/* ── 9일째: 강아지 돌보기. 밥을 끌어다 주고(feed), 스펀지로 문질러 씻기고(wash), 빗으로 문질러 빗긴다(brush) ── */
export const CARE = {
  bg: HOME,
  /** 돌보는 물건은 왼쪽 작은 탁자 위에 나란히, 강아지는 깔개 위에 있다 */
  deco: [{ x: 22, y: 72, w: 40, z: 2, pic: TABLE }, { x: 68, y: 74, w: 40, z: 2, pic: RUG }] as Deco[],
  pet: { x: 68, y: 54, w: 30, pic: ani('puppy') },
  tools: [
    { w: 'feed', name: '밥그릇', x: 10, size: 11, pic: pic('l4-food', ph('food', 2)) },
    { w: 'wash', name: '스펀지', x: 22, size: 11, pic: pic('l4-sponge', ph('sponge', 3)) },
    { w: 'brush', name: '빗', x: 34, size: 11, pic: ani('brush') },
  ].map((t) => ({ ...t, y: on(t.w, TOP(72, 40), t.size) })),
}
/* ── 10일째: 달리는 말, 걷는 오리, 폴짝 뛰는 토끼가 풀밭에 있다 ── */
export const MOVE: FindLook = { cls: 'room', bg: YARD, things: [thing('run', [22, 62], 18, { name: '달리는 말' }), thing('walk', [50, 62], 18, { name: '걷는 오리' }), thing('hop', [78, 62], 18, { name: '폴짝 뛰는 토끼' })] }
/* ── 11일째 복습: 돌보기·움직임 그림 여섯이 선반에 놓여 있다 ── */
export const REVIEW3: FindLook = { cls: 'room', bg: HOME, deco: [RACK_AT], things: ['feed', 'wash', 'brush', 'run', 'walk', 'hop'].map((w, k) => { const [x, top] = grid([20, 50, 80], ROW)[k]; return thing(w, [x, on(w, top, 14)], 14) }) }
/* ── 12일째: 침대에서 자고, 공 옆에서 놀고, 깔개 위에서 춤춘다 ── */
export const REST: FindLook = {
  cls: 'room', bg: HOME, deco: [{ x: 21, y: 60, w: 34, z: 3, pic: pic('l2-bed', ph('bed', 2)) }, { x: 58, y: 71, w: 8, z: 3, pic: pic('l2-ball-small', PICS.ball) }, { x: 81, y: 73, w: 32, z: 3, pic: RUG }],
  things: [thing('sleep', [21, 52], 14), thing('play', [49, 63], 15), thing('dance', [81, 59], 16)],
}
/* ── 13일째: 강아지가 배고프고, 목마르고, 씻고 싶어 한다 (먹여 주기 틀) ── */
export const STATE = {
  bg: HOME,
  /** 줄 것은 탁자 위에 나란히 놓여 있다 */
  deco: [{ x: 30, y: 72, w: 52, z: 2, pic: TABLE }, { x: 77, y: 72, w: 30, z: 2, pic: RUG }] as Deco[],
  friend: { x: 77, y: 55, w: 24, pic: ani('puppy'), name: '강아지', tall: false },
  /** 줄 것: 어느 말에 쓰이나(hungry·thirsty·clean), 그림, 자리. 생각 풍선에는 그 낱말 그림이 뜬다 */
  foods: [
    { w: 'hungry', name: '밥그릇', x: 14, pic: pic('l4-food', ph('food', 2)) },
    { w: 'thirsty', name: '물', x: 30, pic: pic('l4-water-bowl', PICS.water) },
    { w: 'clean', name: '스펀지', x: 46, pic: pic('l4-sponge', ph('sponge', 3)) },
  ].map((f) => ({ ...f, size: 11, y: on(f.w, TOP(72, 52), 11), think: PICS[f.w] })),
}
/* ── 14일째: 동물 친구의 재주 쇼. 무대 바닥에 동물을 세운다 (집 꾸미기 틀) ── */
export const SHOW = {
  bg: STAGE, deco: (artSrc('l4-stage-bg') ? [] : [{ x: 47, y: 67, w: 88, z: 3, pic: FLOOR }]) as Deco[], // 무대 그림이 있으면 임시 바닥 띠는 뺀다
  items: ['puppy', 'kitten', 'unicorn', 'fox', 'horse', 'duck'].map((w, k) => ({ w, x: 10 + k * 14.6, y: 56, size: 13, pic: ani(w) })),
}
