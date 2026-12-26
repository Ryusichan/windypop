// 펫 친구의 마음 읽기 (동물 방 '놀아 주기', 기획 D06): 동물 친구에게 일이 생긴다 → 몸짓을 보고 마음을 짐작한다 → 도와줄 방법 셋 가운데 하나를 고른다 → 친구가 어떻게 달라지는지 본다.
// 세 장면은 정해진 차례다: 잔치의 풍선이 펑(깜짝 놀람) → 블록 탑이 와르르(속상함) → 처음 보는 친구(쑥스러움).
// 어느 방법이든 좋은 방법이다: 좋고 나쁨·점수 없이 친구가 그 방법에 맞게 편해진다. 다른 방법도 몇 번이든 해 볼 수 있다.
// '함께 있어 주기'는 손가락으로 친구를 살살 문지른다 (톡톡 눌러도 된다). 사진기를 누르면 그 장면이 사진첩(동물)에 '마음 그림책' 한 장으로 남는다 (묻지 않는다).
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Btn, CameraIcon, CheckIcon, Confetti, NextIcon, RoomBar } from '../core/ui'
import { named, say } from '../core/voice'
import { sfx } from '../core/sfx'
import { award, keepPhoto, useGame } from '../core/store'
import { art, blink } from '../english/kit'
import { wall } from '../english/look3'
import { boardShot } from '../english/snap'
import { KINDS } from './PetModel'
import '../english/days.css' // 눈 깜박이는 동물 그림(sblink)
import './mind.css'

type Way = 'rest' | 'pat' | 'friend' | 'build' | 'hello' | 'ball'
type Look = 'startle' | 'sad' | 'hide' | 'calm' | 'sleep' | 'near' | 'play'
/** 고르는 방법의 그림 (글자 없이) */
const HAND = <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 86c-8-6-14-18-14-30V38c0-4 6-5 7 0l2 12V24c0-5 7-5 7 0v22V18c0-5 8-5 8 0v28V22c0-5 8-5 8 0v26-14c0-5 7-5 7 0v26c0 14-6 22-14 28z" fill="#ffd9bf" stroke="#f0b892" strokeWidth="3" strokeLinejoin="round" /><path d="M76 34c-5-4-9-6-9-10a4.5 4.5 0 0 1 9-2 4.5 4.5 0 0 1 9 2c0 4-4 6-9 10z" fill="#ff7fa2" /></svg>
const BLOCKS = <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="22" y="62" width="26" height="24" rx="4" fill="#9fd6f7" /><rect x="52" y="62" width="26" height="24" rx="4" fill="#ffb3c7" /><rect x="36" y="36" width="28" height="24" rx="4" fill="#ffe08a" /><path d="M50 10l16 24H34z" fill="#a8e0bb" /></svg>
/** 블록 탑: 선 것(네 층)과 무너진 것(바닥에 흩어짐) */
const TOWER_UP = <svg viewBox="0 0 100 160" aria-hidden="true"><rect x="22" y="124" width="56" height="34" rx="5" fill="#9fd6f7" /><rect x="28" y="90" width="44" height="34" rx="5" fill="#ffb3c7" /><rect x="32" y="58" width="36" height="32" rx="5" fill="#ffe08a" /><path d="M50 18l22 40H28z" fill="#a8e0bb" /></svg>
const TOWER_DOWN = <svg viewBox="0 0 100 160" aria-hidden="true"><rect x="2" y="126" width="40" height="30" rx="5" fill="#9fd6f7" transform="rotate(-8 22 141)" /><rect x="52" y="128" width="34" height="28" rx="5" fill="#ffb3c7" transform="rotate(14 69 142)" /><rect x="34" y="138" width="28" height="20" rx="5" fill="#ffe08a" transform="rotate(-20 48 148)" /><path d="M82 158l16-26 8 30z" fill="#a8e0bb" /></svg>
const WAY: Record<Way, { ko: string; pic: () => ReactNode }> = {
  rest: { ko: '조용한 곳에서 쉬기', pic: () => art('l2-bed') },
  pat: { ko: '옆에서 쓰다듬어 주기', pic: () => HAND },
  friend: { ko: '친구 부르기', pic: () => art('l2-friend') },
  build: { ko: '같이 다시 쌓기', pic: () => BLOCKS },
  hello: { ko: '같이 손 흔들기', pic: () => art('l2-friend-wave') },
  ball: { ko: '공 굴려 주기', pic: () => art('picnic-ball') },
}
/** 장면: 처음 몸짓, 짐작하는 말, 고를 방법 셋, 방법마다 친구가 달라지는 모습과 말 ({n}은 친구 이름) */
const SCENES: { k: 'loud' | 'sad' | 'shy'; look: Look; tell: string; en: string; ways: Way[]; after: Partial<Record<Way, [Look, string]>> }[] = [
  {
    k: 'loud', look: 'startle', ways: ['rest', 'pat', 'friend'], en: 'Pop! Are you okay?',
    tell: '잔치다! 그런데 풍선이 펑! {n} 깜짝 놀랐나 봐. 몸이 바들바들 떨려. 어떻게 도와줄까?',
    after: { rest: ['sleep', '조용한 침대에 오니 마음이 편해졌대. 새근새근.'], pat: ['calm', '옆에서 살살 쓰다듬어 주니 이제 무섭지 않대. 고마워!'], friend: ['near', '친구가 와서 괜찮다고 말해 줬어. 이제 같이 잔치하재!'] },
  },
  {
    k: 'sad', look: 'sad', ways: ['build', 'pat', 'rest'], en: 'Oh no! Let me help.',
    tell: '어? {n} 쌓던 블록 탑이 와르르 무너졌어. 고개를 푹 숙였네. 어떻게 도와줄까?',
    after: { build: ['play', '같이 다시 쌓으니 아까보다 더 높아졌어! 기분이 좋아졌대.'], pat: ['calm', '꼭 안아 주듯 쓰다듬으니 속상한 마음이 작아졌대.'], rest: ['sleep', '잠깐 쉬니 마음이 차분해졌대. 이따 다시 쌓자!'] },
  },
  {
    k: 'shy', look: 'hide', ways: ['pat', 'hello', 'ball'], en: 'Hello, new friend!',
    tell: '처음 보는 친구가 놀러 왔어. {n} 침대 뒤에 쏙 숨었네. 어떻게 도와줄까?',
    after: { pat: ['calm', '옆에서 천천히 기다려 주니 용기가 났대. 살금살금 나왔어!'], hello: ['near', '같이 손을 흔들었더니 친구가 됐어! 안녕!'], ball: ['near', '공을 데굴데굴 굴려 주니 같이 놀고 싶어졌대.'] },
  },
]
/** 동물 친구 종류 → 깜박이는 그림 (그림이 있는 넷 가운데 가까운 것) */
const sprite = (id: string) => { const k = KINDS[id]; return k?.cat ? 'cat' : k?.ear === 'bunny' || k?.ear === 'lop' ? 'rabbit' : 'dog' }
/** 친구가 서는 자리 (4:3 판의 퍼센트. 바닥은 세로 65% 아래) */
const SPOT: Record<Look, [number, number]> = { startle: [50, 76], sad: [46, 77], hide: [27, 70], calm: [48, 76], sleep: [21, 63], near: [62, 76], play: [46, 77] }

export default function Mind({ back }: { back: () => void }) {
  const pet = useGame((g) => g.s.pets.find((p) => p.id === g.s.pet) ?? g.s.pets[0]), nm = pet ? named(pet.name) + '가' : '동물 친구가'
  const kind = sprite(pet?.id ?? 'choco'), call = (t: string) => t.replace('{n}', nm)
  const [n, setN] = useState(0), [look, setLook] = useState<Look>(SCENES[0].look), [way, setWay] = useState<Way | null>(null), [rub, setRub] = useState(0), [busy, setBusy] = useState(true)
  const [tried, setTried] = useState<Way[]>([]), [pages, setPages] = useState<string[]>([]), [flash, setFlash] = useState(0), [yay, setYay] = useState(0), [pop, setPop] = useState(false)
  const timers = useRef<number[]>([]), lay = useRef<HTMLDivElement>(null), last = useRef<[number, number] | null>(null)
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const done = n >= SCENES.length, sc = SCENES[Math.min(n, SCENES.length - 1)]
  /** 장면을 연다: 처음엔 잔잔하다가 일이 생긴다 */
  useEffect(() => {
    if (done) { award('friend'); setYay((y) => y + 1); sfx.yay(); say('세 가지 마음을 다 만나 봤어! 마음을 알아주니 친구가 정말 좋아했어.', 'You are a kind friend!'); return }
    setWay(null); setTried([]); setRub(0); setBusy(true); setPop(false); setLook('calm')
    later(() => {
      if (sc.k === 'loud') { setPop(true); sfx.pop() } else if (sc.k === 'sad') sfx.boing()
      setLook(sc.look); say(call(sc.tell), sc.en)
    }, 900)
    later(() => setBusy(false), 2200)
  }, [n])

  /** 방법을 골랐다. '쓰다듬기'는 문질러야 끝나고, 나머지는 바로 친구가 달라진다 */
  const choose = (w: Way) => {
    if (busy || done) return
    sfx.pop(); setWay(w); setRub(0)
    if (w === 'pat') { setLook(sc.look); return say('친구를 손가락으로 살살 쓰다듬어 줘.', 'Pat, pat.') }
    finish(w)
  }
  const finish = (w: Way) => {
    const [l, line] = sc.after[w]!
    setBusy(true); setLook(l); sfx.twinkle(); setTried((t) => (t.includes(w) ? t : [...t, w]))
    say(line, 'Feeling better!')
    later(() => { setBusy(false); say('다른 방법도 해 볼까? 그림책에 남기려면 사진기를 눌러.', 'Try another way?') }, 3600)
  }
  /** 쓰다듬기: 문지른 만큼 마음이 풀린다. 톡 눌러도 조금씩 */
  const stroke = (d: number) => {
    if (way !== 'pat' || busy || look !== sc.look) return
    const r = rub + d
    if (r >= 1) { setRub(0); finish('pat') } else { setRub(r); if (Math.floor(r * 4) > Math.floor(rub * 4)) sfx.tap() }
  }
  const again = () => { if (busy) return; sfx.tap(); setWay(null); setRub(0); setLook(sc.look); say('어떻게 도와줄까?', 'How can we help?') }
  const snap = async () => {
    if (!lay.current || busy) return
    const b = await boardShot(lay.current); if (!b) return
    sfx.snap(); setFlash((x) => x + 1); await keepPhoto('pet', b, 'mind'); setPages((p) => [...p, URL.createObjectURL(b)])
    say('찰칵! 마음 그림책에 한 장 넣어 둘게.', 'Say cheese!'); award('photo')
  }
  if (import.meta.env.DEV) (window as unknown as { mind: unknown }).mind = { n, look, way, rub, busy, tried, pages: pages.length, kind, scene: sc.k }

  const showFriend = !done && ((sc.k === 'shy') || (way === 'friend' && look === 'near')), wave = sc.k === 'shy' && look === 'near'
  // 블록 탑: 처음엔 서 있다가 무너지고, '같이 다시 쌓기'면 다시 선다
  const tower = sc.k === 'sad' ? (look === 'play' || (busy && look === 'calm' && !tried.length && !way) ? 'up' : 'down') : null
  const petEl = !done && <div key="pet" className={`mpet ${look} ${way === 'pat' && look === sc.look ? 'rubme' : ''}`} style={{ left: SPOT[look][0] + '%', top: SPOT[look][1] + '%' }} aria-label={`${pet?.name ?? '동물 친구'} 쓰다듬기`} role="button" tabIndex={0}
    onPointerDown={(e) => { last.current = [e.clientX, e.clientY]; stroke(0.2) }}
    onPointerMove={(e) => { if (!last.current) return; const d = Math.hypot(e.clientX - last.current[0], e.clientY - last.current[1]); last.current = [e.clientX, e.clientY]; stroke(d / 900) }}
    onPointerUp={() => { last.current = null }} onPointerLeave={() => { last.current = null }}>
    {blink(kind)}{(look === 'startle' || look === 'sad' || look === 'hide') && <i className="mcue" />}{way === 'pat' && rub > 0 && <b className="mfill" style={{ ['--p' as string]: rub }} />}</div>
  const bed = <div key="bed" className="mbed">{art('l2-bed')}</div>
  return <div className="room full mindroom">
    <RoomBar back={back}>
      {!done && way && !busy && <Btn label="다른 방법" onTap={again}>{HAND}</Btn>}
      {!done && tried.length > 0 && !busy && <Btn label="마음 그림책에 남기기" className="snap" onTap={snap}><CameraIcon /></Btn>}
      {!done && tried.length > 0 && !busy && <Btn label="다음 장면" className="go call" onTap={() => { sfx.pop(); setN((x) => x + 1) }}><NextIcon /></Btn>}
      {done && <Btn label="다 놀았어요" className="go call" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>}
    </RoomBar>
    <div className="mbox"><div className="mlay" ref={lay}>{wall('l2-home-bg', '#fdeee4', '#f3d9c0')}
      {/* 숨을 때는 친구가 침대 뒤, 잘 때는 침대 위 (사진도 이 차례로 찍힌다) */}
      {look === 'hide' ? [petEl, bed] : [bed, petEl]}
      {!done && sc.k === 'loud' && <div className="mtable">{art('l2-table')}<span className="mballoon a">{art('l2-balloon')}</span>{!pop && <span className="mballoon b">{art('l2-balloon')}</span>}{pop && <b className="mpop" />}<span className="mgift">{art('gift')}</span></div>}
      {tower && <div className={`mtower ${tower}`}>{tower === 'up' ? TOWER_UP : TOWER_DOWN}</div>}
      {showFriend && <div className={`mfriend ${sc.k === 'shy' ? '' : 'come'}`}>{art(wave || way === 'friend' ? 'l2-friend-wave' : 'l2-friend')}</div>}
      {!done && way === 'ball' && look === 'near' && <div className="mball">{art('picnic-ball')}</div>}
      {done && <div className="mend">{blink(kind)}</div>}
    </div></div>
    {/* 고르는 방법 셋 (그림 단추) */}
    {!done && !way && !busy && <div className="mways">{sc.ways.map((w) => <button key={w} type="button" className={`card mway ${tried.includes(w) ? 'tried' : ''}`} aria-label={WAY[w].ko} onClick={() => choose(w)}>{WAY[w].pic()}</button>)}</div>}
    {/* 이번에 남긴 그림책 장 */}
    {pages.length > 0 && <div className="mbook">{pages.map((u, i) => <img key={i} src={u} alt={`마음 그림책 ${i + 1}쪽`} />)}</div>}
    {flash > 0 && <div key={flash} className="flash" />}
    <Confetti k={yay} />
  </div>
}

/** 놀이 고르기 단추 그림: 하트를 안은 동물 얼굴 */
export const MindIcon = () => <svg viewBox="0 0 64 64"><circle cx="32" cy="30" r="18" fill="#f3c79c" /><path d="M16 22c-6-8-2-14 4-10l6 6zM48 22c6-8 2-14-4-10l-6 6z" fill="#d9a070" /><circle cx="25" cy="28" r="2.6" fill="#4a3430" /><circle cx="39" cy="28" r="2.6" fill="#4a3430" /><path d="M28 36c2 2 6 2 8 0" stroke="#4a3430" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M32 58c-7-5-12-8-12-13a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 5-5 8-12 13z" fill="#ff7fa2" /></svg>
