// 생각 놀이터 F05: 우체부의 지도 (길 잇기).
// 왼쪽 우체통에서 오른쪽 친구 집까지 길 조각을 톡톡 눌러 돌린다. 우체통에서 이어진 길은 반짝이고, 집까지 이어지면 편지가 길을 따라 간다.
// 틀림이 없다: 아무 조각이나 몇 번이든 돌릴 수 있고, 이어진 만큼 반짝여서 어디까지 왔는지 보인다. 나무 칸은 지나갈 수 없다.
// 차례(무작위 없음): 3×3 곧은 길 → 3×3 굽은 길 → 4×4 나무 비켜 가기.
import { useEffect, useRef, useState } from 'react'
import { Btn, Confetti, NextIcon, RoomBar } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import bg from '../english/scene/l2-yard-bg.webp'
import friend from '../english/scene/l2-friend-wave.webp'

type Kind = 'I' | 'L' | 'G' | 'T' // 곧은 길, 굽은 길, 풀밭, 나무
const BASE: Record<'I' | 'L', number[]> = { I: [1, 3], L: [0, 1] } // 0 위, 1 오른쪽, 2 아래, 3 왼쪽
type Map = { n: number; from: number; to: number; cells: [Kind, number][] } // cells: 줄마다 왼쪽부터 [모양, 처음 돌린 횟수]
const MAPS: Map[] = [
  { n: 3, from: 1, to: 1, cells: [['G', 0], ['G', 0], ['G', 0], ['I', 0], ['I', 1], ['I', 0], ['G', 0], ['G', 0], ['G', 0]] },
  { n: 3, from: 0, to: 2, cells: [['L', 0], ['G', 0], ['G', 0], ['I', 0], ['G', 0], ['G', 0], ['L', 2], ['I', 1], ['I', 0]] },
  { n: 4, from: 1, to: 2, cells: [['G', 0], ['G', 0], ['I', 0], ['G', 0], ['I', 1], ['L', 1], ['T', 0], ['G', 0], ['G', 0], ['L', 2], ['I', 0], ['I', 1], ['G', 0], ['L', 0], ['G', 0], ['G', 0]] },
]
const conns = (k: Kind, r: number) => (k === 'I' || k === 'L' ? BASE[k].map((d) => (d + r) % 4) : [])
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1]
/** 우체통에서 길을 따라 가 본다: 지난 칸들과, 집까지 닿았는지 */
function walk(m: Map, rot: number[]) {
  const seen: number[] = []; let r = m.from, c = 0, enter = 3
  for (let step = 0; step < m.n * m.n + 1; step++) {
    if (r < 0 || c < 0 || r >= m.n || c >= m.n) return { seen, ok: false }
    const i = r * m.n + c, cs = conns(m.cells[i][0], rot[i])
    if (!cs.includes(enter) || seen.includes(i)) return { seen, ok: false }
    seen.push(i)
    const out = cs.find((d) => d !== enter)!
    if (c === m.n - 1 && r === m.to && out === 1) return { seen, ok: true }
    r += DR[out]; c += DC[out]; enter = (out + 2) % 4
  }
  return { seen, ok: false }
}

export default function Post({ back }: { back: () => void }) {
  const [lv, setLv] = useState(0)
  return <Play key={lv} lv={lv} setLv={setLv} back={back} />
}
// 판 하나 (판이 바뀌면 새로 만든다: 앞 판의 상태가 한 번이라도 남지 않게)
function Play({ lv, setLv, back }: { lv: number; setLv: (f: (x: number) => number) => void; back: () => void }) {
  const M = MAPS[lv]
  const [rot, setRot] = useState<number[]>(() => M.cells.map(([, r]) => r)), [mail, setMail] = useState(-1), [done, setDone] = useState(false), [party, setParty] = useState(0)
  const timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    setRot(MAPS[lv].cells.map(([, r]) => r)); setMail(-1); setDone(false)
    later(() => say(lv === 0 ? '친구에게 편지를 보내자! 길 조각을 톡 눌러 돌려서 집까지 길을 이어 줘.' : lv === 2 ? '나무는 지나갈 수 없어! 돌아가는 길을 만들어 볼까?' : '길을 이어 줘!', 'Connect the road to the house!'), 400)
  }, [lv])
  const { seen, ok } = walk(M, rot)
  const turn = (i: number) => {
    if (done || mail >= 0) return
    const k = M.cells[i][0]; if (k !== 'I' && k !== 'L') return
    const next = rot.map((x, j) => (j === i ? x + 1 : x)); setRot(next); sfx.tap()
    const w = walk(M, next)
    if (!w.ok) return
    // 이어졌다: 편지가 길을 따라 간다
    later(() => { sfx.whee(); say('길이 이어졌어! 편지 출발!', 'The road is ready! Off goes the letter!') }, 400)
    w.seen.forEach((_, s) => later(() => { setMail(s); sfx.step() }, 900 + s * 480))
    later(() => { setMail(99); setDone(true); setParty((p) => p + 1); sfx.yay(); say('편지 왔어요! 친구가 고맙대!', 'You have mail! Thank you!') }, 900 + w.seen.length * 480 + 200)
  }
  const at = mail >= 0 && mail < 99 ? walk(M, rot).seen[mail] : -1
  const pos = mail === 99 ? [M.to, M.n] : at >= 0 ? [Math.floor(at / M.n), at % M.n] : [M.from, -1]
  if (import.meta.env.DEV) (window as unknown as { post: unknown }).post = { lv, rot, ok, done, seen: seen.length }

  return <>
    <img className="tbg" src={bg} alt="" draggable={false} />
    <Confetti k={party} />
    <RoomBar back={back}><div className="prog" aria-label={`지도 ${lv + 1}`}>{MAPS.map((_, i) => <i key={i} className={i < lv ? 'ok' : i === lv ? 'now' : ''} />)}</div></RoomBar>
    <div className="pmap" style={{ ['--n' as string]: M.n }}>
      <div className="pbox" style={{ ['--r' as string]: M.from }} aria-hidden><Mailbox /></div>
      <div className="pgrid">
        {M.cells.map(([k], i) => k === 'I' || k === 'L'
          ? <button key={lv + '.' + i} type="button" className={`pcell road ${seen.includes(i) ? 'lit' : ''}`} aria-label="길 조각 돌리기" onClick={() => turn(i)}><svg viewBox="0 0 100 100" style={{ transform: `rotate(${rot[i] * 90}deg)` }}>{k === 'I' ? <><path d="M0 50H100" stroke="#e0c19a" strokeWidth="38" /><path d="M6 50H94" stroke="#fff3d6" strokeWidth="5" strokeDasharray="10 10" /></> : <><path d="M50 0V50H100" fill="none" stroke="#e0c19a" strokeWidth="38" strokeLinejoin="round" /><path d="M50 6V50H94" fill="none" stroke="#fff3d6" strokeWidth="5" strokeDasharray="10 10" strokeLinejoin="round" /></>}</svg></button>
          : <div key={lv + '.' + i} className={`pcell ${k === 'T' ? 'tree' : 'grass'}`} aria-hidden>{k === 'T' && <Tree />}</div>)}
      </div>
      <div className="phouse" style={{ ['--r' as string]: M.to }} aria-hidden><House />{done && <img className="pfriend" src={friend} alt="" />}</div>
      <div className={`pmail ${mail >= 0 ? 'go' : ''}`} style={{ ['--r' as string]: pos[0], ['--c' as string]: pos[1] }} aria-hidden><Letter /></div>
    </div>
    {done && <Btn label="다음" className="go big tgo" onTap={() => { sfx.pop(); setLv((x) => (x + 1) % MAPS.length) }}><NextIcon /></Btn>}
  </>
}

const Letter = () => <svg viewBox="0 0 60 44"><rect x="2" y="2" width="56" height="40" rx="7" fill="#fff" stroke="#e8a26a" strokeWidth="4" /><path d="M4 6l26 20L56 6" fill="none" stroke="#e8a26a" strokeWidth="4" strokeLinejoin="round" /><path d="M30 30c-4-5-10-2-7 3l7 6 7-6c3-5-3-8-7-3z" fill="#ff8fb1" /></svg>
const Mailbox = () => <svg viewBox="0 0 60 80"><ellipse cx="30" cy="77" rx="16" ry="3.5" fill="#3a5a2a" opacity=".25" /><rect x="26" y="40" width="8" height="38" rx="3" fill="#8a5a3c" /><path d="M8 26a18 18 0 0 1 36 0v22H8z" fill="#d84f44" /><path d="M8 22a18 18 0 0 1 36 0v22H8z" fill="#ff6f61" /><ellipse cx="18" cy="14" rx="6" ry="3" fill="#fff" opacity=".45" transform="rotate(-35 18 14)" /><rect x="14" y="26" width="24" height="5" rx="2.5" fill="#b33a30" /><path d="M44 18v-12h12v8h-12" fill="#ffd166" /></svg>
const House = () => <svg viewBox="0 0 80 80"><ellipse cx="40" cy="76" rx="32" ry="4" fill="#3a5a2a" opacity=".22" /><path d="M40 10 6 40h68z" fill="#e07a58" /><path d="M40 6 6 36h68z" fill="#ff9e7a" /><rect x="14" y="34" width="52" height="40" rx="4" fill="#fff3d6" /><rect x="33" y="48" width="14" height="26" rx="6" fill="#b9773e" /><rect x="18" y="42" width="11" height="11" rx="2" fill="#bfe3f8" /><rect x="51" y="42" width="11" height="11" rx="2" fill="#bfe3f8" /></svg>
const Tree = () => <svg viewBox="0 0 100 100"><rect x="44" y="58" width="12" height="30" rx="4" fill="#8a5a3c" /><circle cx="50" cy="42" r="28" fill="#6fbf6a" /><circle cx="38" cy="34" r="10" fill="#8ad18a" /></svg>
