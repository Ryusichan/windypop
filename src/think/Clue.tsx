// 생각 놀이터 F06: 별이 사라진 방 (단서 추론).
// 불이 꺼진 방에 손님 별님이 단서를 준다 ("둥글어", 다음엔 "작고 둥글어"). 선반과 탁자 위 물건 가운데 단서에 맞는 것을 톡 누른다.
// 맞는 것이 여럿이면 모두 정답. 다른 것을 누르면 맞지 않는 조건 하나만 말해 준다 ("공은 둥글지만 커!").
// 두 번 다르면 한 조건에 맞는 물건들을 반짝여 돕는다. 찾을 때마다 등불이 하나씩 켜지고, 단서 그림이 찾은 물건 위에 다시 나온다.
// 찾은 물건은 탐정 수첩에 모인다 (노는 동안). 시간 제한·점수 없음.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Btn, Confetti, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { jo, ToyDefs } from './art'
import bg from '../english/scene/l7-room-bg.webp'

type Size = 'small' | 'big'
type Form = 'round' | 'square' | 'tri'
type Hue = 'red' | 'blue' | 'yellow'
type Obj = { id: string; ko: string; size: Size; form: Form; hue: Hue; x: number; y: number; art: ReactNode }
const C: Record<Hue, string> = { red: '#f0645a', blue: '#5aa8f0', yellow: '#ffc83d' }
/** 물건은 모두 선반이나 탁자 위에 있다 (400×260 안, y 는 놓인 바닥) */
const OBJS: Obj[] = [
  { id: 'ball', ko: '공', size: 'big', form: 'round', hue: 'red', x: 70, y: 96, art: <g><circle cy="-26" r="26" fill={C.red} /><path d="M-26 -26h52M0 -52v52" stroke="#fff" strokeWidth="4" opacity=".7" /></g> },
  { id: 'marble', ko: '구슬', size: 'small', form: 'round', hue: 'blue', x: 150, y: 96, art: <g><circle cy="-10" r="10" fill={C.blue} /><circle cx="-3" cy="-13" r="3" fill="#fff" opacity=".8" /></g> },
  { id: 'block', ko: '작은 블록', size: 'small', form: 'square', hue: 'red', x: 215, y: 96, art: <g><rect x="-11" y="-22" width="22" height="22" rx="3" fill={C.red} /><circle cx="0" cy="-11" r="4" fill="#fff" opacity=".6" /></g> },
  { id: 'flag', ko: '세모 깃발', size: 'big', form: 'tri', hue: 'yellow', x: 310, y: 96, art: <g><path d="M-6 0v-58" stroke="#8a6a50" strokeWidth="5" /><path d="M-4 -58l46 18-46 18z" fill={C.yellow} /></g> },
  { id: 'box', ko: '상자', size: 'big', form: 'square', hue: 'blue', x: 90, y: 196, art: <g><rect x="-28" y="-52" width="56" height="52" rx="5" fill={C.blue} /><path d="M-28 -36h56M0 -52v52" stroke="#fff" strokeWidth="4" opacity=".6" /></g> },
  { id: 'button', ko: '단추', size: 'small', form: 'round', hue: 'yellow', x: 180, y: 196, art: <g><circle cy="-9" r="10" fill={C.yellow} />{[[-3, -12], [3, -12], [-3, -6], [3, -6]].map(([a, b]) => <circle key={a * 10 + b} cx={a} cy={b} r="1.6" fill="#a87a20" />)}</g> },
  { id: 'cone', ko: '작은 세모', size: 'small', form: 'tri', hue: 'blue', x: 245, y: 196, art: <path d="M-12 0L0 -22 12 0z" fill={C.blue} stroke={C.blue} strokeWidth="4" strokeLinejoin="round" /> },
  { id: 'plate', ko: '큰 접시', size: 'big', form: 'round', hue: 'yellow', x: 330, y: 196, art: <g><ellipse cy="-8" rx="34" ry="10" fill={C.yellow} /><ellipse cy="-10" rx="22" ry="5" fill="#fff3b0" /></g> },
]
type Want = { size?: Size; form?: Form; hue?: Hue }
const ROUNDS: { want: Want; ko: string; en: string }[] = [
  { want: { form: 'round' }, ko: '별님의 단서: "둥글어." 둥근 것을 찾아 줘!', en: "It's round." },
  { want: { hue: 'red' }, ko: '별님의 단서: "빨간색이야." 빨간 것을 찾아 줘!', en: "It's red." },
  { want: { size: 'small', form: 'round' }, ko: '이번 단서는 두 개야: "작고, 둥글어."', en: "It's small and round." },
  { want: { size: 'big', form: 'square' }, ko: '단서 두 개: "크고, 네모나."', en: "It's big and square." },
  { want: { size: 'small', hue: 'blue' }, ko: '단서 두 개: "작고, 파래."', en: "It's small and blue." },
]
const SIZE_KO: Record<Size, string> = { small: '작아', big: '커' }, FORM_KO: Record<Form, string> = { round: '둥글어', square: '네모나', tri: '세모나' }, HUE_KO: Record<Hue, string> = { red: '빨개', blue: '파래', yellow: '노래' }
/** 까닭을 말할 때 쓰는 말 줄기 (작고 둥글지!) */
const STEM: Record<string, string> = { small: '작', big: '크', round: '둥글', square: '네모나', tri: '세모나', red: '빨갛', blue: '파랗', yellow: '노랗' }
const fits = (o: Obj, w: Want) => (!w.size || o.size === w.size) && (!w.form || o.form === w.form) && (!w.hue || o.hue === w.hue)
/** 단서 그림: 크기는 작은/큰 점, 모양은 모양, 색은 색 동그라미 */
function ClueArt({ w, s = 1 }: { w: Want; s?: number }) {
  const parts: ReactNode[] = []
  if (w.size) parts.push(<g key="s">{w.size === 'small' ? <><circle cx="6" cy="0" r="15" fill="none" stroke="#c9a27a" strokeWidth="3" strokeDasharray="4 4" /><circle cx="-12" cy="8" r="7" fill="#c9a27a" /></> : <><circle cx="-12" cy="8" r="6" fill="none" stroke="#c9a27a" strokeWidth="3" strokeDasharray="3 3" /><circle cx="6" cy="0" r="16" fill="#c9a27a" /></>}</g>)
  if (w.form) parts.push(<g key="f">{w.form === 'round' ? <circle r="15" fill="none" stroke="#8a6a50" strokeWidth="5" /> : w.form === 'square' ? <rect x="-14" y="-14" width="28" height="28" rx="3" fill="none" stroke="#8a6a50" strokeWidth="5" /> : <path d="M-15 12L0 -14 15 12z" fill="none" stroke="#8a6a50" strokeWidth="5" strokeLinejoin="round" />}</g>)
  if (w.hue) parts.push(<g key="h"><circle r="15" fill={C[w.hue]} /></g>)
  return <g transform={`scale(${s})`}>{parts.map((p, i) => <g key={i} transform={`translate(${(i - (parts.length - 1) / 2) * 44} 0)`}>{p}</g>)}</g>
}

export default function Clue({ back }: { back: () => void }) {
  const [r, setR] = useState(0), [got, setGot] = useState<string | null>(null), [help, setHelp] = useState<keyof Want | null>(null), [book, setBook] = useState<string[]>([]), [party, setParty] = useState(0), [hop, setHop] = useState<string | null>(null)
  const miss = useRef(0), timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { later(() => say('별님의 방에 불이 꺼졌어! 별님이 단서를 줄게. 단서에 맞는 물건을 찾으면 불이 켜져.', 'The lights went out! Find things that match the clue.'), 300); later(() => say(ROUNDS[0].ko, ROUNDS[0].en), 4200) }, [])
  const done = r >= ROUNDS.length, R = ROUNDS[Math.min(r, ROUNDS.length - 1)]
  const tap = (o: Obj) => {
    if (done || got) return
    setHop(o.id); sfx.tap()
    const w = R.want
    if (fits(o, w)) {
      setGot(o.id); setHelp(null); miss.current = 0; setBook((b) => (b.includes(o.id) ? b : [...b, o.id])); setParty((p) => p + 1); sfx.yay()
      const why = (['size', 'form', 'hue'] as (keyof Want)[]).filter((k) => w[k]).map((k) => STEM[k === 'size' ? o.size : k === 'form' ? o.form : o.hue])
      say(`찾았다! ${jo(o.ko, '은', '는')} ${why.join('고 ')}지! 불이 켜졌어.${OBJS.filter((x) => fits(x, w)).length > 1 ? ' 단서에 맞는 게 또 있을지도 몰라.' : ''}`, 'You found it!')
      return
    }
    // 맞지 않는 조건 하나만 말한다
    const bad = (['size', 'form', 'hue'] as (keyof Want)[]).find((k) => w[k] && o[k] !== w[k])!
    const good = (['size', 'form', 'hue'] as (keyof Want)[]).filter((k) => w[k] && o[k] === w[k])
    const word = (k: keyof Want) => (k === 'size' ? SIZE_KO[o.size] : k === 'form' ? FORM_KO[o.form] : HUE_KO[o.hue])
    say(`${jo(o.ko, '은', '는')} ${good.length ? '단서랑 비슷하지만 ' : ''}${word(bad)}! ${bad === 'size' ? (R.want.size === 'small' ? '작은' : '큰') : bad === 'form' ? { round: '둥근', square: '네모난', tri: '세모난' }[R.want.form!] : { red: '빨간', blue: '파란', yellow: '노란' }[R.want.hue!]} 것을 찾아볼까?`, 'Not quite. Look again!')
    miss.current += 1
    if (miss.current >= 2) setHelp(bad)
  }
  const next = () => {
    const n = r + 1; setR(n); setGot(null); setHelp(null); miss.current = 0; sfx.pop()
    if (n >= ROUNDS.length) { setParty((p) => p + 1); sfx.twinkle(); say('방에 불이 다 켜지고 별님이 돌아왔어! 탐정 수첩에 찾은 물건이 모였어.', 'The star is back!') }
    else say(ROUNDS[n].ko, ROUNDS[n].en)
  }
  const glow = (o: Obj) => (help ? o[help] === R.want[help] : false)
  const lit = r + (got ? 1 : 0)
  if (import.meta.env.DEV) (window as unknown as { clue: unknown }).clue = { r, got, help, book, done }
  return <div className="tplay tclue">
    <img className="tbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`${Math.min(r, ROUNDS.length - 1) + 1}번째`}>{ROUNDS.map((_, i) => <i key={i} className={i < lit ? 'ok' : i === r ? 'now' : ''} />)}</div></RoomBar>
    <svg className="troom" viewBox="0 0 400 260" aria-label="별님의 방">
      <ToyDefs dy={3} />
      <rect width="400" height="260" rx="24" fill="#f6ead8" />
      <rect y="224" width="400" height="36" fill="#e8cfa8" /><rect x="0" y="0" width="400" height="260" rx="24" fill="none" stroke="#dcb07c" strokeWidth="10" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${60 + i * 70} 22)`}><path d="M0 -22v10" stroke="#c9a27a" strokeWidth="2" /><path d="M-10 0h20l-4-12h-12z" fill={i < lit ? '#ffd166' : '#b8a898'} />{i < lit && <circle cy="6" r="10" fill="#ffe98a" opacity=".5" />}</g>)}
      {/* 선반과 탁자: 윗면은 밝은 원목, 앞면은 짙게 (두께가 보이게) */}
      <rect x="30" y="108" width="10" height="20" rx="3" fill="#b07a46" /><rect x="360" y="108" width="10" height="20" rx="3" fill="#b07a46" />
      <rect x="20" y="100" width="360" height="12" rx="6" fill="#b98a58" /><rect x="20" y="96" width="360" height="9" rx="4.5" fill="url(#toyk-wood)" />
      <rect x="60" y="210" width="12" height="44" rx="4" fill="#b07a46" /><rect x="338" y="210" width="12" height="44" rx="4" fill="#b07a46" />
      <rect x="40" y="200" width="330" height="14" rx="7" fill="#b98a58" /><rect x="40" y="196" width="330" height="10" rx="5" fill="url(#toyk-wood)" />
      {OBJS.map((o) => <g key={o.id} transform={`translate(${o.x} ${o.y})`} className={`tobj ${hop === o.id ? 'hop' : ''} ${got === o.id ? 'got' : ''} ${glow(o) ? 'help' : ''}`} role="button" aria-label={o.ko} onClick={() => tap(o)} onAnimationEnd={() => setHop(null)}>
        {glow(o) && <circle cy="-18" r="34" fill="#fff3b0" opacity=".7" />}
        <ellipse cy="1" rx={o.size === 'big' ? 26 : 12} ry="3" fill="#7a4a2a" opacity=".22" />
        <g filter="url(#toyk)">{o.art}</g>
        {o.id !== 'plate' && o.id !== 'flag' && <ellipse cx={o.size === 'big' ? -10 : -4} cy={o.size === 'big' ? -40 : -15} rx={o.size === 'big' ? 7 : 3} ry={o.size === 'big' ? 3.5 : 1.6} fill="#fff" opacity=".5" transform={`rotate(-30 ${o.size === 'big' ? -10 : -4} ${o.size === 'big' ? -40 : -15})`} />}
        <rect x="-36" y="-66" width="72" height="70" fill="transparent" />
        {got === o.id && <g transform="translate(0 -84)"><rect x="-50" y="-20" width="100" height="40" rx="20" fill="#fff" stroke="#ffd166" strokeWidth="3" /><ClueArt w={R.want} s={0.7} /></g>}
      </g>)}
      <rect width="400" height="260" rx="24" fill="#1e1838" opacity={done ? 0 : Math.max(0, 0.55 - lit * 0.11)} pointerEvents="none" style={{ transition: 'opacity .8s' }} />
      {done && <path className="tstar" d="M200 120l12 25 27 4-20 19 5 27-24-13-24 13 5-27-20-19 27-4z" fill="#ffd166" stroke="#fff" strokeWidth="4" />}
    </svg>
    {!done && <div className="tclueCard" aria-label="단서"><svg viewBox="-80 -24 160 48"><ClueArt w={R.want} /></svg><Btn label="단서 다시 듣기" className="tsay" onTap={() => say(R.ko, R.en)}><svg viewBox="0 0 64 64"><path d="M10 24h10l14-12v40L20 40H10z" fill="#8fb9e0" /><path d="M42 22q8 10 0 20" fill="none" stroke="#8fb9e0" strokeWidth="5" strokeLinecap="round" /></svg></Btn></div>}
    {book.length > 0 && <div className="tbook" aria-label="탐정 수첩">{book.map((id) => { const o = OBJS.find((x) => x.id === id)!; return <svg key={id} viewBox="-30 -60 60 64">{o.art}</svg> })}</div>}
    {got && <Btn label="다음" className="go big tnext" onTap={next}><NextIcon /></Btn>}
  </div>
}
