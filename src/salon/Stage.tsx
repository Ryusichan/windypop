// 드레스 살롱 '옷 공방 놀이'의 '나만의 무대 감독' (기획 A06).
// 내가 꾸민 옷 하나를 고르고, 장면마다 무대·불빛·몸짓을 차례로 정한다. '액션!'을 누르면 정한 차례대로 공연한다.
// 첫 판은 장면 하나, 다음 판은 장면 셋을 잇는다. 장면마다 사진을 한 장씩 찍어 사진첩에 둔다 (저장을 묻지 않는다).
// 인기투표·점수 없이 친구들이 박수만 친다. 무엇을 골라도 공연이 된다.
import { useEffect, useRef, useState } from 'react'
import { keepPhoto, useGame } from '../core/store'
import type { Look } from '../core/types'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { Btn, CheckIcon, Confetti, NextIcon, RoomBar } from '../core/ui'
import { svgImage } from '../doll/paper'
import { EVENTS, Figure, fresh, paintLook } from './Salon'
import { Scene, type SceneId } from './scenes'
import girlHi from '../english/scene/friend-hello.webp'

type Bg = 'concert' | 'fairy' | 'ball'
type Light = 'sun' | 'moon' | 'pink' | 'rainbow'
type Pose = 'wave' | 'spin' | 'jump' | 'bow'
type Cut = { bg?: Bg; light?: Light; pose?: Pose }
const BGS: Record<Bg, [string, string]> = { concert: ['반짝 콘서트 무대', 'Concert stage'], fairy: ['요정 숲 무대', 'Fairy forest'], ball: ['무도회장 무대', 'Ballroom'] }
const LIGHTS: Record<Light, [string, string]> = { sun: ['햇살', 'Sunshine'], moon: ['달빛', 'Moonlight'], pink: ['분홍 불빛', 'Pink light'], rainbow: ['무지개 불빛', 'Rainbow light'] }
const POSES: Record<Pose, [string, string]> = { wave: ['손 흔들기', 'Wave'], spin: ['빙글 돌기', 'Spin'], jump: ['폴짝 뛰기', 'Jump'], bow: ['인사하기', 'Bow'] }
const STEPS = ['bg', 'light', 'pose'] as const
type Step = (typeof STEPS)[number]
const ASK: Record<Step, [string, string]> = { bg: ['어떤 무대로 할까?', 'Which stage?'], light: ['불빛은 무엇으로 할까?', 'Which light?'], pose: ['어떤 몸짓을 할까?', 'Which move?'] }
const SCENE_MS = 3200

/** 불빛: 화면(SVG)과 사진(캔버스)이 같은 색·섞는 방법을 쓴다 */
const TINT: Record<Light, { c: string | string[]; mode: 'soft-light' | 'multiply'; a: number }> = {
  sun: { c: '#ffc94d', mode: 'soft-light', a: 0.75 },
  moon: { c: '#3d4fa0', mode: 'multiply', a: 0.5 },
  pink: { c: '#ff7fbf', mode: 'soft-light', a: 0.85 },
  rainbow: { c: ['#ff7a7a', '#ffd166', '#8ad18a', '#7cc6ff', '#c9a2f0'], mode: 'soft-light', a: 0.85 },
}
/** 사진에 담을 몸짓 한 순간 (사람 발밑 500,1250 을 중심으로) */
const STILL: Record<Pose, (g: CanvasRenderingContext2D) => void> = {
  wave: (g) => g.rotate(-0.07), spin: (g) => g.scale(-1, 1), jump: (g) => g.translate(0, -90), bow: (g) => { g.rotate(0.1); g.scale(1, 0.95) },
}

export default function Stage({ back }: { back: () => void }) {
  const looks = useGame((g) => g.s.salon.looks)
  // 내가 옷을 입혀 둔 손님만. 아직 없으면 초대장 손님 셋이 처음 옷을 입고 나온다
  const mine = Object.entries(looks).filter(([, l]) => l.d).map(([k, l]) => ({ k, l }))
  const outfits = mine.length ? mine.slice(0, 6) : EVENTS.slice(2).map((e) => ({ k: e.id, l: { ...fresh(e.g), d: e.dresses[0] } }))
  const [look, setLook] = useState<Look | null>(null), [round, setRound] = useState(0)
  useEffect(() => { say('나만의 무대 감독! 무대에 설 옷을 골라 줘.', 'Be the stage director! Pick an outfit.') }, [])
  if (!look) return <div className="stg">
    <RoomBar back={back} />
    <div className="stg-outfits">
      {outfits.map(({ k, l }) => { const ev = EVENTS.find((e) => e.id === k)
        return <button key={k} type="button" className="card stg-outfit" aria-label={ev ? ev.name[0] + ' 옷' : '내가 꾸민 옷'} onClick={() => { sfx.wear(); setLook(l); say('좋아! 첫 장면을 만들자. ' + ASK.bg[0], "Let's make the first scene!") }}>
          <svg viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMax meet"><ellipse cx="500" cy="1250" rx="300" ry="40" fill="#e9c9a0" /><Figure look={l} /></svg>
        </button> })}
    </div>
  </div>
  return <Board key={round} look={look} n={round === 0 ? 1 : 3} back={back} more={() => { setRound((r) => r + 1); say('이번에는 장면 세 개를 이어 보자! ' + ASK.bg[0], "Let's link three scenes!") }} />
}

function Board({ look, n, back, more }: { look: Look; n: number; back: () => void; more: () => void }) {
  const [cuts, setCuts] = useState<Cut[]>(() => Array.from({ length: n }, () => ({}))), [at, setAt] = useState(0)
  const [phase, setPhase] = useState<'make' | 'play' | 'done'>('make'), [playing, setPlaying] = useState(0), [shots, setShots] = useState<string[]>([])
  const timers = useRef<number[]>([]), cutsRef = useRef(cuts); cutsRef.current = cuts
  const cut = cuts[at] ?? {}, step: Step | null = STEPS.find((s) => !cut[s]) ?? null
  const ready = cuts.every((c) => c.bg && c.light && c.pose)
  useEffect(() => () => { timers.current.forEach(clearTimeout); shots.forEach((u) => URL.revokeObjectURL(u)) }, [])
  useEffect(() => { if (import.meta.env.DEV) (window as unknown as { stage: unknown }).stage = { n, at, step, phase, playing, cuts, shots: shots.length, ready } })

  const choose = (s: Step, v: string) => {
    sfx.pick()
    const next = cuts.map((c, i) => (i === at ? { ...c, [s]: v } : c))
    setCuts(next)
    const name = s === 'bg' ? BGS[v as Bg] : s === 'light' ? LIGHTS[v as Light] : POSES[v as Pose]
    const rest = STEPS.find((x) => !next[at][x])
    if (rest) { say(`${name[0]}! ${ASK[rest][0]}`, name[1]); return }
    const open = next.findIndex((c) => !(c.bg && c.light && c.pose))
    if (open >= 0) { sfx.ding(); setAt(open); say(`${name[0]}! 장면 하나 완성! 다음 장면은 ${ASK.bg[0]}`, 'Next scene!') }
    else { sfx.twinkle(); say(`${name[0]}! 다 됐어! 액션 단추를 눌러 봐!`, 'Ready! Press action!') }
  }
  const pickSlot = (i: number) => {
    if (phase !== 'make') return
    sfx.tap(); setAt(i)
    const c = cuts[i]
    if (c.bg && c.light && c.pose) { setCuts(cuts.map((x, j) => (j === i ? {} : x))); say(`이 장면을 다시 만들자! ${ASK.bg[0]}`, 'Remake this scene!') }
    else say(ASK[STEPS.find((s) => !c[s])!][0], 'Choose!')
  }
  const snap = async (c: Cut) => {
    const W = 900, H = 1170, cv = document.createElement('canvas'); cv.width = W; cv.height = H
    const g = cv.getContext('2d')!, k = W / 1000
    g.drawImage(await svgImage(<Scene k={c.bg as SceneId} />, '0 0 1000 1300', W, H), 0, 0, W, H)
    g.fillStyle = '#fff6'; g.beginPath(); g.ellipse(500 * k, 1250 * k, 330 * k, 60 * k, 0, 0, Math.PI * 2); g.fill()
    g.save()
    g.translate(500 * k, 1262 * k); g.scale(0.8, 0.8); g.translate(-500 * k, -1262 * k)
    g.translate(500 * k, 1250 * k); STILL[c.pose!](g); g.translate(-500 * k, -1250 * k)
    await paintLook(g, look, W, H)
    g.restore()
    const t = TINT[c.light!]; g.save(); g.globalCompositeOperation = t.mode; g.globalAlpha = t.a
    if (Array.isArray(t.c)) { const gr = g.createLinearGradient(0, 0, W, 0); t.c.forEach((x, i) => gr.addColorStop(i / (t.c.length - 1), x)); g.fillStyle = gr } else g.fillStyle = t.c
    g.fillRect(0, 0, W, H); g.restore()
    const b = await new Promise<Blob | null>((ok) => cv.toBlob(ok, 'image/jpeg', 0.86))
    if (b) { await keepPhoto('salon', b, 'stage'); setShots((s) => [...s, URL.createObjectURL(b)]) }
  }
  const action = (photo = true) => {
    if (!ready || phase === 'play') return
    timers.current.forEach(clearTimeout); timers.current = []
    if (photo) { shots.forEach((u) => URL.revokeObjectURL(u)); setShots([]) }
    setPhase('play'); setPlaying(0); sfx.snap(); say('레디, 액션!', 'Ready, action!')
    const list = cutsRef.current
    list.forEach((c, i) => {
      timers.current.push(window.setTimeout(() => {
        setPlaying(i)
        if (i > 0) sfx.swish()
        if (c.pose === 'jump') sfx.boing(); else if (c.pose === 'spin') sfx.whee(); else sfx.twinkle()
        if (photo) void snap(c).catch(() => { /* 사진이 안 찍혀도 공연은 이어 간다 */ })
      }, 300 + i * SCENE_MS))
    })
    timers.current.push(window.setTimeout(() => {
      setPhase('done'); sfx.clap(); sfx.yay()
      say(list.length > 1 ? '와, 멋진 공연이었어! 친구들이 박수를 쳐. 장면 사진을 사진첩에 넣어 뒀어.' : '와, 멋진 공연이었어! 친구들이 박수를 쳐. 사진을 사진첩에 넣어 뒀어.', 'What a great show!')
    }, 300 + list.length * SCENE_MS))
  }

  const show = phase === 'make' ? cut : cuts[playing]
  return <div className={`stg ${phase}`}>
    <RoomBar back={back} />
    <div className="stg-stage" aria-label="무대">
      <svg viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMax slice">
        {show.bg ? <g key={show.bg + playing} className="stg-fade"><Scene k={show.bg} /></g> : <rect width="1000" height="1300" fill="#5a3a5e" />}
        <ellipse cx="500" cy="1250" rx="330" ry="60" fill="#fff" opacity=".4" />
        <g transform="translate(500 1262) scale(.8) translate(-500 -1262)">
          <g key={(show.pose ?? 'none') + playing + phase} className={`stg-pose ${show.pose ?? ''}`} style={{ transformOrigin: '500px 1250px' }}><Figure look={look} /></g>
        </g>
        {show.light && <Tint l={show.light} />}
      </svg>
      <i className="stg-curtain l" /><i className="stg-curtain r" /><i className="stg-valance" />
      {phase === 'play' && cuts.length > 1 && <span className="stg-no" key={playing}>{Array.from({ length: cuts.length }, (_, i) => <b key={i} className={i <= playing ? 'on' : ''} />)}</span>}
    </div>
    {phase === 'make' && <>
      <div className="stg-slots">
        {cuts.map((c, i) => <button key={i} type="button" className={`card stg-slot ${i === at ? 'now' : ''} ${c.bg && c.light && c.pose ? 'full' : ''}`} aria-label={`장면 ${i + 1}`} onClick={() => pickSlot(i)}>
          <svg viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMid slice">{c.bg ? <Scene k={c.bg} /> : <rect width="1000" height="1300" fill="#efe1ef" />}{c.light && <Tint l={c.light} />}{c.pose && <g transform="translate(500 1262) scale(.8) translate(-500 -1262)"><Figure look={look} /></g>}</svg>
          <span className="stg-dots">{STEPS.map((s) => <i key={s} className={c[s] ? 'on' : ''} />)}</span>
        </button>)}
      </div>
      {step && <div className="stg-pick" data-step={step}>
        <div className="stg-steps">{STEPS.map((s) => <i key={s} className={s === step ? 'now' : cut[s] ? 'on' : ''}><StepIcon s={s} /></i>)}</div>
        <div className="stg-choices">
          {step === 'bg' && (Object.keys(BGS) as Bg[]).map((b) => <button key={b} type="button" className="card stg-choice bg" aria-label={BGS[b][0]} onClick={() => choose('bg', b)}><svg viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMid slice"><Scene k={b} /></svg></button>)}
          {step === 'light' && (Object.keys(LIGHTS) as Light[]).map((l) => <button key={l} type="button" className="card stg-choice" aria-label={LIGHTS[l][0]} onClick={() => choose('light', l)}><LightIcon l={l} /></button>)}
          {step === 'pose' && (Object.keys(POSES) as Pose[]).map((p) => <button key={p} type="button" className="card stg-choice" aria-label={POSES[p][0]} onClick={() => choose('pose', p)}><PoseIcon p={p} /></button>)}
        </div>
      </div>}
      {ready && <div className="stg-go"><Btn label="액션" className="go big stg-pulse" onTap={() => action()}><ClapIcon /></Btn></div>}
    </>}
    {phase === 'done' && <>
      <Confetti k={1} />
      <img className="stg-friend" src={girlHi} alt="" draggable={false} />
      <div className="stg-shots">{shots.map((u, i) => <img key={i} src={u} alt={`장면 사진 ${i + 1}`} />)}</div>
      <div className="stg-end">
        <Btn label="다시 보기" onTap={() => action(false)}><ReplayIcon /></Btn>
        {n === 1 ? <Btn label="장면 세 개 잇기" className="go big" onTap={() => { sfx.pop(); more() }}><NextIcon /></Btn>
          : <Btn label="다 했어요" className="go big" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>}
      </div>
    </>}
  </div>
}

function Tint({ l }: { l: Light }) {
  const t = TINT[l]
  return <g style={{ mixBlendMode: t.mode, pointerEvents: 'none' }} opacity={t.a}>
    {Array.isArray(t.c) ? <><defs><linearGradient id="stgrb">{t.c.map((c, i) => <stop key={i} offset={i / (t.c.length - 1)} stopColor={c} />)}</linearGradient></defs><rect width="1000" height="1300" fill="url(#stgrb)" /></> : <rect width="1000" height="1300" fill={t.c} />}
  </g>
}

// ---------------------------------------------------------------- 그림 단추
const StepIcon = ({ s }: { s: Step }) => <svg viewBox="0 0 40 40">{s === 'bg' ? <><rect x="5" y="8" width="30" height="24" rx="4" fill="#9b6fd0" /><path d="M5 10q8 6 0 20M35 10q-8 6 0 20" fill="#e2546b" /></> : s === 'light' ? <><circle cx="20" cy="20" r="8" fill="#ffd166" /><path d="M20 4v6M20 30v6M4 20h6M30 20h6M9 9l4 4M27 27l4 4M31 9l-4 4M9 31l4-4" stroke="#ffb020" strokeWidth="3" strokeLinecap="round" /></> : <><circle cx="20" cy="9" r="5" fill="#ff8fb1" /><path d="M20 15v12M20 18l-9-5M20 18l9 4M20 27l-6 9M20 27l6 9" stroke="#ff8fb1" strokeWidth="4" strokeLinecap="round" /></>}</svg>
function LightIcon({ l }: { l: Light }) {
  return <svg viewBox="0 0 100 100">
    {l === 'sun' && <><circle cx="50" cy="50" r="22" fill="#ffd166" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M50 12v12" stroke="#ffb020" strokeWidth="7" strokeLinecap="round" transform={`rotate(${i * 45} 50 50)`} />)}</>}
    {l === 'moon' && <><circle cx="50" cy="50" r="40" fill="#3d4fa0" /><path d="M58 22a28 28 0 1 0 0 56 22 22 0 1 1 0-56z" fill="#fff2b3" /><circle cx="74" cy="30" r="3" fill="#fff" /><circle cx="70" cy="70" r="2.5" fill="#fff" /></>}
    {l === 'pink' && <><circle cx="50" cy="50" r="38" fill="#ffd3e6" /><path d="M50 74 28 52a13 13 0 0 1 22-15 13 13 0 0 1 22 15z" fill="#ff7fbf" /></>}
    {l === 'rainbow' && ['#ff7a7a', '#ffd166', '#8ad18a', '#7cc6ff', '#c9a2f0'].map((c, i) => <path key={c} d={`M${14 + i * 7} 72a${36 - i * 7} ${36 - i * 7} 0 0 1 ${72 - i * 14} 0`} fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" />)}
  </svg>
}
function PoseIcon({ p }: { p: Pose }) {
  const body = (arms: string, legs = 'M50 62l-12 22M50 62l12 22') => <><circle cx="50" cy="24" r="10" fill="#ffcfa8" /><path d="M50 34v28" stroke="#ff8fb1" strokeWidth="10" strokeLinecap="round" /><path d={arms + legs} stroke="#ff8fb1" strokeWidth="6" strokeLinecap="round" fill="none" /></>
  return <svg viewBox="0 0 100 100">
    {p === 'wave' && <>{body('M50 42l-16 10M50 42l14-16l4-10')}<path d="M78 10q6 4 4 12M84 4q8 6 6 18" stroke="#7cc6ff" strokeWidth="4" fill="none" strokeLinecap="round" /></>}
    {p === 'spin' && <>{body('M50 42l-20-4M50 42l20-4')}<path d="M22 86a30 10 0 1 0 56 0" stroke="#7cc6ff" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M72 80l7 6-9 3" fill="#7cc6ff" /></>}
    {p === 'jump' && <g transform="translate(0 -6)">{body('M50 42l-16-14M50 42l16-14', 'M50 62l-14 12M50 62l14 12')}<path d="M30 96h40" stroke="#c9a2f0" strokeWidth="5" strokeLinecap="round" /><path d="M24 80l-6 6M76 80l6 6" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" /></g>}
    {p === 'bow' && <g transform="rotate(24 50 84)">{body('M50 42l-8 18M50 42l8 18')}</g>}
  </svg>
}
const ClapIcon = () => <svg viewBox="0 0 64 64"><rect x="10" y="26" width="44" height="28" rx="5" fill="#fff" /><path d="M10 26h44v8H10z" fill="#3a3a4a" /><path d="M10 18l42-8 2 8-42 8z" fill="#3a3a4a" /><path d="M18 16l6 8M30 14l6 8M42 12l6 8" stroke="#fff" strokeWidth="3" /></svg>
const ReplayIcon = () => <svg viewBox="0 0 64 64"><path d="M46 20a18 18 0 1 0 4 16" fill="none" stroke="#7a5cc0" strokeWidth="7" strokeLinecap="round" /><path d="M40 10l10 10-12 4z" fill="#7a5cc0" /></svg>
