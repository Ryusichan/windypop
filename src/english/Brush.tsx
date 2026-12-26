// 말하는 마법 붓: 3일째 그림방에서 다시 노는 놀이 (날 놀이와 따로, 몇 번이든).
// 반짝이는 그림 하나를 두고 "Paint it blue." → 그 색 물감을 골라 붓에 묻히고 → 그림을 문질러(톡톡 눌러도) 칠한다 → "A blue star!"
// 네 번 칠하면 마음대로 칠한다 (되돌리기, 사진 찍기: 그림이 묻지 않고 사진첩 '그림'에 남는다). 다른 색을 고르면 그 색 이름을 말하고 다시 들려준다. 두 번이면 맞는 물감이 반짝인다.
// 물감은 처음 셋(빨강·파랑·노랑)에 아이가 만난 색이 둘까지 더해진다. 틀림·점수·시간 제한 없다.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { award, keepPhoto, useGame } from '../core/store'
import { Btn, CameraIcon, CheckIcon, Confetti, RoomBar, UndoIcon } from '../core/ui'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS, shout } from './data'
import { Sound } from './pics'
import { note } from './note'
import { PAINT } from './look'
import { boardShot } from './snap'
import { Boom, Thing, Wet as WetPic, boom, dabs, useAsk, useLater, useTell } from './kit'

/** 물감 색. 처음 셋은 3일째 물감 통 그림이 있고, 더하는 색은 둥근 물감 통을 그린다 */
const COLS: Record<string, string> = { ...PAINT.colors, green: '#5cc46b', pink: '#ff8fb8', purple: '#a77be0', brown: '#a0703f' }
const FIRST = ['yellow', 'red', 'blue'], MORE = ['green', 'pink', 'purple', 'brown']
const SHAPES = PAINT.shapes, ORDER = ['star', 'heart', 'flower', 'butterfly']
const Pot = ({ c }: { c: string }) => PAINT.potPic[c] ?? <svg viewBox="0 0 100 100"><ellipse cx="50" cy="90" rx="34" ry="6" fill="#00000014" /><path d="M14 38c0 30 6 52 36 52s36-22 36-52z" fill="#fbf1e6" /><path d="M16 60c10 8 58 8 68 0" stroke="#f4a6bd" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M50 74c-5-4-9-7-9-11a4.5 4.5 0 0 1 9-2 4.5 4.5 0 0 1 9 2c0 4-4 7-9 11z" fill="#f47fa2" /><ellipse cx="50" cy="38" rx="37" ry="12" fill="#e8c27a" /><ellipse cx="50" cy="38" rx="31" ry="9" fill={COLS[c]} /><ellipse cx="40" cy="36" rx="9" ry="2.6" fill="#fff" opacity=".5" /></svg>
/** "Paint it blue." 뒤에 칠한 것: "A blue star!" */
const what = (c: string, id: string) => (WORDS[id] ? `A ${WORDS[c].text} ${WORDS[id].text}!` : shout(c))
type Wet = { id: string; c: string; p: number; pts: [number, number][] }
let plays = 0

export default function Brush({ back }: { back: () => void }) {
  const met = useGame((g) => g.s.english.words)
  // 물감: 처음 셋 + 만난 색 둘까지. 차례: 판마다 색이 바뀐다 (무작위가 아니라 차례대로)
  const { pots, want } = useMemo(() => { const pots = [...FIRST, ...MORE.filter((c) => met[c] && WORDS[c]).slice(0, 2)], n = plays++; return { pots, want: ORDER.map((_, k) => pots[(n + k) % pots.length]) } }, [])
  const later = useLater(), tell = useTell()
  const [round, setRound] = useState(0), [busy, setBusy] = useState(true), [brush, setBrush] = useState(''), [on, setOn] = useState<Record<string, string>>({}), [hist, setHist] = useState<Record<string, string>[]>([])
  const [wet, setWet] = useState<Wet | null>(null), wetNow = useRef<Wet | null>(null), [wig, setWig] = useState(''), [dab, setDab] = useState(''), [yay, setYay] = useState(0)
  const free = round >= ORDER.length, shape = free ? '' : ORDER[round], color = free ? '' : want[round], line = `Paint it ${WORDS[color]?.text ?? ''}.`
  const ask = useAsk(busy || free || brush ? null : color, () => sayEn(line))
  useEffect(() => {
    tell('마법 붓 놀이야! 반짝이는 그림을 들리는 색으로 칠해 줘.', "Let's paint! Paint the shiny picture.")
    later(() => { setBusy(false); sayEn(`Paint it ${WORDS[want[0]].text}.`) }, 3400)
  }, [])
  const wiggle = (id: string) => { setWig(id); later(() => setWig(''), 500) }

  /** 물감을 붓에 묻힌다. 묻혔으면 true */
  const dip = (c: string) => {
    if (free) { setBrush(c); sfx.tap(); sayEn(shout(c)); return true }
    if (busy) return false
    if (brush) { if (c === brush) return true; wiggle(c); sfx.tap(); sayEn(line); return false }
    if (!ask.pick(c)) return false
    setBrush(c); sayEn(shout(c)); return true
  }
  const paint = (id: string, c = brush) => {
    if (!c) return void (wiggle(id), sfx.tap(), on[id] ? sayEn(shout(on[id])) : !free && !busy && sayEn(line))
    if (!free && id !== shape) return void (wiggle(id), sfx.tap(), sayEn(line))
    if (free) setHist([...hist, on])
    setOn({ ...on, [id]: c }); setDab(id); sfx.pop(); boom(); later(() => setDab(''), 1100); sayEn(what(c, id))
    if (!free) {
      setBrush(''); setBusy(true)
      const r = round + 1
      later(() => {
        setRound(r)
        if (r >= ORDER.length) { sfx.yay(); setYay((y) => y + 1); tell('예쁘게 다 칠했어! 이제 마음대로 칠해 봐. 다 놀면 초록 단추를 눌러.', 'All done! Paint as you like. Tap the green button when you finish.') }
        else { sayEn(`Paint it ${WORDS[want[r]].text}.`); setBusy(false) }
      }, 2000)
    }
  }
  /** 문지른 만큼 색이 번진다. 톡톡 다섯 번 눌러도 다 칠해진다 (3일째와 같다) */
  const can = (id: string) => !!brush && (free ? on[id] !== brush : id === shape)
  const rub = (id: string, d: number, x: number, y: number) => {
    if (!can(id)) return
    const was = wetNow.current, w = was && was.id === id && was.c === brush ? was : { id, c: brush, p: 0, pts: [] }, p = w.p + d / 250, pts = dabs(w.pts, d, x, y)
    if (p >= 1) { wetNow.current = null; setWet(null); paint(id) } else { wetNow.current = { ...w, p, pts }; setWet(wetNow.current) }
  }
  const undo = () => { const was = hist[hist.length - 1]; if (was) { setOn(was); setHist(hist.slice(0, -1)); wetNow.current = null; setWet(null) } }
  const lay = useRef<HTMLDivElement>(null), [flash, setFlash] = useState(0), [shot, setShot] = useState<string | null>(null)
  /** 칠한 그림만 찍는다 (물감 통은 빼고). 묻지 않고 사진첩에 넣는다 */
  const snap = async () => { const b = lay.current && (await boardShot(lay.current)); if (!b) return; sfx.snap(); setFlash((n) => n + 1); await keepPhoto('art', b); setShot(URL.createObjectURL(b)); say('찰칵! 사진첩에 넣어 둘게.', 'Say cheese!'); award('photo') }
  const over = (bx: number, by: number) => {
    const l = lay.current?.getBoundingClientRect(), b = lay.current?.parentElement?.getBoundingClientRect(); if (!l || !b) return undefined
    const x = ((b.left + (bx / 100) * b.width - l.left) / l.width) * 100, y = ((b.top + (by / 100) * b.height - l.top) / l.height) * 100
    return Object.keys(SHAPES).find((k) => Math.abs(x - SHAPES[k].x) < SHAPES[k].w * 0.6 && Math.abs(y - SHAPES[k].y) < SHAPES[k].w)
  }
  // 물감 통 자리: 셋이면 3일째 자리 그대로, 더 많으면 좁혀서 가운데에
  const gap = pots.length > 3 ? 11.5 : PAINT.pots.gap, x0 = 50 - (gap * (pots.length - 1)) / 2, pw = pots.length > 3 ? 10.5 : PAINT.pots.w
  if (import.meta.env.DEV) (window as unknown as { brushPlay: unknown }).brushPlay = { round, busy, brush, color, shape, on, pots }
  // 칠한 것은 기록에 '들었다'로 남긴다 (고르기는 useAsk 가 혼자·함께로 적는다)
  useEffect(() => { if (dab && on[dab]) note(on[dab], 'hear') }, [dab])
  const cls = (id: string) => `${wig === id ? 'no' : ''} ${dab === id ? 'dab' : ''} ${on[id] ? 'done' : ''} ${on[id] && id === 'balloon' ? 'float' : ''} ${can(id) ? 'ready' : ''} ${!free && id === shape && !busy ? 'call' : ''}`
  const potAt = (k: number): ReactNode => <b key={pots[k]} className="spotname" style={{ left: `${x0 + k * gap}%` }}>{WORDS[pots[k]].text}</b>
  return <div className="room full english mission"><RoomBar back={back}>
      {!free && <Btn label="다시 듣기" className="ehear" onTap={() => { if (!busy) { sfx.tap(); sayEn(line) } }}><Sound /></Btn>}
      {free && hist.length > 0 && <Btn label="되돌리기" onTap={undo}><UndoIcon /></Btn>}
      {free && <Btn label="사진 찍기" className="snap" onTap={snap}><CameraIcon /></Btn>}
      {free && <Btn label="다 놀았어요" className="go call sfin" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>}
    </RoomBar>
    <div className="splay"><div className="sbox paint brushplay" data-round={round}>
      <div className="slay" ref={lay}>{PAINT.bg}
        {Object.entries(SHAPES).map(([id, s]) => <Thing key={id} id={id} x={s.x} y={s.y} w={s.w} z={10} label={s.name} cls={cls(id)} onTap={() => (can(id) ? rub(id, 50, -1, -1) : paint(id, ''))} onRub={(d, x, y) => rub(id, d, x, y)}>
          <svg viewBox="0 0 100 100" data-c={on[id] ?? ''} className={on[id] ? '' : 'blank'}>{s.d(on[id] ? COLS[on[id]] : PAINT.blank)}</svg>
          {wet?.id === id && <WetPic id={`bwet-${id}`} pts={wet.pts}>{s.d(COLS[wet.c])}</WetPic>}</Thing>)}</div>
      {pots.map((c, k) => <Thing key={c} id={c} x={x0 + k * gap} y={PAINT.pots.y} w={pw} z={80} label={`${WORDS[c].text} 물감`} drag cls={`pot ${wig === c || ask.no === c ? 'no' : ''} ${brush === c ? 'pick' : ''} ${ask.hint === c ? 'want' : ''}`}
        onTap={() => dip(c)} onDrop={(x, y) => { const id = over(x, y); if (id && dip(c)) paint(id, c) }}><Pot c={c} /></Thing>)}
      {pots.map((_, k) => potAt(k))}
    </div></div>
    <Confetti k={yay} /><Boom />
    {flash > 0 && <div key={flash} className="flash" />}
    {shot && <div className="shot"><img src={shot} alt="내가 찍은 사진" /><Btn label="좋아요" className="go" onTap={() => setShot(null)}><CheckIcon /></Btn></div>}
  </div>
}
