// 2·4~11·13일째 장면 놀이의 생김새: 그림과 자리만 여기 모은다 (1·3·12일은 look.tsx).
// 놀이 차례는 Days.tsx 에 있고, 여기 값을 바꿔도 달라지지 않는다. 자리 x·y 는 장면 상자 안의 퍼센트(물건의 가운데), 크기는 장면 가로의 퍼센트.
// 지금 그림은 임시다: 받아 온 Twemoji(scene/*.svg), 낱말 카드 그림(PICS), 직접 그린 배경. 받은 그림(webp)이 생기면 pic·bg 만 바꿔 끼우면 된다.
import type { ReactNode } from 'react'
import { art } from './kit'
import { PICS } from './pics'
import { PICNIC } from './look'

/** 찾기 놀이의 물건 하나. home: 처음 자리, dest: 영어를 듣고 고르면 옮겨 가는 자리, cover: 그 뒤에 숨어 있는 것(누르면 나온다) */
export interface FThing { id: string; w: string; name: string; pic: ReactNode; size: number; home: [number, number]; dest?: [number, number]; destSize?: number; z?: number; cover?: { id: string; label: string; pic: ReactNode; x: number; y: number; w: number; wide?: boolean } }
export interface Deco { x: number; y: number; w: number; z?: number; pic: ReactNode }
export interface FindLook { cls: string; bg: ReactNode; things: FThing[]; deco?: Deco[] }

const balloon = (c: string) => <svg viewBox="0 0 100 100"><path d="M50 76c-6 8 6 10 0 22" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /><ellipse cx="50" cy="40" rx="29" ry="35" fill={c} /><path d="M44 76h12l-6-9z" fill={c} /><ellipse cx="38" cy="26" rx="6" ry="10" fill="#fff" opacity=".5" transform="rotate(-20 38 26)" /></svg>
const dog = art('dogbody'), rabbit = art('rabbitbody')

/* ── 2일째: 숲속 동물 친구 찾기 (피크닉과 같은 정원) ── */
export const FOREST: FindLook = {
  cls: 'picnic', bg: PICNIC.bg,
  things: [
    { id: 'dog', w: 'dog', name: '강아지', pic: dog, size: 14, home: [88, 70], cover: { id: 'hut', label: '작은 집', pic: art('house'), x: 80, y: 47, w: 20 } },
    { id: 'rabbit', w: 'rabbit', name: '토끼', pic: rabbit, size: 12, home: [45, 68], cover: { id: 'bush', label: '풀숲', pic: PICNIC.bush.pic, x: PICNIC.bush.x, y: PICNIC.bush.y, w: PICNIC.bush.w, wide: true } },
    { id: 'bird', w: 'bird', name: '새', pic: PICS.bird, size: 9, home: [24, 18], z: 40, cover: { id: 'tree', label: '나무', pic: PICNIC.tree.pic, x: PICNIC.tree.x, y: PICNIC.tree.y, w: PICNIC.tree.w } },
  ],
}

/* ── 4일째: 동물 친구 소풍 준비 (첫 아홉 낱말) ── */
export const MEADOW: FindLook = {
  cls: 'picnic', bg: PICNIC.bg, deco: [{ x: PICNIC.tree.x, y: PICNIC.tree.y, w: PICNIC.tree.w, z: 5, pic: PICNIC.tree.pic }],
  things: [
    { id: 'bird', w: 'bird', name: '새', pic: PICS.bird, size: 9, home: [24, 18], z: 40 },
    { id: 'red', w: 'red', name: '빨간 풍선', pic: balloon('#f4576b'), size: 10, home: [42, 30] },
    { id: 'blue', w: 'blue', name: '파란 풍선', pic: balloon('#4f8fe6'), size: 10, home: [56, 24] },
    { id: 'yellow', w: 'yellow', name: '노란 풍선', pic: balloon('#ffd43b'), size: 10, home: [70, 31] },
    { id: 'rabbit', w: 'rabbit', name: '토끼', pic: rabbit, size: 12, home: [36, 62] },
    { id: 'cat', w: 'cat', name: '고양이', pic: PICNIC.cat.pic, size: 16, home: [52, 68] },
    { id: 'dog', w: 'dog', name: '강아지', pic: dog, size: 14, home: [68, 56] },
    { id: 'ball', w: 'ball', name: '공', pic: PICNIC.ball.pic, size: 10, home: [16, 76] },
    { id: 'apple', w: 'apple', name: '사과', pic: PICNIC.apple.pic, size: 9, home: [86, 72] },
  ],
}

/* ── 9·10·11일째: 인형의 방 ── */
const Room = ({ form }: { form?: boolean }) => <svg className="sbg" viewBox="0 0 1000 600" preserveAspectRatio="none"><rect width="1000" height="600" fill="#ffeef2" /><path d="M0 0h1000v400H0z" fill="#ffe3ea" /><path d="M0 400h1000v200H0z" fill="#f3d9c2" /><path d="M0 394h1000v14H0z" fill="#e8c7ab" />
  <rect x="610" y="60" width="150" height="170" rx="20" fill="#cfeeff" /><path d="M685 60v170M610 145h150" stroke="#fff" strokeWidth="10" /><rect x="602" y="52" width="166" height="186" rx="24" fill="none" stroke="#fff" strokeWidth="12" />
  {form ? <><rect x="70" y="150" width="330" height="14" rx="7" fill="#d9a66e" /><path d="M90 164v250M380 164v250" stroke="#d9a66e" strokeWidth="12" strokeLinecap="round" />
    <path d="M660 520h-0" /><ellipse cx="660" cy="540" rx="74" ry="14" fill="#e8c7ab" /><path d="M660 380v160" stroke="#c9a07a" strokeWidth="12" /><path d="M626 200c0-26 68-26 68 0l10 60c12 50 12 84-6 130h-76c-18-46-18-80-6-130z" fill="#fff6ea" stroke="#f0dccb" strokeWidth="5" /><circle cx="660" cy="168" r="14" fill="#e8c7ab" /></>
    : <><rect x="60" y="250" width="320" height="18" rx="9" fill="#d9a66e" /><path d="M84 268v120M356 268v120" stroke="#d9a66e" strokeWidth="14" strokeLinecap="round" /><rect x="640" y="330" width="300" height="20" rx="10" fill="#d9a66e" /><path d="M664 350v150M916 350v150" stroke="#d9a66e" strokeWidth="14" strokeLinecap="round" /></>}
  <ellipse cx="500" cy="520" rx="210" ry="46" fill="#ffd0dc" /><ellipse cx="500" cy="520" rx="160" ry="32" fill="#ffe3ea" /></svg>
export const ROOM: FindLook = {
  cls: 'room', bg: <Room />,
  things: [
    { id: 'book', w: 'book', name: '책', pic: PICS.book, size: 12, home: [22, 33], dest: [41, 78], destSize: 9 },
    { id: 'cup', w: 'cup', name: '컵', pic: PICS.cup, size: 10, home: [79, 50], dest: [60, 79], destSize: 8 },
    { id: 'bag', w: 'bag', name: '가방', pic: PICS.bag, size: 17, home: [50, 64], z: 60 },
  ],
}
const WEAR: FThing[] = [
  { id: 'hat', w: 'hat', name: '모자', pic: PICS.hat, size: 12, home: [13, 38], dest: [66, 22], destSize: 13, z: 62 },
  { id: 'dress', w: 'dress', name: '드레스', pic: PICS.dress, size: 15, home: [29, 44], dest: [66, 50], destSize: 22, z: 61 },
  { id: 'shoe', w: 'shoe', name: '신발', pic: PICS.shoe, size: 11, home: [20, 80], dest: [57, 78], destSize: 10, z: 62 },
]
export const CLOSET: FindLook = { cls: 'room', bg: <Room form />, things: WEAR }
/* 11일째: 가방 챙기고 옷 입히기 (여섯 낱말) */
export const TRIP: FindLook = {
  cls: 'room', bg: <Room form />,
  things: [...WEAR,
    { id: 'bag', w: 'bag', name: '가방', pic: PICS.bag, size: 14, home: [38, 82], z: 60 },
    { id: 'book', w: 'book', name: '책', pic: PICS.book, size: 10, home: [88, 44], dest: [33, 86], destSize: 8 },
    { id: 'cup', w: 'cup', name: '컵', pic: PICS.cup, size: 9, home: [90, 74], dest: [44, 90], destSize: 7 },
  ],
}

/* ── 5일째: 공주님의 파티 옷 (초록·분홍·하양으로 칠하기) ── */
const shine = <ellipse cx="34" cy="28" rx="6" ry="9" fill="#fff" opacity=".5" transform="rotate(-22 34 28)" />
export const DYE = {
  bg: <svg className="sbg" viewBox="0 0 1000 600" preserveAspectRatio="none"><rect width="1000" height="600" fill="#fff1f5" /><rect x="40" y="36" width="920" height="400" rx="40" fill="#ffe3ea" stroke="#ffd0dc" strokeWidth="8" /><path d="M0 480h1000v120H0z" fill="#f3dcc8" /><path d="M0 474h1000v14H0z" fill="#e9cdb4" /></svg>,
  colors: { green: '#57b96a', pink: '#ff8fc0', white: '#ffffff' } as Record<string, string>,
  /** 아직 안 칠한 그림의 색. days.css 의 svg.blank 점선도 이 색을 찾아 그린다 */
  blank: '#f1ece6',
  pots: { x: 36, gap: 14, y: 81, w: 11 },
  potPic: { green: PICS.green, pink: PICS.pink, white: PICS.white } as Record<string, ReactNode>,
  shapes: {
    dress: { x: 50, y: 40, w: 24, name: '드레스', d: (c) => <><path d="M36 12h8c2 6 10 6 12 0h8l4 22-8 4 20 48H12l20-48-8-4z" fill={c} stroke="#e6d6cb" strokeWidth="1.5" strokeLinejoin="round" /><path d="M32 38h36l2 6H30z" fill="#fff" opacity=".6" /></> },
    bow: { x: 22, y: 28, w: 15, name: '리본', d: (c) => <><path d="M50 50 14 26c-6-4-10 0-10 8v32c0 8 4 12 10 8zM50 50l36-24c6-4 10 0 10 8v32c0 8-4 12-10 8z" fill={c} stroke="#e6d6cb" strokeWidth="1.5" strokeLinejoin="round" /><circle cx="50" cy="50" r="11" fill={c} stroke="#e6d6cb" strokeWidth="1.5" /></> },
    flower: { x: 79, y: 28, w: 15, name: '꽃', d: (c) => <>{[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={50 + Math.cos(k * 1.047) * 24} cy={50 + Math.sin(k * 1.047) * 24} r="17" fill={c} stroke="#e6d6cb" strokeWidth="1.5" />)}<circle cx="50" cy="50" r="13" fill="#ffe08a" /></> },
    balloon: { x: 21, y: 60, w: 13, name: '풍선', d: (c) => <><path d="M50 78c-6 8 6 10 0 20" fill="none" stroke="#c9b8ae" strokeWidth="2.5" strokeLinecap="round" /><ellipse cx="50" cy="40" rx="30" ry="36" fill={c} stroke="#e6d6cb" strokeWidth="1.5" /><path d="M44 78h12l-6-9z" fill={c} />{shine}</> },
    heart: { x: 80, y: 58, w: 13, name: '하트', d: (c) => <><path d="M50 86C20 62 10 46 10 32c0-22 28-26 40-8 12-18 40-14 40 8 0 14-10 30-40 54z" fill={c} stroke="#e6d6cb" strokeWidth="1.5" />{shine}</> },
  } as Record<string, { x: number; y: number; w: number; name: string; d: (c: string) => ReactNode }>,
}

/* ── 6·7·8일째: 세어서 담기 ── */
export interface CountLook { cls: string; bg: ReactNode; /** 물건이 놓인 자리들 */ pool: [number, number][]; /** 접시(목표) 위의 자리들 */ plate: [number, number][]; itemW: number; item: (color?: string) => ReactNode; /** 자리마다 물건의 색 (색이 있는 날만) */ colors?: string[]; /** 다 담았다고 알리는 종 */ bell: { x: number; y: number; w: number; pic: ReactNode }; deco?: Deco[] }
const grid = (xs: number[], ys: number[]) => ys.flatMap((y) => xs.map((x) => [x, y] as [number, number]))
const Yard = ({ c = '#fff' }: { c?: string }) => <svg className="sbg" viewBox="0 0 1000 600" preserveAspectRatio="none"><rect width="1000" height="600" fill="#d9f0ff" /><path d="M0 250c220-40 480-30 640 0s240 10 360-10v360H0z" fill="#b9e6b4" />
  <rect x="40" y="200" width="400" height="250" rx="30" fill="#f0c48f" /><rect x="56" y="216" width="368" height="218" rx="22" fill="#fbe2bd" />
  <ellipse cx="720" cy="330" rx="200" ry="120" fill={c} stroke="#f0dccb" strokeWidth="8" /><ellipse cx="720" cy="330" rx="150" ry="84" fill="none" stroke="#f6e7da" strokeWidth="6" /></svg>
const BELL = { x: 90, y: 20, w: 12, pic: art('bell') }
export const SHOP: CountLook = { cls: 'count', bg: <Yard />, pool: grid([12, 24, 36], [44, 62]), plate: grid([62, 72, 82], [48, 62]), itemW: 9, item: () => PICNIC.apple.pic, bell: BELL }
export const SLIDE: CountLook = { cls: 'count', bg: <Yard c="#fff8e2" />, pool: grid([10, 19, 28, 37], [44, 62]), plate: grid([62, 72, 82], [48, 62]), itemW: 8.5, item: () => PICNIC.ball.pic, bell: BELL }
const BALLC: Record<string, string> = { green: '#57b96a', pink: '#ff8fc0', white: '#ffffff' }
const cball = (c = 'pink') => <svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="40" fill={BALLC[c]} stroke="#e6d6cb" strokeWidth="2" /><path d="M14 52c12-14 60-14 72 0" fill="none" stroke="#fff" strokeWidth="6" opacity=".7" /><circle cx="36" cy="36" r="7" fill="#fff" opacity=".7" /></svg>
export const FEST: CountLook = { cls: 'count', bg: <Yard c="#fff8e2" />, pool: grid([10, 19, 28, 37], [38, 52, 66]), plate: grid([62, 72, 82], [48, 62]), itemW: 8, item: cball, colors: ['green', 'green', 'green', 'green', 'pink', 'pink', 'pink', 'pink', 'white', 'white', 'white', 'white'], bell: BELL }

/* ── 13일째: 마을 친구와 인사 ── */
export const GATE = {
  bg: <svg className="sbg" viewBox="0 0 1000 600" preserveAspectRatio="none"><rect width="1000" height="600" fill="#d9f0ff" /><g fill="#fff" opacity=".9"><ellipse cx="260" cy="90" rx="80" ry="26" /><ellipse cx="330" cy="70" rx="50" ry="24" /></g><path d="M0 330c220-40 480-30 640 0s240 10 360-10v280H0z" fill="#b9e6b4" />
    <path d="M300 600c60-120 200-170 420-190l40 40c-150 20-250 60-300 150z" fill="#f3e3c8" /><rect x="800" y="150" width="200" height="300" fill="#ffe3ea" /><path d="M780 160 900 60l120 100z" fill="#ff9db5" /><path d="M860 450V300c0-60 90-60 90 0v150z" fill="#c99468" /><circle cx="932" cy="380" r="7" fill="#ffd166" /></svg>,
  /** 친구: 와 있을 때의 자리(in), 집에 갔을 때의 자리(out, 화면 밖) */
  friend: { pic: rabbit, w: 20, in: [58, 58] as [number, number], out: [118, 58] as [number, number] },
  /** 선물: 친구가 들고 있는 자리(held), 받은 자리(given) */
  gift: { pic: art('gift'), w: 11, held: [44, 66] as [number, number], given: [22, 66] as [number, number] },
}
