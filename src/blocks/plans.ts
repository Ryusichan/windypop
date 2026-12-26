// 분위기와 본보기(따라 짓기·이어 짓기).
import type { Block } from '../core/types'
import { SHAPES } from './shapes'
import { foot } from './grid'

export interface Theme { name: [string, string]; sky: string; far: string; land: string; check: string; side: string; light: string; icon: string; /** 처음 고르는 색 */ c: string; /** 땅 둘레 장식: 모양과 색 */ deco: [string, string][]; /** 먼저 보여 줄 모양 */ first: string[] }
export const THEMES: Record<string, Theme> = {
  princess: { name: ['공주 나라', 'Princess land'], sky: '#ffe1ea', far: '#fff3f6', land: '#c4e8b4', check: '#b9e1a8', side: '#e6c3a0', light: '#fff1e0', icon: 'crown', c: 'pink', deco: [['tree', 'pink'], ['flower', 'lavender'], ['flower', 'butter'], ['grass', 'green'], ['heart', 'pink']], first: ['tower', 'cone', 'gate', 'rampart', 'throne', 'fountain', 'crown', 'heart'] },
  ice: { name: ['얼음 나라', 'Ice land'], sky: '#d8ecfb', far: '#f4fbff', land: '#f5fbff', check: '#e8f4fc', side: '#b9dcf2', light: '#f4f8ff', icon: 'ice', c: 'sky', deco: [['tree', '#d4ecf7'], ['gem', 'sky'], ['ice', '#c9ecfb'], ['gem', 'lavender']], first: ['igloo', 'snowman', 'icespire', 'snowtree', 'ice', 'sled', 'gem', 'tower', 'dome'] },
  rainbow: { name: ['무지개 마을', 'Rainbow village'], sky: '#cfeafc', far: '#fffbe9', land: '#bfe6a6', check: '#b3dd99', side: '#e0bb90', light: '#fff4de', icon: 'rainbow', c: 'butter', deco: [['tree', 'green'], ['flower', 'red'], ['flower', 'sky'], ['flower', 'butter'], ['grass', 'green']], first: ['wall', 'window', 'door', 'bigroof', 'swing', 'slide', 'tramp', 'rainbow', 'carousel'] },
  candy: { name: ['사탕 나라', 'Candy land'], sky: '#ffe9d6', far: '#fff8ee', land: '#ffd0dc', check: '#ffc5d3', side: '#c99468', light: '#fff0e2', icon: 'lolly', c: 'mint', deco: [['lolly', 'red'], ['lolly', 'mint'], ['lolly', 'butter'], ['mushroom', 'pink']], first: ['icecream', 'cakeblock', 'donut', 'cookie', 'cane', 'lolly', 'jelly', 'macaron'] },
  forest: { name: ['마법 숲', 'Magic forest'], sky: '#d9d3f5', far: '#f3eeff', land: '#a6d6a0', check: '#9acb95', side: '#b08d74', light: '#fbeeff', icon: 'mushroom', c: 'lavender', deco: [['tree', 'green'], ['tree', 'mint'], ['mushroom', 'red'], ['mushroom', 'purple'], ['flower', 'lavender'], ['grass', 'green']], first: ['mushhouse', 'mushroom', 'stump', 'tree', 'bridge', 'swing', 'lamp', 'pond'] },
  sea: { name: ['바닷속 나라', 'Undersea land'], sky: '#a9dff0', far: '#dff6fb', land: '#f6e4bd', check: '#efdaad', side: '#dcc08d', light: '#e6fbff', icon: 'coral', c: 'mint', deco: [['coral', 'peach'], ['coral', 'pink'], ['coral', 'purple'], ['grass', 'mint'], ['gem', 'mint']], first: ['shell', 'chest', 'coral', 'dome', 'arch', 'pillar', 'star', 'pond'] },
}

const b = (k: string, x: number, z: number, y = 0, c?: string, r = 0): Block => ({ k, x, y, z, r, c: c ?? SHAPES[k].c })
/** 네모 방: 벽을 둘러 세우고 앞에 문 하나 */
function room(x: number, z: number, w: number, d: number, y: number, c: string, door: number, win: number[] = []): Block[] {
  const o: Block[] = []
  const run = (len: number, f: (i: number, two: boolean) => void) => { for (let i = 0; i < len;) { const two = len - i >= 2; f(i, two); i += two ? 2 : 1 } }
  // 앞줄은 한 칸씩 (문·창문이 들어간다)
  for (let i = 0; i < w; i++) { if (i === door) o.push(b('door', x + i, z + d - 1, y, c)); else if (win.includes(i)) o.push(b('window', x + i, z + d - 1, y, c)); else o.push(b('cube', x + i, z + d - 1, y, c), b('cube', x + i, z + d - 1, y + 1, c)) }
  run(w, (i, two) => o.push(...(two ? [b('wall', x + i, z, y, c)] : [b('cube', x + i, z, y, c), b('cube', x + i, z, y + 1, c)])))
  for (const s of [x, x + w - 1]) run(d - 2, (i, two) => o.push(...(two ? [b('wall', s, z + 1 + i, y, c, 1)] : [b('cube', s, z + 1 + i, y, c), b('cube', s, z + 1 + i, y + 1, c)])))
  return o
}
export interface Plan { name: [string, string]; theme: string; blocks: Block[] }
/** 동물 친구 집: 바닥 → 벽 → 문 → 창문 → 침대 → 지붕 차례로 반짝인다 (따라 짓기는 이 배열 차례대로 하나씩 반짝인다).
 * 벽은 바닥(높이 0.5) 위에 선다. 다 지으면 동물 친구가 문으로 들어가 지붕 밑에서 쉰다 */
const petHouse = (): Block[] => {
  const walls = room(6, 5, 4, 4, 0.5, 'butter', 1, [2]), by = (k: string) => walls.filter((w) => w.k === k)
  return [b('floor', 6, 5, 0, 'peach'), ...[...by('cube'), ...by('wall')].sort((p, q) => p.y - q.y), ...by('door'), ...by('window'), b('bed', 8, 6, 0.5, 'pink'), b('bigroof', 6, 5, 2.5, 'red')]
}
export const PLANS: Record<string, Plan> = {
  pet: { name: ['동물 친구 집', 'A house for my pet'], theme: 'rainbow', blocks: [...petHouse(), b('tree', 11, 6), b('flower', 5, 10, 0, 'pink'), b('flower', 10, 10, 0, 'sky')] },
  house: { name: ['작은 집', 'A little house'], theme: 'rainbow', blocks: [...room(6, 5, 4, 4, 0, 'butter', 1, [2]), b('bed', 8, 6, 0, 'pink'), b('bigroof', 6, 5, 2, 'red'), b('tree', 11, 6), b('fence', 4, 11), b('fence', 9, 11), b('flower', 5, 9, 0, 'pink'), b('flower', 10, 9, 0, 'sky')] },
  castle: { name: ['공주 성', 'A princess castle'], theme: 'princess', blocks: [b('tower', 3, 3, 0, 'pink'), b('tower', 11, 3, 0, 'pink'), b('tower', 3, 10, 0, 'pink'), b('tower', 11, 10, 0, 'pink'), b('cone', 3, 3, 3, 'lavender'), b('cone', 11, 3, 3, 'lavender'), b('cone', 3, 10, 3, 'lavender'), b('cone', 11, 10, 3, 'lavender'),
    b('rampart', 5, 3, 0, 'white'), b('rampart', 7, 3, 0, 'white'), b('rampart', 9, 3, 0, 'white'), ...[5, 7].flatMap((z) => [b('rampart', 3, z, 0, 'white', 1), b('rampart', 12, z, 0, 'white', 1)]), b('gate', 6, 11, 0, 'white'), b('cube', 5, 11, 0, 'white'), b('box', 9, 11, 0, 'white'), b('crown', 7, 11, 3), b('flower', 6, 7, 0, 'pink'), b('flower', 9, 7, 0, 'butter')] },
  bridge: { name: ['연못과 다리', 'A bridge and a pond'], theme: 'forest', blocks: [b('pond', 5, 6), b('pond', 7, 6), b('pond', 9, 6), b('bridge', 8, 5, 0.25, 'brown'), b('mushroom', 4, 9, 0, 'red'), b('mushroom', 11, 4, 0, 'purple'), b('tree', 3, 4), b('tree', 12, 9, 0, 'mint'), b('lamp', 7, 10), b('flower', 10, 9, 0, 'lavender')] },
  park: { name: ['놀이공원', 'A fun park'], theme: 'candy', blocks: [b('carousel', 6, 6, 0, 'pink'), b('mill', 2, 3), b('arch', 6, 12, 0, 'mint'), b('lolly', 4, 12, 0, 'red'), b('lolly', 10, 12, 0, 'butter'), b('flag', 12, 3, 0, 'sky'), b('flag', 12, 8, 0, 'red'), b('chair', 11, 10, 0, 'mint', 2), b('star', 7, 12, 2)] },
  igloo: { name: ['얼음 궁전', 'An ice palace'], theme: 'ice', blocks: [b('tower', 4, 5, 0, 'sky'), b('tower', 10, 5, 0, 'sky'), b('dome', 4, 5, 3, 'white'), b('dome', 10, 5, 3, 'white'), b('ice', 6, 5, 0, '#c9ecfb'), b('ice', 9, 5, 0, '#c9ecfb'), b('arch', 6, 6, 0, 'lavender'), b('gem', 3, 9, 0, 'lavender'), b('gem', 12, 9, 0, 'sky'), b('star', 7, 6, 2)] },
  yard: { name: ['신나는 놀이터', 'A playground'], theme: 'rainbow', blocks: [b('swing', 3, 5, 0, 'pink'), b('slide', 8, 4, 0, 'sky'), b('tramp', 11, 5, 0, 'mint'), b('stump', 5, 10), b('stump', 7, 10), b('tree', 2, 9), b('tree', 13, 9, 0, 'mint'), b('flower', 9, 10, 0, 'red'), b('flower', 10, 10, 0, 'butter')] },
  snow: { name: ['눈사람 마을', 'A snowman village'], theme: 'ice', blocks: [b('igloo', 6, 4, 0, 'white'), b('snowman', 4, 9, 0, 'red'), b('snowman', 11, 9, 0, 'sky'), b('snowtree', 3, 4, 0, 'mint'), b('snowtree', 12, 4, 0, 'mint'), b('sled', 8, 10, 0, 'red'), b('icespire', 2, 11, 0, '#c9ecfb')] },
  sweets: { name: ['과자 궁전', 'A candy palace'], theme: 'candy', blocks: [b('cakeblock', 7, 4, 0, 'pink'), b('cakeblock', 7, 4, 1, 'mint'), b('icecream', 7, 4, 2, 'pink'), b('cakeblock', 4, 5, 0, 'butter'), b('cakeblock', 10, 5, 0, 'lavender'), b('donut', 6, 10, 0, 'pink'), b('cane', 4, 10, 0, 'red'), b('cane', 11, 10, 0, 'mint', 2), b('jelly', 5, 8, 0, 'red'), b('macaron', 10, 8, 0, 'mint')] },
}
/** 이어 짓기: 본보기에서 몇 개를 빼 둔다. 어떻게 채울지는 아이 마음 */
export const STARTS: Record<string, Plan> = {
  castle: { ...PLANS.castle, name: ['짓다 만 성', 'A castle to finish'], blocks: PLANS.castle.blocks.filter((_, i) => ![5, 6, 7, 9, 13, 17].includes(i)) },
  home: { name: ['지붕이 없는 집', 'A house with no roof'], theme: 'candy', blocks: [...room(4, 4, 6, 5, 0, 'mint', 2, [4]), b('bed', 5, 5, 0, 'pink'), b('table', 7, 5, 0, 'white'), b('lolly', 2, 10, 0, 'red')] },
  /** 개울 건너기: 땅을 가로지르는 개울(연못 여덟, 세로 6~7칸)과 건너편 꽃밭. 다리를 놓으면 동물 친구가 건너간다 (Blocks.tsx 의 river) */
  river: { name: ['개울 건너기', 'Cross the stream'], theme: 'forest', blocks: [...[0, 2, 4, 6, 8, 10, 12, 14].map((x) => b('pond', x, 6)), b('flower', 7, 2, 0, 'pink'), b('flower', 8, 2, 0, 'butter'), b('flower', 9, 2, 0, 'lavender'), b('tree', 3, 1), b('tree', 12, 2, 0, 'mint'), b('mushroom', 11, 12, 0, 'red'), b('stump', 4, 12)] },
  /** 마을 길 잇기: 버섯 집 앞의 동물 친구가 꽃밭(먼저)과 분수(다음)까지 가도록 길 돌을 놓는다. 연못·나무는 비켜 간다 (Blocks.tsx 의 town) */
  town: { name: ['마을 길 잇기', 'Build a path'], theme: 'rainbow', blocks: [b('mushhouse', 1, 12, 0, 'red'), b('flower', 12, 2, 0, 'pink'), b('flower', 13, 2, 0, 'butter'), b('flower', 12, 3, 0, 'lavender'), b('flower', 13, 3, 0, 'pink'), b('fountain', 1, 3, 0, 'sky'), b('pond', 6, 6), b('pond', 8, 6), b('tree', 4, 5), b('tree', 13, 13, 0, 'mint'), b('stump', 6, 12), b('lamp', 10, 3, 0, 'butter')] },
  sea: { name: ['바닷속 기둥', 'Pillars in the sea'], theme: 'sea', blocks: [...[4, 7, 10].flatMap((x) => [b('pillar', x, 4, 0, 'white'), b('pillar', x, 8, 0, 'white')]), b('coral', 2, 6, 0, 'peach'), b('coral', 13, 10, 0, 'purple'), b('floor', 6, 10, 0, 'sky')] },
}
/** 땅 둘레 장식을 늘 같은 자리에 심는다 */
export function scenery(theme: string): Block[] {
  const t = THEMES[theme] ?? THEMES.princess, o: Block[] = []
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996, R = 10.6 + (i % 4) * 0.75, [k, c] = t.deco[i % t.deco.length], [w, d] = foot(k, 0)
    // 가장자리 바깥에만
    const x = Math.cos(a) * R, z = Math.sin(a) * R
    if (Math.max(Math.abs(x), Math.abs(z)) < 9) continue
    o.push({ k, x: x + 8 - w / 2, y: 0, z: z + 8 - d / 2, r: i % 4, c })
  }
  return o
}
