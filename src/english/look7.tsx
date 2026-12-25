// 6단계 "내가 만드는 마을"(L06) 장면의 생김새: 그림과 자리만 여기 모은다. 놀이 차례는 Days6.tsx 에 있다.
// 건물·나무·화살표·크기 낱말 19개는 pics.tsx 에 직접 그렸다. 나머지(놀이터·공원·자리 말 11개)는 낱말을 적은 동그라미로 나온다.
// src/english/word/낱말.webp 를 넣으면 저절로 바뀐다. 장면에만 나오는 그림은 src/english/scene/ 에 넣는다:
//  l6-yard-bg · l6-room-bg (배경. 없으면 2단계의 마당·집), l6-낱말 (장면에서만 다르게 보일 낱말 그림)
// 자리 x·y 는 4:3 판(.slay2) 안의 퍼센트, 크기는 판 가로의 퍼센트. 휴대폰 가로에서는 누르는 것을 세로 24~72% 안에 둔다.
// 물건은 허공에 흩어 두지 않는다: 건물과 나무는 풀밭에 서 있고, 복습 날의 장난감은 선반 위에 놓는다.
import type { ReactNode } from 'react'
import { artSrc } from './kit'
import { PICS, ph } from './pics'
import type { Deco, FThing, FindLook } from './look2'
import { grid, pic, wall, type PlaceLook } from './look3'
import { RACK_AT, ROW, TOP, on } from './look4'

const YARD = wall(artSrc('l6-yard-bg') ? 'l6-yard-bg' : 'l2-yard-bg', '#dff1fc', '#cfe9c0'), ROOM = wall(artSrc('l6-room-bg') ? 'l6-room-bg' : 'l2-home-bg', '#fdeee4', '#f3d9c0')
const item = (w: string) => pic('l6-' + w, PICS[w])
const NAME: Record<string, string> = { house: '집', castle: '성', tower: '탑', wall: '벽', roof: '지붕', gate: '문', block: '블록', bridge: '다리', stairs: '계단', playground: '놀이터', slide: '미끄럼틀', swing: '그네', park: '공원', garden: '정원', path: '길', tree: '나무', grass: '풀', leaf: '나뭇잎', left: '왼쪽', right: '오른쪽', straight: '앞으로', beside: '옆', behind: '뒤', between: '사이', near: '가까이', far: '멀리', over: '위로', tall: '높은 탑', wide: '넓은 길', narrow: '좁은 길' }
const thing = (w: string, home: [number, number], size: number, more: Partial<FThing> = {}): FThing => ({ id: w, w, name: NAME[w], pic: item(w), size, home, ...more })
const svg = (vb: string, kids: ReactNode) => <svg viewBox={vb} style={{ display: 'block', width: '100%' }}>{kids}</svg>
/** 복습 날: 장난감 선반 두 줄에 늘어놓는다 (물어볼 다섯만 보인다) */
const shelf = (ws: string[], xs: number[], size: number): FindLook => { const at = grid(xs, ROW); return { cls: 'room', bg: ROOM, deco: [RACK_AT], things: ws.map((w, k) => thing(w, [at[k][0], on(w, at[k][1], size)], size)) } }

/* ── 3일째: 블록, 냇물 위의 다리, 계단 ── */
const POND = svg('0 0 200 60', <><ellipse cx="100" cy="30" rx="98" ry="28" fill="#a9dcf2" /><ellipse cx="100" cy="27" rx="84" ry="20" fill="#cdeefb" /></>)
/* 친구를 끌어 블록 위에 서고, 냇물 위 다리를 건너고, 계단을 오른다 (자리에 놓기 틀). 친구는 그 위에 올라선다 */
export const LINK: PlaceLook = {
  bg: YARD, mover: { name: '친구', pic: pic('l6-friend', PICS.friend), w: 9, home: [8, 72] },
  spots: [{ w: 'block', x: 20, y: 55, z: 8 }, { w: 'bridge', x: 50, y: 56, z: 8 }, { w: 'stairs', x: 84, y: 49, z: 8 }],
  deco: [{ x: 50, y: 71, w: 36, z: 2, pic: POND }, { x: 20, y: 62, w: 15, z: 3, pic: item('block') }, { x: 50, y: 61, w: 24, z: 3, pic: item('bridge') }, { x: 80, y: 60, w: 17, z: 3, pic: item('stairs') }],
}
export const REVIEW1 = shelf(['house', 'castle', 'tower', 'wall', 'roof', 'gate', 'block', 'bridge', 'stairs'], [14, 32, 50, 68, 86], 13)
/* ── 5일째: 놀이터 ── */
export const REVIEW2 = shelf(['playground', 'slide', 'swing', 'park', 'garden', 'path', 'tree', 'grass', 'leaf'], [14, 32, 50, 68, 86], 13)
/* ── 9일째: 갈림길에서 강아지를 왼쪽·오른쪽·앞으로 보낸다 (자리에 놓기 틀) ── */
const ROADS = svg('0 0 100 75', <><rect x="42" y="20" width="16" height="55" rx="5" fill="#f1dcb8" /><rect x="6" y="33" width="88" height="13" rx="6" fill="#f1dcb8" /><path d="M50 26v44M12 39.5h76" stroke="#fff" strokeWidth="1.2" strokeDasharray="4 4" strokeLinecap="round" /></>)
const DOG = pic('l6-dog', PICS.dog)
export const TURN: PlaceLook = {
  bg: YARD, mover: { name: '강아지', pic: DOG, w: 10, home: [50, 70] },
  spots: [{ w: 'left', x: 15, y: 52 }, { w: 'right', x: 85, y: 52 }, { w: 'straight', x: 50, y: 32 }],
  deco: [{ x: 50, y: 50, w: 100, z: 2, pic: ROADS }],
}
/* ── 10일째: 강아지를 나무 옆·뒤·사이에 놓는다 ── */
const TREE = item('tree')
export const WHERE: PlaceLook = {
  bg: YARD, mover: { name: '강아지', pic: DOG, w: 10, home: [8, 69] },
  spots: [{ w: 'beside', x: 34, y: 63 }, { w: 'behind', x: 52, y: 59, z: 8 }, { w: 'between', x: 81, y: 63 }],
  deco: [{ x: 21, y: 50, w: 20, z: 10, pic: TREE }, { x: 52, y: 50, w: 20, z: 10, pic: TREE }, { x: 71, y: 51, w: 17, z: 10, pic: TREE }, { x: 91, y: 51, w: 17, z: 10, pic: TREE }],
}
export const REVIEW3 = shelf(['left', 'right', 'straight', 'beside', 'behind', 'between'], [20, 50, 80], 14)
/* ── 12일째: 새를 집 가까이·멀리·위로 보낸다. 집 옆에는 나무가 서 있다 ── */
export const REACH: PlaceLook = {
  bg: YARD, mover: { name: '새', pic: pic('l6-bird', PICS.bird), w: 10, home: [68, 42] },
  spots: [{ w: 'near', x: 59, y: 64 }, { w: 'far', x: 90, y: 64 }, { w: 'over', x: 26, y: 28 }],
  deco: [{ x: 26, y: 54, w: 26, z: 10, pic: item('house') }, { x: 45, y: 54, w: 14, z: 10, pic: TREE }],
}
/* ── 13일째: 높은 탑, 넓은 길, 좁은 길 ── */
export const SIZES: FindLook = { cls: 'room', bg: YARD, things: [thing('tall', [22, 52], 24), thing('wide', [52, 62], 20), thing('narrow', [80, 62], 16)] }
/* ── 14일째: 내 블록 마을. 풀밭에 건물과 놀이기구를 세운다 (집 꾸미기 틀) ── */
export const MAP = {
  bg: YARD, deco: [] as Deco[],
  items: ['castle', 'house', 'tower', 'bridge', 'slide', 'tree'].map((w, k) => ({ w, x: 10 + k * 14.6, y: 60, size: 13, pic: item(w) })),
}
/** 친구를 끌어 풀밭 안쪽(경계 64보다 아래)에 선 세 곳으로 데려가는 마당 */
function goTo(ws: string[], size: number): PlaceLook {
  return { bg: YARD, mover: { name: '친구', pic: pic('l6-friend', PICS.friend), w: 10, home: [33, 72] },
    spots: ws.map((w, k) => ({ w, x: 17 + k * 33, y: 65 })), deco: ws.map((w, k) => ({ x: 17 + k * 33, y: on(w, 70, size), w: size, z: 3, pic: item(w) })) }
}
/* ── 5일째: 친구를 끌어 미끄럼틀·놀이터·그네로 데려간다 (자리에 놓기 틀). 모두 풀밭 안쪽에 있다 ── */
export const PLAY = goTo(['slide', 'playground', 'swing'], 20)
/* ── 1일째: 친구를 끌어 집·성·탑으로 데려간다 (자리에 놓기 틀) ── */
export const TOWN = goTo(['house', 'castle', 'tower'], 21)
/* ── 6일째: 친구를 끌어 공원·정원·길로 데려간다 (자리에 놓기 틀) ── */
export const SPACE = goTo(['park', 'garden', 'path'], 20)

/* ── 2일째: 벽·지붕·문 카드를 골라 풀밭의 빈 땅을 문지르면 차례로 지어진다 (문질러 하기 틀). 한 번 지은 것은 그대로 남는다 ── */
const SIDE_TABLE = pic('l2-table', ph('table', 1))
const LOT = svg('0 0 100 20', <ellipse cx="50" cy="10" rx="48" ry="8" fill="#d9c49a" opacity=".7" />)
/** 빈 땅 위에 차례로 생기는 것들. 칸 안에서 가운데 자리(%)와 폭(%)으로 놓고, order 순서로 겹친다 (뒤의 것이 앞에 그려진다) */
const stack = (part: Record<string, [number, number, number]>, order: string[]) => (did: string[]) => <div style={{ position: 'relative', width: '100%', paddingTop: '80%' }}>
  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>{LOT}</div>
  {order.filter((w) => did.includes(w)).map((w) => <div key={w} style={{ position: 'absolute', left: `${part[w][0]}%`, top: `${part[w][1]}%`, width: `${part[w][2]}%`, transform: 'translate(-50%,-50%)' }}>{item(w)}</div>)}
</div>
const BUILD = stack({ wall: [36, 66, 56], roof: [36, 35, 64], gate: [82, 72, 30] }, ['wall', 'gate', 'roof'])
export const PARTS = {
  bg: YARD, deco: [{ x: 22, y: 70, w: 40, z: 2, pic: SIDE_TABLE }] as Deco[],
  target: { x: 68, y: 56, w: 42, name: '빈 땅', draw: BUILD },
  tools: (['wall', 'roof', 'gate'] as const).map((w, k) => ({ w, name: NAME[w], x: 10 + k * 12, y: on(w, TOP(70, 40), 11), size: 11, pic: item(w) })),
}
/* ── 7일째: 풀·나무·나뭇잎 카드를 골라 빈 땅을 문지르면 풀이 돋고, 나무가 서고, 나뭇잎이 떨어진다 (문질러 하기 틀). 생긴 것은 남는다 ── */
export const NATURE = { ...PARTS, target: { ...PARTS.target, draw: stack({ grass: [62, 80, 40], tree: [36, 60, 54], leaf: [84, 86, 14] }, ['tree', 'grass', 'leaf']) },
  tools: (['grass', 'tree', 'leaf'] as const).map((w, k) => ({ w, name: NAME[w], x: 10 + k * 12, y: on(w, TOP(70, 40), 11), size: 11, pic: item(w) })) }
