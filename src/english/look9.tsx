// 8단계 "친구와 행복한 잔치"(L08) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days8.tsx 에 있다.
// 잔치 물건·음악·기분 낱말 12개는 pics.tsx 에 직접 그렸다. 나머지 18개(가족·노래·함께 놀기·좋아하기·돕기·예의·인사)는 낱말을 적은 동그라미로 나온다.
// src/english/word/낱말.webp 를 넣으면 저절로 바뀐다. 장면에만 나오는 그림은 src/english/scene/ 에 넣는다:
//  l8-yard-bg · l8-room-bg (배경. 없으면 2단계의 마당·집), l8-table (잔칫상. 없으면 2단계의 탁자), l8-낱말 (장면에서만 다르게 보일 낱말 그림)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 사람과 몸짓은 풀밭에 서 있고, 나머지는 선반이나 잔칫상 위에 놓는다. 풍선만 떠 있다.
import type { ReactNode } from 'react'
import { artSrc } from './kit'
import { PICS, ph } from './pics'
import type { TalkLook } from './Talk'
import { BELL, type CountLook, type Deco, type FThing, type FindLook } from './look2'
import { grid, pic, wall, type PlaceLook } from './look3'
import { RACK_AT, ROW, TOP, on } from './look4'
import { SKYS, WEATHER, WINDOW } from './look8'

const YARD = wall(artSrc('l8-yard-bg') ? 'l8-yard-bg' : 'l2-yard-bg', '#dff1fc', '#cfe9c0'), ROOM = wall(artSrc('l8-room-bg') ? 'l8-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l8-' + w, PICS[w])
const NAME: Record<string, string> = { aunt: '이모', uncle: '삼촌', cousin: '사촌', birthday: '생일', party: '잔치', gift: '선물', candle: '초', balloon: '풍선', invitation: '초대장', music: '음악', song: '노래', drum: '북', sing: '노래하기', clap: '손뼉 치기', laugh: '웃기', love: '사랑해', like: '좋아해', need: '필요해', tired: '피곤해', excited: '신나', surprised: '깜짝 놀랐어', help: '돕기', share: '나누기', wait: '기다리기', sorry: '미안해', excuse_me: '실례합니다', you_re_welcome: '천만에요', good_morning: '아침 인사', good_afternoon: '낮 인사', good_night: '밤 인사' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
/** 선반 두 줄에 늘어놓는다. 셋이면 아랫줄에만 놓는다 (휴대폰 가로에서 문장 칸이 윗줄을 가리기 때문) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = ws.length > 3 ? grid(xs, ROW) : xs.map((x) => [x, ROW[1]]); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }
const FIVE = [14, 32, 50, 68, 86]

/* ── 1일째: 이모·삼촌·사촌 ── */
/* ── 2일째: 생일 케이크·잔치 고깔·선물 ── */
export const REVIEW1 = shelf(['aunt', 'uncle', 'cousin', 'birthday', 'party', 'gift', 'candle', 'balloon', 'invitation'], FIVE, 13)
/* ── 5일째: 음악·노래·북 ── */
/* ── 문질러 하는 날(6·9일): 낱말 카드는 왼쪽 탁자 위에, 오른쪽 친구를 문지르면 바뀐다 ── */
const SMALL = pic('l2-table', ph('table', 1))
const cards = (ws: string[]) => ws.map((w, k) => ({ w, name: NAME[w], x: 10 + k * 12, y: on(w, TOP(70, 40), 11), size: 11, pic: item(w) }))
/** 그림 위에 음표·반짝이를 얹는다. 그림은 칸 크기에 맞춘다 (span > img 가 칸을 꽉 채운다) */
const over = (base: ReactNode, more: ReactNode) => <div style={{ position: 'relative', width: '100%', height: '100%' }}><span>{base}</span><svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>{more}</svg></div>
const note = (x: number, y: number, c: string) => <g key={x}><path d={`M${x} ${y}v-14l9-3v14`} fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><circle cx={x - 3} cy={y} r="3.6" fill={c} /><circle cx={x + 6} cy={y - 3} r="3.6" fill={c} /></g>
const spark = (x: number, y: number, r: number) => <path key={x} d={`M${x} ${y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .3} ${r * .7}-${r * .3}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z`} fill="#ffd166" />
const heart = (x: number, y: number) => <path key={x} d={`M${x} ${y + 6}c-7-5-9-9-6-12 2-2 5-1 6 1 1-2 4-3 6-1 3 3 1 7-6 12z`} fill="#ff8fa3" />
const FRIEND = pic('l8-friend', PICS.friend)
const JOINS: Record<string, ReactNode> = {
  sing: over(FRIEND, <>{note(14, 30, '#b79cf0')}{note(80, 22, '#7fbde6')}{note(86, 46, '#ff8fa3')}</>),
  clap: over(FRIEND, <>{spark(16, 44, 8)}{spark(84, 44, 8)}{spark(24, 24, 5)}{spark(78, 22, 5)}</>),
  laugh: over(FRIEND, <>{heart(14, 26)}{heart(84, 20)}{heart(88, 50)}{heart(10, 52)}</>),
}
/* ── 6일째: 노래·손뼉·웃음 카드를 골라 친구를 문지르면 친구가 그렇게 한다 (문질러 하기 틀) ── */
export const JOIN = {
  bg: YARD, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: SMALL }] as Deco[],
  target: { x: 70, y: 53.5, w: 24, name: '친구', draw: (did: string[]) => JOINS[did[did.length - 1]] ?? FRIEND },
  tools: cards(['sing', 'clap', 'laugh']),
}
export const REVIEW2 = shelf(['music', 'song', 'drum', 'sing', 'clap', 'laugh', 'love', 'like', 'need'], FIVE, 13)
/* ── 9일째: 기분 카드를 골라 인형 얼굴을 문지르면 그 얼굴이 된다 (문질러 하기 틀) ── */
export const MOOD = {
  bg: ROOM, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: SMALL }, { x: 70, y: 80, w: 44, z: 2, pic: SMALL }] as Deco[],
  target: { x: 70, y: 50, w: 26, name: '인형 얼굴', draw: (did: string[]) => PICS[did[did.length - 1]] ?? PICS.happy },
  tools: cards(['tired', 'excited', 'surprised']),
}
export const REVIEW3 = shelf(['tired', 'excited', 'surprised', 'help', 'share', 'wait'], [20, 50, 80], 14)
/* ── 13일째: 아침·낮·밤 인사 ── */
/* ── 14일째: 생일 잔칫상. 상 위에 케이크·초·선물을 올리고, 풍선을 띄우고, 바닥에 북을 놓는다 (집 꾸미기 틀) ── */
const TABLE = pic(artSrc('l8-table') ? 'l8-table' : 'l2-table', ph('table', 1))
const AT: [string, number, number, number][] = [['candle', 32, 44, 10], ['birthday', 50, 42.5, 13], ['gift', 68, 44, 10], ['balloon', 10, 36, 13], ['drum', 90, 68, 11]]
export const FEAST = {
  bg: ROOM, deco: [{ x: 50, y: 66, w: 64, z: 3, pic: TABLE }] as Deco[],
  items: AT.map(([w, x, y, size]) => ({ w, x, y, size, pic: item(w) })),
}

/* ── 3일째: 탁자 위 케이크에 들리는 수만큼 초를 꽂고 종을 친다 (세어 담기 틀) ──
   초·종·초대장은 탁자 위에 서 있고, 풍선은 탁자 끝에 끈으로 묶여 있다. 휴대폰 가로에서도 보이게 케이크 위 초(높이 32쯤)까지 24 아래로 내렸다 */
const TT = TOP(80, 90), CANDLE = 7
const CAKE = <svg viewBox="0 0 100 45" style={{ display: 'block', width: '100%' }}>
  <ellipse cx="50" cy="41" rx="48" ry="4" fill="#fff" /><rect x="8" y="12" width="84" height="27" rx="8" fill="#f7c6d4" /><rect x="8" y="24" width="84" height="5" fill="#fbe3ea" />
  <path d="M8 18c0-5 4-8 9-8h66c5 0 9 3 9 8 0 4-4 6-7 3-3 4-7 4-10 0-3 4-7 4-10 0-3 4-7 4-10 0-3 4-7 4-10 0-3 4-7 4-10 0-3 4-7 4-10 0-3 4-7 4-10 0-3 3-7 1-7-3z" fill="#fff6ee" />
  {[20, 38, 56, 74].map((x) => <circle key={x} cx={x + 6} cy="33" r="2.4" fill="#ff8fa3" />)}
</svg>
const STRING = <svg viewBox="0 0 20 60" style={{ display: 'block', width: '100%' }}><path d="M10 0c-6 15 6 30 0 45s4 12 0 15" fill="none" stroke="#c9a27a" strokeWidth="1.6" /></svg>
const CAKE_X = 73, CAKE_W = 38, CAKE_H = CAKE_W * 0.45 * 4 / 3, CAKE_Y = Math.round((TT + 1 - CAKE_H / 2) * 10) / 10, CAKE_TOP = CAKE_Y - CAKE_H / 2 + CAKE_H * 0.24
export const CANDLES: CountLook = {
  cls: 'count', bg: ROOM, itemW: CANDLE, item: () => item('candle'),
  pool: [20, 26, 32, 38, 44].map((x) => [x, on('candle', TT, CANDLE)]),
  plate: [61, 67, 73, 79, 85].map((x) => [x, on('candle', CAKE_TOP + 1.5, CANDLE)]),
  bell: { ...BELL, x: 50.5, y: on('bell', TT, 7), w: 7 },
  deco: [
    { x: 50, y: 80, w: 90, z: 2, pic: TABLE },
    { x: CAKE_X, y: CAKE_Y, w: CAKE_W, z: 4, pic: CAKE },
    { x: 13, y: on('invitation', TT, 7), w: 7, z: 3, pic: item('invitation') },
    { x: 95, y: 37, w: 8, z: 3, pic: item('balloon') }, { x: 95, y: 49, w: 2.4, z: 3, pic: STRING },
  ],
}

/* ── 10·12일째: 친구와 말 주고받기 (역할놀이 틀). 친구는 바닥에 서 있고, 건넬 것은 왼쪽 작은 탁자 위나 바닥에 놓여 있다 ── */
const SIDE = TOP(74, 36), BUDDY = { x: 70, y: 57, w: 20, pic: FRIEND }
const onSide = (w: string, x: number, size = 9) => ({ x, y: on(w, SIDE, size), w: size, name: NAME[w] ?? w, pic: item(w) })
export const SHARE: TalkLook = {
  bg: ROOM, friend: BUDDY, deco: [{ x: 24, y: 74, w: 36, z: 2, pic: SMALL }],
  items: { cookie: { ...onSide('cookie', 16), name: '과자', pic: pic('l8-cookie', PICS.cookie) }, ball: { ...onSide('ball', 30), name: '공', pic: pic('l8-ball', PICS.ball) }, book: { x: 52, y: on('book', 71, 8), w: 8, name: '떨어진 책', pic: pic('l8-book', PICS.book) } },
}
export const MANNERS: TalkLook = {
  bg: ROOM, friend: BUDDY, deco: [{ x: 24, y: 74, w: 36, z: 2, pic: SMALL }],
  items: { gift: { ...onSide('gift', 16), name: '선물', pic: item('gift') }, ball: { ...onSide('ball', 30), name: '공', pic: pic('l8-ball', PICS.ball) } },
}
export const HEARTS: TalkLook = {
  bg: ROOM, friend: BUDDY, deco: [{ x: 24, y: 74, w: 36, z: 2, pic: SMALL }],
  items: { cake: { ...onSide('cake', 16, 10), name: '케이크', pic: pic('l8-cake', PICS.cake) }, water: { ...onSide('water', 30), name: '물', pic: pic('l8-water', PICS.water) } },
}
/* ── 13일째: 인사 카드를 골라 창문을 문지르면 그때의 하늘이 된다: 아침 해·한낮 해·밤 달 (문질러 하기 틀. 7단계 창문을 같이 쓴다) ── */
const WHEN: Record<string, string> = { good_morning: 'morning', good_afternoon: 'afternoon', good_night: 'night' }
export const GREET = { ...WEATHER, target: { ...WEATHER.target, draw: (did: string[]) => SKYS[WHEN[did[did.length - 1]]] ?? WINDOW('#bfe6fb', null) }, tools: cards(['good_morning', 'good_afternoon', 'good_night']) }
/* ── 2일째: 친구 생일. 친구를 톡 치고 축하하고, 탁자 위 선물을 건네고, 잔치라고 말한다 (역할놀이 틀). 생일 케이크는 탁자 위 장식 ── */
export const BDAY: TalkLook = {
  bg: ROOM, friend: BUDDY, deco: [{ x: 24, y: 74, w: 36, z: 2, pic: SMALL }, { x: 31, y: on('birthday', SIDE, 10), w: 10, z: 4, pic: item('birthday') }],
  items: { gift: { ...onSide('gift', 15), name: '선물', pic: item('gift') } },
}

/** 친구를 끌어 풀밭에 선 세 사람 곁(왼쪽)으로 데려가 소개하는 마당 */
function meetRow(ws: string[], size: number): PlaceLook {
  return { bg: YARD, mover: { name: '친구', pic: FRIEND, w: 10, home: [30, 73] },
    spots: ws.map((w, k) => ({ w, x: 14 + k * 32, y: 67 })), deco: ws.map((w, k) => ({ x: 24 + k * 32, y: on(w, 71, size), w: size, z: 3, pic: item(w) })) }
}
/* ── 1일째: 친구를 끌어 이모·삼촌·사촌에게 데려가 소개한다 (자리에 놓기 틀) ── */
export const KIN = meetRow(['aunt', 'uncle', 'cousin'], 17)
/* ── 5일째: 북·노래·음악 카드를 골라 풀밭의 친구를 문지르면 북을 치고, 노래하고, 음악이 흐른다 (문질러 하기 틀) ── */
const MUSICS: Record<string, ReactNode> = {
  drum: over(FRIEND, <><ellipse cx="84" cy="80" rx="12" ry="5" fill="#ffd1dc" /><path d="M72 80v10a12 5 0 0 0 24 0V80" fill="#ff8fa3" /><path d="M74 62l8 14M96 60l-8 16" stroke="#c9a27e" strokeWidth="2.600" strokeLinecap="round" /><path d="M70 54l-5-4M98 52l5-4" stroke="#ffd166" strokeWidth="2.400" strokeLinecap="round" /></>),
  song: over(FRIEND, <>{note(14, 30, '#b79cf0')}{note(84, 24, '#ff8fa3')}</>),
  music: over(FRIEND, <><rect x="4" y="62" width="22" height="16" rx="4" fill="#b8e0f6" /><circle cx="11" cy="70" r="4" fill="#7fbde6" /><rect x="17" y="66" width="6" height="2.500" rx="1" fill="#fff" />{note(30, 46, '#7fbde6')}{note(84, 30, '#b79cf0')}{note(90, 56, '#ffd166')}</>),
}
export const MUSIC = { ...JOIN, target: { ...JOIN.target, draw: (did: string[]) => MUSICS[did[did.length - 1]] ?? FRIEND }, tools: cards(['drum', 'song', 'music']) }
