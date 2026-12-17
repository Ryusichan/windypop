import type { ReactNode } from 'react'
import { hex, shade } from '../core/colors'
import type { Dish } from '../core/types'
import { DECO, Deco } from '../doll/deco'
import { line } from '../doll/Doll'

const leaf = (x: number, y: number, r = 0, s = 1) => <path d="M0 0C6-14 22-16 30-10 26 2 12 8 0 0Z" fill="#7cc47f" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
const face = (y = 0, s = 1) => <g transform={`translate(0 ${y}) scale(${s})`}><circle cx="-9" r="2.600" fill="#6b4a3a" /><circle cx="9" r="2.600" fill="#6b4a3a" /><path d="M-4 4q4 5 8 0" fill="none" stroke="#6b4a3a" strokeWidth="2.200" strokeLinecap="round" /></g>

/** 재료. 가운데 (0,0), 반지름 40 안팎 */
export const FOOD: Record<string, { name: [string, string]; art: () => ReactNode }> = {
  flour: { name: ['밀가루', 'Flour'], art: () => <><path d="M-28-30Q0-40 28-30L32 34Q0 44-32 34Z" fill="#fff" /><path d="M-30 2Q0 10 30 2V22Q0 30-31 22Z" fill="#ffd9a0" /><path d="M-28-30Q0-22 28-30L27-18Q0-10-27-18Z" fill="#f2e6da" />{face(-4)}</> },
  egg: { name: ['달걀', 'Egg'], art: () => <><path d="M0-36C18-36 30-8 30 8 30 26 16 36 0 36S-30 26-30 8C-30-8-18-36 0-36Z" fill="#fff8ee" stroke="#f0cdb0" strokeWidth="2.5" /><ellipse cx="-11" cy="-10" rx="5" ry="10" fill="#fff" opacity=".7" /></> },
  milk: { name: ['우유', 'Milk'], art: () => <><path d="M-24-14 0-36 24-14V36H-24Z" fill="#fff" /><path d="M-24-14 0-36 24-14Z" fill="#9fd6f7" /><rect x="-24" y="4" width="48" height="20" fill="#9fd6f7" />{face(-6)}</> },
  butter: { name: ['버터', 'Butter'], art: () => <><path d="M-36-6-20-20H38L24-6Z" fill="#fff0a8" /><rect x="-36" y="-6" width="60" height="28" rx="4" fill="#ffe07a" /><path d="M24-6 38-20V8L24 22Z" fill="#f2c95a" /></> },
  sugar: { name: ['설탕', 'Sugar'], art: () => <><rect x="-26" y="-18" width="52" height="52" rx="14" fill="#e6f4ff" /><rect x="-26" y="2" width="52" height="32" rx="14" fill="#fff" /><rect x="-22" y="-32" width="44" height="16" rx="8" fill="#ff9fbc" /><Deco k="sparkle" y={18} c="sky" s={0.9} /></> },
  choco: { name: ['초콜릿', 'Chocolate'], art: () => <g transform="rotate(-12)"><rect x="-30" y="-32" width="60" height="64" rx="8" fill="#8f5a3f" />{[-20, 2].map((x) => [-24, -4, 16].map((y) => <rect key={x + '.' + y} x={x} y={y} width="18" height="14" rx="4" fill="#a96f4f" />))}</g> },
  honey: { name: ['꿀', 'Honey'], art: () => <><path d="M-26-16H26Q36 10 24 34H-24Q-36 10-26-16Z" fill="#ffc04d" /><rect x="-24" y="-32" width="48" height="16" rx="7" fill="#fff0c9" /><ellipse cy="10" rx="18" ry="12" fill="#fff0c9" />{face(8)}</> },
  cheese: { name: ['치즈', 'Cheese'], art: () => <><path d="M-38 6 30-22Q40-8 38 6Z" fill="#ffe28a" /><rect x="-38" y="6" width="76" height="24" rx="4" fill="#ffd05c" /><circle cx="-14" cy="18" r="6" fill="#f2b53d" /><circle cx="16" cy="16" r="4.500" fill="#f2b53d" /><circle cx="12" cy="-6" r="4" fill="#f2c95a" /></> },
  bread: { name: ['빵', 'Bread'], art: () => <><path d="M-30-8C-44-34 44-34 30-8V32Q0 38-30 32Z" fill="#d99b5c" /><path d="M-24-8C-32-26 32-26 24-8V26Q0 31-24 26Z" fill="#ffe8c4" /></> },
  rice: { name: ['밥', 'Rice'], art: () => <><path d="M-34 0C-34-34 34-34 34 0Z" fill="#fffdf6" />{[[-16, -12], [2, -18], [18, -8], [-4, -6]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="5" ry="3" fill="#f1ebdc" transform={`rotate(${x * 3} ${x} ${y})`} />)}<path d="M-38 0H38Q36 34 0 34T-38 0Z" fill="#8fc7ee" /><path d="M-34 10H34" stroke="#fff" strokeWidth="4" opacity=".7" /></> },
  seaweed: { name: ['김', 'Seaweed'], art: () => <><rect x="-34" y="-30" width="68" height="60" rx="6" fill="#3f6653" /><path d="M-26-18H20M-20-2H26M-26 14H16" stroke="#557f69" strokeWidth="4" strokeLinecap="round" /></> },
  ricecake: { name: ['떡', 'Rice cake'], art: () => <>{[[-12, -14, -20], [10, 0, -20], [-8, 16, -20]].map(([x, y, r]) => <rect key={y} x={x - 28} y={y - 9} width="56" height="18" rx="9" fill="#fffaf0" stroke="#efe3d2" strokeWidth="2" transform={`rotate(${r} ${x} ${y})`} />)}</> },
  fishcake: { name: ['어묵', 'Fish cake'], art: () => <><path d="M-34 26-6-32 34 18Z" fill="#e7b77b" stroke="#e7b77b" strokeWidth="10" strokeLinejoin="round" /><path d="M-22 18-5-16 18 14Z" fill="#f4d3a4" /></> },
  noodle: { name: ['면', 'Noodles'], art: () => <>{[-20, -10, 0, 10, 20].map((x) => <path key={x} d={`M${x} -34Q${x + 8} 0 ${x} 34`} fill="none" stroke="#ffe19a" strokeWidth="7" strokeLinecap="round" />)}<rect x="-28" y="-8" width="56" height="16" rx="8" fill="#ff9fbc" /></> },
  ham: { name: ['햄', 'Ham'], art: () => <><ellipse rx="36" ry="30" fill="#f48f9b" /><ellipse rx="28" ry="22" fill="#ffb9c0" /><circle cx="-8" cy="-4" r="4" fill="#ffd5d9" /><circle cx="12" cy="6" r="5" fill="#ffd5d9" /></> },
  patty: { name: ['고기', 'Patty'], art: () => <><ellipse rx="38" ry="24" cy="6" fill="#8a5540" /><ellipse rx="38" ry="22" fill="#a86c50" />{[[-16, -4], [6, -8], [18, 4], [-4, 8]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#8a5540" />)}</> },
  fish: { name: ['생선', 'Fish'], art: () => <><path d="M18 0 42-20V20Z" fill="#6fa9dc" stroke="#6fa9dc" strokeWidth="4" strokeLinejoin="round" /><ellipse cx="-6" rx="34" ry="21" fill="#8fc7ee" /><path d="M-38 4Q-10 22 20 8-10 14-38 4Z" fill="#e6f4ff" /><circle cx="-24" cy="-4" r="4" fill="#4b4452" /><path d="M-8-8q6 8 0 16M4-8q6 8 0 16" stroke="#6fa9dc" strokeWidth="3" fill="none" /></> },
  shrimp: { name: ['새우', 'Shrimp'], art: () => <><path d="M24-22C-20-36-40 6-14 26" fill="none" stroke="#ff9d7a" strokeWidth="24" strokeLinecap="round" /><path d="M14-34-2-14M-14-32-18-8M-34-10-14-2M-36 14-14 8" stroke="#ffc5ae" strokeWidth="4" strokeLinecap="round" /><path d="M-14 26 4 18 6 38Z" fill="#f2754f" stroke="#f2754f" strokeWidth="5" strokeLinejoin="round" /><circle cx="26" cy="-25" r="3" fill="#4b4452" /></> },
  berry: { name: ['딸기', 'Strawberry'], art: () => <g transform="scale(3.500)"><Deco k="berry" /></g> },
  blue: { name: ['블루베리', 'Blueberry'], art: () => <>{[[-14, 8], [14, 10], [0, -14]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="17" fill="#7286d6" /><path d={`M${x - 6} ${y - 6}l6 4 6-4-2 8h-8z`} fill="#5567b5" /></g>)}</> },
  banana: { name: ['바나나', 'Banana'], art: () => <><path d="M-34-18C-26 22 10 36 36 14 34 6 30 4 26 4 6 16-14 4-22-22Z" fill="#ffdf6b" stroke="#ffdf6b" strokeWidth="6" strokeLinejoin="round" /><path d="M-28-28-24-18" stroke="#a9834d" strokeWidth="8" strokeLinecap="round" /></> },
  orange: { name: ['오렌지', 'Orange'], art: () => <><circle r="33" fill="#ffad4d" /><circle cx="-10" cy="-12" r="6" fill="#ffd09a" />{leaf(0, -30, -10)}</> },
  kiwi: { name: ['키위', 'Kiwi'], art: () => <><ellipse rx="36" ry="30" fill="#a9825a" /><ellipse cx="-10" cy="-10" rx="10" ry="6" fill="#c19b72" /></> },
  grape: { name: ['포도', 'Grapes'], art: () => <>{[[-18, -12], [0, -14], [18, -12], [-10, 4], [10, 4], [0, 20]].map(([x, y]) => <circle key={x + '.' + y} cx={x} cy={y} r="12" fill="#a583dc" />)}{leaf(-2, -26, -16)}</> },
  tomato: { name: ['토마토', 'Tomato'], art: () => <><ellipse rx="35" ry="31" cy="3" fill="#f4645f" /><ellipse cx="-13" cy="-8" rx="7" ry="5" fill="#ff9c95" /><path d="M0-22-16-30-8-18-18-12 0-16 18-12 8-18 16-30Z" fill="#7cc47f" stroke="#7cc47f" strokeWidth="3" strokeLinejoin="round" /></> },
  lettuce: { name: ['상추', 'Lettuce'], art: () => <><path d="M0 36C-22 30-26 18-36 10-44-6-28-12-30-24-16-36-8-28 0-38 8-28 16-36 30-24 28-12 44-6 36 10 26 18 22 30 0 36Z" fill="#94d582" /><path d="M0 32V-20M0 10-16-6M0 2 16-12" stroke="#c6eeb4" strokeWidth="5" strokeLinecap="round" fill="none" /></> },
  cucumber: { name: ['오이', 'Cucumber'], art: () => <g transform="rotate(-25)"><rect x="-42" y="-13" width="84" height="26" rx="13" fill="#6fbb6e" /><path d="M-30-4H30M-26 5H26" stroke="#93d48d" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 8" /></g> },
  carrot: { name: ['당근', 'Carrot'], art: () => <g transform="rotate(35)"><path d="M-13-24Q0-32 13-24L4 36Q0 42-4 36Z" fill="#ff9d4d" /><path d="M-8-10H2M0 4H7M-5 16H2" stroke="#f2803a" strokeWidth="3.500" strokeLinecap="round" /><path d="M0-26-12-42M0-26V-46M0-26 12-42" stroke="#7cc47f" strokeWidth="7" strokeLinecap="round" /></g> },
  mushroom: { name: ['버섯', 'Mushroom'], art: () => <><path d="M-11 0H11L14 30Q0 38-14 30Z" fill="#fff1de" /><path d="M-36 4C-36-40 36-40 36 4Q0 16-36 4Z" fill="#c99468" /><circle cx="-12" cy="-12" r="5" fill="#e4bb94" /><circle cx="12" cy="-16" r="6" fill="#e4bb94" /></> },
  corn: { name: ['옥수수', 'Corn'], art: () => <><path d="M0-38C20-30 20 18 0 34-20 18-20-30 0-38Z" fill="#ffd95e" />{[-22, -10, 2, 14].map((y) => <path key={y} d={`M-12 ${y}H12`} stroke="#f2bf3d" strokeWidth="3" strokeDasharray="5 4" />)}<path d="M0 38C-26 30-28 4-20-6-12 12-6 24 0 38ZM0 38C26 30 28 4 20-6 12 12 6 24 0 38Z" fill="#8ccf7e" /></> },
}
export const Food = ({ k, x = 0, y = 0, s = 1, r = 0 }: { k: string; x?: number; y?: number; s?: number; r?: number }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{FOOD[k]?.art()}</g>
export const FoodIcon = ({ k }: { k: string }) => <svg viewBox="-48 -48 96 96"><Food k={k} /></svg>

/** 접시에 올리는 조각. 반지름 20 안팎 */
export const TOP: Record<string, { name: [string, string]; art: (c: string) => ReactNode }> = {
  berry: { name: ['딸기', 'Strawberry'], art: () => <g transform="scale(1.900)"><Deco k="berry" /></g> },
  berryhalf: { name: ['딸기 반쪽', 'Half a strawberry'], art: () => <><path d="M0 20C-18 10-16-14 0-14S18 10 0 20Z" fill="#f4566d" /><path d="M0 13C-11 6-10-8 0-8S11 6 0 13Z" fill="#ffc4cb" /></> },
  blue: { name: ['블루베리', 'Blueberry'], art: () => <><circle r="10" fill="#7286d6" /><path d="M-4-5 0-2 4-5 2 2H-2Z" fill="#5567b5" /></> },
  banana: { name: ['바나나', 'Banana'], art: () => <><circle r="16" fill="#ffe486" /><circle r="12" fill="#fff5cf" /><circle cx="-3" cy="-2" r="1.500" fill="#b58f53" /><circle cx="4" cy="-1" r="1.500" fill="#b58f53" /><circle cy="4" r="1.500" fill="#b58f53" /></> },
  orange: { name: ['오렌지', 'Orange'], art: () => <><circle r="19" fill="#ffad4d" /><circle r="15.500" fill="#fff0d6" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0-2 5-13Q0-16-5-13Z" fill="#ffb95c" transform={`rotate(${a})`} />)}</> },
  kiwi: { name: ['키위', 'Kiwi'], art: () => <><circle r="18" fill="#a9825a" /><circle r="16" fill="#a5d868" /><circle r="6" fill="#f4f8dc" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <ellipse key={a} cy="-9" rx="1.200" ry="2.200" fill="#4a4a3a" transform={`rotate(${a})`} />)}</> },
  grape: { name: ['포도', 'Grape'], art: () => <><circle r="12" fill="#a583dc" /><circle cx="-4" cy="-4" r="3" fill="#cfb8f2" /></> },
  tomato: { name: ['토마토', 'Tomato'], art: () => <><circle r="20" fill="#f4645f" /><circle r="16" fill="#ff8f86" />{[0, 120, 240].map((a) => <ellipse key={a} cy="-8" rx="5" ry="6" fill="#ffd2b0" transform={`rotate(${a})`} />)}</> },
  cucumber: { name: ['오이', 'Cucumber'], art: () => <><circle r="17" fill="#6fbb6e" /><circle r="14" fill="#dff5c9" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-6" rx="1.500" ry="3" fill="#a9d698" transform={`rotate(${a})`} />)}</> },
  carrot: { name: ['당근', 'Carrot'], art: () => <g transform="scale(1.700)"><Deco k="flower" c="#ff9d4d" /></g> },
  mushroom: { name: ['버섯', 'Mushroom'], art: () => <><path d="M-6 0H6L7 15Q0 19-7 15Z" fill="#fff1de" /><path d="M-20 2C-20-20 20-20 20 2Q0 8-20 2Z" fill="#d9ae86" /></> },
  corn: { name: ['옥수수', 'Corn'], art: () => <>{[[-9, -3], [1, -8], [9, 0], [-3, 6], [6, 9]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="5.500" ry="5" fill="#ffd95e" stroke="#f2bf3d" strokeWidth="1.200" />)}</> },
  ham: { name: ['햄', 'Ham'], art: () => <><circle r="20" fill="#f48f9b" /><circle r="16" fill="#ffb9c0" /><circle cx="-5" cy="-3" r="2.500" fill="#ffd5d9" /><circle cx="6" cy="5" r="3" fill="#ffd5d9" /></> },
  cheese: { name: ['치즈', 'Cheese'], art: () => <><rect x="-18" y="-16" width="36" height="32" rx="6" fill="#ffdc6e" /><circle cx="-7" cy="-4" r="4" fill="#f2c14d" /><circle cx="8" cy="5" r="3.500" fill="#f2c14d" /></> },
  shrimp: { name: ['새우', 'Shrimp'], art: () => <g transform="scale(.550)">{FOOD.shrimp.art()}</g> },
  fish: { name: ['생선', 'Fish'], art: () => <g transform="scale(.650)">{FOOD.fish.art()}</g> },
  eggy: { name: ['달걀', 'Egg'], art: () => <><ellipse rx="20" ry="17" fill="#fff" stroke="#f3e8da" strokeWidth="1.500" /><circle r="9" fill="#ffc94d" /><circle cx="-3" cy="-3" r="2.500" fill="#fff0b8" /></> },
  lettuce: { name: ['상추', 'Lettuce'], art: () => <g transform="scale(.600)">{FOOD.lettuce.art()}</g> },
  fishcake: { name: ['어묵', 'Fish cake'], art: () => <g transform="scale(.500)">{FOOD.fishcake.art()}</g> },
  onion: { name: ['파', 'Green onion'], art: () => <>{[[-10, -4], [4, -8], [9, 5], [-4, 8]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="5.500" fill="#7cc47f" /><circle cx={x} cy={y} r="2.500" fill="#dff5c9" /></g>)}</> },
  choco: { name: ['초콜릿', 'Chocolate'], art: () => <><rect x="-13" y="-13" width="26" height="26" rx="5" fill="#8f5a3f" /><rect x="-8" y="-8" width="16" height="16" rx="3" fill="#a96f4f" /></> },
  scoop: { name: ['아이스크림', 'Ice cream'], art: (c) => <><circle r="24" fill={c} /><path d="M-24 4q6 12 12 4 6 12 12 4 6 12 12 4 6 8 12-4Z" fill={c} /><ellipse cx="-9" cy="-9" rx="6" ry="4.500" fill="#fff" opacity=".65" /></> },
  whip: { name: ['생크림', 'Whipped cream'], art: (c) => <><ellipse cy="10" rx="19" ry="9" fill={c} /><ellipse cy="1" rx="14" ry="8" fill={shade(c, 0.35)} /><ellipse cy="-7" rx="9" ry="6" fill={c} /><path d="M-5-10Q0-22 4-19 2-14 5-10Z" fill={shade(c, 0.35)} /></> },
  candy: { name: ['사탕', 'Candy'], art: (c) => <><path d="M-12 0-24-9V9ZM12 0 24-9V9Z" fill={c} stroke={c} strokeWidth="3" strokeLinejoin="round" /><circle r="13" fill={c} /><path d="M-8-8Q0 0-8 8M2-12Q10 0 2 12" stroke="#fff" strokeWidth="3.500" fill="none" /></> },
  sprinkle: { name: ['색색 가루', 'Sprinkles'], art: () => <>{[[-16, -8, '#ff9fbc', 20], [-4, -14, '#ffdf7e', 70], [10, -8, '#9fd6f7', -30], [-10, 6, '#9fe0c4', -60], [4, 2, '#c9b3f2', 10], [16, 8, '#ff9fbc', 80], [-2, 15, '#ffbe94', 30]].map(([x, y, c, r]) => <rect key={x} x={+x - 5} y={+y - 2} width="10" height="4" rx="2" fill={c as string} transform={`rotate(${r} ${x} ${y})`} />)}</> },
  candle: { name: ['촛불', 'A candle'], art: (c) => <><rect x="-5" y="-22" width="10" height="40" rx="4" fill={c} /><path d="M-5-10 5-16M-5 2 5-4M-5 14 5 8" stroke="#fff" strokeWidth="3" /><path className="flame" d="M0-42q9 10 0 18-9-8 0-18z" fill="#ffb347" /><path d="M0-35q4 5 0 9-4-4 0-9z" fill="#fff0a8" /></> },
  heart: { name: ['하트', 'A heart'], art: (c) => <g transform="scale(1.700)">{DECO.heart(c)}</g> },
  star: { name: ['별', 'A star'], art: (c) => <g transform="scale(1.700)">{DECO.star(c)}</g> },
  flower: { name: ['꽃', 'A flower'], art: (c) => <g transform="scale(1.700)">{DECO.flower(c)}</g> },
  crown: { name: ['왕관', 'A crown'], art: () => <g transform="scale(2)">{DECO.crown('#ffd166')}</g> },
  eye: { name: ['눈', 'Eyes'], art: () => <><circle r="7" fill="#4b4452" /><circle cx="2.500" cy="-2.500" r="2.300" fill="#fff" /></> },
  smile: { name: ['입', 'A smile'], art: () => <path d="M-11-3Q0 12 11-3" fill="none" stroke="#4b4452" strokeWidth="5" strokeLinecap="round" /> },
  straw: { name: ['빨대', 'A straw'], art: (c) => <><path d="M-6 50 6-40 24-50" fill="none" stroke={c} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" /><path d="M-6 50 6-40 24-50" fill="none" stroke="#fff" strokeWidth="9" strokeDasharray="5 9" strokeLinejoin="round" /></> },
  parasol: { name: ['꼬마 우산', 'A little umbrella'], art: (c) => <><path d="M0-18V40" stroke="#c79a6b" strokeWidth="4" strokeLinecap="round" /><path d="M-30-4Q0-50 30-4 22-12 15-4 7-12 0-4-7-12-15-4-22-12-30-4Z" fill={c} /></> },
}
export const Topping = ({ k, c = 'pink', x = 0, y = 0, s = 1, r = 0 }: { k: string; c?: string; x?: number; y?: number; s?: number; r?: number }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{TOP[k]?.art(hex(c))}</g>
export const TopIcon = ({ k, c }: { k: string; c?: string }) => <svg viewBox={{ straw: '-36 -60 72 120', parasol: '-38 -48 76 96', candle: '-34 -46 68 68' }[k] ?? '-28 -28 56 56'}><Topping k={k} c={c} /></svg>

// ---------------------------------------------------------------- 다 된 요리 (400×400, 접시 가운데가 200,240)
const Plate = ({ c = '#ffffff' }: { c?: string }) => <><ellipse cx="200" cy="300" rx="180" ry="62" fill="#a8604018" /><ellipse cx="200" cy="288" rx="176" ry="62" fill={c} /><ellipse cx="200" cy="286" rx="140" ry="46" fill={shade(c, -0.07)} /></>
/** 케이크 옆으로 흘러내리는 크림: 윗면 가장자리(타원)를 따라 길이가 다른 방울이 내려온다 */
const drip = (c: string) => {
  const n = 8, rim = (x: number) => 172 + 46 * Math.sqrt(Math.max(0, 1 - ((x - 200) / 120) ** 2))
  let d = 'M80 170V196'
  for (let i = 0; i < n; i++) { const a = 80 + i * 30, b = a + 30, h = [26, 44, 22, 50, 30, 46, 24, 34][i]; d += `C${a} ${rim(a) + h} ${b} ${rim(b) + h} ${b} ${i === n - 1 ? 196 : rim(b) + 12}` }
  return <path d={d + 'V170Z'} fill={c} />
}
const Cake = ({ cream, sponge, bands }: { cream?: string; sponge: string; bands?: string[] }) => {
  const c = cream ? hex(cream) : sponge
  return <><Plate /><path d="M80 170V268Q80 310 200 310T320 268V170Z" fill={shade(sponge, -0.08)} />
    {(bands ?? []).map((b, i) => <path key={b} d={`M80 ${188 + i * 17}Q80 ${230 + i * 17} 200 ${230 + i * 17}T320 ${188 + i * 17}V${207 + i * 17}Q320 ${249 + i * 17} 200 ${249 + i * 17}T80 ${207 + i * 17}Z`} fill={b} />)}
    {!bands && <path d="M80 214Q80 256 200 256T320 214V228Q320 270 200 270T80 228Z" fill="#fff" opacity=".7" />}
    {cream && drip(c)}
    <ellipse cx="200" cy="170" rx="120" ry="46" fill={cream ? shade(c, 0.25) : shade(sponge, 0.2)} /></>
}
export const RAINBOW = ['#ff8fa3', '#ffbe8a', '#ffe58a', '#9fe0c4', '#9fd6f7']
const bun = '#e9a75f'
/** 층층이 쌓는 것들: [색, 두께, 그리는 법] */
export const LAYERS: Record<string, { name: [string, string]; h: number; art: (w: number) => ReactNode }> = {
  lettuce: { name: ['상추', 'Lettuce'], h: 13, art: (w) => <path d={`M${-w - 8} 0q12-12 24 0 12-14 24 0t24 0 24 0 24 0 24 0 24 0 24 0V8q-12 12-24 0-12 12-24 0t-24 0-24 0-24 0-24 0-24 0-24 0Z`} transform={`scale(${(w + 8) / 96} 1)`} fill="#94d582" /> },
  tomato: { name: ['토마토', 'Tomato'], h: 13, art: (w) => <><rect x={-w} y="-5" width={w * 2} height="13" rx="6.500" fill="#f4645f" /><path d={`M${-w + 12} 1H${w - 12}`} stroke="#ff9c95" strokeWidth="3" strokeDasharray="14 10" strokeLinecap="round" /></> },
  cheese: { name: ['치즈', 'Cheese'], h: 10, art: (w) => <path d={`M${-w - 4}-4H${w + 4}L${w * 0.5} 4 ${w * 0.3} 18 ${w * 0.1} 4H${-w * 0.4}L${-w * 0.55} 14 ${-w * 0.7} 4Z`} fill="#ffd05c" stroke="#ffd05c" strokeWidth="5" strokeLinejoin="round" /> },
  patty: { name: ['고기', 'Patty'], h: 24, art: (w) => <><rect x={-w - 2} y="-12" width={w * 2 + 4} height="25" rx="12" fill="#95604a" /><path d={`M${-w + 14}-4h12m24 6h14m26-8h12`} stroke="#7d4d39" strokeWidth="5" strokeLinecap="round" /></> },
  ham: { name: ['햄', 'Ham'], h: 12, art: (w) => <rect x={-w + 4} y="-6" width={w * 2 - 8} height="13" rx="6.500" fill="#f7a1ab" /> },
  eggy: { name: ['달걀', 'Egg'], h: 16, art: (w) => <><path d={`M${-w}-2Q${-w * 0.5}-12 0-9T${w}-2Q${w - 6} 10 0 8T${-w}-2Z`} fill="#fff" /><ellipse cx="0" cy="-5" rx="26" ry="9" fill="#ffc94d" /></> },
  cucumber: { name: ['오이', 'Cucumber'], h: 11, art: (w) => <>{[-0.72, -0.24, 0.24, 0.72].map((t) => <rect key={t} x={w * t - w * 0.21} y="-5" width={w * 0.42} height="11" rx="5.500" fill="#dff5c9" stroke="#6fbb6e" strokeWidth="3.500" />)}</> },
  shrimp: { name: ['새우', 'Shrimp'], h: 18, art: (w) => <>{[-0.6, 0, 0.6].map((t) => <path key={t} d={`M${w * t - 16} 4q0-16 16-16t16 16`} fill="none" stroke="#ff9d7a" strokeWidth="10" strokeLinecap="round" />)}</> },
  berry: { name: ['딸기', 'Strawberry'], h: 20, art: (w) => <>{[-0.65, -0.2, 0.25, 0.68].map((t) => <g key={t} transform={`translate(${w * t} -2) scale(1.200)`}><Deco k="berry" /></g>)}</> },
  banana: { name: ['바나나', 'Banana'], h: 13, art: (w) => <>{[-0.7, -0.24, 0.22, 0.68].map((t) => <rect key={t} x={w * t - 18} y="-6" width="36" height="13" rx="6" fill="#ffefa8" stroke="#ffdf6b" strokeWidth="3" />)}</> },
  fish: { name: ['생선', 'Fish'], h: 26, art: () => <g transform="translate(0 -3) scale(1.100 .800)">{FOOD.fish.art()}</g> },
  sauce: { name: ['소스', 'Sauce'], h: 7, art: (w) => <path d={`M${-w + 4}-3H${w - 4}Q${w} 4 ${w * 0.7} 4 ${w * 0.6} 16 ${w * 0.45} 5H${-w * 0.2}Q${-w * 0.3} 18 ${-w * 0.42} 5H${-w * 0.8}Q${-w} 4 ${-w + 4}-3Z`} fill="#f4645f" /> },
}
/** 아래에서부터 쌓는다 */
const Stack = ({ layers, w, y, top, bottom }: { layers: string[]; w: number; y: number; top?: (y: number) => ReactNode; bottom: ReactNode }) => {
  let at = y
  // 많이 쌓아도 화면을 넘지 않게 눌러 담는다
  const all = layers.reduce((n, k) => n + (LAYERS[k]?.h ?? 0), 0), q = Math.min(1, 165 / Math.max(1, all))
  const out = layers.map((k, i) => { const l = LAYERS[k]; if (!l) return null; at -= l.h * q; const t = at + (l.h * q) / 2; return <g key={i} transform={`translate(200 ${t})`}>{l.art(w)}</g> })
  return <>{bottom}{out}{top?.(at)}</>
}
/** 김밥 속 */
export const FILL: Record<string, string> = { carrot: '#ff9d4d', cucumber: '#8fd07f', ham: '#f7a1ab', eggy: '#ffd95e', cheese: '#ffc94d', fishcake: '#e7b77b', fish: '#8fc7ee', berry: '#f4566d', banana: '#fff0a8' }
export const RollSlice = ({ fill, s = 1 }: { fill: string[]; s?: number }) => <g transform={`scale(${s})`}><circle r="40" fill="#3f6653" /><circle r="35" fill="#fffdf6" />{fill.slice(0, 7).map((k, i) => { const n = Math.min(7, fill.length), a = (i / n) * Math.PI * 2, r = n === 1 ? 0 : n < 4 ? 11 : 15; return <rect key={i} x={Math.cos(a) * r - 7} y={Math.sin(a) * r - 7} width="14" height="14" rx="4" fill={FILL[k] ?? '#ccc'} /> })}</g>
export const EggSlice = ({ s = 1, bits = true }: { s?: number; bits?: boolean }) => <g transform={`scale(${s})`}><rect x="-38" y="-30" width="76" height="60" rx="24" fill="#ffd45e" /><path d="M-22 12Q-28-16 2-16T22 4Q18 14 2 10T-6-4" fill="none" stroke="#f2b23d" strokeWidth="5" strokeLinecap="round" />{bits && [[-18, -16], [14, 18], [24, -10], [-8, 20], [0, 0]].map(([x, y], i) => <rect key={i} x={x - 3} y={y - 3} width="7" height="7" rx="2" fill={i % 2 ? '#7cc47f' : '#ff9d4d'} />)}</g>
export const COOKIES: Record<string, string> = {
  bear: 'M-34-36A14 14 0 0 1-10-44Q0-46 10-44A14 14 0 0 1 34-36 14 14 0 0 1 34-20Q46 44 0 44T-34-20A14 14 0 0 1-34-36Z', cat: 'M-38-44-16-30Q0-34 16-30L38-44Q46 44 0 44T-38-44Z', bunny: 'M-16-18C-40-76-6-76-6-24Q0-26 6-24C6-76 40-76 16-18Q44-6 36 20 24 46 0 46T-36 20Q-44-6-16-18Z',
  star: 'M0-46 13-15 46-13 21 8 30 42 0 24-30 42-21 8-46-13-13-15Z', heart: 'M0 42C-62 2-40-48-14-40-4-36 0-28 0-24 0-28 4-36 14-40 40-48 62 2 0 42Z',
}
const COOKIE_AT = [[110, 190], [200, 170], [290, 190], [140, 280], [255, 282]]

/** 요리마다 바탕이 되는 그림 */
export const BASE: Record<string, (d: Pick<Dish, 'colors' | 'layers'>) => ReactNode> = {
  cake: ({ colors }) => <Cake cream={colors.cream} sponge="#f3cf93" />,
  rainbow: ({ colors }) => <Cake cream={colors.cream} sponge="#f3cf93" bands={RAINBOW} />,
  cupcake: ({ colors }) => <><Plate /><path d="M130 220H270L250 306Q200 318 150 306Z" fill="#ff9fbc" />{[-48, -24, 0, 24, 48].map((x) => <path key={x} d={`M${200 + x} 222 ${200 + x * 0.78} 308`} stroke="#f2809f" strokeWidth="5" />)}<ellipse cx="200" cy="216" rx="80" ry="26" fill="#f3cf93" />{colors.cream && [[82, 204, 30], [62, 172, 27], [40, 142, 22], [18, 116, 15]].map(([r, y, h], i) => <ellipse key={y} cx="200" cy={y} rx={r} ry={h} fill={i % 2 ? shade(colors.cream, 0.3) : hex(colors.cream)} />)}</>,
  cookie: ({ layers, colors }) => <><Plate />{(layers?.length ? layers : ['bear']).slice(0, 5).map((k, i) => <g key={i} transform={`translate(${COOKIE_AT[i].join(' ')}) scale(1.050)`}><path d={COOKIES[k]} fill="#d99b5c" transform="translate(0 5)" strokeLinejoin="round" stroke="#d99b5c" strokeWidth="8" /><path d={COOKIES[k]} fill="#f3c98d" strokeLinejoin="round" stroke="#f3c98d" strokeWidth="6" />{colors.icing && <path d={COOKIES[k]} fill={shade(colors.icing, 0.2)} transform="scale(.840)" strokeLinejoin="round" stroke={shade(colors.icing, 0.2)} strokeWidth="6" />}</g>)}</>,
  pizza: ({ colors }) => <><ellipse cx="200" cy="236" rx="184" ry="150" fill="#e0c19a" /><ellipse cx="200" cy="224" rx="168" ry="136" fill="#d99b5c" /><ellipse cx="200" cy="220" rx="168" ry="134" fill="#f3c98d" />{colors.sauce && <ellipse cx="200" cy="220" rx="143" ry="112" fill={hex(colors.sauce)} />}{colors.melt && <path d="M70 214C70 160 130 120 200 122S334 160 330 220 270 322 200 318 72 276 70 214Z" fill="#ffe08a" />}</>,
  burger: ({ layers }) => <><Plate /><Stack layers={layers ?? []} w={88} y={274} bottom={<path d="M108 276H292V290Q290 312 262 312H138Q110 312 108 290Z" fill={bun} />} top={(y) => <g transform={`translate(200 ${y})`}><path d="M-94 0C-96-92 96-92 94 0Q0 8-94 0Z" fill={bun} />{[[-46, -34], [-18, -52], [16, -46], [48, -32], [0, -26]].map(([x, yy]) => <ellipse key={x} cx={x} cy={yy} rx="5" ry="3.500" fill="#ffeec9" />)}</g>} /></>,
  sandwich: ({ layers }) => <><Plate /><Stack layers={layers ?? []} w={96} y={282} bottom={<rect x="98" y="284" width="204" height="24" rx="9" fill="#f6dcae" stroke="#d99b5c" strokeWidth="5" />} top={(y) => <><rect x="98" y={y - 24} width="204" height="24" rx="9" fill="#f6dcae" stroke="#d99b5c" strokeWidth="5" /></>} /></>,
  gimbap: ({ layers }) => <><Plate />{[[130, 190], [200, 178], [270, 190], [100, 258], [168, 264], [236, 264], [302, 258]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><circle cy="9" r="36" fill="#2f5040" /><RollSlice fill={layers ?? []} s={0.9} /></g>)}</>,
  riceball: () => <><Plate /><path d="M200 96C230 96 306 226 300 262 296 292 104 292 100 262 94 226 170 96 200 96Z" fill="#fffdf6" />{[[160, 170], [230, 160], [190, 240], [260, 230], [140, 236], [214, 198]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="7" ry="4" fill="#f1ebdc" transform={`rotate(${x} ${x} ${y})`} />)}<path d="M166 238H234V284Q200 288 166 284Z" fill="#3f6653" /></>,
  tteok: ({ colors }) => <><ellipse cx="200" cy="318" rx="150" ry="30" fill="#a8604018" /><path d="M40 190H360Q350 320 200 320T40 190Z" fill="#fff" /><ellipse cx="200" cy="192" rx="162" ry="66" fill="#f2e6da" /><ellipse cx="200" cy="196" rx="146" ry="55" fill={hex(colors.soup ?? 'red')} />{[[130, 190, -20], [180, 214, 10], [240, 182, -35], [280, 208, 20], [200, 176, 5], [150, 220, 30]].map(([x, y, r]) => <rect key={x} x={x - 30} y={y - 9} width="60" height="18" rx="9" fill={shade(colors.soup ?? 'red', 0.62)} transform={`rotate(${r} ${x} ${y})`} />)}</>,
  eggroll: () => <><Plate />{[[110, 236], [170, 236], [230, 236], [290, 236]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><rect x="-32" y="-18" width="64" height="50" rx="20" fill="#e5a83a" /><EggSlice s={0.84} /></g>)}</>,
  juice: ({ colors }) => <><ellipse cx="200" cy="350" rx="90" ry="18" fill="#a8604018" /><path d="M112 90H288L266 334Q200 352 134 334Z" fill="#ffffff88" /><path d="M119 150H281L265 328Q200 344 135 328Z" fill={hex(colors.juice ?? 'peach')} /><ellipse cx="200" cy="150" rx="81" ry="14" fill={shade(colors.juice ?? 'peach', 0.35)} /><path d="M134 170 146 310" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".6" /><ellipse cx="200" cy="90" rx="88" ry="13" fill="none" stroke="#fff" strokeWidth="6" /></>,
  parfait: ({ colors }) => <><ellipse cx="200" cy="366" rx="80" ry="14" fill="#a8604018" /><path d="M186 300H214V350H250Q250 366 200 366T150 350H186Z" fill="#e6f4ff" /><path d="M110 130H290Q286 300 200 306T110 130Z" fill="#ffffffaa" /><path d="M116 180Q200 200 284 180 272 298 200 300T116 180Z" fill={shade(colors.cream ?? 'pink', 0.35)} /><path d="M124 222Q200 244 276 222 258 298 200 300T124 222Z" fill={hex(colors.cream ?? 'pink')} /><ellipse cx="200" cy="140" rx="92" ry="24" fill="#fffaf5" />{[[150, 118], [250, 118], [200, 92]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="46" fill={[shade(colors.cream ?? 'pink', 0.15), '#fff3d6', shade(colors.cream ?? 'pink', 0.5)][i]} />)}</>,
  plate: () => <><ellipse cx="200" cy="244" rx="190" ry="146" fill="#a8604018" /><ellipse cx="200" cy="230" rx="186" ry="144" fill="#fff" /><ellipse cx="200" cy="228" rx="146" ry="110" fill="#f4f8fc" /></>,
}
export const DishArt = ({ d }: { d: Pick<Dish, 'recipe' | 'colors' | 'layers' | 'toppings' | 'lines'> }) => <>
  {(BASE[d.recipe] ?? BASE.plate)(d)}
  {d.lines.map((s, i) => <g key={i}><path d={line(s.p)} fill="none" stroke={shade(s.c, -0.12)} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" transform="translate(0 2.500)" /><path d={line(s.p)} fill="none" stroke={s.c} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" /></g>)}
  {d.toppings.map((t, i) => <Topping key={i} {...t} />)}
</>
export const DishSvg = ({ d }: { d: Dish }) => <svg viewBox="0 30 400 350"><DishArt d={d} /></svg>
