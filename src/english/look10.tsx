// 9단계 "영어로 떠나는 모험"(L09) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days9.tsx 에 있다.
// 자연·바닷가·탈것·지도·길·마을·멈춤·차례 낱말 16개는 pics.tsx 에 직접 그렸다. 나머지 14개(길 동작·움직임·모험 상태·차례 말·이야기)는 낱말을 적은 동그라미로 나온다.
// src/english/word/낱말.webp 를 넣으면 저절로 바뀐다. 장면에만 나오는 그림은 src/english/scene/ 에 넣는다:
//  l9-yard-bg · l9-room-bg (배경. 없으면 2단계의 마당·집), l9-낱말 (장면에서만 다르게 보일 낱말 그림)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 숲·산·바다 같은 곳과 움직임은 풀밭에, 나머지는 선반 위에 놓는다.
import type { ReactNode } from 'react'
import { artSrc } from './kit'
import { PICS, ph } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall, type PlaceLook } from './look3'
import { RACK_AT, ROW, TOP, on } from './look4'
import { orderLook } from './Order'
import type { TalkLook } from './Talk'

const YARD = wall(artSrc('l9-yard-bg') ? 'l9-yard-bg' : 'l2-yard-bg', '#dff1fc', '#cfe9c0'), ROOM = wall(artSrc('l9-room-bg') ? 'l9-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l9-' + w, PICS[w])
const NAME: Record<string, string> = { forest: '숲', river: '강', mountain: '산', beach: '바닷가', sea: '바다', island: '섬', boat: '배', train: '기차', bus: '버스', map: '지도', road: '길', town: '마을', find: '찾기', follow: '따라가기', stop: '멈추기', go: '가기', come: '오기', bring: '가져오기', first: '첫째', next: '다음', last: '마지막', lost: '길을 잃었어', safe: '안전해', ready: '준비됐어', before: '앞에', after: '뒤에', then: '그다음', read: '읽기', write: '쓰기', tell: '이야기하기' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
/** 선반 두 줄에 늘어놓는다. 셋이면 아랫줄에만 놓는다 (휴대폰 가로에서 문장 칸이 윗줄을 가리기 때문) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = ws.length > 3 ? grid(xs, ROW) : xs.map((x) => [x, ROW[1]]); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }
const THREE = [22, 50, 78], FIVE = [14, 32, 50, 68, 86]

/* ── 2일째: 바닷가·바다·섬 ── */
export const REVIEW1 = shelf(['forest', 'river', 'mountain', 'beach', 'sea', 'island', 'boat', 'train', 'bus'], FIVE, 13)
/* ── 6일째: 강아지를 끌어 길을 따라 집까지 가고(follow), 표지판에서 멈추고(stop), 덤불 옆 공을 찾는다(find) (자리에 놓기 틀) ── */
const svg = (vb: string, kids: ReactNode) => <svg viewBox={vb} style={{ display: 'block', width: '100%' }}>{kids}</svg>
const PATH = svg('0 0 100 75', <path d="M6 54C24 50 30 62 46 58s26-10 40-6" fill="none" stroke="#f1dcb8" strokeWidth="9" strokeLinecap="round" />)
export const TRAIL: PlaceLook = {
  bg: YARD, mover: { name: '강아지', pic: pic('l9-dog', PICS.dog), w: 10, home: [10, 66] },
  // 모두 풀밭(높이 64 아래)에 놓인다: 길 끝의 마을, 길가의 멈춤 표지판, 덤불 옆의 공
  spots: [{ w: 'follow', x: 80, y: 66 }, { w: 'stop', x: 50, y: 67 }, { w: 'find', x: 22, y: 66 }],
  deco: [{ x: 50, y: 56, w: 100, z: 2, pic: PATH }, { x: 89, y: 58, w: 18, z: 4, pic: item('town') }, { x: 58, y: 60, w: 9, z: 4, pic: item('stop') }, { x: 30, y: 62, w: 13, z: 4, pic: pic('l9-bush', PICS.grass) }, { x: 22, y: 67, w: 6, z: 6, pic: pic('l9-ball', PICS.ball) }],
}
/* ── 7일째: 강아지를 끌어 친구에게 오고(come), 공에 가서 가져오고(bring), 제 집으로 간다(go) (자리에 놓기 틀). 모두 풀밭(높이 64 아래)에 있다 ── */
export const MOVES: PlaceLook = {
  bg: YARD, mover: { name: '강아지', pic: pic('l9-dog', PICS.dog), w: 10, home: [65, 69] },
  spots: [{ w: 'come', x: 18, y: 67 }, { w: 'bring', x: 46, y: 67 }, { w: 'go', x: 82, y: 67 }],
  deco: [{ x: 8, y: 60, w: 13, z: 4, pic: pic('l9-friend', PICS.friend) }, { x: 47, y: 62, w: 13, z: 3, pic: pic('l9-bush', PICS.grass) }, { x: 51, y: 68, w: 5.5, z: 6, pic: pic('l9-ball', PICS.ball) }, { x: 92, y: 60, w: 15, z: 4, pic: pic('l9-doghouse', PICS.house) }],
}
export const REVIEW2 = shelf(['map', 'road', 'town', 'find', 'follow', 'stop', 'go', 'come', 'bring'], FIVE, 13)
/* ── 9일째: 이야기 카드를 긴 탁자 위 첫째·다음·마지막 자리에 끌어다 놓는다 (자리에 놓기 틀) ── */
const LONG = pic('l2-table', ph('table', 1)), TOPY = TOP(78, 92)
export const ORDER: PlaceLook = {
  bg: ROOM, mover: { name: '이야기 카드', pic: pic('l9-story', PICS.door), w: 10, home: [86, on('door', TOPY, 10)] },
  spots: [{ w: 'first', x: 18, y: on('first', TOPY, 13) - 1, z: 8 }, { w: 'next', x: 40, y: on('next', TOPY, 13) - 1, z: 8 }, { w: 'last', x: 62, y: on('last', TOPY, 13) - 1, z: 8 }],
  deco: [{ x: 50, y: 78, w: 92, z: 2, pic: LONG }, ...(['first', 'next', 'last'] as const).map((w, k) => ({ x: 18 + k * 22, y: on(w, TOPY, 13), w: 13, z: 4, pic: item(w) }))],
}
/* ── 10일째: 모험하는 마음. 무섭거나 불안한 그림은 쓰지 않는다 ── */
export const STATE = shelf(['lost', 'safe', 'ready'], THREE, 16)
export const REVIEW3 = shelf(['first', 'next', 'last', 'lost', 'safe', 'ready'], [20, 50, 80], 14)
/* ── 14일째: 내 모험 지도. 풀밭에 산·숲·마을을 세우고 버스와 기차를 놓는다 (집 꾸미기 틀) ── */
const AT: [string, number, number, number][] = [['mountain', 17, 52, 20], ['town', 50, 55, 16], ['forest', 83, 54, 18], ['bus', 33, 69, 11], ['train', 67, 69, 12]]
export const TRIP = {
  bg: YARD, deco: [] as Deco[],
  items: AT.map(([w, x, y, size]) => ({ w, x, y, size, pic: item(w) })),
}

/* ── 1일째: 친구를 끌어 산·강·숲으로 데려간다 (자리에 놓기 틀). 산·강·숲은 풀밭 안쪽(경계 64보다 아래)에 서 있다 ── */
const KID = pic('l9-friend', PICS.friend), GROUND = 70
const RIVER = svg('0 0 100 40', <path d="M0 22C18 10 34 30 52 20s34-12 48-2v14C84 24 70 38 52 32S16 26 0 36z" fill="#9fd8f2" />)
export const WILD: PlaceLook = {
  bg: YARD, mover: { name: '친구', pic: KID, w: 10, home: [33, 71] },
  spots: [{ w: 'mountain', x: 17, y: 64 }, { w: 'river', x: 52, y: 68 }, { w: 'forest', x: 83, y: 64 }],
  deco: [{ x: 17, y: on('mountain', GROUND, 22), w: 22, z: 3, pic: item('mountain') }, { x: 52, y: 70, w: 34, z: 2, pic: RIVER }, { x: 83, y: on('forest', GROUND, 20), w: 20, z: 3, pic: item('forest') }],
}
/* ── 3일째: 친구를 끌어 버스·기차·배에 태운다 (자리에 놓기 틀). 버스·기차는 풀밭 위, 배는 연못 위에 있다 ── */
const POND = svg('0 0 100 40', <ellipse cx="50" cy="20" rx="48" ry="17" fill="#9fd8f2" />)
export const RIDES: PlaceLook = {
  bg: YARD, mover: { name: '친구', pic: KID, w: 9, home: [66, 72] },
  spots: [{ w: 'bus', x: 18, y: 65, z: 8 }, { w: 'train', x: 46, y: 65, z: 8 }, { w: 'boat', x: 84, y: 66, z: 8 }],
  deco: [{ x: 18, y: on('bus', GROUND, 20), w: 20, z: 3, pic: item('bus') }, { x: 46, y: on('train', GROUND, 22), w: 22, z: 3, pic: item('train') }, { x: 84, y: 70, w: 24, z: 2, pic: POND }, { x: 84, y: on('boat', 71, 15), w: 15, z: 3, pic: item('boat') }],
}
/* ── 13일째: 이야기를 쓰고, 읽고, 친구에게 들려준다. 이야기판에 차례대로 카드를 놓는다 (순서 맞추기 틀) ── */
const STORYW = ['write', 'read', 'tell']
export const STORY = orderLook(ROOM, STORYW, STORYW.map(item))
/* ── 2일째: 친구를 끌어 바닷가·바다·섬으로 데려간다 (자리에 놓기 틀). 셋 다 풀밭 안쪽에 있다 ── */
export const SHORE: PlaceLook = {
  bg: YARD, mover: { name: '친구', pic: KID, w: 10, home: [33, 71] },
  spots: [{ w: 'beach', x: 17, y: 67 }, { w: 'sea', x: 50, y: 67 }, { w: 'island', x: 83, y: 67 }],
  deco: (['beach', 'sea', 'island'] as const).map((w, k) => ({ x: 17 + k * 33, y: on(w, 74, 21), w: 21, z: 3, pic: item(w) })),
}
/* ── 5일째: 친구를 끌어 풀밭에 떨어진 지도를 줍고, 길을 걷고, 길 끝 마을로 간다 (자리에 놓기 틀) ── */
const ROAD = svg('0 0 100 20', <path d="M2 11C20 7 32 13 50 11s30-4 40-2" fill="none" stroke="#f1dcb8" strokeWidth="6" strokeLinecap="round" />)
export const WAYS: PlaceLook = {
  bg: YARD, mover: { name: '친구', pic: KID, w: 10, home: [10, 70] },
  // 길은 풀밭 안쪽(높이 66~74)을 거의 평평하게 지나 마을 앞에서 끝난다
  spots: [{ w: 'map', x: 30, y: 70 }, { w: 'road', x: 57, y: 70 }, { w: 'town', x: 85, y: 67 }],
  deco: [{ x: 50, y: 70, w: 100, z: 2, pic: ROAD }, { x: 91, y: on('town', 70, 17), w: 17, z: 4, pic: item('town') }, { x: 30, y: on('map', 72, 7), w: 7, z: 6, pic: item('map') }],
}
/* ── 12일째: 친구에게 앞뒤 차례를 말해 준다 (역할놀이 틀). 탁자 위에 과자(장식)와 비누, 바닥에 공이 있다. 비누는 아직 그림이 없어 낱말 동그라미다 ── */
const SEQ_TOP = TOP(74, 36), onSeq = (w: string, size = 9) => on(w, SEQ_TOP, size)
export const SEQ: TalkLook = {
  bg: ROOM, friend: { x: 70, y: 57, w: 20, pic: pic('l9-friend', PICS.friend) },
  deco: [{ x: 24, y: 74, w: 36, z: 2, pic: pic('l2-table', ph('table', 1)) }, { x: 30, y: onSeq('cookie'), w: 9, z: 4, pic: pic('l8-cookie', PICS.cookie) }],
  items: { soap: { x: 16, y: onSeq('soap'), w: 9, name: '비누', pic: pic('l9-soap', ph('soap', 3)) }, ball: { x: 50, y: on('ball', 72, 8), w: 8, name: '공', pic: pic('l9-ball', PICS.ball) } },
}
