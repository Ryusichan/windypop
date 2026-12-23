// 장면 놀이의 생김새: 그림과 자리만 여기 모은다. 그림을 바꾸거나 자리를 옮길 때는 이 파일(과 english.css)만 고친다.
// 놀이 차례·기록은 Mission.tsx · Show.tsx 에 있고, 여기 값을 바꿔도 달라지지 않는다.
// 자리 x·y 는 장면 상자 안의 퍼센트(물건의 가운데), w 는 장면 가로의 퍼센트. 누르는 물건은 56px 보다 작아지지 않는다(.sthing 의 min-width).
import type { ReactNode } from 'react'
import { art, artSrc, blink } from './kit'

export interface Spot { x: number; y: number; w: number; pic: ReactNode }

/* ── 1일째: 고양이의 피크닉 ── */
// 그림은 scene/picnic-*.webp (받은 그림을 tools 없이 잘라 넣었다. 출처는 docs/소스와라이선스.md).
// 그림은 모두 세로로 긴 편이라 네모 칸의 바닥에 닿는다. 바닥 그림자는 english.css 가 깐다.
export const PICNIC = {
  /** 배경 (하늘·성·초원)과 돗자리. 배경은 넓은 그림(2:1)이고 가운데 4:3 이 예전 그림이다. 넓은 화면에서는 양옆이 더 보인다 */
  bg: <>{art('picnic-bg', 'sbg')}{art('picnic-mat', 'smat')}</>,
  tree: { x: 17, y: 36, w: 32, pic: art('picnic-tree') } as Spot,
  /** 풀숲은 가로로 넓다 (가로 10 : 세로 7). */
  bush: { x: 50, y: 56, w: 25, pic: art('picnic-bush') } as Spot,
  basket: { x: 80, y: 68, w: 16, pic: art('picnic-basket') } as Spot,
  /** 사과: 나무에서 떨어지는 자리(drop), 바구니에 담긴 자리(in), 더 떨어지는 사과들의 자리(more) */
  apple: { w: 9, pic: art('picnic-apple'), drop: [25, 75], in: [80, 63], more: [[19, 81], [26, 76], [33, 81]] } as { w: number; pic: ReactNode; drop: [number, number]; in: [number, number]; more: [number, number][] },
  /** 공: 바구니 뒤에 살짝 숨은 자리(hide), 찾으면 굴러 나오는 자리(out) */
  ball: { w: 10, pic: art('picnic-ball'), hide: [91, 66], out: [66, 77] } as { w: number; pic: ReactNode; hide: [number, number]; out: [number, number] },
  /** 고양이: 풀숲에서 나오는 자리. 앞을 보고 앉은 그림이라 어느 쪽으로 가도 어색하지 않다 */
  cat: { x: 50, y: 71, w: 20, pic: blink('cat') } as Spot,
  /** 아래 낱말 줄과 문장 빈자리에 넣는 그림 (장면 속 그림과 같은 것) */
  words: { apple: art('picnic-apple'), cat: blink('cat'), ball: art('picnic-ball') } as Record<string, ReactNode>,
  /** 눌러지지 않는 꾸밈 (지금은 없다. 꽃은 배경 그림에 있다) */
  deco: [] as Spot[],
  /** 물건을 놓을 수 있는 땅: 위·아래 (y 퍼센트). 아래쪽 낱말 줄에 가리지 않게 */
  ground: [64, 77] as [number, number],
}

/* ── 3일째: 마법 붓 ── */
// 그림은 scene/paint-*.webp (보호자가 준 것). 칠할 그림은 흰 그림 한 장씩이고, 색은 여기서 그 모양대로 입힌다 (명암은 남는다).
const BLANK = '#f6f1ec'
/** 흰 그림 k 를 색 c 로 칠한 것 (100×100 안). c 가 BLANK 면 칠하지 않은 흰 그림 그대로 */
// 색은 그림 자체에 거름(filter)으로 입힌다: 색을 그림의 모양(투명하지 않은 곳)대로 오려서 그림에 곱한다.
// 예전에는 네모(rect)를 가리개(mask)로 오렸는데, 가리개가 안 먹는 기기에서는 그림 둘레 네모까지 칠해졌다.
export const white = (k: string) => (c: string) => { const id = `pf-${k}-${c.replace('#', '')}`; return <>
  {c !== BLANK && <defs><filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feFlood floodColor={c} result="f" /><feComposite in="f" in2="SourceAlpha" operator="in" result="t" /><feBlend in="t" in2="SourceGraphic" mode="multiply" /></filter></defs>}
  <image href={artSrc(`paint-${k}`)} width="100" height="100" filter={c !== BLANK ? `url(#${id})` : undefined} /></> }
export const PAINT = {
  /** 그림방 배경 (가운데에 빈 캔버스). 칠할 그림들과 함께 그림판(.slay) 안에 놓여 같이 커지고 같이 잘린다 */
  bg: art('paint-bg', 'sbg'),
  /** 물감 색 (낱말 id → 색) */
  colors: { red: '#f4576b', blue: '#4f8fe6', yellow: '#ffd43b' } as Record<string, string>,
  /** 아직 안 칠한 그림을 가리키는 값 */
  blank: BLANK,
  /** 물감 통: 첫 통의 x, 통 사이 간격, y, 크기 (장면 상자의 퍼센트), 통 그림 */
  pots: { x: 35, gap: 15, y: 82, w: 13 },
  potPic: { red: art('paint-red'), blue: art('paint-blue'), yellow: art('paint-yellow') } as Record<string, ReactNode>,
  /** 칠할 그림들. 자리는 배경 그림(.slay) 안의 퍼센트: 캔버스는 가로 22~78, 세로 16~68 이고, 세로 화면에서도 보이게 가로 28~72 안에 둔다 */
  shapes: {
    balloon: { x: 34, y: 33, w: 12, name: '풍선', d: white('balloon') },
    flower: { x: 50, y: 43, w: 15, name: '꽃', d: white('flower') },
    star: { x: 66, y: 31, w: 11, name: '별', d: white('star') },
    heart: { x: 66, y: 53, w: 10, name: '하트', d: white('heart') },
    butterfly: { x: 34, y: 54, w: 11, name: '나비', d: white('butterfly') },
  } as Record<string, { x: number; y: number; w: number; name: string; d: (c: string) => ReactNode }>,
}

/* ── 12일째: 동물 공연 (3D) ── */
export const SHOW = {
  /** 커튼 배경 (3D 무대 뒤에 깔린다) */
  bg: art('show-bg', 'sbg'),
  /** 무대에 서는 친구들: [동물 id (pets/PetModel 의 KINDS), 좌우 자리] */
  pets: [['cookie', -1.5], ['nabi', 0], ['somi', 1.5]] as [string, number][],
  /** 카메라 자리와 화각, 무대 바닥의 높이·반지름·색 */
  camera: { at: [0, 1.3, 6.4] as [number, number, number], fov: 30 },
  floor: { y: -0.36, r: 2.7, c: '#dcc6f2' },
}
