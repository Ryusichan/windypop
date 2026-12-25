// 10단계 "내 영어 세상"(L10) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days10.tsx 에 있다.
// 가게·과일·바구니·담요·같다 다르다 낱말 8개는 pics.tsx 에 직접 그렸다. 나머지 22개(시장·빵집·직업·소풍·행동·빠르기·소리)는 낱말을 적은 동그라미로 나온다.
// src/english/word/낱말.webp 를 넣으면 저절로 바뀐다. 장면에만 나오는 그림은 src/english/scene/ 에 넣는다:
//  l10-yard-bg · l10-room-bg (배경. 없으면 2단계의 마당·집), l10-낱말 (장면에서만 다르게 보일 낱말 그림)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 가게와 사람은 풀밭에 서 있고, 나머지는 선반 위에, 소풍 음식은 담요 위에 놓는다.
import type { ReactNode } from 'react'
import { artSrc } from './kit'
import { PICS, ph } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall, type PlaceLook } from './look3'
import { RACK_AT, ROW, TOP, on } from './look4'
import { orderLook } from './Order'
import type { TalkLook } from './Talk'

const YARD = wall(artSrc('l10-yard-bg') ? 'l10-yard-bg' : 'l2-yard-bg', '#dff1fc', '#cfe9c0'), ROOM = wall(artSrc('l10-room-bg') ? 'l10-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l10-' + w, PICS[w])
const NAME: Record<string, string> = { shop: '가게', market: '시장', bakery: '빵집', farmer: '농부', chef: '요리사', artist: '화가', doctor: '의사', firefighter: '소방관', driver: '운전사', lemon: '레몬', grape: '포도', peach: '복숭아', picnic: '소풍', basket: '바구니', blanket: '담요', choose: '고르기', make: '만들기', give: '주기', carry: '나르기', pack: '싸기', visit: '찾아가기', fast: '빨라', slow: '느려', quiet: '조용해', loud: '시끄러워', gentle: '살살', careful: '조심조심', favorite: '제일 좋아하는 것', different: '달라', same: '같아' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
/** 선반 두 줄에 늘어놓는다. 셋이면 아랫줄에만 놓는다 (휴대폰 가로에서 문장 칸이 윗줄을 가리기 때문) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = ws.length > 3 ? grid(xs, ROW) : xs.map((x) => [x, ROW[1]]); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }
const THREE = [22, 50, 78], FIVE = [14, 32, 50, 68, 86]

/* ── 1일째: 가게·시장·빵집 ── */
/* ── 2일째: 농부·요리사·화가 ── */
/* ── 3일째: 의사·소방관·운전사 ── */
export const REVIEW1 = shelf(['shop', 'market', 'bakery', 'farmer', 'chef', 'artist', 'doctor', 'firefighter', 'driver'], FIVE, 13)
/* ── 6일째: 소풍·바구니·담요 ── */
export const REVIEW2 = shelf(['lemon', 'grape', 'peach', 'picnic', 'basket', 'blanket', 'choose', 'make', 'give'], FIVE, 13)
export const REVIEW3 = shelf(['carry', 'pack', 'visit', 'fast', 'slow', 'quiet'], [20, 50, 80], 14)
/* ── 12일째: 카드를 골라 강아지를 문지르면 시끄럽게 짖거나(loud), 살살 쓰다듬어 하트가 나거나(gentle), 조심조심 반짝인다(careful) (문질러 하기 틀) ── */
const SMALL = pic('l2-table', ph('table', 1))
const cards = (ws: string[]) => ws.map((w, k) => ({ w, name: NAME[w], x: 10 + k * 12, y: on(w, TOP(70, 40), 11), size: 11, pic: item(w) }))
/** 그림 위에 무늬를 얹는다. 그림은 칸 크기에 맞춘다 (span > img 가 칸을 꽉 채운다) */
const over = (base: ReactNode, more: ReactNode) => <div style={{ position: 'relative', width: '100%', height: '100%' }}><span>{base}</span><svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>{more}</svg></div>
const PUP = pic('l10-puppy', PICS.puppy)
const heart = (x: number, y: number) => <path key={x} d={`M${x} ${y + 6}c-7-5-9-9-6-12 2-2 5-1 6 1 1-2 4-3 6-1 3 3 1 7-6 12z`} fill="#ff8fa3" />
const spark = (x: number, y: number, r: number) => <path key={x} d={`M${x} ${y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .3} ${r * .7}-${r * .3}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z`} fill="#ffd166" />
const PUPS: Record<string, ReactNode> = {
  loud: over(PUP, <path d="M78 24q8 8 0 16M86 18q12 14 0 28M22 24q-8 8 0 16M14 18q-12 14 0 28" fill="none" stroke="#ff8fa3" strokeWidth="3.500" strokeLinecap="round" />),
  gentle: over(PUP, <>{heart(16, 22)}{heart(82, 16)}{heart(88, 44)}</>),
  careful: over(PUP, <>{spark(14, 40, 6)}{spark(86, 30, 7)}{spark(50, 8, 5)}</>),
}
export const CARE = {
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: SMALL }, { x: 70, y: 80, w: 44, z: 2, pic: SMALL }] as Deco[],
  target: { x: 70, y: on('puppy', TOP(80, 44), 24), w: 24, name: '강아지', draw: (did: string[]) => PUPS[did[did.length - 1]] ?? PUP },
  tools: cards(['loud', 'gentle', 'careful']),
}
/* ── 13일째: 제일 좋아하는 것·달라·같아 ── */
export const PICK = shelf(['favorite', 'different', 'same'], THREE, 16)
/* ── 14일째: 내 소풍. 풀밭에 깔린 담요 위에 바구니와 과일, 케이크를 차린다 (집 꾸미기 틀) ── */
const AT: [string, number, number, number][] = [['basket', 30, 61, 13], ['lemon', 43, 65, 8], ['grape', 53, 65, 8], ['peach', 63, 65, 8], ['cake', 74, 62, 10]]
export const MYPICNIC = {
  bg: YARD, deco: [{ x: 52, y: 70, w: 62, z: 2, pic: item('blanket') }] as Deco[],
  items: AT.map(([w, x, y, size]) => ({ w, x, y, size, pic: item(w) })),
}

/* ── 9일째: 이야기판에 소풍 준비 차례대로 카드를 끌어다 놓는다 (순서 맞추기 틀) ── */
const READYW = ['pack', 'carry', 'visit']
export const READYORDER = orderLook(ROOM, READYW, READYW.map(item))
/* ── 7일째: 과일을 고르고, 케이크를 만들고, 친구에게 준다. 이야기판에 차례대로 카드를 놓는다 (순서 맞추기 틀) ── */
const ACTSW = ['choose', 'make', 'give']
export const ACTSORDER = orderLook(ROOM, ACTSW, ACTSW.map(item))
/* ── 5일째: 과일 가게. 가게 친구가 무엇을 원하냐고 물으면 말하고, 탁자 위 과일을 내 바구니에 담는다 (역할놀이 틀) ── */
const STALL = TOP(74, 40), onStall = (w: string, x: number) => ({ x, y: on(w, STALL, 9), w: 9, name: NAME[w], pic: item(w) })
export const FRUITSHOP: TalkLook = {
  bg: ROOM, friend: { x: 56, y: 57, w: 20, pic: pic('l8-friend', PICS.friend) }, deco: [{ x: 26, y: 74, w: 40, z: 2, pic: SMALL }],
  items: { grape: onStall('grape', 14), lemon: onStall('lemon', 26), peach: onStall('peach', 38) },
  to: { x: 84, y: on('basket', 79, 15), w: 15, name: '내 바구니', pic: item('basket') },
}
/* ── 10일째: 카드를 골라 토끼를 문지르면 휙 달리거나(fast: 뒤로 빠른 줄), 엉금엉금 걷거나(slow: 느린 발자국), 살금살금 다닌다(quiet: 작은 동그라미) (문질러 하기 틀) ── */
const BUN = pic('l10-rabbit', PICS.rabbit)
const dot = (x: number, y: number, r: number, o: number) => <circle key={x} cx={x} cy={y} r={r} fill="#b9a7f5" opacity={o} />
const BUNS: Record<string, ReactNode> = {
  fast: over(BUN, <path d="M2 46h16M0 58h20M4 70h14" fill="none" stroke="#7ec8f0" strokeWidth="4" strokeLinecap="round" />),
  slow: over(BUN, <>{[6, 17, 28].map((x, k) => <ellipse key={x} cx={x} cy={93 - (k % 2) * 5} rx="4.500" ry="3" fill="#b98a62" opacity={0.45 + k * 0.2} />)}</>),
  quiet: over(BUN, <>{dot(86, 30, 2.5, 0.5)}{dot(91, 20, 3.5, 0.7)}{dot(96, 9, 4.5, 0.9)}</>),
}
export const SPEED = {
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: SMALL }, { x: 70, y: 80, w: 44, z: 2, pic: SMALL }] as Deco[],
  target: { x: 70, y: on('rabbit', TOP(80, 44), 22), w: 22, name: '토끼', draw: (did: string[]) => BUNS[did[did.length - 1]] ?? BUN },
  tools: cards(['fast', 'slow', 'quiet']),
}
/* ── 1일째: 친구를 끌어 가게·시장·빵집으로 데려간다 (자리에 놓기 틀). 가게들은 풀밭 안쪽(경계 64보다 아래)에 서 있다 ── */
export const SHOPS: PlaceLook = {
  bg: YARD, mover: { name: '친구', pic: pic('l8-friend', PICS.friend), w: 10, home: [33, 72] },
  spots: [{ w: 'market', x: 17, y: 65 }, { w: 'shop', x: 50, y: 65 }, { w: 'bakery', x: 83, y: 65 }],
  deco: (['market', 'shop', 'bakery'] as const).map((w, k) => ({ x: 17 + k * 33, y: on(w, 70, 21), w: 21, z: 3, pic: item(w) })),
}
/* ── 6일째: 풀밭에서 친구와 소풍 이야기. 풀밭에 놓인 바구니와 담요를 친구에게 건넨다 (역할놀이 틀) ── */
export const OUTING: TalkLook = {
  bg: YARD, friend: { x: 70, y: 58, w: 20, pic: pic('l8-friend', PICS.friend) }, deco: [],
  items: { basket: { x: 16, y: on('basket', 72, 11), w: 11, name: '바구니', pic: item('basket') }, blanket: { x: 33, y: on('blanket', 72, 13), w: 13, name: '담요', pic: item('blanket') } },
}

/** 친구를 끌어 풀밭에 선 세 사람 곁(왼쪽)으로 데려가 소개하는 마당 */
function meetRow(ws: string[], size: number): PlaceLook {
  return { bg: YARD, mover: { name: '친구', pic: pic('l8-friend', PICS.friend), w: 10, home: [30, 73] },
    spots: ws.map((w, k) => ({ w, x: 14 + k * 32, y: 67 })), deco: ws.map((w, k) => ({ x: 24 + k * 32, y: on(w, 71, size), w: size, z: 3, pic: item(w) })) }
}
/* ── 3일째: 친구를 끌어 의사·소방관·운전사에게 데려가 소개한다 (자리에 놓기 틀) ── */
export const JOBS2 = meetRow(['doctor', 'firefighter', 'driver'], 17)
/* ── 2일째: 농부·요리사·화가 카드를 골라 풀밭의 친구를 문지르면 그 일의 물건이 곁에 생긴다 (문질러 하기 틀) ── */
const PAL = pic('l8-friend', PICS.friend)
const JOBX: Record<string, ReactNode> = {
  farmer: over(PAL, <><path d="M10 88c2-14 6-22 6-22M18 88c0-12-2-20-2-20" stroke="#9bd18a" strokeWidth="2.500" strokeLinecap="round" /><path d="M80 70l10 18" stroke="#ff9f6b" strokeWidth="7" strokeLinecap="round" /><path d="M80 70l-4-6M80 70l2-7M80 70l6-4" stroke="#7fcf9a" strokeWidth="2.200" strokeLinecap="round" /></>),
  chef: over(PAL, <><path d="M6 40a6 6 0 0 1 6-8 7 7 0 0 1 12 0 6 6 0 0 1 6 8z" fill="#fff" stroke="#f0e3dc" strokeWidth="1.500" /><rect x="10" y="40" width="16" height="6" rx="2" fill="#fff" stroke="#f0e3dc" strokeWidth="1.500" /><path d="M86 60v26" stroke="#c9a27e" strokeWidth="3" strokeLinecap="round" /><ellipse cx="86" cy="58" rx="5" ry="7" fill="#d9c49a" /></>),
  artist: over(PAL, <><path d="M76 74c0-10 10-16 18-12 6 3 4 10-2 10-4 0-4 6 0 8-8 6-16 2-16-6z" fill="#f6dcb8" /><circle cx="82" cy="70" r="2.500" fill="#ff8fa3" /><circle cx="88" cy="66" r="2.500" fill="#7fbde6" /><circle cx="84" cy="80" r="2.500" fill="#ffd166" /><path d="M8 88l14-22" stroke="#c9a27e" strokeWidth="2.600" strokeLinecap="round" /><path d="M22 66l3-4" stroke="#b79cf0" strokeWidth="4" strokeLinecap="round" /></>),
}
export const JOBS1 = {
  bg: YARD, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: SMALL }] as Deco[],
  target: { x: 70, y: 53.5, w: 24, name: '친구', draw: (did: string[]) => JOBX[did[did.length - 1]] ?? PAL },
  tools: cards(['farmer', 'chef', 'artist']),
}
