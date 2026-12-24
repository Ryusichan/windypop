// 8단계 "친구와 행복한 잔치"(L08) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days8.tsx 에 있다.
// 잔치 물건·음악·기분 낱말 12개는 pics.tsx 에 직접 그렸다. 나머지 18개(가족·노래·함께 놀기·좋아하기·돕기·예의·인사)는 낱말을 적은 동그라미로 나온다.
// src/english/word/낱말.webp 를 넣으면 저절로 바뀐다. 장면에만 나오는 그림은 src/english/scene/ 에 넣는다:
//  l8-yard-bg · l8-room-bg (배경. 없으면 2단계의 마당·집), l8-table (잔칫상. 없으면 2단계의 탁자), l8-낱말 (장면에서만 다르게 보일 낱말 그림)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 사람과 몸짓은 풀밭에 서 있고, 나머지는 선반이나 잔칫상 위에 놓는다. 풍선만 떠 있다.
import { artSrc } from './kit'
import { PICS, ph } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall } from './look3'
import { RACK_AT, ROW, on } from './look4'

const YARD = wall(artSrc('l8-yard-bg') ? 'l8-yard-bg' : 'l2-yard-bg', '#dff1fc', '#cfe9c0'), ROOM = wall(artSrc('l8-room-bg') ? 'l8-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l8-' + w, PICS[w])
const NAME: Record<string, string> = { aunt: '이모', uncle: '삼촌', cousin: '사촌', birthday: '생일', party: '잔치', gift: '선물', candle: '초', balloon: '풍선', invitation: '초대장', music: '음악', song: '노래', drum: '북', sing: '노래하기', clap: '손뼉 치기', laugh: '웃기', love: '사랑해', like: '좋아해', need: '필요해', tired: '피곤해', excited: '신나', surprised: '깜짝 놀랐어', help: '돕기', share: '나누기', wait: '기다리기', sorry: '미안해', excuse_me: '실례합니다', you_re_welcome: '천만에요', good_morning: '아침 인사', good_afternoon: '낮 인사', good_night: '밤 인사' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
/** 풀밭에 셋이 나란히 서 있다 */
const row = (ws: string[], size = 18, y = 60): FindLook => ({ cls: 'room', bg: YARD, things: ws.map((w, k) => thing(w, [22 + k * 28, y], size)) })
/** 선반 두 줄에 늘어놓는다. 셋이면 아랫줄에만 놓는다 (휴대폰 가로에서 문장 칸이 윗줄을 가리기 때문) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = ws.length > 3 ? grid(xs, ROW) : xs.map((x) => [x, ROW[1]]); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }
const THREE = [22, 50, 78], FIVE = [14, 32, 50, 68, 86]

/* ── 1일째: 이모·삼촌·사촌 ── */
export const KIN = row(['aunt', 'uncle', 'cousin'])
/* ── 2일째: 생일 케이크·잔치 고깔·선물 ── */
export const BDAY = shelf(['birthday', 'party', 'gift'], THREE, 16)
/* ── 3일째: 초·풍선·초대장 ── */
export const STUFF = shelf(['candle', 'balloon', 'invitation'], THREE, 16)
export const REVIEW1 = shelf(['aunt', 'uncle', 'cousin', 'birthday', 'party', 'gift', 'candle', 'balloon', 'invitation'], FIVE, 13)
/* ── 5일째: 음악·노래·북 ── */
export const MUSIC = shelf(['music', 'song', 'drum'], THREE, 16)
/* ── 6일째: 노래하고, 손뼉 치고, 웃는다 ── */
export const JOIN = row(['sing', 'clap', 'laugh'])
/* ── 7일째: 사랑해·좋아해·필요해 ── */
export const HEART = shelf(['love', 'like', 'need'], THREE, 16)
export const REVIEW2 = shelf(['music', 'song', 'drum', 'sing', 'clap', 'laugh', 'love', 'like', 'need'], FIVE, 13)
/* ── 9일째: 기분 얼굴 셋 ── */
export const MOOD = shelf(['tired', 'excited', 'surprised'], THREE, 16)
/* ── 10일째: 돕고, 나누고, 기다린다 ── */
export const KIND = row(['help', 'share', 'wait'])
export const REVIEW3 = shelf(['tired', 'excited', 'surprised', 'help', 'share', 'wait'], [20, 50, 80], 14)
/* ── 12일째: 미안해·실례합니다·천만에요 ── */
export const MANNER = shelf(['sorry', 'excuse_me', 'you_re_welcome'], THREE, 16)
/* ── 13일째: 아침·낮·밤 인사 ── */
export const GREET = shelf(['good_morning', 'good_afternoon', 'good_night'], THREE, 16)
/* ── 14일째: 생일 잔칫상. 상 위에 케이크·초·선물을 올리고, 풍선을 띄우고, 바닥에 북을 놓는다 (집 꾸미기 틀) ── */
const TABLE = pic(artSrc('l8-table') ? 'l8-table' : 'l2-table', ph('table', 1))
const AT: [string, number, number, number][] = [['candle', 32, 44, 10], ['birthday', 50, 42.5, 13], ['gift', 68, 44, 10], ['balloon', 10, 36, 13], ['drum', 90, 68, 11]]
export const FEAST = {
  bg: ROOM, deco: [{ x: 50, y: 66, w: 64, z: 3, pic: TABLE }] as Deco[],
  items: AT.map(([w, x, y, size]) => ({ w, x, y, size, pic: item(w) })),
}
