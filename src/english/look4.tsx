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
const BASKET = pic('l3-basket', ph('basket', 1)), LEAF = (k: number) => pic('l3-leaf', ph('leaf', 3 + k))

/* ── 1일째: 과일 가게. 듣고 고른 과일이 바구니(dest)로 간다 ── */
export const FRUIT: FindLook = {
  cls: 'room', bg: SHOP, deco: [{ x: 80, y: 60, w: 26, z: 5, pic: BASKET }],
  things: [thing('banana', [18, 44], 15, { dest: [73, 57], destSize: 10 }), thing('orange', [38, 48], 14, { dest: [81, 55], destSize: 10 }), thing('strawberry', [57, 44], 14, { dest: [88, 58], destSize: 10 })],
}
/* ── 2일째: 텃밭. 잎을 누르면 채소가 나온다 ── */
export const VEG: FindLook = {
  cls: 'room', bg: GARDEN,
  things: [['carrot', 22], ['tomato', 50], ['corn', 78]].map(([w, x], k) => thing(w as string, [x as number, 60], 14, { cover: { id: 'leaf' + k, label: '잎', pic: LEAF(k), x: x as number, y: 54, w: 20 } })),
}
/* ── 3일째: 마실 것. 고른 컵이 탁자 위(dest)로 간다 ── */
export const DRINK: FindLook = {
  cls: 'room', bg: KITCHEN, deco: [{ x: 70, y: 62, w: 44, z: 5, pic: TABLE }],
  things: [thing('milk', [14, 44], 13, { dest: [56, 47] }), thing('water', [30, 50], 13, { dest: [70, 47] }), thing('juice', [14, 66], 13, { dest: [84, 47] })],
}
/** 복습 날: 낱말들을 두 줄로 늘어놓는다 (물어볼 다섯만 보인다) */
const shelf = (ws: string[], bg: ReactNode): FindLook => { const at = grid([14, 32, 50, 68, 86], [42, 64]); return { cls: 'room', bg, things: ws.map((w, k) => thing(w, at[k], 13)) } }
export const REVIEW1 = shelf(['banana', 'orange', 'strawberry', 'carrot', 'tomato', 'corn', 'milk', 'water', 'juice'], SHOP)
/* ── 5일째: 샌드위치 재료. 고른 것이 접시(dest)에 쌓인다 ── */
export const BASIC: FindLook = {
  cls: 'room', bg: KITCHEN, deco: [{ x: 74, y: 62, w: 30, z: 5, pic: food('plate') }],
  things: [thing('bread', [16, 46], 14, { dest: [74, 60], destSize: 15, z: 60 }), thing('egg', [34, 52], 13, { dest: [79, 50], destSize: 10, z: 64 }), thing('cheese', [16, 68], 13, { dest: [69, 52], destSize: 11, z: 62 })],
}
/* ── 6일째: 디저트 가게 ── */
export const SWEET: FindLook = {
  cls: 'room', bg: SHOP, deco: [{ x: 76, y: 62, w: 40, z: 5, pic: TABLE }],
  things: [thing('cake', [16, 46], 15, { dest: [64, 46] }), thing('cookie', [36, 52], 13, { dest: [77, 48] }), thing('ice_cream', [18, 68], 13, { dest: [89, 46] })],
}
/* ── 7일째: 식탁 차리기 ── */
export const MEAL: FindLook = {
  cls: 'room', bg: KITCHEN, deco: [{ x: 50, y: 64, w: 50, z: 5, pic: TABLE }],
  things: [thing('rice', [14, 40], 13, { dest: [36, 49] }), thing('soup', [86, 40], 13, { dest: [50, 49] }), thing('sandwich', [14, 64], 13, { dest: [64, 49] })],
}
export const REVIEW2 = shelf(['bread', 'egg', 'cheese', 'cake', 'cookie', 'ice_cream', 'rice', 'soup', 'sandwich'], KITCHEN)

/* ── 9일째: 달걀을 그릇·접시·숟가락에 놓기 (자리에 놓기 틀) ── */
export const DISH: PlaceLook = {
  bg: KITCHEN, mover: { name: '달걀', pic: food('egg'), w: 9, home: [50, 34] },
  spots: [{ w: 'bowl', x: 20, y: 57 }, { w: 'plate', x: 50, y: 62 }, { w: 'spoon', x: 80, y: 57 }],
  deco: [{ x: 20, y: 60, w: 20, z: 3, pic: food('bowl') }, { x: 50, y: 64, w: 22, z: 3, pic: food('plate') }, { x: 80, y: 60, w: 18, z: 3, pic: food('spoon') }],
}
/* ── 10일째: 장난감 주방의 도구 ── */
export const TOOLS: FindLook = { cls: 'room', bg: KITCHEN, things: [thing('fork', [22, 56], 14), thing('pan', [50, 50], 17), thing('oven', [79, 54], 20)] }
export const REVIEW3: FindLook = { cls: 'room', bg: KITCHEN, things: ['bowl', 'plate', 'spoon', 'fork', 'pan', 'oven'].map((w, k) => thing(w, grid([20, 50, 80], [42, 64])[k], 14)) }

/* ── 12일째: 반죽하기. 우유를 붓고(pour), 거품기로 섞고(mix), 숟가락으로 젓는다(stir) ── */
export const COOK = {
  bg: KITCHEN,
  bowl: { x: 50, y: 54, w: 34 },
  /** 도구: 낱말, 자리, 그림. 붓는 것은 그릇으로 끌어다 놓고, 섞는 것·젓는 것은 고른 뒤 그릇을 문지른다 */
  tools: [
    { w: 'pour', name: '우유', x: 16, y: 44, size: 14, pic: food('milk') },
    { w: 'mix', name: '거품기', x: 84, y: 40, size: 13, pic: pic('l3-whisk', ph('whisk', 4)) },
    { w: 'stir', name: '숟가락', x: 84, y: 64, size: 13, pic: food('spoon') },
  ],
}
/* ── 13일째: 친구에게 간식 주기 (먹기·마시기·먹고 싶어 하기) ── */
export const FEED = {
  bg: KITCHEN,
  friend: { x: 74, y: 50, w: 22, pic: FRIEND },
  /** 줄 것: 무슨 말에 쓰이나(eat·drink·want), 먹을 것 낱말, 자리 */
  foods: [
    { w: 'eat', food: 'cookie', x: 18, y: 42, size: 13 },
    { w: 'drink', food: 'water', x: 34, y: 56, size: 13 },
    { w: 'want', food: 'banana', x: 18, y: 68, size: 13 },
  ].map((f) => ({ ...f, name: NAME[f.food], pic: food(f.food) })),
}
/* ── 14일째: 내 간식 가게. 손님 앞 상에 먹을 것을 차린다 (집 꾸미기 틀) ── */
export const STALL = {
  bg: SHOP, deco: [{ x: 42, y: 62, w: 50, z: 3, pic: TABLE }, { x: 81, y: 50, w: 15, z: 4, pic: FRIEND }] as Deco[],
  items: [['cake', 24, 45, 12], ['cookie', 33, 49, 10], ['ice_cream', 42, 44, 11], ['sandwich', 51, 49, 11], ['juice', 60, 45, 10], ['banana', 42, 53, 10]].map(([w, x, y, size]) => ({ w: w as string, x: x as number, y: y as number, size: size as number, pic: food(w as string) })),
}
