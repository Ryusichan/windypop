// 구슬 꿰기. 구슬을 누르거나 끌어다 실에 꿰면 목걸이가 되고, 3D 아이가 걸고 다닌다.
import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { award, edit, uid, upsert, useGame } from '../core/store'
import { COLORS, COLOR_NAMES, hex, shade } from '../core/colors'
import { Btn, CheckIcon, Confetti, DragCard, Hand, PlusIcon, RoomBar, UndoIcon } from '../core/ui'
import { say } from '../core/voice'
import { sfx } from '../core/sfx'
import { Canvas, useThree } from '@react-three/fiber'
import { Kid, type KidPose } from '../core/Kid'
import { BEADS, BeadArt, MAX_BEADS } from '../doll/beads'

const NUM = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋', '열넷', '열다섯']
const EN = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen']
/** 실 위의 자리 (0 왼쪽 끝 ~ 1 오른쪽 끝): x, y, 기울기 */
const on = (u: number): [number, number, number] => { const a = Math.PI * (1.02 - u * 1.04); return [300 + Math.cos(a) * 225, 130 + Math.sin(a) * 255, (a - Math.PI / 2) * 51] }
const PATH = 'M' + Array.from({ length: 41 }, (_, i) => on(i / 40).slice(0, 2).map((v) => v.toFixed(1)).join(' ')).join('L')

/** 3D 아이를 그림(600×470)의 자리에 맞춰 세운다: 발의 자리(x, y)와 키(그림 단위) */
function KidAt({ x, y, tall, pose, beads }: { x: number; y: number; tall: number; pose: MutableRefObject<KidPose>; beads: string }) {
  const { width, height } = useThree((t) => t.size), f = Math.min(width / 600, height / 470), ppu = height / (2 * 6 * Math.tan((15 * Math.PI) / 180)), k = (tall * f) / ppu
  return <group position={[((x - 300) * f) / ppu, (-(y - 235) * f) / ppu, 0]} rotation-y={0.2} scale={k}><Kid pose={pose} h={1} beads={beads} /></group>
}

export function BeadTable({ first, back }: { first?: { id: string; list: string[] }; back: () => void }) {
  const s = useGame((g) => g.s), [list, setList] = useState<string[]>(first?.list ?? []), [color, setColor] = useState<string | null>(null), [worn, setWorn] = useState(0), [, tick] = useState(0)
  const id = useRef(first?.id ?? uid()), hist = useRef<string[][]>([]), slide = useRef<Record<number, number>>({})
  const doll = s.dolls.find((d) => d.id === s.doll) ?? s.dolls[0], kid = useRef<KidPose>('wave'), clapT = useRef(0)
  useEffect(() => { say('구슬을 실에 쏙쏙 꿰어 볼까?', "Let's string some beads!") }, [])
  // 새 구슬은 실 끝에서 미끄러져 들어온다
  useEffect(() => {
    let raf = 0
    const f = () => { let go = false; for (const k of Object.keys(slide.current)) { const v = slide.current[+k] * 0.86; if (v < 0.004) delete slide.current[+k]; else { slide.current[+k] = v; go = true } } tick((n) => n + 1); if (go) raf = requestAnimationFrame(f) }
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf)
  }, [list.length])
  const put = (next: string[]) => { setList(next); setWorn(0); if (kid.current === 'cheer') kid.current = 'idle'; edit((g) => { g.beads = next.length ? upsert(g.beads, { id: id.current, list: next, at: Date.now() }) : g.beads.filter((b) => b.id !== id.current) }) }
  const change = (next: string[]) => { hist.current = [...hist.current.slice(-40), list]; put(next) }
  const add = (k: string) => {
    if (list.length >= MAX_BEADS) { say('실이 꽉 찼어! 정말 예쁘다!', 'All full!'); return }
    slide.current[list.length] = 1; change([...list, `${k}:${color ?? BEADS[k].c}`]); sfx.put(); sfx.ding(); say(`${NUM[list.length]}!`, `${EN[list.length]}!`)
    kid.current = 'clap'; clearTimeout(clapT.current); clapT.current = window.setTimeout(() => { if (kid.current === 'clap') kid.current = 'idle' }, 1100)
  }
  const place = (i: number) => { const n = list.length, gap = Math.min(0.085, 1 / Math.max(1, n)), u = 0.5 + (i - (n - 1) / 2) * gap; return Math.min(1, u + (slide.current[i] ?? 0) * (1 - u)) }
  const finish = () => {
    if (doll) edit((g) => { g.dolls = g.dolls.map((d) => (d.id === doll.id ? { ...d, wear: { ...d.wear, neck: { id: 'beads', c: list.join() } }, at: Date.now() } : d)) })
    setWorn((n) => n + 1); kid.current = 'cheer'; sfx.yay(); say('우와! 목걸이를 걸었어! 정말 예쁘다!', 'So pretty!'); setTimeout(() => award('beads'), 2600)
  }
  return <div className="room art beads">
    <RoomBar back={back}>{hist.current.length > 0 && <Btn label="되돌리기" onTap={() => { const was = hist.current.pop(); if (was) { put(was); sfx.pop() } }}><UndoIcon /></Btn>}</RoomBar>
    <div className="stage"><svg viewBox="0 0 600 470">
      <rect x="-900" y="-900" width="2400" height="2400" fill="#fdeef3" />{Array.from({ length: 108 }, (_, i) => <circle key={i} cx={-300 + (i % 12) * 110 + (Math.floor(i / 12) % 2) * 55} cy={-440 + Math.floor(i / 12) * 160} r="9" fill="#fbdde7" />)}
      {!worn && <><path d={PATH} fill="none" stroke="#e8cfa8" strokeWidth="7" strokeLinecap="round" />
        {[0, 1].map((u) => { const [x, y] = on(u); return <g key={u} transform={`translate(${x} ${y - 6})`}><path d="M0 0-24-14Q-30 0-24 14ZM0 0 24-14Q30 0 24 14Z" fill="#ff9fbc" stroke="#ff9fbc" strokeWidth="5" strokeLinejoin="round" /><circle r="7" fill={shade('pink', -0.2)} /></g> })}
        {list.map((b, i) => { const [x, y, r] = on(place(i)); return <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(2.1)`} style={{ cursor: 'pointer' }} role="button" aria-label={`구슬 ${i + 1}`} onClick={() => { change(list.filter((_, k) => k !== i)); sfx.pop() }}><circle r="12" fill="#fff" opacity="0" /><BeadArt b={b} /></g> })}
        {!list.length && <Hand x={300} y={350} />}</>}
    </svg>
      <div className="beadkid"><Canvas style={{ pointerEvents: 'none' }} camera={{ fov: 30, position: [0, 0, 6] }} dpr={[1, 1.6]}><hemisphereLight args={['#ffffff', '#ffd9c9', 1.5]} /><directionalLight position={[2, 4, 5]} intensity={1.3} /><KidAt x={300} y={worn ? 452 : 352} tall={worn ? 400 : 215} pose={kid} beads={worn ? list.join() : ''} /></Canvas></div>
      {list.length > 0 && <div className="foot right">{!worn && <Btn label="새 목걸이" onTap={() => { id.current = uid(); hist.current = []; setList([]); sfx.wear(); say('이건 넣어 두고, 새로 꿰어 볼까?', 'A new one!') }}><PlusIcon /></Btn>}<Btn label={worn ? '다 했어요' : '걸어 주기'} className="go" onTap={worn ? back : finish}><CheckIcon /></Btn></div>}</div>
    <div className="tray plain"><div className="cards">{Object.entries(BEADS).map(([k, b]) => <DragCard key={k} label={b.name[0]} art={<svg viewBox="-14 -14 28 28"><BeadArt b={`${k}:${color ?? b.c}`} /></svg>} onTap={() => add(k)} onDrop={() => add(k)} />)}</div>
      <div className="dots">{Object.keys(COLORS).map((c) => <button key={c} className={`dot ${color === c ? 'on' : ''}`} aria-label={COLOR_NAMES[c][0]} style={{ background: hex(c) }} onClick={() => { sfx.tap(); setColor(color === c ? null : c); say(...COLOR_NAMES[c]) }} />)}</div></div>
    <Confetti k={worn} />
  </div>
}
