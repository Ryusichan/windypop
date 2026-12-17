// 이름표 단추: 누르면 녹음판이 열린다. 글자를 몰라도 이름을 지어 줄 수 있다.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Btn, CheckIcon, HoldBtn, TrashIcon } from './ui'
import { canRecord, dropVoice, keepVoice, playVoice, startRec, type Rec } from './record'
import { say } from './voice'
import { sfx } from './sfx'

const MAX = 4000
export const Mic = ({ c = '#ff9fbc' }: { c?: string }) => <svg viewBox="0 0 64 64"><rect x="21" y="5" width="22" height="34" rx="11" fill={c} /><path d="M27 14H37M27 21H37M27 28H37" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" /><path d="M13 29Q13 48 32 48T51 29M32 48V58M22 58H42" fill="none" stroke="#c9a48f" strokeWidth="5" strokeLinecap="round" /></svg>
const Ear = () => <svg viewBox="0 0 64 64"><path d="M10 24H20L34 11V53L20 40H10Q7 40 7 37V27Q7 24 10 24Z" fill="#7fc9f2" stroke="#7fc9f2" strokeWidth="4" strokeLinejoin="round" /><path d="M43 23Q50 32 43 41M50 15Q62 32 50 49" fill="none" stroke="#ffb48a" strokeWidth="5" strokeLinecap="round" /></svg>

export function NameTag({ id, rec, set, children }: { id: string; rec?: number; /** 녹음한 때를 저장한다. 지우면 undefined */ set: (at?: number) => void; /** 누구 이름인지 보여 주는 그림 */ children: ReactNode }) {
  const [open, setOpen] = useState(false)
  if (!rec && !canRecord()) return null
  return <><Btn label="목소리 이름표" className={`nametag ${rec ? 'has' : ''}`} onTap={() => setOpen(true)}><Mic c={rec ? '#7ccf9b' : undefined} /></Btn>{open && createPortal(<Board id={id} rec={rec} set={set} close={() => setOpen(false)}>{children}</Board>, document.body)}</>
}
function Board({ id, rec, set, close, children }: { id: string; rec?: number; set: (at?: number) => void; close: () => void; children: ReactNode }) {
  const [on, setOn] = useState(false), [level, setLevel] = useState(0), [left, setLeft] = useState(0), cur = useRef<Rec | null>(null), raf = useRef(0), busy = useRef(false), gone = useRef(false)
  useEffect(() => { gone.current = false; if (rec) void playVoice(id); else say('마이크를 누르고 이름을 말해 봐!', 'What is the name?'); return () => { gone.current = true; cancelAnimationFrame(raf.current); void cur.current?.stop() } }, [])
  const end = async () => {
    const r = cur.current; if (!r) return
    cur.current = null; cancelAnimationFrame(raf.current); setOn(false); setLevel(0); setLeft(0)
    const b = await r.stop(); if (gone.current) return
    if (!b) { say('소리가 잘 안 들렸어. 조금 더 크게 말해 볼까?', 'A little louder!'); return }
    await keepVoice(id, b); set(Date.now()); sfx.ding(); setTimeout(() => void playVoice(id), 350)
  }
  const start = async () => {
    if (busy.current) return
    if (cur.current) return void end()
    busy.current = true
    try {
      const r = await startRec(); if (gone.current) { void r.stop(); return }
      cur.current = r; setOn(true); const t0 = performance.now()
      const f = () => { const t = performance.now() - t0; setLevel(r.level()); setLeft(t / MAX); if (t > MAX) void end(); else raf.current = requestAnimationFrame(f) }
      raf.current = requestAnimationFrame(f)
    } catch { say('마이크를 쓸 수 없네. 어른에게 도와 달라고 하자!', 'Ask a grown-up for help!') } finally { busy.current = false }
  }
  return <div className="sheet nameboard"><div className="who">{children}</div>
    <button type="button" className={`bigmic ${on ? 'on' : rec ? '' : 'call'}`} aria-label={on ? '다 말했어요' : '이름 말하기'} style={{ '--v': level, '--k': left } as React.CSSProperties} onClick={() => void start()}><Mic c={on ? '#f4697b' : '#ff9fbc'} /></button>
    <div className="row">{rec && !on && <><HoldBtn label="이름 지우기" onDone={() => { void dropVoice(id); set(undefined); say('새 이름을 지어 볼까?', "Let's pick a new name!") }}><TrashIcon /></HoldBtn><Btn label="들어 보기" className="big" onTap={() => void playVoice(id)}><Ear /></Btn></>}{!on && <Btn label="다 했어요" className="go big" onTap={close}><CheckIcon /></Btn>}</div></div>
}
