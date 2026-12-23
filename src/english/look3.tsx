// 2단계 "우리 집과 일상"(L02) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days2.tsx 에 있다.
// 지금은 모두 임시 그림이다 (낱말을 적은 동그라미, 빈 벽과 바닥). 진짜 그림은 아래 pic('이름', …)·wall('이름', …)의 이름대로
// src/english/scene/이름.webp 를 넣으면 저절로 바뀐다 (코드는 고치지 않아도 된다). 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트.
// 휴대폰 가로에서는 판의 위 19%·아래 6%가 잘리고 아래쪽에 낱말 단추가 놓이니, 누르는 것은 세로 24~72% 안에 둔다.
import type { ReactNode } from 'react'
import { artSrc } from './kit'
import { PICS, ph } from './pics'
import { SLIDE, type CountLook, type Deco, type FindLook } from './look2'

/** 장면 그림 (scene/k.webp). 아직 없으면 임시 그림 t */
const pic = (k: string, t: ReactNode) => (artSrc(k) ? <img src={artSrc(k)} alt="" draggable={false} /> : t)
/** 배경 (scene/k.webp, 2:1 이고 가운데 4:3 이 놀이 자리). 아직 없으면 벽과 바닥만 칠한 임시 배경 */
const wall = (k: string, top: string, floor: string) => <img className="sbg" alt="" draggable={false} src={artSrc(k) ?? 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" preserveAspectRatio="none"><rect width="200" height="100" fill="${top}"/><rect y="66" width="200" height="34" fill="${floor}"/><rect y="64" width="200" height="3" fill="#ffffff" opacity=".7"/></svg>`)} />
const grid = (xs: number[], ys: number[]) => ys.flatMap((y) => xs.map((x) => [x, y] as [number, number]))
const HOME_BG = wall('l2-home-bg', '#fdeee4', '#f3d9c0'), YARD_BG = wall('l2-yard-bg', '#dff1fc', '#cfe9c0')

/* ── 1일째: 공 놀이터에서 아홉까지 세어 담기 (1단계 7일째의 마당을 그대로 쓴다. 자리만 열 개로 늘렸다) ── */
export const PARK: CountLook = { ...SLIDE, pool: grid([10, 19, 28, 37], [46, 55, 64]), plate: grid([56, 63.5, 71, 78.5, 86], [45.5, 54.5]), itemW: 7 }

/* ── 2일째: 큰 공·작은 공, 열까지 세기 ── */
export const SIZE = {
  bg: YARD_BG,
  big: { x: 32, y: 52, w: 28, pic: pic('l2-ball-big', PICS.big) }, small: { x: 68, y: 58, w: 11, pic: pic('l2-ball-small', PICS.small) },
  /** 열까지 셀 공 열 개의 자리와 크기 */
  ten: grid([22, 36, 50, 64, 78], [42, 60]), tenW: 10, tenPic: pic('l2-ball-small', PICS.small),
}

/* ── 3·4일째: 인형의 집 (문·창문·침대) ── */
const DOOR = pic('l2-door', PICS.door), WINDOW = pic('l2-window', PICS.window), BED = pic('l2-bed', PICS.bed)
export const HOUSE: FindLook = {
  cls: 'room', bg: HOME_BG,
  things: [
    { id: 'door', w: 'door', name: '문', pic: DOOR, size: 20, home: [20, 50] },
    { id: 'window', w: 'window', name: '창문', pic: WINDOW, size: 18, home: [50, 36] },
    { id: 'bed', w: 'bed', name: '침대', pic: BED, size: 24, home: [79, 56] },
  ],
}
/** 4일째(복습): 집 안의 다섯 가지 */
export const HOUSE4: FindLook = {
  cls: 'room', bg: HOME_BG,
  things: [...HOUSE.things.map((t) => ({ ...t, size: t.size * 0.8 })),
    { id: 'big', w: 'big', name: '큰 공', pic: SIZE.big.pic, size: 18, home: [38, 62] },
    { id: 'small', w: 'small', name: '작은 공', pic: SIZE.small.pic, size: 8, home: [60, 66] },
  ],
}

/* ── 5일째: 가구 들이기 (탁자·의자·등). 문 앞에 있던 가구가 방 안 제자리(dest)로 간다 ── */
const TABLE = pic('l2-table', PICS.table), CHAIR = pic('l2-chair', PICS.chair), LAMP = pic('l2-lamp', PICS.lamp)
export const FURN: FindLook = {
  cls: 'room', bg: HOME_BG,
  things: [
    { id: 'table', w: 'table', name: '탁자', pic: TABLE, size: 16, home: [16, 66], dest: [56, 52], destSize: 24 },
    { id: 'chair', w: 'chair', name: '의자', pic: CHAIR, size: 13, home: [32, 68], dest: [80, 58], destSize: 17 },
    { id: 'lamp', w: 'lamp', name: '등', pic: LAMP, size: 11, home: [16, 44], dest: [36, 34], destSize: 14 },
  ],
}

/* ── 6일째: 그림 그리기 (연필·크레용·종이) ── */
export const DESK = {
  bg: wall('l2-desk-bg', '#fdeee4', '#ecd2b4'),
  /** 종이: 책상 한쪽에 있다가(home) 고르면 가운데로 온다(out). 흰 종이는 임시 그림이 곧 종이다 */
  paper: { pic: pic('l2-paper', <svg viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="6" fill="#fffdf9" stroke="#eadccf" strokeWidth="2" /></svg>), home: [18, 60] as [number, number], w: 13, out: [50, 48] as [number, number], outW: 40 },
  tools: { pencil: { x: 80, y: 40, w: 12, pic: pic('l2-pencil', PICS.pencil), ink: '#6b6b78', thick: 1.6 }, crayon: { x: 82, y: 62, w: 12, pic: pic('l2-crayon', PICS.crayon), ink: '#ff8fc0', thick: 5 } } as Record<string, { x: number; y: number; w: number; pic: ReactNode; ink: string; thick: number }>,
}

/* ── 7일째: 열고 닫기 (문·창문·상자). 열면 안에 친구가 있다 ── */
export const DOORS = {
  bg: HOME_BG,
  /** open: 열린 그림 (닫힌 것과 같은 틀). 있으면 그 그림으로 바뀌고 친구가 그 안에 보인다. 없으면 닫힌 그림이 옆으로 비켜난다 */
  objs: [
    { id: 'door', name: '문', x: 24, y: 50, w: 22, pic: DOOR, open: pic('l2-door-open', null), inside: PICS.cat },
    { id: 'window', name: '창문', x: 54, y: 36, w: 18, pic: WINDOW, open: pic('l2-window-open', null), inside: PICS.bird },
    { id: 'box', name: '상자', x: 80, y: 60, w: 18, pic: pic('l2-box', ph('box', 2)), open: pic('l2-box-open', null), inside: PICS.ball },
  ],
}

/* ── 8일째(복습): 가구와 그림 도구 여섯 가지 ── */
export const STUDY: FindLook = {
  cls: 'room', bg: HOME_BG,
  things: [
    { id: 'table', w: 'table', name: '탁자', pic: TABLE, size: 20, home: [50, 56] },
    { id: 'chair', w: 'chair', name: '의자', pic: CHAIR, size: 14, home: [78, 60] },
    { id: 'lamp', w: 'lamp', name: '등', pic: LAMP, size: 12, home: [26, 34] },
    { id: 'pencil', w: 'pencil', name: '연필', pic: DESK.tools.pencil.pic, size: 10, home: [14, 62] },
    { id: 'crayon', w: 'crayon', name: '크레용', pic: DESK.tools.crayon.pic, size: 10, home: [30, 66] },
    { id: 'paper', w: 'paper', name: '종이', pic: DESK.paper.pic, size: 11, home: [68, 34] },
  ],
}

/* ── 9·10·11일째: 자리에 놓기 ── 옮기는 것(mover)을 끌어서 자리(spots)에 놓는다 */
export interface PlaceLook { bg: ReactNode; mover: { name: string; pic: ReactNode; w: number; home: [number, number] }; /** 자리: 낱말, 놓이는 곳, 그 자리에 있을 때의 겹침 차례(탁자 아래는 탁자 뒤로) */ spots: { w: string; x: number; y: number; z?: number }[]; deco: Deco[] }
const BALL = pic('l2-ball-small', PICS.ball), BOX = pic('l2-box-open', ph('box', 2)), FRIEND = pic('l2-friend', PICS.friend)
export const SPOTS: PlaceLook = {
  bg: HOME_BG, mover: { name: '공', pic: BALL, w: 9, home: [44, 44] },
  spots: [{ w: 'in', x: 22, y: 58 }, { w: 'on', x: 66, y: 34 }, { w: 'under', x: 66, y: 68, z: 8 }],
  deco: [{ x: 22, y: 62, w: 20, z: 12, pic: BOX }, { x: 66, y: 52, w: 30, z: 10, pic: TABLE }],
}
export const AIR: PlaceLook = {
  bg: YARD_BG, mover: { name: '풍선', pic: pic('l2-balloon', PICS.red), w: 10, home: [40, 48] },
  spots: [{ w: 'up', x: 40, y: 26 }, { w: 'down', x: 40, y: 70 }, { w: 'here', x: 70, y: 52 }],
  deco: [{ x: 84, y: 52, w: 16, z: 10, pic: FRIEND }],
}
export const ALL6: PlaceLook = {
  bg: HOME_BG, mover: { name: '공', pic: BALL, w: 9, home: [50, 50] },
  spots: [{ w: 'in', x: 16, y: 60 }, { w: 'on', x: 40, y: 30 }, { w: 'under', x: 40, y: 68, z: 8 }, { w: 'up', x: 64, y: 26 }, { w: 'down', x: 64, y: 70 }, { w: 'here', x: 80, y: 50 }],
  deco: [{ x: 16, y: 64, w: 17, z: 12, pic: BOX }, { x: 40, y: 50, w: 24, z: 10, pic: TABLE }, { x: 91, y: 50, w: 13, z: 10, pic: FRIEND }],
}

/* ── 12일째: 문 앞에 온 사람들 (가족·친구·선생님). 듣고 찾으면 집 안(dest)으로 들어온다 ── */
export const PEOPLE: FindLook = {
  cls: 'room', bg: wall('l2-porch-bg', '#fdeee4', '#f3d9c0'), deco: [{ x: 12, y: 46, w: 16, z: 5, pic: DOOR }],
  things: [
    { id: 'family', w: 'family', name: '가족', pic: pic('l2-family', PICS.family), size: 16, home: [30, 60], dest: [58, 40] },
    { id: 'friend', w: 'friend', name: '친구', pic: FRIEND, size: 14, home: [18, 68], dest: [74, 58] },
    { id: 'teacher', w: 'teacher', name: '선생님', pic: pic('l2-teacher', PICS.teacher), size: 14, home: [42, 68], dest: [88, 42] },
  ],
}

/* ── 13일째: 인형 얼굴 셋 (웃는·시무룩한·졸린). 동물이 아니라 인형 얼굴로만 보여 준다. 졸린 인형은 침대로 간다 ── */
export const FACES: FindLook = {
  cls: 'room', bg: HOME_BG, deco: [{ x: 82, y: 58, w: 24, z: 5, pic: BED }],
  things: [
    { id: 'happy', w: 'happy', name: '웃는 인형', pic: pic('l2-happy', PICS.happy), size: 16, home: [22, 50] },
    { id: 'sad', w: 'sad', name: '시무룩한 인형', pic: pic('l2-sad', PICS.sad), size: 16, home: [42, 56] },
    { id: 'sleepy', w: 'sleepy', name: '졸린 인형', pic: pic('l2-sleepy', PICS.sleepy), size: 16, home: [60, 46], dest: [82, 50], destSize: 13 },
  ],
}

/* ── 14일째: 내 인형의 집. 가구를 눌러 방에 놓고 끌어서 옮긴다 ── */
export const MYHOME = {
  bg: HOME_BG,
  /** 놓을 수 있는 것: 낱말, 처음 놓이는 자리, 크기 */
  items: [
    { w: 'door', x: 16, y: 48, size: 18, pic: DOOR }, { w: 'window', x: 44, y: 32, size: 16, pic: WINDOW }, { w: 'bed', x: 80, y: 54, size: 22, pic: BED },
    { w: 'table', x: 50, y: 58, size: 20, pic: TABLE }, { w: 'chair', x: 32, y: 62, size: 13, pic: CHAIR }, { w: 'lamp', x: 66, y: 34, size: 12, pic: LAMP },
  ],
}
