// 장면 놀이의 생김새: 그림과 자리만 여기 모은다. 그림을 바꾸거나 자리를 옮길 때는 이 파일(과 english.css)만 고친다.
// 놀이 차례·기록은 Mission.tsx · Show.tsx 에 있고, 여기 값을 바꿔도 달라지지 않는다.
// 자리 x·y 는 장면 상자 안의 퍼센트(물건의 가운데), w 는 장면 가로의 퍼센트. 누르는 물건은 56px 보다 작아지지 않는다(.sthing 의 min-width).
import type { ReactNode } from 'react'
import { art } from './kit'
import { PICS } from './pics'

export interface Spot { x: number; y: number; w: number; pic: ReactNode }

/* ── 1일째: 고양이의 피크닉 ── */
const Bush = () => <svg viewBox="0 0 100 70"><circle cx="24" cy="44" r="22" fill="#69c088" /><circle cx="76" cy="44" r="22" fill="#69c088" /><circle cx="50" cy="32" r="28" fill="#7fcf9a" /><circle cx="34" cy="50" r="18" fill="#7fcf9a" /><circle cx="68" cy="52" r="17" fill="#8fd9a8" /><circle cx="42" cy="26" r="5" fill="#ffb3c7" /><circle cx="66" cy="34" r="4" fill="#fff" /></svg>
export const PICNIC = {
  /** 배경 (하늘·언덕·돗자리). 해는 찌그러지지 않게 따로 둔다 (.ssun) */
  bg: <><svg className="sbg" viewBox="0 0 1000 600" preserveAspectRatio="none"><defs><linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe6fb" /><stop offset="1" stopColor="#f3fbff" /></linearGradient></defs>
    <rect width="1000" height="600" fill="url(#psky)" /><g fill="#fff" opacity=".9"><ellipse cx="420" cy="90" rx="70" ry="24" /><ellipse cx="470" cy="72" rx="46" ry="24" /><ellipse cx="640" cy="150" rx="54" ry="18" /></g>
    <ellipse cx="300" cy="400" rx="460" ry="130" fill="#c9ecc0" /><ellipse cx="820" cy="410" rx="380" ry="110" fill="#b9e6b4" /><path d="M0 350c200-36 420-20 560 4s300 10 440-14v260H0z" fill="#a4dc9c" />
    <g transform="rotate(-4 800 492)"><rect x="640" y="440" width="320" height="110" rx="26" fill="#ffe3ea" /><path d="M704 440v110M768 440v110M832 440v110M896 440v110M640 477h320M640 514h320" stroke="#ffc2d1" strokeWidth="10" /></g></svg><div className="ssun" /></>,
  tree: { x: 17, y: 36, w: 30, pic: art('tree') } as Spot,
  /** 풀숲은 가로로 넓다 (가로 10 : 세로 7) */
  bush: { x: 52, y: 58, w: 24, pic: <Bush /> } as Spot,
  basket: { x: 80, y: 70, w: 14, pic: art('basket') } as Spot,
  /** 사과: 나무에서 떨어지는 자리(drop), 바구니에 담긴 자리(in), 더 떨어지는 사과들의 자리(more) */
  apple: { w: 9, pic: PICS.apple, drop: [25, 75], in: [80, 62], more: [[19, 81], [26, 76], [33, 81]] } as { w: number; pic: ReactNode; drop: [number, number]; in: [number, number]; more: [number, number][] },
  /** 공: 꽃 뒤에 숨은 자리(hide), 찾으면 굴러 나오는 자리(out) */
  ball: { w: 9, pic: PICS.ball, hide: [90, 62], out: [68, 77] } as { w: number; pic: ReactNode; hide: [number, number]; out: [number, number] },
  /** 고양이: 풀숲에서 나오는 자리. 그림은 왼쪽을 보고 있어야 한다 (오른쪽으로 갈 때 뒤집는다) */
  cat: { x: 50, y: 78, w: 15, pic: art('catbody') } as Spot,
  /** 눌러지지 않는 꾸밈 (공을 가리는 꽃 등) */
  deco: [{ x: 86, y: 60, w: 7, pic: art('tulip') }, { x: 93, y: 63, w: 7, pic: art('tulip') }, { x: 8, y: 88, w: 5, pic: art('blossom') }] as Spot[],
  /** 물건을 놓을 수 있는 땅: 위·아래 (y 퍼센트). 아래쪽 낱말 줄에 가리지 않게 */
  ground: [64, 77] as [number, number],
}

/* ── 3일째: 마법 붓 ── */
const shine = <ellipse cx="38" cy="26" rx="6" ry="10" fill="#fff" opacity=".5" transform="rotate(-20 38 26)" />
export const PAINT = {
  bg: <svg className="sbg" viewBox="0 0 1000 600" preserveAspectRatio="none"><rect width="1000" height="600" fill="#fff8ef" /><rect x="40" y="36" width="920" height="420" rx="40" fill="#fff" stroke="#f3e3d6" strokeWidth="8" /><path d="M0 500h1000v100H0z" fill="#f3dcc8" /><path d="M0 494h1000v14H0z" fill="#e9cdb4" /></svg>,
  /** 물감 색 (낱말 id → 색) */
  colors: { red: '#f4576b', blue: '#4f8fe6', yellow: '#ffd43b' } as Record<string, string>,
  /** 아직 안 칠한 그림의 색. english.css 의 svg.blank 점선도 이 색을 찾아 그린다 */
  blank: '#f6f1ec',
  /** 물감 통: 첫 통의 x, 통 사이 간격, y, 크기 */
  pots: { x: 36, gap: 14, y: 83, w: 11 },
  /** 칠할 그림들. d(c) 는 100×100 안에 색 c 로 그린 그림 */
  shapes: {
    balloon: { x: 24, y: 34, w: 17, name: '풍선', d: (c) => <><path d="M50 78c-6 8 6 10 0 20" fill="none" stroke="#c9b8ae" strokeWidth="2.5" strokeLinecap="round" /><ellipse cx="50" cy="40" rx="30" ry="36" fill={c} /><path d="M44 78h12l-6-9z" fill={c} />{shine}</> },
    flower: { x: 50, y: 50, w: 19, name: '꽃', d: (c) => <><path d="M50 58v40" stroke="#7fcf9a" strokeWidth="6" strokeLinecap="round" /><path d="M50 86c-14-2-18-12-18-12 12-2 18 4 18 12z" fill="#7fcf9a" />{[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={50 + Math.cos(k * 1.047) * 20} cy={38 + Math.sin(k * 1.047) * 20} r="14" fill={c} />)}<circle cx="50" cy="38" r="11" fill="#fff6d6" /></> },
    star: { x: 77, y: 25, w: 16, name: '별', d: (c) => <path d="M50 10l11 26 28 3-21 19 6 28-24-14-24 14 6-28-21-19 28-3z" fill={c} stroke={c} strokeWidth="8" strokeLinejoin="round" /> },
    heart: { x: 85, y: 58, w: 14, name: '하트', d: (c) => <><path d="M50 86C20 62 10 46 10 32c0-22 28-26 40-8 12-18 40-14 40 8 0 14-10 30-40 54z" fill={c} /><ellipse cx="30" cy="32" rx="6" ry="9" fill="#fff" opacity=".5" transform="rotate(-24 30 32)" /></> },
    butterfly: { x: 15, y: 60, w: 15, name: '나비', d: (c) => <><path d="M46 24c-4-8-8-10-12-10M54 24c4-8 8-10 12-10" fill="none" stroke="#b79a8a" strokeWidth="3" strokeLinecap="round" /><ellipse cx="29" cy="38" rx="20" ry="23" fill={c} /><ellipse cx="71" cy="38" rx="20" ry="23" fill={c} /><ellipse cx="33" cy="70" rx="14" ry="15" fill={c} /><ellipse cx="67" cy="70" rx="14" ry="15" fill={c} /><rect x="46" y="24" width="8" height="56" rx="4" fill="#b79a8a" /></> },
  } as Record<string, { x: number; y: number; w: number; name: string; d: (c: string) => ReactNode }>,
}

/* ── 12일째: 동물 공연 (3D) ── */
export const SHOW = {
  /** 커튼 배경 (3D 무대 뒤에 깔린다) */
  bg: <svg className="sbg" viewBox="0 0 1000 600" preserveAspectRatio="none"><rect width="1000" height="600" fill="#fff3ea" /><rect x="110" y="0" width="780" height="440" fill="#f9b4c8" />
    <path d="M230 0v440M350 0v440M470 0v440M590 0v440M710 0v440M830 0v440" stroke="#f3a1b9" strokeWidth="26" opacity=".55" />
    <path d="M110 0h150c0 170-50 290-150 360z" fill="#ee8fab" /><path d="M890 0H740c0 170 50 290 150 360z" fill="#ee8fab" />
    <path d="M90 0h820v46c-34 40-68 40-102 0-34 40-68 40-102 0-34 40-68 40-102 0-34 40-68 40-102 0-34 40-68 40-102 0-34 40-68 40-102 0-34 40-68 40-102 0-34 40-68 40-104 0z" fill="#ffd0dc" /><circle cx="168" cy="330" r="16" fill="#ffe08a" /><circle cx="832" cy="330" r="16" fill="#ffe08a" /></svg>,
  /** 무대에 서는 친구들: [동물 id (pets/PetModel 의 KINDS), 좌우 자리] */
  pets: [['cookie', -1.5], ['nabi', 0], ['somi', 1.5]] as [string, number][],
  /** 카메라 자리와 화각, 무대 바닥의 높이·반지름·색 */
  camera: { at: [0, 1.3, 6.4] as [number, number, number], fov: 30 },
  floor: { y: -0.36, r: 2.7, c: '#dcc6f2' },
}
