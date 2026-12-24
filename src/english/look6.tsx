// 5단계 "패션과 색칠"(L05) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days5.tsx 에 있다.
// 색(물감 얼룩)·모양·길이(리본)는 pics.tsx 에 직접 그렸다. 옷·장신구·그리기 낱말은 그림이 아직 없어 낱말을 적은 동그라미로 나온다.
// src/english/word/낱말.webp 를 넣으면 저절로 바뀐다. 장면에만 나오는 그림은 src/english/scene/ 에 넣는다:
//  l5-room-bg (배경. 없으면 2단계의 집 배경), l5-brush (붓), l5-soft (부드러운 것), l5-낱말 (장면에서만 다르게 보일 낱말 그림)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 옷과 장신구는 탁자·선반 위에, 물감은 작은 상 위에 놓는다. 누구의 차림도 평가하지 않는다.
import type { ReactNode } from 'react'
import { artSrc } from './kit'
import { PICS, ph } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall } from './look3'
import { RACK_AT, ROW, TOP, on } from './look4'

const ROOM = wall(artSrc('l5-room-bg') ? 'l5-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l5-' + w, PICS[w])
const NAME: Record<string, string> = { shirt: '셔츠', skirt: '치마', pants: '바지', socks: '양말', boots: '장화', coat: '외투', crown: '왕관', necklace: '목걸이', earrings: '귀걸이', lipstick: '립스틱', comb: '빗', ribbon: '리본', purple: '보라색', black: '검은색', brown: '갈색', gray: '회색', gold: '금색', silver: '은색', circle: '동그라미', square: '네모', triangle: '세모', star: '별', heart: '하트', flower: '꽃', paint: '칠하기', draw: '그리기', color: '색칠하기', long: '긴 리본', short: '짧은 리본', soft: '부드러운 것' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
const TABLE = pic('l2-table', ph('table', 1))
const svg = (vb: string, kids: ReactNode) => <svg viewBox={vb} style={{ display: 'block', width: '100%', height: '100%' }}>{kids}</svg>
/** 5단계에서 새로 만나는 색 (물감 얼룩 그림과 같은 색) */
export const HUE: Record<string, string> = { purple: '#a779e0', black: '#4a4047', brown: '#a8744f', gray: '#b3b1b6', gold: '#f2c230', silver: '#dfe5ec' }

/** 그림이 칸 가운데에만 있는 낱말(리본): 가운데에서 그림 바닥까지가 크기의 몇 배인가 (탁자에 닿게 놓으려고) */
const LOW: Record<string, number> = { long: 0.2, short: 0.2 }
/** 긴 탁자 위에 셋을 나란히 (윗면 높이 51.7 쯤) */
const counter = (ws: string[], size = 15): FindLook => ({ cls: 'room', bg: ROOM, deco: [{ x: 50, y: 72, w: 70, z: 3, pic: TABLE }], things: ws.map((w, k) => thing(w, [28 + k * 22, LOW[w] ? TOP(72, 70) - LOW[w] * size : on(w, TOP(72, 70), size)], size)) })
/** 왼쪽 작은 상 위에 나란히 있다가, 고르면 오른쪽 큰 탁자 위로 간다 */
const move = (ws: string[]): FindLook => ({
  cls: 'room', bg: ROOM, deco: [{ x: 21, y: 66, w: 36, z: 4, pic: TABLE }, { x: 70, y: 62, w: 44, z: 5, pic: TABLE }],
  things: ws.map((w, k) => thing(w, [10 + k * 11, on(w, TOP(66, 36), 11)], 11, { dest: [56 + k * 14, on(w, TOP(62, 44), 13)], destSize: 13 })),
})
/** 복습 날: 낱말들을 선반 두 줄에 늘어놓는다 (물어볼 다섯만 보인다) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = grid(xs, ROW); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }

/* ── 1일째: 옷 가게 탁자의 셔츠·치마·바지 ── */
export const TOPS = counter(['shirt', 'skirt', 'pants'])
/* ── 2일째: 양말·장화·외투를 골라 큰 탁자에 챙겨 놓는다 ── */
export const SHOES = move(['socks', 'boots', 'coat'])
/* ── 3일째: 왕관·목걸이·귀걸이를 골라 보석 상자에 담는다 ── */
export const JEWEL: FindLook = {
  cls: 'room', bg: ROOM, deco: [{ x: 23, y: 68, w: 40, z: 4, pic: TABLE }, { x: 74, y: 62, w: 30, z: 12, pic: pic('l2-box-open', ph('box', 2)) }, ...(artSrc('l2-box-front') ? [{ x: 74, y: 62, w: 30, z: 16, pic: pic('l2-box-front', null) }] : [])],
  things: ['crown', 'necklace', 'earrings'].map((w, k) => thing(w, [11 + k * 12, on(w, TOP(68, 40), 11)], 11, { dest: [66 + k * 8, 57], destSize: 8, z: 14 })),
}
export const REVIEW1 = shelf(['shirt', 'skirt', 'pants', 'socks', 'boots', 'coat', 'crown', 'necklace', 'earrings'], [14, 32, 50, 68, 86], 13)
/* ── 5일째: 꾸미는 탁자의 립스틱·빗·리본 ── */
export const BEAUTY = counter(['lipstick', 'comb', 'ribbon'])
/* ── 6일째: 물감을 골라 드레스를 문질러 물들인다 (문질러 하기 틀) ── */
const DRESS = (c?: string) => svg('0 0 100 100', <><path d="M50 4v10M50 90v7" stroke="#e9c08e" strokeWidth="4" strokeLinecap="round" /><ellipse cx="50" cy="97" rx="20" ry="3" fill="#e9c08e" /><path d="M36 14h8c2 6 10 6 12 0h8l5 20-9 5 20 51H20l20-51-9-5z" fill={c ?? '#fffdf9'} stroke="#f0dfd3" strokeWidth="2.5" strokeLinejoin="round" /><path d="M40 39h20" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" /></>)
const pots = (ws: string[]) => ws.map((w, k) => ({ w, name: NAME[w], x: 10 + k * 12, y: on(w, TOP(70, 40), 11), size: 11, pic: PICS[w] }))
export const DYE2 = {
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: TABLE }] as Deco[],
  target: { x: 70, y: 50, w: 32, name: '드레스', draw: (did: string[]) => DRESS(HUE[did[did.length - 1]]) },
  tools: pots(['purple', 'black', 'brown']),
}
/* ── 7일째: 물감을 골라 왕관을 문질러 물들인다 ── */
const CROWN = (c?: string) => svg('0 0 100 100', <><ellipse cx="50" cy="84" rx="44" ry="10" fill="#ffc9d8" /><path d="M18 74 12 34l20 16 18-26 18 26 20-16-6 40z" fill={c ?? '#fffdf9'} stroke="#f0dfd3" strokeWidth="2.5" strokeLinejoin="round" />{[[12, 32], [50, 22], [88, 32]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#ff8fa3" />)}<path d="M22 66h56" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6" /></>)
export const SHINE = {
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: TABLE }, { x: 70, y: 78, w: 44, z: 2, pic: TABLE }] as Deco[],
  target: { x: 70, y: 46, w: 28, name: '왕관', draw: (did: string[]) => CROWN(HUE[did[did.length - 1]]) },
  tools: pots(['gray', 'gold', 'silver']),
}
export const REVIEW2 = shelf(['lipstick', 'comb', 'ribbon', 'purple', 'black', 'brown', 'gray', 'gold', 'silver'], [14, 32, 50, 68, 86], 13)
/* ── 9일째: 탁자 위의 모양 블록 ── */
export const SHAPES = counter(['circle', 'square', 'triangle'])
/* ── 10일째: 별·하트·꽃을 골라 종이에 붙인다 ── */
const SHEET = svg('0 0 100 80', <><rect x="3" y="5" width="94" height="72" rx="6" fill="#e9d6ca" /><rect x="3" y="2" width="94" height="72" rx="6" fill="#fffdf9" /></>)
export const STICK: FindLook = {
  cls: 'room', bg: ROOM, deco: [{ x: 21, y: 66, w: 36, z: 4, pic: TABLE }, { x: 72, y: 76, w: 48, z: 4, pic: TABLE }, { x: 72, y: 46, w: 34, z: 5, pic: SHEET }],
  things: ['star', 'heart', 'flower'].map((w, k) => thing(w, [10 + k * 11, on(w, TOP(66, 36), 11)], 11, { dest: [63 + k * 9, k === 1 ? 51 : 43], destSize: 9, z: 60 })),
}
export const REVIEW3 = shelf(['circle', 'square', 'triangle', 'star', 'heart', 'flower'], [20, 50, 80], 14)
/* ── 12일째: 연필로 별을 그리고(draw), 크레용으로 색칠하고(color), 붓으로 하늘을 칠한다(paint) ── */
const STAR = 'M50 22l8 17 18 3-13 13 3 18-16-9-16 9 3-18-13-13 18-3z'
const PAPER = (did: string[]) => svg('0 0 100 80', <><rect x="3" y="5" width="94" height="73" rx="6" fill="#e9d6ca" /><rect x="3" y="2" width="94" height="73" rx="6" fill={did.includes('paint') ? '#cdeefb' : '#fffdf9'} />
  <g transform="translate(0 -6)">{did.includes('color') && <path d={STAR} fill="#ffd166" stroke="#ffd166" strokeWidth="3" strokeLinejoin="round" />}{did.includes('draw') && <path d={STAR} fill="none" stroke="#8a6a6a" strokeWidth="2.5" strokeLinejoin="round" />}</g></>)
export const ART = {
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: TABLE }, { x: 70, y: 80, w: 50, z: 2, pic: TABLE }] as Deco[],
  target: { x: 70, y: 46, w: 36, name: '종이', draw: PAPER },
  tools: [
    { w: 'draw', name: '연필', pic: pic('l2-pencil', ph('pencil', 0)) },
    { w: 'color', name: '크레용', pic: pic('l2-crayon', ph('crayon', 1)) },
    { w: 'paint', name: '붓', pic: pic('l5-brush', ph('brush', 4)) },
  ].map((t, k) => ({ ...t, x: 10 + k * 12, y: on(t.w, TOP(70, 40), 11), size: 11 })),
}
/* ── 13일째: 긴 리본, 짧은 리본, 부드러운 것이 탁자 위에 있다 ── */
export const FEEL = counter(['long', 'short', 'soft'])
/* ── 14일째: 내 그림 작품. 큰 종이 위에 모양과 장식을 붙인다 (집 꾸미기 틀) ── */
const BOARD = svg('0 0 100 62', <><rect x="2" y="4" width="96" height="56" rx="5" fill="#e9d6ca" /><rect x="2" y="1" width="96" height="56" rx="5" fill="#fffdf9" /></>)
export const WORK = {
  bg: ROOM, deco: [{ x: 47, y: 47, w: 78, z: 3, pic: BOARD }] as Deco[],
  items: [['star', 20, 36], ['heart', 38, 52], ['flower', 56, 36], ['circle', 74, 52], ['crown', 29, 58], ['ribbon', 65, 60]].map(([w, x, y]) => ({ w: w as string, x: x as number, y: y as number, size: 11, pic: item(w as string) })),
}
