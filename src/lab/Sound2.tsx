// 소리 극장 둘째 묶음 (기획 H04·H05·H06). 소리는 모두 코드로 만든다.
//  숲의 소리 산책: 숲 소리(새·시냇물·바람·개구리)를 듣고 어디서 나는지 숲 그림에서 찾는다. 둘을 차례로 듣기도 한다. 끝엔 내 숲: 소리를 켜고 끈다.
//  리듬을 이어주는 손님: 친구가 들려준 소리 두~네 개를 같은 차례로 누른다(그림도 차례로 빛난다). 다르면 다시 들려주고 다음 것을 반짝여 준다. 끝엔 내가 만든 리듬을 친구가 따라 한다.
//  우리 마을 축제 공연: 주인공·배경·조연을 고르고, 세 장면마다 소리를 정해 공연한다. 끝낼 필요 없이 언제든 공연할 수 있다.
//    (v2 F06) 다른 방에서 만든 그림·옷 사진·요리를 두 개까지 무대 양옆에 내놓는다. 만든 것이 없어도 풍선·꽃·깃발 소품을 바로 고를 수 있다.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Btn, Confetti, NextIcon } from '../core/ui'
import { useGame } from '../core/store'
import * as db from '../core/db'
import type { Dish } from '../core/types'
import { DishSvg } from '../cook/food'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { tone, puff } from '../core/audio'
import bgForest from '../english/scene/picnic-bg.webp'
import bgStage from '../english/scene/show-bg.webp'
import bgGarden from '../english/scene/l3-garden-bg.webp'
import bgYard from '../english/scene/l6-yard-bg.webp'
import girlIdle from '../english/scene/friend-idle.webp'
import girlHi from '../english/scene/friend-hello.webp'
import catPic from '../english/word/cat.webp'
import dogPic from '../english/word/dog.webp'
import duckPic from '../english/word/duck.webp'
import rabbitPic from '../english/word/rabbit.webp'
import { SND, SpeakerIcon } from './Sound'
import { Frame, useLater } from './kit'

// ---------------------------------------------------------------- H04 숲의 소리 산책
type Fs = 'bird' | 'brook' | 'wind' | 'frog'
const FSND: Record<Fs, () => void> = {
  bird: SND.bird,
  brook: () => { puff(2600, 1800, 0.9, 0.035, 0.2); tone(700, 900, 0.06, 'sine', 0.04, 0.2); tone(820, 1000, 0.05, 'sine', 0.035, 0.5) },
  wind: () => puff(500, 1400, 1.3, 0.06, 0.4, 'bandpass'),
  frog: () => { tone(180, 140, 0.12, 'square', 0.06); tone(190, 150, 0.12, 'square', 0.05, 0.2) },
}
const FNAME: Record<Fs, [string, string, string]> = { bird: ['새', '짹짹 새', 'a bird'], brook: ['시냇물', '졸졸 시냇물', 'the stream'], wind: ['바람', '휘잉 바람', 'the wind'], frog: ['개구리', '개굴개굴 개구리', 'a frog'] }
/** 숲 그림 위 자리 (화면 비율 %, 그림) */
const SPOTS: Record<Fs, { x: number; y: number; art: ReactNode }> = {
  bird: { x: 18, y: 30, art: <svg viewBox="0 0 100 100"><path d="M50 96V60" stroke="#8a6a50" strokeWidth="10" /><circle cx="50" cy="40" r="34" fill="#7cc46a" /><circle cx="30" cy="30" r="20" fill="#8fd07c" /><path d="M56 30c6-8 18-8 22 0-4 6-14 8-22 4z" fill="#7cc6ff" /><circle cx="70" cy="29" r="2" fill="#333" /><path d="M78 30l6 1-6 2z" fill="#ffb02e" /></svg> },
  brook: { x: 44, y: 74, art: <svg viewBox="0 0 100 100"><path d="M0 60q25-16 50 0t50 0v24q-25 16-50 0T0 84z" fill="#7cc6ff" /><path d="M14 70q10-6 20 0M58 74q10-6 20 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /><ellipse cx="80" cy="56" rx="10" ry="6" fill="#b8a898" /></svg> },
  wind: { x: 74, y: 34, art: <svg viewBox="0 0 100 100"><path d="M10 40h50a12 12 0 1 0-12-12M10 58h66a12 12 0 1 1-12 12M10 76h34" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M70 20c8 2 10 10 4 14" stroke="#9edc8a" strokeWidth="6" fill="none" strokeLinecap="round" /></svg> },
  frog: { x: 80, y: 74, art: <svg viewBox="0 0 100 100"><ellipse cx="50" cy="80" rx="44" ry="14" fill="#8fd0f5" /><ellipse cx="50" cy="66" rx="24" ry="16" fill="#7cc46a" /><circle cx="38" cy="50" r="9" fill="#7cc46a" /><circle cx="62" cy="50" r="9" fill="#7cc46a" /><circle cx="38" cy="49" r="4" fill="#333" /><circle cx="62" cy="49" r="4" fill="#333" /><path d="M42 70q8 6 16 0" stroke="#3d6a30" strokeWidth="3" fill="none" strokeLinecap="round" /></svg> },
}
const FS = Object.keys(SPOTS) as Fs[]
const WALK: Fs[][] = [['bird'], ['brook'], ['wind'], ['bird', 'frog'], ['brook', 'wind']]
export function Forest({ back }: { back: () => void }) {
  const [r, setR] = useState(0), [found, setFound] = useState<Fs[]>([]), [hop, setHop] = useState<Fs | null>(null), [won, setWon] = useState(false), [on, setOn] = useState<Fs[]>([]), [party, setParty] = useState(0)
  const later = useLater(), free = r >= WALK.length, W = WALK[Math.min(r, WALK.length - 1)]
  const play = (list: Fs[]) => list.forEach((s, i) => later(() => FSND[s](), 300 + i * 1700))
  useEffect(() => { later(() => { say('쉿, 숲에서 무슨 소리가 들릴까? 잘 듣고 소리 나는 곳을 눌러 봐.', 'Listen to the forest.'); later(() => play(WALK[0]), 2600) }, 400) }, [])
  // 내 숲: 켠 소리를 번갈아 계속 들려준다
  useEffect(() => {
    if (!free || !on.length) return
    let i = 0; const t = window.setInterval(() => { FSND[on[i % on.length]](); setHop(on[i % on.length]); i += 1 }, 1600)
    return () => clearInterval(t)
  }, [free, on.join()])
  const tap = (s: Fs) => {
    setHop(s)
    if (free) { const n = on.includes(s) ? on.filter((x) => x !== s) : [...on, s]; setOn(n); FSND[s](); say(on.includes(s) ? `${FNAME[s][0]} 소리 끄기` : `${FNAME[s][1]} 소리 켜기!`, ''); return }
    if (won) return
    FSND[s]()
    if (!W.includes(s) || found.includes(s)) { if (!found.includes(s)) later(() => say(`이건 ${FNAME[s][1]} 소리야. 다시 들어 볼까?`, `That's ${FNAME[s][2]}. Listen again!`), 900); return }
    const f = [...found, s]; setFound(f)
    if (f.length < W.length) return later(() => say(`${FNAME[s][0]}! 소리가 하나 더 있었지?`, 'One more sound!'), 900)
    setWon(true); setParty((p) => p + 1); later(() => { sfx.yay(); say(W.length > 1 ? `${FNAME[W[0]][0]}랑 ${FNAME[W[1]][0]}! 둘 다 찾았어!` : `${FNAME[s][1]} 소리였어!`, 'You found it!') }, 900)
  }
  const next = () => {
    const n = r + 1; setR(n); setFound([]); setWon(false); setHop(null); sfx.pop()
    if (n >= WALK.length) return say('이제 내 숲을 만들어 보자! 소리 나는 곳을 눌러 켜고 꺼 봐.', 'Make your own forest sounds!')
    say(WALK[n].length > 1 ? '이번엔 소리가 두 개야. 차례로 잘 들어 봐.' : '이번엔 무슨 소리일까?', 'Listen!'); later(() => play(WALK[n]), 1800)
  }
  if (import.meta.env.DEV) (window as unknown as { forest: unknown }).forest = { r, found, won, free, on }
  return <Frame bg={bgForest} back={back} steps={WALK.length + 1} at={r} className="lforest">
    <Confetti k={party} />
    {FS.map((s) => <button key={s} type="button" className={`lspot ${hop === s ? 'hop' : ''} ${found.includes(s) || on.includes(s) ? 'lit' : ''}`} style={{ left: `${SPOTS[s].x}%`, top: `${SPOTS[s].y}%` }} aria-label={FNAME[s][0]} onClick={() => tap(s)} onAnimationEnd={() => setHop(null)}>{SPOTS[s].art}</button>)}
    {!free && <Btn label="소리 듣기" className="go big llisten call" onTap={() => play(W)}><SpeakerIcon /></Btn>}
    {won && <Btn label="다음" className="go big lgo" onTap={next}><NextIcon /></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- H05 리듬을 이어주는 손님
type Beat = 'drum' | 'bell' | 'clap' | 'wood'
const BSND: Record<Beat, () => void> = { drum: SND.drum, bell: SND.bell, clap: sfx.clap, wood: SND.wood }
const BEAT: Record<Beat, { ko: string; c: string; art: ReactNode }> = {
  drum: { ko: '북', c: '#ff9db5', art: <g><ellipse cx="32" cy="24" rx="22" ry="8" fill="#fff" /><path d="M10 24v20c0 5 10 9 22 9s22-4 22-9V24c0 5-10 9-22 9s-22-4-22-9z" fill="#ff7b9c" /><path d="M18 30l8 20M46 30l-8 20" stroke="#ffd166" strokeWidth="3" /></g> },
  bell: { ko: '종', c: '#ffd166', art: <g><path d="M32 10c-10 0-16 8-16 18v12l-5 6h42l-5-6V28c0-10-6-18-16-18z" fill="#ffc83d" /><circle cx="32" cy="50" r="5" fill="#e0a020" /></g> },
  clap: { ko: '손뼉', c: '#ffb38a', art: <g><path d="M20 50 12 28c-1-4 4-6 6-2l5 10-7-18c-1-4 4-6 6-2l7 16-4-14c-1-4 4-5 6-1l6 18 0-8c0-4 6-4 6 0v12c0 10-8 16-18 14z" fill="#ffd6c2" stroke="#e9a88a" strokeWidth="2" /><path d="M48 12l4-6M54 18l7-2M44 10l-1-6" stroke="#ffb02e" strokeWidth="3" strokeLinecap="round" /></g> },
  wood: { ko: '나무', c: '#c9a27a', art: <g><rect x="10" y="26" width="44" height="18" rx="8" fill="#d9a46a" /><path d="M16 34h32" stroke="#b07a46" strokeWidth="3" /><path d="M46 8l-8 18" stroke="#8a6a50" strokeWidth="5" strokeLinecap="round" /><circle cx="48" cy="8" r="5" fill="#ff9db5" /></g> },
}
const BEATS = Object.keys(BEAT) as Beat[]
const PATTERNS: Beat[][] = [['drum', 'bell'], ['clap', 'clap'], ['bell', 'drum', 'wood'], ['clap', 'drum', 'clap'], ['drum', 'drum', 'bell', 'wood']]
export function Echo({ back }: { back: () => void }) {
  const [r, setR] = useState(0), [got, setGot] = useState(0), [lit, setLit] = useState<Beat | null>(null), [busy, setBusy] = useState(false), [help, setHelp] = useState(false), [won, setWon] = useState(false)
  const [mine, setMine] = useState<Beat[]>([]), [party, setParty] = useState(0), miss = useRef(0)
  const later = useLater(), free = r >= PATTERNS.length, P = PATTERNS[Math.min(r, PATTERNS.length - 1)]
  const show = (list: Beat[], then?: () => void) => {
    setBusy(true)
    list.forEach((b, i) => { later(() => { setLit(b); BSND[b]() }, 500 + i * 700); later(() => setLit(null), 500 + i * 700 + 420) })
    later(() => { setBusy(false); then?.() }, 600 + list.length * 700)
  }
  useEffect(() => { later(() => say('친구가 소리를 들려줄게. 똑같은 차례로 눌러 봐!', 'Listen and play it back!'), 300); later(() => show(PATTERNS[0]), 2600) }, [])
  const tap = (b: Beat) => {
    if (busy) return
    BSND[b](); setLit(b); later(() => setLit(null), 300)
    if (free) { if (mine.length < 4) setMine([...mine, b]); return }
    if (won) return
    if (b !== P[got]) { miss.current += 1; setGot(0); setBusy(true) /* 다시 들려줄 때까지 기다린다 */; if (miss.current >= 2) setHelp(true); later(() => { say('다시 한번 들어 볼까?', 'Listen again!'); later(() => show(P), 1400) }, 400); return }
    const g = got + 1; setGot(g)
    if (g === P.length) { setWon(true); setHelp(false); setParty((p) => p + 1); later(() => { sfx.yay(); say('똑같이 했어! 친구가 신났대.', 'Just the same!') }, 400) }
  }
  const next = () => {
    const n = r + 1; setR(n); setGot(0); setWon(false); setHelp(false); miss.current = 0; sfx.pop()
    if (n >= PATTERNS.length) return say('이번엔 네가 리듬을 만들어 줘! 네 개까지 누르고 친구에게 들려줘.', 'Now make your own rhythm!')
    setBusy(true); later(() => show(PATTERNS[n]), 600)
  }
  const teach = () => { if (!mine.length) return; say('이번엔 내가 따라 할게!', "I'll play it back!"); later(() => show(mine, () => { setParty((p) => p + 1); sfx.yay(); say('멋진 리듬이야! 또 만들어 볼까?', 'Great rhythm!') }), 1500) }
  if (import.meta.env.DEV) (window as unknown as { echo: unknown }).echo = { r, got, won, free, mine, busy, help }
  const nextBeat = !free && !won && help ? P[got] : null
  return <Frame bg={bgStage} back={back} steps={PATTERNS.length + 1} at={r} className="lecho">
    <Confetti k={party} />
    <img className={`lguest ${busy ? 'play' : ''}`} src={busy ? girlHi : girlIdle} alt="" draggable={false} />
    {!free && <div className="ldots" aria-hidden>{P.map((b, i) => <i key={i} style={{ background: i < got ? BEAT[b].c : undefined }} />)}</div>}
    {free && <div className="lmine" aria-label="내 리듬">{[0, 1, 2, 3].map((i) => <span key={i} className="lslot">{mine[i] && <svg viewBox="0 0 64 64">{BEAT[mine[i]].art}</svg>}</span>)}</div>}
    <div className="lbeats">{BEATS.map((b) => <Btn key={b} label={BEAT[b].ko} className={`lbeat ${lit === b ? 'lit' : ''} ${nextBeat === b ? 'call' : ''}`} style={{ background: lit === b ? BEAT[b].c : undefined }} onTap={() => tap(b)}><svg viewBox="0 0 64 64">{BEAT[b].art}</svg></Btn>)}</div>
    <div className="lside">
      {!free && <Btn label="다시 듣기" onTap={() => { if (!busy) { setGot(0); show(P) } }}><svg viewBox="0 0 64 64"><path d="M10 24h10l14-12v40L20 40H10z" fill="#8fb9e0" /><path d="M42 22q8 10 0 20" fill="none" stroke="#8fb9e0" strokeWidth="5" strokeLinecap="round" /></svg></Btn>}
      {free && mine.length > 0 && <Btn label="내 리듬 비우기" onTap={() => { setMine([]); sfx.pop() }}><svg viewBox="0 0 64 64"><path d="M18 18l28 28M46 18 18 46" stroke="#8fb9e0" strokeWidth="7" strokeLinecap="round" /></svg></Btn>}
    </div>
    {won && <Btn label="다음" className="go big lgo" onTap={next}><NextIcon /></Btn>}
    {free && mine.length > 0 && <Btn label="친구에게 들려주기" className="go big lgo call" onTap={teach}><NextIcon /></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- H06 우리 마을 축제 공연
type Star = 'girl' | 'cat' | 'dog' | 'rabbit' | 'duck'
const STAR: Record<Star, { ko: string; pic: string }> = { girl: { ko: '공주 친구', pic: girlHi }, cat: { ko: '고양이', pic: catPic }, dog: { ko: '강아지', pic: dogPic }, rabbit: { ko: '토끼', pic: rabbitPic }, duck: { ko: '오리', pic: duckPic } }
const STARS = Object.keys(STAR) as Star[]
const STAGES = [{ ko: '무대', bg: bgStage }, { ko: '꽃밭', bg: bgGarden }, { ko: '마당', bg: bgYard }]
const MOVES = ['spin', 'jump', 'wave'] as const
type Cue = Beat | 'none'
/** 무대에 내놓을 것: 내가 만든 그림·옷 사진(사진첩)·요리, 또는 늘 있는 소품 */
type Work = { id: string; ko: string; photo?: string; dish?: Dish; prop?: ReactNode; mine: boolean }
const PROPS: Work[] = [
  { id: 'p:balloon', ko: '풍선', mine: false, prop: <svg viewBox="0 0 64 80"><path d="M32 54v24" stroke="#c9915a" strokeWidth="2.5" /><ellipse cx="22" cy="24" rx="13" ry="16" fill="#ff9db5" /><ellipse cx="42" cy="22" rx="13" ry="16" fill="#7cc6ff" /><ellipse cx="32" cy="34" rx="13" ry="16" fill="#ffd166" /><path d="M32 50l-3 5h6z" fill="#ffb02e" /></svg> },
  { id: 'p:flower', ko: '꽃다발', mine: false, prop: <svg viewBox="0 0 64 80">{[[20, 22, '#ff8fb1'], [44, 22, '#c9a2f0'], [32, 12, '#ffd166'], [32, 32, '#ffa36b']].map(([x, y, c]) => <g key={String(c)}><circle cx={Number(x)} cy={Number(y)} r="10" fill={String(c)} /><circle cx={Number(x)} cy={Number(y)} r="4" fill="#fff3b0" /></g>)}<path d="M22 44l10 32 10-32z" fill="#9edc8a" /><path d="M24 52h16" stroke="#ff7b9c" strokeWidth="4" /></svg> },
  { id: 'p:flag', ko: '깃발', mine: false, prop: <svg viewBox="0 0 64 80"><path d="M14 8v70" stroke="#c9915a" strokeWidth="4" strokeLinecap="round" /><path d="M16 10h38l-8 12 8 12H16z" fill="#ff7b9c" /><circle cx="30" cy="22" r="5" fill="#fff" /></svg> },
]
/** 사진첩의 사진 한 장 (three 를 부르지 않게 여기서 바로 읽는다) */
function Photo({ id }: { id: string }) {
  const [u, setU] = useState('')
  useEffect(() => { let ok = true, x = ''; void db.get<Blob>('photo', id).then((b) => { if (ok && b) { x = URL.createObjectURL(b); setU(x) } }); return () => { ok = false; if (x) URL.revokeObjectURL(x) } }, [id])
  return u ? <img src={u} alt="" draggable={false} /> : <svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="8" fill="#fff3e0" /></svg>
}
const WorkArt = ({ w }: { w: Work }) => w.photo ? <Photo id={w.photo} /> : w.dish ? <DishSvg d={w.dish} /> : <>{w.prop}</>
export function Festival({ back }: { back: () => void }) {
  const [step, setStep] = useState<'star' | 'stage' | 'works' | 'cast' | 'cue' | 'play'>('star'), [star, setStar] = useState<Star>('girl'), [stage, setStage] = useState(0), [cast, setCast] = useState<Star[]>([])
  const [cues, setCues] = useState<Cue[]>(['drum', 'bell', 'clap']), [scene, setScene] = useState(-1), [party, setParty] = useState(0), [shows, setShows] = useState(0)
  const later = useLater()
  // 다른 방에서 만든 것: 최근 그림 둘·옷 사진 하나·요리 둘. 그다음에 소품 셋
  const save = useGame((g) => g.s), [picked, setPicked] = useState<string[]>([])
  const [works] = useState<Work[]>(() => {
    const ph = [...save.photos].sort((a, b) => b.at - a.at)
    return [
      ...ph.filter((x) => x.kind === 'art').slice(0, 2).map((x, i) => ({ id: 'a:' + x.id, ko: `내 그림 ${i + 1}`, photo: x.id, mine: true })),
      ...ph.filter((x) => x.kind === 'salon').slice(0, 1).map((x) => ({ id: 's:' + x.id, ko: '내 옷 사진', photo: x.id, mine: true })),
      ...[...save.dishes].sort((a, b) => b.at - a.at).slice(0, 2).map((d, i) => ({ id: 'd:' + d.id, ko: `내 요리 ${i + 1}`, dish: d, mine: true })),
      ...PROPS,
    ]
  })
  const onStage = picked.map((id) => works.find((w) => w.id === id)).filter((w): w is Work => !!w), anyMine = works.some((w) => w.mine)
  useEffect(() => { later(() => say('우리 마을 축제야! 먼저 주인공을 골라 줘.', 'Pick the star of the show!'), 300) }, [])
  const go = (s: typeof step) => {
    setStep(s); sfx.pop()
    say({ star: '주인공을 골라 줘.', stage: '어디에서 공연할까?', works: anyMine ? '내가 만든 것도 축제에 내놓을까? 두 개까지 골라 봐. 안 골라도 돼!' : '축제 소품을 두 개까지 골라 봐. 안 골라도 돼!', cast: '같이 나올 친구를 골라 줘. 안 골라도 돼!', cue: '장면마다 어떤 소리를 낼까? 칸을 누르면 소리가 바뀌어.', play: '' }[s], '')
  }
  const perform = () => {
    setStep('play'); setScene(-1); setShows((n) => n + 1); sfx.twinkle(); say('막이 오릅니다! 짜잔!', 'The show begins!')
    cues.forEach((c, i) => later(() => { setScene(i); if (c !== 'none') BSND[c]() }, 1600 + i * 1900))
    later(() => { setScene(3); setParty((p) => p + 1); sfx.yay(); say(onStage.some((w) => w.mine) ? '멋진 공연이었어! 내가 만든 것도 축제에서 반짝반짝 빛났어!' : '멋진 공연이었어! 다들 박수 짝짝짝!', 'What a show!') }, 1600 + 3 * 1900)
  }
  const cycle = (i: number) => { const order: Cue[] = [...BEATS, 'none']; const c = order[(order.indexOf(cues[i]) + 1) % order.length]; setCues(cues.map((x, j) => (j === i ? c : x))); if (c !== 'none') BSND[c](); else sfx.tap() }
  if (import.meta.env.DEV) (window as unknown as { fest: unknown }).fest = { step, star, stage, cast, cues, scene, shows, picked, works: works.map((w) => w.id) }
  const steps = ['star', 'stage', 'works', 'cast', 'cue', 'play']
  return <Frame bg={STAGES[stage].bg} back={back} steps={6} at={steps.indexOf(step)} className="lfest">
    <Confetti k={party} />
    <div className={`lstageboard ${step === 'play' ? 'on' : ''}`}>
      {onStage.map((w, i) => <div key={w.id} className={`lwork w${i} ${w.dish ? 'dish' : w.prop ? 'prop' : 'pic'} ${step === 'play' && scene >= 0 ? 'shine' : ''}`}>
        <div className="lworkart"><WorkArt w={w} /></div>
        {/* 그림·사진은 이젤 위에, 요리는 작은 탁자 위에, 소품은 받침 위에 */}
        {w.dish ? <svg className="lstand" viewBox="0 0 100 50" aria-hidden><rect x="4" y="2" width="92" height="10" rx="5" fill="#e2b07a" /><path d="M16 12v36M84 12v36" stroke="#c48a52" strokeWidth="7" strokeLinecap="round" /></svg>
          : w.prop ? <svg className="lstand" viewBox="0 0 100 50" aria-hidden><rect x="22" y="2" width="56" height="44" rx="10" fill="#f3dcae" /><rect x="22" y="2" width="56" height="10" rx="5" fill="#fff3e0" /></svg>
          : <svg className="lstand" viewBox="0 0 100 50" aria-hidden><path d="M50 0 22 48M50 0l28 48M50 0v44" stroke="#c48a52" strokeWidth="6" strokeLinecap="round" /></svg>}
      </div>)}
      {cast.map((c, i) => <img key={c} src={STAR[c].pic} alt="" className={`lcast c${i} ${step === 'play' && scene >= 0 && scene < 3 ? 'bob' : ''}`} draggable={false} />)}
      <img src={STAR[star].pic} alt="" className={`lstar ${step === 'play' && scene >= 0 && scene < 3 ? MOVES[scene] : ''}`} key={scene} draggable={false} />
      {step === 'play' && scene >= 0 && scene < 3 && cues[scene] !== 'none' && <svg className="lcue" viewBox="0 0 64 64" key={'c' + scene}>{BEAT[cues[scene] as Beat].art}</svg>}
    </div>
    {step === 'star' && <div className="lpickrow">{STARS.map((s) => <Btn key={s} label={STAR[s].ko} on={star === s} className="lpk" onTap={() => { setStar(s); setCast((c) => c.filter((x) => x !== s)); sfx.pop(); say(STAR[s].ko + '!', '') }}><img src={STAR[s].pic} alt="" draggable={false} /></Btn>)}</div>}
    {step === 'stage' && <div className="lpickrow">{STAGES.map((s, i) => <Btn key={s.ko} label={s.ko} on={stage === i} className="lpk wide" onTap={() => { setStage(i); sfx.pop(); say(s.ko + '!', '') }}><img src={s.bg} alt="" draggable={false} /></Btn>)}</div>}
    {step === 'works' && <div className="lpickrow lworks">{works.map((w) => <Btn key={w.id} label={w.ko} on={picked.includes(w.id)} className={`lpk ${w.mine ? 'mine' : ''}`} onTap={() => { setPicked((c) => (c.includes(w.id) ? c.filter((x) => x !== w.id) : [...c, w.id].slice(-2))); sfx.pop(); if (!picked.includes(w.id)) say(w.mine ? `${w.ko}! 무대에 내놓았어.` : `${w.ko}!`, '') }}><WorkArt w={w} /></Btn>)}</div>}
    {step === 'cast' && <div className="lpickrow">{STARS.filter((s) => s !== star).map((s) => <Btn key={s} label={STAR[s].ko + ' 함께'} on={cast.includes(s)} className="lpk" onTap={() => { setCast((c) => (c.includes(s) ? c.filter((x) => x !== s) : [...c, s].slice(-2))); sfx.pop() }}><img src={STAR[s].pic} alt="" draggable={false} /></Btn>)}</div>}
    {step === 'cue' && <div className="lpickrow">{cues.map((c, i) => <Btn key={i} label={`${i + 1}번 장면 소리`} className="lpk cue" onTap={() => cycle(i)}><b>{i + 1}</b>{c === 'none' ? <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="none" stroke="#ddd" strokeWidth="5" /></svg> : <svg viewBox="0 0 64 64">{BEAT[c].art}</svg>}</Btn>)}</div>}
    {step !== 'play' && <Btn label="다음" className="go big lgo call" onTap={() => (step === 'cue' ? perform() : go(steps[steps.indexOf(step) + 1] as typeof step))}><NextIcon /></Btn>}
    {step === 'play' && scene === 3 && <div className="lside"><Btn label="다시 공연" className="call" onTap={perform}><svg viewBox="0 0 64 64"><path d="M22 14v30a8 8 0 1 1-4-7V20l26-6v24a8 8 0 1 1-4-7V8z" fill="#ff9db5" /></svg></Btn><Btn label="고쳐 보기" onTap={() => go('star')}><svg viewBox="0 0 64 64"><path d="M14 50l4-14 24-24 10 10-24 24z" fill="#ffd166" /><path d="M14 50l4-14 10 10z" fill="#ff9db5" /></svg></Btn></div>}
  </Frame>
}

export const ForestIcon = () => <svg viewBox="0 0 100 100"><circle cx="34" cy="40" r="24" fill="#7cc46a" /><path d="M34 88V58" stroke="#8a6a50" strokeWidth="8" /><path d="M56 70q10-8 20 0t20 0" stroke="#7cc6ff" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M62 30q8 10 0 20M70 24q14 16 0 32" stroke="#ffb02e" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M40 36c4-6 12-6 15 0-3 4-10 5-15 3z" fill="#7cc6ff" /></svg>
export const EchoIcon = () => <svg viewBox="0 0 100 100"><circle cx="22" cy="60" r="16" fill="#ff9db5" /><circle cx="50" cy="44" r="16" fill="#ffd166" /><circle cx="78" cy="60" r="16" fill="#9edc8a" /><path d="M30 40q6-14 14-8M58 30q8-8 14 6" stroke="#8fb9e0" strokeWidth="5" fill="none" strokeLinecap="round" /><text x="16" y="66" fontSize="18" fill="#fff" fontWeight="bold">1</text><text x="44" y="50" fontSize="18" fill="#fff" fontWeight="bold">2</text><text x="72" y="66" fontSize="18" fill="#fff" fontWeight="bold">3</text></svg>
export const FestIcon = () => <svg viewBox="0 0 100 100"><path d="M8 20h84v8H8z" fill="#ff7b9c" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${10 + i * 14} 28l7 12 7-12z`} fill={['#ffd166', '#7cc6ff', '#9edc8a'][i % 3]} />)}<rect x="14" y="70" width="72" height="16" rx="6" fill="#d9a46a" /><circle cx="50" cy="52" r="12" fill="#ffd6c2" /><path d="M38 70q12-16 24 0" fill="#ff9db5" /><path d="M24 50l6-6M76 50l-6-6" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" /></svg>
