// 9단계 "영어로 떠나는 모험"(L09) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days9.tsx 에 있다.
// 자연·바닷가·탈것·지도·길·마을·멈춤·차례 낱말 16개는 pics.tsx 에 직접 그렸다. 나머지 14개(길 동작·움직임·모험 상태·차례 말·이야기)는 낱말을 적은 동그라미로 나온다.
// src/english/word/낱말.webp 를 넣으면 저절로 바뀐다. 장면에만 나오는 그림은 src/english/scene/ 에 넣는다:
//  l9-yard-bg · l9-room-bg (배경. 없으면 2단계의 마당·집), l9-낱말 (장면에서만 다르게 보일 낱말 그림)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 숲·산·바다 같은 곳과 움직임은 풀밭에, 나머지는 선반 위에 놓는다.
import { artSrc } from './kit'
import { PICS } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall } from './look3'
import { RACK_AT, ROW, on } from './look4'

const YARD = wall(artSrc('l9-yard-bg') ? 'l9-yard-bg' : 'l2-yard-bg', '#dff1fc', '#cfe9c0'), ROOM = wall(artSrc('l9-room-bg') ? 'l9-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l9-' + w, PICS[w])
const NAME: Record<string, string> = { forest: '숲', river: '강', mountain: '산', beach: '바닷가', sea: '바다', island: '섬', boat: '배', train: '기차', bus: '버스', map: '지도', road: '길', town: '마을', find: '찾기', follow: '따라가기', stop: '멈추기', go: '가기', come: '오기', bring: '가져오기', first: '첫째', next: '다음', last: '마지막', lost: '길을 잃었어', safe: '안전해', ready: '준비됐어', before: '앞에', after: '뒤에', then: '그다음', read: '읽기', write: '쓰기', tell: '이야기하기' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
/** 풀밭에 셋이 나란히 서 있다 */
const row = (ws: string[], size = 18, y = 60): FindLook => ({ cls: 'room', bg: YARD, things: ws.map((w, k) => thing(w, [22 + k * 28, y], size)) })
/** 선반 두 줄에 늘어놓는다. 셋이면 아랫줄에만 놓는다 (휴대폰 가로에서 문장 칸이 윗줄을 가리기 때문) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = ws.length > 3 ? grid(xs, ROW) : xs.map((x) => [x, ROW[1]]); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }
const THREE = [22, 50, 78], FIVE = [14, 32, 50, 68, 86]

/* ── 1일째: 숲·강·산 ── */
export const WILD = row(['forest', 'river', 'mountain'], 22, 57)
/* ── 2일째: 바닷가·바다·섬 ── */
export const SHORE = row(['beach', 'sea', 'island'], 22, 57)
/* ── 3일째: 장난감 배·기차·버스 ── */
export const RIDES = shelf(['boat', 'train', 'bus'], THREE, 16)
export const REVIEW1 = shelf(['forest', 'river', 'mountain', 'beach', 'sea', 'island', 'boat', 'train', 'bus'], FIVE, 13)
/* ── 5일째: 지도·길·마을 ── */
export const WAYS = shelf(['map', 'road', 'town'], THREE, 16)
/* ── 6일째: 찾고, 따라가고, 멈춘다 ── */
export const TRAIL = shelf(['find', 'follow', 'stop'], THREE, 16)
/* ── 7일째: 가고, 오고, 가져온다 ── */
export const MOVES = row(['go', 'come', 'bring'])
export const REVIEW2 = shelf(['map', 'road', 'town', 'find', 'follow', 'stop', 'go', 'come', 'bring'], FIVE, 13)
/* ── 9일째: 첫째·다음·마지막 ── */
export const ORDER = shelf(['first', 'next', 'last'], THREE, 16)
/* ── 10일째: 모험하는 마음. 무섭거나 불안한 그림은 쓰지 않는다 ── */
export const STATE = shelf(['lost', 'safe', 'ready'], THREE, 16)
export const REVIEW3 = shelf(['first', 'next', 'last', 'lost', 'safe', 'ready'], [20, 50, 80], 14)
/* ── 12일째: 앞에·뒤에·그다음 ── */
export const SEQ = shelf(['before', 'after', 'then'], THREE, 16)
/* ── 13일째: 읽고, 쓰고, 이야기한다 ── */
export const STORY = shelf(['read', 'write', 'tell'], THREE, 16)
/* ── 14일째: 내 모험 지도. 풀밭에 산·숲·마을을 세우고 버스와 기차를 놓는다 (집 꾸미기 틀) ── */
const AT: [string, number, number, number][] = [['mountain', 17, 52, 20], ['town', 50, 55, 16], ['forest', 83, 54, 18], ['bus', 33, 69, 11], ['train', 67, 69, 12]]
export const TRIP = {
  bg: YARD, deco: [] as Deco[],
  items: AT.map(([w, x, y, size]) => ({ w, x, y, size, pic: item(w) })),
}
