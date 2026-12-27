// 마음 학교 둘째 묶음 (기획 J04·J05·J06)
//  작은 인형 병원: 놀란 인형 친구를 도와준다. 처음엔 어른 부르기·쿠션에서 쉬기·반창고 그림 가운데 무엇을 골라도 고마워한다.
//    다음엔 인형이 바라는 것을 말해 주고, 다른 것을 골라도 고마워하며 바라던 것도 알려 준다. 약·진료는 다루지 않는다. 끝엔 인형과 다시 논다.
//  편지를 쓰는 우체국: 받을 친구와 마음(고마워·놀러 와·괜찮아?)을 고르고 그림 붙임딱지를 붙여 우체통에 넣으면 친구가 답장한다.
//    편지는 묻지 않고 사진첩(그림)에 남는다. 밖으로 보내는 일은 없다.
//  나의 마을 그림책: 세 장마다 장소·주인공·일어난 일을 고르면 정해 둔 문장으로 읽어 준다. 장 차례를 바꿔 다시 읽는다. 정답이 없다.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Btn, Confetti, DragCard, NextIcon } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { keepPhoto } from '../core/store'
import bgRoom from '../english/scene/l5-room-bg.webp'
import bgPost from '../english/scene/l2-porch-bg.webp'
import bgBook from '../english/scene/l7-room-bg.webp'
import rabbitPic from '../english/word/rabbit.webp'
import catPic from '../english/word/cat.webp'
import duckPic from '../english/word/duck.webp'
import dogPic from '../english/word/dog.webp'
import girlHi from '../english/scene/friend-hello.webp'
import { ART, jo } from '../think/art'
import { Frame, snapSvg, useLater } from './kit'
import './lab2.css'

const hitAt = (e: { clientX: number; clientY: number }, sel: string) => { for (const dy of [0, 24, -24]) { const el = document.elementFromPoint(e.clientX, e.clientY + dy)?.closest(sel); if (el) return el } return null }

// ---------------------------------------------------------------- J04 작은 인형 병원
type Help = 'adult' | 'rest' | 'band' | 'hug' | 'blanket' | 'song'
const HELP: Record<Help, { ko: string; thanks: string; art: ReactNode }> = {
  adult: { ko: '어른 부르기', thanks: '어른이 와서 살펴봐 주니 마음이 놓여. 고마워!', art: <g><circle cx="32" cy="16" r="9" fill="#ffd6c2" /><path d="M18 56V36c0-8 6-12 14-12s14 4 14 12v20z" fill="#8fb9e0" /><path d="M46 20l8-8M50 26l8-2" stroke="#ffb02e" strokeWidth="3" strokeLinecap="round" /></g> },
  rest: { ko: '쿠션에서 쉬기', thanks: '푹신한 쿠션에서 쉬니까 괜찮아졌어. 고마워!', art: <g><rect x="8" y="28" width="48" height="24" rx="12" fill="#ffb3c4" /><path d="M14 34h36" stroke="#fff" strokeWidth="3" strokeDasharray="4 5" /></g> },
  band: { ko: '반창고 그림', thanks: '반창고 그림을 붙이니까 힘이 나. 고마워!', art: <g transform="rotate(-25 32 32)"><rect x="8" y="24" width="48" height="16" rx="8" fill="#ffd6a8" /><rect x="24" y="24" width="16" height="16" fill="#ffe8cc" /><circle cx="29" cy="30" r="1.5" fill="#e0b080" /><circle cx="35" cy="34" r="1.5" fill="#e0b080" /></g> },
  hug: { ko: '꼭 안아 주기', thanks: '꼭 안아 주니까 따뜻해. 고마워!', art: <path d="M32 54C14 42 6 32 6 22a13 13 0 0 1 26-5 13 13 0 0 1 26 5c0 10-8 20-26 32z" fill="#ff7b9c" /> },
  blanket: { ko: '담요 덮어 주기', thanks: '담요가 포근해. 고마워!', art: <g><path d="M6 24h52v26H6z" fill="#9edc8a" />{[14, 30, 46].map((x) => <circle key={x} cx={x} cy="37" r="4" fill="#fff" />)}</g> },
  song: { ko: '노래 불러 주기', thanks: '노래를 들으니 무섭지 않아. 고마워!', art: <path d="M22 14v30a8 8 0 1 1-4-7V20l26-6v24a8 8 0 1 1-4-7V8z" fill="#c9a2f0" /> },
}
/** 바라던 것과 다른 도움을 받았을 때 덧붙이는 말 */
const WANT: Partial<Record<Help, string>> = { hug: '그리고 꼭 안아 주는 것도 정말 좋아해.', blanket: '포근한 담요도 있으면 좋겠대.' }
const CASES: { doll: string; ko: string; story: string; want?: Help; opts: Help[]; en: string }[] = [
  { doll: rabbitPic, ko: '토끼 인형', story: '토끼 인형이 뛰다가 콩 넘어졌어. 깜짝 놀랐대. 어떻게 도와줄까?', opts: ['adult', 'rest', 'band'], en: 'Bunny fell down. How can we help?' },
  { doll: catPic, ko: '고양이 인형', story: '우르릉 천둥소리에 고양이 인형이 놀랐어. 고양이는 "누가 꼭 안아 주면 좋겠어" 한대.', want: 'hug', opts: ['blanket', 'hug', 'song'], en: 'Kitty is scared of thunder.' },
  { doll: duckPic, ko: '오리 인형', story: '오리 인형이 밤에 잠이 안 온대. "포근한 게 있으면 좋겠어" 한대.', want: 'blanket', opts: ['song', 'adult', 'blanket'], en: "Duckling can't sleep." },
]
export function Clinic({ back }: { back: () => void }) {
  const [c, setC] = useState(0), [given, setGiven] = useState<Help | null>(null), [play, setPlay] = useState(false), [party, setParty] = useState(0)
  const later = useLater(), C = CASES[c]
  useEffect(() => { later(() => say(CASES[0].story, CASES[0].en), 400) }, [])
  const give = (h: Help) => {
    if (given) return
    setGiven(h); sfx.hug(); setParty((p) => p + 1)
    const extra = C.want && C.want !== h ? ' ' + WANT[C.want] : ''
    later(() => say(`${C.ko}: ${HELP[h].thanks}${extra}`, 'Thank you!'), 600)
    later(() => { setPlay(true); sfx.boing(); say('이제 괜찮아! 같이 놀자!', "I'm okay now! Let's play!") }, 4200)
  }
  const next = () => { const n = (c + 1) % CASES.length; setC(n); setGiven(null); setPlay(false); sfx.pop(); later(() => say(CASES[n].story, CASES[n].en), 300) }
  if (import.meta.env.DEV) (window as unknown as { clinic: unknown }).clinic = { c, given, play }
  return <Frame bg={bgRoom} back={back} steps={CASES.length} at={c} className="lclinic">
    <Confetti k={party} />
    <div className="lbed" role="button" aria-label={C.ko}>
      <svg className="lcushion" viewBox="0 0 200 60" aria-hidden><rect x="4" y="8" width="192" height="48" rx="24" fill="#ffd1dc" /><path d="M20 22h160" stroke="#fff" strokeWidth="4" strokeDasharray="6 8" /></svg>
      <img className={`ldoll ${given ? 'ok' : 'oops'} ${play ? 'play' : ''}`} src={C.doll} alt="" draggable={false} />
      {!given && <svg className="lsurprise" viewBox="0 0 40 40" aria-hidden><path d="M20 4v20" stroke="#ffb02e" strokeWidth="6" strokeLinecap="round" /><circle cx="20" cy="33" r="4" fill="#ffb02e" /></svg>}
      {given && <svg className="lgiven" viewBox="0 0 64 64" aria-hidden>{HELP[given].art}</svg>}
      {given === 'adult' && <img className="ladult" src={girlHi} alt="" draggable={false} />}
      {play && <svg className="lball" viewBox="0 0 40 40" aria-hidden><circle cx="20" cy="20" r="16" fill="#ff9db5" /><path d="M4 20h32M20 4v32" stroke="#fff" strokeWidth="3" /></svg>}
    </div>
    {!given && <div className="tray lhelps">{C.opts.map((h) => <DragCard key={h} label={HELP[h].ko} art={<svg viewBox="0 0 64 64">{HELP[h].art}</svg>} onTap={() => give(h)} onDrop={(e) => { if (hitAt(e, '.lbed')) give(h); else say(`${C.ko}에게 가져가 줘!`, '') }} />)}</div>}
    {play && <Btn label="다음 친구" className="go big lgo" onTap={next}><NextIcon /></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- J05 편지를 쓰는 우체국
type Who = 'girl' | 'cat' | 'rabbit' | 'dog'
const WHO: Record<Who, { ko: string; pic: string }> = { girl: { ko: '공주 친구', pic: girlHi }, cat: { ko: '고양이', pic: catPic }, rabbit: { ko: '토끼', pic: rabbitPic }, dog: { ko: '강아지', pic: dogPic } }
type Kind = 'thanks' | 'invite' | 'cheer'
const KIND: Record<Kind, { ko: string; lines: [string, string]; reply: string; art: ReactNode; paper: string }> = {
  thanks: { ko: '고마워 편지', lines: ['고마워!', '같이 놀아 줘서 고마워!'], reply: '편지 받았어! 나도 정말 고마워. 마음이 따뜻해졌어.', art: <path d="M32 54C14 42 6 32 6 22a13 13 0 0 1 26-5 13 13 0 0 1 26 5c0 10-8 20-26 32z" fill="#ff7b9c" />, paper: '#fff0f3' },
  invite: { ko: '놀러 와 편지', lines: ['놀러 와!', '우리 집에 놀러 와!'], reply: '초대해 줘서 고마워! 꼭 놀러 갈게. 무엇을 하고 놀까?', art: <g><rect x="12" y="30" width="40" height="22" rx="4" fill="#ffd6a8" /><rect x="12" y="26" width="40" height="8" rx="4" fill="#ff9db5" /><path d="M32 26v-10" stroke="#ffd166" strokeWidth="4" /><circle cx="32" cy="12" r="4" fill="#ffb02e" /></g>, paper: '#fffbe8' },
  cheer: { ko: '괜찮아? 편지', lines: ['괜찮아?', '힘내! 내가 응원할게!'], reply: '걱정해 줘서 고마워. 네 편지 덕분에 힘이 났어!', art: <g>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="32" cy="18" rx="8" ry="11" fill="#ffd166" transform={`rotate(${a} 32 32)`} />)}<circle cx="32" cy="32" r="8" fill="#fff3b0" /></g>, paper: '#eefaf0' },
}
const STICK: { id: string; ko: string; art: ReactNode }[] = [
  { id: 'star', ko: '별', art: ART.star }, { id: 'flower', ko: '꽃', art: ART.flower }, { id: 'heart', ko: '하트', art: ART.heart }, { id: 'moon', ko: '달', art: ART.moon },
  { id: 'sun', ko: '해', art: <g><circle cx="50" cy="50" r="22" fill="#ffd84d" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M50 10v12" stroke="#ffb02e" strokeWidth="7" strokeLinecap="round" transform={`rotate(${a} 50 50)`} />)}</g> },
  { id: 'ball', ko: '공', art: <g><circle cx="50" cy="50" r="34" fill="#7cc6ff" /><path d="M16 50h68M50 16v68" stroke="#fff" strokeWidth="6" /></g> },
]
export function Letter({ back }: { back: () => void }) {
  const [n, setN] = useState(0), two = n > 0
  const [step, setStep] = useState<'who' | 'kind' | 'deco' | 'send' | 'reply'>('who'), [who, setWho] = useState<Who | null>(null), [kind, setKind] = useState<Kind | null>(null), [sticks, setSticks] = useState<string[]>([]), [line, setLine] = useState(0), [party, setParty] = useState(0), [saved, setSaved] = useState(0)
  const svg = useRef<SVGSVGElement>(null), later = useLater()
  useEffect(() => { later(() => say('편지를 써 보자! 누구에게 보낼까?', 'Who will you write to?'), 400) }, [])
  const max = two ? 2 : 1
  const stick = (id: string) => { if (sticks.includes(id)) { setSticks(sticks.filter((x) => x !== id)); sfx.pop(); return } const s = [...sticks, id].slice(-max); setSticks(s); sfx.put(); if (s.length === max) later(() => say('다 꾸몄으면 편지를 우체통에 넣어 줘!', 'Put it in the mailbox!'), 500) }
  const send = async () => {
    if (step !== 'deco' || !kind || !who) return
    setStep('send'); sfx.swish(); say('편지가 날아간다! 슝!', 'Off it goes!')
    if (svg.current) { const b = await snapSvg(svg.current, 900); if (b) { await keepPhoto('art', b); setSaved((x) => x + 1) } }
    later(() => { setStep('reply'); setParty((p) => p + 1); sfx.hi(); say(`${WHO[who].ko}의 답장: ${KIND[kind].reply}`, 'A reply came!') }, 2200)
  }
  const again = () => { setN((x) => x + 1); setStep('who'); setWho(null); setKind(null); setSticks([]); setLine(0); sfx.pop(); say('또 편지를 써 볼까? 이번엔 붙임딱지를 두 개 붙이고 하고 싶은 말도 골라 봐.', 'Write another letter!') }
  if (import.meta.env.DEV) (window as unknown as { letter: unknown }).letter = { step, who, kind, sticks, line, saved, two }
  const K = kind ? KIND[kind] : null
  return <Frame bg={bgPost} back={back} className="lletter">
    <Confetti k={party} />
    {(step === 'deco' || step === 'send') && K && who && <svg ref={svg} className={`lpaper ${step === 'send' ? 'fly' : ''}`} viewBox="0 0 300 200" aria-label="편지">
      <rect width="300" height="200" rx="18" fill={K.paper} /><rect x="8" y="8" width="284" height="184" rx="14" fill="none" stroke="#f3dcae" strokeWidth="4" strokeDasharray="8 8" />
      <g transform="translate(16 14) scale(.7)">{K.art}</g><g transform="translate(240 14) scale(.7)">{K.art}</g>
      <text x="150" y="76" fontSize={two && line ? 20 : 34} textAnchor="middle" fill="#8a5a4a" fontWeight="bold" fontFamily="sans-serif">{K.lines[two ? line : 0]}</text>
      {sticks.map((id, i) => <g key={id} transform={`translate(${sticks.length === 1 ? 110 : 60 + i * 110} 92) scale(.8)`}>{STICK.find((s) => s.id === id)!.art}</g>)}
    </svg>}
    {step === 'reply' && who && <div className="lreply"><img src={WHO[who].pic} alt="" draggable={false} /><svg viewBox="0 0 64 64" className="lenv"><rect x="6" y="16" width="52" height="34" rx="6" fill="#fff" stroke="#ff9db5" strokeWidth="3" /><path d="M6 18l26 18 26-18" fill="none" stroke="#ff9db5" strokeWidth="3" /><path d="M32 40c-6-4-8-7-8-9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 2-2 5-8 9z" fill="#ff7b9c" /></svg></div>}
    {step === 'who' && <div className="lpickrow">{(Object.keys(WHO) as Who[]).map((w) => <Btn key={w} label={WHO[w].ko + '에게'} className="lpk" onTap={() => { setWho(w); setStep('kind'); sfx.pop(); say(`${WHO[w].ko}에게! 어떤 마음을 보낼까?`, 'What will you say?') }}><img src={WHO[w].pic} alt="" draggable={false} /></Btn>)}</div>}
    {step === 'kind' && <div className="lpickrow">{(Object.keys(KIND) as Kind[]).map((k) => <Btn key={k} label={KIND[k].ko} className="lpk" onTap={() => { setKind(k); setStep('deco'); sfx.pop(); say(`${KIND[k].lines[0]} 편지! 그림 붙임딱지를 ${two ? '두 개' : '하나'} 붙여 줘.`, 'Add a sticker!') }}><svg viewBox="0 0 64 64">{KIND[k].art}</svg></Btn>)}</div>}
    {step === 'deco' && <div className="lpickrow">{STICK.map((s) => <Btn key={s.id} label={s.ko + ' 붙임딱지'} on={sticks.includes(s.id)} className="lpk" onTap={() => stick(s.id)}><svg viewBox="0 0 100 100">{s.art}</svg></Btn>)}</div>}
    {step === 'deco' && two && K && <div className="llines">{K.lines.map((l, i) => <Btn key={i} label={l} on={line === i} className="lline" onTap={() => { setLine(i); sfx.pop(); say(l, '') }}><svg viewBox="0 0 64 64">{i ? <g><rect x="8" y="16" width="48" height="8" rx="4" fill="#c9a27a" /><rect x="8" y="30" width="48" height="8" rx="4" fill="#c9a27a" /><rect x="8" y="44" width="30" height="8" rx="4" fill="#c9a27a" /></g> : <rect x="8" y="28" width="48" height="10" rx="5" fill="#c9a27a" />}</svg></Btn>)}</div>}
    {step === 'deco' && sticks.length > 0 && <Btn label="우체통에 넣기" className="go big lgo call lmailbox" onTap={send}><svg viewBox="0 0 64 64"><rect x="14" y="14" width="36" height="34" rx="14" fill="#ff7b9c" /><rect x="22" y="24" width="20" height="5" rx="2.5" fill="#fff" /><path d="M32 48v12" stroke="#c9915a" strokeWidth="5" /></svg></Btn>}
    {step === 'reply' && <Btn label="또 쓰기" className="go big lgo" onTap={again}><NextIcon /></Btn>}
  </Frame>
}

// ---------------------------------------------------------------- J06 나의 마을 그림책
type Place = 'home' | 'garden' | 'sea' | 'forest'
const PLACE: Record<Place, { ko: string; sky: string; ground: string; art: ReactNode }> = {
  home: { ko: '집', sky: '#fff3e0', ground: '#e8c9a0', art: <g><rect x="30" y="40" width="40" height="34" fill="#fffaf0" /><path d="M24 42l26-20 26 20z" fill="#ff8fa8" /><rect x="44" y="56" width="12" height="18" fill="#d9a46a" /></g> },
  garden: { ko: '정원', sky: '#e6f6ff', ground: '#a9dc8e', art: <g>{[24, 44, 64, 80].map((x, i) => <g key={x}><path d={`M${x} 74V58`} stroke="#5aa04a" strokeWidth="3" /><circle cx={x} cy="54" r="7" fill={['#ff8fb1', '#ffd166', '#c9a2f0', '#ffa36b'][i]} /></g>)}</g> },
  sea: { ko: '바다', sky: '#dff4ff', ground: '#7cc6ff', art: <g><path d="M10 60q10-6 20 0t20 0 20 0 20 0" stroke="#fff" strokeWidth="4" fill="none" /><path d="M60 50h24l-4 6H64z" fill="#ff8fb1" /><path d="M72 48V34l8 12z" fill="#fff" /></g> },
  forest: { ko: '숲', sky: '#eef8e6', ground: '#8fcf7a', art: <g>{[22, 50, 78].map((x) => <g key={x}><path d={`M${x} 76V62`} stroke="#8a6a50" strokeWidth="5" /><path d={`M${x - 14} 64L${x} 34l14 30z`} fill="#5aa04a" /></g>)}</g> },
}
type Hero = 'rabbit' | 'cat' | 'duck' | 'girl'
const HERO: Record<Hero, { ko: string; pic: string }> = { rabbit: { ko: '토끼', pic: rabbitPic }, cat: { ko: '고양이', pic: catPic }, duck: { ko: '오리', pic: duckPic }, girl: { ko: '공주 친구', pic: girlHi } }
type Ev = 'find' | 'meet' | 'play' | 'sleep'
const EV: Record<Ev, { ko: string; line: string; art: ReactNode }> = {
  find: { ko: '찾았어요', line: '반짝이는 보물을 찾았어요', art: <g><path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill="#ffd166" /></g> },
  meet: { ko: '만났어요', line: '새 친구를 만났어요', art: <g><circle cx="22" cy="24" r="10" fill="#ffd6c2" /><circle cx="42" cy="24" r="10" fill="#ffe0b0" /><path d="M10 54c0-10 6-16 12-16s12 6 12 16zM30 54c0-10 6-16 12-16s12 6 12 16z" fill="#ff9db5" /></g> },
  play: { ko: '놀았어요', line: '하하호호 신나게 놀았어요', art: <g><circle cx="32" cy="32" r="20" fill="#7cc6ff" /><path d="M12 32h40M32 12v40" stroke="#fff" strokeWidth="4" /></g> },
  sleep: { ko: '잤어요', line: '새근새근 잠이 들었어요', art: <g><path d="M40 10a20 20 0 1 0 14 32 16 16 0 0 1-14-32z" fill="#c9a2f0" /><text x="8" y="22" fontSize="14" fill="#8fb9e0" fontWeight="bold">z</text></g> },
}
type Page = { place: Place; hero: Hero; ev: Ev }
const START: Page[] = [{ place: 'home', hero: 'rabbit', ev: 'meet' }, { place: 'garden', hero: 'rabbit', ev: 'play' }, { place: 'home', hero: 'rabbit', ev: 'sleep' }]
export function Book({ back }: { back: () => void }) {
  const [pages, setPages] = useState<Page[]>(START), [at, setAt] = useState(0), [tab, setTab] = useState<'place' | 'hero' | 'ev'>('place'), [reading, setReading] = useState(-1), [reads, setReads] = useState(0), [party, setParty] = useState(0)
  const later = useLater(), P = pages[at]
  useEffect(() => { later(() => say('나만의 마을 그림책을 만들자! 장마다 어디에서, 누가, 무슨 일이 있었는지 골라 봐.', "Let's make a picture book!"), 400) }, [])
  const line = (p: Page, i: number) => `${i === 0 ? '어느 날, ' : i === pages.length - 1 ? '그리고 ' : ''}${jo(HERO[p.hero].ko, '은', '는')} ${PLACE[p.place].ko}에서 ${EV[p.ev].line}.`
  const set = (patch: Partial<Page>) => { setPages((ps) => ps.map((p, i) => (i === at ? { ...p, ...patch } : p))); sfx.pop() }
  const move = (d: number) => { const j = at + d; if (j < 0 || j >= pages.length) return; setPages((ps) => { const q = [...ps]; [q[at], q[j]] = [q[j], q[at]]; return q }); setAt(j); sfx.swish(); say('장 차례를 바꿨어!', 'Moved the page!') }
  const read = () => {
    sfx.twinkle(); setReads((r) => r + 1)
    pages.forEach((p, i) => later(() => { setReading(i); setAt(i); say(line(p, i), '') }, 300 + i * 4200))
    later(() => { setReading(-1); setParty((x) => x + 1); sfx.yay(); say('끝! 멋진 이야기야. 장 차례를 바꾸면 이야기가 달라져. 다시 만들어 볼까?', 'The end!') }, 300 + pages.length * 4200)
  }
  if (import.meta.env.DEV) (window as unknown as { book: unknown }).book = { pages, at, reading, reads, tab }
  return <Frame bg={bgBook} back={back} className="lbook">
    <Confetti k={party} />
    <div className="lpages">{pages.map((p, i) => <button key={i} type="button" className={`lpage ${at === i ? 'on' : ''} ${reading === i ? 'read' : ''}`} aria-label={`${i + 1}번째 장`} onClick={() => { if (reading < 0) { setAt(i); sfx.pop(); say(line(p, i), '') } }}>
      <svg viewBox="0 0 100 80"><rect width="100" height="80" fill={PLACE[p.place].sky} /><rect y="62" width="100" height="18" fill={PLACE[p.place].ground} />{PLACE[p.place].art}<g transform="translate(70 4) scale(.4)">{EV[p.ev].art}</g></svg>
      <img src={HERO[p.hero].pic} alt="" draggable={false} />
      <b>{i + 1}</b>
    </button>)}</div>
    {reading < 0 && <>
      <div className="lbooktabs">{(['place', 'hero', 'ev'] as const).map((t) => <Btn key={t} label={{ place: '장소 고르기', hero: '주인공 고르기', ev: '일어난 일 고르기' }[t]} on={tab === t} className="lbtab" onTap={() => { setTab(t); sfx.pick() }}><svg viewBox="0 0 64 64">{t === 'place' ? PLACE.home.art : t === 'hero' ? <g><circle cx="32" cy="24" r="12" fill="#ffd6c2" /><path d="M14 58c0-14 8-22 18-22s18 8 18 22z" fill="#ff9db5" /></g> : EV.find.art}</svg></Btn>)}</div>
      <div className="lpickrow">
        {tab === 'place' && (Object.keys(PLACE) as Place[]).map((k) => <Btn key={k} label={PLACE[k].ko} on={P.place === k} className="lpk" onTap={() => set({ place: k })}><svg viewBox="0 0 100 80"><rect width="100" height="80" fill={PLACE[k].sky} /><rect y="62" width="100" height="18" fill={PLACE[k].ground} />{PLACE[k].art}</svg></Btn>)}
        {tab === 'hero' && (Object.keys(HERO) as Hero[]).map((k) => <Btn key={k} label={HERO[k].ko} on={P.hero === k} className="lpk" onTap={() => set({ hero: k })}><img src={HERO[k].pic} alt="" draggable={false} /></Btn>)}
        {tab === 'ev' && (Object.keys(EV) as Ev[]).map((k) => <Btn key={k} label={EV[k].ko} on={P.ev === k} className="lpk" onTap={() => set({ ev: k })}><svg viewBox="0 0 64 64">{EV[k].art}</svg></Btn>)}
      </div>
      <div className="lside">
        <Btn label="앞으로 옮기기" onTap={() => move(-1)}><svg viewBox="0 0 64 64"><path d="M38 14 20 32l18 18" fill="none" stroke="#8fb9e0" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></svg></Btn>
        <Btn label="뒤로 옮기기" onTap={() => move(1)}><svg viewBox="0 0 64 64"><path d="m26 14 18 18-18 18" fill="none" stroke="#8fb9e0" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></svg></Btn>
      </div>
      <Btn label="읽어 주기" className="go big lgo call" onTap={read}><svg viewBox="0 0 64 64"><path d="M8 16h22v34H8zM34 16h22v34H34z" fill="#fff" /><path d="M30 16h4v34h-4z" fill="#ffd166" /></svg></Btn>
    </>}
  </Frame>
}

export const ClinicIcon = () => <svg viewBox="0 0 100 100"><rect x="10" y="60" width="80" height="26" rx="13" fill="#ffd1dc" /><circle cx="50" cy="44" r="20" fill="#d9a46a" /><circle cx="36" cy="28" r="8" fill="#c9915a" /><circle cx="64" cy="28" r="8" fill="#c9915a" /><g transform="rotate(-25 50 50)"><rect x="34" y="44" width="32" height="10" rx="5" fill="#ffd6a8" /></g><path d="M80 20c-6-4-8-7-8-9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 2-2 5-8 9z" fill="#ff7b9c" /></svg>
export const LetterIcon = () => <svg viewBox="0 0 100 100"><rect x="10" y="26" width="58" height="42" rx="8" fill="#fff" stroke="#ff9db5" strokeWidth="4" /><path d="M10 28l29 20 29-20" fill="none" stroke="#ff9db5" strokeWidth="4" /><rect x="66" y="40" width="26" height="30" rx="10" fill="#ff7b9c" /><path d="M79 70v18" stroke="#c9915a" strokeWidth="5" /><path d="M39 60c-5-3-7-6-7-8a3.500 3.500 0 0 1 7-1 3.500 3.500 0 0 1 7 1c0 2-2 5-7 8z" fill="#ff7b9c" /></svg>
export const BookIcon = () => <svg viewBox="0 0 100 100"><path d="M10 22h38v58H10z" fill="#bfe6ff" /><path d="M52 22h38v58H52z" fill="#fff3e0" /><path d="M48 22h4v58h-4z" fill="#ffd166" /><rect x="10" y="64" width="38" height="16" fill="#a9dc8e" /><path d="M60 60l12-12 12 12z" fill="#ff8fa8" /><circle cx="28" cy="50" r="8" fill="#ffd6c2" /></svg>
