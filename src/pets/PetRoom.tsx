import { useEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Build, Pet, PetHome, Worn } from '../core/types'
import { award, edit, keepPhoto, peekEntry, takeEntry, useGame } from '../core/store'
import { COLORS, COLOR_NAMES, hex, shade } from '../core/colors'
import { Puff, SPHERE, Stage3D, ease, mat } from '../core/three'
import { Btn, CameraIcon, CheckIcon, DragCard, Hand, RoomBar, TrashIcon } from '../core/ui'
import { Rig, Touch, rayAt, type Eye, type View } from '../core/view'
import { say, sayEn, named, hey, talking } from '../core/voice'
import { sfx } from '../core/sfx'
import { Kid, type KidPose } from '../core/Kid'
import type { V3 } from '../core/mover'
import { ToolIcon } from '../fashion/art'
import { Ball, Box, Lathe } from '../core/kit'
import { LIVE, Still } from '../core/still'
import { Bed, Floor, ITEMS, Item, ItemArt, LISTS, PartArt, Rug, SPOTS, USE, Walls, type Tab } from './decor'
import { PetFace } from './PetFace'
import { buildKey, usePic } from '../blocks/pic'
import Tracks, { TracksIcon } from './Tracks'
import Mind, { MindIcon } from './Mind'
import { KINDS, PET_WEAR, PetModel, petVoice } from './PetModel'
import { BED, BOWL, Brain, HIDES, TUB, type Mode, type Say, type Trick, type Use } from './brain'

// ---------------------------------------------------------------- 그림
const I = (c: ReactNode, box = '0 0 64 64') => <svg viewBox={box}>{c}</svg>
const ART: Record<string, ReactNode> = {
  feed: I(<><path d="M8 34H56L50 52Q49 56 44 56H20Q15 56 14 52Z" fill="#ff9db5" /><ellipse cx="32" cy="33" rx="25" ry="9" fill="#ffc2d1" /><ellipse cx="32" cy="31" rx="20" ry="7" fill="#b07a56" />{[22, 30, 38, 34, 26].map((x, i) => <circle key={i} cx={x} cy={26 + (i % 3) * 3} r="5" fill={i % 2 ? '#c99468' : '#a06a48'} />)}<path d="M25 46h14M22 43a3 3 0 1 0 2 5M42 43a3 3 0 1 1-2 5" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" /></>),
  bath: I(<><path d="M6 34H58V40Q58 54 44 54H20Q6 54 6 40Z" fill="#9fd6f7" /><rect x="4" y="30" width="56" height="8" rx="4" fill="#d8effc" />{[[16, 24, 8], [28, 20, 10], [42, 23, 9], [51, 26, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" stroke="#cfe9f8" strokeWidth="2" />)}<circle cx="46" cy="9" r="5" fill="#d8effc" /></>),
  play: I(<><circle cx="32" cy="32" r="23" fill="#ff8f8f" /><path d="M11 24Q32 34 53 24M11 42Q32 32 53 42" stroke="#fff" strokeWidth="6" fill="none" /><circle cx="24" cy="18" r="4" fill="#fff" opacity=".7" /></>),
  sleep: I(<><path d="M44 42A22 22 0 1 1 28 9 17 17 0 0 0 44 42Z" fill="#c9b3f2" /><path d="M42 12h12L42 26h12" stroke="#a07fd6" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>),
  dress: I(<><path d="M10 48V22L22 34 32 14 42 34 54 22V48Z" fill="#ffd166" stroke="#ffd166" strokeWidth="5" strokeLinejoin="round" /><circle cx="32" cy="42" r="4" fill="#ff8fb0" /><circle cx="19" cy="42" r="3" fill="#9fd6f7" /><circle cx="45" cy="42" r="3" fill="#9fd6f7" /></>),
  hide: I(<><path d="M10 30H54V54Q54 58 50 58H14Q10 58 10 54Z" fill="#e0b184" /><path d="M10 30 4 20M54 30 60 20" stroke="#c99468" strokeWidth="6" strokeLinecap="round" /><path d="M18 30Q18 14 32 14T46 30Z" fill="#f9c07e" /><path d="M20 20 18 8 28 14M44 20 46 8 36 14" fill="#f9c07e" /><circle cx="26" cy="23" r="3" fill="#4a3430" /><circle cx="38" cy="23" r="3" fill="#4a3430" /></>),
  wand: I(<><path d="M8 56 34 26" stroke="#c99468" strokeWidth="5" strokeLinecap="round" /><path d="M34 26Q32 8 54 6 58 26 34 26Z" fill="#c9b3f2" /><path d="M36 24Q42 14 52 9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M34 26Q46 30 46 42 32 40 34 26Z" fill="#ff9fbc" /></>),
  bubble: I(<>{[[26, 36, 18], [48, 18, 10], [50, 46, 8]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#d8f1fd" stroke="#a6dbf5" strokeWidth="3" /><path d={`M${x - r * 0.5} ${y - r * 0.2}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.5} ${-r * 0.4}`} stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /></g>)}</>),
  dance: I(<><path d="M24 46V14L50 8V40" stroke="#a07fd6" strokeWidth="6" fill="none" strokeLinejoin="round" strokeLinecap="round" /><ellipse cx="17" cy="47" rx="9" ry="7" fill="#c9b3f2" /><ellipse cx="43" cy="41" rx="9" ry="7" fill="#c9b3f2" /></>),
  deco: I(<><rect x="8" y="8" width="30" height="16" rx="7" fill="#9fe0c4" /><path d="M38 15H50Q54 15 54 19V28Q54 32 50 32H34V38" stroke="#c9b3f2" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><rect x="28" y="37" width="12" height="22" rx="6" fill="#ffbe94" /></>),
  kibble: I(<>{[[20, 24], [40, 20], [30, 36], [46, 40], [18, 44], [33, 52]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill={i % 2 ? '#c99468' : '#b07a56'} />)}</>),
  fish: I(<><path d="M6 32Q22 10 44 28L58 18V46L44 36Q22 54 6 32Z" fill="#8fc7ee" stroke="#8fc7ee" strokeWidth="4" strokeLinejoin="round" /><circle cx="19" cy="29" r="3" fill="#4a3430" /><path d="M30 24q5 8 0 16" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" /></>),
  meat: I(<><path d="M36 34 52 50" stroke="#fff5e6" strokeWidth="9" strokeLinecap="round" /><circle cx="54" cy="47" r="6" fill="#fff5e6" /><circle cx="48" cy="54" r="6" fill="#fff5e6" /><ellipse cx="26" cy="25" rx="20" ry="17" fill="#d98a5f" transform="rotate(40 26 25)" /><path d="M15 20q3-8 11-8" stroke="#f0b48f" strokeWidth="5" fill="none" strokeLinecap="round" /></>),
  water: I(<><path d="M18 10H46L42 56Q41 59 37 59H27Q23 59 22 56Z" fill="#eef8fe" stroke="#bfe3f5" strokeWidth="3" /><path d="M20 26H44L41 55Q40.5 57 37 57H27Q23.5 57 23 55Z" fill="#8fd0f5" /><ellipse cx="28" cy="38" rx="3" ry="7" fill="#fff" opacity=".75" /></>),
  milk: I(<><path d="M18 22H46L50 32V54Q50 58 46 58H18Q14 58 14 54V32Z" fill="#fff" stroke="#d6e9f6" strokeWidth="3" /><path d="M18 22 22 10H42L46 22Z" fill="#9fd6f7" /><path d="M14 38H50V50H14Z" fill="#9fd6f7" /><circle cx="32" cy="44" r="4" fill="#fff" /></>),
  treat: I(<path d="M16 24a8 8 0 1 0-3 11 8 8 0 1 0 12 7L42 25a8 8 0 1 0 7-12 8 8 0 1 0-12 7L22 33Q20 26 16 24Z" fill="#f3c98f" stroke="#e2ad6b" strokeWidth="2.500" />),
  blanket: I(<><rect x="8" y="12" width="48" height="42" rx="10" fill="#c9b3f2" /><rect x="8" y="12" width="48" height="13" rx="6.500" fill="#fff" />{[[20, 34], [36, 32], [46, 44], [26, 46]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.500" fill="#ffdf7e" />)}</>),
  trick: I(<><ellipse cx="30" cy="40" rx="12" ry="10" fill="#c99468" />{[[15, 27], [24, 19], [36, 19], [45, 27]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="5" ry="6.500" fill="#c99468" />)}<path d="M52 6l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffd166" /></>),
  towel: I(<><rect x="14" y="8" width="36" height="48" rx="9" fill="#ffc2d1" /><path d="M14 44H50M14 38H50" stroke="#fff" strokeWidth="4" /><path d="M24 22q8-6 16 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /></>),
}
/** 동물 옷 그림 */
const WearArt = ({ id, c }: { id: string; c: string }) => {
  const a = hex(c), d = shade(c, -0.18), l = shade(c, 0.5)
  const bow = (x: number, y: number, s: number) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0-24-14Q-30 0-24 14ZM0 0 24-14Q30 0 24 14Z" fill={a} stroke={a} strokeWidth="5" strokeLinejoin="round" /><circle r="7" fill={d} /></g>
  const art: Record<string, ReactNode> = {
    crown: <g transform="translate(0 2)"><path d="M10 48V22L22 34 32 14 42 34 54 22V48Z" fill={a} stroke={a} strokeWidth="5" strokeLinejoin="round" /><circle cx="32" cy="41" r="4" fill="#ff8fb0" /></g>, bow: bow(32, 32, 1), party: <><path d="M32 10 50 52H14Z" fill={a} stroke={a} strokeWidth="5" strokeLinejoin="round" /><circle cx="32" cy="10" r="6" fill="#ff9fbc" /><circle cx="28" cy="32" r="3" fill="#fff" /><circle cx="38" cy="42" r="3" fill="#fff" /><circle cx="25" cy="46" r="3" fill="#fff" /></>,
    flower: <>{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={32 + 14 * Math.cos((r * Math.PI) / 180)} cy={32 + 14 * Math.sin((r * Math.PI) / 180)} r="11" fill={a} />)}<circle cx="32" cy="32" r="8" fill="#ffdf7e" /></>, beanie: <><path d="M12 44Q12 16 32 16T52 44Z" fill={a} /><rect x="8" y="40" width="48" height="12" rx="6" fill={l} /><circle cx="32" cy="14" r="7" fill={l} /></>,
    ribbon: <><path d="M8 18Q32 34 56 18" stroke={d} strokeWidth="7" fill="none" strokeLinecap="round" />{bow(32, 36, 0.8)}</>, bell: <><path d="M8 18Q32 40 56 18" stroke={a} strokeWidth="8" fill="none" strokeLinecap="round" /><circle cx="32" cy="40" r="12" fill="#ffd166" /><circle cx="32" cy="46" r="3" fill="#a8783a" /></>,
    scarf: <><path d="M8 20Q32 40 56 20" stroke={a} strokeWidth="14" fill="none" strokeLinecap="round" /><path d="M42 32V54" stroke={d} strokeWidth="13" strokeLinecap="round" /></>, pearl: <>{[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={8 + i * 8} cy={20 + Math.sin((i / 6) * Math.PI) * 22} r="6" fill={a} stroke="#e8d8cf" strokeWidth="1.500" />)}</>,
    knit: <><path d="M16 14H48L58 34 48 38V54H16V38L6 34Z" fill={a} stroke={a} strokeWidth="4" strokeLinejoin="round" /><path d="M16 42H48M16 32H48" stroke={l} strokeWidth="5" /></>, cape: <><path d="M20 12H44L56 54Q32 62 8 54Z" fill={a} stroke={a} strokeWidth="4" strokeLinejoin="round" /><path d="M18 14H46" stroke={l} strokeWidth="8" strokeLinecap="round" /></>,
    wings: <>{[0, 1].map((i) => <g key={i} transform={i ? 'matrix(-1 0 0 1 64 0)' : undefined}><path d="M30 34Q8 6 4 24 6 42 30 40 14 44 18 54 28 56 31 42Z" fill={a} stroke="#e8d8cf" strokeWidth="2" /></g>)}</>, tutu: <><path d="M20 20H44L60 46Q50 54 42 47 32 56 22 47 14 54 4 46Z" fill={a} /><rect x="18" y="14" width="28" height="9" rx="4.500" fill={d} /></>,
  }
  return I(art[id])
}

// ---------------------------------------------------------------- 놀이 목록
/** 친해지면 저절로 생긴다 (뽑기 아님) */
const TOYS: [Mode, string, string, number][] = [['ball', '공놀이! 던질 곳을 눌러 봐.', "Let's play ball!", 0], ['hide', '숨바꼭질! 눈 감고, 하나, 둘, 셋!', 'Hide and seek!', 0], ['wand', '깃털을 살랑살랑 움직여 봐.', 'Catch the feather!', 0], ['bubble', '비눗방울이야! 여기저기 눌러 봐.', 'Bubbles!', 0], ['dance', '같이 춤추자! 랄랄라!', "Let's dance!", 0], ['trick', '재주 부리기! 그림처럼 손가락을 움직여 봐.', 'Show me a trick!', 0]]
/** 재주: 손가락 모양, 생기는 때(친한 정도), 했을 때 말, 알려 주는 말. 친해지면 저절로 늘어난다 */
// 장난감과 재주는 처음부터 모두 할 수 있다 (v3: 친해져야 열리는 잠금을 없앴다. love 칸은 0 으로 남겨 둔다)
const TRICKS: { k: Trick; d: 'down' | 'circle' | 'tap' | 'up' | 'right'; love: number; ko: string; en: string; hint: string }[] = [
  { k: 'down', d: 'down', love: 0, ko: '엎드려! 착하다!', en: 'Down!', hint: '손가락을 위에서 아래로 쭉 내려 봐.' },
  { k: 'spin', d: 'circle', love: 0, ko: '빙글빙글! 한 바퀴 돌았어!', en: 'Spin!', hint: '손가락으로 동그라미를 그려 봐.' },
  { k: 'paw', d: 'tap', love: 0, ko: '손! 하이파이브!', en: 'High five!', hint: '친구를 톡 눌러 봐. 손을 내밀 거야.' },
  { k: 'jump', d: 'up', love: 0, ko: '폴짝! 높이 뛰었어!', en: 'Jump!', hint: '손가락을 아래에서 위로 쭉 올려 봐.' },
  { k: 'roll', d: 'right', love: 0, ko: '데굴데굴! 한 바퀴 굴렀어!', en: 'Roll over!', hint: '손가락을 옆으로 쭉 밀어 봐.' },
]
/** 영어 모험에서 '놀러 가기'로 오면 (arg 'en:L01D01') 그날 만난 낱말로 놀자고 단추를 반짝이게 한다.
 *  하면 영어로 한 번 칭찬하고 끝. 안 해도 그만이다 (저장은 바꾸지 않는다) */
const QUEST: Record<string, { toy: Mode; trick?: Trick; ko: string; en: string; done: [string, string] }> = {
  L01D01: { toy: 'ball', ko: '영어 모험에서 만난 공이야! 놀아 주기를 눌러서 공놀이 하자!', en: "A ball! Let's play ball!", done: ['공을 물어 왔어! 참 잘했어!', 'Ball! Good job!'] },
  L01D12: { toy: 'trick', trick: 'jump', ko: '영어 모험에서 몸을 움직였지? 놀아 주기를 눌러서 재주 부리기를 해 보자!', en: "Let's move! Show me a trick!", done: ['멋지다! 몸을 움직였어!', 'Great moves!'] },
}
/** 4단계 돌보기 날: 낱말 셋을 방에서 하나씩 해 본다. 할 때마다 영어로 한 번 말하고, 다 하면 이어서 말한다.
 *  feed 밥 주기, milk 우유 주기, bath 목욕 끝, pet 쓰다듬기(빗질), sleep 잠들기, play 아무 놀이, dance 춤, wake 깨우기, dress 꾸미기에서 하나 입히기 */
type Care = 'feed' | 'milk' | 'bath' | 'pet' | 'sleep' | 'play' | 'dance' | 'wake' | 'dress'
const CARE: Record<string, { ko: string; en: string; do: [Care, string][]; all: string }> = {
  L04D09: { ko: '영어 모험에서 배운 돌보기야! 밥 주고, 목욕시키고, 쓰다듬어서 털을 빗겨 주자.', en: "Let's feed, wash, and brush!", do: [['feed', 'Feed! Yummy!'], ['bath', 'Wash! All clean!'], ['pet', 'Brush, brush! So soft!']], all: 'Feed, wash, and brush! Good job!' },
  L04D12: { ko: '영어 모험에서 배운 낱말이야! 재우고, 같이 놀고, 춤도 춰 보자.', en: "Let's sleep, play, and dance!", do: [['sleep', 'Sleep! Good night!'], ['play', 'Play! So fun!'], ['dance', 'Dance! Great dancing!']], all: 'Sleep, play, and dance! Good job!' },
  L07D10: { ko: '영어 모험에서 배운 하루야! 재우고, 자는 친구를 톡 눌러 깨우고, 꾸미기로 옷도 입혀 주자.', en: 'Go to bed, wake up, get dressed!', do: [['sleep', 'Go to bed! Good night!'], ['wake', 'Wake up! Good morning!'], ['dress', 'Get dressed! Looking good!']], all: 'Go to bed, wake up, and get dressed! Good job!' },
  L04D13: { ko: '배도 고프고 목도 마르대! 밥이랑 우유를 주고, 목욕도 시켜 주자.', en: 'Hungry? Thirsty? Let\'s help!', do: [['feed', 'Hungry! Yummy food!'], ['milk', 'Thirsty! Milk, please!'], ['bath', 'Clean! All clean!']], all: 'Not hungry, not thirsty, and clean! Happy!' },
}
/** 4단계 1일(puppy·kitten·unicorn): 친구 바꾸기로 강아지·고양이·유니콘 친구를 만난다. 처음 만날 때마다 영어로 한 번, 셋 다 만나면 이어서 말한다 */
const MEET: Record<string, { ko: string; en: string; kinds: Record<string, string>; all: string }> = {
  L04D01: { ko: '영어 모험에서 만난 동물이야! 친구 바꾸기를 눌러서 강아지, 고양이, 유니콘 친구를 만나 보자.', en: 'Puppy, kitten, unicorn!', kinds: { dog: 'A puppy! Woof, woof!', cat: 'A kitten! Meow!', unicorn: 'A unicorn! Sparkle, sparkle!' }, all: 'A puppy, a kitten, and a unicorn! So cute!' },
}
const kindOf = (id: string) => { const k = KINDS[id]; return !k ? '' : k.cat ? 'cat' : k.ear === 'unicorn' ? 'unicorn' : k.ear === 'flop' || k.ear === 'point' ? 'dog' : '' }
/** 손가락이 지나간 길 → 재주. 모르는 모양이면 null (틀린 것이 아니라 고개를 갸웃할 뿐) */
function readTrick(pts: { x: number; y: number }[]): Trick | null {
  if (pts.length < 4) return null
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys)
  const cx = xs.reduce((a, b) => a + b) / pts.length, cy = ys.reduce((a, b) => a + b) / pts.length
  let turn = 0
  for (let i = 1; i < pts.length; i++) { let d = Math.atan2(pts[i].y - cy, pts[i].x - cx) - Math.atan2(pts[i - 1].y - cy, pts[i - 1].x - cx); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; turn += d }
  if (Math.abs(turn) > Math.PI * 1.5 && Math.min(w, h) > 36) return 'spin'
  const dx = pts[pts.length - 1].x - pts[0].x, dy = pts[pts.length - 1].y - pts[0].y
  if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.3) return dy > 0 ? 'down' : 'jump'
  if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 1.3) return 'roll'
  return null
}
/** 재주 그림: 손가락이 갈 길과 그때 친구가 하는 몸짓 (trick/재주.webp). 그림이 없는 재주는 화살표로 그린다 */
const TRICK_ART = import.meta.glob('./trick/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
/** 작은 공연 단추: 막이 열린 무대와 별 */
const StageIcon = () => I(<><path d="M8 12h48v40H8z" fill="#ffe7a8" /><path d="M8 10h48v8H8z" fill="#e0607e" /><path d="M8 18c6 10 8 22 4 34H8zM56 18c-6 10-8 22-4 34h4z" fill="#ff8fab" /><path d="M32 24l3.5 7 7.5 1-5.5 5 1.5 7.5L32 41l-7 3.5 1.5-7.5-5.5-5 7.5-1z" fill="#ffb347" /></>)
const PlayIcon = () => <svg viewBox="0 0 64 64"><path d="M22 14v36l30-18z" fill="#fff" strokeLinejoin="round" stroke="#fff" strokeWidth="6" /></svg>
const TrickArt = ({ k }: { k: Trick }) => {
  const got = TRICK_ART[`./trick/${k}.webp`]
  if (got) return <img src={got} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
  const arrow = (d: string, c: string) => <path d={d} stroke={c} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  return I({
    down: <>{arrow('M32 8V48M18 36l14 14 14-14', '#a07fd6')}<ellipse cx="32" cy="58" rx="16" ry="4" fill="#e3d6ff" /></>,
    spin: <>{arrow('M50 22A20 20 0 1 0 52 38', '#ff8fb0')}<path d="M42 14l12 4-4 12z" fill="#ff8fb0" /></>,
    paw: <><ellipse cx="32" cy="40" rx="13" ry="11" fill="#ffb48a" />{[[16, 26], [26, 16], [38, 16], [48, 26]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="5.500" ry="7" fill="#ffb48a" />)}</>,
    jump: <>{arrow('M32 56V16M18 28l14-14 14 14', '#5bb8e8')}<path d="M50 4l2.500 6 6 2.500-6 2.500L50 21l-2.500-6.500-6-2.500 6-2.500z" fill="#ffd166" /></>,
    roll: <>{arrow('M8 44Q32 4 56 44', '#7cc47f')}<path d="M48 38l10 10 2-14z" fill="#7cc47f" /></>,
  }[k])
}
const FOODS: [string, string][] = [['kibble', '밥'], ['fish', '생선'], ['meat', '고기'], ['milk', '우유'], ['water', '물'], ['treat', '간식']]
/** 하루의 펫 친구 (기획 D01): 한참 아무것도 안 하면 친구가 바라는 것을 몸짓과 그림 말풍선으로 보인다. 게이지 대신 행동으로 알려 주고 아이가 골라 본다.
 *  맞는 것을 하면 기뻐하고, 다른 것을 해도 같이 놀고 한 번만 살짝 다시 알려 준다 (그때 맞는 단추가 반짝인다). 안 해도 그만이다. 저장은 바꾸지 않는다 */
type Wish = 'thirsty' | 'hungry' | 'sleepy' | 'play'
const WISH: Record<Wish, { at: 'bowl' | 'bed' | 'ball'; btn: string; art: string; see: (n: string) => [string, string]; again: (n: string) => [string, string]; done: (n: string) => [string, string] }> = {
  thirsty: { at: 'bowl', btn: '밥 주기', art: 'water', see: (n) => [`${n}가 물그릇을 보고 있네. 무엇이 필요할까?`, 'What does it need?'], again: (n) => [`재미있었다! 그런데 ${n}가 물그릇을 또 보네. 물도 줄까?`, 'Some water, too?'], done: () => ['물을 꿀꺽꿀꺽 마셨네! 꼬리를 살랑살랑 흔들어.', 'Gulp, gulp! Thank you!'] },
  hungry: { at: 'bowl', btn: '밥 주기', art: 'feed', see: (n) => [`${n} 배에서 꼬르륵 소리가 나. 무엇이 필요할까?`, 'What does it need?'], again: (n) => [`재미있었다! 그런데 ${n} 배가 또 꼬르륵! 밥도 줄까?`, 'Some food, too?'], done: () => ['냠냠 맛있게 먹었네! 배가 든든해졌대.', 'Yummy! Thank you!'] },
  sleepy: { at: 'bed', btn: '재우기', art: 'sleep', see: (n) => [`${n}가 하품을 하네. 무엇이 필요할까?`, 'So sleepy!'], again: (n) => [`재미있었다! 그런데 ${n}가 또 하품을 하네. 이제 코 잘까?`, 'Time for bed?'], done: () => ['새근새근, 푹 자고 있어. 편안해 보여.', 'Sweet dreams.'] },
  play: { at: 'ball', btn: '놀아 주기', art: 'play', see: (n) => [`${n}가 꼬리를 흔들며 조르고 있어. 무엇을 하고 싶을까?`, "Let's play?"], again: (n) => [`좋아! 그런데 ${n}가 아직도 꼬리를 흔드네. 같이 놀아 줄까?`, 'Play with me?'], done: () => ['신나게 놀았네! 꼬리가 멈추지를 않아.', 'That was fun!'] },
}
const WISHES: Wish[] = ['thirsty', 'play', 'sleepy', 'hungry']
let wishN = 0 // 바라는 것은 차례대로 바뀐다 (무작위가 아니다)
/** 흙 자국 자리 (친구 발 아래에서 잰 것: 양쪽 어깨, 머리 위. 얼굴 높이는 피해서 눈을 가리지 않는다) */
const MUD: V3[] = [[-0.34, 0.32, 0.25], [0.32, 0.36, 0.25], [0.06, 1.02, 0]]
const WASH = [['sponge', '거품을 내자! 문질문질!', 'Bubbles, bubbles!'], ['shower', '물로 깨끗이 헹구자! 쏴아!', 'Rinse, rinse!'], ['towel', '수건으로 보송보송 닦아 줘.', 'Dry, dry!']] as const

/** 세로 화면에서는 더 다가간다 */
const NEAR = innerWidth < innerHeight ? 0.7 : 1
export default function PetRoom() {
  const s = useGame((g) => g.s), pet = s.pets.find((p) => p.id === s.pet) ?? s.pets[0]
  // 만나기 날(MEET)에 만난 친구 종류는 친구를 바꿔도(Room 이 새로 열려도) 남는다
  const [met, setMet] = useState<string[]>([]), told = useRef(false)
  if (import.meta.env.DEV) (window as unknown as { met: unknown }).met = met
  return <Room key={pet.id} pet={pet} met={met} setMet={setMet} told={told} />
}
function Room({ pet, met, setMet, told }: { pet: Pet; met: string[]; setMet: (m: string[]) => void; told: MutableRefObject<boolean> }) {
  const s = useGame((g) => g.s), [mode, setMode] = useState<Mode>('idle'), [toys, setToys] = useState(false), [wash, setWash] = useState(0), [suds, setSuds] = useState(0), [puff, setPuff] = useState({ k: 0, at: [0, 1, 0] as V3, c: '#ff8fb0', heart: true }), [tip, setTip] = useState<{ x: number; y: number } | null>(null), [cover, setCover] = useState(false), [ready, setReady] = useState(false), [wear, setWear] = useState<string | null>(null), [eyes, setEyes] = useState(false), [shot, setShot] = useState<string | null>(null), [flash, setFlash] = useState(0), [demo, setDemo] = useState<{ k: Trick; n: number } | null>(null), [pick, setPick] = useState(false)
  const view = useRef<View>({ yaw: 0, pitch: 0.3, dist: 8.6 * NEAR, at: [0, 0.75, 0], min: 4, max: NEAR < 1 ? 14.5 : 12, lo: 0.12, hi: 0.9, roam: 1.5, swing: 0.6 }), eye = useRef<Eye | null>(null), name = pet.name, rubbed = useRef(0), last = useRef({ x: 0, y: 0 }), beat = useRef(0), seen = useRef(pet.seen), trail = useRef<{ x: number; y: number }[]>([]), done = useRef(new Set<Trick>()), miss = useRef(0)
  const me = () => useGame.getState().s.pets.find((p) => p.id === pet.id)!
  const [quest, setQuest] = useState(() => { const a = useGame.getState().arg; return a?.startsWith('en:') ? QUEST[a.slice(3)] ?? null : null })
  const [care] = useState(() => { const a = useGame.getState().arg, c = a?.startsWith('en:') ? CARE[a.slice(3)] : undefined; if (!c) return null; const d = c.do; return { ...c, do: d, all: d.length < c.do.length ? 'Sleep and play! Good job!' : c.all } })
  const [cared, setCared] = useState<Care[]>([]), lastFood = useRef('')
  const meet = (() => { const a = useGame.getState().arg; return a?.startsWith('en:') ? MEET[a.slice(3)] : undefined })(), unmet = (id: string) => !!meet?.kinds[kindOf(id)] && !met.includes(kindOf(id))
  const want = (k: Care) => !!care && care.do.some((d) => d[0] === k) && !cared.includes(k)
  /** 돌보기 날의 낱말을 했으면 영어로 말하고 true (방의 보통 말 대신) */
  const hit = (k: Care) => { if (!care || !want(k)) return false; const line = care.do.find((d) => d[0] === k)![1], left = care.do.filter((d) => d[0] !== k && !cared.includes(d[0])); setCared((c) => [...c, k]); sfx.yay(); sayEn(left.length ? line : line + ' ' + care.all); return true }
  if (import.meta.env.DEV) (window as unknown as { cared: unknown }).cared = cared
  // ---- 하루의 펫 친구 (WISH)
  const [wish, setWish] = useState<Wish | null>(null), [glow, setGlow] = useState(false), [bub, setBub] = useState<{ x: number; y: number } | null>(null), lastIn = useRef(Date.now()), wishAt = useRef(0), hinted = useRef(false), wishes = useRef(0)
  const startWish = (w?: Wish) => { const n = me(), k = w ?? (n.food < 50 ? 'hungry' : WISHES[wishN++ % WISHES.length]); setWish(k); setGlow(false); hinted.current = false; wishAt.current = Date.now(); wishes.current++; brain.wish = WISH[k].at; say(...WISH[k].see(named(name))) }
  /** 방에서 한 일이 바라는 것과 맞으면 기뻐하고 끝, 다르면 한 번만 살짝 다시 알려 준다 (앞말이 끝난 뒤에) */
  const wishDo = (k: 'ate' | 'asleep' | 'play' | 'bath' | 'dress') => {
    if (!wish) return
    const d = WISH[wish], ok = (wish === 'thirsty' && k === 'ate' && lastFood.current === 'water') || (wish === 'hungry' && k === 'ate' && lastFood.current !== 'water') || (wish === 'sleepy' && k === 'asleep') || (wish === 'play' && k === 'play')
    if (ok) { setWish(null); setGlow(false); brain.wish = null; brain.act.yawn = 0; love(); window.setTimeout(() => window.setTimeout(() => say(...d.done(named(name))), talking()), 250) }
    else if (!hinted.current) { hinted.current = true; setGlow(true); window.setTimeout(() => window.setTimeout(() => say(...d.again(named(name))), talking()), 250) }
  }
  const wg = (b: string) => !!wish && glow && WISH[wish].btn === b
  if (import.meta.env.DEV) (window as unknown as { wish: unknown }).wish = { wish, glow, start: startWish }
  // 신나게 놀면 조금 출출해지고 조금 지저분해진다 (빼는 값). 그래도 20 아래로는 안 내려간다
  const up = (v: number, d = 0) => (d < 0 ? Math.max(Math.min(v, 20), v + d) : Math.min(100, v + d))
  const give = (f: Partial<Record<'food' | 'clean' | 'joy' | 'love', number>>) => {
    const was = me().love
    edit((g) => { g.pets = g.pets.map((p) => (p.id === pet.id ? { ...p, food: up(p.food, f.food), clean: up(p.clean, f.clean), joy: up(p.joy, f.joy), love: p.love + (f.love ?? 0), seen: Date.now() } : p)) })
    const now = me().love, toy = TOYS.find((t) => t[3] > was && t[3] <= now)
    const trick = TRICKS.find((t) => t.love > was && t.love <= now)
    if (toy) setTimeout(() => { sfx.yay(); say(`${named(name)}랑 더 친해졌어! 새 놀이가 생겼네!`, 'A new game!') }, 2500)
    else if (trick) setTimeout(() => { sfx.yay(); say(`${named(name)}랑 더 친해졌어! 새 재주를 배웠대!`, 'A new trick!') }, 2500)
    if (now >= 15) award('friend')
  }
  // 3D 아이는 방 한쪽에 앉아 구경한다. 동물이 좋아하면 만세, 재주를 부리면 박수, 춤출 때는 같이 춘다
  const kid = useRef<KidPose>('sit'), kidT = useRef(0)
  const kidDo = (p: KidPose, ms = 1800) => { kid.current = p; clearTimeout(kidT.current); kidT.current = window.setTimeout(() => { kid.current = 'sit' }, ms) }
  const love = (c = '#ff8fb0', heart = true) => { if (heart) kidDo(brain.mode === 'trick' ? 'clap' : 'cheer'); setPuff((p) => ({ k: p.k + 1, at: [brain.m.p[0], brain.m.p[1] + 0.9, brain.m.p[2]], c, heart })) }
  const voice = () => petVoice(pet.id)
  // ---- 방 꾸미기
  const home = s.petHome, [part, setPart] = useState<Tab>('wall'), [spot, setSpot] = useState(-1)
  const change = (f: (h: PetHome) => PetHome) => { edit((g) => { g.petHome = f(g.petHome) }); sfx.wear(); brain.stopTour(); setTouring(false); brain.cheer(0.9); award('room') }
  // ---- 휴식집 둘러보기 (D05): 놓은 물건을 친구가 차례로 찾아가 써 보고(방석에 눕기·장난감 놀이·천막에 쏙), 마지막엔 침대에서 쉰다
  // 집의 놀이 묶음에서 '발자국 따라가기'·'마음 읽기'를 골라 왔으면 바로 연다
  const [first] = useState(peekEntry); useEffect(() => { takeEntry() }, []) // 그린 뒤에 비운다
  const [touring, setTouring] = useState(false), [tracks, setTracks] = useState(first === 'tracks'), [mind, setMind] = useState(first === 'mind')
  const tour = () => {
    if (touring) return
    const list = home.items.map((w, i) => (w ? { p: SPOTS[i], how: USE[w.id] ?? 'look', k: w.id } : null)).filter((x): x is { p: V3; how: Use; k: string } => !!x)
    setTouring(true); setSpot(-1); sfx.pop(); brain.tour(list)
    say(list.length ? `${named(name)}가 방을 둘러볼 거야! 어디부터 갈까?` : `${named(name)}가 침대로 가 볼래. 물건을 놓아 주면 거기도 가 볼게!`, list.length ? "Let's look around!" : 'To my bed!')
  }
  const put = (i: number, w: Worn | null) => { change((h) => ({ ...h, items: h.items.map((x, k) => (k === i ? w : x)) })); setSpot(w ? i : -1) }
  /** 화면 자리에서 가장 가까운 물건 자리 */
  const near = (e: { clientX: number; clientY: number }, far = 0.75) => { const r = rayAt(eye.current, e); if (!r) return -1; let b = -1, m = far; SPOTS.forEach((q, i) => { const d = Math.min(...[0.1, 0.5, 0.9].map((y) => r.ray.distanceToPoint(new THREE.Vector3(q[0], y, q[2])))); if (d < m) { m = d; b = i } }); return b }
  const place = (id: string, e?: { clientX: number; clientY: number }) => {
    const at = e ? near(e, 9) : spot >= 0 ? spot : home.items.findIndex((x) => !x); if (at < 0) return say('자리가 꽉 찼네! 바꾸고 싶은 걸 눌러 봐.', 'Tap one to change.')
    say(...ITEMS[id].name); sfx.put(); put(at, { id, c: home.items[at]?.id === id ? home.items[at]!.c : ITEMS[id].c })
  }
  const heard = useRef<(e: Say) => void>(() => {}), brain = useMemo(() => new Brain(pet.id, (e) => heard.current(e)), [])
  heard.current = (e) => {
    switch (e) {
      case 'hello': { voice(); love(); if (quest) { say(quest.ko, quest.en); break } if (care) { say(care.ko, care.en); break }
        if (meet) { const first = !told.current, k = kindOf(pet.id); told.current = true; if (first) say(meet.ko, meet.en)
          if (unmet(pet.id)) { const u = [...met, k], l = u.length === Object.keys(meet.kinds).length ? meet.kinds[k] + ' ' + meet.all : meet.kinds[k]; setMet(u); if (first) window.setTimeout(() => window.setTimeout(() => sayEn(l), talking()), 200); else sayEn(l) }
          else if (!first) say(`안녕! ${named(name)}야.`, 'Hello!')
          break }
        const h = (Date.now() - seen.current) / 36e5; say(h > 20 ? `어서 와! ${named(name)}랑 같이 놀자!` : `안녕! ${named(name)}야. 나랑 놀자!`, 'Hello! Play with me!'); break }
      case 'came': voice(); love(); break
      case 'ate': give({ food: 34, love: 1 }); love(); sfx.yay(); if (!hit(lastFood.current === 'milk' && want('milk') ? 'milk' : 'feed')) say(lastFood.current === 'water' ? '꿀꺽꿀꺽! 시원해!' : '냠냠! 배가 볼록해졌어!', lastFood.current === 'water' ? 'Gulp, gulp!' : 'Yummy! Thank you!'); wishDo('ate'); break
      case 'fetched': give({ joy: 12, love: 1, food: -5, clean: -3 }); love(); voice(); if (quest?.toy === 'ball') { sfx.yay(); say(...quest.done); setQuest(null) } else if (!hit('play')) say('물어 왔어! 또 던져 줘!', 'Again, again!'); wishDo('play'); award('ball'); break
      case 'hidden': setEyes(false); sfx.ding(); say(`${named(name)}가 어디 숨었을까? 찾아봐!`, 'Where am I?'); break
      case 'nothere': sfx.pop(); say(['여기는 꽃이 있네!', '여기엔 없네. 다른 데도 볼까?'][Math.floor(Math.random() * 2)], 'Not here!'); break
      case 'found': give({ joy: 14, love: 1, food: -4 }); sfx.yay(); love(); if (!hit('play')) say(`찾았다! ${name} 여기 있었네!`, 'You found me!'); wishDo('play'); setTimeout(() => { if (brain.mode === 'hide') setEyes(true) }, 2700); break
      case 'pounce': give({ joy: 3 }); sfx.pop(); hit('play'); wishDo('play'); if (Math.random() < 0.3) { love(); voice() } break
      case 'pop': give({ joy: 2 }); sfx.pop(); hit('play'); wishDo('play'); break
      case 'inbed': setReady(true); say(`${named(name)}가 졸린가 봐. 이불을 덮어 줄까?`, 'So sleepy…'); break
      case 'asleep': give({ joy: 12, love: 1 }); sfx.ding(); sfx.purr(); if (!hit('sleep')) say(`쉿, ${named(name)}가 코 잠들었어.`, 'Good night.'); wishDo('asleep'); break
      case 'woke': setMode('idle'); setCover(false); setReady(false); voice(); if (!hit('wake')) say('잘 잤다! 기지개 쭉!', 'Good morning!'); break
      case 'shaken': say(WASH[2][1], WASH[2][2]); setWash(2); break
      case 'trick': { if (showQ.current) { showNext(); break } const k = brain.last; const t = TRICKS.find((x) => x.k === k); give({ joy: 8, love: 1, food: -2 }); love(); voice(); if (quest?.toy === 'trick') { sfx.yay(); say(quest.done[0], t ? `${t.en} ${quest.done[1]}` : quest.done[1]); setQuest(null) } else if (!hit('play') && t) say(t.ko, t.en); wishDo('play'); if (k) done.current.add(k); miss.current = 0; award('trick'); break }
      case 'tilt': { voice(); const t = TRICKS.find((x) => x.love <= me().love && !done.current.has(x.k)) ?? TRICKS[Math.floor(Math.random() * 3)]; showDemo(t.k)
        // 두 번 갸웃했으면 손가락 모양이 서툴러도 친구가 알아서 해 준다 (막히는 곳이 없게)
        if (++miss.current >= 2) { miss.current = 0; setTimeout(() => { if (brain.mode === 'trick') doTrick(t.k) }, 1900) }
        break }
      case 'visit': { const k = brain.stops[brain.at]?.k; if (k && ITEMS[k]) { voice(); say(ITEMS[k].say, ITEMS[k].name[1] + '!') } break }
      case 'toured': setTouring(false); give({ joy: 10, love: 1 }); love(); sfx.yay(); award('room'); say(`${named(name)}는 이 방이 마음에 쏙 든대! 침대에서 쉬는 중이야.`, 'I love my room!'); break
      case 'danced': give({ joy: 12, love: 1, food: -5, clean: -3 }); love(); setMode('idle'); if (!hit('dance') && !hit('play')) say('신나게 춤췄다!', 'That was fun!'); wishDo('play')
    }
  }
  // ---- 작은 공연 (D03): 재주 카드를 셋까지 골라 차례를 짜고, 누르면 친구가 그 차례대로 한다. 짠 차례는 친구마다 남는다
  const [stage, setStage] = useState(false), [slots, setSlots] = useState<Trick[]>([]), [playing, setPlaying] = useState(false), showQ = useRef<Trick[] | null>(null), showAll = useRef<Trick[]>([])
  const openStage = () => { const saved = (me().show ?? []).filter((k) => (TRICKS.find((t) => t.k === k)?.love ?? 99) <= me().love); setSlots(saved); setStage(true); setDemo(null); sfx.pop(); say(saved.length ? '지난번에 짠 공연이야! 바꾸고 싶으면 칸을 눌러서 빼 봐.' : '작은 공연을 해 보자! 재주를 하나씩 골라서 차례를 정해 줘.', "Let's put on a show!") }
  const addSlot = (k: Trick) => { if (playing) return; if (slots.length >= 3) { sfx.tap(); say('세 칸이 다 찼어! 바꾸고 싶으면 칸을 눌러서 빼 봐.', 'Three is full!'); return } const t = TRICKS.find((x) => x.k === k)!; setSlots([...slots, k]); sfx.put(); say(t.ko.split('!')[0] + '!', t.en) }
  const playShow = () => {
    if (playing || !slots.length) return
    setPlaying(true); showAll.current = slots; showQ.current = slots.slice(1); sfx.ding(); say('공연 시작! 짝짝짝!', 'Showtime!')
    const first = slots[0], go1 = (n = 0) => { if (!brain.show(first)) { if (n < 20) window.setTimeout(() => go1(n + 1), 300); return } brain.last = first; sfx.whee() }
    window.setTimeout(() => window.setTimeout(go1, talking()), 300)
  }
  /** 공연 중 재주 하나가 끝났다: 영어로 이름을 말하고 다음 재주, 다 하면 마무리 */
  const showNext = () => {
    const q = showQ.current!, k = brain.last, t = TRICKS.find((x) => x.k === k)
    if (t) sayEn(t.en)
    if (q.length) { const n = q[0]; showQ.current = q.slice(1); const go1 = (m = 0) => { if (!brain.show(n)) { if (m < 20) window.setTimeout(() => go1(m + 1), 300); return } brain.last = n; sfx.whee() }; window.setTimeout(go1, 900); return }
    showQ.current = null; setPlaying(false); give({ joy: 10, love: 1 }); brain.cheer(2); love(); sfx.yay(); award('trick')
    const all = showAll.current; edit((g) => { g.pets = g.pets.map((p) => (p.id === pet.id ? { ...p, show: all } : p)) })
    window.setTimeout(() => say(`멋진 공연이었어! ${all.map((x) => TRICKS.find((y) => y.k === x)!.ko.split('!')[0]).join(', ')}!`, all.map((x) => TRICKS.find((y) => y.k === x)!.en.replace('!', '')).join(', ') + '! What a show!'), 900)
  }
  const showDemo = (k: Trick) => { const t = TRICKS.find((x) => x.k === k)!; setDemo((d) => ({ k, n: (d?.n ?? 0) + 1 })); say(t.hint) }
  const doTrick = (k: Trick) => { if (brain.show(k)) { brain.last = k; setDemo(null); sfx.whee() } }
  const go = (m: Mode, ko = '', en?: string) => { setToys(false); setTouring(false); setDemo(null); setStage(false); setPlaying(false); showQ.current = null; setMode(m); setCover(false); setReady(false); setWash(0); setSuds(0); setTip(null); setEyes(m === 'hide'); brain.set(m); if (m === 'idle') brain.step = 1; if (ko) say(ko, en); const [dist, at]: [number, V3] = m === 'bath' ? [6.2, [0, 0.55, 0.4]] : m === 'dress' ? [6.8, [0, 0.05, 0.9]] : m === 'sleep' ? [6.4, [2, 0.3, -0.4]] : m === 'deco' ? (NEAR < 1 ? [14.2 / NEAR, [0, -0.6, 0]] : [Math.min(12, Math.max(11, 16.5 / (innerWidth / innerHeight))), [-0.35, -0.3, 0]] /* 덜 넓은 화면(1024×768)일수록 더 물리고 조금 왼쪽을 본다: 왼쪽 끝 물건이 단추 줄 밑에 가리지 않게 */) : m === 'feed' ? [6.8, [-1, 0.05, 0.5]] : m === 'trick' ? [7.2, [0, 0.5, 0.9]] : m === 'hide' ? [8.6 / NEAR ** 1.4, [0, 0.75, 0]] : [8.6, [0, 0.75, 0]]; view.current = { ...view.current, yaw: 0, pitch: 0.3, dist: dist * NEAR, at } }

  useEffect(() => {
    // 안 온 동안에는 배부름·깨끗함·기분이 줄지 않는다 (자주 안 와도 벌이 없다). 줄어드는 것은 같이 놀 때뿐이다 (아래 give)
    edit((g) => { g.pet = pet.id; g.pets = g.pets.map((p) => (p.id === pet.id ? { ...p, seen: Date.now() } : p)) })
    if (import.meta.env.DEV) (window as unknown as { brain: unknown }).brain = brain
  }, [])
  useEffect(() => {
    const t = setInterval(() => {
      const quiet = Date.now() - lastIn.current
      if (!wish && mode === 'idle' && !toys && !quest && !care && !meet && wishes.current < 1 && brain.mode === 'idle' && brain.step === 1 && !brain.m.moving && quiet > 10000 && !talking()) startWish()
      else if (wish && !glow && mode === 'idle' && quiet > 10000 && Date.now() - wishAt.current > 10000) setGlow(true) // 작은 눈짓 한 번 (말은 하지 않는다)
      // 바라는 것은 방에 들어와 한 번만, 살짝 뜬다. 모른 척해도 된다: 가만히 둔 채 45초쯤 지나면 말없이 사라지고 친구는 그대로 즐겁다
      else if (wish && glow && mode === 'idle' && quiet > 30000 && Date.now() - wishAt.current > 45000) { setWish(null); setGlow(false); brain.wish = null; brain.act.yawn = 0 }
    }, 1000)
    return () => clearInterval(t)
  }, [wish, glow, mode, toys])
  // ---- 흙 자국 (D02): 목욕을 시작하면 몸에 흙 자국 몇 개가 보인다. 그 자리를 문지르면 옅어진다 (거품만 차면 남은 자국도 사라진다. 다 지워야 하는 것은 아니다)
  const [mud, setMud] = useState<number[]>(MUD.map(() => 0)), mudAt = useRef<{ x: number; y: number; r: number }[]>([]), [mudXY, setMudXY] = useState<{ x: number; y: number; r: number }[]>([])
  const muddy = mode === 'bath' && wash === 0 && mud.some((v) => v > 0)
  useEffect(() => {
    if (!muddy) { mudAt.current = []; setMudXY([]); return }
    let raf = 0, at = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop); if (now - at < 90) return; at = now; const c = eye.current; if (!c || brain.m.moving) { mudAt.current = []; setMudXY([]); return }
      const b = c.el.getBoundingClientRect(), xy = (v: THREE.Vector3) => { v.project(c.camera); return [b.left + ((v.x + 1) / 2) * b.width, b.top + ((1 - v.y) / 2) * b.height] }
      const [px, py] = brain.m.p, pz = brain.m.p[2], l = MUD.map(([dx, dy, dz]) => { const [x, y] = xy(new THREE.Vector3(px + dx, py + dy, pz + dz)), [x2] = xy(new THREE.Vector3(px + dx + 0.1, py + dy, pz + dz)); return { x, y, r: Math.max(12, Math.abs(x2 - x)) } })
      mudAt.current = l; setMudXY(l)
    }
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf)
  }, [muddy])
  if (import.meta.env.DEV) (window as unknown as { mud: unknown }).mud = { mud, at: mudXY }
  // 말풍선은 친구 머리 위를 따라간다
  useEffect(() => {
    if (!wish || mode !== 'idle') { setBub(null); return }
    let raf = 0, at = 0
    const loop = (now: number) => { raf = requestAnimationFrame(loop); if (now - at < 90) return; at = now; const c = eye.current; if (!c) return; const v = new THREE.Vector3(brain.m.p[0] + 0.35, brain.m.p[1] + 1.55, brain.m.p[2]).project(c.camera), b = c.el.getBoundingClientRect(); setBub({ x: b.left + ((v.x + 1) / 2) * b.width, y: b.top + ((1 - v.y) / 2) * b.height }) }
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf)
  }, [wish, mode])
  useEffect(() => { clearTimeout(kidT.current); kid.current = mode === 'dance' ? 'dance' : 'sit'; return () => clearTimeout(kidT.current) }, [mode])
  useEffect(() => { if (mode === 'dance') { const t = setInterval(() => [0, 1, 2].forEach((i) => setTimeout(() => sfx.pop(), i * 220)), 900); return () => clearInterval(t) } }, [mode])
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot) }, [shot])

  // ---- 손가락
  const floor = (e: { clientX: number; clientY: number }): V3 | null => { const r = rayAt(eye.current, e); if (!r) return null; const o = r.ray.origin, d = r.ray.direction; if (d.y > -0.02) return [o.x + d.x * 9, 0, -1.6]; const t = -o.y / d.y; return [o.x + d.x * t, 0, Math.max(-1.9, o.z + d.z * t)] }
  const onPet = (e: { clientX: number; clientY: number }, wide = 1) => { const r = rayAt(eye.current, e); if (!r) return false; const p = new THREE.Vector3(brain.m.p[0], brain.m.p[1] + 0.55, brain.m.p[2]); return r.ray.distanceToPoint(p) < 0.62 * wide }
  const rub = (e: { clientX: number; clientY: number }) => { const d = Math.hypot(e.clientX - last.current.x, e.clientY - last.current.y); last.current = { x: e.clientX, y: e.clientY }; return Math.min(60, d) }
  const washing = mode === 'bath' && brain.step !== 9
  /** 씻기: 문지른 길이(d)만큼 거품이 늘거나(물로 헹굴 때는) 준다. 톡 누르기는 짧게 문지른 것으로 친다. 흙 자국 가까이 문지르면 그 자국이 옅어진다 */
  const scrub = (e: { clientX: number; clientY: number }, d: number, on: boolean) => {
    const now = performance.now()
    setTip({ x: e.clientX, y: e.clientY }); if (!on) return
    if (wash === 0 && mudAt.current.length) setMud((m) => m.map((v, i) => { const q = mudAt.current[i]; if (!q || v <= 0 || Math.hypot(q.x - e.clientX, q.y - e.clientY) > q.r * 1.6) return v; const n = Math.max(0, v - d / 140); if (n === 0) sfx.pop(); return n }))
    {
      const next = suds + (wash === 1 ? -d : d) / 1500
      if (now - beat.current > 120) { beat.current = now; wash === 0 ? sfx.foam() : wash === 1 ? sfx.water() : sfx.rub() }
      if (wash === 0 && next >= 1) { setSuds(1); setWash(1); sfx.ding(); say(WASH[1][1], WASH[1][2]) }
      else if (wash === 1 && next <= 0) { setSuds(0); setTip(null); brain.step = 9; brain.t = 0; sfx.water(); say('부르르! 물을 털었어!', 'Shake, shake!') }
      else if (wash === 2 && next >= 1) { setSuds(0); setTip(null); give({ clean: 100, love: 1 }); brain.cheer(2); love('#8fd0f5', false); sfx.yay(); if (!hit('bath')) say(`반짝반짝! ${named(name)}가 깨끗해졌어!`, 'All clean!'); wishDo('bath'); award('bath'); setTimeout(() => { if (brain.mode === 'bath') go('idle') }, 2600) }
      else setSuds(Math.max(0, Math.min(1, next)))
    }
  }
  const strokes = (e: { clientX: number; clientY: number }) => {
    const d = rub(e), on = onPet(e, 1.5), now = performance.now()
    if (washing) return scrub(e, d, on)
    if (mode === 'trick') { trail.current.push({ x: e.clientX, y: e.clientY }); return }
    if (mode === 'wand') { brain.wand = floor(e); return }
    if (mode === 'bubble') { rubbed.current += d; if (rubbed.current > 70) { rubbed.current = 0; const f = floor(e); if (f) brain.blow(f); sfx.foam() } return }
    if (!on) { brain.petting = false; return }
    brain.petting = true; rubbed.current += d
    if (now - beat.current > 620) { beat.current = now; KINDS[pet.id].cat ? sfx.purr() : sfx.rub(0.6) }
    if (rubbed.current > 420) { rubbed.current = 0; love(); give({ joy: 6, love: 1 }); if (mode === 'sleep' && brain.step > 2) return; if (!hit('pet')) say(['기분 좋아!', '또 쓰다듬어 줘!', `${named(name)}가 정말 좋아해.`][Math.floor(Math.random() * 3)], 'That feels nice!') }
  }
  const hideHit = (e: { clientX: number; clientY: number }) => { const r = rayAt(eye.current, e); return r ? HIDES.findIndex((h) => r.ray.distanceToPoint(new THREE.Vector3(h[0], 0.55, h[2])) < 0.85) : -1 }
  const touch = {
    onGrab: (e: { clientX: number; clientY: number }) => { last.current = { x: e.clientX, y: e.clientY }; trail.current = [{ x: e.clientX, y: e.clientY }]; return mode === 'trick' || washing || mode === 'wand' || mode === 'bubble' || (mode !== 'hide' && onPet(e, 1.35)) || mode === 'ball' },
    onDrag: strokes,
    onLet: (e: { clientX: number; clientY: number } | null) => { if (mode === 'trick') { if (e) { const k = readTrick(trail.current); if (k && (TRICKS.find((t) => t.k === k)?.love ?? 99) <= me().love) doTrick(k); else brain.tilt() } trail.current = []; return } brain.petting = false; brain.wand = null; setTip(null); if (e && mode === 'ball' && !onPet(e)) toss(e) },
    onTap: (e: { clientX: number; clientY: number }) => {
      brain.petting = false
      // 문지르기가 어려우면 톡톡 눌러도 씻긴다
      if (washing) { if (onPet(e, 1.5)) scrub(e, 150, true); return }
      if (mode === 'trick') { if (onPet(e, 1.3)) doTrick('paw'); return }
      if (mode === 'hide') { const i = hideHit(e); if (i >= 0) brain.seek(i); return }
      if (mode === 'bubble') { const r = rayAt(eye.current, e), b = r && brain.bubbles.find((x) => r.ray.distanceToPoint(new THREE.Vector3(...x.p)) < x.s * 1.4); if (b) return brain.pop(b.id); const f = floor(e); if (f) { brain.blow(f); brain.blow([f[0] + 0.4, 0, f[2]]); sfx.foam() } return }
      if (mode === 'sleep') { if (onPet(e) && brain.step >= 3) brain.wake(); return }
      if (mode === 'deco') { const i = near(e); if (i >= 0) { setPart('item'); setSpot(i); sfx.pop(); say(home.items[i] ? ITEMS[home.items[i]!.id].name[0] + '!' : '여기에 무엇을 놓을까?', home.items[i] ? ITEMS[home.items[i]!.id].name[1] + '!' : 'What goes here?') } return }
      if (onPet(e)) { voice(); love(); brain.cheer(1); brain.petting = true; setTimeout(() => { brain.petting = false }, 900); give({ joy: 1 }); return }
      if (mode === 'ball') return toss(e)
      if (mode === 'idle') { const i = near(e, 0.55), it = i >= 0 ? home.items[i] : null; if (it) { brain.call([SPOTS[i][0] * 0.82, 0, SPOTS[i][2] + 1.1]); sfx.whee(); if (it.id === 'drum') [0, 1, 2].forEach((k) => setTimeout(() => sfx.put(), 250 + k * 180)); say(ITEMS[it.id].say, ITEMS[it.id].name[1] + '!'); return }
        const f = floor(e); if (f) { brain.call(f); sfx.whee(); say(`${hey(name)}, 이리 와!`, 'Come here!') } }
    },
  }
  const toss = (e: { clientX: number; clientY: number }) => { const f = floor(e); if (f && brain.step === 0) { brain.toss(f); sfx.whee() } }
  // 먹을 것은 끌어서 그릇에 넣어야 한다. 바닥에 놓으면 다시 해 본다 (꾸중은 없다)
  const bowlAt = () => new THREE.Vector3(BOWL[0], 0.25, BOWL[2])
  const inBowl = (e: { clientX: number; clientY: number }) => { const r = rayAt(eye.current, e)?.ray; return !!r && r.distanceToPoint(bowlAt()) < 0.62 }
  const drop = (k: string, e: { clientX: number; clientY: number }) => { if (inBowl(e)) return feed(k); if (brain.step === 1 || brain.step === 2) return; brain.treat = false; sfx.pop(); say('어, 바닥에 놓였네. 그릇에 쏙 넣어 볼까?', 'Try the bowl!') }
  useEffect(() => { if (import.meta.env.DEV) (window as unknown as { bowlXY: unknown }).bowlXY = () => { const c = eye.current; if (!c) return null; const v = bowlAt().project(c.camera), b = c.el.getBoundingClientRect(); return [b.left + ((v.x + 1) / 2) * b.width, b.top + ((1 - v.y) / 2) * b.height] } }, [])
  const feed = (k: string) => { if (brain.step === 1 || brain.step === 2) return; brain.treat = false; lastFood.current = k; brain.feed(k); sfx.put(); say(k === 'treat' ? '간식이다! 신난다!' : k === 'water' ? '물 마시자! 꿀꺽!' : '밥 먹자! 냠냠!', k === 'water' ? 'Water time!' : 'Dinner time!'); let i = 0; const t = setInterval(() => { if (brain.step === 2) sfx.munch(); if (++i > 8 || brain.mode !== 'feed') clearInterval(t) }, 620) }
  const dressUp = (id: string, c?: string) => {
    const w = PET_WEAR[id], on = me().wear[w.slot]
    edit((g) => { g.pets = g.pets.map((p) => { if (p.id !== pet.id) return p; const n = { ...p.wear }; if (on?.id === id && !c) delete n[w.slot]; else n[w.slot] = { id, c: c ?? w.c }; return { ...p, wear: n } }) })
    if (on?.id === id && !c) { setWear(null); sfx.pop() } else { setWear(id); sfx.wear(); brain.cheer(1.2); if (!c && !hit('dress')) say(...w.name); if (!c) wishDo('dress') }
  }
  const snap = async () => { const b = await eye.current?.shot(900); if (!b) return; sfx.snap(); setFlash((n) => n + 1); await keepPhoto('pet', b, pet.id); setShot(URL.createObjectURL(b)); say('찰칵! 사진첩에 넣어 둘게.', 'Say cheese!'); award('photo') }

  const now = s.pets.find((p) => p.id === pet.id)!, dark = mode === 'sleep'
  // 블록 방에서 이 친구에게 선물한 집 (가장 새것). 있으면 누르면 그 집에 들어가 논다 (v3.1 S2: 같은 집이 동물 방에서도 이어진다)
  const house = [...s.builds].filter((b) => b.pet === pet.id && b.blocks.length).sort((a, b) => b.at - a.at)[0]
  // 발자국 따라 나들이 (D04): 마당에 나가 노는 2D 장면. 돌아오면 놀이 고르기로
  // 펫 친구의 마음 읽기 (D06): 2D 장면 셋. 돌아오면 놀이 고르기로
  if (mind) return <Mind back={() => { setMind(false); say('친구 마음을 잘 알아줬어! 또 뭐 하고 놀까?', 'You are kind!') }} />
  if (tracks) return <Tracks back={() => { setTracks(false); say('재미있었다! 또 뭐 하고 놀까?', 'That was fun!') }} />
  return <div className="room full pets" style={{ background: dark ? '#5d5580' : '#ffe4d6' }} onPointerDownCapture={() => { lastIn.current = Date.now() }}>
    <div className="stage"><Touch view={view} eye={eye} {...touch}><Stage3D fov={34} at={[0, 3, 9]}><Rig view={view} eye={eye} speed={4} /><Scene home={home} spot={mode === 'deco' && part === 'item' ? spot : -2} brain={brain} pet={now} mode={mode} foam={mode === 'bath' ? (wash === 2 ? 0 : suds) : 0} dark={dark} blanket={cover} puff={puff} kid={kid} /></Stage3D></Touch></div>
    <RoomBar back={mode === 'idle' ? undefined : () => go('idle', `${named(name)}랑 또 뭐 하고 놀까?`)}><div className="bars"><Ring v={now.food} c="#ffb48a">{ART.feed}</Ring><Ring v={now.clean} c="#8fd0f5">{ART.bath}</Ring><Ring v={now.joy} c="#ff9db5"><PetFace id={pet.id} shut={now.joy > 70} /></Ring></div></RoomBar>
    {mode === 'idle' && <>
      <div className="side left"><Btn label="친구 바꾸기" className={meet && s.pets.some((p) => unmet(p.id)) ? 'call' : ''} on onTap={() => { setPick(true); sfx.pop(); say('누구랑 놀까?', 'Who shall we play with?') }}><PetFace id={pet.id} /></Btn>{house && <Btn label="내가 지어 준 집" className="myhouse" onTap={() => { sfx.pop(); say(`${named(name)}네 집에 놀러 가자!`, "Let's go to my house!"); useGame.getState().go('blocks', 'play:' + house.id) }}><HousePic b={house} /></Btn>}</div>
      <div className="foot">{toys ? <>{TOYS.filter((t) => now.love >= t[3]).map(([m, ko, en]) => <Btn key={m} label={ko.split('!')[0]} className={quest?.toy === m || (m === 'dance' && want('dance')) || (m === 'ball' && want('play')) ? 'big call' : 'big'} onTap={() => { go(m, ko, en); const q = quest?.trick; if (m === 'trick' && q && (TRICKS.find((t) => t.k === q)?.love ?? 99) <= me().love) setTimeout(() => showDemo(q), 2600) }}>{ART[m === 'ball' ? 'play' : m]}</Btn>)}<Btn label="발자국 따라가기" className="big" onTap={() => { sfx.pop(); setToys(false); setTracks(true) }}><TracksIcon /></Btn><Btn label="마음 읽기" className="big" onTap={() => { sfx.pop(); setToys(false); setMind(true) }}><MindIcon /></Btn></> : <>
        <Btn label="밥 주기" className={now.food < 45 || want('feed') || want('milk') || wg('밥 주기') ? 'big call' : 'big'} onTap={() => go('feed', '무엇을 먹고 싶을까? 그릇에 담아 줘!', 'What shall we eat?')}>{ART.feed}</Btn><Btn label="목욕하기" className={now.clean < 45 || want('bath') ? 'big call' : 'big'} onTap={() => { setMud(MUD.map(() => 1)); go('bath', '목욕하자! 어? 흙이 묻었네. 거품으로 문질문질 닦아 줘!', WASH[0][2]) }}>{ART.bath}</Btn><Btn label="놀아 주기" className={now.joy < 45 || quest || want('play') || want('dance') || wg('놀아 주기') ? 'big call' : 'big'} onTap={() => { setToys(true); say('무슨 놀이 할까?', "Let's play!") }}>{ART.play}</Btn><Btn label="재우기" className={want('sleep') || wg('재우기') ? 'big call' : 'big'} onTap={() => go('sleep', '잘 시간이야. 침대로 가자.', 'Bedtime!')}>{ART.sleep}</Btn><Btn label="꾸미기" className={want('dress') ? 'big call' : 'big'} onTap={() => { setWear(null); go('dress', `${named(name)}를 예쁘게 꾸며 줄까?`, "Let's dress up!") }}>{ART.dress}</Btn></>}</div>
      <Btn label="사진 찍기" className="snap cam" onTap={snap}><CameraIcon /></Btn>{!toys && <Btn label="방 꾸미기" className="cam up" onTap={() => { setSpot(-1); go('deco', '방을 예쁘게 꾸며 볼까?', "Let's decorate!") }}>{ART.deco}</Btn>}</>}
    {mode === 'deco' && <><div className="side left decotabs">{([['wall', '벽지'], ['floor', '바닥'], ['rug', '깔개'], ['bed', '침대'], ['item', '물건 놓기']] as [Tab, string][]).map(([k, n]) => <Btn key={k} label={n} on={part === k} onTap={() => { setPart(k); say(n + '!') }}>{k === 'item' ? <ItemArt id="bear" c="brown" /> : <PartArt part={k} id={home[k].id} c={home[k].c} />}</Btn>)}</div>
      <Btn label="둘러보기" className={`cam tourbtn ${touring ? 'off' : 'call'}`} onTap={tour}><PetFace id={pet.id} /></Btn>
      <div className="tray mini decotray"><div className="cards">{part === 'item' ? Object.entries(ITEMS).map(([k, w]) => { const on = home.items[spot]?.id === k; return <DragCard key={k} label={w.name[0]} on={on} art={<ItemArt id={k} c={on ? home.items[spot]!.c : w.c} />} onTap={() => place(k)} onDrop={(e) => place(k, e)} />}) : LISTS[part].map(([k, n, en]) => <button key={k} className={`card ${home[part].id === k ? 'on' : ''}`} aria-label={n} onClick={() => { change((h) => ({ ...h, [part]: { id: k, c: h[part].c } })); say(n, en) }}><PartArt part={part} id={k} c={home[part].c} /></button>)}</div>
        {(part !== 'item' || home.items[spot]) && <div className="dots">{part === 'item' && <Btn label="치우기" className="small" onTap={() => { put(spot, null); sfx.pop() }}><TrashIcon /></Btn>}{Object.keys(COLORS).map((c) => <button key={c} className={`dot ${(part === 'item' ? home.items[spot]?.c : home[part].c) === c ? 'on' : ''}`} aria-label={COLOR_NAMES[c][0]} style={{ background: COLORS[c] }} onClick={() => { say(...COLOR_NAMES[c]); if (part === 'item') put(spot, { ...home.items[spot]!, c }); else change((h) => ({ ...h, [part]: { ...h[part], c } })) }} />)}</div>}</div></>}
    {mode === 'feed' && <div className="tray mini"><div className="cards">{FOODS.map(([k, n]) => <DragCard key={k} label={n} className={(k === 'milk' && want('milk')) || (k === 'water' && wish === 'thirsty' && glow) ? 'call' : ''} art={ART[k]} onTap={() => { sfx.tap(); say('끌어서 그릇에 쏙 넣어 줘!', 'Drag it into the bowl!') }} onMove={(e) => { brain.treat = !!e && brain.step === 0 }} onDrop={(e) => drop(k, e)} />)}</div></div>}
    {mode === 'trick' && !stage && <div className="tray mini"><div className="cards">{TRICKS.filter((t) => t.love <= now.love).map((t) => <Btn key={t.k} label={t.hint} className="card" on={demo?.k === t.k} onTap={() => showDemo(t.k)}><TrickArt k={t.k} /></Btn>)}<Btn label="작은 공연" className="card showbtn" onTap={openStage}><StageIcon /></Btn></div></div>}
    {mode === 'trick' && stage && <div className="showrow">{[0, 1, 2].map((i) => <Btn key={i} label={slots[i] ? `${i + 1}번째 재주 빼기` : `${i + 1}번째 칸`} className={`slot ${slots[i] ? 'full' : ''} ${!slots[i] && i === slots.length && !playing ? 'next' : ''}`} onTap={() => { if (playing || !slots[i]) return; setSlots(slots.filter((_, j) => j !== i)); sfx.pop() }}>{slots[i] ? <TrickArt k={slots[i]} /> : <b>{i + 1}</b>}</Btn>)}
        <Btn label="공연 시작" className={`go ${slots.length && !playing ? 'call' : 'off'}`} onTap={playShow}><PlayIcon /></Btn></div>}
    {mode === 'trick' && stage && <div className="tray mini showtray"><div className="cards">{TRICKS.filter((t) => t.love <= now.love).map((t) => <DragCard key={t.k} label={t.ko.split('!')[0]} art={<TrickArt k={t.k} />} onTap={() => addSlot(t.k)} onDrop={() => addSlot(t.k)} />)}<Btn label="공연 그만" className="card go" onTap={() => { if (!playing) { setStage(false); sfx.pop() } }}><CheckIcon /></Btn></div></div>}
    {mode === 'trick' && demo && <div className="trickdemo" key={demo.n} onAnimationEnd={() => setDemo(null)}><svg viewBox="-120 -120 240 240"><Hand x={0} y={0} d={TRICKS.find((t) => t.k === demo.k)!.d} /></svg></div>}
    {mode === 'sleep' && ready && !cover && <div className="tray mini"><div className="cards"><DragCard className="want" label="이불" art={ART.blanket} onTap={() => { setCover(true); brain.cover(); sfx.wear(); say('이불을 덮었어. 살살 쓰다듬어 줘.', 'Night night.') }} onDrop={() => { setCover(true); brain.cover(); sfx.wear(); say('이불을 덮었어. 살살 쓰다듬어 줘.', 'Night night.') }} /></div></div>}
    {mode === 'dress' && <div className="tray mini"><div className="cards">{Object.entries(PET_WEAR).map(([k, w]) => { const on = now.wear[w.slot]; return <DragCard key={k} label={w.name[0]} on={on?.id === k} art={<WearArt id={k} c={on?.id === k ? on.c : w.c} />} onTap={() => dressUp(k)} onDrop={() => { if (now.wear[w.slot]?.id !== k) dressUp(k) }} />})}</div>
      {wear && <div className="dots">{Object.keys(COLORS).map((c) => <button key={c} className={`dot ${now.wear[PET_WEAR[wear].slot]?.c === c ? 'on' : ''}`} aria-label={COLOR_NAMES[c][0]} style={{ background: COLORS[c] }} onClick={() => dressUp(wear, c)} />)}</div>}</div>}
    {mode === 'bath' && <><div className="foot"><div className="washbar">{WASH.map(([k], i) => <i key={k} className={i < wash ? 'ok' : i === wash ? 'now' : ''}>{k === 'towel' ? ART.towel : <ToolIcon k={k} />}</i>)}</div></div>{tip && <div className="tip" style={{ left: tip.x, top: tip.y }}>{wash === 2 ? ART.towel : <ToolIcon k={WASH[wash][0]} />}</div>}</>}
    {eyes && <div className="eyes"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="80" fill="#ffd9bd" />{[60, 140].map((x) => <path key={x} d={`M${x - 16} 100q16 14 32 0`} stroke="#6b4a3a" strokeWidth="6" fill="none" strokeLinecap="round" />)}<path d="M84 132q16 12 32 0" stroke="#e0757f" strokeWidth="6" fill="none" strokeLinecap="round" />{[38, 162].map((x) => <circle key={x} cx={x} cy="122" r="11" fill="#ffb3b8" />)}</svg></div>}
    {pick && <div className="sheet" onClick={() => setPick(false)}><div className="faces items">{s.pets.map((p) => <button key={p.id} className={`card ${p.id === pet.id ? 'on' : ''} ${unmet(p.id) ? 'call' : ''}`} aria-label={p.name} onClick={(e) => { e.stopPropagation(); setPick(false); if (p.id !== pet.id) edit((g) => { g.pet = p.id }) }}><PetFace id={p.id} /></button>)}</div></div>}
    {muddy && mudXY.map((q, i) => mud[i] > 0 && <i key={i} className="mudspot" style={{ left: q.x, top: q.y, width: q.r * 2, height: q.r * 1.6, opacity: mud[i] }} />)}
    {wish && bub && <div className="wishbub" style={{ left: bub.x, top: bub.y }} data-wish={wish}>{ART[WISH[wish].art]}</div>}
    {flash > 0 && <div className="flash" key={flash} />}
    {shot && <div className="shot"><img src={shot} alt="내가 찍은 사진" /><Btn label="좋아요" className="go" onTap={() => setShot(null)}><CheckIcon /></Btn></div>}
  </div>
}
const Ring = ({ v, c, children }: { v: number; c: string; children: ReactNode }) => <i className="ring" style={{ '--v': v, '--c': c } as CSSProperties}><b>{children}</b></i>

// ---------------------------------------------------------------- 3D 방
const FOOD_C: Record<string, string> = { kibble: '#b07a56', fish: '#8fc7ee', meat: '#d98a5f', milk: '#ffffff', water: '#a6dcf7', treat: '#f3c98f' }

function Scene({ home, spot, brain, pet, mode, foam, dark, blanket, puff, kid }: { kid: MutableRefObject<KidPose>; home: PetHome; /** 고른 자리. -1 은 빈자리 모두, -2 는 안 보임 */ spot: number; brain: Brain; pet: Pet; mode: Mode; foam: number; dark: boolean; blanket: boolean; puff: { k: number; at: V3; c: string; heart: boolean } }) {
  const g = useRef<THREE.Group>(null), ball = useRef<THREE.Group>(null), wand = useRef<THREE.Group>(null), act = useRef(brain.act), hides = useRef<(THREE.Group | null)[]>([]), bub = useRef<THREE.InstancedMesh>(null), drops = useRef<THREE.Group>(null), hemi = useRef<THREE.HemisphereLight>(null), sun = useRef<THREE.DirectionalLight>(null), quilt = useRef<THREE.Group>(null), zs = useRef<THREE.Group>(null), M = useMemo(() => new THREE.Matrix4(), [])
  useFrame(({ camera, clock }, raw) => {
    const t = clock.elapsedTime, dt = Math.min(raw, 0.05)
    brain.tick(raw, [camera.position.x, 0, camera.position.z])
    if (g.current) { g.current.position.set(...brain.m.p); g.current.rotation.y = brain.m.yaw; g.current.visible = !(brain.mode === 'hide' && brain.step === 1 && brain.peek < 0.02) }
    if (brain.mode === 'hide' && brain.step === 1 && g.current) g.current.position.y = -0.35 + brain.peek * 0.55
    if (ball.current) { ball.current.visible = mode === 'ball'; ball.current.position.set(...brain.ball); if (brain.step === 1) ball.current.rotation.x += dt * 9 }
    if (wand.current) { wand.current.visible = !!brain.wand; if (brain.wand) wand.current.position.set(brain.wand[0], 0.75 + Math.sin(t * 7) * 0.09, brain.wand[2] + 0.2) }
    hides.current.forEach((h, i) => { if (h) { h.visible = mode === 'hide'; h.rotation.z = Math.sin(brain.shake[i] * 22) * brain.shake[i] * 0.16 + (brain.step === 1 && i === brain.spot && brain.peek > 0.5 ? Math.sin(t * 16) * 0.025 : 0) } })
    if (bub.current) { bub.current.count = brain.bubbles.length; brain.bubbles.forEach((b, i) => bub.current!.setMatrixAt(i, M.makeScale(b.s, b.s, b.s).setPosition(...b.p))); bub.current.instanceMatrix.needsUpdate = true }
    if (drops.current) { const on = brain.mode === 'bath' && brain.step === 9; drops.current.visible = on; if (on) drops.current.children.forEach((d, i) => { const a = i * 1.1, u = (brain.t * 1.6 + i * 0.13) % 1; d.position.set(TUB[0] + Math.cos(a) * (0.4 + u * 1.4), 0.6 + u * 1.2 - u * u * 1.7, TUB[2] + Math.sin(a) * (0.4 + u * 1.2)) }) }
    if (hemi.current) hemi.current.intensity = ease(hemi.current.intensity, dark ? 0.75 : 1.75, 2, dt)
    if (sun.current) sun.current.intensity = ease(sun.current.intensity, dark ? 0.35 : 1.7, 2, dt)
    if (quilt.current) { quilt.current.visible = blanket; quilt.current.scale.y = 1 + Math.sin(t * 1.6) * 0.04 }
    if (zs.current) { const on = brain.mode === 'sleep' && brain.step >= 4; zs.current.visible = on; if (on) zs.current.children.forEach((z, i) => { const u = (t * 0.28 + i / 3) % 1; z.position.set(Math.sin(u * 5 + i) * 0.12 + u * 0.3, u * 1.2, 0); z.scale.setScalar(Math.sin(u * Math.PI) * 0.8 + 0.001); z.quaternion.copy(camera.quaternion) }) }
  })
  const zGeo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.1, 0.12); for (const [x, y] of [[0.1, 0.12], [0.1, 0.07], [-0.035, -0.07], [0.1, -0.07], [0.1, -0.12], [-0.1, -0.12], [-0.1, -0.07], [0.035, 0.07], [-0.1, 0.07]]) s.lineTo(x, y); return new THREE.ShapeGeometry(s) }, [])
  return <><color attach="background" args={[dark ? '#5d5580' : '#ffe4d6']} /><hemisphereLight ref={hemi} args={[dark ? '#b8b0ff' : '#ffffff', '#ffd9c9', 1.75]} /><directionalLight ref={sun} position={[4, 8, 6]} intensity={1.7} color="#fff3e2" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
    <Still k={JSON.stringify(home) + dark + (mode === 'hide')}><PetHouse dark={dark} home={home} hide={mode === 'hide'} /></Still>{spot > -2 && <Spots spot={spot} home={home} />}
    <group position={innerWidth < innerHeight ? [1.05, 0, 1.9] : [2.75, 0, 1.45]} rotation-y={-0.7}><Kid pose={kid} h={1.25} /></group>
    {/* 밥그릇 */}
    <group position={BOWL}><Lathe c="#ff9db5" p={[[0, 0.02], [0.3, 0.02], [0.4, 0.2], [0.36, 0.22], [0.3, 0.1], [0, 0.1]]} /></group>
    <Bowl brain={brain} />{mode === 'feed' && <mesh position={[BOWL[0], 0.02, BOWL[2]]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.5, 0.6, 36]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85} /></mesh>}
    {/* 침대 */}
    <group position={BED}><group ref={quilt} visible={false} position={[0, 0.2, 0.06]}><Ball s={[0.56, 0.42, 0.5]} p={[0, 0, -0.16]} c="#9fd6f7" />{[[0.2, 0.36, 0], [-0.22, 0.34, -0.1], [0, 0.4, -0.3], [0.36, 0.22, -0.2], [-0.4, 0.2, -0.16]].map((p, i) => <Ball key={i} p={p as V3} s={0.05} c="#fff3b8" />)}</group><group ref={zs} visible={false} position={[0.2, 0.9, 0.3]}>{[0, 1, 2].map((i) => <mesh key={i} geometry={zGeo}><meshBasicMaterial color="#e3d6ff" side={THREE.DoubleSide} /></mesh>)}</group></group>
    {/* 욕조 */}
    {mode === 'bath' && <group position={TUB}><Lathe c="#ffffff" seg={40} p={[[0, 0.02], [0.8, 0.02], [0.95, 0.16], [1, 0.38], [1.06, 0.4], [1.04, 0.45], [0.96, 0.43], [0.9, 0.2], [0, 0.18]]} /><mesh rotation-x={-Math.PI / 2} position-y={0.33}><circleGeometry args={[0.95, 36]} /><meshLambertMaterial color="#b5e4fa" transparent opacity={0.8} /></mesh>{Array.from({ length: 12 }, (_, i) => <Ball key={i} p={[Math.cos(i * 0.52) * 0.82, 0.35, Math.sin(i * 0.52) * 0.82]} s={0.09 + (i % 3) * 0.03} c={i % 3 ? '#ffffff' : '#e3f3ff'} />)}<group position={[0.72, 0.42, 0.5]}><Ball s={[0.13, 0.1, 0.15]} c="#ffdf7e" /><Ball p={[0, 0.13, 0.07]} s={0.09} c="#ffdf7e" /><Ball p={[0, 0.12, 0.17]} s={[0.045, 0.022, 0.04]} c="#ff9d5c" /></group></group>}
    <group ref={drops} visible={false}>{Array.from({ length: 14 }, (_, i) => <mesh key={i} geometry={SPHERE} scale={0.05}><meshBasicMaterial color="#a6dcf7" /></mesh>)}</group>
    {/* 숨는 곳 */}
    {HIDES.map((h, i) => <group key={i} ref={(e) => { hides.current[i] = e }} position={h} visible={false}>{i === 0 ? <>{[[0, 0.42, 0, 0.5], [-0.45, 0.34, 0, 0.38], [0.45, 0.34, 0, 0.38], [0.15, 0.78, -0.05, 0.36]].map(([x, y, z, r], j) => <Ball key={j} p={[x, y, z]} s={r} c={j % 2 ? '#8ccf88' : '#7cc47f'} />)}{[[0.1, 0.6, 0.4], [-0.4, 0.5, 0.32], [0.45, 0.45, 0.34]].map((p, j) => <Ball key={j} p={p as V3} s={0.08} c={['#ff9fbc', '#fff3b8', '#ffb3b8'][j]} />)}</> : i === 1 ? <><Box p={[0, 0.45, 0]} s={[1.3, 0.9, 0.7]} c="#e0b184" /><Box p={[0, 0.6, 0.36]} s={[0.36, 0.16, 0.02]} c="#fff6ea" /><Box p={[-0.78, 0.85, 0]} s={[0.36, 0.04, 0.7]} c="#d3a273" r={[0, 0, 0.5]} /><Box p={[0.78, 0.85, 0]} s={[0.36, 0.04, 0.7]} c="#d3a273" r={[0, 0, -0.5]} /></> : <><Lathe c="#ffc2d1" p={[[0, 0.02], [0.55, 0.02], [0.68, 0.8], [0.62, 0.82], [0.5, 0.1]]} /><mesh rotation-x={Math.PI / 2} position-y={0.8} material={mat('#ff9db5')}><torusGeometry args={[0.65, 0.07, 10, 30]} /></mesh><Ball p={[0.2, 0.85, 0.1]} s={0.2} c="#9fd6f7" /><Ball p={[-0.22, 0.83, 0.15]} s={0.17} c="#ffdf7e" /></>}</group>)}
    {/* 공·깃털·비눗방울 */}
    <group ref={ball} visible={false}><Ball s={0.18} c="#ff8f8f" /><mesh material={mat('#ffffff')}><torusGeometry args={[0.172, 0.022, 8, 24]} /></mesh></group>
    <group ref={wand} visible={false}><Ball s={[0.08, 0.3, 0.05]} c="#c9b3f2" /><Ball p={[0.12, 0.05, 0]} s={[0.06, 0.22, 0.04]} c="#ff9fbc" /><Ball p={[-0.11, 0.03, 0]} s={[0.06, 0.2, 0.04]} c="#9fd6f7" /><mesh material={mat('#c99468')} position={[0, 0.75, 0.2]} rotation-x={0.35}><cylinderGeometry args={[0.02, 0.02, 1.1]} /></mesh></group>
    <instancedMesh ref={bub} args={[SPHERE, undefined, 12]} frustumCulled={false} count={0}><meshPhongMaterial color="#d8f3ff" transparent opacity={0.45} shininess={160} specular="#ffffff" depthWrite={false} /></instancedMesh>
    <group ref={g}><PetModel kind={pet.id} act={act} wear={pet.wear} foam={foam} /></group>
    <group position={puff.at}><Puff k={puff.k} c={puff.c} heart={puff.heart} at={[0, 0.1, 0]} /></group>
  </>
}
/** 그릇에 담긴 색은 담을 때마다 바뀐다 */
function Bowl({ brain }: { brain: Brain }) {
  const r = useRef<THREE.Mesh>(null)
  useFrame(() => { const m = r.current; if (!m) return; m.visible = !!brain.bowl; if (brain.bowl) { m.material = mat(FOOD_C[brain.bowl] ?? '#b07a56'); const k = brain.step === 2 ? Math.max(0.1, 1 - brain.t / 3.4) : 1; m.scale.set(0.3 * k, 0.12 * k, 0.3 * k) } })
  return <mesh ref={r} geometry={SPHERE} position={[BOWL[0], 0.16, BOWL[2]]} visible={false} />
}
/** 방 자체: 벽, 창, 깔개, 장난감 바구니, 고양이 나무 */
function PetHouse({ dark, home, hide }: { dark: boolean; home: PetHome; /** 숨바꼭질할 때는 가운데 물건을 잠깐 치운다 */ hide: boolean }) {
  return <group><Floor w={home.floor} /><Walls w={home.wall} dark={dark} /><Rug w={home.rug} /><Bed w={home.bed} />
    {home.items.map((w, i) => w && !(hide && i > 0 && i < 4) && <group key={i + w.id + w.c} position={SPOTS[i]} rotation-y={i === 5 ? -0.6 : i === 0 ? 0.25 : i === 4 ? -0.25 : 0}><Item w={w} /></group>)}
    <Box p={[0, 0.16, -2.55]} s={[40, 0.32, 0.1]} c="#fffaf3" />
    {/* 창 */}
    <group position={[0, 2.5, -2.54]}><Box p={[0, 0, 0]} s={[2.5, 1.9, 0.1]} c="#ffffff" /><mesh position-z={0.06}><planeGeometry args={[2.2, 1.6]} /><meshBasicMaterial color={dark ? '#3f3a68' : '#bfe6fa'} /></mesh>{dark ? <>{[[0.6, 0.4], [-0.7, 0.5], [0.1, 0.6], [-0.3, 0.1], [0.85, -0.1]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.07]}><circleGeometry args={[0.03, 8]} /><meshBasicMaterial color="#fff3b8" /></mesh>)}<mesh position={[-0.6, 0.2, 0.07]}><circleGeometry args={[0.24, 24]} /><meshBasicMaterial color="#fff3b8" /></mesh></> : <>{[[0.4, 0.2, 0.3], [0.7, 0.15, 0.22], [-0.6, 0.35, 0.22]].map(([x, y, r], i) => <mesh key={i} position={[x, y, 0.07]} scale={[1.3, 0.8, 1]}><circleGeometry args={[r, 24]} /><meshBasicMaterial color="#ffffff" /></mesh>)}<mesh position={[0, -0.66, 0.07]}><planeGeometry args={[2.2, 0.3]} /><meshBasicMaterial color="#bfe6a6" /></mesh></>}<Box p={[0, 0, 0.09]} s={[0.08, 1.6, 0.05]} c="#ffffff" /><Box p={[0, 0, 0.09]} s={[2.2, 0.08, 0.05]} c="#ffffff" />{[-1.45, 1.45].map((x) => <Box key={x} p={[x, 0, 0.12]} s={[0.5, 2.2, 0.12]} c="#ffc2d1" />)}</group>
    {[[-2.3, 2.6, '#9fe0c4'], [2.5, 2.7, '#ffdf7e']].map(([x, y, c]) => <group key={x as number} position={[x as number, y as number, -2.53]}><Box p={[0, 0, 0]} s={[0.8, 0.8, 0.06]} c="#ffffff" /><mesh position-z={0.04}><planeGeometry args={[0.64, 0.64]} /><meshBasicMaterial color={c as string} /></mesh>{[[0, -0.08, 0.16], [-0.16, 0.08, 0.065], [0, 0.15, 0.065], [0.16, 0.08, 0.065]].map(([a, b, r], i) => <mesh key={i} position={[a, b, 0.05]}><circleGeometry args={[r, 20]} /><meshBasicMaterial color="#fffaf3" /></mesh>)}</group>)}
  </group>
}
/** 물건을 놓을 수 있는 자리 (꾸밀 때만) */
function Spots({ spot, home }: { spot: number; home: PetHome }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => g.current?.children.forEach((m, i) => m.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4 + i) * 0.07)))
  return <group ref={g} userData={LIVE}>{SPOTS.map((p, i) => (i === spot || !home.items[i]) && <mesh key={i} position={[p[0], 0.03, p[2] + 0.12]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.5, 0.62, 32]} /><meshBasicMaterial color={i === spot ? '#ff5f8f' : '#ffffff'} transparent opacity={0.85} depthWrite={false} /></mesh>)}</group>
}
function HousePic({ b }: { b: Build }) { const u = usePic(buildKey(b), b.blocks); return u ? <img src={u} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : null }
