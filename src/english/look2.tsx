// 2·4~11·13일째 장면 놀이의 생김새: 그림과 자리만 여기 모은다 (1·3·12일은 look.tsx).
// 놀이 차례는 Days.tsx 에 있고, 여기 값을 바꿔도 달라지지 않는다. 자리 x·y 는 장면 상자 안의 퍼센트(물건의 가운데), 크기는 장면 가로의 퍼센트.
// 방·옷방·칠하는 방·마당·문 앞 배경은 받은 그림(scene/*-bg.webp, 2:1 이고 가운데 4:3 이 놀이 자리)이다. 이 장면들은 물건이 배경과 같은 4:3 판(days.css 의 .slay2) 위에 놓여서, 자리 값이 곧 배경 그림 안의 퍼센트다.
import type { ReactNode } from 'react'
import { art, blink } from './kit'
import { PICS } from './pics'
import { PAINT, PICNIC, white } from './look'

/** 찾기 놀이의 물건 하나. home: 처음 자리, dest: 영어를 듣고 고르면 옮겨 가는 자리, cover: 그 뒤에 숨어 있는 것(누르면 나온다) */
export interface FThing { id: string; w: string; name: string; pic: ReactNode; /** 아래 낱말 칸에 보일 그림 (없으면 pic. 장면에서는 고리만 보이는 자리에 쓴다) */ card?: ReactNode; /** dest 에 가 있을 때의 그림 (인형이 입은 모습). 3:4 틀로 그린다 */ worn?: ReactNode; /** dest 에 가 있을 때 바뀌는 그림 (정사각 틀. 침대에 누운 인형처럼) */ at?: ReactNode; /** 서 있는 사람 그림: 칸을 3:4 로 세워 옆 사람과 누르는 곳이 겹치지 않게 한다 */ tall?: boolean; size: number; home: [number, number]; dest?: [number, number]; destSize?: number; z?: number; cover?: { id: string; label: string; pic: ReactNode; x: number; y: number; w: number; wide?: boolean } }
export interface Deco { x: number; y: number; w: number; z?: number; pic: ReactNode }
export interface FindLook { cls: string; bg: ReactNode; things: FThing[]; deco?: Deco[]; /** 문장 칸을 비켜 놓을 쪽 ('l' 왼쪽, 'r' 오른쪽). 없으면 가운데 */ slot?: string }

const dog = blink('dog'), rabbit = blink('rabbit')

/* ── 2일째: 숲속 동물 친구 찾기 (피크닉과 같은 정원) ── */
export const FOREST: FindLook = {
  cls: 'picnic', bg: PICNIC.bg,
  things: [
    { id: 'dog', w: 'dog', name: '강아지', pic: dog, size: 14, home: [88, 70], cover: { id: 'hut', label: '작은 집', pic: art('house'), x: 80, y: 47, w: 20 } },
    { id: 'rabbit', w: 'rabbit', name: '토끼', pic: rabbit, size: 12, home: [45, 68], cover: { id: 'bush', label: '풀숲', pic: PICNIC.bush.pic, x: PICNIC.bush.x, y: PICNIC.bush.y, w: PICNIC.bush.w, wide: true } },
    { id: 'bird', w: 'bird', name: '새', pic: blink('bird'), size: 9, home: [24, 18], z: 40, cover: { id: 'tree', label: '나무', pic: PICNIC.tree.pic, x: PICNIC.tree.x, y: PICNIC.tree.y, w: PICNIC.tree.w } },
  ],
}

/* ── 4일째: 피크닉 파티 준비 (첫 아홉 낱말). 듣고 찾은 것은 돗자리 둘레(dest)로 모인다 ── */
export const MEADOW: FindLook = {
  cls: 'picnic', bg: PICNIC.bg, deco: [{ x: PICNIC.tree.x, y: PICNIC.tree.y, w: PICNIC.tree.w, z: 5, pic: PICNIC.tree.pic }],
  things: [
    { id: 'bird', w: 'bird', name: '새', pic: blink('bird'), size: 9, home: [24, 18], dest: [64, 54], z: 40 },
    { id: 'red', w: 'red', name: '빨간 풍선', pic: PICS.red, size: 10, home: [42, 30], dest: [72, 46] },
    { id: 'blue', w: 'blue', name: '파란 풍선', pic: PICS.blue, size: 10, home: [56, 24], dest: [82, 41] },
    { id: 'yellow', w: 'yellow', name: '노란 풍선', pic: PICS.yellow, size: 10, home: [70, 31], dest: [92, 46] },
    { id: 'rabbit', w: 'rabbit', name: '토끼', pic: rabbit, size: 12, home: [36, 62], dest: [57, 76] },
    { id: 'cat', w: 'cat', name: '고양이', pic: PICNIC.cat.pic, size: 16, home: [28, 76], dest: [66, 66] },
    { id: 'dog', w: 'dog', name: '강아지', pic: dog, size: 14, home: [48, 58], dest: [93, 64] },
    { id: 'ball', w: 'ball', name: '공', pic: PICNIC.ball.pic, size: 10, home: [14, 80], dest: [73, 80] },
    { id: 'apple', w: 'apple', name: '사과', pic: PICNIC.apple.pic, size: 9, home: [8, 62], dest: [85, 74] },
  ],
}

/* ── 9·10·11일째: 인형의 방 ── 9일째는 방 정리: 바닥에 있던 물건이 제자리(책은 선반, 컵은 찻상, 가방은 깔개)로 간다 */
export const ROOM: FindLook = {
  cls: 'room', bg: art('room-bg', 'sbg'),
  things: [
    { id: 'book', w: 'book', name: '책', pic: PICS.book, size: 12, home: [31, 73], dest: [23, 30.5] },
    { id: 'cup', w: 'cup', name: '컵', pic: PICS.cup, size: 10, home: [69, 74], dest: [77, 42.5] },
    { id: 'bag', w: 'bag', name: '가방', pic: PICS.bag, size: 16, home: [87, 68], dest: [50, 69], z: 60 },
  ],
}
const WEAR: FThing[] = [
  { id: 'hat', w: 'hat', name: '모자', pic: PICS.hat, worn: art('wear-hat'), size: 11, home: [16, 40], dest: [68.5, 54], destSize: 23, z: 63 },
  { id: 'dress', w: 'dress', name: '드레스', pic: PICS.dress, worn: art('wear-dress'), size: 15, home: [29, 43], dest: [68.5, 54], destSize: 23, z: 62 },
  { id: 'shoe', w: 'shoe', name: '신발', pic: PICS.shoe, worn: art('wear-shoe'), size: 10, home: [23, 65], dest: [68.5, 54], destSize: 23, z: 61 },
]
/** 옷을 입는 인형: 거울 앞에 서 있다. 입은 그림(wear-*.webp)은 인형과 같은 3:4 틀이라 같은 자리·같은 크기로 겹치면 몸에 맞는다 (아래부터 신발·드레스·모자) */
const DOLL: Deco[] = [{ x: 68.5, y: 54, w: 23, z: 50, pic: art('doll') }]
export const CLOSET: FindLook = { cls: 'room closet', bg: art('closet-bg', 'sbg'), things: WEAR, deco: DOLL, slot: 'l' }
/* 11일째: 가방 챙기고 옷 입히기 (여섯 낱말) */
export const TRIP: FindLook = {
  cls: 'room closet', bg: art('closet-bg', 'sbg'), deco: DOLL,
  things: [...WEAR,
    { id: 'bag', w: 'bag', name: '가방', pic: PICS.bag, size: 14, home: [40, 76], z: 60 },
    { id: 'book', w: 'book', name: '책', pic: PICS.book, size: 10, home: [85, 67], dest: [37, 68.5], destSize: 7, z: 55 },
    { id: 'cup', w: 'cup', name: '컵', pic: PICS.cup, size: 9, home: [50, 84], dest: [43.5, 69], destSize: 6.5, z: 55 },
  ],
}

/* ── 5일째: 공주님의 파티 옷 (초록·분홍·하양으로 칠하기) ── */
// 칠할 그림은 흰 그림(scene/paint-*.webp)에 색을 곱해 입힌다 (look.tsx 의 white)
export const DYE = {
  bg: art('dye-bg', 'sbg'),
  colors: { green: '#57b96a', pink: '#ff8fc0', white: '#ffffff' } as Record<string, string>,
  /** 아직 안 칠한 그림의 색. days.css 의 svg.blank 점선도 이 색을 찾아 그린다 */
  blank: PAINT.blank,
  pots: { x: 36, gap: 14, y: 82.5, w: 9.5 },
  /** 다 칠한 뒤 드레스를 입고 서는 친구. 입은 그림이 색마다 한 장씩 있다 */
  doll: { x: 14.5, y: 67, w: 17, pic: art('doll'), dress: { pink: art('wear-dress'), green: art('wear-dress-green'), white: art('wear-dress-white') } as Record<string, ReactNode> },
  potPic: { green: art('dye-green'), pink: art('dye-pink'), white: art('dye-white') } as Record<string, ReactNode>,
  shapes: {
    dress: { x: 50, y: 41.5, w: 22, name: '드레스', d: white('dress') },
    bow: { x: 33.5, y: 32, w: 10.5, name: '리본', d: white('bow') },
    flower: { x: 66.5, y: 32, w: 10.5, name: '꽃', d: white('flower') },
    balloon: { x: 33.5, y: 51, w: 9.5, name: '풍선', d: white('balloon') },
    heart: { x: 66.5, y: 51, w: 9.5, name: '하트', d: white('heart') },
  } as Record<string, { x: number; y: number; w: number; name: string; d: (c: string) => ReactNode }>,
}

/* ── 6·7·8일째: 세어서 담기 ── */
export interface CountLook { cls: string; bg: ReactNode; /** 물건이 놓인 자리들 */ pool: [number, number][]; /** 접시(목표) 위의 자리들 */ plate: [number, number][]; itemW: number; item: (color?: string) => ReactNode; /** 자리마다 물건의 색 (색이 있는 날만) */ colors?: string[]; /** 다 담았다고 알리는 종 */ bell: { x: number; y: number; w: number; pic: ReactNode }; /** 주문하는 손님이 서는 자리 */ guest?: { x: number; y: number; w: number }; /** 다 만든 장식이 걸리는 자리 (첫 줄 첫 공), 옆·아래 간격 */ hang?: { x: number; y: number; gap: number; row: number; w: number }; deco?: Deco[] }
const grid = (xs: number[], ys: number[]) => ys.flatMap((y) => xs.map((x) => [x, y] as [number, number]))
const YARD = art('count-bg', 'sbg'), PLATE = grid([63, 71.5, 80], [46.5, 53.5])
export const BELL = { x: 90, y: 25, w: 9.5, pic: art('bell') }
export const SHOP: CountLook = { cls: 'count', bg: YARD, pool: grid([15, 25.5, 36], [50, 61.5]), plate: PLATE, itemW: 8.5, item: () => PICNIC.apple.pic, bell: BELL, guest: { x: 50, y: 34, w: 13 } }
export const SLIDE: CountLook = { cls: 'count', bg: YARD, pool: grid([12, 21, 30, 39], [50, 61.5]), plate: PLATE, itemW: 8, item: () => PICNIC.ball.pic, bell: BELL }
/** 색 공 (scene/ball-*.webp) */
const cball = (c = 'pink') => art('ball-' + c)
export const FEST: CountLook = { cls: 'count', bg: YARD, pool: grid([12, 21, 30, 39], [46.5, 56, 65.5]), plate: PLATE, itemW: 7, item: cball, colors: ['green', 'green', 'green', 'green', 'pink', 'pink', 'pink', 'pink', 'white', 'white', 'white', 'white'], bell: BELL, hang: { x: 33, y: 17, gap: 6.5, row: 8.5, w: 5.5 } }

/* ── 13일째: 마을 친구와 인사 ── */
export const GATE = {
  bg: art('gate-bg', 'sbg'),
  /** 친구: 와 있을 때의 자리(in), 집에 갔을 때의 자리(out, 화면 밖). 그림은 3:4 틀이고 자세마다 발 자리가 같다 */
  friend: { pics: { idle: art('friend-idle'), hello: art('friend-hello'), gift: art('friend-gift'), bye: art('friend-bye') }, w: 21, in: [50, 49] as [number, number], out: [122, 46] as [number, number] },
  /** 선물: 친구가 들고 있는 자리(held; 이때는 선물을 든 친구 그림이 보이고 이 선물은 숨는다), 받은 자리(given, 의자 위) */
  gift: { pic: art('gift'), w: 9, held: [50, 51] as [number, number], given: [18, 59.5] as [number, number] },
}
