import { memo, type ReactNode } from 'react'
import { shade } from '../core/colors'
import { Deco } from '../doll/deco'

// ---- 사진 배경 (600×800) ----
const Sky = ({ a, b, id }: { a: string; b: string; id: string }) => <><defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect x="-600" width="1800" height="800" fill={`url(#${id})`} /></>
const cloud = (x: number, y: number, s: number, c = '#fff') => <g key={x + '.' + y} transform={`translate(${x} ${y}) scale(${s})`} fill={c} opacity=".9"><circle r="26" /><circle cx="30" cy="-12" r="32" /><circle cx="64" r="26" /><rect x="-10" y="2" width="84" height="24" rx="12" /></g>
const scatter = (n: number, f: (x: number, y: number, i: number) => ReactNode, y0: number, y1: number) => Array.from({ length: n }, (_, i) => f(-560 + ((i * 397) % 1720), y0 + ((i * 211) % (y1 - y0)), i))
const floor = (c: string, y = 640) => <path d={`M-600 ${y}Q300 ${y - 40} 1200 ${y}V800H-600Z`} fill={c} />

export const BACKDROPS: Record<string, { name: string; ask: string; en: string; art: () => ReactNode }> = {
  room: { name: '내 방', ask: '오늘은 어떤 모습으로 꾸며 볼까?', en: "Let's dress up!", art: () => <>
    <rect x="-600" width="1800" height="800" fill="#ffe4ea" />{Array.from({ length: 24 }, (_, i) => <rect key={i} x={-600 + i * 76} width="38" height="800" fill="#ffd9e2" />)}
    <rect x="60" y="90" width="190" height="230" rx="95" fill="#fff" /><rect x="74" y="104" width="162" height="202" rx="81" fill="#bfe6fb" />{cloud(110, 210, 0.8)}<path d="M155 104V306M74 210H236" stroke="#fff" strokeWidth="8" />
    <rect x="420" y="130" width="130" height="150" rx="18" fill="#fff" /><Deco k="rainbow" x={485} y={205} s={4.5} />
    <path d="M-600 640H1200V800H-600Z" fill="#f3cfa8" /><ellipse cx="300" cy="715" rx="250" ry="52" fill="#fff6ea" /><ellipse cx="300" cy="715" rx="205" ry="38" fill="#ffc7d6" />
  </> },
  birthday: { name: '생일잔치', ask: '오늘은 생일이야! 생일에는 어떻게 꾸밀까?', en: 'Happy birthday!', art: () => <>
    <Sky id="b1" a="#fff0c9" b="#ffd9e2" /><path d="M-600 70Q-300 190 0 80 300 200 600 80 900 190 1200 70" fill="none" stroke="#fff" strokeWidth="6" />
    {Array.from({ length: 25 }, (_, i) => { const x = -590 + i * 75, y = 100 + Math.abs(Math.sin((x / 600) * Math.PI)) * 42; return <path key={i} d={`M${x} ${y}h46l-23 52z`} fill={['#ff9fbc', '#9fd6f7', '#ffdf7e', '#9fe0c4', '#c9b3f2'][i % 5]} /> })}
    {[[70, 330, '#ff9fbc'], [130, 260, '#9fd6f7'], [520, 320, '#ffdf7e'], [470, 250, '#c9b3f2'], [-120, 300, '#9fe0c4'], [720, 290, '#ff9fbc']].map(([x, y, c]) => <g key={x as number}><path d={`M${x} ${+y + 60}q14 120-6 260`} stroke="#e8c9b8" strokeWidth="3" fill="none" /><ellipse cx={x} cy={y} rx="44" ry="54" fill={c as string} /><ellipse cx={+x - 15} cy={+y - 18} rx="8" ry="13" fill="#fff" opacity=".7" /></g>)}
    {floor('#ffc9a3')}<g transform="translate(480 690)"><rect x="-60" y="-60" width="120" height="60" rx="14" fill="#fff" /><rect x="-44" y="-105" width="88" height="50" rx="14" fill="#ffb3c8" /><rect x="-4" y="-140" width="8" height="36" rx="4" fill="#9fd6f7" /><path d="M0-165q12 14 0 24-12-10 0-24z" fill="#ffb347" /></g>
  </> },
  palace: { name: '궁전 무도회', ask: '궁전에서 무도회가 열린대! 어떻게 입고 갈까?', en: 'A palace ball!', art: () => <>
    <Sky id="p1" a="#e7dcfb" b="#fff0f4" />{[-480, -260, 40, 560, 860, 1080].map((x) => <g key={x}><rect x={x - 34} y="90" width="68" height="560" fill="#fff" /><rect x={x - 48} y="76" width="96" height="30" rx="12" fill="#ffe08a" /><rect x={x - 48} y="626" width="96" height="30" rx="12" fill="#ffe08a" /></g>)}
    <path d="M150 640V300A150 150 0 0 1 450 300V640Z" fill="#b9a4ea" /><path d="M170 640V300A130 130 0 0 1 430 300V640Z" fill="#5f6fb8" />{scatter(40, (x, y, i) => (x > 180 && x < 420 ? <Deco key={i} k="sparkle" x={x} y={y} c="#fff3c4" s={0.9} /> : null), 230, 600)}<Deco k="moon" x={360} y={270} c="#ffe9a8" s={4} />
    <path d="M300 0v60" stroke="#ffe08a" strokeWidth="8" /><path d="M190 60Q300 160 410 60Q300 90 190 60Z" fill="#ffe08a" />{[200, 250, 300, 350, 400].map((x, i) => <circle key={x} cx={x} cy={[78, 106, 116, 106, 78][i]} r="13" fill="#fffbe6" />)}
    {floor('#f7e4c8')}<path d="M180 800 250 640H350L420 800Z" fill="#f27a92" />
  </> },
  fairy: { name: '요정 숲', ask: '요정 숲에 놀러 가자! 무얼 입을까?', en: 'The fairy forest!', art: () => <>
    <Sky id="f1" a="#c9f0dd" b="#fdf6d8" />{[-420, -160, 40, 560, 780, 1020].map((x, i) => <g key={x}><rect x={x - 24} y="300" width="48" height="380" rx="20" fill="#b98c6a" />{[[0, 220, 120], [-70, 290, 80], [70, 290, 80]].map(([dx, y, r]) => <circle key={dx} cx={x + dx} cy={y} r={r} fill={['#8fd3a8', '#a7dfb4', '#7cc79b'][i % 3]} />)}</g>)}
    {floor('#a5dba0')}{[[90, 700, 1.3], [500, 720, 1.6], [430, 660, 0.9], [-100, 690, 1.5], [720, 700, 1.4]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><rect x="-13" y="-30" width="26" height="40" rx="12" fill="#fff6ea" /><path d="M-40-26C-40-70 40-70 40-26Q0-12-40-26Z" fill="#ff8fa3" /><circle cx="-14" cy="-44" r="6" fill="#fff" /><circle cx="12" cy="-38" r="7" fill="#fff" /></g>)}
    {scatter(46, (x, y, i) => <Deco key={i} k={i % 3 ? 'sparkle' : 'butterfly'} x={x} y={y} c={['#fffbe0', '#ffd1e0', '#d7c8ff'][i % 3]} s={i % 3 ? 1.1 : 1.6} />, 120, 640)}
  </> },
  sea: { name: '바닷속', ask: '바닷속 왕국에 초대받았어! 어떻게 꾸밀까?', en: 'Under the sea!', art: () => <>
    <Sky id="s1" a="#a6e6f7" b="#5fb3e6" />{[60, 220, 420, 640, -200].map((x) => <path key={x} d={`M${x} 0 ${x + 90} 0 ${x - 40} 800 ${x - 190} 800Z`} fill="#fff" opacity=".12" />)}{floor('#fbe2b4', 680)}
    {[[60, '#ff8fa3'], [530, '#c9b3f2'], [-180, '#ffb48a'], [760, '#ff9fbc']].map(([x, c]) => <path key={x} d={`M${x} 700V600M${x} 650Q${+x - 50} 640 ${+x - 46} 580M${x} 630Q${+x + 50} 610 ${+x + 46} 550M${x} 610V530`} fill="none" stroke={c as string} strokeWidth="26" strokeLinecap="round" />)}
    {[[140, 250, '#ffdf7e', 1], [470, 180, '#ff9fbc', -1], [500, 420, '#fffaf5', 1], [90, 450, '#c9b3f2', -1], [-150, 330, '#ff9fbc', 1], [740, 300, '#ffdf7e', -1]].map(([x, y, c, f]) => <g key={x as number} transform={`translate(${x} ${y}) scale(${f} 1)`}><path d="M-30 0-62-24V24Z" fill={shade(c as string, -0.12)} /><ellipse rx="40" ry="26" fill={c as string} /><circle cx="20" cy="-5" r="5" fill="#6b4a3a" /></g>)}
    {scatter(40, (x, y, i) => <circle key={i} cx={x} cy={y} r={5 + (i % 4) * 4} fill="#fff" opacity=".45" />, 60, 640)}
  </> },
  halloween: { name: '핼러윈', ask: '핼러윈이야! 무엇으로 변신해 볼까?', en: 'Trick or treat!', art: () => <>
    <Sky id="h1" a="#7a68b8" b="#f6b27d" /><circle cx="450" cy="170" r="80" fill="#fff1c2" />{cloud(60, 180, 1.3, '#9a89cf')}{cloud(640, 260, 1.2, '#9a89cf')}{floor('#7d6aa6')}
    {[[90, 690, 1.2], [510, 710, 1.5], [420, 660, 0.8], [-140, 690, 1.4], [740, 690, 1.2]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx="-24" rx="28" ry="34" fill="#f29a4a" /><ellipse cx="24" rx="28" ry="34" fill="#f29a4a" /><ellipse rx="28" ry="37" fill="#ffae5c" /><rect x="-5" y="-50" width="10" height="18" rx="5" fill="#7cb06a" /><circle cx="-13" cy="-6" r="5" fill="#6b3f2a" /><circle cx="13" cy="-6" r="5" fill="#6b3f2a" /><path d="M-13 8Q0 20 13 8" stroke="#6b3f2a" strokeWidth="5" fill="none" strokeLinecap="round" /></g>)}
    {[[130, 330], [490, 420], [-160, 380], [760, 400]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-34 40V-6A34 34 0 0 1 34-6V40L22 30 11 42 0 30-11 42-22 30Z" fill="#fff" opacity=".92" /><circle cx="-11" cy="-6" r="5" fill="#6b4a3a" /><circle cx="11" cy="-6" r="5" fill="#6b4a3a" /><ellipse cy="10" rx="5" ry="6" fill="#ff9fbc" /></g>)}
  </> },
  night: { name: '파자마 파티', ask: '친구들이랑 파자마 파티를 할 거야! 포근하게 입어 볼까?', en: 'Pajama party!', art: () => <>
    <Sky id="n1" a="#8f9fe0" b="#cdbdf2" />{scatter(60, (x, y, i) => <Deco key={i} k={i % 4 ? 'sparkle' : 'star'} x={x} y={y} c="#fff6cf" s={0.7 + (i % 3) * 0.4} />, 20, 520)}<Deco k="moon" x={130} y={150} c="#ffeeb0" s={7} />{cloud(400, 190, 1.4)}{cloud(-260, 260, 1.3)}{cloud(760, 220, 1.2)}
    {floor('#f7c6d4', 620)}{[[60, 690, '#9fd6f7'], [540, 700, '#ffdf7e'], [-150, 690, '#9fe0c4'], [760, 690, '#c9b3f2']].map(([x, y, c]) => <rect key={x} x={+x - 80} y={+y - 46} width="160" height="84" rx="38" fill={c as string} />)}
  </> },
  garden: { name: '꽃 축제', ask: '꽃 축제에 가자! 꽃이랑 잘 어울리는 건 뭘까?', en: 'A flower festival!', art: () => <>
    <Sky id="g1" a="#bfe6fb" b="#fff6e0" /><circle cx="90" cy="130" r="56" fill="#ffe08a" />{cloud(360, 130, 1.4)}{cloud(-200, 200, 1.2)}{cloud(700, 180, 1.3)}<path d="M-600 560Q-200 440 200 540T1200 520V800H-600Z" fill="#b8e2a8" />{floor('#9ed693', 620)}
    {scatter(70, (x, y, i) => <g key={i}><path d={`M${x} ${y}v26`} stroke="#6fb374" strokeWidth="5" /><Deco k="flower" x={x} y={y} c={['pink', 'butter', 'white', 'lavender', 'red'][i % 5]} s={1.7} /></g>, 590, 780)}
  </> },
  sky: { name: '무지개 하늘', ask: '무지개 위를 걸어 볼까? 반짝반짝하게 꾸며 보자!', en: 'Over the rainbow!', art: () => <>
    <Sky id="k1" a="#a9dcf8" b="#ffeaf2" />{['#ff9fb0', '#ffc48a', '#ffe58a', '#a6e3c4', '#a3d5f8', '#cbb6f3'].map((c, i) => <circle key={c} cx="300" cy="640" r={470 - i * 34} fill="none" stroke={c} strokeWidth="35" opacity=".85" />)}
    {[[-60, 660, 2.6], [150, 720, 2.4], [380, 720, 2.6], [600, 660, 2.6], [-330, 700, 2.8], [860, 700, 2.8], [1080, 720, 2.8], [-540, 720, 2.8]].map(([x, y, s]) => cloud(x, y, s))}<rect x="-600" y="730" width="1800" height="80" fill="#fff" opacity=".9" />
    {scatter(24, (x, y, i) => <Deco key={i} k="sparkle" x={x} y={y} c="#fff" s={1.4} />, 60, 560)}
  </> },
}
export const Backdrop = memo(({ k }: { k: string }) => <>{(BACKDROPS[k] ?? BACKDROPS.room).art()}</>)

// ---- 손에 쥐는 도구. 끝(닿는 곳)이 0,0 이고 오른쪽 아래로 뻗는다 ----
export const TOOLS: Record<string, (c: string) => ReactNode> = {
  lip: (c) => <g transform="rotate(-40)"><path d="M-9 6Q-9-6 7-10L9 6V24H-9Z" fill={c} /><rect x="-11" y="22" width="22" height="18" rx="3" fill="#ffe08a" /><rect x="-14" y="38" width="28" height="46" rx="8" fill="#ff8fa9" /></g>,
  blush: (c) => <g transform="rotate(-40)"><path d="M-24 4Q0-18 24 4L12 34H-12Z" fill={shade(c, 0.35)} /><path d="M-24 4Q0-18 24 4 0 14-24 4Z" fill={c} /><rect x="-9" y="32" width="18" height="14" rx="3" fill="#ffe08a" /><rect x="-7" y="44" width="14" height="60" rx="7" fill="#c9b3f2" /></g>,
  lid: (c) => <g transform="rotate(-40)"><ellipse cy="8" rx="9" ry="14" fill={c} /><rect x="-5" y="20" width="10" height="12" rx="3" fill="#ffe08a" /><rect x="-4" y="30" width="8" height="66" rx="4" fill="#9fd6f7" /></g>,
  art: (c) => <g transform="rotate(-40)"><path d="M0-2Q11 12 7 26H-7Q-11 12 0-2Z" fill={c} /><rect x="-7" y="24" width="14" height="14" rx="3" fill="#ffe08a" /><rect x="-6" y="36" width="12" height="62" rx="6" fill="#9fe0c4" /></g>,
  glitter: (c) => <g transform="rotate(-40)"><rect x="-16" y="10" width="32" height="54" rx="12" fill="#fff" opacity=".92" /><rect x="-16" y="30" width="32" height="34" rx="12" fill={c} opacity=".75" /><rect x="-12" y="0" width="24" height="14" rx="5" fill="#ffe08a" /><Deco k="star" y={46} c="#fffbe0" s={0.8} /></g>,
  sponge: () => <g transform="translate(26 24)"><rect x="-30" y="-24" width="60" height="46" rx="18" fill="#ffe58a" /><circle cx="-12" cy="-6" r="4" fill="#f2cc5c" /><circle cx="10" cy="2" r="5" fill="#f2cc5c" /><circle cx="14" cy="-12" r="3" fill="#f2cc5c" /><circle cx="-8" cy="10" r="3" fill="#f2cc5c" /></g>,
  shampoo: () => <g transform="translate(20 10)"><rect x="-20" y="10" width="42" height="64" rx="15" fill="#c9b3f2" /><rect x="-8" y="-4" width="18" height="16" rx="4" fill="#a98be0" /><rect x="-20" y="-12" width="30" height="11" rx="5.500" fill="#a98be0" /><Deco k="flower" y={42} x={1} c="white" s={1.3} /></g>,
  shower: () => <g transform="rotate(-35)"><rect x="-6" y="20" width="12" height="70" rx="6" fill="#cfd9e2" /><path d="M-26 10Q0-14 26 10L14 26H-14Z" fill="#aebccb" />{[-16, -5, 6, 17].map((x) => <path key={x} d={`M${x} 0v-16`} stroke="#8fd0f5" strokeWidth="4" strokeLinecap="round" />)}</g>,
  dryer: () => <g transform="rotate(8)"><rect x="4" y="-18" width="66" height="36" rx="17" fill="#ff9fbc" /><rect x="-6" y="-13" width="16" height="26" rx="5" fill="#f27a92" /><rect x="38" y="10" width="18" height="46" rx="9" fill="#f27a92" /><path d="M-14-8q-10-4-18 0M-14 6q-10-4-18 0" stroke="#ffd9a0" strokeWidth="4" fill="none" strokeLinecap="round" /></g>,
  comb: () => <g transform="rotate(-30)"><rect x="-32" y="10" width="64" height="18" rx="9" fill="#9fd6f7" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-27 + i * 7.2} y="-8" width="4.500" height="22" rx="2.200" fill="#9fd6f7" />)}</g>,
}
export const ToolIcon = ({ k, c = '#ff6f91' }: { k: string; c?: string }) => <svg viewBox={{ sponge: '-14 -10 80 80', shampoo: '-14 -14 100 100', shower: '-40 -30 120 110', dryer: '-44 -34 124 100', comb: '-44 -34 100 90' }[k] ?? '-30 -20 110 110'}>{TOOLS[k](c)}</svg>
