// 7단계 "정원과 하루"(L07) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days7.tsx 에 있다.
// 하늘·날씨·온도·식물·하루 때 낱말 18개는 pics.tsx 에 직접 그렸다. 나머지 12개(가꾸는 말·하루 일·끼니·날짜)는 낱말을 적은 동그라미로 나온다.
// src/english/word/낱말.webp 를 넣으면 저절로 바뀐다. 장면에만 나오는 그림은 src/english/scene/ 에 넣는다:
//  l7-yard-bg · l7-room-bg (배경. 없으면 2단계의 마당·집), l7-낱말 (장면에서만 다르게 보일 낱말 그림)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 해·달·구름·비·눈·바람만 하늘에 떠 있고, 식물은 풀밭에, 나머지는 선반 위에 놓는다.
import type { ReactNode } from 'react'
import { artSrc } from './kit'
import { PICS, ph } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall } from './look3'
import { RACK_AT, ROW, TOP, on } from './look4'
import { orderLook } from './Order'

const YARD = wall(artSrc('l7-yard-bg') ? 'l7-yard-bg' : 'l2-yard-bg', '#dff1fc', '#cfe9c0'), ROOM = wall(artSrc('l7-room-bg') ? 'l7-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l7-' + w, PICS[w])
const NAME: Record<string, string> = { sun: '해', moon: '달', cloud: '구름', rain: '비', snow: '눈', wind: '바람', sunny: '맑은 날', rainy: '비 오는 날', cloudy: '흐린 날', hot: '더워', cold: '추워', warm: '따뜻해', seed: '씨앗', root: '뿌리', stem: '줄기', plant: '심기', grow: '자라기', pick: '따기', morning: '아침', afternoon: '낮', night: '밤', wake_up: '일어나기', get_dressed: '옷 입기', go_to_bed: '자러 가기', breakfast: '아침밥', lunch: '점심밥', dinner: '저녁밥', today: '오늘', tomorrow: '내일', yesterday: '어제' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
/** 선반 두 줄에 늘어놓는다. 셋이면 아랫줄에만 놓는다 (휴대폰 가로에서 문장 칸이 윗줄을 가리기 때문) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = ws.length > 3 ? grid(xs, ROW) : xs.map((x) => [x, ROW[1]]); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }
const THREE = [22, 50, 78], FIVE = [14, 32, 50, 68, 86]

/* ── 문질러 하는 날(2·7·9일)의 탁자와 창문. 낱말 카드는 왼쪽 탁자 위에 놓이고, 오른쪽 창문(화분)을 문지르면 바뀐다 ── */
const TABLE = pic('l2-table', ph('table', 1))
const cards = (ws: string[]) => ws.map((w, k) => ({ w, name: NAME[w], x: 10 + k * 12, y: on(w, TOP(70, 40), 11), size: 11, pic: item(w) }))
const svg = (vb: string, kids: ReactNode) => <svg viewBox={vb} style={{ display: 'block', width: '100%' }}>{kids}</svg>
/** 창문 너머 작은 마을. sky 는 하늘빛, more 는 하늘과 땅 위에 얹을 것 */
export const WINDOW = (sky: string, more: ReactNode, ground = '#bfe5a8') => svg('0 0 100 80', <><rect x="4" y="4" width="92" height="72" rx="8" fill="#fff" /><g clipPath="url(#lwh-win)"><defs><clipPath id="lwh-win"><rect x="10" y="10" width="80" height="60" rx="4" /></clipPath></defs><rect x="10" y="10" width="80" height="60" fill={sky} /><path d="M10 54q40-10 80 0v16H10z" fill={ground} /><rect x="22" y="44" width="16" height="13" rx="2" fill="#ffe2a8" /><path d="M19 46l11-9 11 9z" fill="#f08fae" /><rect x="58" y="40" width="14" height="17" rx="2" fill="#d3e9fb" /><path d="M55 42l10-10 10 10z" fill="#7fbde6" />{more}</g><path d="M50 10v60M10 40h80" stroke="#fff" strokeWidth="4" /><rect x="10" y="10" width="80" height="60" rx="4" fill="none" stroke="#f3dccf" strokeWidth="3" /></>)
const rain = [18, 30, 42, 54, 66, 78].flatMap((x) => [[x, 16], [x + 6, 30]]).map(([x, y]) => <path key={x + '.' + y} d={`M${x} ${y}l-2 6`} stroke="#5fa8e0" strokeWidth="2.4" strokeLinecap="round" />)
const flakes = [[20, 18], [36, 26], [52, 16], [68, 28], [82, 18], [28, 36], [74, 38]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" fill="#fff" />)
const gust = <path d="M14 22h40a6 6 0 1 0-6-6M14 32h56a6 6 0 1 1-6 6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".9" />
export const SKYS: Record<string, ReactNode> = {
  rain: WINDOW('#c5d3e2', <><path d="M30 14a8 8 0 0 1 14-4 7 7 0 0 1 12 6H28z" fill="#eef3f8" />{rain}</>),
  snow: WINDOW('#d8e6f2', flakes, '#fff'),
  wind: WINDOW('#bfe6fb', <>{gust}<path d="M80 50c4-2 6 0 8-2M84 44c3-2 5 0 7-2" stroke="#7fcf9a" strokeWidth="3" strokeLinecap="round" /></>),
  morning: WINDOW('#ffe3c2', <circle cx="50" cy="52" r="9" fill="#ffd166" />),
  afternoon: WINDOW('#a9dcf8', <circle cx="50" cy="22" r="8" fill="#ffd166" />),
  night: WINDOW('#5d6aa8', <><path d="M56 16a8 8 0 1 0 6 12A7 7 0 0 1 56 16z" fill="#ffe08a" />{[[22, 18], [34, 28], [74, 20], [82, 32]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill="#fff" />)}</>, '#7c8bb8'),
}
/* ── 2일째: 날씨 카드를 골라 창문을 문지르면 마을 날씨가 바뀐다 (문질러 하기 틀) ── */
export const WEATHER = {
  // 창문 그림은 오른쪽 탁자 위에 세워 둔다 (탁자 윗면 높이 67 쯤)
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: TABLE }, { x: 70, y: 80, w: 44, z: 2, pic: TABLE }] as Deco[],
  target: { x: 70, y: 46, w: 40, name: '창문', draw: (did: string[]) => SKYS[did[did.length - 1]] ?? WINDOW('#bfe6fb', null) },
  tools: cards(['rain', 'snow', 'wind']),
}
/* ── 3일째: 맑은 날·흐린 날·비 오는 날 카드를 골라 창문을 문지르면 하늘이 바뀐다 (문질러 하기 틀) ── */
const cloud = (x: number, y: number, c: string) => <path key={x} d={`M${x} ${y}a8 8 0 0 1 14-4 7 7 0 0 1 12 6H${x - 2}z`} fill={c} />
const DAYSKYS: Record<string, ReactNode> = {
  sunny: WINDOW('#a9dcf8', <><circle cx="70" cy="24" r="9" fill="#ffd166" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M70 10v-4" stroke="#ffd166" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 70 24)`} />)}</>),
  cloudy: WINDOW('#cfdbe6', <>{cloud(18, 26, '#eef3f8')}{cloud(46, 20, '#f6f8fb')}{cloud(66, 30, '#e4ebf2')}</>),
  rainy: SKYS.rain,
}
export const DAYSKY = { ...WEATHER, target: { ...WEATHER.target, draw: (did: string[]) => DAYSKYS[did[did.length - 1]] ?? WINDOW('#bfe6fb', null) }, tools: cards(['sunny', 'cloudy', 'rainy']) }
/* ── 1일째: 해·구름·달 카드를 골라 창문을 문지르면 하늘에 나온다 (문질러 하기 틀) ── */
const SKY1: Record<string, ReactNode> = {
  sun: WINDOW('#a9dcf8', <circle cx="50" cy="24" r="10" fill="#ffd166" />),
  cloud: WINDOW('#bfe6fb', <>{cloud(30, 26, '#fff')}{cloud(54, 20, '#f6f8fb')}</>),
  moon: WINDOW('#5d6aa8', <path d="M56 14a10 10 0 1 0 8 15A9 9 0 0 1 56 14z" fill="#ffe08a" />, '#7c8bb8'),
}
export const SKY = { ...WEATHER, target: { ...WEATHER.target, draw: (did: string[]) => SKY1[did[did.length - 1]] ?? WINDOW('#bfe6fb', null) }, tools: cards(['sun', 'cloud', 'moon']) }
export const REVIEW1 = shelf(['sun', 'moon', 'cloud', 'rain', 'snow', 'wind', 'sunny', 'rainy', 'cloudy'], FIVE, 13)
/* ── 7일째: 화분에 씨앗을 심고(plant), 물을 주어 키우고(grow), 꽃을 딴다(pick) (문질러 하기 틀) ── */
const POT = (kids: ReactNode) => svg('0 0 100 100', <>{kids}<path d="M26 66h48l-6 28H32z" fill="#f3b48f" /><rect x="22" y="60" width="56" height="10" rx="5" fill="#e89f78" /><ellipse cx="50" cy="61" rx="24" ry="4" fill="#a9744a" /></>)
const BLOOM = <><circle cx="50" cy="16" r="7" fill="#ffd166" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="50" cy="5" rx="6" ry="8" fill="#ff9db5" transform={`rotate(${a} 50 16)`} />)}<circle cx="50" cy="16" r="6" fill="#ffd166" /></>
const STEM = <><path d="M50 60V22" stroke="#63b97f" strokeWidth="5" strokeLinecap="round" /><path d="M50 46c-10 0-16-6-17-14 10 0 16 5 17 14zM50 38c10 0 16-6 17-14-10 0-16 5-17 14z" fill="#8fd6a2" /></>
const POTS: Record<string, ReactNode> = {
  plant: POT(<><path d="M50 60v-8" stroke="#63b97f" strokeWidth="4" strokeLinecap="round" /><path d="M50 53c-6 0-9-3-10-7 6 0 9 3 10 7zM50 53c6 0 9-3 10-7-6 0-9 3-10 7z" fill="#8fd6a2" /></>),
  grow: POT(<>{STEM}{BLOOM}</>),
  pick: POT(<>{STEM}<circle cx="50" cy="21" r="3" fill="#8fd6a2" /><g transform="translate(30 50) rotate(-30) scale(.7)">{BLOOM}</g></>),
}
export const GARDEN = {
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: TABLE }, { x: 70, y: 80, w: 44, z: 2, pic: TABLE }] as Deco[],
  target: { x: 70, y: 52, w: 30, name: '화분', draw: (did: string[]) => POTS[did[did.length - 1]] ?? POT(null) },
  tools: cards(['plant', 'grow', 'pick']),
}
/* ── 6일째: 흙이 보이는 유리병. 씨앗·뿌리·줄기 카드를 골라 문지르면 차례로 생긴다 (문질러 하기 틀). 한 번 생긴 것은 그대로 남는다 ── */
const JAR = (did: string[]) => svg('0 0 100 100', <>
  <rect x="24" y="14" width="52" height="80" rx="10" fill="#eaf6fd" stroke="#cfe6f4" strokeWidth="3" /><rect x="27" y="52" width="46" height="39" rx="7" fill="#b98a62" />
  {did.includes('root') && <path d="M50 66c-2 6-6 10-10 14M50 66c1 7 1 12 0 18M50 66c3 6 7 9 11 12" fill="none" stroke="#f3e2c4" strokeWidth="2.600" strokeLinecap="round" />}
  {did.includes('stem') && <><path d="M50 64V26" stroke="#63b97f" strokeWidth="4.500" strokeLinecap="round" /><path d="M50 40c-9 0-14-5-15-12 9 0 14 4 15 12zM50 34c9 0 14-5 15-12-9 0-14 4-15 12z" fill="#8fd6a2" /></>}
  {did.includes('seed') && <ellipse cx="50" cy="64" rx="6" ry="4.500" fill="#7a4e2e" />}
  <rect x="21" y="10" width="58" height="9" rx="4.500" fill="#f3b48f" /></>)
export const PLANT = {
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: TABLE }, { x: 70, y: 80, w: 44, z: 2, pic: TABLE }] as Deco[],
  target: { x: 70, y: on('jar', TOP(80, 44), 26), w: 26, name: '유리병', draw: JAR },
  tools: cards(['seed', 'root', 'stem']),
}
/* ── 5일째: 더워·따뜻해·추워 카드를 골라 탁자 위 컵을 문지르면 김이 나거나(hot), 포근하게 빛나거나(warm), 얼음이 생긴다(cold) (문질러 하기 틀) ── */
const MUG = (kids: ReactNode) => svg('0 0 100 100', <>{kids}<path d="M24 40h46v34a14 14 0 0 1-14 14H38a14 14 0 0 1-14-14z" fill="#fff" stroke="#f3dccf" strokeWidth="3" /><path d="M70 48h6a10 10 0 0 1 0 20h-6" fill="none" stroke="#f3dccf" strokeWidth="5" /><ellipse cx="47" cy="41" rx="21" ry="4" fill="#f6c9a8" /><circle cx="47" cy="64" r="6" fill="#ffd1dc" /></>)
const ICE = <>{[[36, 36], [52, 33]].map(([x, y]) => <rect key={x} x={x - 6} y={y - 6} width="12" height="12" rx="3" fill="#d6f0ff" stroke="#9fd2f0" strokeWidth="1.500" />)}</>
const MUGS: Record<string, ReactNode> = {
  hot: MUG(<path d="M36 30c-4-6 4-10 0-16M48 30c-4-6 4-10 0-16M60 30c-4-6 4-10 0-16" fill="none" stroke="#f7a1a1" strokeWidth="3.500" strokeLinecap="round" />),
  warm: MUG(<><circle cx="47" cy="60" r="40" fill="#ffe3b3" opacity=".55" /><path d="M42 28c0-6 4-8 5-12M53 28c0-5 3-7 4-10" fill="none" stroke="#ffc98a" strokeWidth="2.500" strokeLinecap="round" /></>),
  cold: MUG(<>{ICE}{[[14, 30], [84, 26], [88, 80]].map(([x, y]) => <path key={x} d={`M${x} ${y - 6}v12M${x - 6} ${y}h12M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8`} stroke="#9fd2f0" strokeWidth="1.800" strokeLinecap="round" />)}</>),
}
export const TEMP = {
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: TABLE }, { x: 70, y: 80, w: 44, z: 2, pic: TABLE }] as Deco[],
  target: { x: 70, y: on('mug', TOP(80, 44), 22), w: 22, name: '컵', draw: (did: string[]) => MUGS[did[did.length - 1]] ?? MUG(null) },
  tools: cards(['hot', 'warm', 'cold']),
}
export const REVIEW2 = shelf(['hot', 'cold', 'warm', 'seed', 'root', 'stem', 'plant', 'grow', 'pick'], FIVE, 13)
/* ── 9일째: 아침·낮·밤 카드를 골라 창문을 문지르면 하늘이 바뀐다 (문질러 하기 틀) ── */
export const TIME = { ...WEATHER, tools: cards(['morning', 'afternoon', 'night']) }
export const REVIEW3 = shelf(['morning', 'afternoon', 'night', 'wake_up', 'get_dressed', 'go_to_bed'], [20, 50, 80], 14)
/* ── 13일째: 어제·오늘·내일 카드 ── */
export const DATES = shelf(['yesterday', 'today', 'tomorrow'], THREE, 16)
/* ── 14일째: 내 하루 그림. 하늘에는 해·구름·비·달을, 풀밭에는 씨앗과 줄기를 놓는다 (집 꾸미기 틀) ── */
const AT: [string, number, number, number][] = [['sun', 16, 32, 15], ['cloud', 38, 30, 15], ['rain', 60, 31, 15], ['moon', 84, 32, 14], ['seed', 34, 66, 10], ['stem', 66, 62, 13]]
export const MYDAY = {
  bg: YARD, deco: [] as Deco[],
  items: AT.map(([w, x, y, size]) => ({ w, x, y, size, pic: item(w) })),
}

/* ── 10·12일째: 이야기판에 하루 차례대로 카드를 끌어다 놓는다 (순서 맞추기 틀) ── */
const DAYW = ['wake_up', 'get_dressed', 'go_to_bed'], MEALW = ['breakfast', 'lunch', 'dinner']
export const DAYORDER = orderLook(ROOM, DAYW, DAYW.map(item))
export const MEALORDER = orderLook(ROOM, MEALW, MEALW.map(item))
