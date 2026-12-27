import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import { useFrame } from '@react-three/fiber'
import type { Block, Build, Pet } from '../core/types'
import { Mover, type V3 } from '../core/mover'
import { PetModel, newAct } from '../pets/PetModel'
import { award, edit, keepPhoto, peekEntry, takeEntry, uid, upsert, useGame } from '../core/store'
import { COLORS, COLOR_NAMES } from '../core/colors'
import { Light, Stage3D } from '../core/three'
import { Btn, CameraIcon, CheckIcon, Confetti, CopyIcon, DragCard, GiftIcon, HandIcon, NextIcon, PeekIcon, RoomBar, TrashIcon, TurnIcon, UndoIcon } from '../core/ui'
import { Rig, Touch, rayAt, type Eye, type View } from '../core/view'
import { say, sayEn, named } from '../core/voice'
import { sfx } from '../core/sfx'
import { sayName } from '../core/record'
import { DollSvg, faceBox } from '../doll/Doll'
import { PetFace } from '../pets/PetFace'
import { GROUPS, GROUP_NAMES, SHAPES } from './shapes'
import { MAX, N, at3, cast, dropAt, foot, reach, route, settle, top, centre, walkable, type Spot } from './grid'
import { PLANS, STARTS, THEMES, type Plan } from './plans'
import { buildKey, usePic } from './pic'
import { Blocks, Ghost, Land, Pick, Sway, windy } from './World'
import { Explore, type Guide } from './Explore'
import Window, { WindowCardArt } from './Window'
import { LOOKS, LookCard, LookCardArt, matchLook } from './Look'

const One = ({ k, c }: { k: string; c?: string }) => { const b = useMemo<Block[]>(() => [{ k, x: 0, y: 0, z: 0, r: 0, c: c ?? SHAPES[k].c }], [k, c]), u = usePic(`s${k}.${c ?? ''}`, b); return u ? <img src={u} alt="" draggable={false} /> : null }
export const BuildPic = ({ id, blocks, w = 300, h = 240 }: { id: string; blocks: Block[]; w?: number; h?: number }) => { const u = usePic(id, blocks, w, h); return u ? <img src={u} alt="" draggable={false} /> : null }
const ThemePic = ({ k }: { k: string }) => { const t = THEMES[k], b = useMemo<Block[]>(() => [{ k: t.icon, x: 0, y: 0, z: 0, r: 0, c: SHAPES[t.icon].c }], [k]), u = usePic('t' + k, b, 200, 200); return u ? <img src={u} alt="" draggable={false} /> : null }

const create = (theme: string, blocks: Block[] = [], plan?: string): Build => ({ id: uid(), name: '', theme, blocks: blocks.map((b) => ({ ...b })), at: Date.now(), plan })

const Run = lazy(() => import('./Run'))
/** 블록 방의 입구: 집의 카드 '공 굴리기'(entry run)면 공 굴리기 코스를, 아니면 평소 블록 방을 연다 */
export default function BlocksDoor() {
  const [run, setRun] = useState(() => peekEntry() === 'run'); useEffect(() => { if (run) takeEntry() }, [])
  return run ? <Suspense fallback={null}><Run back={() => setRun(false)} /></Suspense> : <Kingdom />
}

function Kingdom() {
  const s = useGame((g) => g.s), arg = useGame((g) => g.arg)
  // arg: 작품 이름표, 또는 "play:이름표" 로 바로 들어가기
  const [now, setNow] = useState<{ b: Build; play: boolean } | null>(() => { const play = !!arg?.startsWith('play:'), b = s.builds.find((x) => x.id === (play ? arg!.slice(5) : arg)); return b ? { b, play } : null })
  useEffect(() => { if (!now) say('어느 나라에 지어 볼까? 골라 봐!', 'Where shall we build?') }, [!now])
  // 집의 놀이 묶음에서 고른 놀이 (한 번만 읽는다): 묶음 이름표(free·plan·start) 또는 바로 열 놀이(pet·river·look)
  const [first] = useState(peekEntry); useEffect(() => { takeEntry() }, []) // 그린 뒤에 비운다
  const [tab, setTab] = useState<Tab>(() => (arg === 'plan' || arg === 'start' ? arg : first === 'plan' || first === 'start' ? first : 'free'))
  const [puzzle, setPuzzle] = useState(false)
  // 훅은 아래의 return 들보다 앞에 둔다. open·openLook 은 그려진 뒤에 불리므로 아래에 있어도 된다
  useEffect(() => {
    if (first === 'look') openLook(0)
    else if (first === 'pet') open(create(PLANS.pet.theme, [], 'pet'), PLANS.pet.name[0] + '! 반짝이는 자리에 똑같이 놓아 보자!', PLANS.pet.name[1])
    else if (first === 'river') open(create(STARTS.river.theme, STARTS.river.blocks, 'river'), '개울 건너편에 꽃이 피었어! 동물 친구가 건너갈 수 있게 다리를 놓아 줘.', 'Build a bridge!')
  }, [])
  if (puzzle) return <Window back={() => setPuzzle(false)} />
  const open = (b: Build, line: string, en: string) => { sfx.pop(); say(line, en); setNow({ b, play: false }) }
  /** 그림 보고 짓기 (B06): k 번째 그림 */
  const openLook = (k: number) => open(create('princess', [], 'look' + k), k ? '다음 그림이야! 앞에서 본 그림이랑 옆에서 본 그림을 잘 보고 지어 봐.' : '그림 카드 속 성을 보고 똑같이 지어 볼까? 위는 앞에서 본 모습, 아래는 옆에서 본 모습이야.', 'Build what you see!')
  if (now) return <Editor key={now.b.id} first={now.b} play={now.play} back={() => setNow(null)} next={openLook} />
  // 한 번에 한 묶음만 보여 준다 (고를 것이 너무 많으면 아이가 헤맨다): 마음대로 · 따라 짓기 · 이어 짓기
  const pick = (k: Tab) => { setTab(k); say(...TAB_SAY[k]) }
  return <div className="room full kingdom"><RoomBar><div className="albumtabs">
      <Btn label="마음대로 짓기" on={tab === 'free'} onTap={() => pick('free')}><svg viewBox="0 0 64 64"><rect x="8" y="34" width="22" height="22" rx="6" fill="#ff9db5" /><rect x="34" y="34" width="22" height="22" rx="6" fill="#9fd6f5" /><rect x="21" y="10" width="22" height="22" rx="6" fill="#ffd866" /></svg></Btn>
      <Btn label="따라 짓기" on={tab === 'plan'} onTap={() => pick('plan')}>{MARK1}</Btn>
      <Btn label="이어 짓기" on={tab === 'start'} onTap={() => pick('start')}>{MARK2}</Btn>
    </div></RoomBar>
    <div className="menu">
      {tab === 'free' && Object.entries(THEMES).map(([k, t]) => <button key={k} className="card land" style={{ background: `linear-gradient(${t.sky} 55%, ${t.land} 55%)` }} aria-label={t.name[0]} onClick={() => open(create(k), `${t.name[0]}에 마음대로 지어 보자!`, t.name[1])}><ThemePic k={k} /></button>)}
      {tab === 'plan' && Object.entries(PLANS).map(([k, p]) => <PlanCard key={k} id={'plan' + k} p={p} onTap={() => open(create(p.theme, [], k), `${p.name[0]}! 반짝이는 자리에 똑같이 놓아 보자!`, p.name[1])} />)}
      {/* 창문 뒤의 수수께끼 (B04): 블록의 면과 창 모양 맞추기 */}
      {/* 그림 보고 짓기 (B06): 반짝이는 자리 없이 그림 카드만 보고 */}
      {tab === 'plan' && <button className="card" aria-label="그림 보고 짓기" style={{ background: '#fff0f4' }} onClick={() => openLook(0)}><LookCardArt /></button>}
      {tab === 'plan' && <button className="card" aria-label="창문 수수께끼" style={{ background: '#fff3e8' }} onClick={() => { sfx.pop(); setPuzzle(true) }}><WindowCardArt /></button>}
      {tab === 'start' && Object.entries(STARTS).map(([k, p]) => <PlanCard key={k} id={'start' + k} p={p} onTap={() => k === 'river' ? open(create(p.theme, p.blocks, 'river'), '개울 건너편에 꽃이 피었어! 동물 친구가 건너갈 수 있게 다리를 놓아 줘.', 'Build a bridge!') : k === 'town' ? open(create(p.theme, p.blocks, 'town'), '동물 친구가 꽃밭에 가고 싶대! 꽃을 밟지 않게 길 돌을 놓아서 길을 이어 줘.', 'Build a path to the flowers!') : open(create(p.theme, p.blocks), `${p.name[0]}이야. 네가 이어서 지어 줄래?`, p.name[1])} />)}
      {tab === 'free' && s.builds.length > 0 && <i className="rule" />}
      {tab === 'free' && [...s.builds].sort((a, b) => b.at - a.at).map((b) => <button key={b.id} className="card" aria-label="내가 지은 것" style={{ background: THEMES[b.theme]?.sky }} onClick={() => open(b, '네가 지은 거네! 더 꾸며 볼까?', 'You built this!')}><BuildPic id={buildKey(b)} blocks={b.blocks} />{b.pet && <span className="tag"><PetFace id={b.pet} /></span>}</button>)}
    </div></div>
}
type Tab = 'free' | 'plan' | 'start'
const TAB_SAY: Record<Tab, [string, string]> = { free: ['마음대로 짓기! 어느 나라에 지어 볼까?', 'Build what you like!'], plan: ['따라 짓기! 그림처럼 똑같이 지어 보자.', 'Build the same!'], start: ['이어 짓기! 짓다 만 것을 네가 마저 지어 줘.', 'Finish it!'] }
/** 따라 짓기(놓을 자리가 점선으로 보인다), 이어 짓기(더하기) 그림 */
// 따라 짓기: 집 그림 카드를 보고 옆에 똑같이 블록 집을 짓는다
const MARK1 = <svg viewBox="0 0 64 64"><rect x="4" y="8" width="30" height="34" rx="6" fill="#dff0fb" /><path d="M10 24 19 15 28 24" fill="none" stroke="#7fbde6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><rect x="12" y="24" width="14" height="12" rx="2" fill="none" stroke="#7fbde6" strokeWidth="4" strokeLinejoin="round" /><path d="M33 30 46 19 59 30z" fill="#ffd866" stroke="#ffd866" strokeWidth="4" strokeLinejoin="round" /><rect x="36" y="30" width="20" height="10" rx="3" fill="#ff9db5" /><rect x="36" y="42" width="20" height="14" rx="3" fill="#9fd6f5" /></svg>
// 이어 짓기: 반쯤 지은 집에 빈자리(점선)가 있고 지붕이 올라온다
const MARK2 = <svg viewBox="0 0 64 64"><path d="M16 30 32 17 48 30z" fill="#ffd866" stroke="#ffd866" strokeWidth="4" strokeLinejoin="round" /><path d="M32 6v5M25 8l2 4M39 8l-2 4" stroke="#ffd866" strokeWidth="3.5" strokeLinecap="round" /><rect x="14" y="34" width="36" height="10" rx="3" fill="none" stroke="#ff9db5" strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" /><rect x="14" y="46" width="17" height="12" rx="3" fill="#9fd6f5" /><rect x="33" y="46" width="17" height="12" rx="3" fill="#7fcf9a" /></svg>
/** 본보기 칸 */
const PlanCard = ({ id, p, onTap }: { id: string; p: Plan; onTap: () => void }) => <button className="card" aria-label={p.name[0]} style={{ background: THEMES[p.theme].far }} onClick={onTap}><BuildPic id={id} blocks={p.blocks} /></button>


const same = (a: Block, b: Block) => a.k === b.k && a.x === b.x && a.z === b.z && Math.abs(a.y - b.y) < 0.01
const COUNT = ['One!', 'Two!', 'Three!', 'Four!', 'Five!', 'Six!', 'Seven!', 'Eight!', 'Nine!']
/** 영어 모험에서 놀러 온 날 → 몇까지 세는지 (1단계 7일 four·five·six, 2단계 1일 seven·eight·nine) */
const EN_COUNT: Record<string, [number, string]> = { 'en:L01D07': [6, 'Six blocks!'], 'en:L02D01': [9, 'Nine blocks!'] }
/** 영어 모험에서 놀러 온 날 → 그날 낱말 블록. 블록 상자 맨 앞에 반짝이고, 처음 놓을 때마다 영어로 한 번, 다 놓으면 이어서 말한다 */
const EN_PIECE: Record<string, { ko: string; en: string; items: Record<string, string>; all: string }> = {
  'en:L02D03': { ko: '영어 모험에서 만난 낱말이야! 반짝이는 문, 창문, 침대 블록을 놓아 봐.', en: 'Door, window, bed!', items: { door: 'A door!', window: 'A window!', bed: 'A bed!' }, all: 'A door, a window, and a bed! A nice house!' },
  'en:L02D05': { ko: '영어 모험에서 만난 낱말이야! 반짝이는 식탁, 의자, 등불 블록을 놓아 봐.', en: 'Table, chair, lamp!', items: { table: 'A table!', chair: 'A chair!', lamp: 'A lamp!' }, all: 'A table, a chair, and a lamp! So cozy!' },
  'en:L05D09': { ko: '영어 모험에서 만난 모양이야! 반짝이는 둥근 블록, 네모 블록, 세모 지붕을 놓아 봐.', en: 'Circle, square, triangle!', items: { cyl: 'A circle!', cube: 'A square!', roof: 'A triangle!' }, all: 'A circle, a square, and a triangle! Great shapes!' },
  'en:L06D02': { ko: '영어 모험에서 만난 낱말이야! 반짝이는 벽, 지붕, 성문 블록을 놓아 봐.', en: 'Wall, roof, gate!', items: { wall: 'A wall!', roof: 'A roof!', gate: 'A gate!' }, all: 'A wall, a roof, and a gate! Great building!' },
  'en:L06D03': { ko: '영어 모험에서 만난 낱말이야! 반짝이는 블록, 다리, 계단을 놓아 봐.', en: 'Block, bridge, stairs!', items: { cube: 'A block!', bridge: 'A bridge!', stairs: 'Stairs! Up, up!' }, all: 'A block, a bridge, and stairs! Great building!' },
  'en:L06D05': { ko: '영어 모험에서 만난 낱말이야! 반짝이는 미끄럼틀, 그네, 방방이로 놀이터를 만들어 봐.', en: "Let's make a playground!", items: { slide: 'A slide! Whee!', swing: 'A swing!', tramp: 'Jump, jump!' }, all: 'A slide and a swing! What a fun playground!' },
  'en:L06D07': { ko: '영어 모험에서 만난 낱말이야! 반짝이는 나무와 풀밭을 놓아 봐.', en: 'Tree, grass, leaf!', items: { tree: 'A tree! Green leaves!', grass: 'Grass!' }, all: 'A tree and grass! So green!' },
}
/** 동물 친구 집을 지을 때 차례마다 하는 말 (n: 친구 이름) */
const PET_SAY: Record<string, (n: string) => [string, string]> = {
  floor: (n) => [`${n}의 집을 지어 주자! 먼저 넓은 바닥을 반짝이는 자리에 놓아 봐.`, 'First, the floor!'],
  cube: (n) => [`이제 벽을 세우자. ${n}가 춥지 않게!`, 'Now the walls!'],
  door: (n) => [`${n}가 드나들 문이야! 문이 있어야 들어갈 수 있어.`, 'A door!'],
  window: () => ['창문도 달자. 밖이 보이게!', 'A window!'],
  bed: (n) => [`${n}가 코 잘 폭신한 침대!`, 'A bed!'],
  bigroof: () => ['마지막으로 큰 지붕을 덮어 줘!', 'And the roof!'],
}
function Editor({ first, play, back, next }: { first: Build; play: boolean; back: () => void; next: (k: number) => void }) {
  const s = useGame((g) => g.s), [list, setList] = useState(first.blocks), hist = useRef<Block[][]>([]), [steps, setSteps] = useState(0), fut = useRef<Block[][]>([]), [redos, setRedos] = useState(0), born = useRef(first)
  const t = THEMES[first.theme] ?? THEMES.princess, plan = first.plan ? PLANS[first.plan] : undefined
  const [tab, setTab] = useState(-1), [brush, setBrush] = useState<string | null>(null), [color, setColor] = useState<string | null>(null), [hand, setHand] = useState(false), [sel, setSel] = useState<Block | null>(null), [peek, setPeek] = useState(false)
  const [ghost, setGhost] = useState<Block | null>(null), [mode, setMode] = useState<'build' | 'play' | 'gift'>(play ? 'play' : 'build'), [ask, setAsk] = useState(false), [yay, setYay] = useState(0), [shot, setShot] = useState<string | null>(null), [flash, setFlash] = useState(0)
  const view = useRef<View>({ yaw: 0.5, pitch: 0.78, dist: first.blocks.length || first.plan ? 25 : 21, at: [0, 0.5, 0], min: 8, max: 40, lo: 0.2, hi: 1.45, roam: 8 }), eye = useRef<Eye | null>(null), pop = useRef<{ b: Block | null; t: number }>({ b: null, t: 0 }), guide = useRef<Guide | null>(null)
  const seen = useMemo(() => (peek ? list.filter((b) => b.y < 2) : list), [list, peek]), turn = useRef(0), live = useRef(list); live.current = list

  // 저절로 저장 (빈 땅은 남기지 않는다)
  const keep = (blocks: Block[], more: Partial<Build> = {}) => { born.current = { ...born.current, ...more, blocks, at: Date.now() }; if (blocks.length) edit((g) => { g.builds = upsert(g.builds, born.current) }) }
  const change = (next: Block[]) => { hist.current = [...hist.current.slice(-59), list]; setSteps(hist.current.length); fut.current = []; setRedos(0); setList(next); keep(next); if (next.length >= 10) award('castle') }
  const undo = () => { const was = hist.current.pop(); if (!was) return; fut.current.push(list); setRedos(fut.current.length); setSteps(hist.current.length); setList(was); keep(was); setSel(null) }
  // 되돌린 것을 다시 한다 (되돌리기를 너무 많이 눌렀을 때). 새로 놓으면 사라진다
  const redo = () => { const next = fut.current.pop(); if (!next) return; hist.current.push(list); setSteps(hist.current.length); setRedos(fut.current.length); setList(next); keep(next); setSel(null) }

  // ---- 따라 짓기: 아직 안 놓은 것 가운데 첫 모양을 반짝이게
  const todo = useMemo(() => plan?.blocks.filter((p) => !list.some((b) => same(b, p))) ?? [], [plan, list]), step = todo[0], rings = todo.filter((p) => p.k === step.k && p.y === step.y)
  const had = useRef(todo.length)
  // ---- 그림 보고 짓기 (B06): 그림 카드의 어느 조각이 맞게 놓였는지 (자리는 어디든, 색은 상관없이)
  const lookN = first.plan?.startsWith('look') ? +first.plan.slice(4) : -1, look = LOOKS[lookN]
  const got = useMemo(() => (look ? matchLook(look.blocks, list) : []), [look, list]), whole = !!look && got.every(Boolean), gotN = got.filter(Boolean).length, lastGot = useRef(0)
  useEffect(() => {
    if (!look) return
    if (whole && lastGot.current < got.length) { setYay((n) => n + 1); sfx.yay(); award('castle'); say(lookN < LOOKS.length - 1 ? '그림이랑 똑같은 성이 됐어! 색은 달라도 괜찮아. 마음대로 꾸며도 되고, 다음 그림도 있어.' : '그림이랑 똑같은 성이 됐어! 이제 마음대로 꾸며 봐.', 'Just like the picture!') }
    else if (gotN > lastGot.current && !whole) { sfx.twinkle(); say(gotN === 1 ? '맞아! 그림 카드에서 그 조각이 진해졌어.' : `${gotN}개 맞았어! 그림 카드를 보고 다음 조각도 찾아봐.`, 'Yes!') }
    lastGot.current = gotN
  }, [gotN])
  // 동물 친구 집 본보기: 지금 같이 노는 동물 친구를 위해 짓는다 (차례마다 무엇을 놓는지 말해 준다)
  const friend = first.plan === 'pet' ? s.pets.find((p) => p.id === s.pet) ?? s.pets[0] : undefined, said = useRef(''), later = useRef(0)
  useEffect(() => () => clearTimeout(later.current), [])
  // 영어 모험 수 날(EN_COUNT)에서 놀러 오면: 마음대로 짓기에서 블록을 놓을 때마다 영어로 센다 (여섯이나 아홉까지)
  const arg = useGame((g) => g.arg) ?? '', cnt = EN_COUNT[arg], en = !!cnt && !plan, counted = useRef(0)
  const piece = plan ? undefined : EN_PIECE[arg], [placed, setPlaced] = useState<string[]>([])
  useEffect(() => { if (!en && !piece) return; const t = window.setTimeout(() => (piece ? say(piece.ko, piece.en) : say('영어 모험에서 배운 수! 블록을 놓을 때마다 영어로 세어 보자.', "Let's count in English!")), 2600); return () => clearTimeout(t) }, [])
  if (import.meta.env.DEV) (window as unknown as { enPiece: unknown }).enPiece = placed
  useEffect(() => {
    if (!plan) return
    if (step && step.k !== brush) { setColor(null) }
    if (!step && had.current && friend) {
      // 동물 친구 집: 다 지으면 그 친구에게 선물하고, 친구가 문으로 들어가 본다
      setYay((n) => n + 1); sfx.yay(); setBrush(null); keep(list, { pet: friend.id }); say(`${named(friend.name)}의 집이 다 됐어! ${named(friend.name)}가 들어가 볼까?`, 'A new home for you!')
      later.current = window.setTimeout(() => enter('gift'), 3200)
    }
    else if (!step && had.current) { setYay((n) => n + 1); sfx.yay(); say('우와! 다 지었어! 이제 들어가 볼까?', 'You did it!'); setBrush(null) }
    else if (step && friend && PET_SAY[step.k] && step.k !== said.current) { said.current = step.k; say(...PET_SAY[step.k](named(friend.name))) }
    else if (step && had.current === plan.blocks.length) say(`${SHAPES[step.k].name[0]}! 반짝이는 블록을 골라서 놓아 봐.`, `${SHAPES[step.k].name[1]}!`)
    had.current = todo.length
  }, [todo.length, step?.k])

  const paint = (k: string) => color ?? (step?.k === k ? step.c : SHAPES[k].c)
  const aim = (k: string, r: number, e: { clientX: number; clientY: number }, from = seen): Block | null => {
    const ray = rayAt(eye.current, e); if (!ray) return null
    const o = ray.ray.origin.toArray(), d = ray.ray.direction.toArray(), h = cast(from, o, d); if (!h) return null
    if (Math.max(Math.abs(h.p[0]), Math.abs(h.p[2])) > 9.5) return null
    // 안내 자리 가까이면 그 자리에 딱 붙는다
    if (step?.k === k) { let best: Block | null = null, m = 2.4; for (const p of rings) { const c = centre(p), u = (c[0] - o[0]) * d[0] + (c[1] + 0.5 - o[1]) * d[1] + (c[2] - o[2]) * d[2], x = Math.hypot(o[0] + d[0] * u - c[0], o[1] + d[1] * u - c[1] - 0.5, o[2] + d[2] * u - c[2]); if (x < m) { m = x; best = p } } if (best) return { ...best, c: paint(k) } }
    const at = dropAt(from === seen ? live.current : from, k, r, h)
    return at && { k, r, c: paint(k), ...at }
  }
  const add = (b: Block | null) => {
    if (!b) { say('여기는 자리가 없네. 옆에 놓아 볼까?', 'Try next to it.'); return }
    if (list.length >= MAX) { say('땅이 꽉 찼어! 새 나라에 또 지어 보자.', 'This land is full!'); return }
    pop.current = { b, t: 0 }; change([...list, b]); setSel(null); sfx.put()
    if (en && counted.current < cnt[0]) { const n = ++counted.current; sayEn(n < cnt[0] ? COUNT[n - 1] : COUNT[n - 1] + ' ' + cnt[1]); if (n === cnt[0]) { setYay((y) => y + 1); sfx.yay() } }
    if (piece?.items[b.k] && !placed.includes(b.k)) { const u = [...placed, b.k], last = u.length === Object.keys(piece.items).length; setPlaced(u); sayEn(last ? piece.items[b.k] + ' ' + piece.all : piece.items[b.k]); if (last) { setYay((y) => y + 1); sfx.yay() } }
    if (b.k === 'rainbow' || b.k === 'star' || b.k === 'gem' || b.k === 'crown') sfx.twinkle()
  }
  const choose = (b: Block | null) => { setSel(b); if (b) { sfx.pop(); say(SHAPES[b.k].name[0], SHAPES[b.k].name[1]) } }
  const pickAt = (e: { clientX: number; clientY: number }) => { const r = rayAt(eye.current, e); return r ? cast(seen, r.ray.origin.toArray(), r.ray.direction.toArray())?.b ?? null : null }
  const swap = (a: Block, b: Block) => { pop.current = { b, t: 0 }; change(list.map((x) => (x === a ? b : x))); setSel(b) }

  // 놓인 블록은 바로 끌어서 옮긴다. 끄는 동안 아래에 통이 나오고, 거기에 놓으면 블록이 빠진다 (되돌리기로 다시 온다)
  const held = useRef<Block | null>(null), bin = useRef<HTMLDivElement>(null), told = useRef(false), fresh = useRef(false), [drag, setDrag] = useState(false), [over, setOver] = useState(false)
  const inBin = (e: { clientX: number; clientY: number }) => { const r = bin.current?.getBoundingClientRect(); return !!r && e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14 }
  const touch = mode !== 'build' ? { onTap: (e: { clientX: number; clientY: number }) => { const r = rayAt(eye.current, e); if (r) guide.current?.tap(r) } } : {
    onTap: (e: { clientX: number; clientY: number }) => {
      if (brush && !hand) return add(aim(brush, turn.current, e))
      const b = pickAt(e); if (!b && !list.length) say('아래에서 블록을 골라 끌어다 놓아 봐!', 'Drag a block!'); choose(b === sel ? null : b)
    },
    onHold: (e: { clientX: number; clientY: number }) => { const b = pickAt(e); if (b) { choose(b); setHand(true) } },
    // 블록을 고른 채 땅을 누르면 놓일 자리가 바로 보이고, 누른 채 움직이면 따라온다. 손을 떼면 놓인다 (땅 밖 하늘을 끌면 돌려 본다)
    onGrab: (e: { clientX: number; clientY: number }) => {
      if ((held.current = pickAt(e))) return true
      const at = brush && !hand ? aim(brush, turn.current, e) : null
      if (at) { fresh.current = true; setGhost(at) }
      return !!at
    },
    onDrag: (e: { clientX: number; clientY: number }) => {
      if (fresh.current) { const at = brush && aim(brush, turn.current, e); if (at) setGhost(at); return }
      const b = held.current; if (!b) return
      if (!drag) { setDrag(true); if (sel !== b) setSel(b); sfx.pop(); if (!told.current) { told.current = true; say('옮길 곳에 놓아 봐. 아래 통에 넣으면 쏙 빠져!', 'Move it, or put it in the bin!') } }
      const o = inBin(e), at = o ? null : aim(b.k, b.r, { clientX: e.clientX, clientY: e.clientY - 20 }, list.filter((x) => x !== b)); setOver(o); setGhost((was) => (o ? null : at ? { ...at, c: b.c } : was ?? b))
    },
    onLet: (e: { clientX: number; clientY: number } | null) => {
      const b = held.current; held.current = null
      if (fresh.current) { fresh.current = false; if (e) add(ghost); setGhost(null); return }
      if (e && b) { if (inBin(e)) { change(list.filter((x) => x !== b)); setSel(null); sfx.pop(); say('쏙 뺐어!', 'Out it goes!') } else if (ghost) { swap(b, { ...ghost, c: b.c }); sfx.put() } }
      setGhost(null); setDrag(false); setOver(false)
    },
  }
  const spin = () => {
    if (!sel) return
    const r = (sel.r + 1) % 4, [x, , z] = centre(sel), rest = list.filter((b) => b !== sel), at = settle(rest, sel.k, r, x, sel.y, z)
    turn.current = r
    if (at) { swap(sel, { ...sel, ...at, r }); sfx.whee() }
  }
  const copy = () => {
    if (!sel || list.length >= MAX) return
    const [x, , z] = centre(sel), [w, d] = foot(sel.k, sel.r)
    for (const [dx, dz] of [[w, 0], [-w, 0], [0, d], [0, -d]]) { const at = settle(list, sel.k, sel.r, x + dx, sel.y, z + dz); if (at && Math.abs(at.y - sel.y) < 0.01 && (at.x !== sel.x || at.z !== sel.z)) { const b = { ...sel, ...at }; pop.current = { b, t: 0 }; change([...list, b]); setSel(b); sfx.pop(); return } }
    const at = settle(list, sel.k, sel.r, x, top(sel), z); if (at) { const b = { ...sel, ...at }; pop.current = { b, t: 0 }; change([...list, b]); setSel(b); sfx.pop() }
  }
  const snap = async () => {
    const b = await eye.current?.shot(900); if (!b) return
    sfx.snap(); setFlash((n) => n + 1); await keepPhoto('build', b, born.current.id); setShot(URL.createObjectURL(b)); say('찰칵! 사진첩에 넣어 둘게.', 'Say cheese!'); award('photo')
  }
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot) }, [shot])
  const enter = (how: 'play' | 'gift') => {
    setSel(null); setGhost(null); setPeek(false); setMode(how); view.current = { ...view.current, dist: 9, pitch: 0.5, yaw: 0.35, min: 5, max: 20, lo: 0.25, hi: 1.2, roam: 0 }
    if (how === 'play') sayName(born.current, '여기는', '내가 지은 곳에 들어왔어! 가고 싶은 곳을 눌러 봐.', "Let's look around!")
    setTimeout(() => award(how === 'gift' ? 'home' : 'explore'), how === 'gift' ? 7000 : 5000)
  }
  // ---- 바람 불기 (B03): 탑이 높고 가늘수록 많이 흔들린다 (넘어지지 않는다). 두 번째 누르면 센 바람. 바람개비·풍차·깃발이 빨리 돈다
  const [blowing, setBlowing] = useState(false), gust = useRef(0), blowT = useRef(0)
  useEffect(() => () => { clearTimeout(blowT.current); windy.until = 0 }, [])
  const blow = () => {
    if (!list.length) return
    const strong = blowing && gust.current === 1, tall = Math.max(...list.map((b) => top(b))), low = list.filter((b) => b.y < 0.01)
    const span = (f: (b: Block) => [number, number]) => { if (!low.length) return 1; const r = low.map(f); return Math.max(...r.map((x) => x[1])) - Math.min(...r.map((x) => x[0])) }
    const wide = Math.max(1, Math.min(span((b) => [b.x, b.x + foot(b.k, b.r)[0]]), span((b) => [b.z, b.z + foot(b.k, b.r)[1]]))), ratio = tall / wide
    gust.current = strong ? 2 : 1; windy.amp = Math.min(0.09, Math.max(0.004, (ratio - 0.8) * 0.012) * gust.current); windy.until = performance.now() + 4200
    setBlowing(true); clearTimeout(blowT.current); blowT.current = window.setTimeout(() => { setBlowing(false); gust.current = 0 }, 4200); sfx.whee()
    const spin = list.some((b) => b.k === 'pinwheel' || b.k === 'mill' || b.k === 'flag')
    if (ratio >= 3) say(`${strong ? '쌩쌩! 센 바람이야! ' : '휘이잉! '}흔들흔들! 높고 가는 탑은 바람에 많이 흔들려. 아래를 넓게 하면 더 튼튼해!`, 'Whoosh! It wobbles!')
    else say(`${strong ? '쌩쌩! 센 바람에도 ' : '휘이잉! '}끄떡없어! 튼튼해!${spin ? ' 바람개비가 빙글빙글 돌아!' : ' 꼭대기에 바람개비를 달아 볼까?'}`, spin ? 'Spin, spin!' : 'So strong!')
  }
  // ---- 개울 건너기 (B02): 다리를 놓고 '건너 보기'를 누르면 동물 친구가 건너편 꽃까지 걸어간다. 물에는 들어가지 않고, 길이 없으면 물가에서 멈춘다
  const river = first.plan === 'river', walker = s.pets.find((p) => p.id === s.pet) ?? s.pets[0]
  const [cross, setCross] = useState<{ path: V3[]; ok: boolean; k: number } | null>(null), [crossing, setCrossing] = useState(false), crossed = useRef(false)
  const tryCross = () => {
    if (crossing || !walker) return
    const cells = walkable(list), wet = new Set<number>()
    for (const b of list) if (b.k === 'pond') { const [w, d] = foot(b.k, b.r); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) wet.add((b.z + j) * N + b.x + i) }
    // 물 칸의 바닥(땅 높이)은 디딜 수 없다. 다리·판 위(더 높은 바닥)만 디딘다
    wet.forEach((k) => { cells[k].floors = cells[k].floors.filter((y) => y > 0.3) })
    const all = reach(cells, START), far = all.filter((x) => x.j <= 4), d = (x: Spot) => Math.hypot(x.i - 8, x.j - 3)
    const goal = far.length ? far.reduce((m, x) => (d(x) < d(m) ? x : m)) : all.reduce((m, x) => (x.j < m.j ? x : m), all[0])
    setCross({ path: route(goal).map(at3), ok: far.length > 0, k: Date.now() }); setCrossing(true); setSel(null); setBrush(null); sfx.pop(); say(`${named(walker.name)}, 건너 볼까? 영차영차!`, "Let's go!")
  }
  const crossDone = (ok: boolean) => {
    setCrossing(false)
    if (ok) { sfx.yay(); setYay((n) => n + 1); say(`건넜다! ${named(walker!.name)}가 꽃을 만났어! 킁킁, 좋은 냄새!`, 'We made it!'); if (!crossed.current) { crossed.current = true; award('explore') } }
    // 물 위에 판을 놓았는데 모자랐으면 길이 이야기를 한다 (나무라지 않고 다음 생각만)
    else if (list.some((b) => b.k.startsWith('plank') && b.z <= 7 && b.z + foot(b.k, b.r)[1] - 1 >= 6)) { sfx.tap(); say('어? 판이 조금 짧아서 물이 남았어. 더 긴 판을 놓아 볼까?', 'A longer plank?') }
    else { sfx.tap(); say('어? 물 앞에서 멈췄어. 건너갈 다리가 있으면 좋겠다!', 'I need a bridge!') }
  }
  // ---- 마을 길 잇기 (B05): 길 돌(납작한 판·다리도 된다) 위로만 걷는다. 먼저 꽃밭, 닿으면 다음은 분수. 길이 끊기면 끝에서 멈추고 더 이어 달라고 한다
  const town = first.plan === 'town', [goal, setGoal] = useState(0), walkTo = useRef(0)
  const tryWalk = () => {
    if (crossing || !walker) return
    const cells = walkable(list); cells.forEach((c) => { c.floors = [] })
    for (const b of list) if (ROADS.includes(b.k)) { const [w, d] = foot(b.k, b.r); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) cells[(b.z + j) * N + b.x + i].floors.push(top(b)) }
    cells[TOWN_START.j * N + TOWN_START.i].floors = [0]
    const g = TOWN_GOALS[goal], all = reach(cells, TOWN_START), near = all.filter((x) => Math.abs(x.i + 0.5 - g.c[0]) <= g.r && Math.abs(x.j + 0.5 - g.c[1]) <= g.r), d = (x: Spot) => Math.hypot(x.i + 0.5 - g.c[0], x.j + 0.5 - g.c[1]) + x.n! * 1e-3
    const end = (near.length ? near : all).reduce((m, x) => (d(x) < d(m) ? x : m))
    walkTo.current = goal; setCross({ path: route(end).map(at3), ok: near.length > 0, k: Date.now() }); setCrossing(true); setSel(null); sfx.pop() // 고른 길 돌은 그대로 둔다: 걸어 본 뒤 바로 이어 놓게
    say(`${named(walker.name)}, ${g.ko}까지 걸어 볼까?`, "Let's walk!")
  }
  const walkDone = (ok: boolean) => {
    setCrossing(false)
    if (!ok) { sfx.tap(); return say(all0() ? '어? 길이 없어서 집 앞에 있어. 집 옆에 길 돌을 놓아 볼까?' : '길이 여기서 끝났네! 길 돌을 더 놓아서 이어 줄래?', 'More path, please!') }
    sfx.yay(); setYay((n) => n + 1); if (!crossed.current) { crossed.current = true; award('explore') }
    if (walkTo.current === 0) { setGoal(1); say(`꽃밭에 왔다! 킁킁, 좋은 냄새! 이번엔 분수까지 길을 이어 줄래? 집에서 가는 새 길이어도 좋아.`, 'We made it! Now to the fountain!') }
    else say(`분수에 왔다! 시원해! ${named(walker!.name)}가 마을 길을 좋아해!`, 'Splash! I love this path!')
  }
  /** 걸어 보기에서 한 칸도 못 갔나 */
  const all0 = () => (cross?.path.length ?? 0) <= 1
  if (import.meta.env.DEV) (window as unknown as { cross: unknown }).cross = { crossing, ok: cross?.ok ?? null, path: cross?.path ?? [], goal }
  const leave = () => { setMode('build'); view.current = { ...view.current, dist: 25, pitch: 0.78, at: [0, 0.5, 0], min: 8, max: 40, lo: 0.2, hi: 1.45, roam: 8 }; say('더 지어 볼까?', 'Keep building!') }
  useEffect(() => { if (play) enter('play') }, [])

  const doll = s.dolls.find((d) => d.id === s.doll) ?? s.dolls[0], home = s.pets.find((p) => p.id === born.current.pet), pets = s.pets.filter((p) => p !== home), pet = pets.find((p) => p.id === s.pet) ?? pets[0]
  const groups: [string, string[]][] = look ? [[look.blocks[0].k, [...new Set(look.blocks.map((b) => b.k))]], ...GROUPS] : plan && step ? [[step.k, [...new Set(plan.blocks.map((b) => b.k))]]] : [[river ? 'bridge' : town ? 'road' : t.icon, river ? RIVER_FIRST : town ? TOWN_FIRST : piece ? [...Object.keys(piece.items), ...t.first.filter((k) => !piece.items[k])] : t.first], ...GROUPS], cards = (groups[tab + 1] ?? groups[0])[1]
  const choosing = (k: string) => { setHand(false); setSel(null); turn.current = 0; setBrush(k); say(SHAPES[k].name[0], SHAPES[k].name[1]) }

  return <div className={`room kingdom ${mode !== 'build' ? 'full' : ''}`}>
    <div className="stage">
      <Touch view={view} eye={eye} {...touch}>
        <Stage3D fov={32} at={[12, 18, 20]}><Rig view={view} eye={eye} speed={mode === 'build' ? 7 : 4.5} /><Light size={mode === 'build' ? 15 : 15} warm={t.light} /><Land theme={first.theme} grid={mode === 'build'} />
          {mode === 'build' ? <><Sway><Blocks list={drag && sel ? seen.filter((b) => b !== sel) : seen} pop={pop} /></Sway>{rings.map((b, i) => <Ghost key={i} b={b} c={step.c} beat />)}{(river || town) && walker && <Crosser pet={walker} from={town ? TOWN_START3 : START3} go={cross} done={town ? walkDone : crossDone} />}{ghost && <Ghost b={ghost} c={ghost.c} strong solid={drag} />}{(ghost ?? sel) && <Pick b={(ghost ?? sel)!} />}</>
            : <Explore build={born.current} doll={doll} pet={pet} home={home} gift={mode === 'gift'} view={view} guide={guide} />}
        </Stage3D>
      </Touch>
      {mode === 'build' ? <>
        <div className="side left low"><Btn label="되돌리기" className={steps ? '' : 'off'} onTap={undo}><UndoIcon /></Btn>{redos > 0 && <Btn label="다시 하기" onTap={redo}><span className="flipx"><UndoIcon /></span></Btn>}{!sel && <Btn label="블록 고르기" on={hand} onTap={() => { setHand(!hand); setSel(null); if (!hand) say('옮기거나 바꾸고 싶은 블록을 눌러 봐.', 'Pick a block.') }}><HandIcon /></Btn>}</div>
        {drag ? <div ref={bin} className={`blockbin ${over ? 'on' : ''}`}><TrashIcon /></div> : sel ? <div className="foot clearl"><Btn label="돌리기" onTap={spin}><TurnIcon /></Btn><Btn label="하나 더" onTap={copy}><CopyIcon /></Btn><Btn label="치우기" onTap={() => { change(list.filter((b) => b !== sel)); setSel(null) }}><TrashIcon /></Btn><Btn label="다 했어요" className="go" onTap={() => { setSel(null); setHand(false) }}><CheckIcon /></Btn></div>
          : list.length > 0 && <div className="foot right"><Btn label="지붕 열어 보기" on={peek} onTap={() => setPeek(!peek)}><PeekIcon /></Btn>{river && <Btn label="건너 보기" className={`go ${crossing ? 'on' : 'call'}`} onTap={tryCross}><PawIcon /></Btn>}{town && <Btn label="걸어 보기" className={`go ${crossing ? 'on' : 'call'}`} onTap={tryWalk}><PawIcon /></Btn>}{whole && lookN < LOOKS.length - 1 && <Btn label="다음 그림" className="go call" onTap={() => next(lookN + 1)}><NextIcon /></Btn>}<Btn label="바람 불기" className={blowing ? 'on' : ''} onTap={blow}><WindIcon /></Btn><Btn label="동물에게 선물하기" onTap={() => { setAsk(true); say('누구에게 이 집을 선물할까?', 'Who is it for?') }}><GiftIcon /></Btn><Btn label="들어가서 놀기" className={`go big ${plan && step ? '' : 'call'}`} onTap={() => enter('play')}><DoorIcon /></Btn></div>}
      </> : <>
        <div className="foot right"><Btn label="다른 인형" className="face" onTap={() => { const i = s.dolls.indexOf(doll), d = s.dolls[(i + 1) % s.dolls.length]; edit((g) => { g.doll = d.id }); sayName(d, '', d.name || '안녕!') }}><DollSvg d={doll} box={faceBox} /></Btn><Btn label="다른 동물" onTap={() => { const p = pets[(pets.indexOf(pet) + 1) % pets.length]; edit((g) => { g.pet = p.id }); say(`${named(p.name)}도 같이 놀자!`) }}><PetFace id={pet.id} /></Btn><Btn label="사진 찍기" className="snap" onTap={snap}><CameraIcon /></Btn></div>
      </>}
      {mode === 'build' && look && <LookCard want={look.blocks} got={got} />}
      {flash > 0 && <div className="flash" key={flash} />}
      {shot && <div className="shot"><img src={shot} alt="내가 찍은 사진" /><Btn label="좋아요" className="go" onTap={() => setShot(null)}><CheckIcon /></Btn></div>}
    </div>
    <RoomBar back={mode !== 'build' ? leave : back} />
    {mode === 'build' && <div className="tray">
      <div className="tabs">{groups.map(([k], i) => <Btn key={k + i} label={i ? GROUP_NAMES[i - 1] : look ? '그림 속 블록' : plan && step ? '본보기 블록' : t.name[0]} on={tab === i - 1} onTap={() => { setTab(i - 1); say(i ? GROUP_NAMES[i - 1] : t.name[0]) }}><One k={k} /></Btn>)}</div>
      <div className="cards" key={tab}>{cards.map((k) => <DragCard key={k} className={(step?.k === k && brush !== k) || (piece?.items[k] && !placed.includes(k)) ? 'want' : ''} label={SHAPES[k].name[0]} on={brush === k && !hand} art={<One k={k} c={color ?? (step?.k === k ? step.c : undefined)} />} onTap={() => { sfx.tap(); choosing(k) }} onMove={(e) => { if (brush !== k) { setBrush(k); turn.current = 0; setHand(false) } setGhost(e && aim(k, 0, e)) }} onDrop={(e) => { setHand(false); add(aim(k, 0, e)) }} />)}</div>
      <div className="dots">{Object.keys(COLORS).map((c) => <button key={c} className={`dot ${(sel ? sel.c : color) === c ? 'on' : ''}`} aria-label={COLOR_NAMES[c][0]} style={{ background: COLORS[c] }} onClick={() => { sfx.tap(); say(...COLOR_NAMES[c]); setColor(c); if (sel) swap(sel, { ...sel, c }) }} />)}</div>
    </div>}
    {ask && <div className="sheet" onClick={() => setAsk(false)}><div className="faces">{s.pets.map((p) => <button key={p.id} className={`card ${born.current.pet === p.id ? 'on' : ''}`} aria-label={p.name + '에게 선물'} onClick={() => { setAsk(false); keep(list, { pet: p.id }); sfx.yay(); say(`${named(p.name)}에게 집을 선물했어! 정말 좋아해!`, `A new home for you!`); setYay((n) => n + 1); enter('gift') }}><PetFace id={p.id} /></button>)}</div></div>}
    <Confetti k={yay} />
  </div>
}
/** 개울 건너기: 친구가 서 있는 곳(가까운 물가)과 처음 상자 칸 (다리가 될 블록을 먼저) */
const START: Spot = { i: 8, j: 12, y: 0 }, START3 = at3(START), RIVER_FIRST = ['plank1', 'plank3', 'plank5', 'bridge', 'slab', 'pillar', 'cube', 'stairs', 'floor', 'box']
/** 마을 길 잇기: 버섯 집 옆 출발 칸, 길로 치는 블록, 가는 곳(가운데 칸 자리와 그 둘레 몇 칸 안이면 닿은 것) */
const TOWN_START: Spot = { i: 4, j: 13, y: 0 }, TOWN_START3 = at3(TOWN_START), ROADS = ['road', 'slab', 'floor', 'bridge', 'cookie', 'plank1', 'plank3', 'plank5'], TOWN_FIRST = ['road', 'slab', 'floor', 'bridge', 'fence', 'flower', 'tree', 'lamp']
const TOWN_GOALS: { c: [number, number]; r: number; ko: string }[] = [{ c: [13, 3], r: 2.6, ko: '꽃밭' }, { c: [2, 4], r: 2.6, ko: '분수' }]
/** 개울을 건너는 동물 친구: 길(path)을 따라 걷고, 다 가면 done(건넜나) */
function Crosser({ pet, from, go, done }: { pet: Pet; from: V3; go: { path: V3[]; ok: boolean; k: number } | null; done: (ok: boolean) => void }) {
  const m = useRef(new Mover(from)), act = useRef(newAct('sit')), g = useRef<Group>(null), fin = useRef(done), on = useRef(false)
  fin.current = done
  useEffect(() => {
    if (!go) return
    m.current.put(from); const rest = go.path.slice(1)
    if (!rest.length) { fin.current(go.ok); return }
    m.current.go(rest); on.current = true; act.current.pose = 'walk'
  }, [go?.k])
  useFrame((_, dt) => {
    const mv = m.current
    if (on.current && mv.step(Math.min(dt, 0.05), 2.4)) { on.current = false; act.current.pose = go?.ok ? 'happy' : 'sit'; fin.current(!!go?.ok) }
    const o = g.current; if (!o) return
    o.position.set(...mv.p); o.rotation.y = mv.moving ? mv.yaw : go?.ok && !on.current ? Math.PI : 0
  })
  return <group ref={g}><PetModel kind={pet.id} act={act} wear={pet.wear} size={0.9} /></group>
}
const PawIcon = () => <svg viewBox="0 0 64 64"><ellipse cx="32" cy="42" rx="13" ry="11" fill="#fff" /><circle cx="17" cy="27" r="6" fill="#fff" /><circle cx="27" cy="18" r="6" fill="#fff" /><circle cx="38" cy="18" r="6" fill="#fff" /><circle cx="48" cy="27" r="6" fill="#fff" /></svg>
/** 바람 불기 단추: 바람 줄기 셋 */
const WindIcon = () => <svg viewBox="0 0 64 64"><path d="M8 24h30a7 7 0 1 0-7-7M8 34h40a7 7 0 1 1-7 7M8 44h20" stroke="#8fcdf4" strokeWidth="6" fill="none" strokeLinecap="round" /></svg>
const DoorIcon = () => <svg viewBox="0 0 64 64"><path d="M12 57V26C12 -1 52 -1 52 26V57Z" fill="#fff" /><path d="M19 57V27C19 8 45 8 45 27V57Z" fill="#ffd9bd" /><circle cx="39" cy="36" r="3.500" fill="#ff9db5" /></svg>

