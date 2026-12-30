// 글자 놀이 (영어 모험 지도 위의 ABC 단추): 글자를 손가락으로 칠하고, 글자 조각으로 낱말을 만들고, 낱말 카드로 문장을 만든다.
// 틀림·점수·시간 제한이 없다. 다른 칸에 놓으면 꾸중 없이 그 글자·낱말을 들려주고 탁자로 돌아간다. 두 번 그러면 맞는 것이 반짝인다.
// 저장은 바꾸지 않는다 (만든 작품이 아니라 놀이라서). 칠한 글자는 이 방에 있는 동안만 색이 남는다.
// 글자 차례는 계획서의 파닉스 차례(s a t p i n → m d g o c k e u r h b f l → j v w x y z q)를 따른다.
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useGame } from '../core/store'
import { Btn, NextIcon, RoomBar } from '../core/ui'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { LEVELS, WORDS, cap, dayOf, reviewOrder } from './data'
import { PICS, ph } from './pics'
import { pic, wall } from './look3'
import { TOP } from './look4'
import { Boom, Thing, boom, dabs, useLater, useTell, type Dab } from './kit'

const ABC = 'satpinmdgockeurhbfljvwxyzq'.split('')
const COL = ['#ff9db5', '#ffb347', '#8fe0b0', '#8fcdf4', '#cdb8f0', '#ffd166']
const BG = wall('l2-desk-bg', '#fdeee4', '#ecd2b4')
const TABLE = pic('l2-table', ph('table', 1))
/** 그림이 있는 낱말 (영어 글자로만 된 것) */
const PLAIN = Object.keys(WORDS).filter((w) => PICS[w] && /^[a-z]+$/.test(WORDS[w].text))
/** 탁자 위에 놓인 네모의 가운데 높이 (판 가로의 퍼센트 w, 4:3 판) */
const sit = (top: number, w: number, tall = 4 / 3) => top - (w * tall) / 2 + 0.6

/* ── 그림 단추들 (글자만 있는 단추를 만들지 않는다) ── */
const S = (c: ReactNode, v = '0 0 100 100') => <svg viewBox={v}>{c}</svg>
const TraceIcon = () => S(<><rect x="8" y="8" width="84" height="84" rx="22" fill="#fff" /><path d="M28 78 50 22l22 56M36 60h28" fill="none" stroke="#ff9db5" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /><path d="M70 20l12 12-26 26-14 3 3-14z" fill="#ffd166" /><path d="M70 20l12 12" stroke="#c98a5c" strokeWidth="5" /></>)
const Block = ({ x, y, t, c }: { x: number; y: number; t: string; c: string }) => <g><rect x={x} y={y} width="28" height="28" rx="7" fill={c} /><text x={x + 14} y={y + 15} textAnchor="middle" dominantBaseline="central" fontSize="20" fontWeight="900" fill="#fff">{t}</text></g>
const SpellIcon = () => S(<><circle cx="50" cy="30" r="18" fill="#fff" /><circle cx="42" cy="28" r="3" fill="#7a5a4a" /><circle cx="58" cy="28" r="3" fill="#7a5a4a" /><path d="M34 16l4 10M66 16l-4 10" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><Block x={6} y={60} t="c" c="#ff9db5" /><Block x={36} y={60} t="a" c="#8fcdf4" /><Block x={66} y={60} t="t" c="#8fe0b0" /></>)
const Card = ({ x, w, c }: { x: number; w: number; c: string }) => <g><rect x={x} y="40" width={w} height="26" rx="7" fill="#fff" /><rect x={x + 6} y="50" width={w - 12} height="6" rx="3" fill={c} /></g>
const LineIcon = () => S(<><Card x={4} w={26} c="#ff9db5" /><Card x={34} w={18} c="#ffd166" /><Card x={56} w={40} c="#8fcdf4" /><path d="M14 80h66" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><path d="M72 72l10 8-10 8" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><circle cx="50" cy="22" r="12" fill="#ffd166" /></>)
/** 글자 놀이 입구 그림: 쌓인 글자 블록 */
export const AbcBlocks = () => S(<><Block x={10} y={56} t="a" c="#ff9db5" /><Block x={42} y={56} t="b" c="#8fcdf4" /><Block x={26} y={24} t="c" c="#8fe0b0" /><circle cx="78" cy="30" r="10" fill="#ffd166" /></>)

/** 글자 조각·낱말 카드 그림 */
// 나무 장난감 모양: 조각은 도톰하고(아래에 짙은 옆면, 위에 빛), 빈칸은 나무 판에 파인 자리다
const Tile = ({ t, c, on }: { t: string; c: string; on?: boolean }) => S(<><rect x="4" y="12" width="92" height="86" rx="21" fill={on ? c : '#e7cfa9'} /><rect x="4" y="12" width="92" height="86" rx="21" fill={on ? '#5a2a1a38' : '#5a2a1a14'} /><rect x="4" y="2" width="92" height="86" rx="21" fill={on ? c : '#fffaf0'} /><rect x="11" y="7" width="78" height="30" rx="15" fill="#ffffff" opacity={on ? 0.24 : 0.7} /><text x="50" y="46" textAnchor="middle" dominantBaseline="central" fontSize="62" fontWeight="900" fill={on ? '#fff' : c}>{t}</text></>)
const WordCard = ({ t, c, on }: { t: string; c: string; on?: boolean }) => S(<><rect x="3" y="10" width="94" height="59" rx="15" fill={on ? c : '#e7cfa9'} /><rect x="3" y="10" width="94" height="59" rx="15" fill={on ? '#5a2a1a38' : '#5a2a1a14'} /><rect x="3" y="2" width="94" height="59" rx="15" fill={on ? c : '#fffaf0'} /><rect x="9" y="6" width="82" height="20" rx="10" fill="#ffffff" opacity={on ? 0.22 : 0.7} /><text x="50" y="31" textAnchor="middle" dominantBaseline="central" fontSize={t.length > 6 ? 18 : t.length > 4 ? 23 : 28} fontWeight="900" fill={on ? '#fff' : '#6b5246'}>{t}</text><rect x="30" y="50" width="40" height="5" rx="2.5" fill={on ? '#ffffff88' : c} /></>, '0 0 100 70')
const Hole = ({ wide }: { wide?: boolean }) => { const h = wide ? 62 : 92, r = wide ? 14 : 20; return S(<><rect x="4" y="4" width="92" height={h} rx={r} fill="#b98a58" /><rect x="4" y="8" width="92" height={h - 4} rx={r} fill="#d3a876" /><rect x="8" y="12" width="84" height={h - 12} rx={r - 4} fill="#c79a66" opacity=".55" /></>, wide ? '0 0 100 70' : '0 0 100 100') }
/** 빈칸이 파여 있는 나무 판 (벽에 걸려 있다). 자리는 판(.slay2)의 % */
const Board = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => <div className="eabcboard" aria-hidden style={{ left: x + '%', top: y + '%', width: w + '%', aspectRatio: `${w} / ${h * 0.75}` }} />

export default function Abc({ back }: { back: () => void }) {
  const [view, setView] = useState<'menu' | 'trace' | 'spell' | 'line'>('menu')
  useEffect(() => { if (view === 'menu') say('글자 놀이야! 하고 싶은 걸 골라 봐.', "Let's play with letters!") }, [view])
  const open = (v: typeof view) => { sfx.pop(); setView(v) }
  if (view === 'menu') return <div className="room full english"><RoomBar back={back} />
    <div className="eplay"><div className="eabcmenu">
      <Btn label="글자 칠하기" className="eabcgo" style={{ background: '#ffd6e0' }} onTap={() => open('trace')}><TraceIcon /></Btn>
      <Btn label="낱말 만들기" className="eabcgo" style={{ background: '#ffdcbc' }} onTap={() => open('spell')}><SpellIcon /></Btn>
      <Btn label="문장 만들기" className="eabcgo" style={{ background: '#cfe6f8' }} onTap={() => open('line')}><LineIcon /></Btn>
    </div></div></div>
  return <div className="room full english mission"><RoomBar back={() => setView('menu')} />
    <div className="splay"><div className="sbox room abc">{view === 'trace' ? <Trace /> : view === 'spell' ? <Spell /> : <Sentence />}</div></div><Boom /></div>
}

/** 글자 하나에 짝지을 낱말: 그 글자로 시작하는 낱말 (만난 낱말 먼저, 짧은 것 먼저). 없으면 그 글자가 든 낱말 */
function wordFor(l: string, met: Record<string, unknown>) {
  const rank = (a: string, b: string) => (met[b] ? 1 : 0) - (met[a] ? 1 : 0) || WORDS[a].text.length - WORDS[b].text.length
  return PLAIN.filter((w) => WORDS[w].text.startsWith(l)).sort(rank)[0] ?? PLAIN.filter((w) => WORDS[w].text.includes(l)).sort(rank)[0]
}

/* ───────── 글자 칠하기: 큰 글자를 손가락으로 문지르면 색이 칠해진다. 다 칠하면 "S is for sun." ─────────
   글자는 아래 줄에서 고른다. 칠한 글자는 줄에서도 색이 든다 */
const RUB_ALL = 230
function Trace() {
  const met = useGame((g) => g.s.english.words), tell = useTell(), later = useLater()
  const [at, setAt] = useState(0), [pts, setPts] = useState<Dab[]>([]), [rub, setRub] = useState(0), [did, setDid] = useState<string[]>([]), [hop, setHop] = useState(0)
  const l = ABC[at], U = l.toUpperCase(), w = wordFor(l, met), c = COL[at % COL.length], full = did.includes(l)
  const chant = () => sayEn(WORDS[w]?.text.startsWith(l) ? `${U} is for ${WORDS[w].text}.` : `${U}. ${cap(WORDS[w].text)}!`)
  useEffect(() => { tell('큰 글자를 손가락으로 문질러서 칠해 봐!', 'Rub the letter to color it!', `${U}.`) }, [])
  const pick = (n: number) => { if (n === at) return chant(); sfx.pop(); setAt(n); setPts([]); setRub(0); sayEn(`${ABC[n].toUpperCase()}.`) }
  const onRub = (d: number, x: number, y: number) => {
    if (full) return
    setPts((p) => dabs(p, d, x, y))
    const r = rub + d; setRub(r)
    if (r >= RUB_ALL) { setDid((a) => [...a, l]); sfx.twinkle(); boom(); setHop((h) => h + 1); later(chant, 400) }
  }
  const TT = { x: 50, y: 40, fontSize: 58, fontWeight: 900, textAnchor: 'middle' as const, dominantBaseline: 'central' as const }
  const top = TOP(76, 28)
  return <>
    <div className="slay2">{BG}
      <div className="sdeco" style={{ left: '80%', top: '76%', width: '28%', zIndex: 2 }}>{TABLE}</div>
      <Thing id="letter" x={40} y={45} w={50} z={10} label={`${U} 글자`} cls="wide" onRub={onRub} onTap={() => { sfx.tap(); if (full) chant(); else sayEn(`${U}.`) }}>
        <svg viewBox="0 0 100 70"><defs><clipPath id="abc-l"><text {...TT}>{U + l}</text></clipPath></defs>
          <rect x="2" y="2" width="96" height="66" rx="12" fill="#fffaf3" />
          <text {...TT} fill="#fff" stroke="#f0d2c0" strokeWidth="1.6" strokeDasharray="3 2.4">{U + l}</text>
          <g clipPath="url(#abc-l)">{full ? <rect width="100" height="70" fill={c} /> : pts.map(([x, y], k) => <circle key={k} cx={x} cy={y * 0.7} r="6.5" fill={c} />)}</g>
        </svg></Thing>
      {w && <Thing id="pic" x={80} y={sit(top, 16)} w={16} z={8} label={WORDS[w].text} cls={full ? '' : 'off'} onTap={() => { sfx.tap(); chant() }}><span key={hop} className={full ? 'shop' : 'abcdim'}>{PICS[w]}</span></Thing>}
    </div>
    <div className="eabcrow">{ABC.map((x, n) => <button key={x} type="button" className={`eabcl ${n === at ? 'on' : ''}`} aria-label={`${x.toUpperCase()} 글자`} onClick={() => pick(n)}>
      <Tile t={x.toUpperCase() + x} c={COL[n % COL.length]} on={did.includes(x)} /></button>)}</div>
  </>
}

/** 가만히 있거나 두 번 다르게 놓으면 맞는 것을 반짝여 준다 (재촉하는 말은 없다) */
function useHint(key: string) {
  const [miss, setMiss] = useState(0), [idle, setIdle] = useState(false), [no, setNo] = useState('')
  useEffect(() => { setMiss(0); setIdle(false); const t = window.setTimeout(() => setIdle(true), 20000); return () => clearTimeout(t) }, [key])
  return { hint: miss >= 2 || idle, no, oops: (id: string) => { sfx.pop(); setNo(id); setMiss((m) => m + 1); window.setTimeout(() => setNo(''), 500) } }
}

/* ───────── 낱말 만들기: 그림 이름의 글자 조각을 빈칸에 끌어다 놓는다 ───────── */
/** 만들 낱말: 만난 낱말 가운데 세 글자 → 네 글자 (오래전에 만난 것 먼저). 아직 없으면 1단계 낱말 */
function spellPool(met: Record<string, { n: number; solo: number; help: number; at: number }>) {
  const ok = (w: string) => /^[a-z]{3,4}$/.test(WORDS[w]?.text ?? '') && !!PICS[w]
  const mine = reviewOrder(Object.keys(met).filter(ok), met).sort((a, b) => WORDS[a].text.length - WORDS[b].text.length)
  const first = LEVELS.slice(0, 3).flatMap((l) => l.days.flatMap((d) => d.wordIds)).filter(ok)
  return [...new Set([...mine, ...first])]
}
/** 섞는 차례 (무작위 없이 늘 같다) */
const MIX: Record<number, number[]> = { 3: [2, 0, 1], 4: [1, 3, 0, 2] }
function Spell() {
  const met = useGame((g) => g.s.english.words), pool = useMemo(() => spellPool(met), []), tell = useTell(), later = useLater()
  const [n, setN] = useState(0), w = pool[n % pool.length], t = WORDS[w].text, ls = t.split('')
  const [put, setPut] = useState<Record<number, number>>({}) // 조각 번호 → 빈칸 번호
  const free = ls.findIndex((_, k) => !Object.values(put).includes(k)), done = free < 0
  const { hint, no, oops } = useHint(w + free)
  const step = 13, x0 = 62 - ((ls.length - 1) * step) / 2, slots = ls.map((_, k) => [x0 + k * step, 34])
  const top = TOP(84, 66), homes = ls.map((_, k) => [x0 + MIX[ls.length][k] * step, sit(top, 11)])
  const say1 = () => sayEn(cap(t) + '.')
  useEffect(() => { tell(n ? '이번에는 이 그림이야!' : '그림 이름을 글자 조각으로 만들어 보자! 조각을 빈칸에 끌어다 놓아 봐.', n ? 'Next one!' : "Let's spell it!", cap(t) + '.') }, [n])
  const drop = (k: number, px: number, py: number) => {
    if (done || put[k] !== undefined) return
    const near = slots.map(([x, y], s) => ({ s, d: Math.hypot(px - x, (py - y) * 0.75) })).sort((a, b) => a.d - b.d)[0]
    if (near.d > 10) return
    const s = near.s
    if (Object.values(put).includes(s) || ls[s] !== ls[k]) { oops('t' + k); sayEn(`${ls[k].toUpperCase()}.`); return }
    // 같은 글자가 둘이면 아무 조각이나 그 칸에 들어간다
    const p = { ...put, [k]: s }; setPut(p); sfx.twinkle()
    if (Object.keys(p).length === ls.length) { boom(); sfx.yay(); later(() => sayEn(`${ls.map((x) => x.toUpperCase()).join(', ')}. ${cap(t)}!`), 300) } else sayEn(`${ls[k].toUpperCase()}.`)
  }
  const want = !done ? ls.findIndex((x, k) => put[k] === undefined && x === ls[free]) : -1
  return <>
    <div className="slay2" key={w}>{BG}
      <div className="sdeco" style={{ left: '16%', top: '80%', width: '26%', zIndex: 2 }}>{TABLE}</div>
      <div className="sdeco" style={{ left: '62%', top: '84%', width: '66%', zIndex: 2 }}>{TABLE}</div>
      <Board x={62} y={34} w={(ls.length - 1) * step + 17} h={21} />
      <Thing id="pic" x={16} y={sit(TOP(80, 26), 20)} w={20} z={8} label={t} onTap={() => { sfx.tap(); say1() }}><span className={done ? 'shop' : ''}>{PICS[w]}</span></Thing>
      {slots.map(([x, y], s) => <Thing key={s} id={'slot-' + s} x={x} y={y} w={11.5} z={5} label={`${s + 1}번째 칸`} cls={`sspot ${s === free && !done ? 'want' : ''}`} onTap={() => { sfx.tap(); say1() }}><Hole /></Thing>)}
      {ls.map((x, k) => { const s = put[k], [px, py] = s !== undefined ? slots[s] : homes[k]; return <Thing key={k} id={'t' + k} x={px} y={py} w={11} z={s !== undefined ? 30 : 40} glide label={`${x.toUpperCase()} 글자 조각`} drag={!done && s === undefined}
        cls={`${no === 't' + k ? 'no' : ''} ${hint && k === want ? 'want' : ''}`} onTap={() => { sfx.tap(); sayEn(`${x.toUpperCase()}.`) }} onDrop={(a, b) => drop(k, a, b)}><Tile t={x} c={COL[(k + n) % COL.length]} on={s !== undefined} /></Thing> })}
    </div>
    {done && <Btn label="다음 그림" className="go big call eabcnext" onTap={() => { sfx.pop(); setPut({}); setN(n + 1) }}><NextIcon /></Btn>}
  </>
}

/* ───────── 문장 만들기: 그날 배운 문장을 낱말 카드로 차례대로 놓는다 ───────── */
interface Sent { s: string; cards: string[]; w: string }
/** 문장 낱말 가운데 그림이 있는 낱말 (복수 s 도 본다) */
const picIn = (cards: string[]) => { const bare = cards.map((c) => c.toLowerCase().replace(/[^a-z]/g, '')); for (const b of bare) { const w = PLAIN.find((x) => WORDS[x].text === b || WORDS[x].text + 's' === b); if (w) return w } return null }
function sentPool(done: Record<string, number>): Sent[] {
  const of = (id: string) => { const d = dayOf(id); if (!d?.modelSentence) return null; const cards = d.modelSentence.split(' '); const w = picIn(cards) ?? d.wordIds.find((x) => PICS[x]); return cards.length >= 2 && cards.length <= 5 && w ? { s: d.modelSentence, cards, w } : null }
  const mine = Object.keys(done).sort((a, b) => done[b] - done[a]).map(of), first = LEVELS[0].days.map((d) => of(d.id))
  const all = [...mine, ...first].filter((x): x is Sent => !!x)
  return all.filter((x, k) => all.findIndex((y) => y.s === x.s) === k)
}
const MIX2: Record<number, number[]> = { 2: [1, 0], 3: [2, 0, 1], 4: [1, 3, 0, 2], 5: [3, 0, 4, 1, 2] }
function Sentence() {
  const doneDays = useGame((g) => g.s.english.done), pool = useMemo(() => sentPool(doneDays), []), tell = useTell(), later = useLater()
  const [n, setN] = useState(0), S0 = pool[n % pool.length], C = S0.cards
  const [put, setPut] = useState<Record<number, number>>({}), [lit, setLit] = useState(-1)
  const free = C.findIndex((_, k) => !Object.values(put).includes(k)), done = free < 0
  const { hint, no, oops } = useHint(S0.s + free)
  const cw = Math.min(14, 62 / C.length - 1.4), gap = cw + 1.4, x0 = 64 - ((C.length - 1) * gap) / 2
  const slots = C.map((_, k) => [x0 + k * gap, 34]), top = TOP(84, 66), homes = C.map((_, k) => [x0 + MIX2[C.length][k] * gap, sit(top, cw, (4 / 3) * 0.7)])
  const read = () => { sayEn(S0.s); C.forEach((_, k) => later(() => setLit(k), 250 + k * 420)); later(() => setLit(-1), 400 + C.length * 420) }
  useEffect(() => { tell(n ? '이번 문장이야!' : '그림에 맞는 말을 차례대로 놓아 보자! 카드를 빈칸에 끌어다 놓아 봐.', n ? 'Next one!' : "Let's make the sentence!", S0.s) }, [n])
  const drop = (k: number, px: number, py: number) => {
    if (done || put[k] !== undefined) return
    const near = slots.map(([x, y], s) => ({ s, d: Math.hypot(px - x, (py - y) * 0.75) })).sort((a, b) => a.d - b.d)[0]
    if (near.d > gap * 0.8) return
    const s = near.s
    if (Object.values(put).includes(s) || C[s].toLowerCase() !== C[k].toLowerCase()) { oops('c' + k); sayEn(C[k]); return }
    const p = { ...put, [k]: s }; setPut(p); sfx.twinkle()
    if (Object.keys(p).length === C.length) { boom(); sfx.yay(); later(read, 300) } else sayEn(C[k])
  }
  const want = !done ? C.findIndex((x, k) => put[k] === undefined && x.toLowerCase() === C[free].toLowerCase()) : -1
  return <>
    <div className="slay2" key={S0.s}>{BG}
      <div className="sdeco" style={{ left: '15%', top: '80%', width: '24%', zIndex: 2 }}>{TABLE}</div>
      <div className="sdeco" style={{ left: '64%', top: '84%', width: '66%', zIndex: 2 }}>{TABLE}</div>
      <Board x={64} y={34} w={(C.length - 1) * gap + cw + 6} h={(cw + 0.6) * 0.933 + 6} />
      <Thing id="pic" x={15} y={sit(TOP(80, 24), 18)} w={18} z={8} label={S0.s} onTap={() => { sfx.tap(); read() }}><span className={done ? 'shop' : ''}>{PICS[S0.w]}</span></Thing>
      {slots.map(([x, y], s) => <Thing key={s} id={'slot-' + s} x={x} y={y} w={cw + 0.6} z={5} label={`${s + 1}번째 칸`} cls={`wide sspot ${s === free && !done ? 'want' : ''}`} onTap={() => { sfx.tap(); read() }}><Hole wide /></Thing>)}
      {C.map((x, k) => { const s = put[k], [px, py] = s !== undefined ? slots[s] : homes[k]; return <Thing key={k} id={'c' + k} x={px} y={py} w={cw} z={s !== undefined ? 30 : 40} glide label={`${x} 낱말 카드`} drag={!done && s === undefined}
        cls={`wide ${no === 'c' + k ? 'no' : ''} ${hint && k === want ? 'want' : ''} ${s !== undefined && lit === s ? 'pick' : ''}`} onTap={() => { sfx.tap(); sayEn(x) }} onDrop={(a, b) => drop(k, a, b)}><WordCard t={x} c={COL[(k + n) % COL.length]} on={s !== undefined} /></Thing> })}
    </div>
    {done && <Btn label="다음 문장" className="go big call eabcnext" onTap={() => { sfx.pop(); setPut({}); setN(n + 1) }}><NextIcon /></Btn>}
  </>
}
