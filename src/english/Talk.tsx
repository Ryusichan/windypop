// 역할놀이(Talk): 친구와 짧게 말을 주고받는 놀이 틀. 8단계 7·10·12일, 10단계 5일(과일 가게: 물건을 친구 대신 내 바구니 `to` 에 담는다)에 쓴다.
//   0 낱말 셋 눌러 보기 → 1·2·3 한 차례씩 → 4 문장 → 5 마음대로
// 한 차례: (먼저 할 일: 친구를 톡 치거나 물건을 끌어다 준다) → 친구가 말한다 → 아이가 아래 말 단추에서 맞는 말을 고른다 → 친구가 대답한다 → (뒤에 할 일: 물건을 끌어다 건넨다) → 친구가 고마워한다
// 다른 말을 골라도 꾸중이 없다: 그 말을 들려주고 다시 묻는다. 물건을 친구 아닌 곳에 놓으면 그냥 제자리로 돌아간다.
import { useEffect, useState, type ReactNode } from 'react'
import { sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { shout } from './data'
import { PICS } from './pics'
import { Slot, Thing, useAsk, useLater, useStep, useTell, type SceneProps } from './kit'
import { Chips } from './Days'
import { MEET, useHop, useMeet } from './Days2'

type Line = [string, string]
export interface TalkLook {
  bg: ReactNode; deco: { x: number; y: number; w: number; z?: number; pic: ReactNode }[]
  friend: { x: number; y: number; w: number; pic: ReactNode }
  /** 끌어다 건넬 물건들 (탁자 위나 바닥에 놓여 있다) */ items: Record<string, { x: number; y: number; w: number; name: string; pic: ReactNode }>
  /** 물건을 친구 대신 여기에 담는다 (가게 놀이의 내 바구니). 없으면 친구에게 건넨다 */ to?: { x: number; y: number; w: number; z?: number; name: string; pic: ReactNode }
}
export interface Turn {
  /** 아이가 고를 말 */ w: string
  /** 이 차례의 안내 (상황 설명) */ ko: Line
  /** 먼저 할 일: 'friend' 면 친구를 톡, 물건 이름이면 그 물건을 친구에게 끌어다 주기 */ pre?: string
  /** 친구가 먼저 하는 말 (먼저 할 일이 있으면 그 뒤에) */ cue?: string
  /** 친구의 대답 */ reply: string
  /** 뒤에 할 일: 이 물건을 친구에게 끌어다 건넨다 */ post?: string
  /** 건네받고 친구가 하는 말 */ thanks?: string
}
export interface TalkCfg { look: TalkLook; words: string[]; line: Record<string, string>; turns: Turn[]; sentence: { s: string; w: string }; free: Line }

export function Talk({ i, next, cfg }: SceneProps & { cfg: TalkCfg }) {
  const L = cfg.look, F = L.friend, G = L.to ?? F, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), { seen, meet } = useMeet(cfg.words, step, i === 0), { hop, bump } = useHop()
  const turn = i >= 1 && i <= cfg.turns.length ? cfg.turns[i - 1] : null, free = i === cfg.turns.length + 2, sent = i === cfg.turns.length + 1
  const [ph, setPh] = useState<'pre' | 'say' | 'post' | 'done'>('pre'), [given, setGiven] = useState<string[]>([]), [love, setLove] = useState(0), [full, setFull] = useState(false), [talk, setTalk] = useState('')
  const line = turn ? cfg.line[turn.w] : cfg.sentence.s
  const ask = useAsk(busy ? null : turn && ph === 'say' ? turn.w : sent && !full ? cfg.sentence.w : null, () => sayEn(line))
  /** 친구가 말한다 (말풍선 대신 친구가 폴짝 뛰고 소리가 난다) */
  const speak = (s: string, ms = 0) => later(() => { bump('friend'); setTalk(s); sayEn(s) }, ms)
  useEffect(() => {
    setTalk('')
    if (i === 0) tell(...MEET)
    if (turn) {
      const p = turn.pre ? 'pre' : 'say'; setPh(p)
      tell(turn.ko[0], turn.ko[1])
      if (p === 'say' && turn.cue) speak(turn.cue, 2600)
    }
    if (sent) tell('빈자리에 맞는 말을 눌러 줘!', 'Tap the right word.', line)
    if (free) { setGiven([]); tell(...cfg.free) }
  }, [i])
  /** 물건을 친구에게 건넨다 */
  const give = (id: string) => { setGiven((g) => (g.includes(id) ? g : [...g, id])); sfx.pop(); bump(id) }
  const done = () => { setPh('done'); step(2600) }
  /** 먼저 할 일·뒤에 할 일을 했다 */
  const did = (id: string) => {
    if (busy || !turn) return false
    if (ph === 'pre' && id === turn.pre) {
      if (id !== 'friend') give(id)
      setPh('say'); if (turn.cue) speak(turn.cue, 700)
      return true
    }
    if (ph === 'post' && id === turn.post) { give(id); setLove((n) => n + 1); if (turn.thanks) speak(turn.thanks, 700); done(); return true }
    return false
  }
  const near = (px: number, py: number) => Math.hypot(px - G.x, (py - G.y) * 0.75) < G.w
  const drop = (id: string, px: number, py: number) => {
    if (!near(px, py)) return void sfx.tap()   // 제자리로 돌아간다
    if (free) { give(id); setLove((n) => n + 1); speak('Thank you!', 600); return }
    did(id)
  }
  const tapFriend = () => { bump('friend'); if (did('friend')) return; sfx.tap(); if (turn && ph === 'say' && turn.cue) sayEn(turn.cue) }
  const chip = (w: string) => {
    if (i === 0) return meet(w)
    if (busy) return
    if (turn && ph === 'say') {
      if (!ask.pick(w)) return
      sayEn(cfg.line[w]); speak(turn.reply, 1500)
      if (turn.post) later(() => { setPh('post'); setTalk('') }, 2600); else { setLove((n) => n + 1); later(done, 1600) }
      return
    }
    if (sent && !full) { if (ask.pick(w)) { setFull(true); sayEn(line); step(2800) } return }
    // 마음대로 칸: 말하면 친구가 그 차례의 대답을 해 준다
    sfx.tap(); sayEn(cfg.line[w] ?? shout(w)); const t = cfg.turns.find((x) => x.w === w); if (free && t) speak(t.reply, 1500)
  }
  const wantPre = !!turn && ph === 'pre' && !busy, wantPost = !!turn && ph === 'post' && !busy
  return <>
    <div className="slay2">{L.bg}
      {L.deco.map((d, n) => <div key={n} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
      {L.to && <Thing id="to" x={G.x} y={G.y} w={G.w} z={L.to.z ?? 55} label={L.to.name} cls={wantPost ? 'want' : ''} onTap={() => { sfx.tap(); bump('to') }}><span key={hop.to ?? 0} className={hop.to ? 'shop' : ''}>{L.to.pic}</span></Thing>}
      <Thing id="friend" x={F.x} y={F.y} w={F.w} label="친구" cls={`tall ${wantPre && turn!.pre === 'friend' ? 'call' : ''}`} onTap={tapFriend}><span key={hop.friend ?? 0} className={hop.friend ? 'shop' : ''}>{F.pic}</span></Thing>
      {Object.entries(L.items).map(([id, it]) => { const g = given.indexOf(id), [x, y] = g >= 0 ? (L.to ? [G.x - G.w * 0.25 + g * G.w * 0.25, G.y - G.w * 0.12] : [F.x - F.w * 0.55 + g * 5, F.y + F.w * 0.42]) : [it.x, it.y]
        const want = (wantPre && turn!.pre === id) || (wantPost && turn!.post === id)
        return <Thing key={id} id={id} x={x} y={y} w={g >= 0 ? it.w * 0.8 : it.w} z={g >= 0 ? 60 : undefined} glide label={it.name} drag={g < 0 && (want || free)} cls={want ? 'call' : ''} onTap={() => { sfx.tap(); bump(id) }} onDrop={(px, py) => drop(id, px, py)}><span key={hop[id] ?? 0} className={hop[id] ? 'shop' : ''}>{it.pic}</span></Thing> })}
      {love > 0 && <div key={love} className="sheart" style={{ left: `${F.x - 4.5}%`, top: `${F.y - F.w * 0.9}%` }} />}
      {talk && <b className="stalk" style={{ left: `${F.x}%`, top: `${F.y - F.w * 0.6}%` }} aria-hidden>{talk}</b>}
    </div>
    {sent && <Slot s={cfg.sentence.s} w={cfg.sentence.w} pic={full ? PICS[cfg.sentence.w] : null} />}
    <Chips words={cfg.words} cls={(w) => `${ask.no === w ? 'no' : ''} ${ask.hint === w ? 'want' : ''} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />
  </>
}
