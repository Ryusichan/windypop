// 받은 그림이 없는 낱말을 '도톰한 장난감' 모양으로 다시 그린 것 (보호자가 2026-12-30 에 고른 방식).
// 빛 번짐(그라데이션)·밝은 점·바닥 그림자를 손으로 넣는다. 느려지지 않게 흐림 필터는 쓰지 않는다.
// pics.tsx 의 PICS 가 납작한 그림(TEMP) 위에 이것을 덮는다. 받은 그림(word/낱말.webp)이 오면 그것이 다시 이긴다.
import type { ReactNode } from 'react'

const S = (kids: ReactNode) => <svg viewBox="0 0 100 100">{kids}</svg>
type Stop = [number, string, number?]
const stops = (s: Stop[]) => s.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a ?? 1} />)
/** 둥근 빛 번짐: 왼쪽 위가 밝다 */
const rg = (id: string, s: Stop[], cx = 36, cy = 30, r = 80) => <radialGradient id={id} cx={cx + '%'} cy={cy + '%'} r={r + '%'}>{stops(s)}</radialGradient>
/** 곧은 빛 번짐: 위에서 아래로 (x 를 1 로 주면 왼쪽에서 오른쪽) */
const lg = (id: string, s: Stop[], x = 0, y = 1) => <linearGradient id={id} x1="0" y1="0" x2={x} y2={y}>{stops(s)}</linearGradient>
/** 바닥 그림자 */
const floor = (w = 30, y = 93) => <><defs><radialGradient id="p2sh">{stops([[0, '#5a3a2a', 0.36], [1, '#5a3a2a', 0]])}</radialGradient></defs><ellipse cx="50" cy={y} rx={w} ry="5" fill="url(#p2sh)" /></>
/** 밝은 점 */
const glint = (x: number, y: number, rx: number, ry: number, rot = -25, o = 0.75) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={o} transform={`rotate(${rot} ${x} ${y})`} />
/** 잎 한 장 (d 는 잎 모양, v 는 잎맥) */
const leafOf = (id: string, d: string, v: string) => <><defs>{lg(id, [[0, '#b7ec9a'], [1, '#4fae6a']], 1, 1)}</defs><path d={d} fill={`url(#${id})`} /><path d={v} fill="none" stroke="#3f9458" strokeWidth="1.6" strokeLinecap="round" /></>
const star5 = (R: number, r: number, cx = 50, cy = 52) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = ((-90 + i * 36) * Math.PI) / 180, q = i % 2 ? r : R; return `${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}` }).join('L') + 'z'

const GRAPES: [number, number][] = [[34, 36], [50, 34], [66, 36], [42, 49], [58, 49], [34, 61], [50, 63], [66, 61], [42, 74], [58, 74], [50, 86]]
const PETALS = [0, 72, 144, 216, 288]

export const RICH: Record<string, ReactNode> = {
  lemon: S(<>{floor(30)}<defs>{rg('p2lemon', [[0, '#fffbc2'], [0.5, '#ffe14f'], [1, '#e2a91c']])}</defs>
    {leafOf('p2lemonl', 'M62 28c2-9 9-14 19-14-2 10-9 15-19 14z', 'M64 27c4-5 9-8 14-10')}
    <path d="M14 54c0-22 20-34 40-30 6-6 14-2 12 6 16 10 20 32 4 46-18 14-52 8-56-22z" fill="url(#p2lemon)" />
    <path d="M22 66c8 16 30 20 44 10" fill="none" stroke="#fff3a0" strokeWidth="3" strokeLinecap="round" opacity=".45" />
    <g fill="#d99a14" opacity=".4"><circle cx="46" cy="58" r=".9" /><circle cx="56" cy="50" r=".9" /><circle cx="60" cy="64" r=".9" /><circle cx="40" cy="70" r=".9" /><circle cx="52" cy="72" r=".9" /><circle cx="66" cy="54" r=".9" /><circle cx="34" cy="58" r=".9" /></g>
    {glint(31, 44, 5, 10, 28, 0.7)}{glint(27, 38, 2, 3.5, 28, 0.95)}</>),
  grape: S(<>{floor(24, 95)}<defs>{rg('p2grape', [[0, '#d9bdfb'], [0.45, '#9a6be0'], [1, '#5b33a6']], 34, 28, 78)}</defs>
    <path d="M50 26c0-8 4-12 10-15" fill="none" stroke="#7a5236" strokeWidth="4" strokeLinecap="round" />
    {leafOf('p2grapel', 'M56 17c8-7 19-5 23 4-8 5-17 3-23-4z', 'M58 17c6-2 12-1 18 3')}
    {GRAPES.map(([x, y]) => <g key={x + '.' + y}><circle cx={x} cy={y} r="9.6" fill="url(#p2grape)" /><circle cx={x - 3.2} cy={y - 3.4} r="2.1" fill="#fff" opacity=".75" /></g>)}</>),
  peach: S(<>{floor(30)}<defs>{rg('p2peach', [[0, '#ffe3cf'], [0.5, '#ffb19a'], [1, '#ea6f6c']])}</defs>
    {leafOf('p2peachl', 'M52 24c2-10 12-16 24-14-2 10-12 16-24 14z', 'M54 23c6-5 13-9 20-11')}
    <path d="M50 26c-22-10-40 6-38 28 2 20 18 34 38 34s36-14 38-34c2-22-16-38-38-28z" fill="url(#p2peach)" />
    <path d="M50 27c-7 14-7 38 0 60" fill="none" stroke="#e0605f" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
    <ellipse cx="68" cy="62" rx="12" ry="14" fill="#ff7f8e" opacity=".28" />
    {glint(29, 46, 5.5, 10, 22, 0.6)}{glint(25, 39, 2, 3.5, 22, 0.95)}</>),
  // 손잡이는 그리지 않는다: 과일을 담았을 때 과일 위를 가로질러 어색했다 (보호자, 2026-12-30)
  basket: S(<>{floor(40)}<defs>{lg('p2bask', [[0, '#f7d7a4'], [1, '#d59d5c']])}</defs>
    <path d="M10 46h80l-9 36c-1 5-5 8-10 8H29c-5 0-9-3-10-8z" fill="url(#p2bask)" />
    <g fill="none" stroke="#c08a4c" strokeWidth="3" strokeLinecap="round"><path d="M15 58c12 5 24-5 35 0s23-5 35 0" /><path d="M18 70c11 5 21-5 32 0s21-5 32 0" /><path d="M21 81c10 4 19-4 29 0s19-4 29 0" /></g>
    <g stroke="#e9c48e" strokeWidth="2.4" strokeLinecap="round" opacity=".9"><path d="M30 54l3 34M50 54v35M70 54l-3 34" /></g>
    <rect x="7" y="41" width="86" height="10" rx="5" fill="#b77c45" /><rect x="10" y="42.500" width="80" height="3" rx="1.500" fill="#e2b47a" /></>),
  gift: S(<>{floor(40)}<defs>{lg('p2gift', [[0, '#ffb3c7'], [1, '#f2789a']])}{lg('p2giftl', [[0, '#ffcbd8'], [1, '#ff9db5']])}{lg('p2giftr', [[0, '#fff0a8'], [1, '#f6b93a']])}</defs>
    <rect x="16" y="44" width="68" height="46" rx="7" fill="url(#p2gift)" /><rect x="16" y="46" width="68" height="7" fill="#c9547a" opacity=".3" />
    <rect x="44" y="44" width="12" height="46" fill="url(#p2giftr)" />
    <rect x="12" y="32" width="76" height="16" rx="6" fill="url(#p2giftl)" /><rect x="44" y="32" width="12" height="16" fill="url(#p2giftr)" /><rect x="16" y="34.500" width="24" height="3" rx="1.500" fill="#fff" opacity=".6" />
    <path d="M50 32C40 12 22 17 27 28c3 6 15 5 23 4z" fill="url(#p2giftr)" /><path d="M50 32c10-20 28-15 23-4-3 6-15 5-23 4z" fill="url(#p2giftr)" />
    <path d="M47 30c-6-8-13-9-16-6M53 30c6-8 13-9 16-6" fill="none" stroke="#fff6c9" strokeWidth="2" strokeLinecap="round" opacity=".9" />
    <circle cx="50" cy="31" r="5" fill="#f2a52c" /><circle cx="48.500" cy="29.500" r="1.600" fill="#fff" opacity=".8" />
    <rect x="22" y="58" width="5" height="24" rx="2.500" fill="#fff" opacity=".35" /></>),
  candle: S(<>{floor(20)}<defs>{rg('p2cglow', [[0, '#ffe08a', 0.75], [1, '#ffe08a', 0]], 50, 50, 50)}{lg('p2cfl', [[0, '#ffd45a'], [1, '#ff8a3c']])}{lg('p2cbody', [[0, '#a6d6f2'], [0.35, '#e9f6ff'], [1, '#86bfe2']], 1, 0)}</defs>
    <circle cx="50" cy="22" r="20" fill="url(#p2cglow)" />
    <path d="M50 6c10 12 10 22 0 28-10-6-10-16 0-28z" fill="url(#p2cfl)" /><path d="M50 17c4.500 6 4.500 11 0 15-4.500-4-4.500-9 0-15z" fill="#fff6b8" />
    <path d="M50 32v6" stroke="#6b4a3a" strokeWidth="2" strokeLinecap="round" />
    <rect x="39" y="38" width="22" height="52" rx="6" fill="url(#p2cbody)" />
    <g stroke="#ff9db5" strokeWidth="4.500" strokeLinecap="round" opacity=".85"><path d="M41 55l18-8M41 70l18-8M41 85l18-8" /></g>
    <path d="M39 44c0-8 22-8 22 0 0 6-4 3-5 9-1 4-5 4-5-1 0-4-4-3-5 2-1 4-7 2-7-10z" fill="#f4fbff" /></>),
  balloon: S(<><defs>{rg('p2ball', [[0, '#ffc2cc'], [0.45, '#ff7d93'], [1, '#d94869']], 34, 28, 82)}</defs>
    <path d="M50 72c3 7-5 11 0 20" fill="none" stroke="#b9a79b" strokeWidth="2" strokeLinecap="round" />
    <path d="M44 66h12l-6 9z" fill="#d94869" /><ellipse cx="50" cy="38" rx="27" ry="31" fill="url(#p2ball)" />
    <path d="M32 56c8 10 22 12 32 4" fill="none" stroke="#ffd0d8" strokeWidth="2.600" strokeLinecap="round" opacity=".5" />
    {glint(38, 24, 6, 10, 24, 0.7)}{glint(34, 17, 2.200, 3.600, 24, 0.95)}</>),
  drum: S(<>{floor(40)}<defs>{lg('p2drum', [[0, '#e85d83'], [0.3, '#ff9db5'], [0.75, '#f0708f'], [1, '#c9456d']], 1, 0)}{rg('p2drumt', [[0, '#fffdf6'], [1, '#f1dfc4']], 40, 35, 75)}{lg('p2drums', [[0, '#e3b27c'], [1, '#a9713e']])}</defs>
    <g stroke="url(#p2drums)" strokeWidth="5" strokeLinecap="round"><path d="M30 10l15 22M70 10 55 32" /></g><circle cx="29" cy="9" r="5" fill="#f3d2a4" /><circle cx="71" cy="9" r="5" fill="#f3d2a4" />
    <path d="M14 44v32c0 8 16 14 36 14s36-6 36-14V44z" fill="url(#p2drum)" />
    <path d="M14 50l12 30 12-28 12 34 12-34 12 28 12-30" fill="none" stroke="#ffe08a" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M14 74c0 8 16 14 36 14s36-6 36-14" fill="none" stroke="#f6b93a" strokeWidth="5" />
    <ellipse cx="50" cy="44" rx="36" ry="13" fill="#f6b93a" /><ellipse cx="50" cy="43" rx="32" ry="10.500" fill="url(#p2drumt)" /><ellipse cx="40" cy="40" rx="12" ry="3" fill="#fff" opacity=".7" /></>),
  sun: S(<><defs>{rg('p2sun', [[0, '#fff6b0'], [0.55, '#ffd84d'], [1, '#f6a623']], 40, 34, 75)}{lg('p2sunr', [[0, '#ffd45a'], [1, '#ff9f2e']])}</defs>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M50 4l6 14H44z" fill="url(#p2sunr)" stroke="url(#p2sunr)" strokeWidth="4" strokeLinejoin="round" transform={`rotate(${a} 50 50)`} />)}
    <circle cx="50" cy="50" r="27" fill="#f09a1e" /><circle cx="50" cy="48.500" r="27" fill="url(#p2sun)" />
    <ellipse cx="41" cy="48" rx="3" ry="4" fill="#6b4a3a" /><ellipse cx="59" cy="48" rx="3" ry="4" fill="#6b4a3a" /><circle cx="42" cy="46.500" r="1.100" fill="#fff" /><circle cx="60" cy="46.500" r="1.100" fill="#fff" />
    <path d="M43 57q7 6 14 0" fill="none" stroke="#6b4a3a" strokeWidth="2.600" strokeLinecap="round" /><ellipse cx="34" cy="56" rx="4.500" ry="3" fill="#ff9db5" opacity=".75" /><ellipse cx="66" cy="56" rx="4.500" ry="3" fill="#ff9db5" opacity=".75" />
    {glint(38, 33, 7, 3.500, -30, 0.6)}</>),
  moon: S(<><defs>{rg('p2moon', [[0, '#fffbd0'], [0.55, '#ffe27a'], [1, '#f2b63c']], 30, 30, 85)}</defs>
    <path d="M62 14a40 40 0 1 0 22 60A34 34 0 0 1 62 14z" fill="#e0a22c" /><path d="M62 12a40 40 0 1 0 22 60A34 34 0 0 1 62 12z" fill="url(#p2moon)" />
    <circle cx="42" cy="44" r="4.500" fill="#f2b63c" opacity=".55" /><circle cx="53" cy="66" r="5.500" fill="#f2b63c" opacity=".55" /><circle cx="34" cy="62" r="3" fill="#f2b63c" opacity=".5" />
    <path d="M30 40c2-10 8-17 16-21" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
    <g fill="#fff3b0"><path d={star5(7, 3, 78, 30)} /><path d={star5(4.500, 2, 88, 50)} /></g></>),
  cloud: S(<><defs>{lg('p2cloud', [[0, '#ffffff'], [0.6, '#f3f9ff'], [1, '#c9e2f5']])}</defs>
    <ellipse cx="50" cy="80" rx="34" ry="4" fill="#7fa9c9" opacity=".22" />
    <g fill="url(#p2cloud)"><circle cx="30" cy="58" r="17" /><circle cx="52" cy="46" r="23" /><circle cx="73" cy="58" r="15" /><rect x="24" y="54" width="56" height="21" rx="10.500" /></g>
    {glint(44, 34, 9, 4, -20, 0.9)}{glint(25, 49, 4, 2.200, -30, 0.8)}</>),
  tree: S(<>{floor(30)}<defs>{lg('p2trunk', [[0, '#8f6240'], [0.4, '#c19068'], [1, '#7c5234']], 1, 0)}{rg('p2tree', [[0, '#b9efa0'], [0.5, '#6fca86'], [1, '#3f9a62']], 36, 28, 80)}</defs>
    <path d="M44 56h12l2 34H42z" fill="url(#p2trunk)" /><path d="M50 62l9-8" stroke="#8f6240" strokeWidth="4" strokeLinecap="round" />
    <circle cx="31" cy="50" r="17" fill="#3f9a62" /><circle cx="69" cy="50" r="17" fill="#3f9a62" />
    <circle cx="31" cy="47" r="17" fill="url(#p2tree)" /><circle cx="69" cy="47" r="17" fill="url(#p2tree)" /><circle cx="50" cy="33" r="26" fill="url(#p2tree)" />
    <g fill="#d8f7c4" opacity=".75"><ellipse cx="40" cy="22" rx="8" ry="4.500" transform="rotate(-25 40 22)" /><ellipse cx="24" cy="40" rx="4.500" ry="2.600" transform="rotate(-25 24 40)" /><ellipse cx="64" cy="38" rx="4.500" ry="2.600" transform="rotate(-25 64 38)" /></g>
    <g fill="#ff7d93"><circle cx="58" cy="30" r="3.400" /><circle cx="38" cy="44" r="3.400" /><circle cx="70" cy="52" r="3.400" /></g></>),
  leaf: S(<>{floor(20)}<defs>{lg('p2leaf', [[0, '#c2f0a2'], [0.5, '#7fcf8f'], [1, '#3f9a62']], 1, 1)}</defs>
    <path d="M50 78v12" stroke="#7a5236" strokeWidth="4" strokeLinecap="round" />
    <path d="M50 8c28 12 34 44 12 74-5 4-19 4-24 0C16 52 22 20 50 8z" fill="url(#p2leaf)" />
    <path d="M50 8c28 12 34 44 12 74-4 3-9 4-12 4z" fill="#2f7f52" opacity=".16" />
    <g fill="none" stroke="#3f9458" strokeWidth="2.400" strokeLinecap="round"><path d="M50 20v60" /><path d="M50 36l13-9M50 50l15-9M50 64l12-8M50 42l-13-9M50 56l-15-9M50 70l-11-7" strokeWidth="1.800" /></g>
    {glint(36, 34, 4, 11, 18, 0.45)}</>),
  heart: S(<>{floor(26, 94)}<defs>{rg('p2heart', [[0, '#ffc2cc'], [0.5, '#ff7d93'], [1, '#dc4a6b']], 32, 26, 85)}</defs>
    <path d="M50 90C20 68 8 50 8 36a20 20 0 0 1 42-6 20 20 0 0 1 42 6c0 14-12 32-42 54z" fill="#c63d5f" />
    <path d="M50 86C20 64 8 46 8 32a20 20 0 0 1 42-6 20 20 0 0 1 42 6c0 14-12 32-42 54z" fill="url(#p2heart)" />
    <path d="M22 58c8 10 18 18 28 24" fill="none" stroke="#ffd0d8" strokeWidth="2.600" strokeLinecap="round" opacity=".45" />
    {glint(27, 28, 8, 5, -35, 0.7)}{glint(19, 37, 2.400, 3.600, 10, 0.9)}</>),
  flower: S(<><defs>{lg('p2petal', [[0, '#ffd3de'], [1, '#ff7fa2']])}{rg('p2fmid', [[0, '#fff3a8'], [1, '#f6a623']], 38, 32, 75)}</defs>
    {PETALS.map((a) => <g key={a} transform={`rotate(${a} 50 50)`}><ellipse cx="50" cy="27" rx="14.500" ry="19" fill="#e9608a" /><ellipse cx="50" cy="26" rx="14" ry="18" fill="url(#p2petal)" /><path d="M50 14v22" stroke="#ffe6ec" strokeWidth="2" strokeLinecap="round" opacity=".7" /></g>)}
    <circle cx="50" cy="51" r="13" fill="#e0901c" /><circle cx="50" cy="50" r="13" fill="url(#p2fmid)" />
    <g fill="#e0901c" opacity=".55"><circle cx="46" cy="50" r="1.300" /><circle cx="52" cy="46" r="1.300" /><circle cx="54" cy="53" r="1.300" /><circle cx="48" cy="55" r="1.300" /></g>{glint(45, 44, 4, 2.200, -30, 0.8)}</>),
  star: S(<>{floor(26, 94)}<defs>{lg('p2star', [[0, '#fff3ae'], [0.5, '#ffd456'], [1, '#f4a52b']])}{lg('p2stari', [[0, '#fffad6'], [1, '#ffe07c']])}</defs>
    <path d={star5(37, 18, 50, 54)} fill="#e08f1f" stroke="#e08f1f" strokeWidth="10" strokeLinejoin="round" />
    <path d={star5(37, 18, 50, 51)} fill="url(#p2star)" stroke="url(#p2star)" strokeWidth="10" strokeLinejoin="round" />
    <path d={star5(25, 12.500, 50, 51)} fill="url(#p2stari)" stroke="url(#p2stari)" strokeWidth="7" strokeLinejoin="round" opacity=".85" />
    <path d="M31 31q7-9 15-11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".85" />
    <g fill="#fff"><path d={star5(6, 2.400, 82, 22)} /><path d={star5(4, 1.600, 18, 76)} opacity=".85" /></g></>),
}

/* ───────── 둘째 묶음: 장소·탈것·잔치·기분·날씨·식물·집 짓기·방향·모양 ───────── */
const ARROW = 'M12 50 46 20v18h40v24H46v18z'
const wheel2 = (x: number, y: number, r = 7) => <g><circle cx={x} cy={y} r={r} fill="#4f4440" /><circle cx={x} cy={y - r * 0.12} r={r * 0.86} fill="#7a6a66" /><circle cx={x} cy={y} r={r * 0.45} fill="#f3ebe4" /><circle cx={x - r * 0.15} cy={y - r * 0.15} r={r * 0.16} fill="#fff" /></g>
const pine2 = (x: number, y: number, k = 1) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-3" y="0" width="6" height="12" rx="2" fill="url(#p2trunk2)" />{[[2, 17], [-9, 14], [-20, 11]].map(([t, w]) => <path key={t} d={`M0 ${t - 16} ${w} ${t}h${-w * 2}z`} fill="url(#p2pine)" stroke="url(#p2pine)" strokeWidth="3.500" strokeLinejoin="round" />)}<path d="M-3-30l-6 10M-4-18l-7 10" stroke="#d8f7c4" strokeWidth="1.800" strokeLinecap="round" opacity=".7" /></g>
const pineDefs = <defs>{lg('p2pine', [[0, '#a5e6a0'], [1, '#3f9a62']], 1, 1)}{lg('p2trunk2', [[0, '#c19068'], [1, '#7c5234']], 1, 0)}{lg('p2ground', [[0, '#d3f0b8'], [1, '#9fd58c']])}</defs>
const ground = (y = 86, w = 44, h = 7) => <><ellipse cx="50" cy={y + 1.500} rx={w} ry={h} fill="#86c276" /><ellipse cx="50" cy={y} rx={w} ry={h} fill="url(#p2ground)" /></>
/** 기분 얼굴: 노란 공 위에 눈·입 (슬픈 눈물·찡그림은 그리지 않는다) */
const face2 = (id: string, eyes: ReactNode, mouth: ReactNode, more?: ReactNode) => S(<>{floor(28, 94)}<defs>{rg(id, [[0, '#fff6c9'], [0.55, '#ffe08a'], [1, '#f2b445']], 38, 30, 78)}</defs>
  <circle cx="50" cy="54" r="38" fill="#e0a233" /><circle cx="50" cy="52" r="38" fill={`url(#${id})`} />
  <ellipse cx="27" cy="63" rx="6" ry="4" fill="#ff9db5" opacity=".8" /><ellipse cx="73" cy="63" rx="6" ry="4" fill="#ff9db5" opacity=".8" />{eyes}{mouth}{glint(34, 28, 9, 4.500, -32, 0.6)}{more}</>)
const eye2 = (x: number, y: number, r = 3.600) => <g><ellipse cx={x} cy={y} rx={r} ry={r * 1.25} fill="#5a3a2a" /><circle cx={x + r * 0.3} cy={y - r * 0.5} r={r * 0.36} fill="#fff" /></g>
const stroke2 = (d: string, w = 3.200) => <path d={d} fill="none" stroke="#5a3a2a" strokeWidth={w} strokeLinecap="round" />
const ARROWS = { left: [ARROW, 'M22 48 44 29M50 42h32'], right: ['M88 50 54 20v18H14v24h40v18z', 'M56 29l22 19M18 42h32'], up: ['M50 12 80 46H62v40H38V46H20z', 'M48 22 29 43M42 50v30'] } as const
const arrow2 = (id: string, a: string, b: string, dark: string, dir: keyof typeof ARROWS = 'left') => S(<>{floor(30, 94)}<defs>{lg(id, [[0, a], [1, b]])}</defs>
  <path d={ARROWS[dir][0]} fill={dark} stroke={dark} strokeWidth="7" strokeLinejoin="round" transform="translate(0 4)" /><path d={ARROWS[dir][0]} fill={`url(#${id})`} stroke={`url(#${id})`} strokeWidth="7" strokeLinejoin="round" />
  <path d={ARROWS[dir][1]} stroke="#fff" strokeWidth="3.400" strokeLinecap="round" opacity=".6" fill="none" /></>)
/** 도톰한 조각 하나 (같다·다르다·모양) */
const ballOf = (id: string, x: number, y: number, r: number) => <g><ellipse cx={x} cy={y + r + 1} rx={r * 0.8} ry="3" fill="url(#p2sh)" /><circle cx={x} cy={y} r={r} fill={`url(#${id})`} /><ellipse cx={x - r * 0.35} cy={y - r * 0.42} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity=".8" transform={`rotate(-30 ${x - r * 0.35} ${y - r * 0.42})`} /></g>
const BLUE: Stop[] = [[0, '#cfeafd'], [0.5, '#7fbde6'], [1, '#3f86c4']], ORANGE: Stop[] = [[0, '#ffe2b8'], [0.5, '#ffb45c'], [1, '#e8862a']], GREEN: Stop[] = [[0, '#c9f2c0'], [0.5, '#7fcf9a'], [1, '#3f9a62']]
const shDef = <defs><radialGradient id="p2sh">{stops([[0, '#5a3a2a', 0.36], [1, '#5a3a2a', 0]])}</radialGradient></defs>
const win = (x: number, y: number, w = 11, h = 11) => <g><rect x={x} y={y} width={w} height={h} rx="2.500" fill="#fff" /><rect x={x + 1.500} y={y + 1.500} width={w - 3} height={h - 3} rx="1.500" fill="url(#p2glass)" /><path d={`M${x + w / 2} ${y + 1.500}v${h - 3}M${x + 1.500} ${y + h / 2}h${w - 3}`} stroke="#fff" strokeWidth="1.300" /></g>
const glass = lg('p2glass', [[0, '#e3f4ff'], [1, '#9fd0f0']], 1, 1)
const roofOf = (id: string, d: string, a: string, b: string) => <><defs>{lg(id, [[0, a], [1, b]])}</defs><path d={d} fill={b} stroke={b} strokeWidth="5" strokeLinejoin="round" transform="translate(0 2)" /><path d={d} fill={`url(#${id})`} stroke={`url(#${id})`} strokeWidth="5" strokeLinejoin="round" /></>
const waves = (y: number, c = '#8fcdf0') => <path d={`M4 ${y}q8-7 15 0t15 0 15 0 15 0 15 0 15 0`} fill="none" stroke={c} strokeWidth="4.500" strokeLinecap="round" />

Object.assign(RICH, {
  // 장소
  forest: S(<>{pineDefs}{ground()}{pine2(25, 74, 1.050)}{pine2(75, 74, 1.050)}{pine2(50, 78, 1.450)}<g fill="#ff9db5"><circle cx="36" cy="88" r="2" /><circle cx="64" cy="89" r="2" /></g></>),
  river: S(<>{pineDefs}<defs><clipPath id="p2riverc"><ellipse cx="50" cy="56" rx="46" ry="34" /></clipPath>{lg('p2river', [[0, '#c6e9fb'], [1, '#5fb2e6']])}</defs>
    <ellipse cx="50" cy="58" rx="46" ry="34" fill="#86c276" /><ellipse cx="50" cy="56" rx="46" ry="34" fill="url(#p2ground)" />
    <g clipPath="url(#p2riverc)"><path d="M56 18C34 34 74 50 42 64c-10 5-12 12-9 30 8 2 22 2 30-1-5-7-2-17 7-22 28-16-8-32 10-53z" fill="#4f9fd6" transform="translate(1.500 1.500)" /><path d="M56 18C34 34 74 50 42 64c-10 5-12 12-9 30 8 2 22 2 30-1-5-7-2-17 7-22 28-16-8-32 10-53z" fill="url(#p2river)" />
      <path d="M54 34c-6 5 8 10 6 16M46 70c-3 5-3 9-1 14M60 60c-4 3-6 6-6 10" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".8" /></g>
    {pine2(20, 62, 0.600)}{pine2(82, 70, 0.550)}<circle cx="28" cy="74" r="2" fill="#ff9db5" /><circle cx="78" cy="42" r="2" fill="#ffe08a" /></>),
  mountain: S(<>{pineDefs}<defs>{lg('p2mt', [[0, '#d9ccf2'], [1, '#8e78c4']], 1, 1)}{lg('p2mt2', [[0, '#c7b6ea'], [1, '#7a63b3']], 1, 1)}</defs>
    <path d="M52 84 74 44l22 40z" fill="url(#p2mt2)" stroke="url(#p2mt2)" strokeWidth="4" strokeLinejoin="round" />
    <path d="M6 84 40 20l34 64z" fill="url(#p2mt)" stroke="url(#p2mt)" strokeWidth="5" strokeLinejoin="round" /><path d="M40 20 74 84H52z" fill="#5d4796" opacity=".2" />
    <path d="M40 20 29 41l7 5 5-6 6 6 4-6z" fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" /><path d="M74 44l-6 11 5 2 3-4 4 3z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    {ground(86, 46, 5)}</>),
  beach: S(<><defs>{lg('p2sand', [[0, '#fff0c9'], [1, '#f2cf8a']])}{lg('p2umb', [[0, '#ffb3c2'], [1, '#f0607f']])}{rg('p2bb', BLUE)}</defs>
    <path d="M4 66c20-8 72-8 92 0v6H4z" fill="#8fcdf0" /><path d="M4 70c20-10 72-10 92 0v8a10 10 0 0 1-10 10H14A10 10 0 0 1 4 78z" fill="url(#p2sand)" />
    <g fill="#e0b56c" opacity=".6"><circle cx="24" cy="80" r="1" /><circle cx="40" cy="84" r="1" /><circle cx="66" cy="83" r="1" /><circle cx="86" cy="78" r="1" /></g>
    <ellipse cx="58" cy="76" rx="14" ry="3" fill="#c99b52" opacity=".35" /><path d="M56 74 44 30" stroke="#a87447" strokeWidth="4" strokeLinecap="round" />
    <path d="M18 40c4-22 44-28 54-6z" fill="url(#p2umb)" stroke="url(#p2umb)" strokeWidth="4" strokeLinejoin="round" />
    <path d="M32 37c1-12 6-18 14-21 2 6 5 12 6 18zM60 33c-1-8-5-14-12-17 10-2 20 4 24 14z" fill="#fff" opacity=".75" />
    <circle cx="78" cy="77" r="7" fill="url(#p2bb)" /><path d="M72 76c4-3 8-3 12 0" fill="none" stroke="#fff" strokeWidth="2" /><circle cx="75.500" cy="74" r="1.600" fill="#fff" opacity=".8" /></>),
  sea: S(<><defs>{lg('p2sea', [[0, '#a9dcf7'], [1, '#3f8fd0']])}</defs>
    <rect x="6" y="32" width="88" height="58" rx="14" fill="#2f77b8" /><rect x="6" y="30" width="88" height="58" rx="14" fill="url(#p2sea)" />
    <path d="M6 44c10-10 18 8 30 0s18 8 30 0 18 6 28 0v-4a10 10 0 0 0-10-10H16A10 10 0 0 0 6 40z" fill="#eaf7ff" />
    <path d="M18 58c7-6 12 5 20 0M54 66c7-6 12 5 20 0M26 78c7-6 12 5 20 0" fill="none" stroke="#fff" strokeWidth="3.400" strokeLinecap="round" opacity=".85" />
    <path d="M70 80c4-6 10-6 13-2l5-4v10l-5-4c-3 4-9 4-13 0z" fill="#ffb86b" /><circle cx="74.500" cy="79" r="1.200" fill="#5a3a2a" /></>),
  island: S(<><defs>{lg('p2sand', [[0, '#fff0c9'], [1, '#f2cf8a']])}{lg('p2palm', [[0, '#b7ec9a'], [1, '#4fae6a']], 1, 1)}{lg('p2sea', [[0, '#a9dcf7'], [1, '#3f8fd0']])}</defs>
    <ellipse cx="50" cy="82" rx="46" ry="10" fill="#2f77b8" /><ellipse cx="50" cy="80" rx="46" ry="10" fill="url(#p2sea)" /><path d="M14 82c6-4 10 3 16 0M70 84c6-4 10 3 16 0" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".8" />
    <path d="M16 78c6-18 62-18 68 0z" fill="url(#p2sand)" stroke="url(#p2sand)" strokeWidth="4" strokeLinejoin="round" />
    <path d="M52 66c-2-14 0-26 6-36" fill="none" stroke="#8f6240" strokeWidth="6" strokeLinecap="round" /><path d="M51 62c-2-12 0-22 5-31" fill="none" stroke="#c19068" strokeWidth="2" strokeLinecap="round" />
    <g fill="url(#p2palm)" stroke="url(#p2palm)" strokeWidth="3" strokeLinejoin="round"><path d="M58 30c-12-8-22-4-28 4 10-2 18-1 28-4z" /><path d="M58 30c12-8 22-2 26 6-10-3-16-3-26-6z" /><path d="M58 30c-4-12 2-18 10-20-2 8-4 12-10 20z" /><path d="M58 30c-10 2-16 10-16 18 6-8 10-12 16-18z" /></g>
    <circle cx="56" cy="33" r="3" fill="#8f6240" /><circle cx="61" cy="35" r="3" fill="#a87447" /></>),
  // 탈것
  boat: S(<><defs>{lg('p2hull', [[0, '#ff9db5'], [1, '#e0567c']])}{lg('p2sail', [[0, '#ffffff'], [1, '#dfeaf5']], 1, 0)}{lg('p2sail2', [[0, '#fff0a8'], [1, '#f6b93a']], 1, 0)}</defs>
    <path d="M48 12v50" stroke="#8f6240" strokeWidth="4" strokeLinecap="round" /><path d="M48 12l12 4-12 5z" fill="#ff7d93" />
    <path d="M52 18 82 56H52z" fill="url(#p2sail)" stroke="#d3dfea" strokeWidth="2" strokeLinejoin="round" /><path d="M44 26 22 56h22z" fill="url(#p2sail2)" />
    <path d="M10 62h80l-10 18a8 8 0 0 1-7 4H27a8 8 0 0 1-7-4z" fill="url(#p2hull)" /><path d="M12 66h76" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
    <circle cx="36" cy="74" r="3" fill="#fff" opacity=".85" /><circle cx="50" cy="74" r="3" fill="#fff" opacity=".85" /><circle cx="64" cy="74" r="3" fill="#fff" opacity=".85" />
    {waves(88, '#5fb2e6')}{waves(92)}</>),
  train: S(<>{floor(42, 94)}<defs>{lg('p2tr1', [[0, '#a9d6f5'], [1, '#5a9fd8']])}{lg('p2tr2', [[0, '#7fbde6'], [1, '#3f7fc0']])}{glass}</defs>
    <rect x="20" y="22" width="12" height="22" rx="4" fill="#e0567c" /><rect x="17" y="20" width="18" height="6" rx="3" fill="#ff8fa3" />
    <circle cx="27" cy="12" r="6" fill="#fff" /><circle cx="36" cy="7" r="4" fill="#fff" opacity=".8" />
    <rect x="10" y="40" width="50" height="36" rx="8" fill="url(#p2tr1)" /><rect x="14" y="44" width="38" height="5" rx="2.500" fill="#fff" opacity=".55" />
    <rect x="56" y="24" width="32" height="52" rx="8" fill="url(#p2tr2)" /><rect x="52" y="20" width="40" height="8" rx="4" fill="#ffd166" />{win(63, 32, 18, 17)}
    <circle cx="16" cy="58" r="6" fill="#ffe08a" /><circle cx="15" cy="57" r="2.500" fill="#fff" />
    <rect x="6" y="72" width="88" height="6" rx="3" fill="#f6b93a" />{wheel2(24, 83)}{wheel2(48, 83)}{wheel2(74, 83)}</>),
  bus: S(<>{floor(42, 94)}<defs>{lg('p2bus', [[0, '#ffe58f'], [1, '#f6b93a']])}{glass}</defs>
    <rect x="6" y="28" width="88" height="52" rx="12" fill="#e09a1f" /><rect x="6" y="26" width="88" height="52" rx="12" fill="url(#p2bus)" /><rect x="14" y="29" width="50" height="3.600" rx="1.800" fill="#fff" opacity=".6" />
    {[14, 34, 54].map((x) => <g key={x}>{win(x, 36, 16, 16)}</g>)}<rect x="74" y="36" width="14" height="36" rx="4" fill="#fff" /><rect x="76" y="38" width="10" height="16" rx="2" fill="url(#p2glass)" />
    <rect x="6" y="60" width="66" height="5" fill="#ff9f43" /><circle cx="90" cy="66" r="3" fill="#fff6c9" /><rect x="6" y="64" width="5" height="6" rx="2" fill="#ff7d93" />{wheel2(28, 81, 8)}{wheel2(70, 81, 8)}</>),
  map: S(<>{floor(40, 94)}<defs>{lg('p2map', [[0, '#fffaf0'], [1, '#f3ddb0']])}</defs>
    <path d="M10 26l26-8 28 8 26-8v60l-26 8-28-8-26 8z" fill="#d9bd87" /><path d="M10 24l26-8 28 8 26-8v60l-26 8-28-8-26 8z" fill="url(#p2map)" />
    <path d="M36 16l28 8v60l-28-8z" fill="#e8cf9c" opacity=".45" /><path d="M36 16v60M64 24v60" stroke="#dcc08a" strokeWidth="2" />
    <path d="M14 40c6-6 12-6 18 0z" fill="#9fd58c" /><path d="M70 62c5-8 12-8 16 0z" fill="#8fcdf0" />
    <path d="M20 66c10-12 16 4 26-10s16-8 22-22" fill="none" stroke="#ff7d93" strokeWidth="3.600" strokeLinecap="round" strokeDasharray="1 7.500" />
    <path d={star5(8, 3.600, 74, 32)} fill="#ff7d93" stroke="#ff7d93" strokeWidth="2" strokeLinejoin="round" /><circle cx="20" cy="66" r="3.400" fill="#5aa9e6" /></>),
  road: S(<>{pineDefs}<defs>{lg('p2road', [[0, '#d2ccc8'], [1, '#9c948f']])}</defs>
    <ellipse cx="50" cy="54" rx="46" ry="38" fill="#86c276" /><ellipse cx="50" cy="52" rx="46" ry="38" fill="url(#p2ground)" />
    <path d="M36 90 46 14h8l10 76z" fill="url(#p2road)" /><path d="M50 20v7M50 36v9M50 56v11M50 78v9" stroke="#fff" strokeWidth="3.400" strokeLinecap="round" />
    {pine2(22, 56, 0.600)}{pine2(80, 66, 0.650)}<g fill="#ff9db5"><circle cx="24" cy="72" r="2" /><circle cx="76" cy="40" r="2" /></g></>),
  town: S(<>{pineDefs}<defs>{glass}{lg('p2tw1', [[0, '#fff0c9'], [1, '#f6d591']])}{lg('p2tw2', [[0, '#e6f3ff'], [1, '#b9d9f2']])}{lg('p2tw3', [[0, '#f0e9ff'], [1, '#cdbdf0']])}</defs>
    {ground(86, 46, 6)}
    <rect x="8" y="52" width="26" height="34" rx="3" fill="url(#p2tw1)" />{roofOf('p2twr1', 'M4 54 21 36 38 54z', '#ffa9c0', '#e0607f')}{win(15, 62, 10, 10)}
    <rect x="38" y="34" width="26" height="52" rx="3" fill="url(#p2tw2)" />{roofOf('p2twr2', 'M34 36 51 16 68 36z', '#9fd0f0', '#4f8fd0')}{win(45, 42, 12, 12)}<rect x="46" y="66" width="10" height="20" rx="3" fill="#a87447" /><circle cx="53.500" cy="76" r="1.200" fill="#ffe08a" />
    <rect x="68" y="56" width="24" height="30" rx="3" fill="url(#p2tw3)" />{roofOf('p2twr3', 'M64 58 80 42 96 58z', '#cdb8f5', '#8e6fd6')}{win(75, 66, 10, 10)}</>),
  stop: S(<>{floor(20, 95)}<defs>{rg('p2stop', [[0, '#ffb0a3'], [0.5, '#ff7462'], [1, '#d9483c']])}{lg('p2pole', [[0, '#bdb0a8'], [0.4, '#eee6df'], [1, '#a89a92']], 1, 0)}</defs>
    <rect x="46" y="60" width="8" height="34" rx="4" fill="url(#p2pole)" /><circle cx="50" cy="42" r="32" fill="#b93a30" /><circle cx="50" cy="40" r="32" fill="url(#p2stop)" />
    <circle cx="50" cy="40" r="26" fill="none" stroke="#fff" strokeWidth="3" /><rect x="31" y="34.500" width="38" height="13" rx="6.500" fill="#d9c9c2" /><rect x="31" y="33.500" width="38" height="13" rx="6.500" fill="#fff" />{glint(34, 20, 8, 4, -32, 0.55)}</>),
  shop: S(<>{floor(42, 94)}<defs>{glass}{lg('p2shop', [[0, '#fffaf0'], [1, '#f3dfc3']])}{lg('p2awn', [[0, '#ffb3c2'], [1, '#f0607f']])}</defs>
    <rect x="14" y="40" width="72" height="48" rx="5" fill="url(#p2shop)" />
    <path d="M8 26h84l-4 18H12z" fill="url(#p2awn)" /><path d="M24 26l-2 18h12l-1-18zM47 26l-1 18h12l1-18zM70 26l1 18h12l-3-18z" fill="#fff" opacity=".85" />
    <path d="M12 44q5 6 10.300 0t10.300 0 10.300 0 10.300 0 10.300 0 10.300 0 10.300 0" fill="none" stroke="#e0567c" strokeWidth="2.600" strokeLinecap="round" />
    <rect x="22" y="54" width="26" height="20" rx="3" fill="#fff" /><rect x="24" y="56" width="22" height="16" rx="2" fill="url(#p2glass)" /><circle cx="30" cy="67" r="3.400" fill="#ff7d93" /><circle cx="37" cy="67" r="3.400" fill="#ffd166" /><circle cx="43" cy="68" r="2.600" fill="#8fd6a2" />
    <rect x="58" y="54" width="18" height="34" rx="3" fill="#a87447" /><rect x="60" y="56" width="14" height="13" rx="2" fill="url(#p2glass)" /><circle cx="62" cy="74" r="1.600" fill="#ffe08a" /></>),
  // 10단계
  blanket: S(<><defs>{lg('p2blk', [[0, '#ffe6ec'], [1, '#ffc2d1']])}</defs>
    <path d="M12 44h76l8 26H4z" fill="#e79ab0" stroke="#e79ab0" strokeWidth="6" strokeLinejoin="round" /><path d="M12 40h76l8 26H4z" fill="url(#p2blk)" stroke="url(#p2blk)" strokeWidth="6" strokeLinejoin="round" />
    <path d="M31 40l-6 26M50 40v26M69 40l6 26M8 53h84" stroke="#ff8fab" strokeWidth="4.500" opacity=".75" /><path d="M21.500 40l-5 26M40.500 40l-2 26M59.500 40l2 26M78.500 40l5 26M10 46.500h80M6 60h88" stroke="#fff" strokeWidth="1.600" opacity=".8" />
    <g stroke="#e79ab0" strokeWidth="2" strokeLinecap="round"><path d="M8 71v5M20 71v5M32 71v5M44 71v5M56 71v5M68 71v5M80 71v5M92 71v5" /></g></>),
  same: S(<>{shDef}<defs>{rg('p2same', BLUE)}</defs>{ballOf('p2same', 28, 66, 19)}{ballOf('p2same', 72, 66, 19)}</>),
  different: S(<>{shDef}<defs>{rg('p2same', BLUE)}{lg('p2diff', [[0, '#ffd9a3'], [1, '#f39a3c']])}</defs>{ballOf('p2same', 28, 66, 19)}
    <ellipse cx="72" cy="88" rx="16" ry="3" fill="url(#p2sh)" /><rect x="54" y="50" width="36" height="37" rx="8" fill="#d97f24" /><rect x="54" y="47" width="36" height="37" rx="8" fill="url(#p2diff)" /><rect x="59" y="51" width="18" height="5" rx="2.500" fill="#fff" opacity=".65" /></>),
  // 잔치
  birthday: S(<>{floor(42, 93)}<defs>{lg('p2cake', [[0, '#fff3e6'], [1, '#f7d4b6']])}{lg('p2icing', [[0, '#ffc2d1'], [1, '#ff8fab']])}</defs>
    {[36, 50, 64].map((x, k) => <g key={x}><rect x={x - 2.500} y="26" width="5" height="18" rx="2" fill={['#7fbde6', '#ffd166', '#7fcf9a'][k]} /><rect x={x - 2.500} y="30" width="5" height="2" fill="#fff" opacity=".7" /><rect x={x - 2.500} y="36" width="5" height="2" fill="#fff" opacity=".7" /><path d={`M${x} 12c5 6 5 11 0 14-5-3-5-8 0-14z`} fill="#ff9f43" /><path d={`M${x} 18c2.400 3 2.400 5.500 0 7-2.400-1.500-2.400-4 0-7z`} fill="#fff3a8" /></g>)}
    <rect x="18" y="42" width="64" height="46" rx="10" fill="url(#p2cake)" /><path d="M18 70h64" stroke="#f3b48f" strokeWidth="3" opacity=".6" />
    <path d="M18 54c8 9 14 9 21 0 8 9 14 9 22 0 7 9 13 9 21 0V52a10 10 0 0 0-10-10H28a10 10 0 0 0-10 10z" fill="url(#p2icing)" /><rect x="24" y="45" width="26" height="3.400" rx="1.700" fill="#fff" opacity=".7" />
    <g><circle cx="29" cy="78" r="2.600" fill="#ff7d93" /><circle cx="43" cy="80" r="2.600" fill="#ffd166" /><circle cx="57" cy="78" r="2.600" fill="#7fbde6" /><circle cx="71" cy="80" r="2.600" fill="#8fd6a2" /></g></>),
  party: S(<>{floor(30, 93)}<defs>{lg('p2hat', [[0, '#d9c7fb'], [0.5, '#b79cf0'], [1, '#8463cf']], 1, 0)}{rg('p2pom', [[0, '#ffd0d8'], [1, '#f0607f']])}</defs>
    <path d="M50 16 76 82H24z" fill="url(#p2hat)" stroke="url(#p2hat)" strokeWidth="6" strokeLinejoin="round" />
    <path d="M40 44l20 9M33 62l34 14" stroke="#ffe08a" strokeWidth="5.500" strokeLinecap="round" /><g fill="#fff"><circle cx="46" cy="33" r="2" /><circle cx="54" cy="64" r="2" /><circle cx="40" cy="74" r="2" /><circle cx="62" cy="48" r="2" /></g>
    <rect x="18" y="80" width="64" height="10" rx="5" fill="#e0567c" /><rect x="18" y="79" width="64" height="8" rx="4" fill="#ff8fa3" /><circle cx="50" cy="13" r="9" fill="url(#p2pom)" /><circle cx="47" cy="10" r="2.400" fill="#fff" opacity=".8" />
    <g fill="#ffd166"><path d={star5(5, 2, 14, 30)} /><path d={star5(4, 1.600, 88, 44)} /></g><circle cx="86" cy="20" r="2.600" fill="#7fbde6" /><circle cx="12" cy="56" r="2.600" fill="#8fd6a2" /></>),
  invitation: S(<>{floor(40, 92)}<defs>{lg('p2env', [[0, '#ffffff'], [1, '#f3e6da']])}{rg('p2seal', [[0, '#ffc2cc'], [1, '#e0567c']])}</defs>
    <rect x="10" y="26" width="80" height="58" rx="8" fill="#e3d0c0" /><rect x="10" y="24" width="80" height="56" rx="8" fill="url(#p2env)" />
    <path d="M12 78 42 52M88 78 58 52" stroke="#eadbcf" strokeWidth="2.400" strokeLinecap="round" /><path d="M11 28l39 30 39-30" fill="#fbf3ec" stroke="#e6d5c8" strokeWidth="2.400" strokeLinejoin="round" />
    <path d="M50 70c-12-9-16-15-11-21 4-4 9-2 11 2 2-4 7-6 11-2 5 6 1 12-11 21z" fill="#c9456d" transform="translate(0 1.500)" /><path d="M50 70c-12-9-16-15-11-21 4-4 9-2 11 2 2-4 7-6 11-2 5 6 1 12-11 21z" fill="url(#p2seal)" /><ellipse cx="44" cy="54" rx="2.600" ry="1.600" fill="#fff" opacity=".8" transform="rotate(-30 44 54)" />
    <g fill="#ffd166"><path d={star5(4.500, 1.800, 82, 18)} /><path d={star5(3.500, 1.400, 16, 16)} /></g></>),
  music: S(<>{shDef}<defs>{rg('p2note', [[0, '#e3d5fb'], [0.5, '#b79cf0'], [1, '#7b5cc8']])}</defs>
    <ellipse cx="27" cy="86" rx="11" ry="3" fill="url(#p2sh)" /><ellipse cx="65" cy="77" rx="11" ry="3" fill="url(#p2sh)" />
    <path d="M36 70V26l38-9v44" fill="none" stroke="#7b5cc8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" transform="translate(1.500 1.500)" /><path d="M36 70V26l38-9v44" fill="none" stroke="#b79cf0" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><path d="M36 37l38-9" stroke="#b79cf0" strokeWidth="6" />
    <ellipse cx="27" cy="72" rx="12" ry="9" fill="url(#p2note)" transform="rotate(-18 27 72)" /><ellipse cx="65" cy="63" rx="12" ry="9" fill="url(#p2note)" transform="rotate(-18 65 63)" />{glint(22, 68, 4, 2, -30, 0.8)}{glint(60, 59, 4, 2, -30, 0.8)}
    <g fill="#ffd166"><path d={star5(5, 2, 88, 40)} /><path d={star5(4, 1.600, 14, 30)} /></g></>),
  love: S(<>{floor(26, 94)}<defs>{rg('p2heart', [[0, '#ffc2cc'], [0.5, '#ff7d93'], [1, '#dc4a6b']], 32, 26, 85)}{rg('p2heart2', [[0, '#ffe0e6'], [1, '#ff9db5']], 32, 26, 85)}</defs>
    <path d="M46 88C18 66 8 50 20 36c9-10 21-5 26 5 5-10 17-15 26-5 12 14 2 30-26 52z" fill="#c63d5f" /><path d="M46 84C18 62 8 46 20 32c9-10 21-5 26 5 5-10 17-15 26-5 12 14 2 30-26 52z" fill="url(#p2heart)" />
    <path d="M80 32c-9-7-11-11-8-16 2-3 7-1 8 1 1-2 6-4 8-1 3 5 1 9-8 16z" fill="url(#p2heart2)" /><path d="M14 22c-5-4-6-6-4-9 1-2 4-1 4 0 0-1 3-2 4 0 2 3 1 5-4 9z" fill="url(#p2heart2)" />
    {glint(30, 40, 6, 9, -25, 0.65)}{glint(26, 34, 2, 3, -25, 0.95)}</>),
  // 기분
  tired: face2('p2f1', <>{stroke2('M29 50q6 5 13 0')}{stroke2('M58 50q6 5 13 0')}</>, <ellipse cx="50" cy="68" rx="5" ry="6.500" fill="#5a3a2a" />, <g fill="#7fbde6" fontFamily="'Baloo 2', system-ui, sans-serif" fontWeight="800"><text x="76" y="26" fontSize="18">z</text><text x="88" y="14" fontSize="12">z</text></g>),
  excited: face2('p2f2', <>{stroke2('M29 50q6-9 13 0')}{stroke2('M58 50q6-9 13 0')}</>, <><path d="M36 60q14 20 28 0z" fill="#5a3a2a" stroke="#5a3a2a" strokeWidth="3" strokeLinejoin="round" /><path d="M43 71q7 5 14 0-7-5-14 0z" fill="#ff8fa3" /></>, <g fill="#ffd166"><path d={star5(8, 3.200, 14, 20)} /><path d={star5(6, 2.400, 88, 16)} /><path d={star5(4, 1.600, 92, 44)} /></g>),
  surprised: face2('p2f3', <>{eye2(36, 48, 5)}{eye2(64, 48, 5)}</>, <ellipse cx="50" cy="69" rx="6" ry="7.500" fill="#5a3a2a" />, <>{stroke2('M29 35q7-5 14 0')}{stroke2('M57 35q7-5 14 0')}<g stroke="#ffb86b" strokeWidth="3" strokeLinecap="round"><path d="M10 26l6 4M90 26l-6 4M50 6v6" /></g></>),
  // 날씨
  rain: S(<><defs>{lg('p2rain', [[0, '#dbe7f2'], [1, '#93aeca']])}{lg('p2drop', [[0, '#a9dcf7'], [1, '#3f8fd0']])}</defs>
    <g fill="url(#p2rain)"><circle cx="30" cy="42" r="16" /><circle cx="52" cy="32" r="21" /><circle cx="73" cy="42" r="14" /><rect x="24" y="38" width="56" height="20" rx="10" /></g>{glint(44, 21, 9, 4, -20, 0.8)}
    {[30, 46, 62, 76].map((x, k) => <path key={x} d={`M${x} ${64 + (k % 2) * 6}c4 7 5 10 5 13a5 5 0 0 1-10 0c0-3 1-6 5-13z`} fill="url(#p2drop)" />)}</>),
  snow: S(<><defs>{lg('p2cloud', [[0, '#ffffff'], [0.6, '#f3f9ff'], [1, '#c9e2f5']])}</defs>
    <g fill="url(#p2cloud)"><circle cx="30" cy="42" r="16" /><circle cx="52" cy="32" r="21" /><circle cx="73" cy="42" r="14" /><rect x="24" y="38" width="56" height="20" rx="10" /></g>{glint(44, 21, 9, 4, -20, 0.9)}
    {[[30, 74, 8], [53, 82, 8], [75, 73, 7]].map(([x, y, r]) => <g key={x} transform={`translate(${x} ${y})`} stroke="#5aa9e6" strokeLinecap="round">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d={`M0 ${-r}V${r}`} strokeWidth="3" /><path d={`M-2.600 ${-r + 2.400}L0 ${-r + 4.600}l2.600-2.200M-2.600 ${r - 2.400}L0 ${r - 4.600}l2.600 2.200`} fill="none" strokeWidth="1.800" /></g>)}<circle r="1.800" fill="#fff" stroke="none" /></g>)}</>),
  wind: S(<><defs>{lg('p2wind', [[0, '#a9dcf7'], [1, '#4f9fe0']], 1, 0)}</defs>
    <g fill="none" strokeLinecap="round"><path d="M12 36h46a10 10 0 1 0-10-10M12 54h66a9 9 0 1 1-9 9M12 72h34a8 8 0 1 1-8 8" stroke="#3f86c4" strokeWidth="6" transform="translate(0 2)" opacity=".5" /><path d="M12 36h46a10 10 0 1 0-10-10M12 54h66a9 9 0 1 1-9 9M12 72h34a8 8 0 1 1-8 8" stroke="url(#p2wind)" strokeWidth="6" /><path d="M16 34.500h30M16 52.500h44M16 70.500h22" stroke="#fff" strokeWidth="1.800" opacity=".8" /></g>
    <path d="M78 30c5-6 12-5 14 0-5 4-10 4-14 0z" fill="#8fd6a2" /><path d="M84 78c4-5 9-4 11 0-4 3-8 3-11 0z" fill="#ffb86b" /></>),
  // 식물
  seed: S(<><defs>{lg('p2soil', [[0, '#e9cba6'], [1, '#c09463']])}{rg('p2seed', [[0, '#e0b58a'], [0.5, '#b98352'], [1, '#8a5a34']])}</defs>
    <ellipse cx="50" cy="82" rx="34" ry="9" fill="#a87c4f" /><ellipse cx="50" cy="80" rx="34" ry="9" fill="url(#p2soil)" /><g fill="#a87c4f" opacity=".6"><circle cx="30" cy="80" r="1.400" /><circle cx="70" cy="82" r="1.400" /><circle cx="60" cy="77" r="1.200" /></g>
    <path d="M50 26c16 12 20 30 10 42-5 6-15 6-20 0-10-12-6-30 10-42z" fill="url(#p2seed)" /><path d="M50 30c-3 12-3 26 0 38" fill="none" stroke="#8a5a34" strokeWidth="1.600" strokeLinecap="round" opacity=".5" />{glint(43, 44, 3, 9, 14, 0.5)}</>),
  root: S(<><defs>{lg('p2soil2', [[0, '#ecd0aa'], [1, '#cfa272']])}{lg('p2top', [[0, '#c2f0a2'], [1, '#8fd08a']])}</defs>
    <rect x="8" y="30" width="84" height="60" rx="12" fill="url(#p2soil2)" /><path d="M8 44a12 12 0 0 1 12-14h60a12 12 0 0 1 12 14z" fill="url(#p2top)" /><path d="M8 44q7 5 14 0t14 0 14 0 14 0 14 0 14 0" fill="none" stroke="#7fbf78" strokeWidth="2.400" />
    <g fill="#b98a5a" opacity=".55"><circle cx="20" cy="60" r="1.600" /><circle cx="80" cy="56" r="1.600" /><circle cx="24" cy="80" r="1.600" /><circle cx="78" cy="78" r="1.600" /></g>
    <path d="M50 12v24" stroke="#5fb97a" strokeWidth="7" strokeLinecap="round" /><path d="M50 22c-8 0-13-4-15-10 8 0 13 4 15 10zM50 18c8 0 13-4 15-10-8 0-13 4-15 10z" fill="#8fd6a2" />
    <g fill="none" strokeLinecap="round"><path d="M50 36v22c0 10-4 16-12 24M50 50c-8 4-14 6-22 6M50 46c8 6 14 8 22 10M50 58c2 10 8 16 14 22" stroke="#8a5a34" strokeWidth="5.500" /><path d="M50 36v22c0 10-4 16-12 24M50 50c-8 4-14 6-22 6M50 46c8 6 14 8 22 10M50 58c2 10 8 16 14 22" stroke="#c89a6c" strokeWidth="2.400" /></g></>),
  stem: S(<><defs>{lg('p2soil', [[0, '#e9cba6'], [1, '#c09463']])}{lg('p2stem', [[0, '#4fa86c'], [0.45, '#8fd6a2'], [1, '#4fa86c']], 1, 0)}{lg('p2sl', [[0, '#c2f0a2'], [1, '#5fb97a']], 1, 1)}</defs>
    <ellipse cx="50" cy="88" rx="30" ry="7" fill="#a87c4f" /><ellipse cx="50" cy="86" rx="30" ry="7" fill="url(#p2soil)" />
    <rect x="46" y="14" width="8" height="74" rx="4" fill="url(#p2stem)" />
    <path d="M50 58C36 58 26 50 24 38c14 0 24 6 26 20z" fill="url(#p2sl)" /><path d="M50 42c14 0 24-8 26-20-14 0-24 6-26 20z" fill="url(#p2sl)" /><path d="M28 41c8 3 15 9 20 15M72 25c-8 3-15 9-20 15" fill="none" stroke="#3f9458" strokeWidth="1.600" strokeLinecap="round" />
    <circle cx="50" cy="14" r="6" fill="#ffd166" /><circle cx="48" cy="12" r="1.800" fill="#fff" opacity=".8" /></>),
  // 집 짓기
  house: S(<>{floor(40, 93)}<defs>{glass}{lg('p2hs', [[0, '#fff3d6'], [1, '#f6d591']])}{lg('p2door', [[0, '#c9925c'], [1, '#93603a']])}</defs>
    <rect x="62" y="20" width="10" height="20" rx="2" fill="#e0607f" /><rect x="22" y="46" width="56" height="42" rx="4" fill="url(#p2hs)" /><path d="M22 52h56" stroke="#e0b866" strokeWidth="4" opacity=".4" />
    {roofOf('p2hsr', 'M12 50 50 16 88 50z', '#ffa9c0', '#e0607f')}<path d="M30 40l20-18" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
    <rect x="43" y="62" width="14" height="26" rx="4" fill="url(#p2door)" /><circle cx="53.500" cy="76" r="1.500" fill="#ffe08a" />{win(27, 57, 12, 12)}{win(61, 57, 12, 12)}<circle cx="50" cy="38" r="4.500" fill="#fff" /><circle cx="50" cy="38" r="3" fill="url(#p2glass)" /></>),
  castle: S(<>{floor(40, 93)}<defs>{lg('p2cs', [[0, '#f2ebff'], [1, '#cdbdf0']])}{lg('p2cs2', [[0, '#e0d4fa'], [1, '#b39de6']])}</defs>
    <path d="M50 34V8" stroke="#8f6240" strokeWidth="3" strokeLinecap="round" /><path d="M50 8l15 5-15 7z" fill="#ff7d93" />
    {[18, 44, 70].map((x) => <rect key={x} x={x} y="30" width="12" height="16" rx="2" fill="url(#p2cs2)" />)}
    <rect x="18" y="42" width="64" height="46" rx="4" fill="url(#p2cs)" /><path d="M18 60h10M34 60h14M64 60h18M22 74h12M66 74h14" stroke="#b39de6" strokeWidth="1.800" strokeLinecap="round" opacity=".7" />
    <path d="M41 88V68a9 9 0 0 1 18 0v20z" fill="#7b5cc8" /><path d="M43.500 88V69a6.500 6.500 0 0 1 13 0v19z" fill="#9f85e0" /><path d="M50 62v26" stroke="#7b5cc8" strokeWidth="1.600" />
    <rect x="26" y="50" width="8" height="11" rx="4" fill="#7b5cc8" /><rect x="66" y="50" width="8" height="11" rx="4" fill="#7b5cc8" /><rect x="20" y="44" width="30" height="3" rx="1.500" fill="#fff" opacity=".7" /></>),
  tower: S(<>{floor(24, 93)}<defs>{lg('p2tw', [[0, '#b9d9f2'], [0.4, '#eef7ff'], [1, '#a5cbea']], 1, 0)}</defs>
    <rect x="36" y="32" width="28" height="56" rx="4" fill="url(#p2tw)" /><path d="M36 52h8M52 52h12M36 70h12M56 70h8" stroke="#9cc4e4" strokeWidth="1.800" strokeLinecap="round" />
    {roofOf('p2twr', 'M30 34 50 8 70 34z', '#9fd0f0', '#4f8fd0')}<path d="M50 8V2" stroke="#8f6240" strokeWidth="2.400" strokeLinecap="round" /><path d="M50 2l9 3-9 4z" fill="#ff7d93" />
    <rect x="45" y="42" width="10" height="14" rx="5" fill="#4f8fd0" /><rect x="46.500" y="44" width="4" height="6" rx="2" fill="#bfe3f8" /><rect x="45" y="66" width="10" height="14" rx="5" fill="#4f8fd0" /><rect x="46.500" y="68" width="4" height="6" rx="2" fill="#bfe3f8" /></>),
  wall: S(<>{floor(42, 86)}<defs>{lg('p2brick', [[0, '#ffc7a3'], [1, '#ee9a6e']])}</defs>
    <rect x="8" y="37" width="84" height="46" rx="5" fill="#cf7c52" /><rect x="8" y="34" width="84" height="46" rx="5" fill="url(#p2brick)" />
    <path d="M8 49.500h84M8 64.500h84M36 34v15M64 34v15M22 50v14M50 50v14M78 50v14M36 65v15M64 65v15" stroke="#fff3e6" strokeWidth="2.600" />
    <g fill="#fff" opacity=".4"><rect x="12" y="37" width="20" height="3" rx="1.500" /><rect x="40" y="37" width="20" height="3" rx="1.500" /><rect x="68" y="37" width="20" height="3" rx="1.500" /><rect x="26" y="52.500" width="20" height="3" rx="1.500" /><rect x="54" y="52.500" width="20" height="3" rx="1.500" /></g></>),
  roof: S(<>{floor(40, 82)}<defs>{lg('p2rf', [[0, '#ffb3c7'], [1, '#e0607f']])}</defs>
    <path d="M10 76 50 30 90 76z" fill="#c2476a" stroke="#c2476a" strokeWidth="7" strokeLinejoin="round" /><path d="M10 72 50 26 90 72z" fill="url(#p2rf)" stroke="url(#p2rf)" strokeWidth="7" strokeLinejoin="round" />
    <g fill="none" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" opacity=".7"><path d="M24 64q4.500 5 9 0t9 0 9 0 9 0 9 0 9 0" /><path d="M33 53q4.300 5 8.600 0t8.600 0 8.600 0 8.600 0" /><path d="M41.500 42q4.300 5 8.600 0t8.600 0" /></g>
    <rect x="62" y="30" width="10" height="18" rx="2" fill="#f6d591" /><rect x="60" y="28" width="14" height="5" rx="2.500" fill="#e0b866" /></>),
  gate: S(<>{floor(36, 93)}<defs>{lg('p2gate', [[0, '#d9a469'], [1, '#93603a']])}</defs>
    <path d="M16 90V46a34 34 0 0 1 68 0v44z" fill="#d6cbc2" /><path d="M20 88V46a30 30 0 0 1 60 0v42z" fill="url(#p2gate)" />
    <g stroke="#7c5234" strokeWidth="1.800" opacity=".55"><path d="M30 26v62M40 19v69M60 19v69M70 26v62" /></g><path d="M50 17v71" stroke="#7c5234" strokeWidth="3" />
    <g fill="#f6b93a"><rect x="22" y="44" width="22" height="4" rx="2" /><rect x="56" y="44" width="22" height="4" rx="2" /><rect x="22" y="74" width="22" height="4" rx="2" /><rect x="56" y="74" width="22" height="4" rx="2" /></g>
    <circle cx="44" cy="60" r="3.500" fill="#ffe08a" /><circle cx="56" cy="60" r="3.500" fill="#ffe08a" /><path d="M26 44c2-10 8-17 16-20" fill="none" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" opacity=".45" /></>),
  block: S(<>{floor(36, 93)}<defs>{lg('p2blk2', [[0, '#b0ecb8'], [1, '#5fbf80']])}</defs>
    <rect x="28" y="14" width="16" height="16" rx="4" fill="#4aa86c" /><rect x="56" y="14" width="16" height="16" rx="4" fill="#4aa86c" /><rect x="28" y="12" width="16" height="14" rx="4" fill="#8fdfa2" /><rect x="56" y="12" width="16" height="14" rx="4" fill="#8fdfa2" />
    <rect x="16" y="30" width="68" height="60" rx="10" fill="#3f9a62" /><rect x="16" y="26" width="68" height="60" rx="10" fill="url(#p2blk2)" /><rect x="23" y="32" width="54" height="7" rx="3.500" fill="#fff" opacity=".5" /><rect x="23" y="44" width="5" height="26" rx="2.500" fill="#fff" opacity=".3" /></>),
  bridge: S(<><defs>{lg('p2brg', [[0, '#f6dab0'], [1, '#d29c5c']])}</defs>
    {waves(84, '#5fb2e6')}{waves(90)}
    <path d="M6 70c0-44 88-44 88 0H78c0-24-56-24-56 0z" fill="#b98352" /><path d="M6 66c0-44 88-44 88 0H78c0-24-56-24-56 0z" fill="url(#p2brg)" />
    <g stroke="#b98352" strokeWidth="2" opacity=".7"><path d="M22 44l8 8M36 34l5 10M50 31v11M64 34l-5 10M78 44l-8 8" /></g><path d="M12 56c6-22 28-30 44-28" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".6" /></>),
  stairs: S(<>{floor(42, 93)}<defs>{lg('p2st', [[0, '#fff0a8'], [1, '#f6b93a']])}</defs>
    <path d="M12 90V72h19V54h19V36h19V18h19v72z" fill="#e09a1f" stroke="#e09a1f" strokeWidth="4" strokeLinejoin="round" /><path d="M12 88V70h19V52h19V34h19V16h19v72z" fill="url(#p2st)" stroke="url(#p2st)" strokeWidth="4" strokeLinejoin="round" />
    <g stroke="#fff" strokeWidth="3.400" strokeLinecap="round" opacity=".75"><path d="M14 70h15M33 52h15M52 34h15M71 16h15" /></g><g stroke="#e09a1f" strokeWidth="1.800" opacity=".5"><path d="M31 70v18M50 52v36M69 34v54" /></g></>),
  grass: S(<><defs>{lg('p2gr1', [[0, '#b7ec9a'], [1, '#4fae6a']])}{lg('p2gr2', [[0, '#9be0a0'], [1, '#3f9a62']])}</defs>
    <ellipse cx="50" cy="88" rx="44" ry="5" fill="#86c276" />
    {[16, 32, 48, 64, 80].map((x, k) => <g key={x}><path d={`M${x - 9} 88q7-${k % 2 ? 50 : 36} 9-${k % 2 ? 62 : 48}q5 ${k % 2 ? 28 : 20} 9 ${k % 2 ? 62 : 48}z`} fill={`url(#p2gr${k % 2 ? 1 : 2})`} /><path d={`M${x - 4} 84q4-${k % 2 ? 30 : 22} 4.500-${k % 2 ? 44 : 32}`} fill="none" stroke="#e3f8cf" strokeWidth="1.600" strokeLinecap="round" opacity=".7" /></g>)}
    <circle cx="24" cy="70" r="3.400" fill="#ff9db5" /><circle cx="24" cy="70" r="1.300" fill="#ffe08a" /><circle cx="72" cy="64" r="3.400" fill="#fff" /><circle cx="72" cy="64" r="1.300" fill="#ffd166" /></>),
  path: S(<>{pineDefs}<defs>{lg('p2path', [[0, '#f6dab0'], [1, '#dba968']])}</defs>
    <ellipse cx="50" cy="54" rx="46" ry="40" fill="#86c276" /><ellipse cx="50" cy="52" rx="46" ry="40" fill="url(#p2ground)" />
    <path d="M36 92c-12-22 34-30 16-50S40 18 52 10" fill="none" stroke="#c89455" strokeWidth="20" strokeLinecap="round" transform="translate(0 1.800)" /><path d="M36 92c-12-22 34-30 16-50S40 18 52 10" fill="none" stroke="url(#p2path)" strokeWidth="20" strokeLinecap="round" />
    <g fill="#fff6e3" opacity=".9"><ellipse cx="50" cy="16" rx="4" ry="2.400" /><ellipse cx="46" cy="30" rx="4.500" ry="2.600" /><ellipse cx="56" cy="44" rx="5" ry="2.800" /><ellipse cx="50" cy="58" rx="5" ry="2.800" /><ellipse cx="38" cy="70" rx="5" ry="2.800" /><ellipse cx="36" cy="84" rx="5" ry="2.800" /></g>
    <circle cx="20" cy="46" r="2.200" fill="#ff9db5" /><circle cx="78" cy="62" r="2.200" fill="#ffe08a" /><circle cx="74" cy="30" r="2.200" fill="#fff" /></>),
  // 방향
  left: arrow2('p2al', '#bfe3f8', '#5a9fd8', '#3f7fc0'),
  right: arrow2('p2ar', '#ffdcae', '#f39a3c', '#d97f24', 'right'),
  straight: arrow2('p2as', '#c9f2c0', '#5fbf80', '#3f9a62', 'up'),
  // 크기·모양
  tall: S(<>{floor(22, 93)}<defs>{lg('p2tall', [[0, '#c9b8f0'], [0.4, '#f2ebff'], [1, '#b39de6']], 1, 0)}</defs>
    <rect x="38" y="20" width="24" height="70" rx="4" fill="url(#p2tall)" />{roofOf('p2tallr', 'M32 22 50 4 68 22z', '#cdb8f5', '#8e6fd6')}
    {[30, 48, 66].map((y) => <g key={y}><rect x="46" y={y} width="8" height="11" rx="4" fill="#7b5cc8" /><rect x="47.300" y={y + 1.500} width="3" height="5" rx="1.500" fill="#d9ccf7" /></g>)}
    <path d="M80 88V14M80 14l-6 8M80 14l6 8" fill="none" stroke="#c9a57a" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round" /></>),
  wide: S(<>{floor(42, 90)}<defs>{lg('p2wide', [[0, '#fbecd0'], [1, '#e6c796']])}</defs>
    <rect x="6" y="55" width="88" height="30" rx="8" fill="#c9a57a" /><rect x="6" y="52" width="88" height="30" rx="8" fill="url(#p2wide)" /><path d="M14 67h72" stroke="#fff" strokeWidth="3" strokeDasharray="7 7" strokeLinecap="round" /><rect x="12" y="55.500" width="40" height="3.400" rx="1.700" fill="#fff" opacity=".6" />
    <path d="M12 36h76M12 36l9-7M12 36l9 7M88 36l-9-7M88 36l-9 7" fill="none" stroke="#c9a57a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></>),
  narrow: S(<>{floor(14, 90)}<defs>{lg('p2wide', [[0, '#fbecd0'], [1, '#e6c796']])}</defs>
    <rect x="40" y="55" width="20" height="30" rx="6" fill="#c9a57a" /><rect x="40" y="52" width="20" height="30" rx="6" fill="url(#p2wide)" /><path d="M50 58v18" stroke="#fff" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" />
    <path d="M40 36h20M40 36l7-6M40 36l7 6M60 36l-7-6M60 36l-7 6" fill="none" stroke="#c9a57a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></>),
  circle: S(<>{floor(30, 94)}<defs>{rg('p2circ', BLUE)}</defs><circle cx="50" cy="52" r="38" fill="#2f77b8" /><circle cx="50" cy="50" r="38" fill="url(#p2circ)" />{glint(34, 30, 10, 5.500, -32, 0.75)}<path d="M26 68c8 10 22 14 36 10" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".3" /></>),
  square: S(<>{floor(32, 94)}<defs>{lg('p2sq', [[0, ORANGE[0][1]], [0.5, ORANGE[1][1]], [1, ORANGE[2][1]]])}</defs><rect x="14" y="18" width="72" height="72" rx="10" fill="#c96f1e" /><rect x="14" y="14" width="72" height="72" rx="10" fill="url(#p2sq)" /><rect x="21" y="20" width="44" height="7" rx="3.500" fill="#fff" opacity=".6" /><rect x="21" y="32" width="6" height="26" rx="3" fill="#fff" opacity=".3" /></>),
  triangle: S(<>{floor(32, 92)}<defs>{lg('p2tri', [[0, GREEN[0][1]], [0.5, GREEN[1][1]], [1, GREEN[2][1]]])}</defs><path d="M50 20 86 84H14z" fill="#2f7f52" stroke="#2f7f52" strokeWidth="8" strokeLinejoin="round" /><path d="M50 16 86 80H14z" fill="url(#p2tri)" stroke="url(#p2tri)" strokeWidth="8" strokeLinejoin="round" /><path d="M48 26 26 66" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" opacity=".6" /></>),
  long: S(<><defs>{lg('p2long', [[0, '#ffc2e0'], [1, '#f062a8']])}</defs><g fill="none" strokeLinecap="round"><path d="M8 54c10-18 18-18 28 0s18 18 28 0 18-18 28 0" stroke="#c9458a" strokeWidth="11" /><path d="M8 50c10-18 18-18 28 0s18 18 28 0 18-18 28 0" stroke="url(#p2long)" strokeWidth="11" /><path d="M10 46c8-13 15-14 22-4M66 46c8-13 15-14 22-4" stroke="#fff" strokeWidth="2.600" opacity=".7" /></g></>),
  short: S(<><defs>{lg('p2short', [[0, '#bfe3f8'], [1, '#4f9fe0']])}</defs><g fill="none" strokeLinecap="round"><path d="M36 54c5-10 9-10 14 0s9 10 14 0" stroke="#2f77b8" strokeWidth="11" /><path d="M36 50c5-10 9-10 14 0s9 10 14 0" stroke="url(#p2short)" strokeWidth="11" /><path d="M37 47c3-6 6-7 9-3" stroke="#fff" strokeWidth="2.600" opacity=".7" /></g></>),
})

/* ───────── 영어 놀이터 입구 카드의 그림 (도톰한 장난감 모양) ───────── */
export const YARD: Record<'brush' | 'theater' | 'shop' | 'door' | 'author', ReactNode> = {
  // 말하는 마법 붓: 붓과 물감 방울, 반짝이
  brush: S(<>{floor(30)}<defs>{lg('p2ybh', [[0, '#f3d2a4'], [0.5, '#d9a469'], [1, '#a86f3c']], 1, 0)}{lg('p2ybm', [[0, '#eef2f6'], [1, '#aab6c2']], 1, 0)}{rg('p2ybt', [[0, '#ffc2cc'], [0.5, '#ff6f91'], [1, '#d9486c']])}{rg('p2yb1', BLUE)}{rg('p2yb2', [[0, '#fff6b0'], [0.5, '#ffd84d'], [1, '#f2a52c']])}{rg('p2yb3', GREEN)}</defs>
    <g transform="rotate(38 50 50)"><rect x="43" y="6" width="14" height="42" rx="7" fill="url(#p2ybh)" /><rect x="46" y="10" width="3" height="30" rx="1.500" fill="#fff" opacity=".5" /><rect x="41" y="44" width="18" height="12" rx="3" fill="url(#p2ybm)" /><path d="M41 55h18c2 12-1 24-9 34-8-10-11-22-9-34z" fill="url(#p2ybt)" /><path d="M46 60c-1 8 0 14 3 20" fill="none" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" opacity=".6" /></g>
    <circle cx="74" cy="26" r="10" fill="url(#p2yb1)" /><circle cx="71" cy="22.500" r="2.400" fill="#fff" opacity=".8" /><circle cx="84" cy="50" r="7" fill="url(#p2yb2)" /><circle cx="82" cy="47.500" r="1.800" fill="#fff" opacity=".8" /><circle cx="68" cy="64" r="5.500" fill="url(#p2yb3)" />
    <g fill="#ffd166"><path d={star5(6, 2.400, 16, 62)} /><path d={star5(4, 1.600, 30, 84)} /></g></>),
  // 작은 극장: 막이 열린 무대와 별 조명
  theater: S(<>{floor(40)}<defs>{lg('p2yt', [[0, '#fff3c9'], [1, '#ffd98a']])}{lg('p2ytc', [[0, '#ff9db5'], [0.5, '#f0607f'], [1, '#c63d5f']], 1, 0)}{lg('p2ytf', [[0, '#e9c08e'], [1, '#b98352']])}</defs>
    <rect x="10" y="16" width="80" height="66" rx="6" fill="url(#p2yt)" /><ellipse cx="50" cy="66" rx="20" ry="5" fill="#fff" opacity=".7" />
    <path d={star5(11, 5, 50, 50)} fill="#ffb347" stroke="#ffb347" strokeWidth="3" strokeLinejoin="round" /><path d={star5(11, 5, 50, 48)} fill="#ffe08a" stroke="#ffe08a" strokeWidth="3" strokeLinejoin="round" />
    <path d="M10 22c12 14 16 36 8 60H10z" fill="url(#p2ytc)" /><path d="M90 22c-12 14-16 36-8 60h8z" fill="url(#p2ytc)" /><path d="M14 30c5 12 6 28 2 46M86 30c-5 12-6 28-2 46" fill="none" stroke="#ffc2d1" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    <circle cx="19" cy="56" r="3" fill="#ffd166" /><circle cx="81" cy="56" r="3" fill="#ffd166" />
    <path d="M8 14h84v10q-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0z" fill="#c63d5f" /><path d="M8 12h84v10q-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0-7 8-14 0z" fill="#ff7d93" /><rect x="12" y="14" width="40" height="3" rx="1.500" fill="#fff" opacity=".5" />
    <rect x="6" y="80" width="88" height="10" rx="4" fill="url(#p2ytf)" /><rect x="10" y="82" width="50" height="2.400" rx="1.200" fill="#fff" opacity=".5" /></>),
  // 영어로 주문하기: 줄무늬 차양과 과일 진열대
  shop: S(<>{floor(42)}<defs>{lg('p2ys', [[0, '#fffaf0'], [1, '#f3dfc3']])}{lg('p2ysa', [[0, '#ffb3c2'], [1, '#f0607f']])}{rg('p2ys1', [[0, '#ffc2cc'], [0.5, '#f25564'], [1, '#b92a40']])}{rg('p2ys2', ORANGE)}{rg('p2ys3', [[0, '#fff6b0'], [0.5, '#ffd84d'], [1, '#e2a91c']])}{lg('p2ysw', [[0, '#e9c08e'], [1, '#b98352']])}</defs>
    <rect x="14" y="38" width="72" height="50" rx="5" fill="url(#p2ys)" />
    <path d="M8 20h84l-4 20H12z" fill="url(#p2ysa)" /><path d="M24 20l-2 20h13l-1-20zM46 20l-.500 20h13l.500-20zM68 20l2 20h13l-3-20z" fill="#fff" opacity=".88" />
    <path d="M12 40q5.400 7 10.800 0t10.800 0 10.800 0 10.800 0 10.800 0 10.800 0 10.800 0" fill="none" stroke="#e0567c" strokeWidth="2.800" strokeLinecap="round" />
    <rect x="18" y="66" width="64" height="20" rx="4" fill="url(#p2ysw)" /><rect x="21" y="68" width="40" height="2.600" rx="1.300" fill="#fff" opacity=".5" />
    <circle cx="33" cy="60" r="10" fill="url(#p2ys1)" /><path d="M33 51c0-3 1-5 3-6" fill="none" stroke="#7a5236" strokeWidth="2" strokeLinecap="round" /><circle cx="50" cy="61" r="9.500" fill="url(#p2ys2)" /><ellipse cx="67" cy="62" rx="10" ry="8" fill="url(#p2ys3)" />
    <g fill="#fff" opacity=".8"><circle cx="29.500" cy="56" r="2" /><circle cx="46.500" cy="57" r="2" /><circle cx="63" cy="58.500" r="2" /></g></>),
  // 이야기 속 영어 문: 살짝 열린 문틈으로 빛이 나온다
  door: S(<>{floor(34)}<defs>{lg('p2yd', [[0, '#ffe3cf'], [1, '#f7b48c']])}{lg('p2ydf', [[0, '#ffffff'], [1, '#eadbcf']])}{rg('p2ydg', [[0, '#fff6b0', 0.95], [1, '#fff6b0', 0]], 50, 50, 50)}{rg('p2ydk', [[0, '#fff3a8'], [1, '#f2a52c']])}</defs>
    <path d="M18 90V40c0-38 64-38 64 0v50z" fill="#d9c9bd" /><path d="M20 88V40c0-36 60-36 60 0v48z" fill="url(#p2ydf)" />
    <path d="M30 88V42c0-25 40-25 40 0v46z" fill="#fff6b0" /><circle cx="50" cy="58" r="26" fill="url(#p2ydg)" />
    <path d="M30 88V42c0-22 30-26 36-8v54z" fill="#e39a6c" transform="translate(1.500 0)" /><path d="M30 88V42c0-22 28-26 34-8v54z" fill="url(#p2yd)" />
    <path d="M36 46c2-9 8-13 14-14" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".7" /><rect x="36" y="58" width="20" height="22" rx="4" fill="#f2a57a" opacity=".5" />
    <circle cx="58" cy="60" r="4" fill="url(#p2ydk)" /><circle cx="57" cy="59" r="1.200" fill="#fff" />
    <g fill="#ffd166"><path d={star5(5, 2, 84, 30)} /><path d={star5(3.600, 1.400, 76, 14)} /></g></>),
  // 그림책 작가: 펼친 책과 연필
  author: S(<>{floor(40)}<defs>{lg('p2ya', [[0, '#ffffff'], [1, '#f1e4d8']])}{lg('p2yac', [[0, '#ffb3c7'], [1, '#e9608a']])}{lg('p2yap', [[0, '#bfe3f8'], [0.5, '#7fbde6'], [1, '#4f8fd0']], 1, 0)}</defs>
    <path d="M8 30c14-7 28-7 42 3 14-10 28-10 42-3v54c-14-7-28-7-42 3-14-10-28-10-42-3z" fill="url(#p2yac)" />
    <path d="M12 28c12-6 26-6 38 3v52c-12-9-26-9-38-3z" fill="url(#p2ya)" /><path d="M88 28c-12-6-26-6-38 3v52c12-9 26-9 38-3z" fill="url(#p2ya)" /><path d="M50 31v52" stroke="#e3d0c0" strokeWidth="2" />
    <g fill="none" stroke="#e6d5c8" strokeWidth="2.400" strokeLinecap="round"><path d="M18 42c8-3 16-3 24 1M18 52c8-3 16-3 24 1M18 62c8-3 16-3 24 1" /></g>
    <path d={star5(8, 3.600, 70, 60)} fill="#ffd166" stroke="#ffd166" strokeWidth="2" strokeLinejoin="round" /><circle cx="60" cy="42" r="4" fill="#ff9db5" /><circle cx="78" cy="44" r="3" fill="#8fd6a2" />
    <g transform="rotate(42 70 30)"><rect x="64" y="2" width="12" height="34" rx="3" fill="url(#p2yap)" /><rect x="64" y="2" width="12" height="7" rx="3" fill="#ff9db5" /><rect x="64" y="9" width="12" height="3" fill="#e6edf3" /><path d="M64 36h12l-6 11z" fill="#f3d2a4" /><path d="M68 42.500h4l-2 4.500z" fill="#5a3a2a" /><rect x="66.500" y="13" width="2.400" height="20" rx="1.200" fill="#fff" opacity=".55" /></g></>),
}

/* ───────── 셋째 묶음: 색 물감·하루 때·날씨 카드·온도·차례 ───────── */
/** 색을 밝게(k>0)·어둡게(k<0) */
const tone = (hex: string, k: number) => '#' + [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16), n = Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0') }).join('')
const SPLAT = 'M50 12c14-3 30 6 34 22 3 12-1 20 2 30 3 11-9 22-24 22-10 0-14-6-24-6-13 0-24-8-25-22-1-12 7-16 8-26 2-13 15-18 29-20z'
/** 물감 방울 (색 낱말) */
const blob2 = (id: string, c: string) => S(<>{floor(30, 93)}<defs>{rg(id, [[0, tone(c, 0.55)], [0.5, c], [1, tone(c, -0.3)]], 34, 28, 82)}</defs>
  <path d={SPLAT} fill={tone(c, -0.38)} transform="translate(0 3)" /><path d={SPLAT} fill={`url(#${id})`} />
  <path d="M26 66c8 12 26 16 40 10" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".3" />{glint(37, 32, 10, 5.500, -28, 0.7)}{glint(27, 44, 2.600, 4, 10, 0.85)}</>)
/** 그림 카드: 하늘과 언덕이 든 도톰한 카드 */
const card2 = (id: string, top: string, bot: string, kids: ReactNode, hill: string | null = '#9fd58c') => S(<><defs>{lg(id, [[0, top], [1, bot]])}<clipPath id={id + 'c'}><rect x="10" y="14" width="80" height="68" rx="11" /></clipPath></defs>
  <rect x="6" y="14" width="88" height="78" rx="15" fill="#e3d0c0" /><rect x="6" y="10" width="88" height="76" rx="15" fill="#fff" /><rect x="10" y="14" width="80" height="68" rx="11" fill={`url(#${id})`} />
  <g clipPath={`url(#${id}c)`}>{hill && <><path d="M6 74q44-16 88 0v14H6z" fill={tone(hill, -0.18)} /><path d="M6 77q44-16 88 0v14H6z" fill={hill} /></>}{kids}</g>
  <rect x="14" y="17" width="36" height="3" rx="1.500" fill="#fff" opacity=".5" /></>)
const sunOf = (x: number, y: number, r: number) => <g transform={`translate(${x} ${y})`}>{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d={`M0 ${-r - 4}V${-r - 9}`} transform={`rotate(${a})`} stroke="#ffb347" strokeWidth="3.600" strokeLinecap="round" />)}<circle r={r} fill="#f2a52c" cy="1" /><circle r={r} fill="url(#p2sunc)" /><ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.32} ry={r * 0.2} fill="#fff" opacity=".7" transform={`rotate(-30 ${-r * 0.35} ${-r * 0.4})`} /></g>
const sunDef = <defs>{rg('p2sunc', [[0, '#fff6b0'], [0.55, '#ffd84d'], [1, '#f6a623']], 40, 34, 75)}{lg('p2cloud', [[0, '#ffffff'], [0.6, '#f3f9ff'], [1, '#c9e2f5']])}{lg('p2rain', [[0, '#eef3f8'], [1, '#a9bdd2']])}{lg('p2drop', [[0, '#a9dcf7'], [1, '#3f8fd0']])}</defs>
const cloudOf = (x: number, y: number, k = 1, id = 'p2cloud') => <g transform={`translate(${x} ${y}) scale(${k})`} fill={`url(#${id})`}><circle cx="-13" cy="2" r="10" /><circle cx="1" cy="-5" r="14" /><circle cx="15" cy="2" r="9" /><rect x="-20" y="0" width="40" height="12" rx="6" /><ellipse cx="-3" cy="-11" rx="6" ry="2.600" fill="#fff" opacity=".9" /></g>
/** 온도계 */
const thermo2 = (id: string, c: string, h: number, more: ReactNode) => S(<>{floor(18, 95)}<defs>{lg(id, [[0, tone(c, 0.45)], [0.5, c], [1, tone(c, -0.25)]], 1, 0)}{rg(id + 'b', [[0, tone(c, 0.55)], [0.5, c], [1, tone(c, -0.3)]])}{lg('p2tube', [[0, '#dfe7ee'], [0.35, '#ffffff'], [1, '#d3dde6']], 1, 0)}</defs>
  <rect x="29" y="8" width="20" height="68" rx="10" fill="#c9d3dc" /><rect x="30.500" y="9.500" width="17" height="65" rx="8.500" fill="url(#p2tube)" />
  <rect x="35" y={70 - h} width="8" height={h + 4} rx="4" fill={`url(#${id})`} /><circle cx="39" cy="79" r="14.500" fill="#c9d3dc" /><circle cx="39" cy="79" r="12.500" fill={`url(#${id}b)`} />{glint(35, 74, 4, 2.400, -30, 0.8)}
  <g stroke="#b7c3ce" strokeWidth="2" strokeLinecap="round"><path d="M52 22h6M52 34h4M52 46h6M52 58h4" /></g>{more}</>)
/** 차례 카드: 나무 판 위 구슬 셋 가운데 하나만 크고 진하다 */
const turn2 = (k: number) => S(<>{floor(40, 80)}<defs>{lg('p2tn', [[0, '#f6dab0'], [1, '#dba968']])}{rg('p2tnb', [[0, '#ffc2cc'], [0.5, '#ff7d93'], [1, '#dc4a6b']])}</defs>
  <rect x="6" y="32" width="88" height="44" rx="14" fill="#b98352" /><rect x="6" y="28" width="88" height="44" rx="14" fill="url(#p2tn)" /><rect x="12" y="32" width="44" height="3" rx="1.500" fill="#fff" opacity=".5" />
  {[0, 1, 2].map((i) => i === k ? <g key={i}><circle cx={26 + i * 24} cy="51.500" r="12" fill="#b93a5c" /><circle cx={26 + i * 24} cy="49.500" r="12" fill="url(#p2tnb)" /><circle cx={22.500 + i * 24} cy="45.500" r="3" fill="#fff" opacity=".8" /></g> : <g key={i}><circle cx={26 + i * 24} cy="50" r="7.500" fill="#c08a4c" /><circle cx={26 + i * 24} cy="51" r="6.500" fill="#e7c28e" /></g>)}
  <path d="M20 84h56M70 79l7 5-7 5" fill="none" stroke="#c9a57a" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round" /></>)

Object.assign(RICH, {
  purple: blob2('p2cpu', '#a779e0'), black: blob2('p2cbk', '#4a4047'), brown: blob2('p2cbr', '#a8744f'), gray: blob2('p2cgy', '#a9a7ad'), gold: blob2('p2cgd', '#f2c230'), silver: blob2('p2csv', '#cfd7e0'),
  morning: card2('p2dm', '#ffd9b0', '#fff1d6', <>{sunDef}{sunOf(50, 70, 15)}<path d="M6 70h88v22H6z" fill="#86c276" /><path d="M6 72h88v20H6z" fill="#9fd58c" /><g fill="#ffe08a"><circle cx="24" cy="78" r="1.600" /><circle cx="76" cy="77" r="1.600" /></g></>, null),
  afternoon: card2('p2da', '#8fcdf4', '#d9f0fd', <>{sunDef}{sunOf(50, 38, 12)}{cloudOf(76, 30, 0.500)}</>),
  night: card2('p2dn', '#3f4a8a', '#7a86c4', <><defs>{rg('p2moon', [[0, '#fffbd0'], [0.55, '#ffe27a'], [1, '#f2b63c']], 30, 30, 85)}</defs><path d="M58 26a18 18 0 1 0 12 28A15 15 0 0 1 58 26z" fill="url(#p2moon)" />
    <g fill="#fff"><path d={star5(4, 1.600, 26, 30)} /><path d={star5(3, 1.200, 34, 56)} /><path d={star5(3.400, 1.400, 78, 30)} /><circle cx="72" cy="66" r="1.600" /><circle cx="22" cy="48" r="1.400" /></g></>, '#4f6aa0'),
  sunny: card2('p2ws', '#8fd3f7', '#dff3fd', <>{sunDef}{sunOf(50, 44, 14)}</>),
  cloudy: card2('p2wc', '#b9cbda', '#e6eef5', <>{sunDef}{cloudOf(40, 40, 0.850)}{cloudOf(62, 58, 0.850, 'p2rain')}</>, '#a9c79a'),
  rainy: card2('p2wr', '#9fb4c9', '#d6e1ec', <>{sunDef}{cloudOf(50, 36, 1, 'p2rain')}{[34, 46, 58, 70].map((x, k) => <path key={x} d={`M${x} ${54 + (k % 2) * 4}c3 5 3.600 7 3.600 9a3.600 3.600 0 0 1-7.200 0c0-2 .600-4 3.600-9z`} fill="url(#p2drop)" />)}</>, '#93b98a'),
  hot: thermo2('p2th', '#ff7a6b', 50, <>{sunDef}{sunOf(76, 34, 10)}</>),
  warm: thermo2('p2tw4', '#ffb86b', 32, <><defs>{rg('p2heart', [[0, '#ffc2cc'], [0.5, '#ff7d93'], [1, '#dc4a6b']], 32, 26, 85)}</defs><path d="M74 48c-12-9-16-16-11-22 4-4 9-2 11 2 2-4 7-6 11-2 5 6 1 13-11 22z" fill="url(#p2heart)" /><ellipse cx="68" cy="31" rx="2.600" ry="1.600" fill="#fff" opacity=".8" transform="rotate(-30 68 31)" /></>),
  cold: thermo2('p2tc', '#7fbde6', 14, <g transform="translate(76 36)" stroke="#5aa9e6" strokeLinecap="round">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0-13V13" strokeWidth="3.400" /><path d="M-3.600-9.400 0-6.200l3.600-3.200M-3.600 9.400 0 6.200l3.600 3.200" fill="none" strokeWidth="2.200" /></g>)}<circle r="2.200" fill="#fff" stroke="none" /></g>),
  first: turn2(0), next: turn2(1), last: turn2(2),
})
