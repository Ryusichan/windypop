import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Dish } from '../core/types'
import { award, edit, keepPhoto, useGame } from '../core/store'
import { tone } from '../core/audio'
import { Ball, Box, Cyl } from '../core/kit'
import { PaperDoll, SPHERE, Stage3D, ease, mat } from '../core/three'
import { Btn, CameraIcon, CheckIcon, Confetti, DragCard, RoomBar } from '../core/ui'
import { Rig, Touch, rayAt, type Eye, type View } from '../core/view'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { Kid, type KidPose } from '../core/Kid'
import { Still } from '../core/still'
import type { V3 } from '../core/mover'
import { DishSvg } from '../cook/food'
import { PLANS } from '../blocks/plans'
import { Outdoors } from '../home/Home'
import { Bob, Bunting, CAKES, DishStand, Float, Friend, Mini, SAMPLE, newest } from '../home/rooms'

const CAKE: V3 = [0, 0.98, 0.25], CW = 1.9, MAXC = 10
const COUNT = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
const FIVE = ['#ff9fbc', '#9fd6f7', '#ffdf7e', '#9fe0c4', '#c9b3f2']
const samples: Dish[] = [SAMPLE, { ...SAMPLE, id: 's2', colors: { cream: 'sky' }, toppings: [{ k: 'star', x: 140, y: 164, c: 'butter' }, { k: 'heart', x: 200, y: 150, c: 'pink' }, { k: 'star', x: 260, y: 164, c: 'butter' }] }, { ...SAMPLE, id: 's3', colors: { cream: 'white' } }]
/** 초 꽂는 자리 (가운데부터 양옆으로) */
const spot = (i: number, n: number): V3 => { const u = n === 1 ? 0 : i / (n - 1) - 0.5; return [CAKE[0] + u * Math.min(0.92, n * 0.15), CAKE[1] + CW * 0.875 * 0.6 + (i % 2) * 0.07, CAKE[2] + 0.06 - (i % 2) * 0.03] }
// 생일 축하 노래 (1893년 가락, 저작권이 끝난 곡)
const SONG: [number, number][] = [[67, 0.75], [67, 0.25], [69, 1], [67, 1], [72, 1], [71, 2], [67, 0.75], [67, 0.25], [69, 1], [67, 1], [74, 1], [72, 2], [67, 0.75], [67, 0.25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2], [77, 0.75], [77, 0.25], [76, 1], [72, 1], [74, 1], [72, 2.5]]
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12)

type Step = 'cake' | 'candle' | 'sing' | 'fun'
/** 영어 모험에서 놀러 온 날: 8단계 2일(birthday·party), 3일(candle·balloon). 처음 꽂는 초, 잔치가 시작될 때, 처음 터뜨린 풍선에서 영어로 한 번씩 */
const EN_PARTY: Record<string, { ko: string; en: string; candle?: string; fun?: string; balloon?: string }> = {
  'en:L08D02': { ko: '영어 모험에서 만난 낱말이야! 생일잔치를 하자. 초를 꽂고, 불을 켜고, 후! 하고 꺼 봐.', en: "It's a birthday party!", fun: 'Happy birthday! What a fun party!' },
  'en:L08D03': { ko: '영어 모험에서 만난 낱말이야! 케이크에 초를 꽂고, 풍선도 터뜨려 보자.', en: 'Candles and balloons!', candle: 'A candle!', balloon: 'A balloon! Pop! Candles and balloons! What a party!' },
}
export default function Party() {
  const s = useGame((g) => g.s), arg = useGame((g) => g.arg), mine = s.dishes.filter((d) => CAKES.includes(d.recipe)).reverse()
  const [step, setStep] = useState<Step>(arg ? 'candle' : 'cake'), [dish, setDish] = useState<Dish>(() => s.dishes.find((d) => d.id === arg) ?? mine[0] ?? SAMPLE), [lit, setLit] = useState<boolean[]>([]), [dark, setDark] = useState(false), [yay, setYay] = useState(0), [gone, setGone] = useState<number[]>([]), [shot, setShot] = useState<string | null>(null), [flash, setFlash] = useState(0), [ready, setReady] = useState(false)
  const tall = innerWidth < innerHeight, view = useRef<View>({ yaw: 0, pitch: 0.13, dist: tall ? 7 : 8.4, at: [0, 1.5, 0], min: 4, max: 12, lo: 0.05, hi: 0.7, roam: 1, swing: 0.5 }), eye = useRef<Eye | null>(null), swipe = useRef(0), last = useRef({ x: 0, y: 0 }), song = useRef<number[]>([])
  const en = EN_PARTY[arg ?? ''], told = useRef<string[]>([]), tell = (k: 'candle' | 'fun' | 'balloon') => { const l = en?.[k]; if (!l || told.current.includes(k)) return false; told.current.push(k); sayEn(l); return true }
  if (import.meta.env.DEV) (window as unknown as { enParty: unknown }).enParty = told.current
  const near = (d: number, y: number) => { view.current = { ...view.current, dist: d * (tall ? 0.8 : 1), at: [0, y, 0], yaw: 0, pitch: 0.13 } }
  useEffect(() => { if (en) say(en.ko, en.en); else say(step === 'cake' ? '생일잔치를 하자! 어떤 케이크로 할까?' : '케이크를 톡톡 눌러서 초를 꽂아 봐!', 'Happy birthday!'); if (step === 'candle') near(5, 1.75) }, [])
  useEffect(() => () => { song.current.forEach(clearTimeout) }, [])
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot) }, [shot])

  const choose = (d: Dish) => { setDish(d); setStep('candle'); near(5, 1.75); sfx.yay(); say('맛있겠다! 케이크를 톡톡 눌러서 초를 꽂아 봐!', 'Put the candles on!') }
  const sing = () => {
    setStep('sing'); setDark(true); near(6, 1.7); say('불을 끌게. 다 같이 노래하자!', "Let's sing!")
    let t = 1500; for (const [n, b] of SONG) { const len = b * 430; song.current.push(window.setTimeout(() => { tone(hz(n), hz(n), len / 1000, 'triangle', 0.11); tone(hz(n - 12), hz(n - 12), len / 1000, 'sine', 0.05) }, t)); t += len }
    song.current.push(window.setTimeout(() => { setReady(true); say('소원을 빌고, 후! 하고 손가락으로 촛불을 쓱 밀어 봐!', 'Make a wish and blow!') }, t + 200))
  }
  const blow = (at: number[]) => {
    if (!at.length || step !== 'sing') return
    const next = lit.map((v, i) => v && !at.includes(i)); setLit(next); sfx.blow()
    if (next.some(Boolean)) return
    song.current.forEach(clearTimeout); setReady(true)
    setTimeout(() => { setDark(false); setStep('fun'); setYay((n) => n + 1); near(8.8, 1.6); sfx.yay(); if (!tell('fun')) say('우와! 생일 축하해! 풍선도 톡톡 터뜨려 봐!', 'Happy birthday to you!'); edit((g) => { g.pets = g.pets.map((p) => ({ ...p, joy: 100 })) }); setTimeout(() => award('party'), 2800) }, 700)
  }
  /** 손가락 가까이에 있는 촛불들 */
  const flames = (e: { clientX: number; clientY: number }, wide: number) => { const r = rayAt(eye.current, e); if (!r) return []; return lit.map((v, i) => [v, i] as const).filter(([v, i]) => { if (!v) return false; const p = spot(i, lit.length); return r.ray.distanceToPoint(new THREE.Vector3(p[0], p[1] + 0.32, p[2])) < wide }).map((x) => x[1]) }
  const balloons = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ p: [(i % 2 ? 1 : -1) * (1.2 + (i * 0.618 % 1) * 2), 2.5 + ((i * 0.37) % 1) * 1.1, -0.7 + ((i * 0.53) % 1) * 1.3] as V3, c: FIVE[i % 5] })), [])
  const touch = {
    onGrab: (e: { clientX: number; clientY: number }) => { last.current = { x: e.clientX, y: e.clientY }; swipe.current = 0; return step === 'sing' },
    onDrag: (e: { clientX: number; clientY: number }) => { swipe.current += Math.hypot(e.clientX - last.current.x, e.clientY - last.current.y); last.current = { x: e.clientX, y: e.clientY }; if (swipe.current > 24) blow(flames(e, 0.36)) },
    onTap: (e: { clientX: number; clientY: number }) => {
      const r = rayAt(eye.current, e); if (!r) return
      if (step === 'sing') return blow(flames(e, 0.4))
      if (r.ray.distanceToPoint(new THREE.Vector3(CAKE[0], CAKE[1] + 0.9, CAKE[2])) < 1) {
        if (step === 'candle') { if (lit.length < MAXC) { const n = lit.length; setLit([...lit, true]); sfx.pop(); if (!tell('candle')) say(COUNT[n] + '!', NUM[n] + '!') } else say('열 개나 꽂았어! 이제 불을 켜자!', 'Ten candles!'); return }
        if (step === 'fun') { sfx.munch(); say('냠냠! 맛있다!', 'Yummy!'); return }
      }
      if (step === 'fun') { const i = balloons.findIndex((b, k) => !gone.includes(k) && r.ray.distanceToPoint(new THREE.Vector3(...b.p)) < 0.36); if (i >= 0) { sfx.snap(); sfx.pop(); setGone([...gone, i]); setYay((n) => n + 1); tell('balloon'); if (gone.length + 1 === balloons.length) setTimeout(() => setGone([]), 2500) } else sfx.twinkle() }
    },
  }
  const snap = async () => { const b = await eye.current?.shot(900); if (!b) return; sfx.snap(); setFlash((n) => n + 1); await keepPhoto('party', b, dish.id); setShot(URL.createObjectURL(b)); say('찰칵! 잔치 사진이야!', 'Say cheese!'); award('photo') }
  const anew = () => { setLit([]); setGone([]); setReady(false); setStep('cake'); near(8.4, 1.5); say('또 잔치하자! 어떤 케이크로 할까?', 'Another party!') }

  const guests = s.dolls.slice(0, 4), joy = step === 'fun' || step === 'sing'
  // 3D 아이도 손님이다: 노래할 때 박수, 촛불을 끄거나 풍선이 터지면 만세, 그 뒤로는 춤
  const kid = useRef<KidPose>('wave')
  useEffect(() => { if (step === 'sing') kid.current = 'clap'; else if (step === 'fun') { kid.current = 'cheer'; const t = setTimeout(() => { kid.current = 'dance' }, 2200); return () => clearTimeout(t) } else kid.current = 'wave' }, [step, yay])
  return <div className="room full party" style={{ background: dark ? '#5d5580' : '#cfeafc' }}>
    <div className="stage"><Touch view={view} eye={eye} {...touch}><Stage3D fov={34} at={[0, 3, 10]}><Rig view={view} eye={eye} speed={3.5} /><Mood dark={dark} />
      <Still><group position-y={-0.01}><Outdoors /></group><group position={[0, 0, -5.4]} rotation-y={-0.25}><Mini blocks={newest(s) ?? PLANS.castle.blocks} k={0.4} /></group>
      <group position={[0, 0.95, 0]}><Bunting w={6.4} y={2.35} z={-0.9} n={17} /></group>{[-3.25, 3.25].map((x) => <Cyl key={x} p={[x, 1.65, -0.9]} a={0.05} b={0.06} h={3.3} c="#ffffff" n={10} />)}
      <Box p={[0, 0.47, 0]} s={[3, 0.92, 1.1]} c="#fffaf3" e={0.12} /><Box p={[0, 0.89, 0]} s={[3.12, 0.18, 1.22]} c="#ff9fbc" e={0.08} />{Array.from({ length: 9 }, (_, i) => <Ball key={i} p={[-1.4 + i * 0.35, 0.78, 0.58]} s={[0.17, 0.12, 0.05]} c="#ffc2d1" />)}</Still>
      <group position={CAKE}><DishStand d={dish} w={CW} /></group>{lit.map((v, i) => <Candle key={i} p={spot(i, lit.length)} c={FIVE[i % 5]} on={v && step !== 'candle'} />)}
      {guests.map((d, i) => { const n = guests.length, x = [-1.75, 1.75, -2.75, 2.75][i]; return <group key={d.id} position={[x, 0, i > 1 || n < 3 ? 0.1 : 0.15]}><Bob by={joy ? 0.18 : 0.04} at={i * 1.3}><PaperDoll d={d} h={1.75} mood={joy ? 'joy' : 'open'} /></Bob></group> })}
      <group position={[[-1.75, 1.75, -2.75, 2.75, -3.75][guests.length], 0, 0.2]} rotation-y={[0.25, -0.25, 0.35, -0.35, 0.45][guests.length]}><Kid pose={kid} h={1.45} /></group>
      {/* 친구가 많아도 모두 화면 안에 선다: 사이를 좁히고 앞뒤로 엇갈려 세운다 */}
      {s.pets.map((p, i) => { const n = s.pets.length, gap = Math.min(0.9, 5.2 / Math.max(1, n - 1)), x = (i - (n - 1) / 2) * gap; return <Friend key={p.id} pet={p} p={[x, 0, 1.25 + (i % 2) * (n > 4 ? 0.45 : 0.1)]} r={-x * 0.12} size={n > 4 ? 0.54 : 0.62} pose={step === 'fun' ? 'happy' : 'sit'} hat={['pink', 'sky', 'butter', 'mint'][i % 4]} /> })}
      {balloons.map((b, i) => !gone.includes(i) && <Float key={i} at={i}><Ball p={b.p} s={[0.27, 0.33, 0.27]} c={b.c} /><Cyl p={[b.p[0], b.p[1] - 0.75, b.p[2]]} a={0.007} b={0.007} h={0.85} c="#ffffff" n={5} /></Float>)}
    </Stage3D></Touch></div>
    <RoomBar />
    {step === 'cake' && <div className="tray mini"><div className="cards">{[...mine.slice(0, 12), ...samples].map((d) => <DragCard key={d.id} label="케이크" on={d.id === dish.id} art={<DishSvg d={d} />} onTap={() => choose(d)} onDrop={() => choose(d)} />)}</div></div>}
    {step === 'candle' && lit.length > 0 && <div className="foot"><Btn label="촛불 켜기" className="go big call" onTap={sing}><FlameIcon /></Btn></div>}
    {step === 'sing' && ready && <div className="foot"><span className="blowhand"><svg viewBox="-110 -20 220 130"><g className="hand rub"><path d="M0 0c-7 0-11 5-11 11v36l-9-8c-5-4-12-3-14 2-2 4-1 7 1 10l18 27c4 6 9 9 17 9h15c12 0 20-8 22-19l4-25c1-7-3-12-9-12-3 0-5 1-7 3-1-5-4-7-9-7-3 0-6 1-8 4-1-4-4-6-8-6V11C12 5 7 0 0 0z" fill="#fff" stroke="#f3b79b" strokeWidth="5" strokeLinejoin="round" /></g></svg></span></div>}
    {step === 'fun' && <div className="foot"><Btn label="또 잔치하기" className="big" onTap={anew}><CakeIcon /></Btn><Btn label="사진 찍기" className="snap big" onTap={snap}><CameraIcon /></Btn></div>}
    <Confetti k={yay} />{flash > 0 && <div className="flash" key={flash} />}
    {shot && <div className="shot"><img src={shot} alt="잔치 사진" /><Btn label="좋아요" className="go" onTap={() => setShot(null)}><CheckIcon /></Btn></div>}
  </div>
}
function Mood({ dark }: { dark: boolean }) {
  const h = useRef<THREE.HemisphereLight>(null), d = useRef<THREE.DirectionalLight>(null), bg = useRef(new THREE.Color('#cfeafc')), to = useMemo(() => new THREE.Color(), [])
  useFrame(({ scene }, dt) => { const k = Math.min(dt, 0.05); if (h.current) h.current.intensity = ease(h.current.intensity, dark ? 0.8 : 2, 2.5, k); if (d.current) d.current.intensity = ease(d.current.intensity, dark ? 0.3 : 1.5, 2.5, k); bg.current.lerp(to.set(dark ? '#5d5580' : '#cfeafc'), 1 - Math.exp(-2.5 * k)); scene.background = bg.current })
  return <><hemisphereLight ref={h} args={['#ffffff', '#ffe0d2', 2]} /><directionalLight ref={d} position={[4, 8, 9]} intensity={1.5} color="#fff3e2" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} /></>
}
function Candle({ p, c, on }: { p: V3; c: string; on: boolean }) {
  const f = useRef<THREE.Group>(null), o = useRef(0)
  useFrame(({ clock }, dt) => { const g = f.current; if (!g) return; o.current = ease(o.current, on ? 1 : 0, 10, Math.min(dt, 0.05)); const t = clock.elapsedTime * 9 + p[0] * 20; g.visible = o.current > 0.03; g.scale.set(o.current * (1 + Math.sin(t) * 0.1), o.current * (1 + Math.sin(t * 1.3) * 0.16), o.current); g.rotation.z = Math.sin(t * 0.7) * 0.12 })
  return <group position={p}><mesh material={mat(c)} position-y={0.1}><cylinderGeometry args={[0.032, 0.032, 0.34, 12]} /></mesh>{[0, 0.1, 0.2].map((y) => <mesh key={y} material={mat('#ffffff')} position-y={y} rotation-z={0.4}><cylinderGeometry args={[0.034, 0.034, 0.03, 12]} /></mesh>)}
    <group ref={f} position-y={0.33} visible={false}><mesh geometry={SPHERE} scale={[0.17, 0.2, 0.1]}><meshBasicMaterial color="#ffd27a" transparent opacity={0.25} depthWrite={false} /></mesh><mesh geometry={SPHERE} scale={[0.045, 0.085, 0.045]}><meshBasicMaterial color="#ffb13d" /></mesh><mesh geometry={SPHERE} position={[0, -0.02, 0.03]} scale={[0.024, 0.045, 0.024]}><meshBasicMaterial color="#fff6c9" /></mesh></group></group>
}
const FlameIcon = () => <svg viewBox="0 0 64 64"><rect x="25" y="32" width="14" height="27" rx="5" fill="#fff" /><path d="M25 42l14-6M25 52l14-6" stroke="#ff9fbc" strokeWidth="5" /><path d="M32 4Q45 18 41 26 38 32 32 32T23 26Q19 18 32 4Z" fill="#ffd166" /><path d="M32 16q6 7 4 11-4 4-8 0-2-4 4-11Z" fill="#fff6c9" /></svg>
const CakeIcon = () => <svg viewBox="0 0 64 64"><rect x="8" y="32" width="48" height="24" rx="8" fill="#ffd9a8" /><path d="M8 36Q8 26 18 26H46Q56 26 56 36 52 44 46 38 40 46 32 38 24 46 18 38 12 44 8 36Z" fill="#ff9fbc" /><rect x="29" y="12" width="6" height="15" rx="3" fill="#9fd6f7" /><ellipse cx="32" cy="8" rx="4" ry="6" fill="#ffc94d" /></svg>
