// 자연 탐험: 뜰까 가라앉을까 (원더빌리지 science_lab_sink_float 의 짜임을 윈디팝 규칙에 맞게 옮김. docs/원더빌리지_활용.md W1)
//  물통에 물건을 하나씩 퐁당 넣어 본다 (끌어도, 톡 눌러도 된다). 뜨는 것은 물 위에서 둥실거리고, 가라앉는 것은 바닥에 눕는다.
//  둘째 차례엔 넣기 전에 "뜰까, 가라앉을까" 그림을 골라 볼 수 있다. 안 골라도 되고, 생각과 달라도 "넣어 보니 알겠다"만 한다 (맞음·틀림 없음).
//  셋째 차례는 마음대로: 떠 있는 것을 꾹 누르면 물속에 들어갔다 쏙 올라오고, 가라앉은 것을 누르면 꺼낸다. 끝이 없다.
//  이 물통의 장난감이 어떻게 되는지만 말한다. "~은 늘 뜬다" 같은 법칙으로 말하지 않는다.
import { useEffect, useState, type ReactNode } from 'react'
import { Btn, Confetti, DragCard, Hand } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bgYard from '../english/scene/l2-yard-bg.webp'
import { jo } from '../think/art'
import { Frame, useLater } from './kit'
import './float.css'

type T = { id: string; ko: string; en: string; up: boolean; art: ReactNode }
// 그림은 도톰한 장난감 모양 (옆 그림자·밝은 점). 64×64 칸에 그린다
const THINGS: T[] = [
  { id: 'ball', ko: '공', en: 'ball', up: true, art: <g><circle cx="32" cy="34" r="22" fill="#ff8fa8" /><path d="M12 28c12 8 28 8 40 0" fill="none" stroke="#fff" strokeWidth="6" /><circle cx="24" cy="24" r="5" fill="#fff" opacity=".7" /></g> },
  { id: 'rock', ko: '돌멩이', en: 'rock', up: false, art: <g><path d="M10 44c-2-14 8-26 22-26s24 10 22 24c-1 8-8 10-22 10s-21-1-22-8z" fill="#9aa3ad" /><path d="M12 46c2 6 8 6 20 6s20 0 22-8c-6 4-34 6-42 2z" fill="#7d8791" /><ellipse cx="26" cy="28" rx="7" ry="4" fill="#c3cad1" /></g> },
  { id: 'leaf', ko: '나뭇잎', en: 'leaf', up: true, art: <g><path d="M10 46C8 24 26 10 54 12c2 26-14 42-36 38z" fill="#7cc46a" /><path d="M14 48c10-14 22-24 38-34" fill="none" stroke="#4f9a42" strokeWidth="4" strokeLinecap="round" /><path d="M20 30c6-8 14-12 22-14" fill="none" stroke="#b5e4a4" strokeWidth="4" strokeLinecap="round" /></g> },
  { id: 'duck', ko: '오리 장난감', en: 'toy duck', up: true, art: <g><ellipse cx="30" cy="42" rx="22" ry="14" fill="#ffd34d" /><circle cx="42" cy="22" r="12" fill="#ffd34d" /><path d="M52 22h10l-8 7z" fill="#ff9a3c" /><circle cx="45" cy="19" r="2.5" fill="#333" /><path d="M14 40c6 8 20 8 26 0" fill="none" stroke="#f0b92c" strokeWidth="4" strokeLinecap="round" /></g> },
  { id: 'key', ko: '열쇠', en: 'key', up: false, art: <g><circle cx="20" cy="24" r="13" fill="#e9b84a" /><circle cx="20" cy="24" r="5" fill="#fff6dc" /><path d="M28 32l24 24M44 48l6-6M38 42l5-5" fill="none" stroke="#e9b84a" strokeWidth="7" strokeLinecap="round" /><circle cx="15" cy="18" r="3" fill="#fff" opacity=".7" /></g> },
  { id: 'apple', ko: '사과', en: 'apple', up: true, art: <g><path d="M32 20c-12-8-24 0-22 16 2 14 10 20 22 16 12 4 20-2 22-16 2-16-10-24-22-16z" fill="#f2545b" /><path d="M32 20c0-6 2-10 6-12" fill="none" stroke="#7a5230" strokeWidth="4" strokeLinecap="round" /><path d="M38 12c6-4 12-2 14 2-6 4-12 2-14-2z" fill="#7cc46a" /><ellipse cx="22" cy="30" rx="5" ry="7" fill="#fff" opacity=".5" /></g> },
  { id: 'spoon', ko: '숟가락', en: 'spoon', up: false, art: <g><ellipse cx="20" cy="20" rx="12" ry="15" fill="#c9d1d9" transform="rotate(-40 20 20)" /><path d="M28 28l26 26" stroke="#c9d1d9" strokeWidth="8" strokeLinecap="round" /><ellipse cx="17" cy="17" rx="5" ry="7" fill="#eef2f6" transform="rotate(-40 17 17)" /></g> },
  { id: 'block', ko: '나무 블록', en: 'wood block', up: true, art: <g><rect x="10" y="18" width="44" height="34" rx="6" fill="#e3b77e" /><rect x="10" y="44" width="44" height="8" rx="4" fill="#c9965a" /><path d="M18 28h22M18 36h14" stroke="#f3d4a8" strokeWidth="4" strokeLinecap="round" /></g> },
  { id: 'marble', ko: '구슬', en: 'marble', up: false, art: <g><circle cx="32" cy="36" r="18" fill="#7cb6ff" /><path d="M20 40c6 8 18 8 24-2" fill="none" stroke="#b78cf0" strokeWidth="6" strokeLinecap="round" /><circle cx="25" cy="29" r="5" fill="#fff" opacity=".8" /></g> },
]
export const BY = Object.fromEntries(THINGS.map((t) => [t.id, t]))
const SET = { try: ['ball', 'rock', 'leaf'], guess: ['duck', 'key', 'apple'], free: THINGS.map((t) => t.id) }
type Phase = keyof typeof SET
// 물건은 물통의 주인공이라 크게 그린다 (판 400×260 에서 51). 뜨는 것 다섯은 물 위 한 줄, 가라앉는 것 넷은 바닥 한 줄
const SIZE = 51, TOP = 76, FLOOR = 178
const UPS = THINGS.filter((t) => t.up).map((t) => t.id), DOWNS = THINGS.filter((t) => !t.up).map((t) => t.id)
const slot = (id: string) => BY[id].up ? 44 + UPS.indexOf(id) * 64 : 58 + DOWNS.indexOf(id) * 78
const WAVE = 'M30 112q13-8 26 0' + 't26 0'.repeat(12) + 'h2V224a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8z'
const hitAt = (e: { clientX: number; clientY: number }, sel: string) => { for (const dy of [0, 24, -24]) { const el = document.elementFromPoint(e.clientX, e.clientY + dy)?.closest(sel); if (el) return el } return null }

const UpIcon = () => <svg viewBox="0 0 64 64"><circle cx="32" cy="26" r="12" fill="#ff8fa8" /><path d="M6 40q7-8 13 0t13 0 13 0 13 0v18H6z" fill="#7cc6ff" /></svg>
const DownIcon = () => <svg viewBox="0 0 64 64"><path d="M6 14q7-8 13 0t13 0 13 0 13 0v44H6z" fill="#7cc6ff" /><circle cx="32" cy="46" r="10" fill="#9aa3ad" /><circle cx="24" cy="26" r="3" fill="#fff" /><circle cx="38" cy="20" r="2" fill="#fff" /></svg>
export const FloatIcon = () => <svg viewBox="0 0 64 64"><path d="M10 22h44v26a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" fill="#bfe6ff" /><path d="M10 30q5.500-6 11 0t11 0 11 0 11 0v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" fill="#7cc6ff" /><circle cx="24" cy="27" r="7" fill="#ffd34d" /><circle cx="42" cy="48" r="6" fill="#9aa3ad" /><path d="M8 22h48" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></svg>

export function Float({ back }: { back: () => void }) {
  const [phase, setPhase] = useState<Phase>('try'), [inn, setInn] = useState<string[]>([]), [sel, setSel] = useState<string | null>(null), [guess, setGuess] = useState<boolean | null>(null)
  const [dunk, setDunk] = useState<{ id: string; k: number } | null>(null), [splash, setSplash] = useState<{ x: number; k: number } | null>(null), [party, setParty] = useState(0)
  const later = useLater()
  useEffect(() => { later(() => say('물통에 무엇을 넣어 볼까? 하나씩 퐁당 넣어 봐!', "Let's put things in the water!"), 400) }, [])

  const drop = (id: string, think: boolean | null = null) => {
    if (inn.includes(id)) return
    const t = BY[id], all = [...inn, id]
    setInn(all); setSel(null); setGuess(null); setSplash({ x: slot(id) + SIZE / 2, k: Date.now() }); sfx.water()
    const what = t.up ? `${jo(t.ko, '이', '가')} 둥둥 떴어!` : `${jo(t.ko, '이', '가')} 꼬르륵 가라앉았어!`, en = t.up ? `The ${t.en} floats!` : `The ${t.en} sinks!`
    later(() => {
      if (think === null) say(what, en)
      else if (think === t.up) say(`${what} 네 생각이랑 같네!`, en)
      else say(`오, ${what} 넣어 보니까 알겠다!`, en)
    }, t.up ? 500 : 1300)
    // 차례가 끝나면 다음 차례로. 막지 않는다: 다음 차례에서도 앞의 물건은 물통에 그대로 있다
    if (phase !== 'free' && SET[phase].every((x) => all.includes(x))) later(() => {
      sfx.yay(); setParty((p) => p + 1)
      if (phase === 'try') { setPhase('guess'); say('이번엔 넣기 전에 먼저 생각해 볼까? 물건을 톡 눌러 봐.', 'Now you can guess first!') }
      else { setPhase('free'); say('이제 마음대로 놀아 봐! 떠 있는 것을 꾹 누르면 어떻게 될까?', 'Now play as you like!') }
    }, 3200)
    else if (phase === 'free' && all.length === THINGS.length) later(() => { sfx.yay(); setParty((p) => p + 1); say('다 넣었네! 위에 뜬 것과 바닥에 있는 것을 살펴봐.', 'Look! Some float and some sink.') }, 2600)
  }
  // 넣을 물건을 톡: 둘째 차례에는 먼저 골라 두고 생각을 물어본다. 한 번 더 누르면 그냥 넣는다
  const pick = (id: string) => {
    if (phase !== 'guess' || sel === id) return drop(id)
    setSel(id); setGuess(null); sfx.pick(); say(`${jo(BY[id].ko, '은', '는')} 뜰까, 가라앉을까? 그림을 골라 봐. 그냥 넣어도 돼.`, 'Will it float or sink?')
  }
  const think = (up: boolean) => { if (!sel) return; const id = sel; setGuess(up); sfx.tap(); later(() => drop(id, up), 600) }
  // 물통 안의 물건을 톡: 뜬 것은 꾹 눌렀다 놓기, 가라앉은 것은 꺼내기
  const poke = (id: string) => {
    const t = BY[id]
    if (t.up) { setDunk({ id, k: Date.now() }); sfx.boing(); say('꾹! 다시 쏙 올라왔네!', 'It pops back up!') }
    else if (phase === 'free') { setInn((a) => a.filter((x) => x !== id)); sfx.pop(); say(`${jo(t.ko, '을', '를')} 꺼냈어.`, `You took out the ${t.en}.`) }
    else { sfx.tap(); say(`${jo(t.ko, '은', '는')} 바닥에 있어.`, `The ${t.en} is at the bottom.`) }
  }
  if (import.meta.env.DEV) (window as unknown as { float: unknown }).float = { phase, inn, sel, guess }
  const cards = SET[phase].filter((id) => !inn.includes(id)).slice(0, 4)
  return <Frame bg={bgYard} back={back} steps={3} at={['try', 'guess', 'free'].indexOf(phase)} className="lfloat">
    <Confetti k={party} />
    <svg className="lfloatboard" viewBox="0 0 400 260" aria-label="물통">
      <rect width="400" height="260" rx="26" fill="#fff6e6" />
      <rect y="234" width="400" height="26" fill="#e8cfa6" /><rect y="234" width="400" height="5" fill="#d9b98a" />
      {/* 물통: 유리 통과 물. 물 자리(.ftub)에 놓으면 들어간다 */}
      <rect x="24" y="44" width="352" height="194" rx="18" fill="#eaf7ff" stroke="#b9dcf2" strokeWidth="6" />
      <path d={WAVE} fill="#8fd0ff" />
      <path d="M30 156h340v68a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8z" fill="#6fbdf5" opacity=".55" />
      <rect className="ftub" role="button" aria-label="물통" x="16" y="20" width="368" height="226" fill="transparent" />
      {splash && <g key={splash.k} className="fsplash" transform={`translate(${splash.x} 112)`}>{[-14, 0, 14].map((d) => <ellipse key={d} cx={d} cy={d ? -6 : -14} rx="5" ry="8" fill="#bfe6ff" />)}</g>}
      {inn.map((id) => { const t = BY[id], d = dunk?.id === id ? dunk.k : 0; return <g key={id} transform={`translate(${slot(id)} ${t.up ? TOP : FLOOR})`} role="button" aria-label={`물통 안의 ${t.ko}`} onClick={() => poke(id)}>
        <g key={d} className={t.up ? (d ? 'fdunk' : 'ffloat') : 'fsink'}><g transform={`scale(${SIZE / 64})`}>{t.art}</g></g>
        <rect x="-4" y="-4" width={SIZE + 8} height={SIZE + 8} fill="transparent" />
      </g> })}
      {/* 유리 반짝임은 물건 위에 */}
      <path d="M40 60v150" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".6" pointerEvents="none" />
      {!inn.length && <Hand x={200} y={16} d="down" />}
    </svg>
    <div className="tray lthings">{cards.map((id) => <DragCard key={id} label={BY[id].ko} on={sel === id} art={<svg viewBox="0 0 64 64">{BY[id].art}</svg>} onTap={() => pick(id)} onDrop={(e) => { if (hitAt(e, '.ftub, .lfloatboard')) drop(id, sel === id ? guess : null); else say('물통에 퐁당 넣어 줘!', 'Put it in the water!') }} />)}</div>
    {phase === 'guess' && sel && <div className="lguess">
      <Btn label="뜰 것 같아" className="big" on={guess === true} onTap={() => think(true)}><UpIcon /></Btn>
      <Btn label="가라앉을 것 같아" className="big" on={guess === false} onTap={() => think(false)}><DownIcon /></Btn>
    </div>}
  </Frame>
}
