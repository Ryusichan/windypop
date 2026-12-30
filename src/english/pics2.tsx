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
  basket: S(<>{floor(40)}<defs>{lg('p2bask', [[0, '#f7d7a4'], [1, '#d59d5c']])}{lg('p2baskh', [[0, '#d9a469'], [1, '#a86f3c']])}</defs>
    <path d="M24 46c0-34 52-34 52 0" fill="none" stroke="url(#p2baskh)" strokeWidth="7" strokeLinecap="round" />
    <path d="M27 44c2-26 42-28 46-2" fill="none" stroke="#f3cf9f" strokeWidth="2" strokeLinecap="round" opacity=".8" />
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
