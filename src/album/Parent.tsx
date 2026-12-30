import { useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Kid, type KidPose } from '../core/Kid'
import { NATIVE, shareFile } from '../core/native'
import { KID, deviceKorean, edit, exportFile, importFile, restore, undoImport, useGame } from '../core/store'
import type { Beads, Build, Dish, Doll, EBook, Photo, Trash } from '../core/types'
import { HoldBtn, RoomBar } from '../core/ui'
import { hush } from '../core/voice'
import { LEVELS, TOTAL, WORDS } from '../english/data'
import { DollSvg, faceBox } from '../doll/Doll'
import { Necklace } from '../doll/beads'
import { DishSvg } from '../cook/food'
import { BuildPic } from '../blocks/Blocks'
import { buildKey } from '../blocks/pic'
import { tipsFor } from './tips'

/** 안내하는 말: 기기 언어(한국어 기기면 한국어, 아니면 영어), 한국어, 섞어서(한국어 + 짧은 영어 한마디), 영어 */
const LANG: [string, string, boolean, boolean][] = [['auto', '기기 언어', !deviceKorean(), false], ['ko', '한국어', false, false], ['mix', '섞어서', false, true], ['en', '영어', true, false]]
const KID_PARTS: [keyof typeof KID, string][] = [['skin', '살결'], ['hair', '머리'], ['eyes', '눈'], ['blush', '볼'], ['tie', '머리끈'], ['top', '윗옷'], ['trim', '옷 테두리'], ['pants', '치마'], ['legs', '스타킹'], ['shoes', '신발']]
const NAME: Record<Trash['kind'], string> = { doll: '인형', dish: '요리', build: '블록', photo: '사진', beads: '목걸이', ebook: '영어 그림책' }
const SET: ['voice' | 'sound' | 'music' | 'mic', string, string][] = [['voice', '안내 음성', '글을 모르는 아이를 위해 화면을 읽어 줍니다.'], ['sound', '소리', '효과음과 음악을 모두 켜고 끕니다.'], ['music', '배경 음악', '잔잔한 오르골 소리입니다.'], ['mic', '목소리 이름표', '인형과 지은 집에 아이 목소리로 이름을 붙입니다. 녹음 단추를 누를 때만 마이크를 쓰고, 이 기기에만 저장합니다.']]

/** 보호자 방. 여기만 글자로 되어 있다 */
export default function Parent() {
  const [open, setOpen] = useState(false)
  return <div className="room full parent"><RoomBar />{open ? <Inside /> : <Gate onOpen={() => { hush(); setOpen(true) }} />}</div>
}
/** 어른 확인: 두 자리 곱셈을 맞혀야 열린다. 틀려도 조용히 새 문제로 */
function Gate({ onOpen }: { onOpen: () => void }) {
  const [n, setN] = useState(0), q = useMemo(() => { const a = 6 + Math.floor(Math.random() * 4), b = 12 + Math.floor(Math.random() * 7), v = a * b; return { a, b, v, list: [v, v + a, v - b, v + 10].sort(() => Math.random() - 0.5) } }, [n])
  return <div className="gate panel"><h1>보호자 방</h1><p>어른인지 확인할게요. {q.a} × {q.b} = ?</p><div className="answers">{q.list.map((v) => <button key={v} aria-label={String(v)} onClick={() => (v === q.v ? onOpen() : setN(n + 1))}>{v}</button>)}</div></div>
}
function Inside() {
  const s = useGame((g) => g.s), file = useRef<HTMLInputElement>(null), [note, setNote] = useState(''), [pick, setPick] = useState<File | null>(null), [busy, setBusy] = useState(false), [voice, setVoice] = useState(false), [came, setCame] = useState(false), [turn, setTurn] = useState(0), kidPose = useRef<KidPose>('idle')
  const save = async () => {
    setBusy(true)
    try {
      const b = await exportFile(voice)
      // 앱에서는 내려받기가 안 되어 공유 창으로 넘긴다 (파일 앱이나 드라이브에 저장)
      if (NATIVE) { await shareFile(`windypop-${new Date().toISOString().slice(0, 10)}.json`, b); setNote('저장 파일을 넘겼어요. 파일 앱이나 드라이브에 저장해 두면 다른 기기에서 가져올 수 있어요.'); return }
      const a = document.createElement('a'), u = URL.createObjectURL(b)
      a.href = u; a.download = `윈디팝-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); setNote('파일로 내보냈어요. 다른 기기에서 이 파일을 가져오면 그대로 이어져요.')
    } catch { setNote('파일을 만들지 못했어요. 저장 공간을 확인해 주세요.') } finally { setBusy(false) }
  }
  const load = async () => {
    if (!pick) return
    setBusy(true)
    try { await importFile(pick); setCame(true); setNote('파일을 가져왔어요. 잘못 가져왔으면 아래 단추로 되돌릴 수 있어요.') } catch { setNote('이 파일은 읽을 수 없어요. 이 놀이에서 내보낸 파일인지 확인해 주세요.') } finally { setBusy(false); setPick(null) }
  }
  return <div className="parentbox"><h1>보호자 방</h1>
    <section><h2>설정</h2>{SET.map(([k, n, d]) => <label key={k} className="line"><span><b>{n}</b><small>{d}</small></span><input type="checkbox" checked={s.set[k]} onChange={(e) => { const v = e.target.checked; edit((g) => { g.set = { ...g.set, [k]: v } }); if (k === 'voice' && !v) hush() }} /></label>)}
      <div className="line"><span><b>안내하는 말</b><small>기기 언어: 기기가 한국어면 한국어로, 아니면 영어로 말합니다. 섞어서: 한국어로 말하고 짧은 영어 한마디를 덧붙입니다 ("딸기! Strawberry!"). 영어: 모두 영어로 말하고 영어 자막이 나옵니다.</small></span><span className="langs">{LANG.map(([k, n, en, mix]) => <button key={k} data-lang={k} className={`pill ${(k === 'auto') === !!s.set.auto && (k === 'auto' || (s.set.english === en && (en || !!s.set.mix === mix))) ? '' : 'light'}`} onClick={() => { hush(); edit((g) => { g.set = { ...g.set, english: en, mix, auto: k === 'auto' } }) }}>{n}</button>)}</span></div></section>
    <section><h2>영어 모험</h2>{(() => { const e = s.english, ws = Object.keys(e.words), solo = ws.filter((w) => e.words[w].solo > 0), more = ws.filter((w) => e.words[w].solo === 0 || e.words[w].help > e.words[w].solo).map((w) => WORDS[w]?.text).filter(Boolean)
      return <><p>집 화면 위쪽의 책·풍선 단추나 앞마당 글자 블록으로 들어갑니다. 날마다 장면 놀이 하나에서 낱말 셋을 듣고, 장면 속 물건을 찾고 움직이고 놓아 봅니다. 아이 화면의 꽃 지도에는 날 번호가 없고, 다음에 해 보면 좋은 꽃 하나만 반짝입니다. 어느 꽃이든 골라도 되고 건너뛰어도 됩니다. 마음대로 노는 동안 누른 것은 기록에 세지 않아요. 점수·시험·출석이 없고, 쉬어도 그대로 이어집니다.</p>
        <p>단계마다 해 본 날: {LEVELS.map((l, i) => `${i + 1}단계 ${l.days.filter((d) => e.done[d.id]).length}/${l.days.length}`).join(' · ')}</p>
        <p>해 본 날 {Object.keys(e.done).length}일 (지금 열린 것 {LEVELS.reduce((n, l) => n + l.days.length, 0)}일) · 들어 본 낱말 {ws.length}개 (전체 계획 {TOTAL}개) · 도움 없이 고른 적이 있는 낱말 {solo.length}개 · 장면 놀이에서 영어를 듣고 혼자 찾아 쓴 낱말 {ws.filter((w) => (e.words[w].use ?? 0) > 0).length}개</p>
        {more.length > 0 && <p>다시 만나면 좋은 낱말: {more.join(', ')}</p>}<p><small>해 본 것의 기록일 뿐, 다 익혔다는 뜻은 아니에요. 아이 화면에는 보이지 않습니다.</small></p></> })()}</section>
    <section className="tipbox"><h2>함께 놀이</h2><p>화면을 끄고 집에서 해 볼 수 있는 짧은 놀이예요. 하나만 골라도 충분합니다.</p>
      <ul className="tips">{tipsFor(Math.floor(Date.now() / 864e5), turn).map((t) => <li key={t}>{t}</li>)}</ul>
      <div className="row"><button className="pill light" data-tips="more" onClick={() => setTurn(turn + 1)}>다른 놀이 보기</button></div></section>
    <section><h2>마을의 3D 아이</h2><p>마을을 걸어 다니는 아이의 색을 고칩니다. 색을 누르면 바로 바뀝니다.</p>
      <div className="kidbox"><div className="kidview"><Canvas camera={{ fov: 30, position: [0, 0.95, 3.6] }} dpr={[1, 1.6]} onCreated={({ camera }) => camera.lookAt(0, 0.72, 0)}><hemisphereLight args={['#ffffff', '#ffd9c9', 2.2]} /><directionalLight position={[2, 4, 5]} intensity={1.6} /><group rotation-y={0.35}><Kid pose={kidPose} h={1.45} /></group></Canvas></div>
        <div className="kidparts">{KID_PARTS.map(([k, n]) => <label key={k}><input type="color" aria-label={n} value={s.kid[k] ?? KID[k]} onChange={(e) => { const v = e.target.value; edit((g) => { g.kid = { ...g.kid, [k]: v } }) }} /><span>{n}</span></label>)}</div></div>
      <div className="row"><button className="pill light" onClick={() => { edit((g) => { g.kid = { ...KID } }); kidPose.current = 'wave' }}>처음 색으로</button></div></section>
    <section><h2>작품 보관</h2><p>인형 {s.dolls.length}명, 블록 {s.builds.length}개, 요리 {s.dishes.length}가지, 사진 {s.photos.length}장이 이 기기에만 저장되어 있어요. 브라우저 기록을 지우면 함께 사라지니 가끔 파일로 내보내 두세요.</p>
      <label className="line"><span><b>아이 목소리도 파일에 담기</b><small>꺼 두면 목소리 이름표 녹음은 파일에 넣지 않아요. 켜고 내보낸 파일은 아이 목소리가 들어 있으니 잘 보관해 주세요.</small></span><input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} /></label>
      <div className="row"><button className="pill" disabled={busy} onClick={save}>파일로 내보내기</button><button className="pill light" disabled={busy} onClick={() => file.current?.click()}>파일에서 가져오기</button><input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { setPick(e.target.files?.[0] ?? null); e.target.value = '' }} /></div>
      {pick && <div className="warn"><p>가져오면 지금 이 기기에 있는 작품이 파일 속 작품으로 바뀌어요. 지금 것을 남기려면 먼저 내보내세요.</p><div className="row"><button className="pill light" onClick={() => setPick(null)}>그만두기</button><button className="pill" disabled={busy} onClick={load}>바꾸고 가져오기</button></div></div>}
      {came && <div className="row"><button className="pill light" onClick={() => { if (undoImport()) setNote('가져오기 전으로 되돌렸어요.'); setCame(false) }}>가져오기 전으로 되돌리기</button></div>}
      {note && <p className="note" role="status">{note}</p>}</section>
    <section><h2>휴지통</h2>{s.trash.length ? <><p>지운 작품은 30일 동안 여기에 있어요. 버튼을 길게 누르면 되살아나요.</p><div className="bins">{s.trash.map((t) => <HoldBtn key={t.at + t.item.id} label={`${NAME[t.kind]} 되살리기`} ms={700} className="back" onDone={() => restore(t)}><Small t={t} /></HoldBtn>)}</div></> : <p>비어 있어요.</p>}</section>
    <section><h2>이 놀이에 대해</h2><p>광고, 결제, 외부 링크, 가입이 없어요. 그림과 사진, 녹음은 밖으로 보내지 않아요. 안내 음성은 기기의 읽기 기능을 쓰며, 기기에 따라 정해진 안내 문장이 음성 서버로 전해질 수 있어요.</p></section>
    <section><h2>만든 것들</h2><p>영어 모험의 일부 낱말 그림: Twemoji — Twitter, Inc and other contributors, CC BY 4.0. 영어 글꼴: Baloo 2, Lexend — SIL Open Font License 1.1. 동물 친구 쿠키·솜이·단풍 모델: "Smooth Pets FREE - 3 Cute Animated Pets" — Sneznyj (Sketchfab), CC BY 4.0. 놀이에 맞지 않는 움직임을 빼고 표정을 고쳐 썼어요. 토끼 모카·밤이·몽이 모델: 윈디팝이 새로 만든 모델이에요 (Blender 와 AI 도움으로 만듦, 2026-12-29). 유니콘 별이 모델: "Just a Unicorn!" — nottodayrender (Sketchfab), CC BY 4.0. 먹기·앉기·자기 자세는 코드로 더했어요. 받아 온 모델은 크기를 줄이고 색을 밝게 고쳤어요. 글꼴: Jua (SIL Open Font License 1.1).</p></section>
  </div>
}
const Small = ({ t }: { t: Trash }) => t.kind === 'doll' ? <DollSvg d={t.item as Doll} box={faceBox} /> : t.kind === 'dish' ? <DishSvg d={t.item as Dish} /> : t.kind === 'beads' ? <svg viewBox="140 244 120 90"><Necklace c={(t.item as Beads).list.join()} /></svg> : t.kind === 'ebook' ? <span>영어 그림책 ({(t.item as EBook).pages.join(', ')})</span> : t.kind === 'build' ? <BuildPic id={buildKey(t.item as Build)} blocks={(t.item as Build).blocks} /> : <span>{new Date((t.item as Photo).at).getMonth() + 1}/{new Date((t.item as Photo).at).getDate()} 사진</span>
