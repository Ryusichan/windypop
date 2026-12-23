// 3단계 "꼬마 요리사"(L03) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days3.tsx 에 있다.
// 먹을 것·그릇은 낱말 그림(word/*.webp)을 그대로 쓴다. 장면에만 나오는 것(바구니·잎·주전자·거품기·배경)은 아직 그림이 없어
// 이름을 적은 동그라미와 빈 벽으로 둔다. 아래 pic('l3-이름', …)·wall('l3-…-bg', …)의 이름대로 src/english/scene/이름.webp 를 넣으면 저절로 바뀐다.
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
import type { ReactNode } from 'react'
import { PICS, ph } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall, type PlaceLook } from './look3'

const KITCHEN = wall('l3-kitchen-bg', '#fff3dc', '#f1d6b4'), GARDEN = wall('l3-garden-bg', '#dff1fc', '#cfe9c0'), SHOP = wall('l3-shop-bg', '#ffeef2', '#f3d9c0')
/** 낱말 그림을 장면 그림으로 쓴다. scene/l3-낱말.webp 가 생기면 그것으로 바뀐다 */
const food = (w: string) => pic('l3-' + w.replace('_', '-'), PICS[w])
const NAME: Record<string, string> = { banana: '바나나', orange: '오렌지', strawberry: '딸기', carrot: '당근', tomato: '토마토', corn: '옥수수', milk: '우유', water: '물', juice: '주스', bread: '빵', egg: '달걀', cheese: '치즈', cake: '케이크', cookie: '쿠키', ice_cream: '아이스크림', rice: '밥', soup: '국', sandwich: '샌드위치', bowl: '그릇', plate: '접시', spoon: '숟가락', fork: '포크', pan: '프라이팬', oven: '오븐' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: food(w), size, home, ...more })
const TABLE = pic('l2-table', ph('table', 1)), FRIEND = pic('l2-friend', ph('friend', 4))
/* ── 물건은 허공에 흩어 두지 않는다 (보호자 요청, 2026-12-23): 먹을 것은 탁자·접시·선반 위에 줄 맞춰 놓는다 ──
 * 탁자 그림(l2-table, 가로 520 : 세로 296)을 꾸밈(deco)으로 { x, y, w } 에 놓으면 윗면 가운데 높이는 y − w×0.29 쯤이다 (TOP). 뒤 끝은 y − w×0.36, 앞 끝은 y − w×0.21.
 * on(낱말, 윗면 높이, 크기): 그 그림의 바닥이 윗면에 닿는 가운데 자리 y. 낱말 그림마다 아래 빈 곳이 달라 SIT 에 적어 둔다 (없으면 0.57) */
export const TOP = (y: number, w: number) => y - w * 0.29
const SIT: Record<string, number> = { plate: 0.37, bowl: 0.47, bread: 0.49, cheese: 0.49, pan: 0.43, sandwich: 0.52 }
export const on = (w: string, top: number, size: number) => Math.round((top - (SIT[w] ?? 0.57) * size) * 10) / 10
/** 두 칸 선반 (그림이 따로 없어 여기서 그린다). { x: 50, y: 51, w: 90 } 에 놓으면 칸 바닥이 세로 45.4 와 67.4 다 */
const RACK = <svg viewBox="0 0 240 100" style={{ display: 'block', width: '100%' }}><rect x="5" y="4" width="230" height="84" fill="#fff8ec" opacity=".75" />
  {[0, 233].map((x) => <rect key={x} x={x} y="0" width="7" height="100" rx="3" fill="#e9c08e" />)}<rect x="0" y="0" width="240" height="7" rx="3.5" fill="#f08fae" />
  {[38.8, 82.8].map((y) => <g key={y}><rect x="3" y={y} width="234" height="6.5" rx="3" fill="#f6d9a8" /><rect x="3" y={y + 4.5} width="234" height="2.5" rx="1.2" fill="#e2b582" /></g>)}</svg>
export const RACK_AT: Deco = { x: 50, y: 51, w: 90, z: 3, pic: RACK }, ROW = [45.4, 67.4]
const BASKET = pic('l3-basket', ph('basket', 1)), LEAF = (k: number) => pic('l3-leaf', ph('leaf', 3 + k))

/* ── 1일째: 과일 가게. 듣고 고른 과일이 바구니(dest)로 간다 ── */
export const FRUIT: FindLook = {
  cls: 'room', bg: SHOP, deco: [{ x: 34, y: 64, w: 52, z: 4, pic: TABLE }, { x: 80, y: 60, w: 26, z: 5, pic: BASKET }],
  // 과일은 가게 진열대(탁자) 위에 한 줄로 놓여 있다
  things: [thing('banana', [18, on('banana', TOP(64, 52), 13)], 13, { dest: [73, 57], destSize: 10 }), thing('orange', [34, on('orange', TOP(64, 52), 13)], 13, { dest: [81, 55], destSize: 10 }), thing('strawberry', [50, on('strawberry', TOP(64, 52), 13)], 13, { dest: [88, 58], destSize: 10 })],
}
/* ── 2일째: 텃밭. 잎을 누르면 채소가 나온다 ── */
export const VEG: FindLook = {
  cls: 'room', bg: GARDEN,
  things: [['carrot', 22], ['tomato', 50], ['corn', 78]].map(([w, x], k) => thing(w as string, [x as number, 60], 14, { cover: { id: 'leaf' + k, label: '잎', pic: LEAF(k), x: x as number, y: 54, w: 20 } })),
}
/* ── 3일째: 마실 것. 고른 컵이 탁자 위(dest)로 간다 ── */
export const DRINK: FindLook = {
  // 마실 것은 왼쪽 작은 상 위에 나란히 있다가, 고르면 큰 탁자 위로 간다
  cls: 'room', bg: KITCHEN, deco: [{ x: 21, y: 66, w: 36, z: 4, pic: TABLE }, { x: 70, y: 62, w: 44, z: 5, pic: TABLE }],
  things: [['milk', 10, 56], ['water', 21, 70], ['juice', 32, 84]].map(([w, x, to]) => thing(w as string, [x as number, on(w as string, TOP(66, 36), 11)], 11, { dest: [to as number, on(w as string, TOP(62, 44), 13)], destSize: 13 })),
}
/** 복습 날: 낱말들을 두 줄로 늘어놓는다 (물어볼 다섯만 보인다) */
const shelf = (ws: string[], bg: ReactNode): FindLook => { const at = grid([14, 32, 50, 68, 86], ROW); return { cls: 'room', bg, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], 13)], 13)) } }
export const REVIEW1 = shelf(['banana', 'orange', 'strawberry', 'carrot', 'tomato', 'corn', 'milk', 'water', 'juice'], SHOP)
/* ── 5일째: 샌드위치 재료. 고른 것이 접시(dest)에 쌓인다 ── */
export const BASIC: FindLook = {
  // 재료는 왼쪽 작은 상 위에 나란히, 접시는 오른쪽 탁자 위에 있다
  cls: 'room', bg: KITCHEN, deco: [{ x: 21, y: 66, w: 36, z: 4, pic: TABLE }, { x: 74, y: 70, w: 46, z: 4, pic: TABLE }, { x: 74, y: 54, w: 28, z: 5, pic: food('plate') }],
  things: [thing('bread', [10, on('bread', TOP(66, 36), 11)], 11, { dest: [74, 52], destSize: 15, z: 60 }), thing('egg', [21, on('egg', TOP(66, 36), 11)], 11, { dest: [79, 42], destSize: 10, z: 64 }), thing('cheese', [32, on('cheese', TOP(66, 36), 11)], 11, { dest: [69, 44], destSize: 11, z: 62 })],
}
/* ── 6일째: 디저트 가게 ── */
export const SWEET: FindLook = {
  // 디저트는 왼쪽 진열대 위에 나란히 있다가, 고르면 손님 탁자 위로 간다
  cls: 'room', bg: SHOP, deco: [{ x: 21, y: 66, w: 36, z: 4, pic: TABLE }, { x: 74, y: 62, w: 44, z: 5, pic: TABLE }],
  things: [['cake', 10, 60], ['cookie', 21, 74], ['ice_cream', 32, 88]].map(([w, x, to]) => thing(w as string, [x as number, on(w as string, TOP(66, 36), 11)], 11, { dest: [to as number, on(w as string, TOP(62, 44), 13)], destSize: 13 })),
}
/* ── 7일째: 식탁 차리기 ── */
export const MEAL: FindLook = {
  // 음식은 왼쪽 작은 상 위에 나란히 있다가, 고르면 식탁 위로 간다
  cls: 'room', bg: KITCHEN, deco: [{ x: 21, y: 66, w: 36, z: 4, pic: TABLE }, { x: 70, y: 64, w: 50, z: 5, pic: TABLE }],
  things: [['rice', 10, 54], ['soup', 21, 70], ['sandwich', 32, 86]].map(([w, x, to]) => thing(w as string, [x as number, on(w as string, TOP(66, 36), 11)], 11, { dest: [to as number, on(w as string, TOP(64, 50), 13)], destSize: 13 })),
}
export const REVIEW2 = shelf(['bread', 'egg', 'cheese', 'cake', 'cookie', 'ice_cream', 'rice', 'soup', 'sandwich'], KITCHEN)

/* ── 9일째: 달걀을 그릇·접시·숟가락에 놓기 (자리에 놓기 틀) ── */
export const DISH: PlaceLook = {
  // 긴 조리대 위에 달걀·그릇·접시·숟가락이 한 줄로 놓여 있다
  bg: KITCHEN, mover: { name: '달걀', pic: food('egg'), w: 9, home: [25, on('egg', 58, 9)] },
  spots: [{ w: 'bowl', x: 40, y: on('bowl', 58, 15) - 2 }, { w: 'plate', x: 59, y: on('plate', 58, 17) - 2 }, { w: 'spoon', x: 77, y: on('spoon', 58, 13) - 2 }],
  deco: [{ x: 50, y: 76, w: 68, z: 2, pic: TABLE }, { x: 40, y: on('bowl', 58, 15), w: 15, z: 3, pic: food('bowl') }, { x: 59, y: on('plate', 58, 17), w: 17, z: 3, pic: food('plate') }, { x: 77, y: on('spoon', 58, 13), w: 13, z: 3, pic: food('spoon') }],
}
/* ── 10일째: 장난감 주방의 도구 ── */
// 포크와 프라이팬은 조리대 위에, 오븐은 바닥에 서 있다
export const TOOLS: FindLook = { cls: 'room', bg: KITCHEN, deco: [{ x: 33, y: 66, w: 48, z: 4, pic: TABLE }], things: [thing('fork', [22, on('fork', TOP(66, 48) + 2.5, 12)], 12), thing('pan', [43, on('pan', TOP(66, 48) + 2.5, 16)], 16), thing('oven', [80, 57], 22)] }
export const REVIEW3: FindLook = { cls: 'room', bg: KITCHEN, deco: [RACK_AT], things: ['bowl', 'plate', 'spoon', 'fork', 'pan', 'oven'].map((w, k) => { const [x, top] = grid([20, 50, 80], ROW)[k]; return thing(w, [x, on(w, top, 14)], 14) }) }

/* ── 12일째: 반죽하기. 우유를 붓고(pour), 거품기로 섞고(mix), 숟가락으로 젓는다(stir) ── */
export const COOK = {
  bg: KITCHEN,
  /** 조리대: 그릇과 도구가 그 위에 놓인다 (윗면 높이 65 쯤) */
  deco: [{ x: 50, y: 88, w: 80, z: 2, pic: TABLE }] as Deco[],
  bowl: { x: 50, y: 54, w: 34 },
  /** 도구: 낱말, 자리, 그림. 붓는 것은 그릇으로 끌어다 놓고, 섞는 것·젓는 것은 고른 뒤 그릇을 문지른다 */
  tools: [
    { w: 'pour', name: '우유', x: 20, y: 58, size: 12, pic: food('milk') },
    { w: 'mix', name: '거품기', x: 73, y: 58, size: 12, pic: pic('l3-whisk', ph('whisk', 4)) },
    { w: 'stir', name: '숟가락', x: 85, y: 58, size: 12, pic: food('spoon') },
  ],
}
/* ── 13일째: 친구에게 간식 주기 (먹기·마시기·먹고 싶어 하기) ── */
export const FEED = {
  bg: KITCHEN,
  /** 친구 앞의 상. 쿠키와 바나나는 접시에 담겨 있고, 물은 그 사이에 놓여 있다 (주고 나면 빈 접시가 남는다) */
  deco: [{ x: 33, y: 72, w: 56, z: 2, pic: TABLE }, { x: 15, y: 54, w: 15, z: 3, pic: food('plate') }, { x: 51, y: 54, w: 15, z: 3, pic: food('plate') }] as Deco[],
  friend: { x: 76, y: 50, w: 22, pic: FRIEND },
  /** 줄 것: 무슨 말에 쓰이나(eat·drink·want), 먹을 것 낱말, 자리 */
  foods: [
    { w: 'eat', food: 'cookie', x: 15, y: 49, size: 11 },
    { w: 'drink', food: 'water', x: 33, y: 50.5, size: 11 },
    { w: 'want', food: 'banana', x: 51, y: 49, size: 11 },
  ].map((f) => ({ ...f, name: NAME[f.food], pic: food(f.food) })),
}
/* ── 14일째: 내 간식 가게. 손님 앞 상에 먹을 것을 차린다 (집 꾸미기 틀) ── */
export const STALL = {
  // 긴 상 위에 한 줄로 차려진다 (윗면 높이 49 쯤)
  bg: SHOP, deco: [{ x: 42, y: 66, w: 64, z: 3, pic: TABLE }, { x: 86, y: 50, w: 15, z: 4, pic: FRIEND }] as Deco[],
  items: [['cake', 16, 44, 10], ['cookie', 26.5, 44, 10], ['ice_cream', 37, 44, 10], ['sandwich', 47.5, 44.5, 10], ['juice', 58, 44, 10], ['banana', 68.5, 44, 10]].map(([w, x, y, size]) => ({ w: w as string, x: x as number, y: y as number, size: size as number, pic: food(w as string) })),
}
