// 미술 연구소 둘째 묶음 (기획 G04·G05·G06)
//  색유리 창: 창 칸마다 색유리를 끼우고(두 장까지 겹친다), 해를 끌어 옮기면 바닥의 빛 무늬가 움직이고 길어지고 흐려진다. 사진으로 남긴다.
//  동물 그림자 극장: 등불과 막 사이의 인형을 끌어 그림자 크기를 바꾸고, 돌려서 방향을 바꾼다. 막에 비친 모양과 맞추어 보고, 끝엔 마음대로 공연.
//  나의 전시회: 사진첩의 작품(없으면 기본 그림)을 액자 셋에 걸고, 액자와 벽 꾸밈을 고르면 친구들이 둘러본다. 순위·좋아요는 없다.
import { useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { Btn, CameraIcon, Confetti, DragCard, NextIcon, svgPoint } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { keepPhoto, useGame } from '../core/store'
import { Pic } from '../album/Pic'
import bgRoom from '../english/scene/l6-room-bg.webp'
import bgStage from '../english/scene/l4-stage-bg.webp'
import bgShow from '../english/scene/show-bg.webp'
import rabbitPic from '../english/word/rabbit.webp'
import birdPic from '../english/word/bird.webp'
import catPic from '../english/word/cat.webp'
import duckPic from '../english/word/duck.webp'
import butterflyPic from '../english/word/butterfly.webp'
import turtlePic from '../english/word/turtle.webp'
import girlHi from '../english/scene/friend-hello.webp'
import catFriend from '../english/scene/picnic-cat.webp'
import { jo } from '../think/art'
import { Frame, snapSvg, useLater } from './kit'
import './lab2.css'

type RGB = [number, number, number]
/** 끌어 놓은 자리(손가락 자리와 조금 위)에 있는 것 */
const hitAt = (e: { clientX: number; clientY: number }, sel: string) => { for (const dy of [0, 24, -24]) { const el = document.elementFromPoint(e.clientX, e.clientY + dy)?.closest(sel); if (el) return el } return null }
const hex = (c: RGB) => `rgb(${c.map(Math.round).join(',')})`

// ---------------------------------------------------------------- G04 색유리 창
const GLASS: { ko: string; en: string; c: RGB }[] = [
  { ko: '빨강', en: 'Red', c: [255, 105, 120] }, { ko: '노랑', en: 'Yellow', c: [255, 222, 90] }, { ko: '파랑', en: 'Blue', c: [105, 170, 255] },
  { ko: '초록', en: 'Green', c: [120, 222, 140] }, { ko: '보라', en: 'Purple', c: [190, 140, 255] },
]
/** 창 칸: 위쪽 반달 하나, 아래 네모 넷 (400×300 안) */
const PANES = ['M150 40a50 30 0 0 1 100 0z', 'M150 44h48v50h-48z', 'M202 44h48v50h-48z', 'M150 98h48v52h-48z', 'M202 98h48v52h-48z']
const LIGHT: RGB = [255, 248, 214]
const through = (ls: number[]): RGB => ls.reduce<RGB>((a, g) => a.map((v, i) => (v * GLASS[g].c[i]) / 255) as RGB, LIGHT) // 유리를 겹치면 빛이 걸러진다 (곱한다)
export function Glass({ back }: { back: () => void }) {
  const [panes, setPanes] = useState<number[][]>(() => PANES.map(() => [])), [tool, setTool] = useState(0), [sun, setSun] = useState(0.3), [shots, setShots] = useState(0)
  const said = useRef({ glass: false, sun: false, two: false }), svg = useRef<SVGSVGElement>(null), bar = useRef<SVGSVGElement>(null), last = useRef(0)
  const later = useLater()
  const h = 1 - (2 * sun - 1) ** 2 // 해 높이: 가운데가 가장 높다
  const k = (0.5 - sun) * 1.8, sy = 0.78 - h * 0.34, bright = 0.32 + h * 0.5 // 해가 낮으면 무늬가 길고 흐리다
  const put = (i: number, g = tool) => {
    const cur = panes[i], next = cur.length >= 2 ? [g] : [...cur, g]
    setPanes((p) => p.map((x, j) => (j === i ? next : x))); sfx.put()
    if (!said.current.glass) { said.current.glass = true; later(() => say('바닥에 색 빛이 생겼지? 해를 끌어 옮겨 봐!', 'Drag the sun!'), 500) }
    else if (next.length === 2 && !said.current.two) { said.current.two = true; say(`유리 두 장을 겹치면 빛이 걸러져서 ${jo(nameOf(next), '이', '가')} 돼. 물감 섞기랑은 조금 달라!`, 'Two glasses together!') }
    else say(GLASS[g].ko + ' 유리!', GLASS[g].en + ' glass!')
  }
  const clear = () => { setPanes(PANES.map(() => [])); sfx.pop(); say('유리를 모두 뺐어.', 'All clear.') }
  const nameOf = (ls: number[]) => { const c = through(ls); return c[0] > 180 && c[1] > 150 && c[2] < 120 ? '주황빛' : c[1] > c[0] && c[1] > c[2] * 0.9 ? '초록빛' : c[2] > c[1] && c[0] > c[1] ? '보랏빛' : '어두운 빛' }
  const drag = (e: RPE) => {
    if (!bar.current || !(e.buttons || e.pointerType === 'touch')) return
    const p = svgPoint(bar.current, e), s = Math.max(0, Math.min(1, (p.x - 30) / 340)); setSun(s)
    if (performance.now() - last.current > 160) { last.current = performance.now(); sfx.swish() }
    if (!said.current.sun && Math.abs(s - 0.3) > 0.2) { said.current.sun = true; say(s > 0.5 ? '해가 옮겨 가니 빛 무늬가 반대쪽으로 갔어! 해가 낮으면 무늬가 길어지고 흐려져.' : '빛 무늬가 움직였어!', 'The light moved!') }
  }
  const photo = async () => {
    if (!svg.current) return
    sfx.snap(); setShots((x) => x + 1)
    const b = await snapSvg(svg.current); if (b) await keepPhoto('art', b)
    say('찰칵! 빛의 방을 사진첩에 넣었어.', 'Click! Into the photo book.')
  }
  if (import.meta.env.DEV) (window as unknown as { glass: unknown }).glass = { panes, sun, h, shots }
  return <Frame bg={bgRoom} back={back} className="lglass">
    <svg ref={svg} className="lglassroom" viewBox="0 0 400 300" aria-label="빛의 방">
      <rect width="400" height="196" fill="#f3e3cf" /><rect y="196" width="400" height="104" fill="#d9b48a" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${i * 64 - 20} 300L${i * 64 + 10} 196`} stroke="#c99f74" strokeWidth="3" />)}
      <path d="M140 160V40a60 40 0 0 1 120 0v120z" fill="#b98a62" />
      <path d="M150 150V40a50 30 0 0 1 100 0v110z" fill={hex([150 + h * 80, 200 + h * 30, 255])} />
      <circle cx={160 + sun * 80} cy={120 - h * 80} r="16" fill="#ffe98a" />
      {panes.map((ls, i) => <path key={i} d={PANES[i]} fill={ls.length ? hex(through(ls)) : '#ffffff'} opacity={ls.length ? 0.82 : 0.18} />)}
      <path d="M150 42h100M200 42v108M150 96h100" stroke="#b98a62" strokeWidth="5" />
      <g transform={`matrix(1 0 ${k} ${sy} 0 ${198 - 12 * sy})`}>
        {panes.map((ls, i) => <path key={i} d={PANES[i]} fill={hex(through(ls))} opacity={bright * (ls.length ? 0.95 : 0.55)} />)}
      </g>
      {PANES.map((d, i) => <path key={i} d={d} fill="transparent" role="button" aria-label={`${i + 1}번 창 칸`} onClick={() => put(i)} />)}
    </svg>
    <svg ref={bar} className="lsunbar" viewBox="0 0 400 100" aria-label="해 옮기기" onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); drag(e) }} onPointerMove={drag}>
      <path d="M30 70Q200 -18 370 70" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="4 12" strokeLinecap="round" />
      <g transform={`translate(${30 + sun * 340} ${70 - h * 44})`} className="lsun"><circle r="34" fill="transparent" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0-30v-8" stroke="#ffb02e" strokeWidth="5" strokeLinecap="round" transform={`rotate(${a})`} />)}<circle r="22" fill="#ffd84d" stroke="#fff" strokeWidth="4" /></g>
    </svg>
    <div className="tray lglasses">{GLASS.map((g, i) => <DragCard key={g.ko} label={g.ko + ' 유리'} on={tool === i} art={<svg viewBox="0 0 60 60"><rect x="10" y="8" width="40" height="44" rx="8" fill={hex(g.c)} opacity=".8" /><path d="M18 16l10 0-14 22z" fill="#fff" opacity=".7" /></svg>} onTap={() => { setTool(i); sfx.pick(); say(g.ko + ' 유리!', g.en + ' glass!') }} onDrop={(e) => { setTool(i); const n = hitAt(e, '[aria-label$="창 칸"]')?.getAttribute('aria-label')?.match(/^(\d)번/); if (n) put(+n[1] - 1, i); else { sfx.tap(); say('창 칸에 놓아 줘!', 'Put it on the window!') } }} />)}</div>
    <div className="lside">
      <Btn label="유리 모두 빼기" onTap={clear}><svg viewBox="0 0 64 64"><rect x="14" y="10" width="36" height="44" rx="8" fill="#e8f6ff" stroke="#8fb9e0" strokeWidth="4" /><path d="M22 22l20 20M42 22 22 42" stroke="#8fb9e0" strokeWidth="5" strokeLinecap="round" /></svg></Btn>
      <Btn label="사진 찍기" className="lcam" onTap={photo}><CameraIcon /></Btn>
    </div>
  </Frame>
}

// ---------------------------------------------------------------- G05 동물 그림자 극장
type Pup = 'rabbit' | 'bird' | 'cat' | 'duck' | 'butterfly' | 'turtle'
const PUP: Record<Pup, { ko: string; en: string; pic: string; hint: string }> = {
  rabbit: { ko: '토끼', en: 'Rabbit', pic: rabbitPic, hint: '귀가 긴 친구' }, bird: { ko: '새', en: 'Bird', pic: birdPic, hint: '날개가 있는 친구' }, cat: { ko: '고양이', en: 'Cat', pic: catPic, hint: '꼬리가 긴 친구' },
  duck: { ko: '오리', en: 'Duck', pic: duckPic, hint: '납작한 부리 친구' }, butterfly: { ko: '나비', en: 'Butterfly', pic: butterflyPic, hint: '날개가 큰 친구' }, turtle: { ko: '거북이', en: 'Turtle', pic: turtlePic, hint: '등딱지가 있는 친구' },
}
const PUPS = Object.keys(PUP) as Pup[]
/** 판마다: 맞출 모양(여럿이면 모두 정답), 보여 줄 그림자 크기(없으면 크기 상관없음), 방향(1 오른쪽, -1 왼쪽, 0 상관없음), 고를 인형 */
const SHADOW_ROUNDS: { ok: Pup[]; size?: number; dir: number; cards: Pup[]; ko: string; en: string }[] = [
  { ok: ['rabbit'], dir: 0, cards: ['duck', 'rabbit', 'turtle'], ko: '막에 비친 그림자는 누구일까? 인형을 골라 등불 앞에 세워 봐.', en: 'Whose shadow is it?' },
  { ok: ['bird'], size: 110, dir: 0, cards: ['bird', 'cat', 'turtle'], ko: '이번엔 커다란 그림자야! 인형을 골라서 크기를 맞춰 봐.', en: 'Make a big shadow!' },
  { ok: ['cat'], size: 64, dir: -1, cards: ['rabbit', 'cat', 'duck'], ko: '왼쪽을 보는 작은 그림자! 크기랑 방향을 맞춰 볼까?', en: 'A small shadow looking left!' },
  { ok: ['bird', 'butterfly', 'duck'], dir: 0, cards: ['turtle', 'butterfly', 'bird', 'duck'], ko: '날개가 있는 친구 그림자를 만들어 볼까? 여러 친구가 될 수 있어.', en: 'A friend with wings!' },
]
const LAMP = 24, SCREEN = 300
const shadowSize = (x: number) => Math.round(54 * ((SCREEN - LAMP) / (x - LAMP)) * 0.42)
export function Shadow({ back }: { back: () => void }) {
  const [r, setR] = useState(0), [pup, setPup] = useState<Pup | null>(null), [x, setX] = useState(150), [dir, setDir] = useState(1), [won, setWon] = useState(false), [party, setParty] = useState(0), [dance, setDance] = useState(0)
  const wrong = useRef(0), svg = useRef<SVGSVGElement>(null), last = useRef(0), moved = useRef(false)
  const later = useLater()
  const free = r >= SHADOW_ROUNDS.length, R = SHADOW_ROUNDS[Math.min(r, SHADOW_ROUNDS.length - 1)]
  const size = shadowSize(x)
  const start = (n: number) => { setR(n); setPup(null); setWon(false); setDir(1); setX(150); wrong.current = 0; if (n < SHADOW_ROUNDS.length) say(SHADOW_ROUNDS[n].ko, SHADOW_ROUNDS[n].en); else say('이제 마음대로 그림자 공연을 해 보자! 인형을 고르고 옮기고 돌려 봐.', 'Make your own shadow show!') }
  // 맞는지 보기: 모양 → 크기 → 방향 차례로 한 가지씩만 알려 준다
  const check = (p: Pup, xx: number, d: number, talk: boolean) => {
    if (free || won) return
    if (!R.ok.includes(p)) {
      if (!talk) return
      wrong.current += 1
      return say(`이건 ${PUP[p].ko} 그림자야! 막의 그림자는 ${R.ok.length > 1 ? '날개가 있는 친구' : PUP[R.ok[0]].hint}야. 다른 인형도 세워 볼까?`, `That's a ${PUP[p].en.toLowerCase()}!`)
    }
    const s = shadowSize(xx)
    if (R.size && Math.abs(s - R.size) > 16) { if (talk) say(s < R.size ? '그림자가 작네! 인형을 등불 쪽으로 가까이 끌어 봐.' : '그림자가 크네! 인형을 막 쪽으로 끌어 봐.', s < R.size ? 'Closer to the lamp!' : 'Closer to the screen!'); return }
    if (R.dir && d !== R.dir) { if (talk) say('모양은 맞았어! 그런데 그림자가 반대쪽을 보네. 돌리기 단추를 눌러 봐.', 'Turn it around!'); return }
    setWon(true); setParty((q) => q + 1); sfx.yay()
    say(`${PUP[p].ko} 그림자다! ${R.size ? (R.size > 90 ? '등불에 가까우면 그림자가 커지지.' : '막에 가까우면 그림자가 작아지지.') : ''}`, `It's a ${PUP[p].en.toLowerCase()}!`)
    later(() => start(r + 1), 3200)
  }
  const pick = (p: Pup) => { setPup(p); sfx.pop(); if (free) return say(PUP[p].ko + '!', PUP[p].en + '!'); later(() => check(p, x, dir, true), 400) }
  const move = (e: RPE) => {
    if (!svg.current || !pup || !(e.buttons || e.pointerType === 'touch')) return
    const nx = Math.max(70, Math.min(232, svgPoint(svg.current, e).x)); setX(nx); moved.current = true
    if (performance.now() - last.current > 200) { last.current = performance.now(); sfx.swish() }
  }
  const turn = () => { if (!pup) return; const d = -dir; setDir(d); sfx.swish(); if (free) say('빙그르르!', 'Turn!'); else later(() => check(pup, x, d, true), 300) }
  const ok = SHADOW_ROUNDS[r]?.ok[0]
  if (import.meta.env.DEV) (window as unknown as { shadow: unknown }).shadow = { r, pup, x, size, dir, won, free }
  return <Frame bg={bgStage} back={back} steps={SHADOW_ROUNDS.length + 1} at={r} className="lshadow">
    <Confetti k={party} />
    <svg ref={svg} className="lstage" viewBox="0 0 400 260" aria-label="그림자 무대" onPointerMove={move} onPointerUp={() => { if (pup && moved.current) { moved.current = false; check(pup, x, dir, true) } }}>
      <defs><filter id="lsoft"><feGaussianBlur stdDeviation="1.4" /></filter></defs>
      <rect width="400" height="260" rx="24" fill="#2c2546" />
      <path d={`M${LAMP} 150L${SCREEN} 18V242z`} fill="#fff3c4" opacity=".14" />
      <rect x={SCREEN} y="14" width="88" height="232" rx="10" fill="#fff6e0" />
      {!free && !won && !R.size && R.ok.length === 1 && <image href={PUP[R.ok[0]].pic} x={SCREEN + 44 - 40} y={130 - 40} width="80" height="80" className="lghost" />}
      {!free && !won && R.size && <image href={PUP[ok!].pic} x={SCREEN + 44 - R.size / 2} y={130 - R.size / 2} width={R.size} height={R.size} className="lghost" transform={R.dir < 0 ? `translate(${2 * (SCREEN + 44)} 0) scale(-1 1)` : undefined} />}
      {pup && <g className={`lshade ${dance ? 'dance' : ''}`} key={dance} filter="url(#lsoft)"><image href={PUP[pup].pic} x={SCREEN + 44 - size / 2} y={130 - size / 2} width={size} height={size} className="lsil" transform={dir < 0 ? `translate(${2 * (SCREEN + 44)} 0) scale(-1 1)` : undefined} /></g>}
      {won && pup && <image href={PUP[pup].pic} x={SCREEN + 44 - size / 2} y={130 - size / 2} width={size} height={size} className="lreveal" transform={dir < 0 ? `translate(${2 * (SCREEN + 44)} 0) scale(-1 1)` : undefined} />}
      <g transform={`translate(${LAMP} 150)`}><circle r="22" fill="#ffe27a" opacity=".35" /><circle r="12" fill="#fff3b0" /><path d="M-10 14h20l6 70h-32z" fill="#8a6a50" /></g>
      {pup && <g className="lpup" role="button" aria-label="인형 옮기기" onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId) }}>
        <path d={`M${x} 160v90`} stroke="#c9915a" strokeWidth="6" strokeLinecap="round" />
        <image href={PUP[pup].pic} x={x - 27} y="104" width="54" height="54" transform={dir < 0 ? `translate(${2 * x} 0) scale(-1 1)` : undefined} />
        <rect x={x - 36} y="96" width="72" height="160" fill="transparent" />
      </g>}
    </svg>
    <div className="lpups">{(free ? PUPS : R.cards).map((p) => <Btn key={p} label={PUP[p].ko + ' 인형'} on={pup === p} className={`lpupc ${!free && wrong.current >= 2 && R.ok.includes(p) && !won ? 'call' : ''}`} onTap={() => pick(p)}><img src={PUP[p].pic} alt="" draggable={false} /></Btn>)}</div>
    <div className="lside">
      {pup && <Btn label="인형 돌리기" onTap={turn}><svg viewBox="0 0 64 64"><path d="M14 30a18 18 0 0 1 32-10M50 34a18 18 0 0 1-32 10" fill="none" stroke="#8fb9e0" strokeWidth="6" strokeLinecap="round" /><path d="M48 10v12H36M16 54V42h12" fill="none" stroke="#8fb9e0" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg></Btn>}
      {free && pup && <Btn label="공연하기" className="call" onTap={() => { setDance((d) => d + 1); sfx.twinkle(); say(`${PUP[pup].ko} 그림자 공연! 짜잔!`, 'Ta-da!') }}><svg viewBox="0 0 64 64"><path d="M22 14v30a8 8 0 1 1-4-7V20l26-6v24a8 8 0 1 1-4-7V8z" fill="#ff9db5" /></svg></Btn>}
    </div>
  </Frame>
}

// ---------------------------------------------------------------- G06 나의 전시회
type Work = { id: string; photo?: string; art?: ReactNode }
const DEFAULT_WORKS: Work[] = [
  { id: 'd-sun', art: <svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice"><rect width="120" height="90" fill="#bfe6ff" /><circle cx="92" cy="22" r="13" fill="#ffd84d" /><path d="M0 70q30-20 60 0t60 0v20H0z" fill="#9edc8a" /><path d="M30 70V50l14-12 14 12v20z" fill="#ff9db5" /><rect x="40" y="58" width="8" height="12" fill="#fff" /></svg> },
  { id: 'd-rain', art: <svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice"><rect width="120" height="90" fill="#fffaf0" />{['#ff8fb1', '#ffd166', '#8ad18a', '#7cc6ff', '#c9a2f0'].map((c, i) => <path key={c} d={`M${14 + i * 8} 80a${46 - i * 8} ${46 - i * 8} 0 0 1 ${92 - i * 16} 0`} fill="none" stroke={c} strokeWidth="8" />)}</svg> },
  { id: 'd-fish', art: <svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice"><rect width="120" height="90" fill="#8fd0f5" /><path d="M30 45c14-20 44-20 56 0-12 20-42 20-56 0zM86 45l18-14v28z" fill="#ffa36b" /><circle cx="44" cy="42" r="4" fill="#5a4030" />{[20, 60, 100].map((cx) => <circle key={cx} cx={cx} cy={cx / 4 + 10} r="4" fill="none" stroke="#fff" strokeWidth="2" />)}</svg> },
]
const FRAMES = [{ ko: '금빛 액자', c: '#e9b949' }, { ko: '나무 액자', c: '#b98a62' }, { ko: '분홍 액자', c: '#ff9db5' }]
const THEMES = [{ ko: '꽃', wall: '#fff0f3', icon: <path d="M32 30c-8-14 8-22 0-8 8-14 24-6 8 4 16 0 14 18 0 10 8 14-8 20-8 6 0 14-16 8-8-6-14 8-18-8-4-10-14-6-6-20 12-6z" fill="#ff9db5" /> }, { ko: '별', wall: '#eef0ff', icon: <path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill="#ffd166" /> }, { ko: '바다', wall: '#e8f7ff', icon: <path d="M6 36q7-8 13 0t13 0 13 0 13 0v18H6z" fill="#7cc6ff" /> }]
export function Show({ back }: { back: () => void }) {
  const photos = useGame((g) => g.s.photos)
  const works: Work[] = [...photos.slice(0, 9).map((p) => ({ id: p.id, photo: p.id })), ...DEFAULT_WORKS]
  const [wall, setWall] = useState<(string | null)[]>([null, null, null]), [frames, setFrames] = useState([0, 1, 2]), [theme, setTheme] = useState(0), [pick, setPick] = useState<string | null>(null)
  const [tour, setTour] = useState<number | null>(null), [big, setBig] = useState<number | null>(null), [party, setParty] = useState(0)
  const later = useLater()
  const art = (id: string | null) => { const w = works.find((x) => x.id === id); return w ? (w.photo ? <Pic id={w.photo} /> : w.art) : null }
  const hang = (i: number, id = pick) => {
    if (tour !== null) return
    if (!id) { if (wall[i]) { const f = frames.map((v, j) => (j === i ? (v + 1) % FRAMES.length : v)); setFrames(f); sfx.pop(); say(FRAMES[f[i]].ko + '!', 'A new frame!') } else say('먼저 아래에서 작품을 골라 줘!', 'Pick a picture first!'); return }
    setWall((w) => w.map((v, j) => (j === i ? id : v === id ? null : v))); setPick(null); sfx.put()
    say(wall.filter(Boolean).length >= 2 ? '전시회 준비 끝! 친구들을 불러 볼까?' : '걸었다! 액자를 누르면 액자 모양이 바뀌어.', 'Hung it up!')
  }
  const comments = ['우와, 색이 알록달록해!', '이 그림은 어떤 이야기일까?', '이 색이 참 따뜻하다!', '여기 모양이 재미있어!', '보고 있으니 기분이 좋아져!']
  const startTour = () => {
    const spots = wall.map((v, i) => (v ? i : -1)).filter((i) => i >= 0)
    if (!spots.length) return
    sfx.hi(); say('친구들이 전시회를 보러 왔어!', 'Friends are here!')
    spots.forEach((i, n) => later(() => { setTour(i); sfx.pop(); say(comments[(i + n + theme) % comments.length], 'Wow!') }, 1800 + n * 2600))
    later(() => { setTour(-1); setParty((p) => p + 1); sfx.yay(); say('멋진 전시회였어! 보여 줘서 고마워. 작품 이야기를 가족에게도 들려줄래?', 'Thank you for the show!') }, 1800 + spots.length * 2600)
    later(() => setTour(null), 4800 + spots.length * 2600)
  }
  const hung = wall.map((v, i) => (v ? i : -1)).filter((i) => i >= 0)
  if (import.meta.env.DEV) (window as unknown as { show: unknown }).show = { wall, frames, theme, tour, big, works: works.length }
  return <Frame bg={bgShow} back={back} className="lshow">
    <Confetti k={party} />
    <div className="lwall" style={{ background: THEMES[theme].wall }}>
      <svg className="lwalldeco" viewBox="0 0 64 64" aria-hidden>{THEMES[theme].icon}</svg>
      {wall.map((id, i) => <button key={i} type="button" className={`lframe ${id ? 'full' : ''} ${tour === i ? 'look' : ''}`} style={{ borderColor: FRAMES[frames[i]].c }} aria-label={`${i + 1}번 액자`} onClick={() => hang(i)}>{id ? art(id) : <svg viewBox="0 0 64 64"><path d="M32 18v28M18 32h28" stroke="#e0cdb0" strokeWidth="6" strokeLinecap="round" /></svg>}</button>)}
      {tour !== null && <div className={`lvisit ${tour >= 0 ? 'at' + tour : 'bye'}`} aria-hidden><img src={girlHi} alt="" /><img src={catFriend} alt="" className="small" /></div>}
    </div>
    <div className="tray lworks">{works.map((w) => <DragCard key={w.id} label="작품" on={pick === w.id} className={wall.includes(w.id) ? 'used' : ''} art={w.photo ? <Pic id={w.photo} /> : w.art} onTap={() => { setPick(w.id); sfx.pick(); say('어느 액자에 걸까?', 'Which frame?') }} onDrop={(e) => { const n = hitAt(e, '.lframe')?.getAttribute('aria-label')?.match(/^(\d)번/); if (n) hang(+n[1] - 1, w.id); else { setPick(w.id); say('액자에 놓아 줘!', 'Put it in a frame!') } }} />)}</div>
    <div className="lside">
      {THEMES.map((t, i) => <Btn key={t.ko} label={t.ko + ' 꾸밈'} on={theme === i} onTap={() => { setTheme(i); sfx.pop(); say(t.ko + ' 전시회!', 'A new theme!') }}><svg viewBox="0 0 64 64">{t.icon}</svg></Btn>)}
    </div>
    {hung.length > 0 && tour === null && <div className="lshowgo">
      <Btn label="크게 보기" onTap={() => { setBig(0); sfx.pop(); say('하나씩 크게 보자!', "Let's look closely!") }}><svg viewBox="0 0 64 64"><rect x="8" y="12" width="48" height="40" rx="8" fill="#fff" stroke="#8fb9e0" strokeWidth="4" /><path d="M24 24l18 8-18 8z" fill="#8fb9e0" /></svg></Btn>
      <Btn label="친구들 부르기" className="go big call" onTap={startTour}><NextIcon /></Btn>
    </div>}
    {big !== null && <div className="lbig" role="button" aria-label="다음 작품" onClick={() => { const n = big + 1; if (n >= hung.length) { setBig(null); say('다 봤어!', 'All done!') } else { setBig(n); sfx.pop() } }}><div className="lframe full" style={{ borderColor: FRAMES[frames[hung[big]]].c }}>{art(wall[hung[big]])}</div></div>}
  </Frame>
}

// 메뉴 그림
export const GlassIcon = () => <svg viewBox="0 0 100 100"><path d="M24 86V34a26 20 0 0 1 52 0v52z" fill="#b98a62" /><path d="M30 82V34a20 15 0 0 1 40 0v48z" fill="#bfe6ff" /><path d="M30 34a20 15 0 0 1 40 0z" fill="#ffde5a" opacity=".85" /><path d="M30 36h19v22H30z" fill="#ff6978" opacity=".8" /><path d="M51 36h19v22H51z" fill="#69aaff" opacity=".8" /><path d="M30 60h19v22H30z" fill="#78de8c" opacity=".8" /><path d="M51 60h19v22H51z" fill="#be8cff" opacity=".8" /></svg>
export const ShadowIcon = () => <svg viewBox="0 0 100 100"><rect x="8" y="14" width="84" height="72" rx="14" fill="#2c2546" /><rect x="58" y="22" width="28" height="56" rx="6" fill="#fff6e0" /><path d="M66 64c0-8 4-14 8-16-1-6 0-14 2-16 2 2 2 9 1 15 3-5 6-9 8-9 0 4-3 9-6 12 2 2 3 8 2 14z" fill="#2c2546" /><circle cx="18" cy="54" r="8" fill="#ffe27a" /><path d="M18 54L58 26v48z" fill="#fff3c4" opacity=".25" /></svg>
export const ShowIcon = () => <svg viewBox="0 0 100 100"><rect x="6" y="14" width="88" height="64" rx="12" fill="#fff0f3" /><rect x="14" y="26" width="22" height="28" rx="3" fill="#bfe6ff" stroke="#e9b949" strokeWidth="4" /><rect x="40" y="22" width="22" height="34" rx="3" fill="#fffaf0" stroke="#b98a62" strokeWidth="4" /><rect x="66" y="26" width="22" height="28" rx="3" fill="#8fd0f5" stroke="#ff9db5" strokeWidth="4" /><circle cx="30" cy="80" r="8" fill="#ffd6c2" /><circle cx="70" cy="80" r="8" fill="#ffb36b" /></svg>
