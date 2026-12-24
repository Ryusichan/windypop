// 7단계 "정원과 하루"(L07) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days7.tsx 에 있다.
// 하늘·날씨·온도·식물·하루 때 낱말 18개는 pics.tsx 에 직접 그렸다. 나머지 12개(가꾸는 말·하루 일·끼니·날짜)는 낱말을 적은 동그라미로 나온다.
// src/english/word/낱말.webp 를 넣으면 저절로 바뀐다. 장면에만 나오는 그림은 src/english/scene/ 에 넣는다:
//  l7-yard-bg · l7-room-bg (배경. 없으면 2단계의 마당·집), l7-낱말 (장면에서만 다르게 보일 낱말 그림)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 해·달·구름·비·눈·바람만 하늘에 떠 있고, 식물은 풀밭에, 나머지는 선반 위에 놓는다.
import { artSrc } from './kit'
import { PICS } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall } from './look3'
import { RACK_AT, ROW, on } from './look4'

const YARD = wall(artSrc('l7-yard-bg') ? 'l7-yard-bg' : 'l2-yard-bg', '#dff1fc', '#cfe9c0'), ROOM = wall(artSrc('l7-room-bg') ? 'l7-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l7-' + w, PICS[w])
const NAME: Record<string, string> = { sun: '해', moon: '달', cloud: '구름', rain: '비', snow: '눈', wind: '바람', sunny: '맑은 날', rainy: '비 오는 날', cloudy: '흐린 날', hot: '더워', cold: '추워', warm: '따뜻해', seed: '씨앗', root: '뿌리', stem: '줄기', plant: '심기', grow: '자라기', pick: '따기', morning: '아침', afternoon: '낮', night: '밤', wake_up: '일어나기', get_dressed: '옷 입기', go_to_bed: '자러 가기', breakfast: '아침밥', lunch: '점심밥', dinner: '저녁밥', today: '오늘', tomorrow: '내일', yesterday: '어제' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
/** 하늘에 셋이 떠 있다 (해·달·구름·비·눈·바람) */
const sky = (ws: string[], size = 18): FindLook => ({ cls: 'room', bg: YARD, things: ws.map((w, k) => thing(w, [22 + k * 28, 36], size)) })
/** 풀밭에 셋이 나란히 있다 */
const row = (ws: string[], size = 17, y = 61): FindLook => ({ cls: 'room', bg: YARD, things: ws.map((w, k) => thing(w, [22 + k * 28, y], size)) })
/** 선반 두 줄에 늘어놓는다. 셋이면 아랫줄에만 놓는다 (휴대폰 가로에서 문장 칸이 윗줄을 가리기 때문) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = ws.length > 3 ? grid(xs, ROW) : xs.map((x) => [x, ROW[1]]); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }
const THREE = [22, 50, 78], FIVE = [14, 32, 50, 68, 86]

/* ── 1일째: 하늘의 해·구름·달 ── */
export const SKY = sky(['sun', 'cloud', 'moon'])
/* ── 2일째: 비·눈·바람 ── */
export const WEATHER = sky(['rain', 'snow', 'wind'])
/* ── 3일째: 날씨 그림 석 장 ── */
export const DAYSKY = shelf(['sunny', 'rainy', 'cloudy'], THREE, 16)
export const REVIEW1 = shelf(['sun', 'moon', 'cloud', 'rain', 'snow', 'wind', 'sunny', 'rainy', 'cloudy'], FIVE, 13)
/* ── 5일째: 덥고 춥고 따뜻한 것 ── */
export const TEMP = shelf(['hot', 'cold', 'warm'], THREE, 16)
/* ── 6일째: 정원의 씨앗·뿌리·줄기 ── */
export const PLANT = row(['seed', 'root', 'stem'])
/* ── 7일째: 심고, 자라고, 딴다 ── */
export const GARDEN = row(['plant', 'grow', 'pick'])
export const REVIEW2 = shelf(['hot', 'cold', 'warm', 'seed', 'root', 'stem', 'plant', 'grow', 'pick'], FIVE, 13)
/* ── 9일째: 아침·낮·밤 그림 ── */
export const TIME = shelf(['morning', 'afternoon', 'night'], THREE, 16)
/* ── 10일째: 일어나고, 옷 입고, 자러 간다 ── */
export const ROUTINE = shelf(['wake_up', 'get_dressed', 'go_to_bed'], THREE, 16)
export const REVIEW3 = shelf(['morning', 'afternoon', 'night', 'wake_up', 'get_dressed', 'go_to_bed'], [20, 50, 80], 14)
/* ── 12일째: 아침밥·점심밥·저녁밥 ── */
export const MEALS = shelf(['breakfast', 'lunch', 'dinner'], THREE, 16)
/* ── 13일째: 어제·오늘·내일 카드 ── */
export const DATES = shelf(['yesterday', 'today', 'tomorrow'], THREE, 16)
/* ── 14일째: 내 하루 그림. 하늘에는 해·구름·비·달을, 풀밭에는 씨앗과 줄기를 놓는다 (집 꾸미기 틀) ── */
const AT: [string, number, number, number][] = [['sun', 16, 32, 15], ['cloud', 38, 30, 15], ['rain', 60, 31, 15], ['moon', 84, 32, 14], ['seed', 34, 66, 10], ['stem', 66, 62, 13]]
export const MYDAY = {
  bg: YARD, deco: [] as Deco[],
  items: AT.map(([w, x, y, size]) => ({ w, x, y, size, pic: item(w) })),
}
