import { useMemo, useRef, useState } from 'react'
import { edit, exportFile, importFile, restore, useGame } from '../core/store'
import type { Beads, Build, Dish, Doll, Photo, Trash } from '../core/types'
import { HoldBtn, RoomBar } from '../core/ui'
import { hush } from '../core/voice'
import { DollSvg, faceBox } from '../doll/Doll'
import { Necklace } from '../doll/beads'
import { DishSvg } from '../cook/food'
import { BuildPic } from '../blocks/Blocks'
import { buildKey } from '../blocks/pic'

const NAME: Record<Trash['kind'], string> = { doll: '인형', dish: '요리', build: '블록', photo: '사진', beads: '목걸이' }
const SET: ['voice' | 'sound' | 'music' | 'english' | 'mic', string, string][] = [['voice', '안내 음성', '글을 모르는 아이를 위해 화면을 읽어 줍니다.'], ['sound', '소리', '효과음과 음악을 모두 켜고 끕니다.'], ['music', '배경 음악', '잔잔한 오르골 소리입니다.'], ['english', '영어로 말하기', '안내를 모두 영어로 말하고 화면에 영어 자막을 띄웁니다. 끄면 한국어로 말하고 한국어 자막이 나옵니다.'], ['mic', '목소리 이름표', '인형과 지은 집에 아이 목소리로 이름을 붙입니다. 녹음 단추를 누를 때만 마이크를 쓰고, 이 기기에만 저장합니다.']]

/** 보호자 방. 여기만 글자로 되어 있다 */
export default function Parent() {
  const [open, setOpen] = useState(false)
  return <div className="room full parent"><RoomBar />{open ? <Inside /> : <Gate onOpen={() => { hush(); setOpen(true) }} />}</div>
}
/** 어른 확인: 두 자리 곱셈을 맞혀야 열린다. 틀려도 조용히 새 문제로 */
function Gate({ onOpen }: { onOpen: () => void }) {
  const [n, setN] = useState(0), q = useMemo(() => { const a = 6 + Math.floor(Math.random() * 4), b = 12 + Math.floor(Math.random() * 7), v = a * b; return { a, b, v, list: [v, v + a, v - b, v + 10].sort(() => Math.random() - 0.5) } }, [n])
  return <div className="gate panel"><h1>보호자 방</h1><p>어른인지 확인할게요. {q.a} × {q.b} = ?</p><div className="answers">{q.list.map((v) => <button key={v} onClick={() => (v === q.v ? onOpen() : setN(n + 1))}>{v}</button>)}</div></div>
}
function Inside() {
  const s = useGame((g) => g.s), file = useRef<HTMLInputElement>(null), [note, setNote] = useState(''), [pick, setPick] = useState<File | null>(null), [busy, setBusy] = useState(false)
  const save = async () => {
    setBusy(true)
    try {
      const b = await exportFile(), a = document.createElement('a'), u = URL.createObjectURL(b)
      a.href = u; a.download = `원더하우스-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); setNote('파일로 내보냈어요. 다른 기기에서 이 파일을 가져오면 그대로 이어져요.')
    } catch { setNote('파일을 만들지 못했어요. 저장 공간을 확인해 주세요.') } finally { setBusy(false) }
  }
  const load = async () => {
    if (!pick) return
    setBusy(true)
    try { await importFile(pick); setNote('파일을 가져왔어요.') } catch { setNote('이 파일은 읽을 수 없어요. 이 놀이에서 내보낸 파일인지 확인해 주세요.') } finally { setBusy(false); setPick(null) }
  }
  return <div className="parentbox"><h1>보호자 방</h1>
    <section><h2>설정</h2>{SET.map(([k, n, d]) => <label key={k} className="line"><span><b>{n}</b><small>{d}</small></span><input type="checkbox" checked={s.set[k]} onChange={(e) => { const v = e.target.checked; edit((g) => { g.set = { ...g.set, [k]: v } }); if (k === 'voice' && !v) hush() }} /></label>)}</section>
    <section><h2>작품 보관</h2><p>인형 {s.dolls.length}명, 블록 {s.builds.length}개, 요리 {s.dishes.length}가지, 사진 {s.photos.length}장이 이 기기에만 저장되어 있어요. 브라우저 기록을 지우면 함께 사라지니 가끔 파일로 내보내 두세요.</p>
      <div className="row"><button className="pill" disabled={busy} onClick={save}>파일로 내보내기</button><button className="pill light" disabled={busy} onClick={() => file.current?.click()}>파일에서 가져오기</button><input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { setPick(e.target.files?.[0] ?? null); e.target.value = '' }} /></div>
      {pick && <div className="warn"><p>가져오면 지금 이 기기에 있는 작품이 파일 속 작품으로 바뀌어요. 지금 것을 남기려면 먼저 내보내세요.</p><div className="row"><button className="pill light" onClick={() => setPick(null)}>그만두기</button><button className="pill" disabled={busy} onClick={load}>바꾸고 가져오기</button></div></div>}
      {note && <p className="note" role="status">{note}</p>}</section>
    <section><h2>휴지통</h2>{s.trash.length ? <><p>지운 작품은 30일 동안 여기에 있어요. 버튼을 길게 누르면 되살아나요.</p><div className="bins">{s.trash.map((t) => <HoldBtn key={t.at + t.item.id} label={`${NAME[t.kind]} 되살리기`} ms={700} className="back" onDone={() => restore(t)}><Small t={t} /></HoldBtn>)}</div></> : <p>비어 있어요.</p>}</section>
    <section><h2>이 놀이에 대해</h2><p>광고, 결제, 외부 링크, 가입이 없어요. 그림과 사진, 녹음은 밖으로 보내지 않아요. 안내 음성은 기기의 읽기 기능을 쓰며, 기기에 따라 정해진 안내 문장이 음성 서버로 전해질 수 있어요.</p></section>
    <section><h2>만든 것들</h2><p>동물 친구 쿠키·솜이·단풍 모델: "Smooth Pets FREE - 3 Cute Animated Pets" — Sneznyj (Sketchfab), CC BY 4.0. 놀이에 맞지 않는 움직임을 빼고 표정을 고쳐 썼어요. 토끼 모카·밤이·몽이 모델: "Rabbit - Animated Low Poly", "Rabbit Baby - Animated Low Poly" — WildPoly3D (Sketchfab), CC BY-NC 4.0 (비영리라 집에서만 써요). 유니콘 별이 모델: "Just a Unicorn!" — nottodayrender (Sketchfab), CC BY 4.0. 먹기·앉기·자기 자세는 코드로 더했어요. 세 모델 모두 크기를 줄이고 색을 밝게 고쳤어요. 글꼴: Jua (SIL Open Font License 1.1).</p></section>
  </div>
}
const Small = ({ t }: { t: Trash }) => t.kind === 'doll' ? <DollSvg d={t.item as Doll} box={faceBox} /> : t.kind === 'dish' ? <DishSvg d={t.item as Dish} /> : t.kind === 'beads' ? <svg viewBox="140 244 120 90"><Necklace c={(t.item as Beads).list.join()} /></svg> : t.kind === 'build' ? <BuildPic id={buildKey(t.item as Build)} blocks={(t.item as Build).blocks} /> : <span>{new Date((t.item as Photo).at).getMonth() + 1}/{new Date((t.item as Photo).at).getDate()} 사진</span>
