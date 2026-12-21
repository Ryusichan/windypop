// 드레스 살롱의 장소 그림. 틀은 손님과 같은 1000×1300 이고, 화면이 넓으면 양옆(-300~1300)까지 보인다.
// 손님의 발끝은 1250, 바닥은 1150 언저리부터.
import type { ReactNode } from 'react'

export type SceneId = 'salon' | 'picnic' | 'birthday' | 'fairy' | 'concert' | 'ball'
export const SCENE_BOX = '-300 0 1600 1300'

const Sky = ({ id, a, b }: { id: string; a: string; b: string }) => <><defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect x="-300" y="0" width="1600" height="1300" fill={`url(#${id})`} /></>
const Glow = ({ x, y, r, c, o = 0.5 }: { x: number; y: number; r: number; c: string; o?: number }) => <><defs><radialGradient id={`g${x}${y}${r}`}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#g${x}${y}${r})`} /></>
const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".92"><ellipse cx="0" cy="0" rx="90" ry="44" /><ellipse cx="-60" cy="14" rx="60" ry="34" /><ellipse cx="66" cy="16" rx="64" ry="32" /><ellipse cx="10" cy="-30" rx="56" ry="42" /></g>
const Star = ({ x, y, r, c = '#fff6c9' }: { x: number; y: number; r: number; c?: string }) => <path className="twinkle" style={{ animationDelay: `${(x * 7 + y) % 2000}ms` }} d={`M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`} fill={c} />
const Flower = ({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0v46" stroke="#6fae6a" strokeWidth="5" strokeLinecap="round" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-12" rx="10" ry="13" fill={c} transform={`rotate(${a})`} />)}<circle r="8" fill="#ffe08a" /></g>
const Floor = ({ c, d, y = 1130 }: { c: string; d: string; y?: number }) => <><rect x="-300" y={y} width="1600" height={1300 - y} fill={c} /><rect x="-300" y={y} width="1600" height="14" fill={d} opacity=".5" /></>

/** mirror 를 끄면 화장대: 큰 거울 없이 커튼과 화분만 (화장할 때는 얼굴을 비추는 둥근 거울을 Salon.tsx 가 따로 그린다) */
function Salon({ mirror = true }: { mirror?: boolean } = {}) {
  return <>
    <Sky id="sw" a="#ffeef3" b="#ffd9e5" />
    {Array.from({ length: 17 }, (_, i) => <rect key={i} x={-300 + i * 100} y="0" width="46" height="1130" fill="#ffffff" opacity=".28" />)}
    {/* 큰 거울 */}
    {mirror && <><path d="M190 1130V420a310 310 0 0 1 620 0v710Z" fill="#f6d9a8" /><path d="M222 1130V424a278 278 0 0 1 556 0v706Z" fill="#e9f4fb" />
    <path d="M300 300 380 220M330 400 470 260" stroke="#fff" strokeWidth="26" strokeLinecap="round" opacity=".7" /></>}
    {/* 커튼 */}
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s < 0 ? -300 : 1300} 0) scale(${s < 0 ? 1 : -1} 1)`}><path d="M0 0h260c-30 300-20 700 40 1130H0Z" fill="#ffb7c9" /><path d="M60 0c-10 380 0 760 40 1130M150 0c-14 380-6 760 60 1130" stroke="#f79ab3" strokeWidth="10" fill="none" opacity=".6" /><circle cx="200" cy="560" r="22" fill="#ffd56b" /></g>)}
    {/* 별 전구 */}
    <path d="M-300 70Q500 220 1300 70" stroke="#e8b6c4" strokeWidth="4" fill="none" />
    {Array.from({ length: 13 }, (_, i) => { const x = -240 + i * 125, y = 70 + Math.sin((i / 12) * Math.PI) * 150 * 0.5 * 2 * 0.5 + 10; return <g key={i}><Glow x={x} y={y + 30} r={46} c="#fff3b0" o={0.8} /><Star x={x} y={y + 30} r={20} c="#ffe08a" /></g> })}
    <Floor c="#f4cdbb" d="#e2ad97" />
    {/* 화분과 의자 */}
    <g transform="translate(-170 980)"><path d="M-50 150h100l-16-110h-68z" fill="#ffffff" /><circle cx="0" cy="0" r="70" fill="#9fd6a8" /><circle cx="-44" cy="-30" r="44" fill="#b6e2bd" /><circle cx="40" cy="-40" r="46" fill="#8fcb9a" /></g>
    <g transform="translate(1140 1000)"><rect x="-90" y="0" width="180" height="60" rx="30" fill="#ffc2d1" /><rect x="-70" y="-120" width="140" height="130" rx="50" fill="#ffd3de" /><path d="M-70 60v80M70 60v80" stroke="#f0b5c4" strokeWidth="12" strokeLinecap="round" /></g>
    <ellipse cx="500" cy="1252" rx="420" ry="54" fill="#ffffff" opacity=".7" /><ellipse cx="500" cy="1252" rx="360" ry="40" fill="#ffc8d6" />
  </>
}

function Picnic() {
  return <>
    <Sky id="pk" a="#9fd3f5" b="#e6f6ff" />
    <Glow x={1080} y={170} r={240} c="#fff3b0" o={0.9} /><circle cx="1080" cy="170" r="80" fill="#ffe27a" />
    <Cloud x={60} y={180} /><Cloud x={640} y={120} s={0.8} /><Cloud x={-200} y={380} s={0.7} />
    <path d="M-300 820Q100 640 520 800T1300 760V1300H-300Z" fill="#a8dc9a" /><path d="M-300 930Q300 800 760 900T1300 880V1300H-300Z" fill="#8fcf83" />
    <rect x="-300" y="1040" width="1600" height="260" fill="#7cc373" />
    {/* 나무 */}
    <g transform="translate(-140 1040)"><rect x="-26" y="-260" width="52" height="270" rx="20" fill="#b07a55" /><circle cx="0" cy="-330" r="160" fill="#7cc373" /><circle cx="-90" cy="-260" r="110" fill="#8fd084" /><circle cx="100" cy="-270" r="110" fill="#6fb867" />{[[-60, -360], [50, -300], [-10, -250], [90, -380]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="18" fill="#ff8fa3" />)}</g>
    {/* 돗자리와 바구니 */}
    <g transform="translate(1080 1150) skewX(-20)"><rect x="-200" y="-60" width="360" height="140" rx="14" fill="#fff" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-200 + i * 60} y="-60" width="30" height="140" fill="#ff9db5" opacity=".7" />)}{[0, 1, 2].map((i) => <rect key={i} x="-200" y={-60 + i * 48} width="360" height="22" fill="#ff9db5" opacity=".45" />)}</g>
    <g transform="translate(1110 1080)"><path d="M-70 0h140l-20 80h-100z" fill="#e0a86e" /><path d="M-50 0a50 50 0 0 1 100 0" fill="none" stroke="#c98a52" strokeWidth="10" /><circle cx="-24" cy="-8" r="20" fill="#ff6b6b" /><circle cx="18" cy="-10" r="18" fill="#ffd56b" /></g>
    {[[-260, 1180, '#ff9db5'], [-60, 1220, '#ffd56b'], [180, 1160, '#c0a6f0'], [860, 1230, '#ff9db5'], [1240, 1210, '#fff'], [760, 1150, '#ffd56b']].map(([x, y, c]) => <Flower key={String(x)} x={x as number} y={y as number} c={c as string} s={0.8} />)}
    <ellipse cx="500" cy="1254" rx="200" ry="26" fill="#3f7a3a" opacity=".18" />
  </>
}

function Birthday() {
  const balloons: [number, number, string][] = [[-220, 300, '#ff8fa3'], [-110, 240, '#ffd56b'], [-170, 420, '#8fcdf5'], [1150, 260, '#c0a6f0'], [1240, 380, '#ff8fa3'], [1080, 400, '#9fe0c4']]
  return <>
    <Sky id="bd" a="#fff6e2" b="#ffe7cf" />
    {Array.from({ length: 33 }, (_, i) => <circle key={i} cx={-300 + (i % 11) * 160 + (i > 10 && i < 22 ? 80 : 0)} cy={160 + Math.floor(i / 11) * 300} r="12" fill="#ffd8b8" />)}
    {[0, 1].map((r) => <g key={r}><path d={`M-300 ${60 + r * 90}Q500 ${200 + r * 90} 1300 ${60 + r * 90}`} stroke="#e7b48f" strokeWidth="4" fill="none" />{Array.from({ length: 12 }, (_, i) => { const x = -250 + i * 135 + r * 60, t = (x + 300) / 1600, y = 60 + r * 90 + 4 * t * (1 - t) * 140; return <path key={i} d={`M${x - 34} ${y}h68l-34 70z`} fill={['#ff8fa3', '#ffd56b', '#8fcdf5', '#9fe0c4', '#c0a6f0'][(i + r * 2) % 5]} /> })}</g>)}
    <Floor c="#f2c6a4" d="#dca37c" />
    {balloons.map(([x, y, c], i) => <g key={i} className="bob" style={{ animationDelay: `${i * 400}ms` }}><path d={`M${x} ${y + 92}q-14 80 10 200`} stroke="#c9a58c" strokeWidth="3" fill="none" /><ellipse cx={x} cy={y} rx="70" ry="88" fill={c} /><ellipse cx={x - 24} cy={y - 34} rx="14" ry="22" fill="#fff" opacity=".55" /></g>)}
    {/* 케이크 탁자 */}
    <g transform="translate(1100 950)"><rect x="-200" y="80" width="400" height="200" rx="20" fill="#ffffff" /><path d="M-200 80h400v60q-50 30-100 0-50 30-100 0-50 30-100 0-50 30-100 0z" fill="#ffc2d1" />
      <ellipse cx="0" cy="80" rx="150" ry="22" fill="#fff" /><rect x="-110" y="-40" width="220" height="120" rx="22" fill="#fff0e0" /><path d="M-110 0q28 24 55 0 28 24 55 0 28 24 55 0 28 24 55 0V-30a22 22 0 0 0-22-12h-176a22 22 0 0 0-22 12z" fill="#ff9db5" />
      {[-60, 0, 60].map((x) => <g key={x}><rect x={x - 7} y="-100" width="14" height="60" rx="6" fill="#8fcdf5" /><ellipse className="flick" cx={x} cy="-114" rx="9" ry="15" fill="#ffd56b" /></g>)}</g>
    {/* 선물 */}
    {[[-200, 1090, '#8fcdf5', '#ffd56b'], [-60, 1120, '#c0a6f0', '#ff8fa3']].map(([x, y, a, b]) => <g key={String(x)} transform={`translate(${x} ${y})`}><rect x="-60" y="0" width="120" height="100" rx="12" fill={a as string} /><rect x="-12" y="0" width="24" height="100" fill={b as string} /><path d="M0 0c-40-50-70 0 0 0 70 0 40-50 0 0" fill={b as string} /></g>)}
    <ellipse cx="500" cy="1254" rx="200" ry="26" fill="#8a5a3a" opacity=".16" />
  </>
}

function Fairy() {
  return <>
    <Sky id="fy" a="#6f6fc4" b="#c9a8e8" />
    {[[-200, 120], [100, 80], [380, 160], [700, 90], [960, 140], [1220, 70], [1100, 300], [-80, 300]].map(([x, y]) => <Star key={x} x={x} y={y} r={12} />)}
    <circle cx="880" cy="230" r="70" fill="#fff8d6" /><circle cx="910" cy="210" r="62" fill="#8d82d2" opacity=".0" />
    {[-260, -120, 1120, 1260].map((x, i) => <g key={x}><rect x={x - 30} y="200" width="60" height="980" fill={i % 2 ? '#5d4a8c' : '#6b569c'} /><circle cx={x} cy="230" r={170 - i * 10} fill={i % 2 ? '#4f8f84' : '#5aa196'} /><circle cx={x - 60} cy="330" r="110" fill="#4f8f84" opacity=".8" /></g>)}
    <path d="M-300 1000Q500 920 1300 1000V1300H-300Z" fill="#7cb9a3" /><rect x="-300" y="1110" width="1600" height="190" fill="#6aa892" />
    {/* 빛나는 버섯 */}
    {[[-180, 1150, 1.2, '#ff9db5'], [1150, 1130, 1.4, '#8fcdf5'], [980, 1200, 0.8, '#ffd56b'], [-20, 1220, 0.7, '#c0a6f0']].map(([x, y, s, c]) => <g key={String(x)} transform={`translate(${x} ${y}) scale(${s})`}><Glow x={0} y={-60} r={150} c={c as string} o={0.6} /><rect x="-18" y="-60" width="36" height="70" rx="14" fill="#fff4e8" /><path d="M-80 -50a80 70 0 0 1 160 0z" fill={c as string} /><circle cx="-34" cy="-80" r="10" fill="#fff" /><circle cx="20" cy="-96" r="8" fill="#fff" /></g>)}
    {/* 반딧불 */}
    {Array.from({ length: 16 }, (_, i) => { const x = -260 + ((i * 397) % 1560), y = 380 + ((i * 251) % 700); return <g key={i} className="twinkle" style={{ animationDelay: `${i * 230}ms` }}><Glow x={x} y={y} r={26} c="#fff7a8" o={0.9} /><circle cx={x} cy={y} r="5" fill="#fffbd6" /></g> })}
    {[[-240, 1240, '#ff9db5'], [120, 1200, '#fff'], [840, 1220, '#ffd56b'], [1240, 1250, '#c0a6f0']].map(([x, y, c]) => <Flower key={String(x)} x={x as number} y={y as number} c={c as string} s={0.7} />)}
    <ellipse cx="500" cy="1254" rx="200" ry="26" fill="#2d4d44" opacity=".22" />
  </>
}

function Concert() {
  return <>
    <Sky id="ct" a="#5b3f73" b="#8a5b86" />
    <path d="M200 0h600l240 1130H-40Z" fill="#fff6d8" opacity=".18" />
    <Glow x={500} y={700} r={560} c="#fff0c0" o={0.35} />
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s < 0 ? -300 : 1300} 0) scale(${s < 0 ? 1 : -1} 1)`}><path d="M0 0h330c-40 380-20 760 30 1130H0Z" fill="#e2577a" />{[50, 130, 210, 280].map((x) => <path key={x} d={`M${x} 0c-12 380 0 760 ${30 + x / 10} 1130`} stroke="#c94468" strokeWidth="14" fill="none" opacity=".6" />)}<path d="M330 560q-60 30-150 0" stroke="#ffd56b" strokeWidth="16" fill="none" strokeLinecap="round" /></g>)}
    <path d="M-300 0h1600v120q-100 60-200 0-100 60-200 0-100 60-200 0-100 60-200 0-100 60-200 0-100 60-200 0-100 60-200 0-100 60-200 0z" fill="#c94468" /><path d="M-300 110q100 60 200 0 100 60 200 0 100 60 200 0 100 60 200 0 100 60 200 0 100 60 200 0 100 60 200 0 100 60 200 0" stroke="#ffd56b" strokeWidth="10" fill="none" />
    <rect x="-300" y="1120" width="1600" height="180" fill="#c58a5d" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-300 + i * 200} 1120v180`} stroke="#a8724a" strokeWidth="4" />)}<rect x="-300" y="1120" width="1600" height="16" fill="#e0a877" />
    {/* 꽃다발과 음표 */}
    {[[-120, 1100], [1120, 1100]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-40 0h80l-20 90h-40z" fill="#fff" />{[[-30, -20, '#ff9db5'], [20, -30, '#ffd56b'], [-5, -60, '#fff'], [34, -6, '#c0a6f0'], [-40, 10, '#ff8fa3']].map(([a, b, c]) => <circle key={String(a) + b} cx={a as number} cy={b as number} r="24" fill={c as string} />)}</g>)}
    {[[-180, 400], [1180, 330], [-60, 640], [1080, 600]].map(([x, y], i) => <g key={i} className="bob" style={{ animationDelay: `${i * 500}ms` }} fill="#ffe08a"><ellipse cx={x} cy={y} rx="26" ry="20" transform={`rotate(-20 ${x} ${y})`} /><rect x={x + 20} y={y - 110} width="8" height="110" /><path d={`M${x + 28} ${y - 110}q40 10 40 50`} stroke="#ffe08a" strokeWidth="8" fill="none" /></g>)}
    <ellipse cx="500" cy="1254" rx="220" ry="28" fill="#3a1f2a" opacity=".25" />
  </>
}

function Ball() {
  return <>
    <Sky id="bl" a="#e9defa" b="#f7eefc" />
    {/* 창문 너머 밤하늘 */}
    {[-180, 1180].map((x) => <g key={x}><path d={`M${x - 110} 900V380a110 110 0 0 1 220 0v520z`} fill="#4b4a8c" /><path d={`M${x} 270v630M${x - 110} 560h220`} stroke="#f6e7c8" strokeWidth="12" /><path d={`M${x - 110} 900V380a110 110 0 0 1 220 0v520z`} fill="none" stroke="#f6e7c8" strokeWidth="18" /><Star x={x - 50} y={420} r={12} /><Star x={x + 50} y={700} r={10} /><Star x={x + 40} y={360} r={8} /></g>)}
    {/* 기둥 */}
    {[40, 960].map((x) => <g key={x}><rect x={x - 46} y="120" width="92" height="1010" fill="#fbf5ee" />{[0, 1, 2, 3].map((i) => <rect key={i} x={x - 30 + i * 18} y="140" width="8" height="970" fill="#efe2d4" />)}<rect x={x - 66} y="100" width="132" height="40" rx="10" fill="#f6e7c8" /><rect x={x - 66} y="1090" width="132" height="40" rx="10" fill="#f6e7c8" /></g>)}
    <path d="M-300 0h1600v90H-300z" fill="#f6e7c8" />
    {/* 샹들리에 */}
    <g transform="translate(500 0)"><path d="M0 0v120" stroke="#d9b15f" strokeWidth="6" /><Glow x={0} y={200} r={260} c="#fff3c0" o={0.7} /><path d="M-200 180q200 120 400 0" stroke="#d9b15f" strokeWidth="10" fill="none" /><path d="M-130 150q130 80 260 0" stroke="#d9b15f" strokeWidth="8" fill="none" />
      {[-200, -100, 0, 100, 200].map((x, i) => <g key={x}><rect x={x - 8} y={x * x / 400 + 120} width="16" height="40" rx="6" fill="#fff" /><ellipse className="flick" style={{ animationDelay: `${i * 180}ms` }} cx={x} cy={x * x / 400 + 108} rx="9" ry="16" fill="#ffd56b" /></g>)}
      {[-150, -50, 50, 150].map((x) => <path key={x} d={`M${x} ${200 + Math.abs(x) / 6}l-10 24 10 24 10-24z`} fill="#dff3ff" />)}</g>
    {/* 대리석 바닥과 붉은 융단 */}
    <rect x="-300" y="1130" width="1600" height="170" fill="#f2e8f7" />{Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${-300 + i * 100} 1130l${(i - 8) * 30} 170`} stroke="#e1d2ea" strokeWidth="4" />)}<path d="M-300 1200H1300" stroke="#e1d2ea" strokeWidth="4" />
    <path d="M330 1130h340l120 170H210Z" fill="#d9466a" /><path d="M345 1130h310" stroke="#ffd56b" strokeWidth="8" />
    {[[-220, 1000, '#ff9db5'], [1220, 1000, '#c0a6f0']].map(([x, y, c]) => <g key={String(x)} transform={`translate(${x} ${y})`}><path d="M-50 130h100l-14-90h-72z" fill="#f6e7c8" />{[[-34, 10], [0, -14], [34, 10], [-14, 30], [18, 34]].map(([a, b]) => <circle key={a + '' + b} cx={a} cy={b} r="26" fill={c as string} />)}</g>)}
    <ellipse cx="500" cy="1254" rx="220" ry="28" fill="#6a3a5a" opacity=".18" />
  </>
}

/** 화장대 (화장할 때의 뒷그림) */
export const Vanity = () => <Salon mirror={false} />
export const SCENES: Record<SceneId, () => ReactNode> = { salon: Salon, picnic: Picnic, birthday: Birthday, fairy: Fairy, concert: Concert, ball: Ball }
export const Scene = ({ k }: { k: SceneId }) => { const S = SCENES[k]; return <S /> }
