// 12일째: 동물 재주 공연 (sit · stand · jump). 그림을 누르면 동물 친구들이 진짜로 앉고 서고 뛴다.
// 0 그림 셋을 눌러 보기 → 1~3 들리는 움직임을 고르기 → 4 내 공연 만들기 (어떤 차례든 좋다. 친구 하나를 누르면 그 친구 혼자 앞에 나와 공연하고, 다시 누르면 다 함께 한다)
// 말소리를 알아듣는 기능은 없다. 따라 말하는 것은 아이 마음이다.
import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Light, Stage3D } from '../core/three'
import { PetModel, newAct, petVoice, type Pose } from '../pets/PetModel'
import { award, keepPhoto } from '../core/store'
import { Btn, CameraIcon, CheckIcon } from '../core/ui'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS, shout } from './data'
import { PICS } from './pics'
import { note } from './note'
import { SHOW } from './look'
import { useAsk, useLater, useStep, useTell, type SceneProps } from './kit'

const ACTS = ['sit', 'stand', 'jump'], ORDER = ['jump', 'sit', 'stand'], PETS = SHOW.pets
type Cmd = { a: string; t: number }

/** 무대 위의 세 친구. 하라는 것(cmd)을 조금씩 엇갈려 따라 한다. 한 친구를 골랐으면(solo) 그 친구만 앞에 나와 하고, 둘은 앉아서 본다 */
function Troupe({ cmd, solo, pick }: { cmd: MutableRefObject<Cmd>; solo: number; pick?: (n: number) => void }) {
  const acts = [useRef(newAct('lie')), useRef(newAct('lie')), useRef(newAct('lie'))]
  useFrame(() => {
    const c = cmd.current, now = performance.now()
    acts.forEach((a, k) => {
      const u = (now - c.t - k * 130) / 720
      if (solo >= 0 && solo !== k) { a.current.pose = 'sit'; a.current.hop = 0; return }
      if (u < 0) return
      if (c.a === 'jump') { a.current.pose = 'stand'; a.current.hop = u < 1 ? Math.sin(Math.PI * u) : 0 } else { a.current.pose = c.a as Pose; a.current.hop = 0 }
    })
  })
  return <>{PETS.map(([k, x], n) => <group key={k} position={[x * (solo === n ? 0.82 : 1), 0, solo === n ? 0.75 : 0]} rotation-y={-x * 0.12} onPointerDown={(e) => { e.stopPropagation(); petVoice(k); pick?.(n) }}><PetModel kind={k} act={acts[n]} /></group>)}</>
}

type Snap = () => Promise<Blob | null>
/** 캔버스 안에서 사진 찍는 손을 내어 준다. 무대 캔버스는 뒤가 비치니 사진에는 커튼 색과 바닥을 밑에 깐다 */
function Lens({ to }: { to: MutableRefObject<Snap | null> }) {
  const { gl, scene, camera } = useThree()
  if (import.meta.env.DEV) Object.assign(window, { eye: { camera, el: gl.domElement } }) // 시험이 3D 자리를 화면 자리로 바꿔 누를 수 있게
  to.current = () => new Promise((ok) => {
    gl.render(scene, camera)
    const s = gl.domElement, c = document.createElement('canvas'), g = c.getContext('2d')!
    c.width = 900; c.height = Math.round((s.height * 900) / s.width)
    g.fillStyle = '#f9b4c8'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#f3dcc8'; g.fillRect(0, c.height * 0.74, c.width, c.height)
    g.drawImage(s, 0, 0, c.width, c.height); c.toBlob(ok, 'image/jpeg', 0.86)
  })
  return null
}

export default function Show({ i, next, made, keep }: SceneProps) {
  const later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), cmd = useRef<Cmd>({ a: 'lie', t: 0 })
  const [seen, setSeen] = useState<string[]>(i > 0 ? ACTS : []), [now, setNow] = useState(''), [playing, setPlaying] = useState(-1), lens = useRef<Snap | null>(null), [flash, setFlash] = useState(0), [shot, setShot] = useState<string | null>(null), [solo, setSolo] = useState(-1)
  const want = i >= 1 && i <= 3 ? ORDER[i - 1] : '', ask = useAsk(want && !busy ? want : null, () => sayEn(shout(want))), free = i === 4
  useEffect(() => { if (import.meta.env.DEV) (window as unknown as { show: unknown }).show = cmd }, [])
  useEffect(() => {
    if (i === 0) tell('친구들이 공연을 하고 싶대! 그림을 하나씩 눌러 봐.', 'The friends want to put on a show! Tap each picture.')
    if (i === 1) tell('잘 듣고, 들리는 그림을 눌러 줘!', 'Listen, and tap what you hear!', shout(want))
    if (i === 2 || i === 3) later(() => sayEn(shout(want)), 500)
    if (i === 4) tell('이제 내 공연을 만들자! 그림을 차례로 고르고 재생 단추를 눌러 봐.', "Let's make a show! Pick the moves, then tap play.")
  }, [i])
  /** 친구들이 한다 */
  const act = (w: string) => { cmd.current = { a: w, t: performance.now() }; setNow(w); later(() => setNow(''), 700); if (w === 'jump') sfx.boing(); else sfx.pop(); sayEn(shout(w)) }
  const chip = (w: string) => {
    if (busy || playing >= 0) return
    if (i === 0) { act(w); if (!seen.includes(w)) { const s = [...seen, w]; setSeen(s); note(w, 'hear'); if (s.length === 3) step(1700) } return }
    if (want) { if (ask.pick(w)) { act(w); step(1900) } return }
    act(w); if (made.length < 3) keep([...made, w])
  }
  /** 내 공연: 고른 차례대로 한다 */
  const play = () => {
    if (playing >= 0 || !made.length) return
    made.forEach((w, k) => later(() => { setPlaying(k); act(w) }, k * 1700))
    later(() => { setPlaying(-1); cmd.current = { a: 'happy', t: performance.now() }; sfx.yay() }, made.length * 1700)
  }
  /** 공연 기념사진: 사진첩(동물 사진)에 남는다. 묻지 않고 바로 넣는다 */
  const snap = async () => { const b = await lens.current?.(); if (!b) return; sfx.snap(); setFlash((n) => n + 1); await keepPhoto('pet', b); setShot(URL.createObjectURL(b)); say('찰칵! 사진첩에 넣어 둘게.', 'Say cheese!'); award('photo') }
  return <>
    {SHOW.bg}
    <div className="sstage" data-solo={free ? solo : -1}><Stage3D at={SHOW.camera.at} fov={SHOW.camera.fov}><Lens to={lens} /><Light size={8} /><group position={[0, SHOW.floor.y, 0]}>
      <mesh position={[0, -0.12, 0]} receiveShadow><cylinderGeometry args={[SHOW.floor.r, SHOW.floor.r + 0.1, 0.24, 48]} /><meshLambertMaterial color={SHOW.floor.c} /></mesh>
      <Troupe cmd={cmd} solo={free ? solo : -1} pick={free ? (n) => { if (playing < 0) { setSolo((s) => (s === n ? -1 : n)); sfx.pop() } } : undefined} /></group></Stage3D></div>
    {free && <div className="sstrip">{[0, 1, 2].map((k) => <button key={k} type="button" className={`sq ${made[k] ? 'has' : ''} ${playing === k ? 'on' : ''}`} aria-label={made[k] ? `${WORDS[made[k]].text} 빼기` : '빈 차례'} onClick={() => { if (made[k] && playing < 0) { sfx.tap(); keep(made.filter((_, n) => n !== k)) } }}>{made[k] && PICS[made[k]]}</button>)}
      {made.length > 0 && <button type="button" className={`btn snap splaybtn ${playing < 0 ? 'call' : ''}`} aria-label="공연 시작" onClick={play}><svg viewBox="0 0 64 64"><path d="M22 14v36c0 3 3 5 6 3l26-18c2-1 2-5 0-6L28 11c-3-2-6 0-6 3z" fill="#fff" /></svg></button>}
      <Btn label="사진 찍기" className="snap splaybtn" onTap={() => { if (playing < 0) snap() }}><CameraIcon /></Btn></div>}
    {flash > 0 && <div key={flash} className="flash" />}
    {shot && <div className="shot"><img src={shot} alt="내가 찍은 사진" /><Btn label="좋아요" className="go" onTap={() => setShot(null)}><CheckIcon /></Btn></div>}
    <div className="schips">{ACTS.map((w) => <button key={w} type="button" className={`card eword ${ask.no === w ? 'no' : ''} ${ask.hint === w ? 'want' : ''} ${now === w ? 'open' : ''} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} aria-label={WORDS[w].text} data-w={w} onClick={() => chip(w)}>{PICS[w]}<b>{WORDS[w].text}</b></button>)}</div>
  </>
}
