import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { useGame, edit, upsert, newDoll, award, keepPhoto, go } from '../core/store'
import type { Doll, Slot, Stroke, Worn } from '../core/types'
import { COLORS, COLOR_NAMES } from '../core/colors'
import { named, say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { Btn, CameraIcon, DragCard, Hand, RoomBar, UndoIcon, PlusIcon, svgPoint, CheckIcon } from '../core/ui'
import { DollArt, DollSvg, EYE_COLORS, POSES, SKINS, faceBox, line, toFace } from '../doll/Doll'
import { NameTag } from '../core/NameTag'
import { sayName } from '../core/record'
import { HAIR, HAIR_COLORS, HAIR_COLOR_NAMES } from '../doll/hair'
import { WEAR, WearIcon, bySlot } from '../doll/wardrobe'
import { DECO, DECO_NAMES, Deco, DecoIcon } from '../doll/deco'
import { svgImage } from '../doll/paper'
import { BACKDROPS, Backdrop, TOOLS, ToolIcon } from './art'

type Tab = 'doll' | 'hair' | 'makeup' | 'nail' | 'clothes' | 'acc' | 'photo'
const VIEW: Record<Tab, number[]> = { doll: [-60, -110, 520, 760], hair: [-30, -110, 460, 460], makeup: [20, -20, 360, 330], nail: [0, 0, 400, 400], clothes: [-60, -110, 520, 760], acc: [-60, -110, 520, 760], photo: [-100, -110, 600, 800] }
const HELLO: Record<Tab, [string, string]> = {
  doll: ['누구를 꾸며 줄까?', 'Who shall we dress up?'], hair: ['머리를 감고, 말리고, 빗어 주자!', "Let's wash the hair!"], makeup: ['손가락으로 문질러서 칠해 봐!', 'Paint with your finger!'],
  nail: ['손톱을 문질러서 색칠해 봐!', "Let's paint the nails!"], clothes: ['옷을 끌어다가 입혀 줘!', 'Pick some clothes!'], acc: ['반짝반짝 꾸며 줄까?', "Let's add some sparkle!"], photo: ['멋진 자세로, 하나 둘 셋, 찰칵!', 'Say cheese!'],
}
const PAINT = ['#f2506e', '#ff8fb0', '#ff9d7a', '#ffcf5c', '#8fdcb8', '#7fc0f5', '#b394ee', '#8a5a6a', '#ffffff']
const CLOTHES: Slot[] = ['dress', 'top', 'bottom', 'socks', 'shoes'], ACC: Slot[] = ['hat', 'neck', 'ear', 'wings', 'hand', 'bag']
/** 종류 단추에 보여 줄 대표 물건 */
const FACE_OF: Record<Slot, string> = { dress: 'princess', top: 'tee', bottom: 'jeans', socks: 'candy', shoes: 'flat', hat: 'crown', neck: 'locket', ear: 'stars', wings: 'monarch', hand: 'wand', bag: 'heartbag' }
const HAIR_SAY: Record<string, string> = { shampoo: '샴푸로 문질러서 거품을 내 봐! 보글보글!', shower: '물로 거품을 씻어 내자! 쏴아!', dryer: '드라이기로 말려 주자! 위이잉!', comb: '빗으로 살살 빗어 줘!' }
const MAKE_SAY: Record<string, [string, string]> = {
  lip: ['립스틱! 입술에 문질러 봐.', 'Lipstick!'], blush: ['볼터치! 볼을 톡톡 해 봐.', 'Blush!'], lid: ['눈을 감았어! 눈 위를 문질러 봐.', 'Eyeshadow!'], art: ['얼굴에 그림을 그려 봐!', 'Face paint!'],
  glitter: ['반짝이 가루를 뿌려 봐!', 'Glitter!'], sticker: ['스티커를 콕 붙여 봐!', 'Stickers!'], sponge: ['스펀지로 문지르면 지워져!', 'Wipe, wipe!'],
}
/** 영어 모험에서 놀러 온 날 → 그날 낱말 옷·도구. 반짝이고, 처음 입히거나 고를 때마다 영어로 한 번, 다 하면 이어서 말한다 (lip·comb 은 화장·머리 도구) */
const EN_WEAR: Record<string, { ko: string; en: string; items: Record<string, string>; all: string }> = {
  'en:L05D01': { ko: '영어 모험에서 만난 옷이야! 반짝이는 티셔츠, 치마, 바지를 입혀 봐.', en: 'Shirt, skirt, pants!', items: { tee: 'A shirt!', pleat: 'A skirt!', jeans: 'Pants!' }, all: 'A shirt, a skirt, and pants! Looking good!' },
  'en:L05D02': { ko: '영어 모험에서 만난 옷이야! 반짝이는 양말, 장화, 가운을 입혀 봐.', en: 'Socks, boots, coat!', items: { ankle: 'Socks!', boots: 'Boots!', doctor: 'A coat!' }, all: 'Socks, boots, and a coat! Ready to go!' },
  'en:L05D05': { ko: '영어 모험에서 만난 낱말이야! 반짝이는 립스틱, 빗, 큰 리본을 찾아 봐.', en: 'Lipstick, comb, ribbon!', items: { lip: 'Lipstick!', comb: 'A comb! Brush, brush!', ribbon: 'A ribbon!' }, all: 'Lipstick, a comb, and a ribbon! So pretty!' },
}
type Change = (f: (d: Doll) => Doll, keep?: boolean) => void
const doll = (id: string) => useGame.getState().s.dolls.find((x) => x.id === id)!

export default function Studio() {
  const s = useGame((g) => g.s), d = s.dolls.find((x) => x.id === s.doll) ?? s.dolls[0]
  const [tab, setTab] = useState<Tab>('clothes')
  const past = useRef<Doll[]>([])
  const [asked] = useState(() => Object.keys(BACKDROPS)[1 + Math.floor(Math.random() * 7)])
  const [bg, setBg] = useState(asked)
  const [hop, setHop] = useState(0)
  const en = EN_WEAR[useGame((g) => g.arg) ?? ''], [got, setGot] = useState<string[]>([])
  const want = (k: string) => !!en?.items[k] && !got.includes(k)
  const hit = (k: string) => { if (!want(k)) return false; const u = [...got, k]; setGot(u); const e = en!; sayEn(u.length === Object.keys(e.items).length ? e.items[k] + ' ' + e.all : e.items[k]); return true }
  if (import.meta.env.DEV) (window as unknown as { enWear: unknown }).enWear = got
  const calls: Partial<Record<Tab, boolean>> = { makeup: want('lip'), hair: want('comb'), clothes: CLOTHES.some((sl) => bySlot(sl).some(want)), acc: ACC.some((sl) => bySlot(sl).some(want)) }

  const change: Change = (f, keep = true) => {
    const cur = doll(d.id)
    if (keep) past.current = [...past.current.slice(-29), cur]
    edit((g) => { g.dolls = upsert(g.dolls, { ...f(cur), at: Date.now() }) })
  }
  const undo = () => { const last = past.current.pop(); if (last) { edit((g) => { g.dolls = upsert(g.dolls, last) }); sfx.pop() } }
  const open = (t: Tab) => { setTab(t); say(...HELLO[t]) }
  useEffect(() => { if (en) say(en.ko, en.en); else say(BACKDROPS[asked].ask, BACKDROPS[asked].en) }, [asked])

  const wear = (id: string, c?: string) => {
    const w = WEAR[id]
    change((x) => {
      const on = { ...x.wear }
      if (on[w.slot]?.id === id && (!c || (id === 'beads' && on[w.slot]?.c === c))) delete on[w.slot]
      else {
        on[w.slot] = { id, c: c ?? w.c }
        // 원피스와 윗옷·아래옷은 함께 입지 않는다
        if (w.slot === 'dress') { delete on.top; delete on.bottom }
        if (w.slot === 'top' || w.slot === 'bottom') delete on.dress
      }
      return { ...x, wear: on }
    })
    sfx.wear(); setHop((n) => n + 1)
    const now = doll(d.id).wear[w.slot], cn = w.fixed ? undefined : COLOR_NAMES[now?.c ?? '']
    if (now && !hit(id)) say(cn ? `${cn[0]} ${w.name[0]}!` : `${w.name[0]}!`, cn ? `${cn[1]} ${w.name[1].replace(/^An? /, '')}!` : `${w.name[1]}!`)
    award('style')
  }
  const pickDoll = (id: string) => { past.current = []; edit((g) => { g.doll = id }) }

  const [tool, setTool] = useState('lip'), [color, setColor] = useState(PAINT[0]), [deco, setDeco] = useState('heart')
  const nailAt = useRef<((e: { clientX: number; clientY: number }) => number) | null>(null) // 화면 점 아래의 손톱 (끌어 붙이기)
  const [hairTool, setHairTool] = useState('shampoo')
  const tabs: [Tab, ReactNode][] = [['doll', <DollSvg d={d} box={faceBox} />], ['hair', <ToolIcon k="comb" />], ['makeup', <ToolIcon k="lip" />], ['nail', <NailIcon />], ['clothes', <WearIcon id="princess" />], ['acc', <WearIcon id="crown" />]]

  return <div className="room">
    <RoomBar>{tab !== 'photo' && past.current.length > 0 && <Btn label="되돌리기" onTap={undo}><UndoIcon /></Btn>}<Btn label="드레스 살롱" className="salonbtn" onTap={() => go('salon')}><img src={import.meta.env.BASE_URL + 'salon/d01.webp'} alt="" draggable={false} /></Btn></RoomBar>
    {tab === 'nail' ? <NailStage d={d} color={color} deco={tool === 'sticker' ? deco : null} change={change} at={nailAt} />
      : tab === 'photo' ? <PhotoStage d={d} bg={bg} />
        : <DollStage d={d} tab={tab} tool={tab === 'makeup' ? tool : tab === 'hair' ? hairTool : null} color={color} deco={deco} change={change} hop={hop} bg={asked} nextHair={setHairTool} />}
    {tab !== 'photo' && <div className="cam"><Btn label={HELLO.photo[0]} className="snap" onTap={() => open('photo')}><CameraIcon /></Btn></div>}
    <div className="tray">
      <div className="tabs">{tabs.map(([k, icon]) => <Btn key={k} label={HELLO[k][0]} className={calls[k] ? 'call' : ''} on={tab === k} onTap={() => open(k)}>{icon}</Btn>)}</div>

      {tab === 'doll' && <>
        <div className="cards">
          {s.dolls.map((x) => <button key={x.id} className={`card ${x.id === d.id ? 'on' : ''}`} aria-label={x.name || '내 인형'} onClick={() => { sfx.pop(); pickDoll(x.id); sayName(x, '안녕! 나는', x.name ? `안녕! 나는 ${named(x.name)}야!` : '안녕! 반가워!', 'Hello!') }}><DollSvg d={x} box={faceBox} /></button>)}
          <button className="card" aria-label="새 인형" onClick={() => {
            const i = s.dolls.length, n = newDoll({ skin: SKINS[(i * 2 + 1) % 6], eyes: i % 3, eyeColor: EYE_COLORS[i % 6], hair: { id: Object.keys(HAIR)[(i * 3) % 10], c: Object.keys(HAIR_COLORS)[(i * 7) % 10] } })
            edit((g) => { g.dolls = [...g.dolls, n] }); pickDoll(n.id); sfx.twinkle(); say('새 친구가 왔어! 예쁘게 꾸며 줘.', 'A new friend!')
          }}><PlusIcon /></button>
          <NameTag key={'n' + d.id} id={d.id} rec={d.rec} set={(at) => edit((g) => { g.dolls = g.dolls.map((x) => (x.id === d.id ? { ...x, rec: at } : x)) })}><DollSvg d={d} /></NameTag>
          {[0, 1, 2].map((e) => <button key={'e' + e} className={`card tool ${d.eyes === e ? 'on' : ''}`} aria-label={`눈 모양 ${e + 1}`} onClick={() => { sfx.pop(); change((x) => ({ ...x, eyes: e })) }}><DollSvg d={{ ...d, eyes: e, stickers: [], makeup: [] }} box="112 96 176 130" /></button>)}
        </div>
        <div><Dots list={SKINS} at={d.skin} name="피부색" pick={(c) => change((x) => ({ ...x, skin: c }))} /><Dots list={EYE_COLORS} at={d.eyeColor} name="눈 색" pick={(c) => change((x) => ({ ...x, eyeColor: c }))} /></div>
      </>}

      {tab === 'hair' && <>
        <div className="cards">
          {Object.keys(HAIR_SAY).map((k) => <button key={k} className={`card tool ${hairTool === k ? 'on' : ''} ${want(k) ? 'call' : ''}`} aria-label={HAIR_SAY[k]} onClick={() => { sfx.tap(); setHairTool(k); if (!hit(k)) say(HAIR_SAY[k]) }}><ToolIcon k={k} /></button>)}
          {Object.entries(HAIR).map(([k, h]) => <button key={k} className={`card ${d.hair.id === k ? 'on' : ''}`} aria-label={h.name[0]} onClick={() => { sfx.wear(); say(`${h.name[0]}!`, `${h.name[1]}!`); change((x) => ({ ...x, hair: { ...x.hair, id: k } })) }}><DollSvg d={{ ...d, hair: { ...d.hair, id: k }, wear: {}, stickers: [], makeup: [] }} box="-20 -50 440 410" /></button>)}
        </div>
        <div className="dots">{Object.entries(HAIR_COLORS).map(([k, c]) => <button key={k} className={`dot ${k === 'rainbow' ? 'rainbow' : ''} ${d.hair.c === k ? 'on' : ''}`} aria-label={HAIR_COLOR_NAMES[k][0]} style={k === 'rainbow' ? undefined : { background: c }} onClick={() => { sfx.twinkle(); say(`${HAIR_COLOR_NAMES[k][0]}!`, `${HAIR_COLOR_NAMES[k][1]}!`); change((x) => ({ ...x, hair: { ...x.hair, c: k } })) }} />)}</div>
      </>}

      {tab === 'makeup' && <>
        <div className="cards">
          {Object.entries(MAKE_SAY).map(([k, [ko, en]]) => <button key={k} className={`card tool ${tool === k ? 'on' : ''} ${want(k) ? 'call' : ''}`} aria-label={ko} onClick={() => { sfx.tap(); setTool(k); if (!hit(k)) say(ko, en) }}>{k === 'sticker' ? <DecoIcon k={deco} c={color} /> : <ToolIcon k={k} c={color} />}</button>)}
          {tool === 'sticker' && Object.keys(DECO).map((k) => <button key={k} className={`card ${deco === k ? 'on' : ''}`} aria-label={DECO_NAMES[k][0]} onClick={() => { sfx.pop(); setDeco(k); say(DECO_NAMES[k][0] + '!', DECO_NAMES[k][1] + '!') }}><DecoIcon k={k} c={color} /></button>)}
        </div>
        {tool !== 'sponge' ? <Dots list={PAINT} at={color} name="색" pick={setColor} /> : <i />}
      </>}

      {tab === 'nail' && <>
        <div className="cards">
          <button className={`card tool ${tool !== 'sticker' ? 'on' : ''}`} aria-label="매니큐어 붓" onClick={() => { sfx.tap(); setTool('art'); say('손톱을 문질러서 칠해 봐!') }}><ToolIcon k="art" c={color} /></button>
          {/* 손톱 스티커: 끌어서 손톱 위에 놓으면 붙는다 (톡 누르고 손톱을 콕 눌러도 붙는다) */}
          {['heart', 'star', 'flower', 'gem', 'sparkle', 'berry', 'moon', 'cat'].map((k) => <DragCard key={k} on={tool === 'sticker' && deco === k} label={DECO_NAMES[k][0]} art={<DecoIcon k={k} c={color} />}
            onTap={() => { sfx.pop(); setTool('sticker'); setDeco(k); say('끌어서 손톱 위에 놓아 봐!', 'Put it on a nail!') }}
            onDrop={(e) => { const i = nailAt.current?.(e) ?? -1; if (i < 0) { sfx.tap(); say('손톱 위에 놓아 봐!', 'Put it on a nail!'); return } change((o) => ({ ...o, nails: o.nails.map((n, j) => (j === i ? { ...n, k } : n)) })); sfx.pop(); award('nail'); setDeco(k) }} />)}
        </div>
        <Dots list={PAINT} at={color} name="색" pick={setColor} />
      </>}

      {(tab === 'clothes' || tab === 'acc') && <Closet key={tab} slots={tab === 'clothes' ? CLOTHES : ACC} d={d} wear={wear} want={want} />}

      {tab === 'photo' && <>
        <div className="cards">
          {Object.keys(POSES).map((k) => <button key={k} className={`card ${d.pose === k ? 'on' : ''}`} aria-label="자세" onClick={() => { sfx.whee(); change((x) => ({ ...x, pose: k })) }}><DollSvg d={{ ...d, pose: k }} box="-40 -110 480 740" /></button>)}
          {Object.entries(BACKDROPS).map(([k, b]) => <button key={k} className={`card pic ${bg === k ? 'on' : ''}`} aria-label={b.name} onClick={() => { sfx.pop(); setBg(k); say(b.name + '!', b.en) }}><svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice"><Backdrop k={k} /></svg></button>)}
        </div><i />
      </>}
    </div>
  </div>
}

const Dots = ({ list, at, name, pick }: { list: string[]; at: string; name: string; pick: (c: string) => void }) =>
  <div className="dots">{list.map((c, i) => <button key={c} className={`dot ${at === c ? 'on' : ''}`} aria-label={`${name} ${i + 1}`} style={{ background: c }} onClick={() => { sfx.tap(); pick(c) }} />)}</div>
const NailIcon = () => <svg viewBox="0 0 64 64"><rect x="18" y="26" width="28" height="32" rx="9" fill="#ff6f91" /><rect x="23" y="4" width="18" height="26" rx="6" fill="#8a6a7a" /><ellipse cx="26" cy="38" rx="3" ry="6" fill="#fff" opacity=".7" /></svg>

// ---------------------------------------------------------------- 옷장
function Closet({ slots, d, wear, want }: { slots: Slot[]; d: Doll; wear: (id: string, c?: string) => void; want: (id: string) => boolean }) {
  const [slot, setSlot] = useState<Slot>(() => slots.find((k) => bySlot(k).some(want)) ?? slots[0]) // 영어 모험 날이면 그날 옷이 있는 칸부터
  const on: Worn | undefined = d.wear[slot], beads = useGame((g) => g.s.beads)
  // 끌어다 입히기: 판 밖으로 끌면 옷이 손가락을 따라온다
  const [fly, setFly] = useState<{ id: string; x: number; y: number } | null>(null)
  const grab = useRef<{ id: string; x: number; y: number; go: boolean } | null>(null), skip = useRef(false)
  const move = (e: RPE) => {
    const g = grab.current
    if (!g) return
    if (!g.go && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 12) { g.go = true; e.currentTarget.setPointerCapture(e.pointerId) }
    if (g.go) setFly({ id: g.id, x: e.clientX, y: e.clientY })
  }
  const drop = (e: RPE, ok: boolean) => {
    const g = grab.current; grab.current = null; setFly(null)
    if (!g?.go) return
    skip.current = true; setTimeout(() => { skip.current = false }, 60)
    const t = document.querySelector('.tray')!.getBoundingClientRect()
    if (ok && (e.clientX < t.left || e.clientY < t.top)) wear(g.id, on?.id === g.id ? on.c : WEAR[g.id].c)
  }
  return <>
    <div className="cards">
      <div className="slots">{slots.map((k) => <button key={k} className={`chip ${slot === k ? 'on' : ''} ${slot !== k && bySlot(k).some(want) ? 'call' : ''}`} aria-label={WEAR[FACE_OF[k]].name[0] + ' 종류'} onClick={() => { sfx.tap(); setSlot(k) }}><WearIcon id={FACE_OF[k]} /></button>)}</div>
      {slot === 'neck' && [...beads].reverse().map((b) => { const c = b.list.join(), me = on?.id === 'beads' && on.c === c; return <button key={b.id} className={`card ${me ? 'on' : ''}`} aria-label="내가 만든 목걸이" onClick={() => wear('beads', c)}><WearIcon id="beads" c={c} /></button> })}
      {bySlot(slot).map((id) => <button key={id} className={`card ${on?.id === id ? 'on' : ''} ${want(id) ? 'call' : ''}`} aria-label={WEAR[id].name[0]}
        onPointerDown={(e) => { grab.current = { id, x: e.clientX, y: e.clientY, go: false } }} onPointerMove={move} onPointerUp={(e) => drop(e, true)} onPointerCancel={(e) => drop(e, false)}
        onClick={() => { if (!skip.current) wear(id) }}><WearIcon id={id} c={on?.id === id ? on.c : undefined} /></button>)}
    </div>
    <div className="dots">{on && !WEAR[on.id].fixed && Object.keys(COLORS).map((c) => <button key={c} className={`dot ${on.c === c ? 'on' : ''}`} aria-label={COLOR_NAMES[c][0]} style={{ background: COLORS[c] }} onClick={() => wear(on.id, c)} />)}</div>
    {fly && <div className="fly" style={{ left: fly.x, top: fly.y }}><WearIcon id={fly.id} /></div>}
  </>
}

// ---------------------------------------------------------------- 인형 무대 (화장·머리 감기 포함)
interface Foam { x: number; y: number; r: number }
const HINT: Record<string, { x: number; y: number }> = { lip: { x: 212, y: 232 }, blush: { x: 130, y: 220 }, lid: { x: 160, y: 168 }, art: { x: 280, y: 220 }, glitter: { x: 280, y: 200 }, sticker: { x: 270, y: 220 }, sponge: { x: 200, y: 200 } }
function DollStage({ d, tab, tool, color, deco, change, hop, bg, nextHair }: { d: Doll; tab: Tab; tool: string | null; color: string; deco: string; change: Change; hop: number; bg: string; nextHair: (k: string) => void }) {
  const svg = useRef<SVGSVGElement>(null), view = useRef(VIEW[tab].slice())
  // 얼굴로 다가가고 물러나는 카메라
  useEffect(() => {
    let raf = 0
    const to = VIEW[tab], f = () => {
      let far = 0
      view.current = view.current.map((v, i) => { far += Math.abs(to[i] - v); return v + (to[i] - v) * 0.16 })
      if (far < 0.5) view.current = to.slice()
      svg.current?.setAttribute('viewBox', view.current.join(' '))
      if (far >= 0.5) raf = requestAnimationFrame(f)
    }
    f()
    return () => cancelAnimationFrame(raf)
  }, [tab])

  const [live, setLive] = useState<Stroke | null>(null), pen = useRef<Stroke | null>(null)
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null)
  const [foam, setFoam] = useState<Foam[]>([]), [wet, setWet] = useState(0), [messy, setMessy] = useState(false), [shine, setShine] = useState(0)
  const work = useRef(0), beat = useRef(0), down = useRef(false)
  const [washed, setWashed] = useState(false)

  const now = useRef({ foam, wet })
  now.current = { foam, wet }
  const rubSound = (f: () => void) => { const t = performance.now(); if (t - beat.current > 110) { beat.current = t; f() } }
  const hair = (x: number, y: number) => {
    if (tool === 'shampoo') {
      // 머리 위라면 어디를 문질러도 거품이 난다
      if (y < 190) { setFoam((l) => [...l.slice(-64), { x: x + (Math.random() - 0.5) * 34, y: y + (Math.random() - 0.5) * 30, r: 9 + Math.random() * 13 }]); rubSound(sfx.foam) }
      if (++work.current >= 60) { work.current = 0; say('거품이 보글보글! 이제 물로 씻자.', 'So many bubbles!'); nextHair('shower') }
    } else if (tool === 'shower') {
      rubSound(sfx.water); setWet(1)
      const left = now.current.foam.filter((b) => Math.hypot(b.x - x, b.y - y - 20) > 46)
      if (now.current.foam.length && !left.length) { say('깨끗해졌다! 드라이기로 말려 줘.', 'All clean!'); nextHair('dryer') }
      now.current.foam = left; setFoam(left)
    } else if (tool === 'dryer') {
      rubSound(() => sfx.rub(0.5))
      if (!now.current.wet) return
      const w = Math.max(0, now.current.wet - 0.02)
      if (!w) { setMessy(true); say('다 말랐어! 이제 빗어 줄까?', 'All dry!'); nextHair('comb'); work.current = 0 }
      now.current.wet = w; setWet(w)
    } else if (tool === 'comb') {
      rubSound(() => sfx.rub(1.3))
      if (++work.current > 45) { work.current = 0; setMessy(false); setShine((n) => n + 1); sfx.twinkle(); say('찰랑찰랑! 정말 부드러워졌어.', 'So silky!') }
    }
  }
  const wipe = (x: number, y: number) => {
    rubSound(() => sfx.rub(0.8))
    change((o) => ({
      ...o,
      stickers: o.stickers.filter((s) => Math.hypot(s.x - x, s.y - y) > 20),
      makeup: o.makeup.flatMap((s) => {
        // 닿은 곳만 지우고 나머지 길은 남긴다
        const R = 15 + (s.t === 'blush' ? 8 : 0), out: Stroke[] = []
        let cur: number[] = []
        for (let i = 0; i < s.p.length; i += 2) {
          if (Math.hypot(s.p[i] - x, s.p[i + 1] - y) > R) cur.push(s.p[i], s.p[i + 1])
          else if (cur.length) { out.push({ ...s, p: cur }); cur = [] }
        }
        if (cur.length === s.p.length) return [s]
        if (cur.length) out.push({ ...s, p: cur })
        return out
      }),
    }), false)
  }
  const at = (e: { clientX: number; clientY: number }) => { const p = svgPoint(svg.current!, e); return { p, f: toFace(p.x, p.y).map((v) => Math.round(v * 10) / 10) } }
  const start = (e: RPE) => {
    if (!tool) return
    down.current = true
    svg.current!.setPointerCapture(e.pointerId)
    const { p, f: [x, y] } = at(e)
    setTip(p)
    if (tab === 'hair') { setWashed(true); return hair(x, y) }
    if (tool === 'sticker') { change((o) => ({ ...o, stickers: [...o.stickers.slice(-39), { k: deco, x, y, c: color, s: 1.3, r: Math.round(Math.random() * 30 - 15) }] })); sfx.pop(); award('makeup'); return }
    if (tool === 'sponge') { change((o) => o); return wipe(x, y) }
    pen.current = { t: tool, c: color, w: { lip: 11, blush: 24, lid: 13, art: 6, glitter: 5 }[tool] ?? 8, p: [x, y] }
    setLive({ ...pen.current })
    if (tool === 'glitter') sfx.twinkle(); else sfx.rub()
  }
  const moveTo = (e: RPE) => {
    if (!down.current || !tool) return
    const { p, f: [x, y] } = at(e)
    setTip(p)
    if (tab === 'hair') return hair(x, y)
    if (tool === 'sponge') return wipe(x, y)
    const s = pen.current
    if (!s) return
    const gap = ({ blush: 9, glitter: 10 } as Record<string, number>)[s.t] ?? 2.5
    if (Math.hypot(x - s.p[s.p.length - 2], y - s.p[s.p.length - 1]) < gap) return
    s.p = [...s.p, x, y]; setLive({ ...s })
    rubSound(() => (s.t === 'glitter' ? sfx.twinkle() : sfx.rub(s.t === 'lip' ? 1.2 : 0.9)))
  }
  const end = () => {
    down.current = false; setTip(null)
    const s = pen.current; pen.current = null; setLive(null)
    if (s) { change((o) => ({ ...o, makeup: [...o.makeup.slice(-160), s] })); award('makeup') }
  }
  const shown = useMemo(() => {
    const x = live ? { ...d, makeup: [...d.makeup, live] } : d
    // 머리를 감을 때는 모자를 잠깐 벗는다
    return tab === 'makeup' ? { ...x, pose: 'stand' } : tab === 'hair' ? { ...x, pose: 'stand', wear: { ...x.wear, hat: undefined } } : x
  }, [d, live, tab])
  const hint = !tip && (tab === 'makeup' ? (tool && !d.makeup.some((m) => m.t === tool) && tool !== 'sponge' ? tool : null) : null)

  return <div className="stage">
    <svg className="bgart" viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice"><Backdrop k="room" /></svg>
    <svg ref={svg} viewBox={view.current.join(' ')} onPointerDown={start} onPointerMove={moveTo} onPointerUp={end} onPointerCancel={end}>
      <g key={hop} className={hop ? 'hop' : ''}><DollArt d={shown} mood={tool === 'lid' && tab === 'makeup' ? 'closed' : foam.length ? 'joy' : 'open'} /></g>
      {tab === 'hair' && <g transform="translate(-54 -66.4) scale(1.27)" pointerEvents="none">
        {wet > 0 && <path d="M126 120Q134 92 158 80M180 112Q184 88 198 78M222 112Q222 90 232 78M274 124Q270 96 256 86" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity={wet * 0.7} />}
        {wet > 0 && [130, 165, 236, 272].map((x, i) => <path key={x} className="drip" style={{ animationDelay: i * 0.3 + 's' }} d={`M${x} 150q7 11 0 15-7-4 0-15z`} fill="#8fd0f5" opacity={wet} />)}
        {messy && <path d="M120 90q-26-14-24-34M160 66q-10-24 4-36M226 60q16-20 6-34M270 84q24-8 28-28M286 130q22 2 30-14M112 140q-22 0-30-16" fill="none" stroke={d.hair.c === 'rainbow' ? '#ff9fc0' : HAIR_COLORS[d.hair.c]} strokeWidth="7" strokeLinecap="round" />}
        {foam.map((b, i) => <g key={i}><circle cx={b.x} cy={b.y} r={b.r} fill="#fff" opacity=".92" /><circle cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.3} r={b.r * 0.3} fill="#d9efff" /></g>)}
        {shine > 0 && <g key={shine}>{[[130, 90], [200, 60], [270, 96], [160, 130], [246, 70]].map(([x, y], i) => <g key={x} className="spark" style={{ animationDelay: i * 0.1 + 's' }}><Deco k="sparkle" x={x} y={y} c="#fff8d6" s={1.6} /></g>)}</g>}
      </g>}
      {hint && <Hand {...HINT[hint]} d={hint === 'sticker' || hint === 'blush' ? 'tap' : 'rub'} />}
      {tab === 'hair' && !washed && <Hand x={200} y={10} d="rub" />}
      {tip && tool && tool !== 'sticker' && <g transform={`translate(${tip.x} ${tip.y})`} pointerEvents="none">{TOOLS[tool](color)}</g>}
    </svg>
    {tab !== 'makeup' && tab !== 'hair' && <div className="foot left"><button className="ask" aria-label="다시 물어보기" onClick={() => { sfx.tap(); say(BACKDROPS[bg].ask, BACKDROPS[bg].en) }}><svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice"><Backdrop k={bg} /></svg></button></div>}
  </div>
}

// ---------------------------------------------------------------- 손톱
const NAILS = [{ x: 78, y: 214, r: -38, s: 1.05 }, { x: 138, y: 92, r: -10, s: 1 }, { x: 206, y: 62, r: 0, s: 1.06 }, { x: 272, y: 88, r: 9, s: 1 }, { x: 330, y: 150, r: 20, s: 0.86 }]
const NAIL = 'M-19 22C-22-14-12-28 0-28S22-14 19 22Q0 32-19 22Z'
function NailStage({ d, color, deco, change, at }: { d: Doll; color: string; deco: string | null; change: Change; at: { current: ((e: { clientX: number; clientY: number }) => number) | null } }) {
  const svg = useRef<SVGSVGElement>(null), run = useRef<{ i: number; len: number; p: number[] } | null>(null), beat = useRef(0)
  const [live, setLive] = useState<{ i: number; p: number[] } | null>(null), [tip, setTip] = useState<DOMPoint | null>(null)
  const hit = (p: DOMPoint) => { let b = -1, m = 46; NAILS.forEach((n, i) => { const k = Math.hypot(p.x - n.x, p.y - n.y); if (k < m) { m = k; b = i } }); return b }
  at.current = (e) => (svg.current ? hit(svgPoint(svg.current, e)) : -1)
  const local = (i: number, p: DOMPoint) => { const n = NAILS[i], a = (-n.r * Math.PI) / 180, x = p.x - n.x, y = p.y - n.y; return [(x * Math.cos(a) - y * Math.sin(a)) / n.s, (x * Math.sin(a) + y * Math.cos(a)) / n.s] }
  const set = (i: number, v: Doll['nails'][0]) => change((o) => ({ ...o, nails: o.nails.map((n, k) => (k === i ? { ...n, ...v } : n)) }))
  const step = (e: RPE, first: boolean) => {
    const p = svgPoint(svg.current!, e), i = hit(p)
    setTip(p)
    if (i < 0) { run.current = null; setLive(null); return }
    if (deco) { if (first) { set(i, { k: d.nails[i].k === deco ? undefined : deco }); sfx.pop(); award('nail') } return }
    const q = local(i, p)
    if (!run.current || run.current.i !== i) run.current = { i, len: 0, p: q }
    else {
      const r = run.current, n = r.p.length
      r.len += Math.hypot(q[0] - r.p[n - 2], q[1] - r.p[n - 1]); r.p = [...r.p, ...q]
      if (performance.now() - beat.current > 110) { beat.current = performance.now(); sfx.rub(1.4) }
      // 어느 정도 문지르면 손톱이 꽉 찬다
      if (r.len > 130) { set(i, { c: color }); sfx.ding(); award('nail'); run.current = { i, len: -400, p: q } }
    }
    setLive(d.nails[i].c === color ? null : { i, p: run.current.p })
  }
  const end = () => { run.current = null; setLive(null); setTip(null) }
  return <div className="stage">
    <svg className="bgart" viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice"><rect x="-600" width="1800" height="800" fill="#e9f4ff" /><ellipse cx="300" cy="760" rx="420" ry="190" fill="#fff" /><ellipse cx="300" cy="770" rx="360" ry="160" fill="#ffe1ea" /></svg>
    {/* 위를 넉넉히 비운다: 휴대폰 가로에서 가운데 손톱 끝이 위쪽 단추 바로 밑이라, 칠하다가 단추가 눌려 방이 바뀌었다 */}
    <svg ref={svg} viewBox="-20 -80 440 500" onPointerDown={(e) => { svg.current!.setPointerCapture(e.pointerId); step(e, true) }} onPointerMove={(e) => { if (tip) step(e, false) }} onPointerUp={end} onPointerCancel={end}>
      <g stroke={d.skin} strokeLinecap="round" fill="none"><path d="M150 330 84 226" strokeWidth="50" /><path d="M164 290 140 104" strokeWidth="46" /><path d="M208 280 206 76" strokeWidth="49" /><path d="M248 286 270 100" strokeWidth="46" /><path d="M276 310 326 162" strokeWidth="40" /></g>
      <path d="M128 300C134 250 290 250 292 310 296 380 270 420 268 470H160C158 420 120 372 128 300Z" fill={d.skin} />
      <path d="M170 340q40 22 84-6" stroke="#00000012" strokeWidth="6" fill="none" strokeLinecap="round" />
      {NAILS.map((n, i) => { const v = d.nails[i] ?? {}; return <g key={i} transform={`translate(${n.x} ${n.y}) rotate(${n.r}) scale(${n.s})`}>
        <clipPath id={'nail' + i}><path d={NAIL} /></clipPath>
        <path d={NAIL} fill={v.c ?? '#ffd6d6'} stroke="#ffffff88" strokeWidth="2" />
        {live?.i === i && <path clipPath={`url(#nail${i})`} d={line(live.p)} stroke={color} strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        <ellipse cx="-8" cy="-10" rx="4" ry="10" fill="#fff" opacity=".55" />
        {v.k && <Deco k={v.k} c={v.c === '#ffffff' || !v.c ? 'pink' : 'white'} s={1.15} y={2} />}
      </g> })}
      {!d.nails.some((n) => n.c) && !tip && <Hand x={214} y={76} d="rub" />}
      {tip && !deco && <g transform={`translate(${tip.x} ${tip.y})`} pointerEvents="none">{TOOLS.art(color)}</g>}
    </svg>
  </div>
}

// ---------------------------------------------------------------- 사진
const DollPhoto = ({ d, bg }: { d: Doll; bg: string }) => <><Backdrop k={bg} /><ellipse cx="300" cy="716" rx="92" ry="16" fill="#6b4a3a" opacity=".16" /><g transform="translate(84 100) scale(1.02)"><DollArt d={d} /></g></>
function PhotoStage({ d, bg }: { d: Doll; bg: string }) {
  const [flash, setFlash] = useState(0), [shot, setShot] = useState<string | null>(null), busy = useRef(false)
  const snap = async () => {
    if (busy.current) return
    busy.current = true
    sfx.snap(); setFlash((n) => n + 1)
    try {
      const img = await svgImage(<DollPhoto d={d} bg={bg} />, '0 0 600 800', 720, 960), c = document.createElement('canvas')
      c.width = 720; c.height = 960; c.getContext('2d')!.drawImage(img, 0, 0)
      const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.86))
      if (b) { await keepPhoto('doll', b, d.id); setShot(URL.createObjectURL(b)); say('와, 멋진 사진이야! 집에 걸어 둘게.', 'What a lovely photo!'); award('photo') }
    } finally { busy.current = false }
  }
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot) }, [shot])
  return <div className="stage">
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice"><DollPhoto d={d} bg={bg} /></svg>
    <div className="foot"><Btn label="사진 찍기" className="snap big" onTap={snap}><CameraIcon /></Btn></div>
    {flash > 0 && <div className="flash" key={flash} />}
    {shot && <div className="shot"><img src={shot} alt="내가 찍은 사진" /><Btn label="좋아요" className="go" onTap={() => setShot(null)}><CheckIcon /></Btn></div>}
  </div>
}
