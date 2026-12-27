// 소리 극장 (기획 H01·H02·H03). 소리는 모두 코드로 만든다 (파일 없음).
//  어디서 나는 소리일까: 소리를 듣고(몇 번이든 다시 듣기) 그림을 고른다. 다른 그림이면 그 그림이 제 소리를 내고 "다시 들어 볼까?"만.
//  내가 만든 소리 정원: 종·북·물방울·나무 소리를 여섯 칸에 놓고 재생한다. 칸을 누르면 소리가 바뀐다. 박자 맞추기 없음.
//  동물 밴드: 동물 친구를 공연 순서 칸에 넣고 공연! 친구마다 제 몸짓과 소리가 있다. 순서는 언제든 바꾼다.
import { useState } from 'react'
import { Btn, Confetti, NextIcon } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { tone, puff } from '../core/audio'
import bgStage from '../english/scene/show-bg.webp'
import bgGarden from '../english/scene/l3-garden-bg.webp'
import catPic from '../english/word/cat.webp'
import dogPic from '../english/word/dog.webp'
import duckPic from '../english/word/duck.webp'
import birdPic from '../english/word/bird.webp'
import bellPic from '../english/scene/bell.webp'
import waterPic from '../english/word/water.webp'
import rabbitPic from '../english/word/rabbit.webp'
import { Frame, useLater } from './kit'

// 만든 소리 몇 가지
export const SND = {
  cat: sfx.meow, dog: sfx.bark, bell: sfx.ding, water: () => { sfx.water(); puff(3000, 2000, 0.4, 0.04, 0.15) },
  duck: () => { tone(520, 420, 0.12, 'sawtooth', 0.07); tone(500, 400, 0.14, 'sawtooth', 0.06, 0.18) },
  bird: () => { tone(2200, 3000, 0.07, 'sine', 0.06); tone(2400, 3300, 0.07, 'sine', 0.05, 0.12); tone(2200, 3000, 0.06, 'sine', 0.05, 0.26) },
  drum: () => { tone(140, 60, 0.2, 'sine', 0.2); puff(400, 150, 0.12, 0.12, 0, 'lowpass') },
  drop: () => tone(900, 1700, 0.09, 'sine', 0.12),
  wood: () => { tone(820, 760, 0.05, 'square', 0.06); tone(1640, 1500, 0.03, 'sine', 0.04) },
  rabbit: sfx.squeak,
}
export type Snd = keyof typeof SND
export const PIC: Partial<Record<Snd, string>> = { cat: catPic, dog: dogPic, duck: duckPic, bird: birdPic, bell: bellPic, water: waterPic, rabbit: rabbitPic }
export const NAME: Record<Snd, [string, string]> = { cat: ['고양이', 'cat'], dog: ['강아지', 'dog'], duck: ['오리', 'duck'], bird: ['새', 'bird'], bell: ['종', 'bell'], water: ['물', 'water'], drum: ['북', 'drum'], drop: ['물방울', 'drop'], wood: ['나무', 'wood block'], rabbit: ['토끼', 'rabbit'] }
const SOUNDWORD: Partial<Record<Snd, string>> = { cat: '야옹', dog: '멍멍', duck: '꽥꽥', bird: '짹짹', bell: '딸랑', water: '쪼르르' }
export const SpeakerIcon = () => <svg viewBox="0 0 64 64"><path d="M10 24h10l14-12v40L20 40H10z" fill="#fff" /><path d="M42 22q8 10 0 20M48 16q14 16 0 32" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></svg>

// ---------------------------------------------------------------- H01 어디서 나는 소리일까
const ROUNDS: { play: Snd; pick: Snd[] }[] = [
  { play: 'cat', pick: ['cat', 'bell'] }, { play: 'water', pick: ['dog', 'water'] }, { play: 'duck', pick: ['duck', 'bird', 'cat'] }, { play: 'bird', pick: ['dog', 'bird', 'duck'] }, { play: 'bell', pick: ['water', 'cat', 'bell'] },
]
export function Which({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0), R = ROUNDS[lv], [hop, setHop] = useState<Snd | null>(null), [done, setDone] = useState(false), [party, setParty] = useState(0)
  const later = useLater()
  const listen = () => { SND[R.play](); setHop(null) }
  const pick = (s: Snd) => {
    if (done) return
    setHop(s); SND[s]()
    if (s !== R.play) { later(() => say(`이건 ${NAME[s][0]}의 ${SOUNDWORD[s]} 소리야. 다시 들어 볼까?`, `That's the ${NAME[s][1]}. Listen again!`), 700); later(listen, 2600); return }
    setDone(true); setParty((p) => p + 1); later(() => { sfx.yay(); say(`맞아, ${SOUNDWORD[s]} ${NAME[s][0]} 소리였어!`, `It was the ${NAME[s][1]}!`) }, 700)
  }
  if (import.meta.env.DEV) (window as unknown as { which: unknown }).which = { lv, done }
  return <Frame bg={bgStage} back={back} steps={ROUNDS.length} at={lv}>
    <Confetti k={party} />
    <Btn label="소리 듣기" className="go big llisten call" onTap={listen}><SpeakerIcon /></Btn>
    <div className="lpicks" key={lv}>{R.pick.map((s) => <button key={s} type="button" className={`card lpick ${hop === s ? 'hop' : ''} ${done && s === R.play ? 'yes' : ''}`} aria-label={NAME[s][0]} onClick={() => pick(s)}><img src={PIC[s]} alt="" draggable={false} /></button>)}</div>
    {done && <Btn label="다음" className="go big lgo" onTap={() => { sfx.pop(); setLv((x) => (x + 1) % ROUNDS.length); setDone(false); setHop(null); later(() => { say('무슨 소리일까?', 'What is that sound?'); later(() => SND[ROUNDS[(lv + 1) % ROUNDS.length].play](), 1200) }, 300) }}><NextIcon /></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- H02 내가 만든 소리 정원
const GSND: Snd[] = ['bell', 'drum', 'drop', 'wood']
const GCOL: Record<string, string> = { bell: '#ffd166', drum: '#ff8fb1', drop: '#7cc6ff', wood: '#e2b07a' }
const GArt = ({ s }: { s: Snd }) => s === 'bell' ? <svg viewBox="0 0 60 60"><path d="M14 40a16 18 0 0 1 32 0v4H14z" fill="#ffd166" /><circle cx="30" cy="50" r="4" fill="#8a5a3c" /></svg>
  : s === 'drum' ? <svg viewBox="0 0 60 60"><rect x="12" y="22" width="36" height="26" rx="6" fill="#ff8fb1" /><ellipse cx="30" cy="22" rx="18" ry="6" fill="#ffe1ea" /></svg>
  : s === 'drop' ? <svg viewBox="0 0 60 60"><path d="M30 10q14 18 14 28a14 14 0 0 1-28 0q0-10 14-28z" fill="#7cc6ff" /></svg>
  : <svg viewBox="0 0 60 60"><rect x="10" y="22" width="40" height="18" rx="6" fill="#e2b07a" /><path d="M18 31h24" stroke="#b9773e" strokeWidth="4" strokeLinecap="round" /></svg>
export function Garden({ back }: { back: () => void }) {
  const [cells, setCells] = useState<(Snd | null)[]>(['bell', 'drum', null, null, null, null]), [cur, setCur] = useState(-1), [brush, setBrush] = useState<Snd>('bell')
  const later = useLater()
  const setCell = (i: number) => { if (cur >= 0) return; const v = cells[i] === brush ? null : brush; setCells((c) => c.map((x, j) => (j === i ? v : x))); if (v) SND[v](); else sfx.pop() }
  const play = () => { if (cur >= 0) return; say('들어 볼까?', "Let's listen!"); cells.forEach((s, i) => later(() => { setCur(i); if (s) SND[s]() }, 700 + i * 520)); later(() => { setCur(-1); sfx.twinkle() }, 700 + cells.length * 520 + 200) }
  if (import.meta.env.DEV) (window as unknown as { garden: unknown }).garden = { cells, cur }
  return <Frame bg={bgGarden} back={back}>
    <div className="lrow6">{cells.map((s, i) => <button key={i} type="button" className={`lcell ${s ? 'on' : ''} ${cur === i ? 'now' : ''}`} style={s ? { background: GCOL[s] + '55' } : undefined} aria-label={s ? NAME[s][0] + ' 칸' : '빈 칸'} onClick={() => setCell(i)}>{s && <GArt s={s} />}</button>)}</div>
    <div className="lbrushes">{GSND.map((s) => <Btn key={s} label={NAME[s][0] + ' 소리'} on={brush === s} className="lbrush" onTap={() => { setBrush(s); SND[s]() }}><GArt s={s} /></Btn>)}</div>
    <Btn label="재생" className="go big lgo call" onTap={play}><svg viewBox="0 0 64 64"><path d="M22 14l28 18-28 18z" fill="#fff" /></svg></Btn>
  </Frame>
}

// ---------------------------------------------------------------- H03 동물 밴드
const BAND: { s: Snd; move: string; ko: string; en: string }[] = [{ s: 'cat', move: 'spin', ko: '빙글', en: 'Spin!' }, { s: 'dog', move: 'jump', ko: '폴짝', en: 'Jump!' }, { s: 'duck', move: 'wiggle', ko: '뒤뚱', en: 'Wiggle!' }, { s: 'rabbit', move: 'hop', ko: '깡총', en: 'Hop!' }]
export function Band({ back }: { back: () => void }) {
  const [seq, setSeq] = useState<number[]>([]), [cur, setCur] = useState(-1), [party, setParty] = useState(0)
  const later = useLater()
  const add = (b: number) => { if (cur >= 0) return; if (seq.length >= 4) { sfx.tap(); return say('무대가 꽉 찼어! 공연을 시작해 볼까?', 'Start the show!') } setSeq((q) => [...q, b]); SND[BAND[b].s](); say(`${NAME[BAND[b].s][0]}!`, NAME[BAND[b].s][1] + '!') }
  const remove = (i: number) => { if (cur >= 0) return; setSeq((q) => q.filter((_, j) => j !== i)); sfx.pop() }
  const show = () => {
    if (!seq.length) { sfx.tap(); return say('먼저 동물 친구를 무대에 올려 줘!', 'Put a friend on the stage!') }
    say('공연 시작!', 'The show begins!')
    seq.forEach((b, i) => later(() => { setCur(i); SND[BAND[b].s](); say(BAND[b].ko + '!', BAND[b].en) }, 1200 + i * 1500))
    later(() => { setCur(-1); setParty((p) => p + 1); sfx.yay(); say('멋진 공연이었어! 순서를 바꿔서 또 해 볼까?', 'Great show!') }, 1200 + seq.length * 1500 + 300)
  }
  if (import.meta.env.DEV) (window as unknown as { band: unknown }).band = { seq, cur }
  return <Frame bg={bgStage} back={back}>
    <Confetti k={party} />
    <div className="lstage">{[0, 1, 2, 3].map((i) => <button key={i} type="button" className={`lspot ${seq[i] !== undefined ? 'on' : ''} ${cur === i ? 'act ' + BAND[seq[i]].move : ''}`} aria-label={seq[i] !== undefined ? NAME[BAND[seq[i]].s][0] + ' 내리기' : '빈 자리'} onClick={() => seq[i] !== undefined && remove(i)}>{seq[i] !== undefined && <img src={PIC[BAND[seq[i]].s]} alt="" draggable={false} />}</button>)}</div>
    <div className="lbrushes">{BAND.map((b, i) => <Btn key={b.s} label={NAME[b.s][0]} className="lbrush" onTap={() => add(i)}><img src={PIC[b.s]} alt="" draggable={false} /></Btn>)}</div>
    <Btn label="공연 시작" className={`go big lgo ${seq.length ? 'call' : ''}`} onTap={show}><svg viewBox="0 0 64 64"><path d="M22 14l28 18-28 18z" fill="#fff" /></svg></Btn>
  </Frame>
}
