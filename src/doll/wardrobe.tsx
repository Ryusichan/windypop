import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { shade, hex } from '../core/colors'
import type { Slot } from '../core/types'
import { Deco } from './deco'
import { Necklace } from './beads'

/**
 * 옷장. 모든 옷은 같은 몸(400×640, 어깨 y=270, 허리 y=338, 발 y=600) 위에 그린다.
 * 새 옷을 넣을 때는 여기에 한 칸만 더하면 옷 고르는 판·인형·사진·3D 종이 인형에 다 나온다.
 */
export interface Wear {
  slot: Slot
  name: [string, string]
  c: string
  draw: (c: string) => ReactNode
  /** 팔에 입히는 소매 (어깨가 0,0 이고 아래로 내려가는 팔 기준) */
  sleeve?: (c: string) => ReactNode
  /** 머리 뒤(모자 달린 잠옷) */
  hood?: (c: string) => ReactNode
  /** 다리를 가린다 (인어 꼬리) */
  noLegs?: boolean
  /** 색을 바꿀 수 없다 */
  fixed?: boolean
}
const L = (c: string) => shade(c, 0.45), D = (c: string) => shade(c, -0.18), H = hex
const W = '#fffaf5', GOLD = '#ffd166'

// ---- 밑그림 ----
const BODICE = 'M172 264Q200 284 228 264L240 280Q232 308 234 342H166Q168 308 160 280Z'
const TEE = 'M172 264Q200 282 228 264L240 280Q236 310 238 352 200 360 162 352 164 310 160 280Z'
/** 치마: half 는 아래 폭의 반, y 는 길이, n 은 물결 수 */
function skirt(half: number, y: number, n = 6, dip = 9) {
  const x0 = 200 - half, w = (half * 2) / n
  let d = `M167 334C${160 - half * 0.15} 360 ${x0 + 4} ${y - 40} ${x0} ${y}`
  for (let i = 0; i < n; i++) d += `q${w / 2} ${dip * 2} ${w} 0`
  return d + `C${200 + half - 4} ${y - 40} ${240 + half * 0.15} 360 233 334Z`
}
const SUIT = 'M172 262Q200 276 228 262L242 280Q236 330 244 372L240 566H206L200 400 194 566H160L156 372Q164 330 158 280Z'
const puffS = (c: string) => <ellipse cy="10" rx="19" ry="18" fill={H(c)} />
const shortS = (c: string) => <path d="M-14-8Q0-18 14-8L16 30Q0 36-16 30Z" fill={H(c)} />
const longS = (c: string) => <path d="M-13-8Q0-18 13-8L14 84Q0 90-14 84Z" fill={H(c)} />
const frill = (c: string) => <ellipse cy="4" rx="20" ry="11" fill={H(c)} />
const belt = (c: string) => <path d="M166 330Q200 340 234 330L235 344Q200 354 165 344Z" fill={c} />
const dots = (c: string, pts: number[][], k = 'star', s = 0.6) => pts.map(([x, y]) => <Deco key={x + '.' + y} k={k} x={x} y={y} c={c} s={s} />)
const pair = (f: (x: number) => ReactNode) => <>{[180, 220].map((x) => <g key={x}>{f(x)}</g>)}</>
const mirror = (n: ReactNode) => <>{n}<g transform="matrix(-1 0 0 1 400 0)">{n}</g></>
/** 동물 잠옷: 귀 모양만 다르다 */
const pajama = (name: [string, string], c: string, ears: (c: string) => ReactNode): Wear => ({
  slot: 'dress', name, c,
  draw: (c) => <><path d={SUIT} fill={H(c)} /><ellipse cx="200" cy="330" rx="27" ry="42" fill={L(c)} /></>,
  sleeve: longS,
  hood: (c) => <>{ears(c)}<path d="M88 176C82 84 140 46 200 46S318 84 312 176C312 232 270 270 200 270S88 232 88 176Z" fill={H(c)} /></>,
})

export const WEAR: Record<string, Wear> = {
  // ---- 원피스 ----
  sun: { slot: 'dress', name: ['여름 원피스', 'A sundress'], c: 'butter', sleeve: frill, draw: (c) => <><path d={skirt(68, 438)} fill={H(c)} /><path d={BODICE} fill={H(c)} />{dots('white', [[160, 400], [190, 380], [222, 404], [240, 432], [176, 430], [206, 426]], 'flower', 0.7)}{belt(D(c))}</> },
  princess: { slot: 'dress', name: ['공주 드레스', 'A princess dress'], c: 'pink', sleeve: puffS, draw: (c) => <><path d={skirt(122, 574, 8, 12)} fill={D(c)} /><path d={skirt(112, 548, 7, 12)} fill={H(c)} /><path d="M184 338C150 420 136 500 138 552q31 16 62 4 31 12 62-4C264 500 250 420 216 338Z" fill={L(c)} /><path d={BODICE} fill={H(c)} /><path d="M184 272 200 338 216 272Q200 282 184 272Z" fill={L(c)} />{belt(GOLD)}<Deco k="gem" x={200} y={338} c="sky" s={0.9} />{dots('butter', [[166, 470], [200, 430], [232, 486], [186, 520], [214, 536]], 'sparkle', 0.7)}</> },
  ball: { slot: 'dress', name: ['무도회 드레스', 'A ball gown'], c: 'sky', sleeve: frill, draw: (c) => <>{[[128, 576, -0.1], [112, 508, 0.12], [92, 442, 0.3]].map(([h, y, k]) => <path key={y} d={skirt(h, y, 7, 11)} fill={shade(c, k)} />)}<path d={BODICE} fill={H(c)} />{dots('white', [[122, 500], [278, 500], [152, 436], [248, 436], [200, 510]], 'bow', 0.8)}<Deco k="bow" x={200} y={342} c="white" s={1.7} /></> },
  fairy: { slot: 'dress', name: ['요정 옷', 'A fairy dress'], c: 'mint', draw: (c) => <>{[-58, -30, 0, 30, 58].map((x, i) => <path key={x} d={`M${200 + x * 0.35} 330C${170 + x} 380 ${178 + x * 1.2} 430 ${200 + x * 1.25} 452 ${222 + x * 1.2} 430 ${230 + x} 380 ${200 + x * 0.35} 330Z`} fill={i % 2 ? H(c) : L(c)} />)}<path d={BODICE} fill={H(c)} /><path d="M166 334Q200 350 234 334L230 352Q215 342 200 356 185 342 170 352Z" fill={D(c)} />{dots('pink', [[184, 290], [200, 296], [216, 290]], 'flower', 0.75)}</> },
  mermaid: { slot: 'dress', name: ['인어 옷', 'A mermaid dress'], c: 'mint', noLegs: true, sleeve: frill, draw: (c) => <><path d="M166 336C150 390 160 470 186 548 160 560 132 590 134 606 162 618 186 602 200 584 214 602 238 618 266 606 268 590 240 560 214 548 240 470 250 390 234 336Z" fill={H(c)} />{[370, 396, 422, 448, 474, 500].map((y, r) => [-2, -1, 0, 1, 2].slice(r > 3 ? 1 : 0, r > 3 ? 4 : 5).map((i) => <path key={y + '.' + i} d={`M${200 + i * 15 - 7 + (r % 2) * 4} ${y}q7 10 14 0`} fill="none" stroke={L(c)} strokeWidth="3" strokeLinecap="round" />))}<path d={BODICE} fill={L(c)} /><path d="M166 330Q183 346 200 334 217 346 234 330L236 350Q200 366 164 350Z" fill={D(c)} />{dots('pink', [[200, 296]], 'star', 1)}</> },
  hanbok: { slot: 'dress', name: ['한복', 'A hanbok'], c: 'red', sleeve: () => <><path d="M-12-8Q0-16 12-8C16 30 26 60 18 80Q0 92-18 80C-26 60-16 30-12-8Z" fill={W} /><path d="M-20 74Q0 88 20 74L19 84Q0 96-19 84Z" fill="#f4697b" /></>, draw: (c) => <><path d="M168 306C130 370 100 480 96 562Q200 590 304 562C300 480 270 370 232 306Z" fill={H(c)} />{[-56, -28, 0, 28, 56].map((x) => <path key={x} d={`M${200 + x * 0.4} 320Q${200 + x} 440 ${200 + x * 1.35} 566`} fill="none" stroke={D(c)} strokeWidth="3" opacity=".6" />)}<path d="M98 540Q200 568 302 540L304 562Q200 590 96 562Z" fill={GOLD} /><path d="M172 262Q200 290 228 262L242 280 236 314Q200 324 164 314L158 280Z" fill={W} /><path d="M178 262 204 300 222 262 214 260 202 284 188 260Z" fill={H(c)} /><path d="M204 298C190 330 186 360 190 384M206 298C212 326 214 344 212 362" fill="none" stroke="#6f9fe6" strokeWidth="7" strokeLinecap="round" /></> },
  ballet: { slot: 'dress', name: ['발레 옷', 'A ballet tutu'], c: 'peach', draw: (c) => <>{[[112, 384, -0.05], [102, 374, 0.25], [88, 364, 0.5]].map(([h, y, k]) => <path key={y} d={skirt(h, y, 9, 8)} fill={shade(c, k)} opacity=".92" />)}<path d={BODICE} fill={H(c)} />{dots('white', [[190, 300], [210, 300], [200, 318]], 'sparkle', 0.5)}</> },
  flower: { slot: 'dress', name: ['꽃 드레스', 'A flower dress'], c: 'lavender', sleeve: puffS, draw: (c) => <><path d={skirt(92, 500, 7)} fill={H(c)} /><path d={BODICE} fill={L(c)} />{([['pink', 140, 480], ['butter', 172, 462], ['white', 204, 480], ['pink', 236, 462], ['butter', 264, 484], ['white', 156, 438], ['pink', 216, 432], ['butter', 190, 400], ['white', 246, 428]] as [string, number, number][]).map(([k, x, y]) => <Deco key={x} k="flower" c={k} x={x} y={y} s={1.15} />)}{belt('#7cc47f')}</> },
  star: { slot: 'dress', name: ['밤하늘 드레스', 'A starry dress'], c: 'blue', sleeve: puffS, draw: (c) => <><path d={skirt(108, 552, 8, 8)} fill={D(c)} /><path d={BODICE} fill={D(c)} />{dots('butter', [[140, 520], [170, 476], [206, 510], [240, 468], [262, 526], [184, 412], [222, 420], [200, 300]], 'star', 0.8)}{dots('white', [[156, 500], [190, 450], [226, 540], [250, 500], [206, 380]], 'sparkle', 0.5)}<Deco k="moon" x={200} y={342} c="butter" s={1.2} /></> },
  chef: { slot: 'dress', name: ['요리사 옷', 'A chef outfit'], c: 'white', sleeve: longS, draw: (c) => <><path d="M166 340H234L238 566H206L200 420 194 566H162Z" fill="#8f9bb0" /><path d={TEE} fill={H(c)} /><path d="M164 336H236L246 452Q200 464 154 452Z" fill={c === 'white' ? '#ffb3c4' : L(c)} /><rect x="182" y="392" width="36" height="30" rx="8" fill="#fff" opacity=".7" />{[290, 308, 326].map((y) => [190, 210].map((x) => <circle key={x + '.' + y} cx={x} cy={y} r="3" fill="#8f9bb0" />))}<path d="M178 262 200 284 222 262 216 278 200 290 184 278Z" fill="#f4697b" /></> },
  doctor: { slot: 'dress', name: ['의사 가운', 'A doctor coat'], c: 'sky', sleeve: () => longS('white'), draw: (c) => <><path d="M168 340H232L236 566H206L200 420 194 566H164Z" fill={D(c)} /><path d={TEE} fill={H(c)} /><path d="M172 264 190 290 188 470 150 470C152 400 162 330 158 280ZM228 264 210 290 212 470 250 470C248 400 238 330 242 280Z" fill="#fff" /><path d="M182 270C180 310 192 322 200 322S220 310 218 270" fill="none" stroke="#7a8698" strokeWidth="4" /><circle cx="200" cy="326" r="8" fill="#aebbc7" /><rect x="162" y="396" width="22" height="20" rx="5" fill="#eef3f7" /><path d="M231 330h-12m6-6v12" stroke="#f4697b" strokeWidth="4.5" strokeLinecap="round" /></> },
  space: { slot: 'dress', name: ['우주복', 'A space suit'], c: 'white', sleeve: (c) => <>{longS(c)}<path d="M-15 52H15V62H-15Z" fill="#f4a261" /></>, draw: (c) => <><path d="M170 260Q200 270 230 260L248 284Q242 330 250 372L246 566H204L200 410 196 566H154L150 372Q158 330 152 284Z" fill={H(c)} /><rect x="176" y="296" width="48" height="36" rx="10" fill="#9fb3c8" /><circle cx="188" cy="308" r="5" fill="#f4697b" /><circle cx="202" cy="308" r="5" fill="#ffd166" /><rect x="184" y="318" width="32" height="7" rx="3.5" fill="#fff" /><path d="M155 440H197M203 440H245M155 520H197M203 520H245" stroke="#f4a261" strokeWidth="9" /><path d="M166 262Q200 284 234 262L232 276Q200 296 168 276Z" fill="#9fb3c8" /></> },
  fire: { slot: 'dress', name: ['소방관 옷', 'A firefighter suit'], c: 'red', sleeve: (c) => <>{longS(c)}<path d="M-14 58H14V70H-14Z" fill={GOLD} /></>, draw: (c) => <><path d="M164 350H236L242 566H206L200 430 194 566H158Z" fill={D(c)} /><path d="M172 262Q200 280 228 262L244 282Q240 330 246 386 200 398 154 386 160 330 156 282Z" fill={H(c)} /><path d="M156 360Q200 374 244 360V374Q200 388 156 374ZM160 500H195V512H159ZM205 500H241V512H206Z" fill={GOLD} /><path d="M200 278V384" stroke={D(c)} strokeWidth="4" /><Deco k="star" x={222} y={306} c="butter" s={0.9} /></> },
  bear: pajama(['곰 잠옷', 'Bear pajamas'], 'brown', (c) => <>{[112, 288].map((x) => <g key={x}><circle cx={x} cy="76" r="30" fill={H(c)} /><circle cx={x} cy="78" r="16" fill={L(c)} /></g>)}</>),
  bunny: pajama(['토끼 잠옷', 'Bunny pajamas'], 'pink', (c) => <>{[-1, 1].map((s) => <g key={s} transform={`rotate(${s * 14} 200 130)`}><ellipse cx={200 + s * 42} cy="30" rx="22" ry="50" fill={H(c)} /><ellipse cx={200 + s * 42} cy="34" rx="11" ry="35" fill={L(c)} /></g>)}</>),
  dino: pajama(['공룡 잠옷', 'Dinosaur pajamas'], 'green', (c) => <>{[-62, -32, 0, 32, 62].map((a) => <path key={a} d="M182 60 200 14 218 60Z" fill={D(c)} stroke={D(c)} strokeWidth="8" strokeLinejoin="round" transform={`rotate(${a} 200 170)`} />)}</>),
  // ---- 윗옷 ----
  tee: { slot: 'top', name: ['티셔츠', 'A T-shirt'], c: 'pink', sleeve: shortS, draw: (c) => <><path d={TEE} fill={H(c)} /><Deco k="star" x={200} y={312} c="white" s={1.3} /></> },
  stripe: { slot: 'top', name: ['줄무늬 티', 'A striped shirt'], c: 'sky', sleeve: shortS, draw: (c) => <><path d={TEE} fill={W} />{[290, 308, 326, 344].map((y) => <path key={y} d={`M163 ${y}Q200 ${y + 9} 237 ${y}`} stroke={H(c)} strokeWidth="8" fill="none" />)}</> },
  hearts: { slot: 'top', name: ['하트 티', 'A heart shirt'], c: 'white', sleeve: shortS, draw: (c) => <><path d={TEE} fill={H(c)} /><Deco k="heart" x={200} y={312} c="red" s={1.9} /></> },
  blouse: { slot: 'top', name: ['블라우스', 'A blouse'], c: 'lavender', sleeve: puffS, draw: (c) => <><path d={TEE} fill={H(c)} /><path d="M174 264Q186 290 200 280 214 290 226 264L232 274Q220 300 200 292 180 300 168 274Z" fill="#fff" />{[306, 322, 338].map((y) => <circle key={y} cx="200" cy={y} r="3.5" fill="#fff" />)}</> },
  hoodie: { slot: 'top', name: ['모자 티', 'A hoodie'], c: 'mint', sleeve: longS, draw: (c) => <><path d={TEE} fill={H(c)} /><path d="M166 268Q200 302 234 268L238 282Q200 318 162 282Z" fill={D(c)} /><path d="M190 298v22M210 298v22" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M178 326H222L228 346H172Z" fill={D(c)} /></> },
  cardigan: { slot: 'top', name: ['가디건', 'A cardigan'], c: 'peach', sleeve: longS, draw: (c) => <><path d={TEE} fill={W} /><path d="M172 264Q186 300 194 356L160 353Q164 310 158 280ZM228 264Q214 300 206 356L240 353Q236 310 242 280Z" fill={H(c)} />{[318, 336].map((y) => <circle key={y} cx="188" cy={y} r="3.5" fill={D(c)} />)}</> },
  sailor: { slot: 'top', name: ['세일러 옷', 'A sailor top'], c: 'blue', sleeve: shortS, draw: (c) => <><path d={TEE} fill={W} /><path d="M166 268 200 314 234 268 242 284 200 328 158 284Z" fill={H(c)} /><Deco k="bow" x={200} y={322} c="red" s={1.4} /></> },
  knit: { slot: 'top', name: ['포근한 스웨터', 'A cozy sweater'], c: 'red', sleeve: longS, draw: (c) => <><path d={TEE} fill={H(c)} /><path d="M174 262Q200 280 226 262L230 274Q200 292 170 274Z" fill={L(c)} />{[302, 322].map((y) => <path key={y} d={`M164 ${y}l9-8 9 8 9-8 9 8 9-8 9 8 9-8 9 8`} fill="none" stroke={L(c)} strokeWidth="4" strokeLinejoin="round" />)}</> },
  // ---- 아래옷 ----
  pleat: { slot: 'bottom', name: ['주름치마', 'A pleated skirt'], c: 'red', draw: (c) => <><path d="M166 336H234L262 426 246 432 230 426 215 433 200 427 185 433 170 426 154 432 138 426Z" fill={H(c)} />{[-34, -12, 12, 34].map((x) => <path key={x} d={`M${200 + x * 0.6} 346 ${200 + x * 1.25} 424`} stroke={D(c)} strokeWidth="3.5" />)}<rect x="165" y="333" width="70" height="11" rx="5" fill={D(c)} /></> },
  tutu: { slot: 'bottom', name: ['샤랄라 치마', 'A tutu skirt'], c: 'pink', draw: (c) => <>{[[96, 420, 0], [84, 404, 0.25], [66, 388, 0.5]].map(([h, y, k]) => <path key={y} d={skirt(h, y, 8, 8)} fill={shade(c, k)} opacity=".93" />)}<rect x="165" y="332" width="70" height="11" rx="5" fill={D(c)} /></> },
  rainbowskirt: { slot: 'bottom', name: ['무지개 치마', 'A rainbow skirt'], c: 'pink', fixed: true, draw: () => <>{['#c9b3f2', '#9fd6f7', '#9fe0c4', '#ffe08a', '#ffc09a', '#ff9fbc'].map((c, i) => <path key={c} d={skirt(84 - i * 10, 446 - i * 18, 7, 6)} fill={c} />)}</> },
  jeans: { slot: 'bottom', name: ['청바지', 'Jeans'], c: 'blue', draw: (c) => <><path d="M165 336H235L242 562H205L200 414 195 562H158Z" fill={H(c)} /><path d="M157 548H196V562H156ZM204 548H242L243 562H204Z" fill={L(c)} /><path d="M174 348q0 18 14 18M226 348q0 18-14 18" fill="none" stroke={L(c)} strokeWidth="3" /><rect x="165" y="333" width="70" height="11" rx="5" fill={D(c)} /></> },
  shorts: { slot: 'bottom', name: ['반바지', 'Shorts'], c: 'butter', draw: (c) => <><path d="M165 336H235L246 430Q224 438 204 430L200 398 196 430Q176 438 154 430Z" fill={H(c)} /><rect x="165" y="333" width="70" height="11" rx="5" fill={D(c)} /></> },
  leggings: { slot: 'bottom', name: ['레깅스', 'Leggings'], c: 'purple', draw: (c) => <><path d="M166 336H234L238 400 234 566H208L200 412 192 566H166L162 400Z" fill={H(c)} />{dots('white', [[178, 400], [222, 420], [180, 470], [221, 500], [179, 540]], 'star', 0.5)}</> },
  overall: { slot: 'bottom', name: ['멜빵바지', 'Overalls'], c: 'blue', draw: (c) => <><path d="M176 300H224L228 338 238 344 244 562H205L200 424 195 562H156L162 344 172 338Z" fill={H(c)} /><path d="M179 304 172 268M221 304 228 268" stroke={H(c)} strokeWidth="10" strokeLinecap="round" /><circle cx="181" cy="308" r="4.5" fill={GOLD} /><circle cx="219" cy="308" r="4.5" fill={GOLD} /><path d="M187 320H213V332Q200 344 187 332Z" fill={L(c)} /><path d="M155 546H196V562H154ZM204 546H243L245 562H204Z" fill={L(c)} /></> },
  wide: { slot: 'bottom', name: ['펄럭 바지', 'Wide pants'], c: 'mint', draw: (c) => <><path d="M166 336H234L264 560Q234 570 204 560L200 410 196 560Q166 570 136 560Z" fill={H(c)} /><path d="M176 360 164 540M224 360 236 540" stroke={D(c)} strokeWidth="3" opacity=".6" /><rect x="165" y="333" width="70" height="11" rx="5" fill={D(c)} /></> },
  // ---- 양말 ----
  ankle: { slot: 'socks', name: ['발목 양말', 'Socks'], c: 'white', draw: (c) => pair((x) => <><rect x={x - 14} y="548" width="28" height="44" rx="9" fill={H(c)} /><rect x={x - 16} y="544" width="32" height="12" rx="6" fill={D(c)} opacity=".5" /></>) },
  knee: { slot: 'socks', name: ['무릎 양말', 'Knee socks'], c: 'pink', draw: (c) => pair((x) => <><rect x={x - 14.5} y="472" width="29" height="120" rx="9" fill={H(c)} /><rect x={x - 16} y="468" width="32" height="12" rx="6" fill={L(c)} /><Deco k="bow" x={x} y={484} c="white" s={0.7} /></>) },
  candy: { slot: 'socks', name: ['줄무늬 양말', 'Striped socks'], c: 'red', draw: (c) => pair((x) => <><rect x={x - 14.5} y="472" width="29" height="120" rx="9" fill={W} />{[482, 504, 526, 548, 570].map((y) => <rect key={y} x={x - 14.5} y={y} width="29" height="10" fill={H(c)} />)}</>) },
  tights: { slot: 'socks', name: ['타이츠', 'Tights'], c: 'white', draw: (c) => pair((x) => <rect x={x - 14.5} y="366" width="29" height="226" rx="11" fill={H(c)} />) },
  // ---- 신발 ----
  flat: { slot: 'shoes', name: ['구두', 'Shoes'], c: 'red', draw: (c) => pair((x) => <><path d={`M${x - 18} 600C${x - 20} 580 ${x - 12} 576 ${x - 8} 584Q${x} 592 ${x + 8} 584C${x + 12} 576 ${x + 20} 580 ${x + 18} 600Q${x} 610 ${x - 18} 600Z`} fill={H(c)} /><path d={`M${x - 14} 580Q${x} 572 ${x + 14} 580`} fill="none" stroke={H(c)} strokeWidth="5" /></>) },
  sneaker: { slot: 'shoes', name: ['운동화', 'Sneakers'], c: 'sky', draw: (c) => pair((x) => <><path d={`M${x - 17} 568H${x + 17}L${x + 20} 600H${x - 20}Z`} fill={H(c)} strokeLinejoin="round" stroke={H(c)} strokeWidth="5" /><rect x={x - 23} y="597" width="46" height="10" rx="5" fill="#fff" /><path d={`M${x - 8} 576H${x + 8}M${x - 8} 585H${x + 8}`} stroke="#fff" strokeWidth="4" strokeLinecap="round" /></>) },
  boots: { slot: 'shoes', name: ['장화', 'Rain boots'], c: 'butter', draw: (c) => pair((x) => <><path d={`M${x - 17} 520H${x + 17}L${x + 21} 598Q${x} 612 ${x - 21} 598Z`} fill={H(c)} /><rect x={x - 19} y="514" width="38" height="13" rx="6.5" fill={D(c)} /></>) },
  glass: { slot: 'shoes', name: ['유리 구두', 'Glass slippers'], c: 'sky', draw: (c) => pair((x) => <><path d={`M${x - 17} 602C${x - 20} 582 ${x - 12} 578 ${x - 6} 588Q${x} 594 ${x + 6} 588C${x + 12} 578 ${x + 20} 582 ${x + 17} 602Q${x} 610 ${x - 17} 602Z`} fill={L(c)} /><Deco k="sparkle" x={x} y={590} c="white" s={0.8} /></>) },
  fluffy: { slot: 'shoes', name: ['복슬 실내화', 'Fluffy slippers'], c: 'pink', draw: (c) => pair((x) => <><ellipse cx={x} cy="594" rx="23" ry="14" fill={H(c)} /><ellipse cx={x - 8} cy="578" rx="4.5" ry="10" fill={H(c)} /><ellipse cx={x + 8} cy="578" rx="4.5" ry="10" fill={H(c)} /><circle cx={x - 6} cy="594" r="2" fill="#6b4a3a" /><circle cx={x + 6} cy="594" r="2" fill="#6b4a3a" /></>) },
  ballets: { slot: 'shoes', name: ['발레 신발', 'Ballet shoes'], c: 'peach', draw: (c) => pair((x) => <><path d={`M${x - 14} 600C${x - 17} 578 ${x - 9} 578 ${x} 590 ${x + 9} 578 ${x + 17} 578 ${x + 14} 600Q${x} 612 ${x - 14} 600Z`} fill={H(c)} /><path d={`M${x - 12} 582 ${x + 13} 552M${x + 12} 582 ${x - 13} 552M${x - 13} 552 ${x + 13} 528M${x + 13} 552 ${x - 13} 528`} stroke={H(c)} strokeWidth="4.5" strokeLinecap="round" /></>) },
  // ---- 머리 장식 ----
  crown: { slot: 'hat', name: ['왕관', 'A crown'], c: 'butter', draw: (c) => <g transform="translate(200 50) scale(3.8 3.4)"><Deco k="crown" c={c === 'butter' ? GOLD : c} /></g> },
  tiara: { slot: 'hat', name: ['티아라', 'A tiara'], c: 'sky', draw: (c) => <><path d="M132 100Q200 60 268 100" fill="none" stroke="#e8ecf4" strokeWidth="9" strokeLinecap="round" /><path d="M160 84 176 48 190 70 200 34 210 70 224 48 240 84Q200 64 160 84Z" fill="#eef1f8" /><Deco k="gem" x={200} y={60} c={c} s={1.6} /><Deco k="gem" x={170} y={74} c={c} s={0.8} /><Deco k="gem" x={230} y={74} c={c} s={0.8} /></> },
  ribbon: { slot: 'hat', name: ['큰 리본', 'A big ribbon'], c: 'red', draw: (c) => <Deco k="bow" x={256} y={84} c={c} s={3.2} r={22} /> },
  straw: { slot: 'hat', name: ['밀짚모자', 'A straw hat'], c: 'red', draw: (c) => <><ellipse cx="200" cy="104" rx="134" ry="28" fill="#f2cf8d" /><path d="M128 102C126 40 160 22 200 22S274 40 272 102Q200 122 128 102Z" fill="#f8dca4" /><path d="M128 84Q200 106 272 84V102Q200 124 128 102Z" fill={H(c)} /><Deco k="flower" x={252} y={96} c="white" s={1.6} /></> },
  party: { slot: 'hat', name: ['생일 모자', 'A party hat'], c: 'sky', draw: (c) => <><path d="M150 92 200-8 250 92Q200 112 150 92Z" fill={H(c)} stroke={H(c)} strokeWidth="6" strokeLinejoin="round" />{dots('butter', [[186, 66], [214, 50], [222, 84], [196, 36], [172, 90]], 'star', 0.9)}<circle cx="200" cy="-8" r="15" fill="#ff9fbc" /></> },
  witch: { slot: 'hat', name: ['마녀 모자', 'A witch hat'], c: 'purple', draw: (c) => <><ellipse cx="200" cy="98" rx="126" ry="24" fill={D(c)} /><path d="M140 96C160 40 190 10 236-8 226 14 250 50 262 96Q200 116 140 96Z" fill={H(c)} /><path d="M142 84Q200 104 258 80L263 96Q200 116 138 98Z" fill="#f4a261" /><Deco k="star" x={200} y={100} c="butter" s={1.2} /></> },
  flowers: { slot: 'hat', name: ['꽃 머리띠', 'A flower crown'], c: 'pink', draw: (c) => <><path d="M118 128Q200 44 282 128" fill="none" stroke="#8ccf93" strokeWidth="10" strokeLinecap="round" />{[[124, 122, 1.7], [146, 98, 2], [174, 82, 2.2], [202, 76, 2.5], [230, 82, 2.2], [256, 98, 2], [276, 122, 1.7]].map(([x, y, s], i) => <Deco key={x} k="flower" x={x} y={y} s={s} c={i % 2 ? c : 'white'} />)}</> },
  beret: { slot: 'hat', name: ['베레모', 'A beret'], c: 'red', draw: (c) => <><path d="M122 98C100 60 150 26 214 30 280 34 306 70 276 98Q200 74 122 98Z" fill={H(c)} /><path d="M206 32q-4-16 8-20" stroke={D(c)} strokeWidth="8" strokeLinecap="round" fill="none" /></> },
  catears: { slot: 'hat', name: ['고양이 귀', 'Cat ears'], c: 'brown', draw: (c) => <><path d="M116 120Q200 50 284 120" fill="none" stroke={D(c)} strokeWidth="8" strokeLinecap="round" />{mirror(<><path d="M124 108 122 44 176 78Z" fill={H(c)} stroke={H(c)} strokeWidth="9" strokeLinejoin="round" /><path d="M135 92 134 62 160 78Z" fill="#ffc2d1" stroke="#ffc2d1" strokeWidth="5" strokeLinejoin="round" /></>)}</> },
  bunnyears: { slot: 'hat', name: ['토끼 귀', 'Bunny ears'], c: 'white', draw: (c) => <><path d="M116 120Q200 50 284 120" fill="none" stroke={D(c)} strokeWidth="8" strokeLinecap="round" />{[-1, 1].map((s) => <g key={s} transform={`rotate(${s * 12} 200 120)`}><ellipse cx={200 + s * 34} cy="30" rx="19" ry="52" fill={H(c)} /><ellipse cx={200 + s * 34} cy="34" rx="9" ry="36" fill="#ffc2d1" /></g>)}</> },
  // ---- 목걸이·귀걸이 ----
  pearls: { slot: 'neck', name: ['진주 목걸이', 'A pearl necklace'], c: 'white', draw: (c) => <>{[-28, -20, -11, 0, 11, 20, 28].map((x) => <circle key={x} cx={200 + x} cy={284 - (x * x) / 62} r="5.5" fill={H(c)} stroke={D(c)} strokeWidth="1" />)}</> },
  /** 다락에서 꿴 목걸이. 색 자리에 구슬 목록이 들어간다 */
  beads: { slot: 'neck', name: ['내가 만든 목걸이', 'My own necklace'], c: 'round:pink,heart:red,round:sky', fixed: true, draw: (c) => <Necklace c={c} /> },
  locket: { slot: 'neck', name: ['하트 목걸이', 'A heart necklace'], c: 'red', draw: (c) => <><path d="M174 264Q200 306 226 264" fill="none" stroke={GOLD} strokeWidth="3.5" /><Deco k="heart" x={200} y={292} c={c} s={1.2} /></> },
  scarf: { slot: 'neck', name: ['목도리', 'A scarf'], c: 'red', draw: (c) => <><path d="M212 270 226 340 206 344 198 276Z" fill={D(c)} /><path d="M160 256Q200 288 240 256L244 276Q200 308 156 276Z" fill={H(c)} /><path d="M206 338 226 334 228 346 207 350Z" fill={L(c)} /></> },
  drops: { slot: 'ear', name: ['방울 귀걸이', 'Drop earrings'], c: 'sky', draw: (c) => <>{[114, 286].map((x) => <g key={x}><circle cx={x} cy="198" r="4" fill={GOLD} /><circle cx={x} cy="212" r="9" fill={H(c)} /><circle cx={x - 3} cy="209" r="2.5" fill="#fff" /></g>)}</> },
  stars: { slot: 'ear', name: ['별 귀걸이', 'Star earrings'], c: 'butter', draw: (c) => <>{[114, 286].map((x) => <Deco key={x} k="star" x={x} y={208} c={c === 'butter' ? GOLD : c} s={1.2} />)}</> },
  hoops: { slot: 'ear', name: ['하트 귀걸이', 'Heart earrings'], c: 'pink', draw: (c) => <>{[114, 286].map((x) => <Deco key={x} k="heart" x={x} y={209} c={c} s={1.2} />)}</> },
  // ---- 날개 ----
  fairywings: { slot: 'wings', name: ['요정 날개', 'Fairy wings'], c: 'sky', draw: (c) => mirror(<g opacity=".88"><path d="M190 300C120 170 30 190 34 260 40 312 130 330 190 316Z" fill={L(c)} /><path d="M190 312C120 320 60 360 78 410 110 440 170 380 192 326Z" fill={H(c)} /><path d="M184 302Q110 230 66 246M184 320Q120 350 100 392" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></g>) },
  monarch: { slot: 'wings', name: ['나비 날개', 'Butterfly wings'], c: 'purple', draw: (c) => mirror(<><path d="M190 304C130 170 20 170 22 250 26 316 130 330 190 318Z" fill={H(c)} /><path d="M190 314C120 316 50 350 72 414 110 450 176 384 192 328Z" fill={D(c)} /><circle cx="72" cy="240" r="17" fill={L(c)} /><circle cx="110" cy="272" r="11" fill="#ffe08a" /><circle cx="104" cy="384" r="14" fill={L(c)} /></>) },
  angel: { slot: 'wings', name: ['천사 날개', 'Angel wings'], c: 'white', draw: (c) => mirror(<><path d="M190 300C150 220 60 200 30 240 26 262 44 266 52 266 36 286 54 298 68 294 56 316 78 326 92 318 88 342 160 346 190 324Z" fill={H(c)} stroke={D(c)} strokeWidth="2" /><path d="M60 264Q110 262 160 290M74 292Q120 290 166 304" fill="none" stroke={D(c)} strokeWidth="4" strokeLinecap="round" opacity=".5" /></>) },
  // ---- 손에 드는 것 (손이 0,0) ----
  wand: { slot: 'hand', name: ['요술봉', 'A magic wand'], c: 'pink', draw: (c) => <><rect x="-4" y="-70" width="8" height="90" rx="4" fill={L(c)} /><Deco k="star" y={-82} c="butter" s={2.8} /><Deco k="bow" y={-52} c={c} s={1.1} /></> },
  umbrella: { slot: 'hand', name: ['우산', 'An umbrella'], c: 'sky', draw: (c) => <><rect x="-3.5" y="-150" width="7" height="170" rx="3.5" fill="#b07a56" /><path d="M-3 18q0 16 12 16 10 0 10-10" fill="none" stroke="#b07a56" strokeWidth="7" strokeLinecap="round" /><path d="M-92-96C-88-160-46-180 0-180S88-160 92-96Q74-112 56-96 28-114 0-96-28-114-56-96-74-112-92-96Z" fill={H(c)} /><path d="M-32-98Q-30-160 0-180 30-160 32-98 16-108 0-96-16-108-32-98Z" fill={L(c)} /></> },
  bouquet: { slot: 'hand', name: ['꽃다발', 'A bouquet'], c: 'pink', draw: (c) => <><path d="M-28-30 0 34 28-30Z" fill={L(c)} stroke={L(c)} strokeWidth="6" strokeLinejoin="round" />{[[-22, -38], [0, -50], [22, -38], [-12, -62], [12, -62], [0, -30]].map(([x, y], i) => <Deco key={x + '.' + y} k="flower" x={x} y={y} s={1.6} c={[c, 'white', 'butter', 'lavender', c, 'peach'][i]} />)}<Deco k="bow" y={0} c={c} s={1.5} /></> },
  balloon: { slot: 'hand', name: ['풍선', 'A balloon'], c: 'red', draw: (c) => <><path d="M0 10Q10-50 0-120" fill="none" stroke="#c9b6a8" strokeWidth="3" /><ellipse cy="-170" rx="42" ry="50" fill={H(c)} /><path d="M-7-118H7L0-126Z" fill={D(c)} /><ellipse cx="-15" cy="-188" rx="8" ry="13" fill="#fff" opacity=".6" /></> },
  // ---- 가방 (왼손이 0,0) ----
  heartbag: { slot: 'bag', name: ['하트 가방', 'A heart bag'], c: 'pink', draw: (c) => <><path d="M-18 34C-18-8 18-8 18 34" fill="none" stroke={D(c)} strokeWidth="5" /><Deco k="heart" y={38} c={c} s={3} /></> },
  basket: { slot: 'bag', name: ['바구니', 'A basket'], c: 'butter', draw: (c) => <><path d="M-30 32C-30-12 30-12 30 32" fill="none" stroke="#b98a5c" strokeWidth="6" /><Deco k="flower" x={-14} y={26} c={c} s={1.4} /><Deco k="berry" x={14} y={24} s={1.4} /><path d="M-36 30H36L28 64Q0 72-28 64Z" fill="#dca76e" /><path d="M-33 42H33M-30 54H30" stroke="#b98a5c" strokeWidth="4" /></> },
}

export const bySlot = (s: Slot) => Object.keys(WEAR).filter((k) => WEAR[k].slot === s && k !== 'beads')
/** 옷 고르는 판의 그림. 작은 귀걸이도 큰 드레스도 칸에 꽉 차게 맞춘다 */
export function WearIcon({ id, c }: { id: string; c?: string }) {
  const w = WEAR[id], k = c ?? w.c, svg = useRef<SVGSVGElement>(null), g = useRef<SVGGElement>(null)
  const one = w.slot === 'ear'
  useLayoutEffect(() => {
    // 귀걸이는 두 짝이 멀어서 한 짝만 크게 보여 준다
    if (one) { svg.current!.setAttribute('viewBox', '98 190 32 36'); return }
    const b = g.current!.getBBox(), m = Math.max(b.width, b.height) * 0.04
    if (b.width) svg.current!.setAttribute('viewBox', `${b.x - m} ${b.y - m} ${b.width + m * 2} ${b.height + m * 2}`)
  }, [id, one])
  return <svg ref={svg} viewBox="0 0 400 640"><g ref={g}>
    {w.hood?.(k)}{w.hood && <path d="M126 176C126 110 274 110 274 176 274 220 240 244 200 244S126 220 126 176Z" fill="#fff" opacity=".75" />}
    {w.draw(k)}
    {w.sleeve && <><g transform="translate(164 284) rotate(16)">{w.sleeve(k)}</g><g transform="translate(236 284) rotate(-16)">{w.sleeve(k)}</g></>}
  </g></svg>
}
