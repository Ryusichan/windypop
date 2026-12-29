// 드레스 살롱 '옷 공방 놀이'의 '나만의 무대' (기획 A06 → v3.1 S1 '나만의 살아있는 인형 극장', 보호자가 준 화면 시안 2026-12-29).
// 무대가 늘 보인다. 오른쪽 칸 넷(친구·무대·불빛·꾸미기)으로 무대를 꾸미고, 아래 세 칸에 동작을 차례로 넣어 '공연 시작'을 누르면 넣은 차례대로 움직인다.
//  - 처음부터 친구·무대·불빛이 골라져 있어서 동작 하나만 넣어도 공연이 된다. 칸은 비워 둬도 되고 같은 동작을 여러 번 넣어도 된다. 정답이 없다.
//  - 무대 그림(동작 카드·꽃병 탁자·이젤·커튼·박수 치는 친구·분홍 극장)은 보호자가 준 그림이다 (stage/*.webp).
//  - 꾸미기: 탁자 위 꽃병(꽃 색 셋)과 이젤의 종이(내가 그린 그림 또는 무지개 그림). 누르면 꽃이 살랑, 그림이 커졌다 돌아온다.
//  - 고른 것은 저절로 남는다 (저장 판 24 의 salon.show). 다시 오면 그 공연 그대로 열린다.
//  - 사진은 저절로 찍지 않는다. 공연 뒤 사진기 단추를 누를 때만 한 장 (같은 공연은 한 번만).
//  - 인기투표·점수 없이 친구가 박수만 친다.
import { useEffect, useMemo, useRef, useState } from 'react'
import { edit, keepPhoto, useGame } from '../core/store'
import { usePhotoBlob } from '../core/kit'
import type { Look } from '../core/types'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { Btn, CameraIcon, HoldBtn, RoomBar } from '../core/ui'
import { svgImage } from '../doll/paper'
import { EVENTS, Figure, fresh, paintLook } from './Salon'
import { Scene, type SceneId } from './scenes'
import './stage.css'
// 보호자가 준 무대 그림 (stage/*.webp, 출처는 docs/소스와라이선스.md 의 '출시 준비 그림 묶음 v3.3')
const IMG = import.meta.glob('./stage/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const art = (n: string) => IMG[`./stage/${n}.webp`]

type Bg = 'theater' | 'concert' | 'fairy' | 'ball'
type Light = 'sun' | 'moon' | 'pink' | 'rainbow'
type Pose = 'wave' | 'spin' | 'jump' | 'bow'
type Tab = 'actor' | 'bg' | 'light' | 'deco'
const BGS: Record<Bg, [string, string]> = { theater: ['분홍 극장 무대', 'Pink theater'], concert: ['반짝 콘서트 무대', 'Concert stage'], fairy: ['요정 숲 무대', 'Fairy forest'], ball: ['무도회장 무대', 'Ballroom'] }
const LIGHTS: Record<Light, [string, string]> = { sun: ['햇살', 'Sunshine'], moon: ['달빛', 'Moonlight'], pink: ['분홍 불빛', 'Pink light'], rainbow: ['무지개 불빛', 'Rainbow light'] }
const POSES: Record<Pose, [string, string]> = { wave: ['손 흔들기', 'Wave'], spin: ['빙글 돌기', 'Spin'], jump: ['폴짝 뛰기', 'Jump'], bow: ['인사하기', 'Bow'] }
const TABS: [Tab, string, string][] = [['actor', '무대에 설 친구', 'Who is on stage?'], ['bg', '무대 고르기', 'Which stage?'], ['light', '불빛 고르기', 'Which light?'], ['deco', '무대 꾸미기', 'Decorate the stage']]
const FLOWERS: [string, string][] = [['분홍 꽃', 'Pink flowers'], ['노란 꽃', 'Yellow flowers'], ['보라 꽃', 'Purple flowers']]
const SLOTS = 3
/** 무대 위 살림 자리 (바닥 1250 에 선다): 이젤과 그 안의 종이, 꽃병 탁자 */
const EASEL = { x: -216, y: 790, w: 340, h: 460 }, PAPER = { x: -160, y: 892, w: 186, h: 196 }, VASE = { x: 900, y: 856, w: 265, h: 394 }
/** 무대가 보이는 틀 (장소 그림은 -300~1300 까지 그려져 있다) */
const BOX = '-300 100 1600 1200'
const SCENE_MS = 2800
/** 분홍 극장 그림(2:1)을 놓는 자리: 마룻바닥이 발밑(1250)에 오게 크게 놓는다 */
const THEATER = { x: -1054, y: 100, w: 3108, h: 1554 }
/** 무대 뒤 그림: 분홍 극장은 받은 그림, 나머지는 살롱의 장소 그림 */
const Back = ({ k }: { k: Bg }) => (k === 'theater' ? <image href={art('theater-bg')} x={THEATER.x} y={THEATER.y} width={THEATER.w} height={THEATER.h} /> : <Scene k={k} />)
const loadImg = (u: string) => new Promise<HTMLImageElement>((done, no) => { const i = new Image(); i.onload = () => done(i); i.onerror = no; i.src = u })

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


type Show = { k: string; bg: Bg; light: Light; moves: (Pose | null)[]; flower: number; art: string }
const ok = <T extends string>(v: unknown, all: Record<T, unknown>, d: T): T => (typeof v === 'string' && v in all ? (v as T) : d)

export default function Stage({ back }: { back: () => void }) {
  const looks = useGame((g) => g.s.salon.looks), saved = useGame((g) => g.s.salon.show), photos = useGame((g) => g.s.photos)
  // 내가 옷을 입혀 둔 손님. 아직 없으면 초대장 손님 셋이 처음 옷을 입고 나온다 (다른 방에서 만들어 오라고 하지 않는다)
  const outfits = useMemo(() => { const mine = Object.entries(looks).filter(([, l]) => l.d).map(([k, l]) => ({ k, l })); return mine.length ? mine.slice(0, 6) : EVENTS.slice(2).map((e) => ({ k: e.id as string, l: { ...fresh(e.g), d: e.dresses[0] } as Look })) }, [looks])
  // 내가 그린 그림 (가장 새것 셋)
  const arts = useMemo(() => photos.filter((p) => p.kind === 'art').slice(0, 3).map((p) => p.id), [photos])
  const [show, setShow] = useState<Show>(() => ({
    k: outfits.some((o) => o.k === saved?.k) ? saved!.k : outfits[0].k, bg: ok(saved?.bg, BGS, 'theater'), light: ok(saved?.light, LIGHTS, 'sun'),
    moves: Array.from({ length: SLOTS }, (_, i) => { const m = saved?.moves?.[i]; return m && m in POSES ? (m as Pose) : null }),
    flower: saved?.flower === undefined ? 1 : Math.max(0, Math.min(FLOWERS.length, saved.flower | 0)), art: saved?.art === undefined ? 'rainbow' : saved.art === 'rainbow' || arts.includes(saved.art) ? saved.art : '',
  }))
  const look = (outfits.find((o) => o.k === show.k) ?? outfits[0]).l
  const [tab, setTab] = useState<Tab | null>(null), [sel, setSel] = useState<number | null>(() => (show.moves.some(Boolean) ? null : 0))
  const [phase, setPhase] = useState<'make' | 'play' | 'done'>('make'), [playing, setPlaying] = useState(-1), [demo, setDemo] = useState<{ p: Pose; n: number } | null>(null)
  const [poke, setPoke] = useState({ flower: 0, art: 0 }), [shot, setShot] = useState<string | null>(null), shotOf = useRef(''), [flash, setFlash] = useState(0)
  const timers = useRef<number[]>([]), demoT = useRef(0), showRef = useRef(show); showRef.current = show
  const artBlob = usePhotoBlob(show.art && show.art !== 'rainbow' ? show.art : undefined), [artUrl, setArtUrl] = useState<string>()
  useEffect(() => { if (!artBlob) { setArtUrl(undefined); return } const u = URL.createObjectURL(artBlob); setArtUrl(u); return () => URL.revokeObjectURL(u) }, [artBlob])
  const plan = show.moves.filter((m): m is Pose => !!m), ready = plan.length > 0
  useEffect(() => { say(ready ? '나만의 무대! 공연 시작을 눌러 봐. 동작을 바꿔도 좋아.' : '나만의 무대! 아래 칸에 넣을 동작을 골라 봐.', ready ? 'Your stage! Press play.' : 'Your stage! Choose a move.') }, [])
  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(demoT.current) }, [])
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot) }, [shot])
  useEffect(() => { if (import.meta.env.DEV) (window as unknown as { stage: unknown }).stage = { ...show, phase, playing, tab, sel, ready, plan, outfits: outfits.map((o) => o.k), arts, shot: !!shot } })
  /** 고른 것을 바꾸고 저절로 남긴다 */
  const change = (f: (s: Show) => Show) => { const n = f(showRef.current); showRef.current = n; setShow(n); edit((g) => { g.salon.show = { ...n, moves: [...n.moves] } }) }
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setPlaying(-1) }
  const make = () => { stop(); setPhase('make') }

  const openTab = (t: Tab) => { if (phase === 'play') return; if (phase === 'done') make(); sfx.tap(); setSel(null); const [, ko, en] = TABS.find((x) => x[0] === t)!; if (tab === t) setTab(null); else { setTab(t); say(ko + '!', en) } }
  const pickSlot = (i: number) => { if (phase === 'play') return; if (phase === 'done') make(); sfx.tap(); setTab(null); if (sel === i) return setSel(null); setSel(i); say(show.moves[i] ? '다른 동작으로 바꿀까?' : '어떤 동작을 넣을까?', 'Choose a move.') }
  const tryMove = (p: Pose) => { clearTimeout(demoT.current); setDemo((d) => ({ p, n: (d?.n ?? 0) + 1 })); demoT.current = window.setTimeout(() => setDemo(null), 1700); if (p === 'jump') sfx.boing(); else if (p === 'spin') sfx.whee(); else sfx.twinkle() }
  const putMove = (p: Pose | null) => {
    if (sel === null) return
    const i = sel; change((s) => ({ ...s, moves: s.moves.map((m, j) => (j === i ? p : m)) }))
    if (!p) { sfx.pop(); setSel(null); return say('동작을 뺐어.', 'Taken out.') }
    tryMove(p)
    const next = showRef.current.moves.findIndex((m, j) => !m && j > i)
    setSel(next >= 0 ? next : null)
    say(next >= 0 ? `${POSES[p][0]}! 다음 칸에도 넣어 볼까? 공연 시작을 눌러도 좋아.` : `${POSES[p][0]}! 다 됐어. 공연 시작을 눌러 봐!`, next >= 0 ? 'You can add another move.' : 'Ready! Press play.')
  }
  const play = () => {
    const list = showRef.current.moves.filter((m): m is Pose => !!m)
    if (!list.length) { sfx.tap(); setTab(null); setSel(showRef.current.moves.findIndex((m) => !m)); return say('먼저 동작을 하나 골라 줘!', 'Choose a move first.') }
    stop(); clearTimeout(demoT.current); setDemo(null); setTab(null); setSel(null); setPhase('play'); sfx.swish(); say('막이 열려요! 공연 시작!', 'The show begins!')
    list.forEach((p, i) => timers.current.push(window.setTimeout(() => {
      setPlaying(i); if (p === 'jump') sfx.boing(); else if (p === 'spin') sfx.whee(); else sfx.twinkle()
      // 손을 흔들거나 돌면 꽃도 살랑인다
      if (p === 'wave' || p === 'spin') setPoke((k) => ({ ...k, flower: k.flower + 1 }))
    }, 1100 + i * SCENE_MS)))
    timers.current.push(window.setTimeout(() => { setPlaying(-1); setPhase('done'); sfx.clap(); say('네가 고른 차례대로 움직였어! 친구가 박수를 쳐.', 'They moved in the order you chose!') }, 1100 + list.length * SCENE_MS))
  }
  /** 사진은 누를 때만. 같은 공연은 한 장만 넣는다 */
  const snap = async () => {
    const s = showRef.current, key = JSON.stringify(s), pose = s.moves.find(Boolean) ?? 'wave'
    if (shotOf.current === key) { sfx.tap(); return say('이 공연 사진은 벌써 사진첩에 있어.', 'This photo is already in your album.') }
    const W = 900, H = 1170, cv = document.createElement('canvas'); cv.width = W; cv.height = H
    const g = cv.getContext('2d')!, k = W / 1000
    if (s.bg === 'theater') g.drawImage(await loadImg(art('theater-bg')), THEATER.x * k, THEATER.y * k, THEATER.w * k, THEATER.h * k)
    else g.drawImage(await svgImage(<Scene k={s.bg as SceneId} />, '0 0 1000 1300', W, H), 0, 0, W, H)
    g.fillStyle = '#fff6'; g.beginPath(); g.ellipse(500 * k, 1250 * k, 330 * k, 60 * k, 0, 0, Math.PI * 2); g.fill()
    g.save(); g.translate(500 * k, 1262 * k); g.scale(0.8, 0.8); g.translate(-500 * k, -1262 * k); g.translate(500 * k, 1250 * k); STILL[pose](g); g.translate(-500 * k, -1250 * k)
    await paintLook(g, look, W, H); g.restore()
    const t = TINT[s.light]; g.save(); g.globalCompositeOperation = t.mode; g.globalAlpha = t.a
    if (Array.isArray(t.c)) { const gr = g.createLinearGradient(0, 0, W, 0); t.c.forEach((x, i) => gr.addColorStop(i / (t.c.length - 1), x)); g.fillStyle = gr } else g.fillStyle = t.c
    g.fillRect(0, 0, W, H); g.restore()
    const b = await new Promise<Blob | null>((done) => cv.toBlob(done, 'image/jpeg', 0.86))
    if (!b) return
    shotOf.current = key; await keepPhoto('salon', b, 'stage'); setShot(URL.createObjectURL(b)); setFlash((n) => n + 1); sfx.snap(); say('찰칵! 사진첩에 넣어 둘게.', 'Say cheese!')
  }

  const pose = phase === 'play' ? plan[playing] : demo?.p, F = show.flower > 0
  return <div className={`stg ${phase}`}>
    <RoomBar back={back} />
    <div className="stg-stage" aria-label="무대">
      <svg viewBox={BOX} preserveAspectRatio="xMidYMax meet">
        <g key={show.bg} className="stg-fade"><Back k={show.bg} /></g>
        <ellipse cx="500" cy="1250" rx="330" ry="60" fill="#fff" opacity=".4" />
        {/* 이젤의 액자 (왼쪽 바닥에 선다) */}
        {show.art && <g className={`stg-prop ${poke.art ? 'pop' : ''}`} key={'a' + poke.art} style={{ transformOrigin: `${EASEL.x + EASEL.w / 2}px ${EASEL.y + EASEL.h}px` }} onClick={() => { if (phase === 'play') return; sfx.tap(); setPoke((k) => ({ ...k, art: k.art + 1 })); say(show.art === 'rainbow' ? '무지개 그림이야.' : '네가 그린 그림이야!', show.art === 'rainbow' ? 'A rainbow picture.' : 'You drew this!') }} aria-label="무대의 액자" role="button">
          <image href={art('easel')} x={EASEL.x} y={EASEL.y} width={EASEL.w} height={EASEL.h} />
          {show.art === 'rainbow' ? <g transform={`translate(${PAPER.x + PAPER.w / 2 + 60} ${PAPER.y + PAPER.h / 2 - 890}) `}><RainbowArt /></g> : artUrl && <image href={artUrl} x={PAPER.x} y={PAPER.y} width={PAPER.w} height={PAPER.h} preserveAspectRatio="xMidYMid meet" />}
        </g>}
        {/* 탁자 위 꽃병 (오른쪽 바닥에 선다) */}
        {F && <g aria-label="무대의 꽃" role="button" onClick={() => { if (phase === 'play') return; sfx.twinkle(); setPoke((k) => ({ ...k, flower: k.flower + 1 })); say('꽃이 살랑살랑!', 'The flowers sway!') }}>
          <image key={'f' + poke.flower} className={poke.flower ? 'stg-sway' : ''} style={{ transformOrigin: `${VASE.x + VASE.w / 2}px ${VASE.y + VASE.h}px` }} href={art('vase-' + show.flower)} x={VASE.x} y={VASE.y} width={VASE.w} height={VASE.h} />
        </g>}
        <g transform="translate(500 1262) scale(.8) translate(-500 -1262)">
          <g key={(pose ?? 'none') + playing + (demo?.n ?? 0) + show.k} className={`stg-pose ${pose ?? ''}`} style={{ transformOrigin: '500px 1250px' }}><Figure look={look} /></g>
        </g>
        <Tint l={show.light} />
      </svg>
      <i className="stg-curtain l" /><i className="stg-curtain r" />
      <img className="stg-side l" src={art('curtain-l')} alt="" draggable={false} /><img className="stg-side r" src={art('curtain-r')} alt="" draggable={false} />
      <i className="stg-valance" style={{ backgroundImage: `url(${art('valance')})` }} />
      {phase === 'play' && plan.length > 1 && <span className="stg-no">{plan.map((_, i) => <b key={i} className={i <= playing ? 'on' : ''} />)}</span>}
      {phase === 'done' && <><img className="stg-friend" src={art('clap-girl')} alt="" draggable={false} /><img className="stg-friend b" src={art('clap-boy')} alt="" draggable={false} /></>}
      {flash > 0 && <i className="stg-flash" key={flash} />}
    </div>
    {/* 오른쪽 칸 넷: 친구·무대·불빛·꾸미기 */}
    <div className="stg-tabs">
      {TABS.map(([t, ko]) => <button key={t} type="button" className={`card stg-tab ${tab === t ? 'on' : ''}`} aria-label={ko} aria-pressed={tab === t} onClick={() => openTab(t)}>
        {t === 'actor' ? <svg viewBox="150 0 700 700"><Figure look={look} /></svg> : t === 'bg' ? <svg viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMid slice"><Back k={show.bg} /></svg> : t === 'light' ? <LightIcon l={show.light} /> : <img src={art('icon-frame')} alt="" draggable={false} />}
      </button>)}
    </div>
    {tab && phase === 'make' && <div className="stg-pop" data-tab={tab}>
      {tab === 'actor' && outfits.map(({ k, l }) => { const ev = EVENTS.find((e) => e.id === k)
        return <button key={k} type="button" className={`card stg-choice tall ${show.k === k ? 'on' : ''}`} aria-label={ev ? ev.name[0] + ' 옷' : '내가 꾸민 옷'} onClick={() => { sfx.wear(); change((s) => ({ ...s, k })); say('이 친구가 무대에 서요!', "Let's put this friend on stage.") }}><svg viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMax meet"><Figure look={l} /></svg></button> })}
      {tab === 'bg' && (Object.keys(BGS) as Bg[]).map((b) => <button key={b} type="button" className={`card stg-choice tall bg ${show.bg === b ? 'on' : ''}`} aria-label={BGS[b][0]} onClick={() => { sfx.pick(); change((s) => ({ ...s, bg: b })); say(BGS[b][0] + '!', BGS[b][1]) }}><svg viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMid slice"><Back k={b} /></svg></button>)}
      {tab === 'light' && (Object.keys(LIGHTS) as Light[]).map((l) => <button key={l} type="button" className={`card stg-choice ${show.light === l ? 'on' : ''}`} aria-label={LIGHTS[l][0]} onClick={() => { sfx.pick(); change((s) => ({ ...s, light: l })); say(LIGHTS[l][0] + '!', LIGHTS[l][1]) }}><LightIcon l={l} /></button>)}
      {tab === 'deco' && <>
        {FLOWERS.map(([ko, en], i) => <button key={ko} type="button" className={`card stg-choice ${show.flower === i + 1 ? 'on' : ''}`} aria-label={ko} aria-pressed={show.flower === i + 1} onClick={() => { const off = show.flower === i + 1; sfx.pick(); change((s) => ({ ...s, flower: off ? 0 : i + 1 })); if (!off) setPoke((k) => ({ ...k, flower: k.flower + 1 })); say(off ? '꽃을 치웠어.' : ko + '을 탁자에 놓았어!', off ? 'No flowers.' : en) }}><img src={art('vase-' + (i + 1))} alt="" draggable={false} /></button>)}
        {arts.map((id, i) => <button key={id} type="button" className={`card stg-choice ${show.art === id ? 'on' : ''}`} aria-label={`내 그림 ${i + 1}`} aria-pressed={show.art === id} onClick={() => { const off = show.art === id; sfx.pick(); change((s) => ({ ...s, art: off ? '' : id })); say(off ? '액자를 치웠어.' : '네가 그린 그림을 걸었어!', off ? 'No picture.' : 'Your picture is on the stage!') }}><ArtThumb id={id} /></button>)}
        <button type="button" className={`card stg-choice ${show.art === 'rainbow' ? 'on' : ''}`} aria-label="무지개 그림" aria-pressed={show.art === 'rainbow'} onClick={() => { const off = show.art === 'rainbow'; sfx.pick(); change((s) => ({ ...s, art: off ? '' : 'rainbow' })); say(off ? '액자를 치웠어.' : '무지개 그림을 걸었어!', off ? 'No picture.' : 'A rainbow picture!') }}><svg viewBox="-190 770 260 210"><rect x="-190" y="770" width="260" height="210" rx="16" fill="#f4c95d" /><rect x="-172" y="788" width="224" height="174" rx="8" fill="#fffdf6" /><RainbowArt /></svg></button>
      </>}
    </div>}
    {/* 아래: 동작 세 칸과 공연 단추 */}
    {sel !== null && phase === 'make' && <div className="stg-moves">
      {(Object.keys(POSES) as Pose[]).map((p) => <button key={p} type="button" className="card stg-choice" aria-label={POSES[p][0]} onClick={() => putMove(p)}><PoseIcon p={p} /></button>)}
      {show.moves[sel] && <button type="button" className="card stg-choice out" aria-label="동작 빼기" onClick={() => putMove(null)}><svg viewBox="0 0 100 100"><path d="M30 30l40 40M70 30 30 70" stroke="#c9a9b6" strokeWidth="12" strokeLinecap="round" /></svg></button>}
    </div>}
    <div className="stg-bar">
      {show.moves.map((m, i) => <button key={i} type="button" className={`card stg-slot ${sel === i ? 'now' : ''} ${m ? 'full' : ''} ${phase === 'play' && m && show.moves.slice(0, i).filter(Boolean).length === playing ? 'live' : ''}`} aria-label={`동작 ${i + 1}번째 칸${m ? ': ' + POSES[m][0] : ''}`} onClick={() => pickSlot(i)}>{m ? <PoseIcon p={m} /> : <b>{i + 1}</b>}</button>)}
      <i className="stg-gap" aria-hidden />
      {phase === 'play' ? <Btn label="공연 멈추기" className="big stg-play" onTap={() => { sfx.tap(); make() }}><StopIcon /></Btn> : <Btn label={phase === 'done' ? '다시 보기' : '공연 시작'} className={`go big stg-play ${ready && phase === 'make' ? 'stg-pulse' : ''}`} onTap={play}>{phase === 'done' ? <ReplayIcon /> : <PlayIcon />}</Btn>}
      {phase === 'done' ? <><Btn label="사진 찍기" className="stg-cam" onTap={() => void snap()}><CameraIcon /></Btn><Btn label="더 꾸미기" className="stg-more" onTap={() => { sfx.pop(); make(); say('더 꾸며 볼까? 동작도 바꿀 수 있어.', 'You can change it.') }}><img src={art('icon-wand')} alt="" draggable={false} /></Btn></>
        : <HoldBtn label="동작 모두 비우기 (길게 누르기)" className={ready && phase === 'make' ? '' : 'off'} onDone={() => { if (phase !== 'make') return; change((s) => ({ ...s, moves: s.moves.map(() => null) })); setSel(0); setTab(null); sfx.pop(); say('동작 칸을 비웠어. 새로 골라 봐!', 'All clear. Choose a move.') }}><ReplayIcon /></HoldBtn>}
    </div>
    {shot && phase === 'done' && <img className="stg-shot" src={shot} alt="공연 사진" />}
  </div>
}
const RainbowArt = () => <g>{['#ff9aa8', '#ffd166', '#9be0a8', '#8fd0f5', '#c9a2f0'].map((c, i) => <path key={c} d={`M${-150 + i * 16} 950a${90 - i * 16} ${90 - i * 16} 0 0 1 ${180 - i * 32} 0`} fill="none" stroke={c} strokeWidth="16" />)}</g>
function ArtThumb({ id }: { id: string }) {
  const b = usePhotoBlob(id), [u, setU] = useState<string>()
  useEffect(() => { if (!b) return; const x = URL.createObjectURL(b); setU(x); return () => URL.revokeObjectURL(x) }, [b])
  return u ? <img src={u} alt="" draggable={false} /> : null
}
const PlayIcon = () => <svg viewBox="0 0 64 64"><path d="M24 16v32l26-16z" fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" /></svg>
const StopIcon = () => <svg viewBox="0 0 64 64"><rect x="18" y="18" width="28" height="28" rx="7" fill="#c98aa0" /></svg>

function Tint({ l }: { l: Light }) {
  const t = TINT[l]
  return <g style={{ mixBlendMode: t.mode, pointerEvents: 'none' }} opacity={t.a}>
    {Array.isArray(t.c) ? <><defs><linearGradient id="stgrb">{t.c.map((c, i) => <stop key={i} offset={i / (t.c.length - 1)} stopColor={c} />)}</linearGradient></defs><rect x="-300" width="1600" height="1300" fill="url(#stgrb)" /></> : <rect x="-300" width="1600" height="1300" fill={t.c} />}
  </g>
}

// ---------------------------------------------------------------- 그림 단추
function LightIcon({ l }: { l: Light }) {
  return <svg viewBox="0 0 100 100">
    {l === 'sun' && <><circle cx="50" cy="50" r="22" fill="#ffd166" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M50 12v12" stroke="#ffb020" strokeWidth="7" strokeLinecap="round" transform={`rotate(${i * 45} 50 50)`} />)}</>}
    {l === 'moon' && <><circle cx="50" cy="50" r="40" fill="#3d4fa0" /><path d="M58 22a28 28 0 1 0 0 56 22 22 0 1 1 0-56z" fill="#fff2b3" /><circle cx="74" cy="30" r="3" fill="#fff" /><circle cx="70" cy="70" r="2.5" fill="#fff" /></>}
    {l === 'pink' && <><circle cx="50" cy="50" r="38" fill="#ffd3e6" /><path d="M50 74 28 52a13 13 0 0 1 22-15 13 13 0 0 1 22 15z" fill="#ff7fbf" /></>}
    {l === 'rainbow' && ['#ff7a7a', '#ffd166', '#8ad18a', '#7cc6ff', '#c9a2f0'].map((c, i) => <path key={c} d={`M${14 + i * 7} 72a${36 - i * 7} ${36 - i * 7} 0 0 1 ${72 - i * 14} 0`} fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" />)}
  </svg>
}
const PoseIcon = ({ p }: { p: Pose }) => <img src={art('move-' + p)} alt="" draggable={false} />
const ReplayIcon = () => <svg viewBox="0 0 64 64"><path d="M46 20a18 18 0 1 0 4 16" fill="none" stroke="#7a5cc0" strokeWidth="7" strokeLinecap="round" /><path d="M40 10l10 10-12 4z" fill="#7a5cc0" /></svg>
