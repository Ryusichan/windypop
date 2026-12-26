// 미술 연구소 (기획 G01·G02·G03)
//  종이배: 반짝이는 점을 차례로 톡톡 이어 배를 그리고, 색을 골라 칠하고, 바람 방향을 골라 물 위에 띄운다.
//  꽃밭 도장: 도장과 크기를 골라 풀밭에 콩콩 찍는다. 되돌리기가 있고, 바람을 불면 찍은 것이 살랑인다. 끝이 없다.
//  물감 실험: 빨강·노랑·파랑 물감을 원하는 만큼 떨어뜨리고 접시를 문질러 섞는다. 새 색 이름을 듣고, 그 색으로 그림을 칠한다.
import { useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { Btn, Confetti, NextIcon, UndoIcon, svgPoint } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { ART, jo } from '../think/art'
import { WindIcon } from '../think/Shape'
import bgSea from '../english/scene/l7-yard-bg.webp'
import bgMeadow from '../english/scene/l3-garden-bg.webp'
import bgPaint from '../english/scene/paint-bg.webp'
import { Frame, useLater } from './kit'

const COLORS = ['#ff8fb1', '#7cc6ff', '#ffd166', '#8ad18a', '#c9a2f0', '#ffa36b']
const CNAME: Record<string, [string, string]> = { '#ff8fb1': ['분홍', 'Pink'], '#7cc6ff': ['파랑', 'Blue'], '#ffd166': ['노랑', 'Yellow'], '#8ad18a': ['초록', 'Green'], '#c9a2f0': ['보라', 'Purple'], '#ffa36b': ['주황', 'Orange'] }

// ---------------------------------------------------------------- G01 종이배
const HULL = [[80, 180], [320, 180], [280, 236], [120, 236]], SAIL = [[200, 50], [200, 170], [104, 170]]
const LINES = [...HULL.map((_, i) => i), ...SAIL.map((_, i) => 4 + i)] // 이을 차례: 배 몸 넷, 돛 셋
const PTS = [...HULL, ...SAIL]
export function Boat({ back }: { back: () => void }) {
  const [n, setN] = useState(0), [phase, setPhase] = useState<'draw' | 'paint' | 'sail'>('draw'), [pen, setPen] = useState(COLORS[0])
  const [fill, setFill] = useState<{ hull?: string; sail?: string; flag?: string }>({}), [wind, setWind] = useState(0), [party, setParty] = useState(0)
  const later = useLater()
  // n: 이은 점 수 (0~7). 배 몸 넷을 다 이으면 처음 점으로 닫히고, 돛 셋도 그렇다
  const tapDot = (i: number) => {
    if (phase !== 'draw' || LINES[n] !== i) { if (phase === 'draw') { sfx.tap(); say('반짝이는 점을 눌러 줘!', 'Tap the sparkly dot!') } return }
    const m = n + 1; setN(m); sfx.pick()
    if (m === 4) { sfx.snap(); say('배 몸 완성! 이번엔 돛을 그려 볼까?', 'Now the sail!') }
    if (m === 7) { sfx.twinkle(); setPhase('paint'); say('종이배 완성! 색을 골라 칠해 줘.', 'Now color your boat!') }
  }
  const paint = (k: 'hull' | 'sail' | 'flag') => { if (phase !== 'paint') return; const f = { ...fill, [k]: pen }; setFill(f); sfx.pop(); if (f.hull && f.sail) later(() => say('다 칠했으면 물에 띄워 보자!', "Let's float it!"), 500) }
  const blow = (d: number) => { setWind(d); sfx.blow(); setParty((p) => p + 1); say(d < 0 ? '바람이 왼쪽으로 휘이잉!' : '바람이 오른쪽으로 휘이잉!', 'Whoosh!') }
  const poly = (ps: number[][], k: number) => ps.slice(0, k).map((p) => p.join(',')).join(' ')
  if (import.meta.env.DEV) (window as unknown as { boat: unknown }).boat = { n, phase, fill, wind }
  return <Frame bg={phase === 'sail' ? bgSea : bgMeadow} back={back} steps={3} at={['draw', 'paint', 'sail'].indexOf(phase)}>
    <Confetti k={party} />
    <svg className={`lboat ${phase} ${wind < 0 ? 'left' : wind > 0 ? 'right' : ''}`} key={phase === 'sail' ? 'w' + wind + party : 'b'} viewBox="0 0 400 300" aria-label="종이배">
      {phase !== 'sail' && <rect x="20" y="20" width="360" height="270" rx="36" fill="#fff8ec" opacity=".85" />}
      <g className="hullg">
        {n >= 4 ? <polygon points={poly(HULL, 4)} fill={fill.hull ?? '#ffffff'} stroke="#8a6a50" strokeWidth="5" strokeLinejoin="round" onClick={() => paint('hull')} /> : <polyline points={poly(HULL, n)} fill="none" stroke="#8a6a50" strokeWidth="5" strokeLinecap="round" />}
        {n >= 7 ? <polygon points={poly(SAIL, 3)} fill={fill.sail ?? '#ffffff'} stroke="#8a6a50" strokeWidth="5" strokeLinejoin="round" onClick={() => paint('sail')} /> : n > 4 && <polyline points={poly(SAIL, n - 4)} fill="none" stroke="#8a6a50" strokeWidth="5" strokeLinecap="round" />}
        {n >= 7 && <><path d="M200 50V20" stroke="#8a6a50" strokeWidth="5" strokeLinecap="round" /><path d="M200 20l34 10-34 10z" fill={fill.flag ?? '#ffffff'} stroke="#8a6a50" strokeWidth="4" strokeLinejoin="round" onClick={() => paint('flag')} /></>}
      </g>
      {phase === 'draw' && PTS.map((p, i) => [p, i] as const).sort((x, y) => Number(LINES[n] === x[1]) - Number(LINES[n] === y[1])).map(([p, i]) => <g key={i} className={`ldot ${LINES[n] === i ? 'next' : ''} ${LINES.indexOf(i) < n ? 'done' : ''}`} onClick={() => tapDot(i)} role="button" aria-label={LINES[n] === i ? '다음 점' : '점'}><circle cx={p[0]} cy={p[1]} r="26" fill="transparent" /><circle cx={p[0]} cy={p[1]} r="11" /></g>)}
      {phase === 'draw' && (n === 3 || n === 6) && <circle className="ldot-close" cx={(n === 3 ? HULL : SAIL)[0][0]} cy={(n === 3 ? HULL : SAIL)[0][1]} r="16" fill="none" stroke="#ffd166" strokeWidth="4" />}
      {phase === 'sail' && <path d="M0 250q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V300H0z" fill="#7cc6ffcc" />}
    </svg>
    {phase === 'paint' && <div className="lcolors">{COLORS.map((c) => <Btn key={c} label={CNAME[c][0]} on={pen === c} className="lcolor" onTap={() => { setPen(c); say(CNAME[c][0] + '!', CNAME[c][1] + '!') }}><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill={c} /></svg></Btn>)}</div>}
    {phase === 'paint' && fill.hull && fill.sail && <Btn label="물에 띄우기" className="go big lgo call" onTap={() => { setPhase('sail'); sfx.water(); say('둥실둥실! 바람은 어느 쪽으로 불까?', 'Which way will the wind blow?') }}><NextIcon /></Btn>}
    {phase === 'sail' && <div className="lwind"><Btn label="왼쪽 바람" className="big" onTap={() => blow(-1)}><span className="flip"><WindIcon /></span></Btn><Btn label="오른쪽 바람" className="big" onTap={() => blow(1)}><WindIcon /></Btn></div>}
  </Frame>
}

// ---------------------------------------------------------------- G02 꽃밭 도장
type Kind = 'flower' | 'star' | 'heart' | 'moon' | 'leaf' | 'bug'
const LEAF = <path d="M20 80C20 40 50 14 84 16c2 40-24 68-64 64z" fill="#8ad18a" />
const BUG = <g><ellipse cx="50" cy="52" rx="6" ry="26" fill="#6a4a3a" /><path d="M48 46C30 18 6 30 16 50c6 12 24 10 32 0zM52 46c18-28 42-16 32 4-6 12-24 10-32 0z" fill="#ff9e7a" /><path d="M48 60c-14 8-24 22-12 28 8 4 12-12 12-18zM52 60c14 8 24 22 12 28-8 4-12-12-12-18z" fill="#ffd166" /></g>
const STAMPS: Record<Kind, { ko: string; en: string; art: ReactNode }> = { flower: { ko: '꽃', en: 'Flower!', art: ART.flower }, star: { ko: '별', en: 'Star!', art: ART.star }, heart: { ko: '하트', en: 'Heart!', art: ART.heart }, moon: { ko: '달', en: 'Moon!', art: ART.moon }, leaf: { ko: '나뭇잎', en: 'Leaf!', art: LEAF }, bug: { ko: '나비', en: 'Butterfly!', art: BUG } }
const SIZE = [34, 56, 84]
export function Stamp({ back }: { back: () => void }) {
  const [kind, setKind] = useState<Kind>('flower'), [size, setSize] = useState(1), [marks, setMarks] = useState<{ k: Kind; x: number; y: number; s: number; r: number }[]>([]), [wind, setWind] = useState(false)
  const svg = useRef<SVGSVGElement>(null)
  const stamp = (e: { clientX: number; clientY: number }) => {
    if (!svg.current || marks.length >= 80) return
    const p = svgPoint(svg.current, e); setMarks((m) => [...m, { k: kind, x: p.x, y: p.y, s: SIZE[size], r: ((m.length * 37) % 50) - 25 }]); sfx.put()
  }
  if (import.meta.env.DEV) (window as unknown as { stamp: unknown }).stamp = { n: marks.length, size, kind, wind }
  return <Frame bg={bgMeadow} back={back}>
    <svg ref={svg} className={`lcanvas ${wind ? 'wind' : ''}`} viewBox="0 0 400 260" aria-label="도장 종이" onClick={stamp}>
      <rect x="4" y="4" width="392" height="252" rx="30" fill="#fffdf6" opacity=".9" />
      {marks.map((m, i) => <g key={i} transform={`translate(${m.x} ${m.y}) rotate(${m.r}) scale(${m.s / 100}) translate(-50 -50)`}><g className="sw" style={{ animationDelay: `${(i % 5) * 0.2}s` }}>{STAMPS[m.k].art}</g></g>)}
    </svg>
    <div className="lstamps">{(Object.keys(STAMPS) as Kind[]).map((k) => <Btn key={k} label={STAMPS[k].ko + ' 도장'} on={kind === k} className="lstamp" onTap={() => { setKind(k); say(STAMPS[k].ko + '!', STAMPS[k].en) }}><svg viewBox="0 0 100 100">{STAMPS[k].art}</svg></Btn>)}</div>
    <div className="lside">
      <Btn label="도장 크기" className="lsize" onTap={() => { const s = (size + 1) % 3; setSize(s); say(['작게!', '보통!', '크게!'][s], ['Small!', 'Medium!', 'Big!'][s]) }}><svg viewBox="0 0 70 60">{[[9, 6], [28, 10], [53, 15]].map(([x, r], i) => <circle key={i} cx={x} cy="30" r={r} fill={i === size ? '#ff8fb1' : '#f3dcae'} />)}</svg></Btn>
      {marks.length > 0 && <Btn label="되돌리기" onTap={() => { setMarks((m) => m.slice(0, -1)); sfx.pop() }}><UndoIcon /></Btn>}
      {marks.length > 0 && <Btn label="바람 불기" on={wind} onTap={() => { setWind((w) => !w); sfx.blow(); say(wind ? '바람이 멈췄어.' : '살랑살랑 바람!', wind ? 'The wind stopped.' : 'A gentle wind!') }}><WindIcon /></Btn>}
    </div>
  </Frame>
}

// ---------------------------------------------------------------- G03 물감 실험
type P = 'r' | 'y' | 'b'
const PAINT: Record<P, { ko: string; en: string; c: string }> = { r: { ko: '빨강', en: 'Red', c: '#e8443a' }, y: { ko: '노랑', en: 'Yellow', c: '#ffd23f' }, b: { ko: '파랑', en: 'Blue', c: '#3a7fd8' } }
/** 물감 섞기 어림 (빨강·노랑·파랑 비율 → 색). 진짜 물감과 꼭 같지는 않다 */
function ryb(r: number, y: number, b: number): [number, number, number] {
  const t = r + y + b || 1; r /= t; y /= t; b /= t
  const C = [[1, 1, 1], [1, 0, 0], [1, 1, 0], [1, .5, 0], [.16, .4, .8], [.5, 0, .5], [0, .66, .2], [.2, .094, 0]] // 흰, 빨, 노, 주황(빨+노), 파, 보라(빨+파), 초록(노+파), 갈색(셋)
  const w = [(1 - r) * (1 - y) * (1 - b), r * (1 - y) * (1 - b), (1 - r) * y * (1 - b), r * y * (1 - b), (1 - r) * (1 - y) * b, r * (1 - y) * b, (1 - r) * y * b, r * y * b]
  const out = [0, 0, 0]; w.forEach((k, i) => C[i].forEach((v, j) => (out[j] += k * v)))
  // 비율만 쓰면 흰색이 섞여 보이므로, 가장 진한 값이 1이 되게 늘린다
  const m = Math.max(...out) || 1; return out.map((v) => Math.round((v / m) * 235 + 10)) as [number, number, number]
}
const MIXN: { ko: string; en: string; c: number[] }[] = [
  { ko: '빨강', en: 'red', c: [245, 20, 20] }, { ko: '주황', en: 'orange', c: [245, 140, 10] }, { ko: '노랑', en: 'yellow', c: [245, 240, 10] }, { ko: '연두', en: 'light green', c: [150, 220, 40] },
  { ko: '초록', en: 'green', c: [20, 170, 60] }, { ko: '파랑', en: 'blue', c: [40, 100, 230] }, { ko: '보라', en: 'purple', c: [150, 20, 160] }, { ko: '갈색', en: 'brown', c: [150, 80, 20] }, { ko: '다홍', en: 'scarlet', c: [245, 70, 20] },
]
const nearN = (c: number[]) => MIXN.reduce((b, n) => (Math.hypot(...n.c.map((v, i) => v - c[i])) < Math.hypot(...b.c.map((v, i) => v - c[i])) ? n : b))
const OBJ: { id: string; ko: string; en: string; d: string }[] = [
  { id: 'balloon', ko: '풍선', en: 'balloon', d: 'M50 8C26 8 14 28 16 46c3 22 22 36 34 38 12-2 31-16 34-38C86 28 74 8 50 8zM46 84l4 8 4-8' },
  { id: 'fish', ko: '물고기', en: 'fish', d: 'M10 50C26 24 62 22 78 44l14-14v40L78 56C62 78 26 76 10 50z' },
  { id: 'flower', ko: '꽃', en: 'flower', d: 'M50 30a14 14 0 1 1 18 18 14 14 0 1 1-18 18 14 14 0 1 1-18-18 14 14 0 1 1 18-18z' },
]
export function Mix({ back }: { back: () => void }) {
  const [drops, setDrops] = useState<P[]>([]), [stir, setStir] = useState(0), [mixed, setMixed] = useState<string | null>(null), [swatch, setSwatch] = useState<string[]>([]), [objs, setObjs] = useState<Record<string, string>>({}), [party, setParty] = useState(0)
  const last = useRef<[number, number] | null>(null), stirred = useRef(0), tick = useRef(0)
  const add = (p: P) => { if (drops.length >= 8) { sfx.tap(); return say('접시가 가득 찼어! 문질러 섞어 볼까?', 'Stir it!') } setDrops((d) => [...d, p]); setMixed(null); stirred.current = 0; setStir(0); sfx.water(); say(PAINT[p].ko + ' 한 방울!', PAINT[p].en + '!') }
  const cnt = (p: P) => drops.filter((x) => x === p).length
  const c = ryb(cnt('r'), cnt('y'), cnt('b')), name = nearN(c), col = `rgb(${c.join(',')})`
  const rub = (e: RPE) => {
    if (!drops.length || mixed) return
    const p: [number, number] = [e.clientX, e.clientY], q = last.current; last.current = p; if (!q) return
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 2) return
    const s0 = stirred.current, t = Math.min(100, s0 + d / 10); stirred.current = t; setStir(t)
    if (performance.now() - tick.current > 150) { tick.current = performance.now(); sfx.rub() }
    if (t >= 100 && s0 < 100) { setMixed(col); setSwatch((w) => (w.includes(col) ? w : [...w, col].slice(-6))); sfx.twinkle(); setParty((x) => x + 1); say(`${jo(name.ko, '이', '가')} 됐어! 이 색으로 그림을 칠해 볼까?`, `It's ${name.en}!`) }
  }
  const color = (id: string) => { if (!mixed) { sfx.tap(); return say('먼저 물감을 섞어 줘!', 'Mix the paint first!') } setObjs((o) => ({ ...o, [id]: mixed })); sfx.pop(); { const o = OBJ.find((x) => x.id === id)!; say(`${jo(o.ko, '이', '가')} ${jo(name.ko, '이', '가')} 됐어!`, `A ${name.en} ${o.en}!`) } }
  const rinse = () => { setDrops([]); setMixed(null); setStir(0); stirred.current = 0; sfx.water(); say('접시를 씻었어! 또 섞어 볼까?', 'All clean!') }
  if (import.meta.env.DEV) (window as unknown as { mix: unknown }).mix = { drops: drops.length, mixed: !!mixed, name: name.ko, objs: Object.keys(objs).length }
  return <Frame bg={bgPaint} back={back}>
    <Confetti k={party} />
    <div className="lpots">{(Object.keys(PAINT) as P[]).map((p) => <Btn key={p} label={PAINT[p].ko + ' 물감'} className="lpot" onTap={() => add(p)}><svg viewBox="0 0 60 70"><path d="M30 6q18 24 18 38a18 18 0 0 1-36 0q0-14 18-38z" fill={PAINT[p].c} /><circle cx="24" cy="44" r="5" fill="#fff8" /></svg></Btn>)}</div>
    <div className="ldish" role="button" aria-label="접시 문지르기" onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); last.current = [e.clientX, e.clientY] }} onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') rub(e) }} onPointerUp={() => { last.current = null }}>
      <svg viewBox="0 0 200 140"><ellipse cx="100" cy="74" rx="94" ry="62" fill="#fff" /><ellipse cx="100" cy="70" rx="80" ry="50" fill="#f4f1ec" />
        {mixed ? <ellipse cx="100" cy="70" rx="64" ry="38" fill={mixed} /> : <g style={{ transform: `rotate(${stir * 7}deg)`, transformOrigin: '100px 70px' }}>{drops.map((p, i) => <circle key={i} cx={100 + Math.cos(i * 2.4) * (12 + (i % 3) * 14) * (1 - stir / 130)} cy={70 + Math.sin(i * 2.4) * (8 + (i % 3) * 9) * (1 - stir / 130)} r={14 + stir / 6} fill={PAINT[p].c} opacity={0.9} />)}</g>}
      </svg>
      {drops.length > 0 && !mixed && <span className="mhint" aria-hidden><svg viewBox="0 0 100 100"><path d="M78 50a28 28 0 1 1-8-20" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><path d="M76 16l-2 18-17-5z" fill="#fff" /></svg></span>}
    </div>
    {swatch.length > 0 && <div className="lswatch" aria-hidden>{swatch.map((s) => <i key={s} style={{ background: s }} />)}</div>}
    <div className="lobjs">{OBJ.map((o) => <Btn key={o.id} label={o.ko + ' 칠하기'} className="lobj" onTap={() => color(o.id)}><svg viewBox="0 0 100 100"><path d={o.d} fill={objs[o.id] ?? '#fff'} stroke="#8a6a50" strokeWidth="4" strokeLinejoin="round" /></svg></Btn>)}</div>
    {drops.length > 0 && <Btn label="접시 씻기" className="lrinse" onTap={rinse}><svg viewBox="0 0 64 64"><path d="M32 8q14 18 14 28a14 14 0 0 1-28 0q0-10 14-28z" fill="#9ad0f5" /><path d="M14 50h36" stroke="#9ad0f5" strokeWidth="6" strokeLinecap="round" /></svg></Btn>}
  </Frame>
}
