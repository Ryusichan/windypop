// 영어 모험 장면 놀이의 공통 부품: 장면 위에 놓는 것(Thing), 문장 빈자리(Slot), 말하기·묻기 도우미.
// 장면은 가로 5 : 세로 3 인 상자(.sbox)이고, 그 안의 자리는 모두 퍼센트로 적는다 (화면이 달라도 같은 자리).
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE, type ReactNode } from 'react'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS, type Day } from './data'
import { note } from './note'

/** 장면 하나가 받는 것. i: 지금 칸, next: 다음 칸으로, made: 이 날 만든 것(칠한 색·공연 차례), keep: 만든 것을 적어 둔다 */
export interface SceneProps { i: number; next: () => void; day: Day; made: string[]; keep: (m: string[]) => void }

const ART = import.meta.glob('./scene/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
/** 받아 온 장면 그림 (tools/english-pics.mjs 의 SCENE) */
export const art = (k: string) => <img src={ART[`./scene/${k}.svg`]} alt="" draggable={false} />

/** 조금 뒤에 할 일. 장면을 떠나면 모두 그만둔다 */
export function useLater() {
  const t = useRef<number[]>([])
  useEffect(() => () => t.current.forEach(clearTimeout), [])
  return (f: () => void, ms: number) => { t.current.push(window.setTimeout(f, ms)) }
}
/** 안내하는 말(설정한 말로)을 하고, 이어서 배울 영어를 들려준다. 안내가 끝났다는 신호가 안 오는 기기에서도 영어는 꼭 들려준다 */
export function useTell() {
  const later = useLater()
  return (ko: string, en: string, then?: string) => { let did = false; const go = () => { if (!did && then) { did = true; sayEn(then) } }; say(ko, en, () => later(go, 250)); if (then) later(go, 4500) }
}
/** 한 칸을 마치고 조금 뒤 다음 칸으로. 넘어가는 동안(busy)에는 또 고르지 않게 한다 */
export function useStep(i: number, next: () => void) {
  const later = useLater(), [busy, setBusy] = useState(false), on = useRef(false)
  useEffect(() => { on.current = false; setBusy(false) }, [i])
  return { busy, step: (ms: number) => { if (!on.current) { on.current = true; setBusy(true); later(next, ms) } } }
}
/**
 * 듣고 고르기. 다른 것을 고르면 꾸중 없이 갸웃하고 다시 들려준다. 두 번 그러면 맞는 것이 반짝인다(hint).
 * 한 번에 고르면 '혼자 찾아 썼다', 아니면 '함께 했다'로 적는다. 마음대로 노는 칸에서는 쓰지 않는다 (기록을 부풀리지 않는다).
 */
export function useAsk(target: string | null, ask: () => void) {
  const [miss, setMiss] = useState(0), [no, setNo] = useState(''), later = useLater()
  useEffect(() => { setMiss(0) }, [target])
  const pick = (w: string) => {
    if (!target) return false
    if (w === target) { note(w, miss ? 'help' : 'solo', true); sfx.twinkle(); return true }
    sfx.pop(); setNo(w); setMiss((m) => m + 1); later(() => setNo(''), 500); ask(); return false
  }
  return { pick, hint: miss >= 2 ? target : null, no }
}

/** 장면 위의 물건 하나. 누르거나(onTap), drag 면 끌어다 놓는다(onDrop 에 장면 안 자리가 퍼센트로 온다).
 * onRub: 손가락으로 문지를 때마다 온다 (움직인 길이와 닿은 자리. 모두 이 물건 가로·세로의 퍼센트) */
export function Thing({ id, x, y, w, z, label, cls = '', drag, glide, onTap, onDrop, onRub, children }: { id: string; x: number; y: number; w: number; z?: number; label: string; cls?: string; drag?: boolean; /** 자리가 바뀌면 미끄러지듯 간다 */ glide?: boolean; onTap?: () => void; onDrop?: (x: number, y: number) => void; onRub?: (d: number, x: number, y: number) => void; children: ReactNode }) {
  const [d, setD] = useState<[number, number] | null>(null), from = useRef<[number, number]>([0, 0]), last = useRef<[number, number]>([0, 0]), moved = useRef(false)
  const rub = (e: RPE<HTMLButtonElement>, first: boolean) => { if (!onRub) return; const r = e.currentTarget.getBoundingClientRect(), len = first ? 0 : Math.hypot(e.clientX - last.current[0], e.clientY - last.current[1]); last.current = [e.clientX, e.clientY]; onRub((len / r.width) * 100, ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100) }
  const down = (e: RPE<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = [e.clientX, e.clientY]; moved.current = false; setD([0, 0]); rub(e, true) }
  const move = (e: RPE<HTMLButtonElement>) => { if (!d) return; const a = e.clientX - from.current[0], b = e.clientY - from.current[1]; if (Math.hypot(a, b) > 12) moved.current = true; if (drag && moved.current) setD([a, b]); if (moved.current) rub(e, false) }
  const up = (e: RPE<HTMLButtonElement>, ok: boolean) => {
    if (!d) return; setD(null); if (!ok) return
    if (!moved.current || (!drag && !onRub)) return onTap?.()
    if (!drag) return
    const r = e.currentTarget.parentElement!.getBoundingClientRect(); onDrop?.(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
  }
  const on = !!d && moved.current && !!drag
  return <button type="button" className={`sthing ${cls} ${glide && !on ? 'glide' : ''} ${on ? 'held' : ''}`} aria-label={label} data-id={id}
    style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, zIndex: on ? 99 : z ?? Math.round(y), ...(on ? { transform: `translate(calc(-50% + ${d![0]}px), calc(-50% + ${d![1]}px)) scale(1.08)` } : {}) } as CSSProperties}
    onPointerDown={down} onPointerMove={move} onPointerUp={(e) => up(e, true)} onPointerCancel={(e) => up(e, false)}>{children}</button>
}

/** 문장과 빈자리. 빈자리에 맞는 것을 장면에서 눌러 채운다. 글을 몰라도 되게 소리와 그림이 함께 나온다 */
export function Slot({ s, w, pic }: { s: string; w: string; pic: ReactNode | null }) {
  const [a, b] = s.split(new RegExp(`\\b${WORDS[w].text}\\b`, 'i'))
  return <button type="button" className="ssay" aria-label="문장 다시 듣기" onClick={() => { sfx.tap(); sayEn(s) }}>{a.trim() && <b>{a.trim()}</b>}<span className={`sslot ${pic ? 'has' : ''}`}>{pic}</span>{b.trim() && <b>{b.trim()}</b>}</button>
}
