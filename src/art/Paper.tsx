// 그림 책상. 세 겹이다: 채우기(아래) · 크레용(가운데) · 밑그림 선(맨 위).
// 그래서 크레용이 선을 덮지 않고, 물감 통은 칸 하나를 깨끗하게 채운다.
import { useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { award, edit, save, uid, useGame } from '../core/store'
import * as db from '../core/db'
import type { Photo } from '../core/types'
import { COLORS, COLOR_NAMES } from '../core/colors'
import { Btn, CheckIcon, Confetti, Hand, RoomBar, UndoIcon } from '../core/ui'
import { ALIVE, Alive, aliveSay } from './Alive'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { DECO, DECO_NAMES, Deco, DecoIcon } from '../doll/deco'
import { svgImage } from '../doll/paper'
import { PAGES, PageArt, homeUrl, isHome } from './pages'

const W = 1000, H = 750
type Tool = 'crayon' | 'brush' | 'mirror' | 'rainbow' | 'glitter' | 'bucket' | 'stamp' | 'eraser'
const I = (c: ReactNode) => <svg viewBox="0 0 64 64">{c}</svg>
const TOOLS: [Tool, string, string, (c: string) => ReactNode][] = [
  ['crayon', '크레용! 쓱쓱 그려 봐.', 'Crayon!', (c) => I(<g transform="rotate(35 32 32)"><path d="M22 18 32 2 42 18V58Q42 62 38 62H26Q22 62 22 58Z" fill={c} /><path d="M22 24H42V48H22Z" fill="#fff" opacity=".75" /><path d="M22 30q10 6 20 0M22 40q10 6 20 0" fill="none" stroke={c} strokeWidth="4" /></g>)],
  ['bucket', '물감 통! 채우고 싶은 칸을 톡 눌러 봐.', 'Paint bucket!', (c) => I(<><path d="M14 26 38 12 54 36 30 52Q26 54 23 50L13 32Q12 28 14 26Z" fill="#dfe7ee" /><path d="M14 27Q32 30 46 24L54 36 30 52Q26 54 23 50Z" fill={c} /><path d="M20 22Q18 4 34 8" fill="none" stroke="#b8c6d3" strokeWidth="4" strokeLinecap="round" /><path d="M54 38q-9 13 0 18 9-5 0-18z" fill={c} /></>)],
  ['brush', '붓! 부드럽게 칠해 봐.', 'A brush!', (c) => I(<g transform="rotate(40 32 32)"><path d="M32 2Q20 14 24 26H40Q44 14 32 2Z" fill={c} /><rect x="23" y="25" width="18" height="9" rx="3" fill="#ffd166" /><path d="M26 34H38L35 62H29Z" fill="#c99468" /></g>)],
  // 거울 붓: 한쪽에 그리면 가운데 선 건너편에도 똑같이 그려진다 (나비 날개처럼)
  ['mirror', '거울 붓! 한쪽에 그리면 반대쪽에도 똑같이 그려져.', 'Mirror brush!', (c) => I(<><path d="M32 4V60" stroke="#b8c6d3" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" /><path d="M26 14Q8 18 10 34 12 48 26 50" fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" /><path d="M38 14Q56 18 54 34 52 48 38 50" fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" opacity=".7" /><circle cx="20" cy="32" r="5" fill={c} /><circle cx="44" cy="32" r="5" fill={c} opacity=".7" /></>)],
  ['rainbow', '무지개 크레용! 쭉 그어 봐.', 'Rainbow!', () => I(<>{['#ff8fa3', '#ffbe8a', '#ffe58a', '#9fe0c4', '#9fd6f7', '#c9b3f2'].map((c, i) => <path key={c} d={`M${6 + i * 4.5} 50A${26 - i * 4.5} ${26 - i * 4.5} 0 0 1 ${58 - i * 4.5} 50`} fill="none" stroke={c} strokeWidth="5" />)}</>)],
  ['glitter', '반짝이 풀! 반짝반짝!', 'Glitter!', (c) => I(<><rect x="20" y="24" width="24" height="36" rx="8" fill={c} /><path d="M24 24 30 8H34L40 24Z" fill="#fff3b8" /><g transform="translate(32 42)"><Deco k="star" c="#fff6c9" s={0.9} /></g><g transform="translate(52 14)"><Deco k="sparkle" c="#ffd166" s={0.8} /></g><g transform="translate(12 16)"><Deco k="sparkle" c={c} s={0.6} /></g></>)],
  ['stamp', '도장! 콕콕 찍어 봐.', 'Stamps!', () => null],
  ['eraser', '지우개! 쓱쓱 지워 봐.', 'Eraser!', () => I(<g transform="rotate(-28 32 32)"><rect x="8" y="20" width="48" height="26" rx="8" fill="#ff9fbc" /><rect x="26" y="20" width="30" height="26" rx="6" fill="#9fd6f7" /><path d="M26 20V46" stroke="#fff" strokeWidth="4" /></g>)],
]
const StampTool = ({ c, k }: { c: string; k: string }) => <svg viewBox="0 0 64 64"><path d="M25 6H39Q45 6 43 13L39 25H47Q53 25 53 31V36H11V31Q11 25 17 25H25L21 13Q19 6 25 6Z" fill="#e3b98a" /><rect x="9" y="35" width="46" height="7" rx="3.5" fill="#c99468" /><g transform="translate(32 53)"><Deco k={k} c={c} s={0.95} /></g></svg>

/** 그림용 색: 놀이의 12색에 살구빛·회색·밤색·검은색을 더한다 */
const INKS: [string, string][] = [...Object.entries(COLORS).map(([k, c]) => [c, COLOR_NAMES[k][0]] as [string, string]), ['#ffffff', '하얀색'], ['#ffdfc9', '살구빛'], ['#aab4bf', '회색'], ['#6b4a3a', '밤색'], ['#4a4250', '검은색'], ['#e0b44c', '금색'], ['#d3dae2', '은색']]
const SIZE = [12, 26, 52]
/** 영어 모험 1단계 3일(red·blue·yellow), 5단계 6일(purple·black·brown)·7일(gray·gold·silver)에서 놀러 오면: 세 색이 반짝이고, 누르면 영어로 말한다. 세 색으로 다 그리면 영어로 칭찬 (안 해도 그만) */
const EN_INKS: Record<string, Record<string, string>> = { L01D03: { [COLORS.red]: 'Red', [COLORS.blue]: 'Blue', [COLORS.butter]: 'Yellow' }, L05D06: { [COLORS.purple]: 'Purple', '#4a4250': 'Black', [COLORS.brown]: 'Brown' }, L05D07: { '#aab4bf': 'Gray', '#e0b44c': 'Gold', '#d3dae2': 'Silver' } }

/** 영어 모험 5단계 12일(paint·draw·color): 크레용·붓·물감 통이 반짝이고, 누르면 영어로. 셋으로 다 그리면 영어로 칭찬 */
const EN_TOOLS: Record<string, Partial<Record<Tool, string>>> = { L05D12: { crayon: 'Draw!', brush: 'Paint!', bucket: 'Color!' } }

const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c }
const ctx = (c: HTMLCanvasElement) => c.getContext('2d', { willReadFrequently: true })!
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }

/** 선으로 막힌 한 칸을 채운다. 선 위를 눌렀으면 가장 가까운 칸을 찾는다 */
function flood(wall: Uint8Array, px: number, py: number): Uint8Array | null {
  let sx = Math.round(px), sy = Math.round(py)
  if (sx < 0 || sy < 0 || sx >= W || sy >= H) return null
  if (wall[sy * W + sx]) {
    let found = false
    for (let r = 2; r < 24 && !found; r += 2) for (let a = 0; a < 16; a++) {
      const x = Math.round(px + Math.cos(a * 0.3927) * r), y = Math.round(py + Math.sin(a * 0.3927) * r)
      if (x >= 0 && y >= 0 && x < W && y < H && !wall[y * W + x]) { sx = x; sy = y; found = true; break }
    }
    if (!found) return null
  }
  const on = new Uint8Array(W * H), stack = [sy * W + sx]
  while (stack.length) {
    let i = stack.pop()!; if (on[i] || wall[i]) continue
    const y = (i / W) | 0; while (i > y * W && !wall[i - 1] && !on[i - 1]) i--
    let up = false, down = false
    for (; i < (y + 1) * W && !wall[i] && !on[i]; i++) {
      on[i] = 1
      if (y > 0) { const j = i - W, open = !wall[j] && !on[j]; if (open && !up) stack.push(j); up = open }
      if (y < H - 1) { const j = i + W, open = !wall[j] && !on[j]; if (open && !down) stack.push(j); down = open }
    }
  }
  return on
}

/** 저장해 둔 그림인가 */
export const isArt = (id?: string) => save().photos.find((p) => p.id === id && p.kind === 'art')

type P = { x: number; y: number }
interface Old { layer: 'fill' | 'pen'; img: ImageData }
export function Paper({ page, pic, back }: { /** 밑그림 이름 ('' 이면 빈 종이) */ page: string; pic?: Photo; back: () => void }) {
  const view = useRef<HTMLCanvasElement>(null), fill = useRef<HTMLCanvasElement>(), pen = useRef<HTMLCanvasElement>(), wall = useRef<Uint8Array | null>(null), lines = useRef<HTMLCanvasElement | null>(null)
  fill.current ??= sheet(); pen.current ??= sheet()
  const arg = useGame((g) => g.arg), en = arg?.startsWith('en:') ? EN_INKS[arg.slice(3)] : undefined, [used, setUsed] = useState<string[]>([])
  const enTool = arg?.startsWith('en:') ? EN_TOOLS[arg.slice(3)] : undefined, [tooled, setTooled] = useState<string[]>([])
  const [tool, setTool] = useState<Tool>(page ? 'bucket' : 'crayon'), [ink, setInk] = useState('#ff9fbc'), [size, setSize] = useState(1), [deco, setDeco] = useState('heart'), [ready, setReady] = useState(false), [undos, setUndos] = useState(0), [yay, setYay] = useState(0), [touched, setTouched] = useState(!!pic)
  const old = useRef<Old[]>([]), fingers = useRef(new Map<number, P>()), hue = useRef(0), id = useRef(pic?.id ?? uid()), timer = useRef(0), raf = useRef(0), beat = useRef(0), stamps = useRef(new Map<string, HTMLImageElement>()), dirty = useRef(false), leave = useRef(0)

  const paintAll = (g: CanvasRenderingContext2D) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.drawImage(fill.current!, 0, 0); g.drawImage(pen.current!, 0, 0); if (lines.current) g.drawImage(lines.current, 0, 0) }
  const show = () => { cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(() => { const g = view.current?.getContext('2d'); if (g) paintAll(g) }) }

  // 저절로 저장: 완성 그림 하나와 겹 두 장
  const keep = async () => {
    dirty.current = false
    const c = sheet(); paintAll(c.getContext('2d')!)
    const blob = (x: HTMLCanvasElement, t: string) => new Promise<Blob | null>((ok) => x.toBlob(ok, t, 0.88))
    const [all, f, p] = await Promise.all([blob(c, 'image/jpeg'), blob(fill.current!, 'image/png'), blob(pen.current!, 'image/png')])
    if (!all || !f || !p) return
    try { await db.put('photo', id.current, all); await db.put('photo', id.current + ':f', f); await db.put('photo', id.current + ':p', p) } catch (e) { console.warn('그림을 저장하지 못했어요', e); return }
    edit((s) => { const it: Photo = { id: id.current, kind: 'art', at: Date.now(), of: page || undefined }; s.photos = [it, ...s.photos.filter((x) => x.id !== it.id)] })
  }

  useEffect(() => {
    let live = true
    void (async () => {
      if (page) {
        const img = isHome(page) ? await new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = homeUrl(page) }) : await svgImage(<PageArt k={page} />, '0 0 800 600', W, H), c = sheet(), g = ctx(c); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H)
        // 흰 바탕에서 선만 뽑는다: 어두운 만큼 진하게
        const d = g.getImageData(0, 0, W, H), w = new Uint8Array(W * H), [r0, g0, b0] = rgb('#9a7462')
        for (let i = 0; i < w.length; i++) { const a = Math.min(255, (255 - d.data[i * 4 + 2]) * 1.63); d.data[i * 4] = r0; d.data[i * 4 + 1] = g0; d.data[i * 4 + 2] = b0; d.data[i * 4 + 3] = a; if (a > 150) w[i] = 1 }
        g.putImageData(d, 0, 0); lines.current = c; wall.current = w
      }
      if (pic) {
        const f = await db.get<Blob>('photo', pic.id + ':f'), p = await db.get<Blob>('photo', pic.id + ':p')
        if (f) ctx(fill.current!).drawImage(await createImageBitmap(f), 0, 0)
        if (p) ctx(pen.current!).drawImage(await createImageBitmap(p), 0, 0)
        // 겹이 없으면(다른 기기에서 옮겨 왔을 때) 완성 그림을 바탕으로 깐다
        if (!f && !p) { const all = await db.get<Blob>('photo', pic.id); if (all) ctx(fill.current!).drawImage(await createImageBitmap(all), 0, 0, W, H) }
      }
      if (!live) return
      setReady(true); show()
    })()
    say(pic ? '네가 그린 그림이네! 더 그려 볼까?' : page ? `${PAGES[page] ? PAGES[page].name[0] + '! ' : ''}무슨 색으로 칠할까?` : '하얀 종이야! 마음껏 그려 봐!', pic ? "Let's draw more!" : page ? (PAGES[page] ? `${PAGES[page].name[1]}!` : 'What colour?') : 'Draw anything!')
    // 나갈 때 아직 저장하지 않은 그림을 남긴다
    return () => { live = false; cancelAnimationFrame(raf.current); clearTimeout(timer.current); clearTimeout(leave.current); if (dirty.current) void keep() }
  }, [])

  // 종이 위에서는 브라우저의 밀기·누르기 몸짓을 끈다. 켜 두면 빠르게 그은 바로 뒤의 단추 누르기가 먹히지 않는다
  useEffect(() => { const c = view.current!, no = (e: TouchEvent) => e.preventDefault(); c.addEventListener('touchstart', no, { passive: false }); return () => c.removeEventListener('touchstart', no) }, [])

  const changed = () => {
    if (enTool?.[tool] && !tooled.includes(tool)) { const u = [...tooled, tool]; setTooled(u); if (u.length === Object.keys(enTool).length) window.setTimeout(() => { sfx.yay(); sayEn('Paint, draw, and color! Beautiful!') }, 600) }
    if (en && en[ink] && tool !== 'eraser' && !used.includes(ink)) { const u = [...used, ink]; setUsed(u); if (u.length === Object.keys(en).length) window.setTimeout(() => { sfx.yay(); sayEn(`${Object.values(en).join(', ').replace(/, ([^,]+)$/, ', and $1')}! Beautiful!`) }, 600) }
    dirty.current = true; setTouched(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => void keep(), 1500) }
  const layerOf = (l: Old['layer']) => ctx((l === 'fill' ? fill : pen).current!)
  const remember = (layer: Old['layer']) => { old.current = [...old.current.slice(-7), { layer, img: layerOf(layer).getImageData(0, 0, W, H) }]; setUndos(old.current.length) }
  const undo = () => { const o = old.current.pop(); if (!o) return; layerOf(o.layer).putImageData(o.img, 0, 0); setUndos(old.current.length); sfx.pop(); show(); changed() }

  const at = (e: { clientX: number; clientY: number }): P => { const b = view.current!.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * W, y: ((e.clientY - b.top) / b.height) * H } }
  const stampImg = async (k: string, c: string) => { const key = k + c, was = stamps.current.get(key); if (was) return was; const m = await svgImage(<Deco k={k} c={c} />, '-13 -13 26 26', 220, 220); stamps.current.set(key, m); return m }
  useEffect(() => { if (tool === 'stamp') void stampImg(deco, ink) }, [tool, deco, ink])

  const line = (a: P, b: P) => {
    const g = ctx(pen.current!), w = SIZE[size], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy)
    const seg = (u: number, v: number) => { g.beginPath(); g.moveTo(a.x + dx * u, a.y + dy * u); g.lineTo(a.x + dx * v + 0.01, a.y + dy * v); g.stroke() }
    g.lineCap = g.lineJoin = 'round'
    if (tool === 'glitter') for (let i = 0; i < Math.max(3, (d * (w + 20)) / 90); i++) {
      // 별 알갱이를 흩뿌린다
      const u = Math.random(), r = Math.sqrt(Math.random()) * w * 0.9, t = Math.random() * 6.3, x = a.x + dx * u + Math.cos(t) * r, y = a.y + dy * u + Math.sin(t) * r, s = 2.5 + Math.random() * (5 + w * 0.12)
      g.fillStyle = [ink, '#fff6c9', '#ffffff', '#ffd166'][Math.floor(Math.random() * 4)]; g.beginPath()
      for (let k = 0; k < 8; k++) { const q = (k * Math.PI) / 4, m = k % 2 ? s * 0.4 : s * 1.5; g.lineTo(x + Math.cos(q) * m, y + Math.sin(q) * m) }
      g.fill()
    } else if (tool === 'rainbow') {
      const n = Math.max(1, Math.ceil(d / 6)); g.lineWidth = w
      for (let i = 0; i < n; i++) { hue.current = (hue.current + 2.2) % 360; g.strokeStyle = `hsl(${hue.current} 88% 76%)`; seg(i / n, (i + 1) / n) }
    } else if (tool === 'crayon') {
      // 크레용 결: 선 가장자리에 거친 점을 얹는다
      g.strokeStyle = g.fillStyle = ink; g.lineWidth = w * 0.86; seg(0, 1)
      for (let i = 0; i < Math.max(2, (d * w) / 40); i++) { const u = Math.random(), t = Math.random() * 6.3, r = w * (0.38 + Math.random() * 0.18); g.globalAlpha = 0.35 + Math.random() * 0.5; g.fillRect(a.x + dx * u + Math.cos(t) * r, a.y + dy * u + Math.sin(t) * r, 2.4, 2.4) }
      g.globalAlpha = 1
    } else if (tool === 'mirror') {
      // 붓처럼 칠하고, 가운데 세로선 건너편(x 를 뒤집은 자리)에도 똑같이
      g.strokeStyle = ink; g.lineWidth = w; seg(0, 1)
      g.beginPath(); g.moveTo(W - a.x, a.y); g.lineTo(W - b.x + 0.01, b.y); g.stroke()
    } else {
      if (tool === 'eraser') g.globalCompositeOperation = 'destination-out'
      g.strokeStyle = ink; g.lineWidth = tool === 'eraser' ? w * 1.5 : w; seg(0, 1); g.globalCompositeOperation = 'source-over'
    }
    show()
  }
  const pour = (q: P) => {
    const on = wall.current ? flood(wall.current, q.x, q.y) : new Uint8Array(W * H).fill(1); if (!on) return
    remember('fill')
    const g = ctx(fill.current!), img = g.getImageData(0, 0, W, H), [r, gg, b] = rgb(ink), d = img.data, set = (i: number) => { const k = i * 4; d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = 255 }
    // 선 밑으로 조금 번지게 해서 흰 틈이 남지 않는다
    for (let i = 0; i < on.length; i++) if (on[i]) { set(i); if (wall.current) for (const o of [1, -1, W, -W, 2, -2, 2 * W, -2 * W]) { const j = i + o; if (j >= 0 && j < on.length && !on[j] && wall.current[j]) set(j) } }
    g.putImageData(img, 0, 0); sfx.foam(); sfx.pop(); show(); changed()
  }
  const down = (e: RPE) => {
    if (!ready || yay) return
    e.currentTarget.setPointerCapture(e.pointerId); const q = at(e)
    if (tool === 'bucket') return pour(q)
    if (tool === 'stamp') { remember('pen'); sfx.put(); void stampImg(deco, ink).then((m) => { const s = SIZE[size] * 4.2; ctx(pen.current!).drawImage(m, q.x - s / 2, q.y - s / 2, s, s); show(); changed() }); return }
    if (!fingers.current.size) remember('pen')
    fingers.current.set(e.pointerId, q); line(q, q)
  }
  const move = (e: RPE) => {
    let a = fingers.current.get(e.pointerId); if (!a) return
    // 빠르게 그어도 매끄럽게: 화면보다 잘게 들어온 점까지 잇는다
    const list = e.nativeEvent.getCoalescedEvents?.() ?? []
    for (const x of list.length ? list : [e.nativeEvent]) { const b = at(x); if (Math.hypot(b.x - a.x, b.y - a.y) < 1.5) continue; line(a, b); a = b }
    fingers.current.set(e.pointerId, a)
    const t = performance.now(); if (t - beat.current > (tool === 'glitter' ? 320 : 130)) { beat.current = t; if (tool === 'glitter') sfx.twinkle(); else sfx.rub(tool === 'eraser' ? 0.7 : 1.1) }
  }
  const up = (e: RPE) => { if (fingers.current.delete(e.pointerId)) changed() }
  const [alive, setAlive] = useState<string | null>(null)
  // 다 그리면 집에 걸어 둔다. 나비·물고기·꽃밭처럼 움직일 수 있는 밑그림은 칠한 색 그대로 날갯짓을 조금 보여 준 뒤 나간다 (Alive.tsx)
  const finish = () => {
    clearTimeout(timer.current); void keep(); setYay((n) => n + 1); sfx.yay(); setTimeout(() => award('paint'), 1800)
    if (ALIVE.has(page) && view.current) { setAlive(view.current.toDataURL('image/png')); setTimeout(() => sfx.whee(), 500); say(...aliveSay(page)); leave.current = window.setTimeout(back, 6500) }
    else { say('우와, 멋진 그림이야! 우리 집에 걸어 둘게!', 'What a lovely picture!'); leave.current = window.setTimeout(back, 3600) }
  }

  return <div className="room art">
    <RoomBar back={back}>{undos > 0 && <Btn label="되돌리기" onTap={undo}><UndoIcon /></Btn>}{touched && !yay && <Btn label="다 그렸어요" className="go" onTap={finish}><CheckIcon /></Btn>}</RoomBar>
    <div className="stage desk">
      <div className="easel"><canvas ref={view} width={W} height={H} aria-label="그림 종이" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />{tool === 'mirror' && !alive && <div className="mirrorline" aria-hidden />}{alive && <Alive src={alive} page={page} />}
        {!touched && ready && <svg className="deskhand" viewBox="-60 -60 180 190"><Hand x={20} y={0} d={tool === 'bucket' || tool === 'stamp' ? 'tap' : 'rub'} /></svg>}</div>
    </div>
    <div className="tray plain"><div className="cards">
      {TOOLS.map(([k, ko, en, art]) => <button key={k} className={`card tool ${tool === k ? 'on' : ''} ${enTool?.[k] && !tooled.includes(k) ? 'call' : ''}`} data-tool={k} aria-label={ko} onClick={() => { sfx.tap(); setTool(k); const e = enTool?.[k]; if (e) sayEn(e); else say(ko, en) }}>{k === 'stamp' ? <StampTool c={ink} k={deco} /> : art(ink)}</button>)}
      {tool !== 'bucket' && SIZE.map((s, i) => <button key={s} className={`card size ${size === i ? 'on' : ''}`} aria-label={['가늘게', '보통', '굵게'][i]} onClick={() => { sfx.pop(); setSize(i); say(['가늘게!', '보통!', '굵게!'][i], ['Thin!', 'Medium!', 'Thick!'][i]) }}><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r={[7, 14, 23][i]} fill={tool === 'eraser' ? '#d8e2ea' : tool === 'rainbow' ? '#c9b3f2' : ink} /></svg></button>)}
      {tool === 'stamp' && Object.keys(DECO).map((k) => <button key={k} className={`card ${deco === k ? 'on' : ''}`} aria-label={DECO_NAMES[k][0]} onClick={() => { sfx.pop(); setDeco(k); say(...DECO_NAMES[k]) }}><DecoIcon k={k} c={ink} /></button>)}
    </div>
      <div className="dots">{INKS.map(([c, n]) => <button key={c} className={`dot ${ink === c ? 'on' : ''} ${c === '#ffffff' ? 'white' : ''} ${en?.[c] && !used.includes(c) ? 'call' : ''}`} aria-label={n} style={{ background: c }} onClick={() => { sfx.tap(); setInk(c); if (en?.[c]) sayEn(en[c] + '!'); else say(n); if (tool === 'eraser') setTool('crayon') }} />)}</div></div>
    <Confetti k={yay} />
  </div>
}
