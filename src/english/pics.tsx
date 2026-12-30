// 영어 모험 낱말 그림. 글을 몰라도 그림으로 고른다.
// 그림 정하는 차례: ① 공개 그림 묶음에 있으면 받아 쓴다 (tools/english-pics.mjs → emoji/*.svg) ② 없으면 여기에 직접 그린다 (100×100 SVG).
// 새 낱말의 그림을 여기에 넣으면 그 낱말이 든 단계가 열린다 (data.ts 가 그림이 다 있는 단계만 보여 준다).
import type { ReactNode } from 'react'
import { RICH } from './pics2'

const S = (kids: ReactNode) => <svg viewBox="0 0 100 100">{kids}</svg>
const eye = (x: number, y: number, r = 3) => <circle cx={x} cy={y} r={r} fill="#5a3a2a" />
const smile = (x: number, y: number, w = 7) => <path d={`M${x - w} ${y}q${w} ${w} ${w * 2} 0`} fill="none" stroke="#5a3a2a" strokeWidth="3" strokeLinecap="round" />
const cheek = (x: number, y: number) => <circle cx={x} cy={y} r="4.5" fill="#ffb3c7" opacity=".8" />
/** 물감 얼룩 (색 낱말) */
const blob = (c: string, edge?: string) => S(<><path d="M50 12c14-3 30 6 34 22 3 12-1 20 2 30 3 11-9 22-24 22-10 0-14-6-24-6-13 0-24-8-25-22-1-12 7-16 8-26 2-13 15-18 29-20z" fill={c} stroke={edge} strokeWidth={edge ? 3 : 0} /><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".55" transform="rotate(-25 38 34)" /></>)
/** 점으로 보여 주는 수 (주사위처럼) */
const DOTS: [number, number][][] = [[], [[50, 50]], [[34, 34], [66, 66]], [[30, 30], [50, 50], [70, 70]], [[33, 33], [67, 33], [33, 67], [67, 67]], [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]], [[33, 27], [67, 27], [33, 50], [67, 50], [33, 73], [67, 73]],
  [[28, 26], [50, 26], [72, 26], [50, 50], [28, 74], [50, 74], [72, 74]], [[28, 26], [50, 26], [72, 26], [39, 50], [61, 50], [28, 74], [50, 74], [72, 74]], [[28, 26], [50, 26], [72, 26], [28, 50], [50, 50], [72, 50], [28, 74], [50, 74], [72, 74]],
  [[26, 22], [50, 22], [74, 22], [38, 41], [62, 41], [38, 60], [62, 60], [26, 79], [50, 79], [74, 79]]]
const COL = ['', '#ff8fa3', '#ffb86b', '#ffd166', '#7fcf9a', '#7fbde6', '#b79cf0', '#ff8fa3', '#ffb86b', '#7fcf9a', '#7fbde6']
const num = (n: number) => S(<><rect x="10" y="10" width="80" height="80" rx="20" fill="#fff" stroke="#f3dccf" strokeWidth="3" />{DOTS[n].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={n > 6 ? 7.5 : 9} fill={COL[n]} />)}</>)
/** 작은 아이 (움직임 낱말). 팔다리만 바꿔 그린다 */
const kid = (legs: ReactNode, arms: ReactNode, y = 0, more?: ReactNode) => S(<>{more}<g transform={`translate(0 ${y})`}><g fill="none" stroke="#ffd9bd" strokeWidth="8" strokeLinecap="round">{arms}</g><g fill="none" stroke="#8fb9e0" strokeWidth="9" strokeLinecap="round">{legs}</g><rect x="38" y="42" width="24" height="26" rx="10" fill="#ff9db5" /><circle cx="50" cy="28" r="15" fill="#ffe2d0" /><path d="M35 26c0-12 30-12 30 0-6-6-24-6-30 0z" fill="#7a5340" />{eye(44, 30, 2.4)}{eye(56, 30, 2.4)}{smile(50, 34, 4)}</g></>)
const hand = (x: number, y: number, r = 0) => <g transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-9 14V-4c0-5 6-5 6 0v-9c0-5 6-5 6 0v9-7c0-5 6-5 6 0v9-4c0-5 6-5 6 0v15c0 12-8 18-16 18S-9 26-9 14l-7-8c-3-4 2-8 5-5z" fill="#ffd9bd" stroke="#f3b79b" strokeWidth="2.5" strokeLinejoin="round" /></g>

/** 직접 그린 그림 */
const DRAWN: Record<string, ReactNode> = {
  apple: S(<><path d="M50 30c-12-8-32-2-32 20 0 20 14 36 24 36 4 0 5-2 8-2s4 2 8 2c10 0 24-16 24-36 0-22-20-28-32-20z" fill="#ff6b7d" /><path d="M50 30c0-8 2-14 8-18" fill="none" stroke="#8a5a3c" strokeWidth="4" strokeLinecap="round" /><path d="M56 20c6-8 16-8 20-4-4 8-14 10-20 4z" fill="#7fcf9a" /><ellipse cx="34" cy="46" rx="5" ry="9" fill="#fff" opacity=".5" transform="rotate(20 34 46)" /></>),
  ball: S(<><circle cx="50" cy="52" r="36" fill="#7fbde6" /><path d="M14 52c12-14 60-14 72 0" fill="none" stroke="#fff" strokeWidth="7" /><path d="M50 16c-16 12-16 60 0 72" fill="none" stroke="#ffd166" strokeWidth="7" /><circle cx="36" cy="36" r="6" fill="#fff" opacity=".6" /></>),
  cat: S(<><path d="M22 40 18 12l22 14zM78 40l4-28-22 14z" fill="#ffc48a" /><ellipse cx="50" cy="54" rx="34" ry="30" fill="#ffc48a" />{eye(38, 50)}{eye(62, 50)}<path d="M46 58h8l-4 5z" fill="#ff8fa3" />{smile(44, 64, 3)}{smile(56, 64, 3)}<path d="M14 54h14M14 62h14M72 54h14M72 62h14" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />{cheek(28, 62)}{cheek(72, 62)}</>),
  dog: S(<><ellipse cx="22" cy="46" rx="10" ry="22" fill="#b98562" transform="rotate(14 22 46)" /><ellipse cx="78" cy="46" rx="10" ry="22" fill="#b98562" transform="rotate(-14 78 46)" /><ellipse cx="50" cy="52" rx="30" ry="32" fill="#f2d2ae" /><ellipse cx="50" cy="66" rx="16" ry="12" fill="#fff6ea" />{eye(39, 48)}{eye(61, 48)}<ellipse cx="50" cy="60" rx="5" ry="4" fill="#5a3a2a" />{smile(50, 66, 6)}<path d="M50 72v6c0 5 8 5 8 0v-4z" fill="#ff8fa3" /></>),
  rabbit: S(<><ellipse cx="38" cy="24" rx="9" ry="22" fill="#fff" stroke="#f0d9cf" strokeWidth="2" /><ellipse cx="62" cy="24" rx="9" ry="22" fill="#fff" stroke="#f0d9cf" strokeWidth="2" /><ellipse cx="38" cy="26" rx="4" ry="14" fill="#ffc2d1" /><ellipse cx="62" cy="26" rx="4" ry="14" fill="#ffc2d1" /><ellipse cx="50" cy="62" rx="30" ry="27" fill="#fff" stroke="#f0d9cf" strokeWidth="2" />{eye(39, 58)}{eye(61, 58)}<path d="M47 66h6l-3 4z" fill="#ff8fa3" />{smile(50, 71, 5)}{cheek(30, 68)}{cheek(70, 68)}</>),
  bird: S(<><ellipse cx="48" cy="54" rx="30" ry="28" fill="#7fc9f2" /><path d="M40 56c10-6 26 0 26 14-10 6-24 0-26-14z" fill="#5aa9dc" /><path d="M76 46l16 6-16 6z" fill="#ffb86b" />{eye(60, 44)}<path d="M38 80v10M52 82v8" stroke="#ffb86b" strokeWidth="4" strokeLinecap="round" /><path d="M20 50C10 44 8 56 18 62z" fill="#5aa9dc" /></>),
  red: blob('#f4576b'), blue: blob('#4f8fe6'), yellow: blob('#ffd43b'), green: blob('#57b96a'), pink: blob('#ff8fc0'), white: blob('#ffffff', '#d9cfc8'),
  one: num(1), two: num(2), three: num(3), four: num(4), five: num(5), six: num(6),
  book: S(<><path d="M10 26c12-6 28-6 40 2v56c-12-8-28-8-40-2z" fill="#ffd9e2" stroke="#ff9db5" strokeWidth="3" strokeLinejoin="round" /><path d="M90 26c-12-6-28-6-40 2v56c12-8 28-8 40-2z" fill="#fff" stroke="#ff9db5" strokeWidth="3" strokeLinejoin="round" /><path d="M58 40c8-3 16-3 24-1M58 52c8-3 16-3 24-1M58 64c8-3 16-3 24-1" stroke="#c9b8ae" strokeWidth="3" strokeLinecap="round" /><path d="M30 46l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffd166" /></>),
  cup: S(<><path d="M22 30h48v30c0 16-10 26-24 26S22 76 22 60z" fill="#bfe3f8" /><path d="M70 38c16-2 18 24-2 24" fill="none" stroke="#bfe3f8" strokeWidth="7" strokeLinecap="round" /><ellipse cx="46" cy="30" rx="24" ry="6" fill="#fff" /><path d="M36 16c-4 4 4 6 0 10M52 14c-4 4 4 6 0 10" fill="none" stroke="#d9cfc8" strokeWidth="3" strokeLinecap="round" /></>),
  bag: S(<><path d="M36 32c0-22 28-22 28 0" fill="none" stroke="#c98a5c" strokeWidth="6" strokeLinecap="round" /><rect x="18" y="30" width="64" height="56" rx="16" fill="#ffb86b" /><rect x="30" y="52" width="40" height="24" rx="8" fill="#ffd9a8" /><rect x="44" y="26" width="12" height="16" rx="5" fill="#fff0c9" stroke="#c98a5c" strokeWidth="2.5" /></>),
  hat: S(<><ellipse cx="50" cy="68" rx="42" ry="12" fill="#ffd166" /><path d="M24 66c0-34 52-34 52 0z" fill="#ffe08a" /><path d="M24 62c14 6 38 6 52 0v6c-14 6-38 6-52 0z" fill="#ff9db5" /><path d="M66 58c8-8 16-4 14 4-6 2-10 0-14-4z" fill="#ff9db5" /></>),
  shoe: S(<><path d="M14 44h26c2 12 18 16 34 20 8 2 14 6 14 14H14z" fill="#ff9db5" /><rect x="12" y="74" width="78" height="10" rx="5" fill="#fff" stroke="#f0d9cf" strokeWidth="2" /><path d="M44 52l10-6M52 58l10-6" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><rect x="14" y="40" width="26" height="8" rx="4" fill="#ffc2d1" /></>),
  dress: S(<><path d="M36 12h8c2 6 10 6 12 0h8l4 22-8 4 20 48H12l20-48-8-4z" fill="#c9a2f0" /><path d="M32 38h36l2 6H30z" fill="#fff" opacity=".8" /><path d="M12 86c8-6 14 4 20 0s12 4 18 0 12 4 18 0 12 4 20 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></>),
  sit: kid(<><path d="M44 66h-16v18" /><path d="M56 66h16v18" /></>, <><path d="M38 50 28 62" /><path d="M62 50l10 12" /></>, 0, <rect x="20" y="70" width="60" height="10" rx="5" fill="#e6c3a0" />),
  stand: kid(<><path d="M44 66v24" /><path d="M56 66v24" /></>, <><path d="M38 48v18" /><path d="M62 48v18" /></>, -2),
  jump: kid(<><path d="M44 66 34 78l8 6" /><path d="M56 66l10 12-8 6" /></>, <><path d="M38 48 24 34" /><path d="M62 48l14-14" /></>, -12, <><ellipse cx="50" cy="92" rx="22" ry="4" fill="#e6d8cf" /><path d="M18 60v-12M82 60v-12M12 72v-8M88 72v-8" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" /></>),
  hello: S(<><circle cx="40" cy="58" r="28" fill="#ffe2d0" />{eye(31, 54)}{eye(49, 54)}{smile(40, 62, 8)}{cheek(24, 64)}{cheek(56, 64)}{hand(78, 26, 18)}<path d="M60 14c4-4 8-6 12-6M94 40c2 5 2 10 0 14" fill="none" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" /><circle cx="14" cy="16" r="9" fill="#ffd166" /></>),
  bye: S(<><path d="M54 12h34v76H54z" fill="#e6c3a0" /><path d="M54 12 78 22v72L54 88z" fill="#c99468" /><circle cx="72" cy="56" r="3" fill="#ffd166" /><circle cx="30" cy="48" r="12" fill="#ffe2d0" /><path d="M18 46c0-14 24-14 24 0z" fill="#7a5340" /><rect x="20" y="60" width="20" height="24" rx="8" fill="#ff9db5" /><path d="M24 84v8M36 84v8" stroke="#8fb9e0" strokeWidth="6" strokeLinecap="round" />{hand(12, 30, -24)}</>),
  thank_you: S(<><rect x="26" y="44" width="48" height="36" rx="8" fill="#ffc2d1" /><rect x="22" y="36" width="56" height="14" rx="6" fill="#ff9db5" /><rect x="45" y="36" width="10" height="44" fill="#ffe08a" /><path d="M50 36c-14 0-18-14-9-14 6 0 9 9 9 14 0-5 3-14 9-14 9 0 5 14-9 14z" fill="#ffe08a" /><path d="M76 12c-5-7-15-1-10 7l10 10 10-10c5-8-5-14-10-7z" fill="#ff6b8b" /><path d="M14 84c6-8 16-10 24-6M86 84c-6-8-16-10-24-6" fill="none" stroke="#ffd9bd" strokeWidth="9" strokeLinecap="round" /></>),
}

/* ── 2단계 낱말의 임시 그림 ── 진짜 그림이 오기 전까지 쓰는 자리 표시다. word/낱말.webp 를 넣으면 저절로 그 그림으로 바뀐다.
   수는 점, 크기는 큰 공·작은 공, 기분은 인형 얼굴로 그렸고, 나머지는 낱말을 적은 동그라미다. */
const PH_COL = ['#ffd9e2', '#ffe6bf', '#fff1b8', '#d5f0dc', '#d3e9fb', '#e6dcfb']
export const ph = (t: string, k = 0) => S(<><circle cx="50" cy="50" r="42" fill={PH_COL[k % 6]} stroke="#fff" strokeWidth="4" /><text x="50" y="50" textAnchor="middle" dominantBaseline="central" fontSize={t.length > 11 ? 10.5 : t.length > 9 ? 13 : t.length > 6 ? 17 : t.length > 4 ? 21 : 27} fontWeight="800" fill="#8a6a6a" fontFamily="'Baloo 2', system-ui, sans-serif">{t.replace('you_re', "you're").replace(/_/g, ' ')}</text></>)
const face = (c: string, eyes: ReactNode, mouth: ReactNode, more?: ReactNode) => S(<><circle cx="50" cy="52" r="38" fill={c} />{cheek(26, 62)}{cheek(74, 62)}{eyes}{mouth}{more}</>)
const line = (d: string) => <path d={d} fill="none" stroke="#5a3a2a" strokeWidth="3.5" strokeLinecap="round" />
const PH_WORDS = ['door', 'window', 'bed', 'table', 'chair', 'lamp', 'pencil', 'crayon', 'paper', 'open', 'close', 'look', 'in', 'on', 'under', 'up', 'down', 'here', 'family', 'friend', 'teacher',
  // 4단계 (그림이 오면 word/낱말.webp 로 바뀐다)
  'puppy', 'kitten', 'unicorn', 'fox', 'horse', 'duck', 'fish', 'turtle', 'butterfly', 'tail', 'paw', 'wing', 'ear', 'nose', 'mouth', 'head', 'eye', 'hand', 'feed', 'wash', 'brush', 'run', 'walk', 'hop', 'sleep', 'play', 'dance', 'hungry', 'thirsty', 'clean',
  // 5단계 (색·모양·길이는 아래 TEMP 에 직접 그렸다)
  'shirt', 'skirt', 'pants', 'socks', 'boots', 'coat', 'crown', 'necklace', 'earrings', 'lipstick', 'comb', 'ribbon', 'paint', 'draw', 'color', 'soft',
  // 6단계 (건물·나무·화살표·크기는 아래 TEMP 에 직접 그렸다)
  'playground', 'slide', 'swing', 'park', 'garden', 'beside', 'behind', 'between', 'near', 'far', 'over',
  // 7단계 (하늘·날씨·온도·식물·하루 때는 아래 TEMP 에 직접 그렸다)
  'plant', 'grow', 'pick', 'wake_up', 'get_dressed', 'go_to_bed', 'breakfast', 'lunch', 'dinner', 'today', 'tomorrow', 'yesterday',
  // 8단계 (잔치 물건·음악·기분 얼굴은 아래 TEMP 에 직접 그렸다)
  'aunt', 'uncle', 'cousin', 'song', 'sing', 'clap', 'laugh', 'like', 'need', 'help', 'share', 'wait', 'sorry', 'excuse_me', 'you_re_welcome', 'good_morning', 'good_afternoon', 'good_night',
  // 9단계 (자연·바닷가·탈것·지도·차례는 아래 TEMP 에 직접 그렸다)
  'find', 'follow', 'go', 'come', 'bring', 'lost', 'safe', 'ready', 'before', 'after', 'then', 'read', 'write', 'tell',
  // 10단계 (가게·과일·바구니·담요·같다 다르다는 아래 TEMP 에 직접 그렸다)
  'market', 'bakery', 'farmer', 'chef', 'artist', 'doctor', 'firefighter', 'driver', 'picnic', 'choose', 'make', 'give', 'carry', 'pack', 'visit', 'fast', 'slow', 'quiet', 'loud', 'gentle', 'careful', 'favorite']
/** 9단계 그림 조각: 작은 나무, 차례 카드(셋 가운데 하나만 진하다), 바퀴 */
const pine = (x: number, y: number, k = 1, c = '#63b97f') => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-3" y="0" width="6" height="12" rx="2" fill="#b98352" /><path d="M0-34 16 2h-32z" fill={c} stroke={c} strokeWidth="4" strokeLinejoin="round" /></g>
const turn = (k: number) => S(<><rect x="6" y="28" width="88" height="44" rx="14" fill="#fff" stroke="#f3dccf" strokeWidth="3" />{[0, 1, 2].map((i) => <circle key={i} cx={26 + i * 24} cy="50" r={i === k ? 11 : 7} fill={i === k ? '#ff8fa3' : '#f3dccf'} />)}</>)
const wheel = (x: number, y: number, r = 7) => <g><circle cx={x} cy={y} r={r} fill="#7a6a66" /><circle cx={x} cy={y} r={r * .4} fill="#fff" /></g>
/** 7단계 그림 조각: 구름, 해, 그림 카드, 온도계 */
const puff = (x: number, y: number, k = 1, c = '#fff') => <path transform={`translate(${x} ${y}) scale(${k})`} d="M-22 9a12 12 0 0 1 1-24 17 17 0 0 1 31-4 13 13 0 0 1 11 28z" fill={c} />
const sunny = (x: number, y: number, r: number) => <g transform={`translate(${x} ${y})`}>{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d={`M0 ${-r - 4}V${-r - 11}`} transform={`rotate(${a})`} stroke="#ffc24d" strokeWidth={r > 12 ? 5 : 3.5} strokeLinecap="round" />)}<circle r={r} fill="#ffd166" /></g>
const drops = (c: string, xs: number[], y: number) => xs.map((x) => <path key={x} d={`M${x} ${y}l-3 9`} stroke={c} strokeWidth="4" strokeLinecap="round" />)
const card = (bg: string, kids: ReactNode) => S(<><rect x="8" y="14" width="84" height="72" rx="13" fill={bg} stroke="#fff" strokeWidth="5" />{kids}</>)
const thermo = (c: string, h: number, more: ReactNode) => S(<><rect x="30" y="10" width="18" height="64" rx="9" fill="#fff" stroke="#ecdcd2" strokeWidth="3" /><rect x="35" y={70 - h} width="8" height={h} rx="4" fill={c} /><circle cx="39" cy="78" r="13" fill={c} />{more}</>)
const flake = (x: number, y: number, r: number, c = '#8fcdf0') => <g transform={`translate(${x} ${y})`}>{[0, 60, 120].map((a) => <path key={a} d={`M0 ${-r}V${r}`} transform={`rotate(${a})`} stroke={c} strokeWidth="3.5" strokeLinecap="round" />)}</g>
const TEMP: Record<string, ReactNode> = {
  // 9단계: 숲·강·산, 바닷가·바다·섬, 배·기차·버스, 지도·길·마을, 멈춤, 첫째·다음·마지막
  forest: S(<><ellipse cx="50" cy="86" rx="44" ry="7" fill="#bfe5a8" />{pine(26, 74, 1.1, '#7fcf9a')}{pine(74, 74, 1.1, '#7fcf9a')}{pine(50, 78, 1.5)}</>),
  river: S(<><defs><clipPath id="lwh-river"><ellipse cx="50" cy="56" rx="46" ry="34" /></clipPath></defs><ellipse cx="50" cy="56" rx="46" ry="34" fill="#bfe5a8" /><g clipPath="url(#lwh-river)"><path d="M56 18C34 34 74 50 42 64c-10 5-12 12-9 30 8 2 22 2 30-1-5-7-2-17 7-22 28-16-8-32 10-53z" fill="#8fcdf0" /><path d="M52 36c-6 5 8 10 6 16M46 72c-3 4-3 8-1 12" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" /></g></>),
  mountain: S(<><path d="M6 84 40 22l22 38 10-14 22 38z" fill="#b9a7d9" stroke="#b9a7d9" strokeWidth="5" strokeLinejoin="round" /><path d="M40 22 29 42l7 5 5-6 6 6 3-7z" fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" /><ellipse cx="50" cy="86" rx="46" ry="5" fill="#bfe5a8" /></>),
  beach: S(<><path d="M4 70c20-10 72-10 92 0v8a10 10 0 0 1-10 10H14A10 10 0 0 1 4 78z" fill="#ffe2a8" /><path d="M56 74 44 30" stroke="#c98a5c" strokeWidth="4" strokeLinecap="round" /><path d="M18 40c4-22 44-28 54-6z" fill="#ff8fa3" stroke="#ff8fa3" strokeWidth="4" strokeLinejoin="round" /><path d="M36 26c2 4 4 8 5 12M52 22c3 4 5 8 6 12" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" /><circle cx="76" cy="76" r="6" fill="#7fbde6" /></>),
  sea: S(<><rect x="6" y="30" width="88" height="58" rx="14" fill="#8fcdf0" /><path d="M6 44c10-10 18 8 30 0s18 8 30 0 18 6 28 0v-4a10 10 0 0 0-10-10H16A10 10 0 0 0 6 40z" fill="#dff1fc" /><path d="M20 60c7-6 12 5 20 0M56 72c7-6 12 5 20 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></>),
  island: S(<><ellipse cx="50" cy="80" rx="46" ry="10" fill="#8fcdf0" /><path d="M16 78c6-18 62-18 68 0z" fill="#ffe2a8" stroke="#ffe2a8" strokeWidth="4" strokeLinejoin="round" /><path d="M52 66c-2-14 0-26 6-36" fill="none" stroke="#c98a5c" strokeWidth="5" strokeLinecap="round" /><path d="M58 30c-12-8-22-4-28 4 10-2 18-1 28-4zM58 30c12-8 22-2 26 6-10-3-16-3-26-6zM58 30c-4-12 2-18 10-20-2 8-4 12-10 20z" fill="#7fcf9a" stroke="#7fcf9a" strokeWidth="3" strokeLinejoin="round" /></>),
  boat: S(<><path d="M48 14v46" stroke="#c98a5c" strokeWidth="4" strokeLinecap="round" /><path d="M52 16 82 54H52z" fill="#fff" stroke="#f3dccf" strokeWidth="3" strokeLinejoin="round" /><path d="M44 24 22 54h22z" fill="#ffd166" /><path d="M10 62h80l-10 18a8 8 0 0 1-7 4H27a8 8 0 0 1-7-4z" fill="#ff8fa3" /><path d="M6 88c8-6 14 4 22 0s14 4 22 0 14 4 22 0 14 4 22 0" fill="none" stroke="#8fcdf0" strokeWidth="4" strokeLinecap="round" /></>),
  train: S(<><rect x="10" y="40" width="50" height="36" rx="8" fill="#7fbde6" /><rect x="56" y="24" width="32" height="52" rx="8" fill="#5aa9e6" /><rect x="64" y="32" width="16" height="16" rx="4" fill="#fff" /><rect x="20" y="24" width="12" height="20" rx="4" fill="#ff8fa3" /><circle cx="26" cy="14" r="6" fill="#fff" opacity=".9" /><rect x="6" y="72" width="88" height="6" rx="3" fill="#ffd166" />{wheel(24, 82)}{wheel(48, 82)}{wheel(74, 82)}</>),
  bus: S(<><rect x="6" y="28" width="88" height="50" rx="12" fill="#ffd166" />{[14, 34, 54].map((x) => <rect key={x} x={x} y="36" width="16" height="16" rx="4" fill="#fff" />)}<rect x="74" y="36" width="14" height="34" rx="4" fill="#fff" /><rect x="6" y="60" width="64" height="5" fill="#ffb86b" />{wheel(28, 80, 8)}{wheel(70, 80, 8)}</>),
  map: S(<><path d="M10 24l26-8 28 8 26-8v60l-26 8-28-8-26 8z" fill="#fff4d6" stroke="#f0d9a8" strokeWidth="3" strokeLinejoin="round" /><path d="M36 16v60M64 24v60" stroke="#f0d9a8" strokeWidth="3" /><path d="M20 66c10-12 16 4 26-10s16-8 22-22" fill="none" stroke="#ff8fa3" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 8" /><path d="M72 22l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="#ff8fa3" /></>),
  road: S(<><ellipse cx="50" cy="52" rx="46" ry="38" fill="#bfe5a8" /><path d="M38 90 46 14h8l8 76z" fill="#b9b2ad" /><path d="M50 22v8M50 40v10M50 60v12" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" /></>),
  town: S(<><ellipse cx="50" cy="86" rx="46" ry="6" fill="#bfe5a8" /><rect x="8" y="52" width="26" height="34" rx="3" fill="#ffe2a8" /><path d="M4 54 21 36 38 54z" fill="#f08fae" stroke="#f08fae" strokeWidth="3" strokeLinejoin="round" /><rect x="38" y="34" width="26" height="52" rx="3" fill="#d3e9fb" /><path d="M34 36 51 16 68 36z" fill="#7fbde6" stroke="#7fbde6" strokeWidth="3" strokeLinejoin="round" /><rect x="68" y="56" width="24" height="30" rx="3" fill="#e6dcfb" /><path d="M64 58 80 42 96 58z" fill="#b79cf0" stroke="#b79cf0" strokeWidth="3" strokeLinejoin="round" /><rect x="46" y="66" width="10" height="20" rx="3" fill="#c98a5c" /><rect x="15" y="62" width="9" height="9" rx="2" fill="#bfe3f8" /><rect x="75" y="66" width="9" height="9" rx="2" fill="#fff" /></>),
  stop: S(<><rect x="46" y="60" width="8" height="32" rx="4" fill="#c9b8ae" /><circle cx="50" cy="40" r="32" fill="#ff7a6b" /><circle cx="50" cy="40" r="26" fill="none" stroke="#fff" strokeWidth="3" /><rect x="32" y="34" width="36" height="12" rx="6" fill="#fff" /></>),
  first: turn(0), next: turn(1), last: turn(2),
  // 10단계: 가게, 레몬·포도·복숭아, 바구니, 담요, 같다·다르다
  shop: S(<><rect x="14" y="40" width="72" height="46" rx="5" fill="#fff4e6" /><path d="M8 26h84l-4 18H12z" fill="#ff8fa3" /><path d="M26 26l-3 18M44 26l-1 18M58 26l1 18M76 26l3 18" stroke="#fff" strokeWidth="6" opacity=".8" /><rect x="24" y="54" width="22" height="18" rx="3" fill="#bfe3f8" /><rect x="58" y="54" width="16" height="32" rx="3" fill="#c98a5c" /></>),
  lemon: S(<><path d="M14 54c0-22 20-34 40-30 6-6 14-2 12 6 16 10 20 32 4 46-18 14-52 8-56-22z" fill="#ffe066" /><path d="M30 46c2-8 8-13 16-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" /><path d="M64 28c2-8 8-12 16-12-2 8-8 12-16 12z" fill="#7fcf9a" /></>),
  grape: S(<><path d="M50 22c0-6 4-10 10-12" fill="none" stroke="#63b97f" strokeWidth="4" strokeLinecap="round" /><path d="M56 16c8-6 18-4 22 4-8 4-16 2-22-4z" fill="#7fcf9a" />{[[34, 34], [50, 32], [66, 34], [42, 48], [58, 48], [34, 60], [50, 62], [66, 60], [42, 74], [58, 74], [50, 86]].map(([x, y]) => <circle key={x + '.' + y} cx={x} cy={y} r="9.500" fill="#b79cf0" stroke="#a487e6" strokeWidth="1.500" />)}</>),
  peach: S(<><path d="M50 26c-22-10-40 6-38 28 2 20 18 34 38 34s36-14 38-34c2-22-16-38-38-28z" fill="#ffb9a3" /><path d="M50 26c-6 14-6 36 0 60" fill="none" stroke="#ff9a85" strokeWidth="3" strokeLinecap="round" /><path d="M52 24c2-10 12-16 24-14-2 10-12 16-24 14z" fill="#7fcf9a" /><ellipse cx="30" cy="48" rx="6" ry="10" fill="#fff" opacity=".45" transform="rotate(-20 30 48)" /></>),
  basket: S(<><path d="M24 44c0-32 52-32 52 0" fill="none" stroke="#c98a5c" strokeWidth="6" strokeLinecap="round" /><path d="M10 44h80l-9 36c-1 5-5 8-10 8H29c-5 0-9-3-10-8z" fill="#f0c48f" /><path d="M10 44h80" stroke="#c98a5c" strokeWidth="7" strokeLinecap="round" /><path d="M30 54l4 28M50 54v28M70 54l-4 28M16 66h68" stroke="#d9a66e" strokeWidth="4" strokeLinecap="round" /></>),
  blanket: S(<><path d="M12 40h76l8 26H4z" fill="#ffd9e2" stroke="#ffd9e2" strokeWidth="6" strokeLinejoin="round" /><path d="M31 40l-6 26M50 40v26M69 40l6 26M8 53h84" stroke="#ff9db5" strokeWidth="5" opacity=".8" /></>),
  same: S(<><circle cx="28" cy="70" r="19" fill="#7fbde6" /><circle cx="72" cy="70" r="19" fill="#7fbde6" /></>),
  different: S(<><circle cx="28" cy="70" r="19" fill="#7fbde6" /><rect x="54" y="52" width="36" height="37" rx="8" fill="#ffb86b" /></>),
  // 8단계: 생일 케이크, 고깔, 선물, 초, 풍선, 초대장, 음표, 북, 하트, 기분 얼굴 셋
  birthday: S(<>{[36, 50, 64].map((x, k) => <g key={x}><rect x={x - 2.5} y="26" width="5" height="18" rx="2" fill={['#7fbde6', '#ffd166', '#7fcf9a'][k]} /><path d={`M${x} 14c4 5 4 9 0 11-4-2-4-6 0-11z`} fill="#ffb86b" /></g>)}<rect x="18" y="42" width="64" height="44" rx="10" fill="#ffe2d0" /><path d="M18 54c8 8 14 8 21 0 8 8 14 8 22 0 7 8 13 8 21 0V52a10 10 0 0 0-10-10H28a10 10 0 0 0-10 10z" fill="#ff9db5" /><ellipse cx="50" cy="88" rx="40" ry="5" fill="#f3dccf" /></>),
  party: S(<><path d="M50 16 76 82H24z" fill="#b79cf0" stroke="#b79cf0" strokeWidth="6" strokeLinejoin="round" /><path d="M39 46l22 10M32 64l36 14" stroke="#ffd166" strokeWidth="6" strokeLinecap="round" /><circle cx="50" cy="13" r="8" fill="#ff8fa3" /><rect x="18" y="80" width="64" height="9" rx="4.5" fill="#ff8fa3" /></>),
  gift: S(<><rect x="16" y="42" width="68" height="46" rx="7" fill="#ff9db5" /><rect x="12" y="32" width="76" height="16" rx="6" fill="#ffb3c7" /><rect x="44" y="32" width="12" height="56" fill="#ffd166" /><path d="M50 32C40 14 24 18 28 28c2 6 14 5 22 4zM50 32c10-18 26-14 22-4-2 6-14 5-22 4z" fill="#ffd166" /></>),
  candle: S(<><path d="M50 8c9 11 9 20 0 26-9-6-9-15 0-26z" fill="#ffb86b" /><path d="M50 18c4 6 4 10 0 14-4-4-4-8 0-14z" fill="#ffe08a" /><rect x="40" y="36" width="20" height="52" rx="6" fill="#bfe3f8" /><path d="M40 52l20-8M40 68l20-8M40 84l20-8" stroke="#7fbde6" strokeWidth="5" /><rect x="40" y="36" width="20" height="52" rx="6" fill="none" stroke="#bfe3f8" strokeWidth="2" /></>),
  balloon: S(<><path d="M50 68c2 8-4 12 0 22" fill="none" stroke="#c9b8ae" strokeWidth="2.5" strokeLinecap="round" /><ellipse cx="50" cy="38" rx="26" ry="30" fill="#ff8fa3" /><path d="M45 66h10l-5 7z" fill="#ff8fa3" /><ellipse cx="40" cy="26" rx="6" ry="9" fill="#fff" opacity=".5" transform="rotate(-20 40 26)" /></>),
  invitation: S(<><rect x="10" y="24" width="80" height="56" rx="8" fill="#fff" stroke="#f3dccf" strokeWidth="3" /><path d="M12 28l38 28 38-28" fill="none" stroke="#f3dccf" strokeWidth="3" strokeLinejoin="round" /><path d="M50 66c-12-9-16-15-11-21 4-4 9-2 11 2 2-4 7-6 11-2 5 6 1 12-11 21z" fill="#ff8fa3" /></>),
  music: S(<><path d="M36 70V26l38-9v44" fill="none" stroke="#b79cf0" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><ellipse cx="27" cy="72" rx="12" ry="9" fill="#b79cf0" /><ellipse cx="65" cy="63" rx="12" ry="9" fill="#b79cf0" /></>),
  drum: S(<><path d="M30 10l16 22M70 10 54 32" stroke="#c98a5c" strokeWidth="5" strokeLinecap="round" /><path d="M14 44v32c0 8 16 14 36 14s36-6 36-14V44z" fill="#ff8fa3" /><path d="M14 50l12 30 12-28 12 34 12-34 12 28 12-30" fill="none" stroke="#ffd166" strokeWidth="3.5" strokeLinejoin="round" /><ellipse cx="50" cy="44" rx="36" ry="13" fill="#fff4e6" stroke="#ffd166" strokeWidth="4" /></>),
  love: S(<><path d="M46 84C18 62 8 46 20 32c9-10 21-5 26 5 5-10 17-15 26-5 12 14 2 30-26 52z" fill="#ff8fa3" /><path d="M80 30c-8-6-10-10-7-14 2-3 6-1 7 1 1-2 5-4 7-1 3 4 1 8-7 14z" fill="#ffb3c7" /><ellipse cx="32" cy="42" rx="5" ry="8" fill="#fff" opacity=".5" transform="rotate(-25 32 42)" /></>),
  tired: face('#ffe2a8', <>{line('M30 50q6 4 12 0')}{line('M58 50q6 4 12 0')}</>, <ellipse cx="50" cy="68" rx="5" ry="6.500" fill="#5a3a2a" />, <text x="74" y="26" fontSize="17" fontWeight="800" fill="#7fbde6" fontFamily="'Baloo 2', system-ui, sans-serif">z</text>),
  excited: face('#ffe2a8', <>{line('M30 50q6-8 12 0')}{line('M58 50q6-8 12 0')}</>, <path d="M36 60q14 20 28 0z" fill="#5a3a2a" stroke="#5a3a2a" strokeWidth="3" strokeLinejoin="round" />, <><path d="M14 16l2.500 6 6 2.500-6 2.500-2.500 6-2.500-6-6-2.500 6-2.500z" fill="#ffd166" /><path d="M88 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffd166" /></>),
  surprised: face('#ffe2a8', <>{eye(36, 48, 5)}{eye(64, 48, 5)}</>, <ellipse cx="50" cy="69" rx="6" ry="7.500" fill="#5a3a2a" />, <>{line('M29 36q7-5 14 0')}{line('M57 36q7-5 14 0')}</>),
  // 7단계: 하늘과 날씨, 덥고 춥고 따뜻한 것, 식물의 조각, 아침·낮·밤
  sun: S(<>{sunny(50, 50, 24)}{eye(42, 47)}{eye(58, 47)}{smile(50, 54, 6)}</>),
  moon: S(<><path d="M62 12a40 40 0 1 0 22 60A34 34 0 0 1 62 12z" fill="#ffe08a" /><circle cx="44" cy="44" r="4" fill="#ffd166" /><circle cx="54" cy="66" r="5" fill="#ffd166" /></>),
  cloud: S(<>{puff(51, 56, 1.35)}{puff(50, 60, 1, '#eaf5fd')}</>),
  rain: S(<>{puff(52, 40, 1.4, '#b9cfe3')}{drops('#4f9fe0', [32, 46, 60, 74], 66)}</>),
  snow: S(<>{puff(52, 40, 1.4, '#f4f9fd')}{flake(32, 74, 7, '#5aa9e6')}{flake(52, 80, 7, '#5aa9e6')}{flake(72, 74, 7, '#5aa9e6')}</>),
  wind: S(<path d="M12 36h46a10 10 0 1 0-10-10M12 54h66a9 9 0 1 1-9 9M12 72h34a8 8 0 1 1-8 8" fill="none" stroke="#4f9fe0" strokeWidth="6" strokeLinecap="round" />),
  sunny: card('#bfe6fb', <>{sunny(50, 48, 14)}<path d="M11 74q39-14 78 0v2a10 10 0 0 1-10 10H21a10 10 0 0 1-10-10z" fill="#bfe5a8" /></>),
  rainy: card('#c5d3e2', <>{puff(52, 42, 1.05, '#f3f7fb')}{drops('#5fa8e0', [36, 48, 60, 72], 62)}</>),
  cloudy: card('#d5e3ee', <>{puff(42, 44, .95, '#fff')}{puff(62, 62, .95, '#f1f6fa')}</>),
  hot: thermo('#ff7a6b', 50, sunny(72, 34, 10)),
  cold: thermo('#7fbde6', 14, flake(72, 36, 12)),
  warm: thermo('#ffb86b', 32, <path d="M72 46c-12-9-16-16-11-22 4-4 9-2 11 2 2-4 7-6 11-2 5 6 1 13-11 22z" fill="#ff9db5" />),
  seed: S(<><ellipse cx="50" cy="80" rx="34" ry="9" fill="#d9b48c" /><path d="M50 26c16 12 20 30 10 42-5 6-15 6-20 0-10-12-6-30 10-42z" fill="#b98352" /><path d="M46 40c-5 8-6 16-3 22" fill="none" stroke="#e3bd92" strokeWidth="4" strokeLinecap="round" /></>),
  root: S(<><rect x="8" y="30" width="84" height="60" rx="12" fill="#e4c39c" /><path d="M8 42a12 12 0 0 1 12-12h60a12 12 0 0 1 12 12z" fill="#9ad08a" /><path d="M50 12v24" stroke="#7fcf9a" strokeWidth="7" strokeLinecap="round" /><path d="M50 36v22c0 10-4 16-12 24M50 50c-8 4-14 6-22 6M50 46c8 6 14 8 22 10M50 58c2 10 8 16 14 22" fill="none" stroke="#a9744a" strokeWidth="5" strokeLinecap="round" /></>),
  stem: S(<><ellipse cx="50" cy="86" rx="30" ry="7" fill="#d9b48c" /><path d="M50 86V16" stroke="#63b97f" strokeWidth="8" strokeLinecap="round" /><path d="M50 58C36 58 26 50 24 38c14 0 24 6 26 20zM50 42c14 0 24-8 26-20-14 0-24 6-26 20z" fill="#8fd6a2" /></>),
  morning: card('#ffe3c2', <><circle cx="50" cy="68" r="16" fill="#ffd166" /><path d="M50 44v-9M30 52l-6-6M70 52l6-6" stroke="#ffc24d" strokeWidth="4" strokeLinecap="round" /><path d="M11 70h78v6a10 10 0 0 1-10 10H21a10 10 0 0 1-10-10z" fill="#bfe5a8" /></>),
  afternoon: card('#a9dcf8', <>{sunny(50, 40, 12)}<path d="M11 70q39-10 78 0v6a10 10 0 0 1-10 10H21a10 10 0 0 1-10-10z" fill="#bfe5a8" /></>),
  night: card('#5d6aa8', <><path d="M58 28a18 18 0 1 0 12 28A15 15 0 0 1 58 28z" fill="#ffe08a" />{[[26, 32], [34, 58], [76, 30], [70, 70], [24, 72]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="2.6" fill="#fff" />)}</>),
  seven: num(7), eight: num(8), nine: num(9), ten: num(10),
  // 6단계: 건물과 그 조각, 나무·풀·잎, 길, 화살표, 높고 넓고 좁은 것
  house: S(<><rect x="22" y="46" width="56" height="42" rx="4" fill="#ffe2a8" /><path d="M12 50 50 16 88 50z" fill="#f08fae" stroke="#f08fae" strokeWidth="5" strokeLinejoin="round" /><rect x="43" y="62" width="14" height="26" rx="3" fill="#c98a5c" /><rect x="27" y="56" width="11" height="11" rx="2" fill="#bfe3f8" /><rect x="62" y="56" width="11" height="11" rx="2" fill="#bfe3f8" /></>),
  castle: S(<><path d="M50 34V10" stroke="#c98a5c" strokeWidth="3" strokeLinecap="round" /><path d="M50 10l14 5-14 6z" fill="#ff8fa3" />{[18, 44, 70].map((x) => <rect key={x} x={x} y="32" width="12" height="14" rx="2" fill="#d6c8f5" />)}<rect x="18" y="42" width="64" height="46" rx="4" fill="#e6dcfb" /><path d="M41 88V68a9 9 0 0 1 18 0v20z" fill="#b79cf0" /><rect x="26" y="52" width="8" height="10" rx="4" fill="#b79cf0" /><rect x="66" y="52" width="8" height="10" rx="4" fill="#b79cf0" /></>),
  tower: S(<><rect x="36" y="32" width="28" height="56" rx="4" fill="#d3e9fb" /><path d="M30 34 50 8 70 34z" fill="#7fbde6" stroke="#7fbde6" strokeWidth="4" strokeLinejoin="round" /><rect x="45" y="44" width="10" height="14" rx="5" fill="#7fbde6" /><rect x="45" y="66" width="10" height="14" rx="5" fill="#7fbde6" /></>),
  wall: S(<><rect x="8" y="34" width="84" height="46" rx="5" fill="#f3b48f" /><path d="M8 49.5h84M8 64.5h84M36 34v15M64 34v15M22 50v14M50 50v14M78 50v14M36 65v15M64 65v15" stroke="#fff" strokeWidth="2.5" opacity=".8" /></>),
  roof: S(<><path d="M10 72 50 26 90 72z" fill="#f08fae" stroke="#f08fae" strokeWidth="7" strokeLinejoin="round" /><path d="M30 60h40M38 48h24" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" /></>),
  gate: S(<><path d="M20 88V46a30 30 0 0 1 60 0v42z" fill="#c98a5c" /><path d="M50 17v71" stroke="#a8744f" strokeWidth="3" /><circle cx="43" cy="58" r="3.5" fill="#ffd166" /><circle cx="57" cy="58" r="3.5" fill="#ffd166" /></>),
  block: S(<><rect x="28" y="16" width="16" height="14" rx="4" fill="#5fbf80" /><rect x="56" y="16" width="16" height="14" rx="4" fill="#5fbf80" /><rect x="16" y="26" width="68" height="62" rx="10" fill="#7fcf9a" /><rect x="24" y="34" width="52" height="8" rx="4" fill="#fff" opacity=".4" /></>),
  bridge: S(<><path d="M6 66c0-44 88-44 88 0H78c0-24-56-24-56 0z" fill="#e9c08e" /><path d="M6 84q11-8 22 0t22 0 22 0 22 0" fill="none" stroke="#7fbde6" strokeWidth="5" strokeLinecap="round" /></>),
  stairs: S(<path d="M12 88V70h19V52h19V34h19V16h19v72z" fill="#ffd166" stroke="#ffd166" strokeWidth="4" strokeLinejoin="round" />),
  tree: S(<><rect x="44" y="54" width="12" height="36" rx="4" fill="#b98562" /><circle cx="32" cy="48" r="17" fill="#6cc48a" /><circle cx="68" cy="48" r="17" fill="#6cc48a" /><circle cx="50" cy="34" r="26" fill="#7fcf9a" /><circle cx="40" cy="26" r="7" fill="#fff" opacity=".35" /></>),
  grass: S(<>{[16, 32, 48, 64, 80].map((x, k) => <path key={x} d={`M${x - 9} 88q7-${k % 2 ? 50 : 36} 9-${k % 2 ? 62 : 48}q5 ${k % 2 ? 28 : 20} 9 ${k % 2 ? 62 : 48}z`} fill={k % 2 ? '#7fcf9a' : '#6cc48a'} />)}</>),
  leaf: S(<><path d="M50 10c28 12 34 44 12 74-5 4-19 4-24 0C16 54 22 22 50 10z" fill="#7fcf9a" /><path d="M50 22v58M50 40l12-8M50 54l-12-8M50 66l10-7" stroke="#57b96a" strokeWidth="3" strokeLinecap="round" fill="none" /></>),
  path: S(<><path d="M36 94c-12-22 34-30 16-50S40 16 52 6" fill="none" stroke="#e9c08e" strokeWidth="20" strokeLinecap="round" /><path d="M36 94c-12-22 34-30 16-50S40 16 52 6" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="6 7" strokeLinecap="round" /></>),
  left: S(<path d="M12 50 46 20v18h40v24H46v18z" fill="#7fbde6" stroke="#7fbde6" strokeWidth="5" strokeLinejoin="round" />),
  right: S(<path d="M12 50 46 20v18h40v24H46v18z" fill="#ffb86b" stroke="#ffb86b" strokeWidth="5" strokeLinejoin="round" transform="rotate(180 50 50)" />),
  straight: S(<path d="M12 50 46 20v18h40v24H46v18z" fill="#7fcf9a" stroke="#7fcf9a" strokeWidth="5" strokeLinejoin="round" transform="rotate(90 50 50)" />),
  tall: S(<><rect x="38" y="20" width="24" height="70" rx="4" fill="#d6c8f5" /><path d="M32 22 50 4 68 22z" fill="#b79cf0" stroke="#b79cf0" strokeWidth="4" strokeLinejoin="round" />{[30, 48, 66].map((y) => <rect key={y} x="46" y={y} width="8" height="10" rx="4" fill="#b79cf0" />)}</>),
  wide: S(<><rect x="6" y="52" width="88" height="30" rx="8" fill="#f1dcb8" /><path d="M14 67h72" stroke="#fff" strokeWidth="3" strokeDasharray="7 7" strokeLinecap="round" /><path d="M12 36h76M12 36l9-7M12 36l9 7M88 36l-9-7M88 36l-9 7" fill="none" stroke="#c9a57a" strokeWidth="4" strokeLinecap="round" /></>),
  narrow: S(<><rect x="40" y="52" width="20" height="30" rx="6" fill="#f1dcb8" /><path d="M50 58v18" stroke="#fff" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" /><path d="M40 36h20M40 36l7-6M40 36l7 6M60 36l-7-6M60 36l-7 6" fill="none" stroke="#c9a57a" strokeWidth="4" strokeLinecap="round" /></>),
  // 5단계: 색은 물감 얼룩, 모양은 그 모양 그대로, 길이는 긴 리본과 짧은 리본
  purple: blob('#a779e0'), black: blob('#4a4047'), brown: blob('#a8744f'), gray: blob('#b3b1b6'), gold: blob('#f2c230'), silver: blob('#dfe5ec', '#b9c3cf'),
  circle: S(<><circle cx="50" cy="50" r="38" fill="#7fbde6" /><circle cx="36" cy="34" r="7" fill="#fff" opacity=".5" /></>),
  square: S(<rect x="14" y="14" width="72" height="72" rx="9" fill="#ffb86b" />),
  triangle: S(<path d="M50 16 86 80H14z" fill="#7fcf9a" stroke="#7fcf9a" strokeWidth="8" strokeLinejoin="round" />),
  star: S(<path d="M50 10l12 25 27 4-20 19 5 27-24-13-24 13 5-27-20-19 27-4z" fill="#ffd166" stroke="#ffd166" strokeWidth="5" strokeLinejoin="round" />),
  heart: S(<path d="M50 86C20 64 8 46 8 32a20 20 0 0 1 42-6 20 20 0 0 1 42 6c0 14-12 32-42 54z" fill="#ff8fa3" />),
  flower: S(<>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="50" cy="26" rx="14" ry="18" fill="#ff9db5" transform={`rotate(${a} 50 50)`} />)}<circle cx="50" cy="50" r="12" fill="#ffd166" /></>),
  long: S(<path d="M8 50c10-18 18-18 28 0s18 18 28 0 18-18 28 0" fill="none" stroke="#ff8fc0" strokeWidth="11" strokeLinecap="round" />),
  short: S(<path d="M36 50c5-10 9-10 14 0s9 10 14 0" fill="none" stroke="#7fbde6" strokeWidth="11" strokeLinecap="round" />),
  big: S(<><circle cx="50" cy="50" r="42" fill="#7fbde6" /><circle cx="34" cy="32" r="8" fill="#fff" opacity=".6" /></>),
  small: S(<><circle cx="50" cy="62" r="17" fill="#ffb86b" /><circle cx="44" cy="55" r="4" fill="#fff" opacity=".6" /></>),
  happy: face('#ffe2a8', <>{eye(37, 48)}{eye(63, 48)}</>, smile(50, 60, 11)),
  // 시무룩한 얼굴: 눈물·찡그림 없이 입꼬리만 살짝 내렸다 (우는 얼굴은 쓰지 않는다)
  sad: face('#cfe3f5', <>{eye(37, 50)}{eye(63, 50)}</>, line('M40 68q10 -7 20 0')),
  sleepy: face('#e6dcfb', <>{line('M30 50q7 6 14 0')}{line('M56 50q7 6 14 0')}</>, <ellipse cx="50" cy="66" rx="4" ry="5" fill="#5a3a2a" />, <text x="80" y="24" fontSize="20" fontWeight="800" fill="#b79cf0" fontFamily="system-ui">z</text>),
  ...Object.fromEntries(PH_WORDS.map((w, k) => [w, ph(w, k)])),
}

/** 받아 온 그림 (tools/english-pics.mjs 가 공개 그림 묶음에서 받아 둔 것). 있으면 직접 그린 것보다 먼저 쓴다 */
const GOT = import.meta.glob('./emoji/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
/** 보호자가 준 낱말 그림 (word/낱말.webp, 출처는 docs/소스와라이선스.md). 있으면 이것을 가장 먼저 쓴다 */
const GIVEN = import.meta.glob('./word/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const imgs = (g: Record<string, string>, cut: number, end: number) => Object.fromEntries(Object.entries(g).map(([f, u]) => [f.slice(cut, end), <img key={f} src={u} alt="" draggable={false} />]))
// RICH: 받은 그림이 없는 낱말을 도톰한 장난감 모양으로 다시 그린 것 (pics2.tsx). 납작한 그림 위에 덮이고, 받은 그림에는 진다
export const PICS: Record<string, ReactNode> = { ...DRAWN, ...TEMP, ...RICH, ...imgs(GOT, 8, -4), ...imgs(GIVEN, 7, -5) }

/** 화면 단추 그림 */
export const Sound = () => S(<><path d="M18 40h14l20-16v52L32 60H18z" fill="#fff" /><path d="M62 38c6 6 6 18 0 24M72 28c12 12 12 32 0 44" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /></>)
/** 바구니 (낱말 카드를 담는 자리·놀이터 입구). 손잡이는 없다: 담긴 것 위를 가로질러 어색했다 */
export const Basket = () => <>{RICH.basket}</>
export const BookIcon = ({ star }: { star?: boolean }) => S(<><path d="M12 24c12-6 26-6 38 2v54c-12-8-26-8-38-2z" fill={star ? '#ffe08a' : '#bfe3f8'} /><path d="M88 24c-12-6-26-6-38 2v54c12-8 26-8 38-2z" fill="#fff" />{star ? <path d="M69 36l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" fill="#ffd166" /> : <path d="M58 40c7-3 14-3 21-1M58 52c7-3 14-3 21-1M58 64c7-3 14-3 21-1" stroke="#c9b8ae" strokeWidth="3.500" strokeLinecap="round" />}</>)
/** 집 화면의 입구 그림: 책과 알파벳 풍선 */
export const AbcIcon = () => <svg viewBox="0 0 64 64"><path d="M8 34c8-4 16-4 24 1v22c-8-5-16-5-24-1z" fill="#bfe3f8" /><path d="M56 34c-8-4-16-4-24 1v22c8-5 16-5 24-1z" fill="#fff" stroke="#bfe3f8" strokeWidth="2" /><circle cx="20" cy="16" r="10" fill="#ff9db5" /><circle cx="44" cy="14" r="10" fill="#ffd166" /><path d="M20 26v8M44 24v10" stroke="#c9b8ae" strokeWidth="2" /><text x="20" y="21" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff" fontFamily="system-ui">A</text><text x="44" y="19" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff" fontFamily="system-ui">B</text></svg>
export const Door = () => S(<><path d="M22 90V40c0-36 56-36 56 0v50z" fill="#fff" /><path d="M32 90V42c0-24 36-24 36 0v48z" fill="#ffd9bd" /><circle cx="60" cy="58" r="5" fill="#ff9db5" /></>)
