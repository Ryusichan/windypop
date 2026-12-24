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
import { grid, pic, wall } from './look3'
import { RACK_AT, ROW, TOP, on } from './look4'
import { orderLook } from './Order'

const YARD = wall(artSrc('l10-yard-bg') ? 'l10-yard-bg' : 'l2-yard-bg', '#dff1fc', '#cfe9c0'), ROOM = wall(artSrc('l10-room-bg') ? 'l10-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l10-' + w, PICS[w])
const NAME: Record<string, string> = { shop: '가게', market: '시장', bakery: '빵집', farmer: '농부', chef: '요리사', artist: '화가', doctor: '의사', firefighter: '소방관', driver: '운전사', lemon: '레몬', grape: '포도', peach: '복숭아', picnic: '소풍', basket: '바구니', blanket: '담요', choose: '고르기', make: '만들기', give: '주기', carry: '나르기', pack: '싸기', visit: '찾아가기', fast: '빨라', slow: '느려', quiet: '조용해', loud: '시끄러워', gentle: '살살', careful: '조심조심', favorite: '제일 좋아하는 것', different: '달라', same: '같아' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
/** 풀밭에 셋이 나란히 서 있다 */
const row = (ws: string[], size = 18, y = 60): FindLook => ({ cls: 'room', bg: YARD, things: ws.map((w, k) => thing(w, [22 + k * 28, y], size)) })
/** 선반 두 줄에 늘어놓는다. 셋이면 아랫줄에만 놓는다 (휴대폰 가로에서 문장 칸이 윗줄을 가리기 때문) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = ws.length > 3 ? grid(xs, ROW) : xs.map((x) => [x, ROW[1]]); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }
const THREE = [22, 50, 78], FIVE = [14, 32, 50, 68, 86]

/* ── 1일째: 가게·시장·빵집 ── */
export const SHOPS = row(['shop', 'market', 'bakery'], 21, 58)
/* ── 2일째: 농부·요리사·화가 ── */
export const JOBS1 = row(['farmer', 'chef', 'artist'])
/* ── 3일째: 의사·소방관·운전사 ── */
export const JOBS2 = row(['doctor', 'firefighter', 'driver'])
export const REVIEW1 = shelf(['shop', 'market', 'bakery', 'farmer', 'chef', 'artist', 'doctor', 'firefighter', 'driver'], FIVE, 13)
/* ── 5일째: 레몬·포도·복숭아 ── */
export const FRUIT = shelf(['lemon', 'grape', 'peach'], THREE, 16)
/* ── 6일째: 소풍·바구니·담요 ── */
export const OUTING = row(['picnic', 'basket', 'blanket'], 18, 62)
/* ── 7일째: 고르고, 만들고, 준다 ── */
export const ACTS = shelf(['choose', 'make', 'give'], THREE, 16)
export const REVIEW2 = shelf(['lemon', 'grape', 'peach', 'picnic', 'basket', 'blanket', 'choose', 'make', 'give'], FIVE, 13)
/* ── 10일째: 빨라·느려·조용해 ── */
export const SPEED = shelf(['fast', 'slow', 'quiet'], THREE, 16)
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
