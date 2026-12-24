import { useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { discard, edit, go, useGame } from '../core/store'
import type { Photo, Placed } from '../core/types'
import { Pic } from './Pic'
import { Btn, DragCard, HoldBtn, NextIcon, PlusIcon, RoomBar, TrashIcon, TurnIcon, svgPoint } from '../core/ui'
import { STICKERS, StickerArt } from '../core/stickers'
import { say, named } from '../core/voice'
import { sfx } from '../core/sfx'
import { NameTag } from '../core/NameTag'
import { sayName } from '../core/record'
import { DollSvg } from '../doll/Doll'
import { DECO, DECO_NAMES, Deco, DecoIcon } from '../doll/deco'
import { DishSvg } from '../cook/food'
import { RECIPES } from '../cook/recipes'
import { BuildPic } from '../blocks/Blocks'
import { buildKey } from '../blocks/pic'
import { THEMES } from '../blocks/plans'
import { PetFace } from '../pets/PetFace'
import { petVoice } from '../pets/PetModel'

type Tab = 'photos' | 'dolls' | 'builds' | 'dishes' | 'pets' | 'diary'
const I = (c: ReactNode) => <svg viewBox="0 0 64 64">{c}</svg>
const TABS: [Tab, string, string, ReactNode][] = [
  ['photos', '사진첩', 'Photos', I(<><rect x="6" y="10" width="40" height="36" rx="7" fill="#ffc2d1" transform="rotate(-6 26 28)" /><rect x="14" y="16" width="44" height="38" rx="7" fill="#fff" stroke="#ff9db5" strokeWidth="4" /><circle cx="28" cy="29" r="5" fill="#ffd166" /><path d="M18 50 32 36 42 45 48 40 54 48V50Z" fill="#9fe0c4" /></>)],
  ['dolls', '내 인형들', 'My dolls', I(<><path d="M22 12H42L38 28 52 52Q32 62 12 52L26 28Z" fill="#ff9fbc" stroke="#ff9fbc" strokeWidth="4" strokeLinejoin="round" /><path d="M24 28H40" stroke="#fff3b8" strokeWidth="5" strokeLinecap="round" /></>)],
  ['builds', '내가 지은 것', 'My buildings', I(<><rect x="12" y="26" width="40" height="30" rx="5" fill="#ffdf7e" /><path d="M6 30 32 8 58 30Z" fill="#f4697b" stroke="#f4697b" strokeWidth="5" strokeLinejoin="round" /><path d="M26 56V44q6-10 12 0V56Z" fill="#c99468" /></>)],
  ['dishes', '요리책', 'Recipe book', I(<><path d="M12 30Q4 28 8 19 14 12 20 16 24 6 34 8 44 6 46 16 56 14 57 23 56 31 50 31V44H14Z" fill="#fff" stroke="#ffd0b0" strokeWidth="3" /><rect x="13" y="42" width="38" height="13" rx="5" fill="#ffbe94" /></>)],
  ['pets', '동물 수첩', 'Our pets', I(<><circle cx="32" cy="40" r="14" fill="#c99468" />{[[14, 26], [25, 14], [39, 14], [50, 26]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="6.500" ry="8" fill="#c99468" />)}</>)],
  ['diary', '스티커 일기장', 'Sticker diary', I(<><rect x="10" y="8" width="44" height="48" rx="8" fill="#c9b3f2" /><rect x="10" y="8" width="10" height="48" rx="5" fill="#a07fd6" /><path d="m37 18 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff3b8" stroke="#fff3b8" strokeWidth="3" strokeLinejoin="round" /></>)],
]

export default function Album() {
  const s = useGame((g) => g.s), arg = useGame((g) => g.arg) as Tab | undefined, [tab, setTab] = useState<Tab>(arg ?? 'photos'), [big, setBig] = useState<Photo | null>(null)
  useEffect(() => { say('우리가 만든 것들이 다 모여 있어!', 'Look what we made!') }, [])
  const date = (t: number) => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일` }
  return <div className="room full album"><div className="stage">
    {tab === 'diary' ? <Diary /> : <div className="shelf" key={tab}>
      {tab === 'photos' && (s.photos.length ? s.photos.map((p, i) => <button key={p.id} className="snapcard" style={{ transform: `rotate(${((i * 37) % 7) - 3}deg)` }} aria-label="사진" onClick={() => { setBig(p); sfx.pop(); say(p.kind === 'art' ? `${date(p.at)}에 그린 그림이야!` : `${date(p.at)}에 찍은 사진이야!`) }}><Pic id={p.id} k={p.at} /></button>) : <Empty to="fashion" line="아직 사진이 없네. 예쁜이 방에서 찰칵 찍어 볼까?">{TABS[0][3]}</Empty>)}
      {tab === 'dolls' && s.dolls.map((d) => <div key={d.id} className="cell"><button className={`card tall ${d.id === s.doll ? 'on' : ''}`} aria-label={d.name || '인형'} onClick={() => { edit((g) => { g.doll = d.id }); sfx.twinkle(); sayName(d, '안녕! 나는', d.name ? `${named(d.name)}랑 놀래!` : '이 친구랑 놀래!'); setTimeout(() => go('fashion'), 500) }}><DollSvg d={d} /></button><NameTag id={d.id} rec={d.rec} set={(at) => edit((g) => { g.dolls = g.dolls.map((x) => (x.id === d.id ? { ...x, rec: at } : x)) })}><DollSvg d={d} /></NameTag></div>)}
      {tab === 'builds' && (s.builds.length ? [...s.builds].sort((a, b) => b.at - a.at).map((b) => <div key={b.id} className="cell"><button className="card wide" style={{ background: THEMES[b.theme]?.sky }} aria-label="내가 지은 것" onClick={() => { sfx.twinkle(); go('blocks', 'play:' + b.id) }}><BuildPic id={buildKey(b)} blocks={b.blocks} />{b.pet && <span className="tag"><PetFace id={b.pet} /></span>}</button><NameTag id={b.id} rec={b.rec} set={(at) => edit((g) => { g.builds = g.builds.map((x) => (x.id === b.id ? { ...x, rec: at } : x)) })}><BuildPic id={buildKey(b)} blocks={b.blocks} /></NameTag><Bin onDone={() => discard('build', b.id)} /></div>) : <Empty to="blocks" line="아직 지은 게 없네. 블록 왕국에서 지어 볼까?">{TABS[2][3]}</Empty>)}
      {tab === 'dishes' && <>{[...s.dishes].reverse().map((d) => <div key={d.id} className="cell"><button className="card wide" aria-label="내가 만든 요리" onClick={() => { sfx.twinkle(); go('cook', d.id) }}><DishSvg d={d} /></button><Bin onDone={() => discard('dish', d.id)} /></div>)}{!s.dishes.length && <Empty to="cook" line="아직 요리가 없네. 부엌에서 만들어 볼까?">{TABS[3][3]}</Empty>}
        {s.dishes.length > 0 && <div className="book">{Object.entries(RECIPES).map(([k, r]) => { const made = s.dishes.some((d) => d.recipe === r.art); return <i key={k} className={made ? 'ok' : ''} title={r.name[0]}><DishSvg d={{ id: k, recipe: r.art, colors: { ...r.start }, layers: [], toppings: [], lines: [], at: 0 }} /></i> })}</div>}</>}
      {tab === 'pets' && s.pets.map((p) => <button key={p.id} className="card petcard" aria-label={p.name} onClick={() => { edit((g) => { g.pet = p.id }); petVoice(p.id); say(`${named(p.name)}가 놀자고 하네!`); setTimeout(() => go('pets'), 600) }}><PetFace id={p.id} /><b className="hearts" aria-label={`친한 정도 ${p.love}`}>{[5, 15, 30, 50, 80].map((n) => <svg key={n} viewBox="0 0 24 22"><path d="M12 20C-4 9 4 -2 12 5 20 -2 28 9 12 20Z" fill={p.love >= n ? '#ff7f9c' : '#f3e2d6'} /></svg>)}</b></button>)}
    </div>}
    </div>
    <RoomBar><div className="albumtabs">{TABS.map(([k, n, en, art]) => <Btn key={k} label={n} on={tab === k} onTap={() => { setTab(k); say(n, en) }}>{art}</Btn>)}</div></RoomBar>
    {big && <div className="shot" onClick={() => setBig(null)}><figure className="bigpic"><Pic id={big.id} k={big.at} /></figure><div className="row" onClick={(e) => e.stopPropagation()}><HoldBtn label="사진 치우기" onDone={() => { discard('photo', big.id); setBig(null) }}><TrashIcon /></HoldBtn>{big.kind === 'art' && <Btn label="이어서 그리기" onTap={() => go('art', big.id)}><PenIcon /></Btn>}<Btn label="다음 사진" className="go" onTap={() => { const i = s.photos.findIndex((p) => p.id === big.id); setBig(s.photos[(i + 1) % s.photos.length]) }}><NextIcon /></Btn></div></div>}
  </div>
}
const PenIcon = () => <svg viewBox="0 0 64 64"><g transform="rotate(35 32 32)"><path d="M22 18 32 2 42 18V58Q42 62 38 62H26Q22 62 22 58Z" fill="#ff9fbc" /><path d="M22 24H42V48H22Z" fill="#fff" opacity=".75" /></g></svg>
const Bin = ({ onDone }: { onDone: () => void }) => <HoldBtn label="치우기" className="bin" onDone={() => { onDone(); say('휴지통에 넣었어. 보호자 방에서 되살릴 수 있어.') }}><TrashIcon /></HoldBtn>
const Empty = ({ to, line, children }: { to: 'fashion' | 'blocks' | 'cook'; line: string; children: ReactNode }) => { useEffect(() => { say(line) }, []); return <div className="empty"><Btn label={line} className="big call" onTap={() => go(to)}>{children}</Btn></div> }

// ---------------------------------------------------------------- 스티커 일기장
const PAPERS = ['#fff6ea', '#eef8ff', '#f4effe', '#eefaf1', '#fff0f4', '#fffbe6'], COL = ['pink', 'butter', 'sky', 'mint', 'lavender', 'red']
/** 한 장의 크기 (그림 좌표) */
const PW = 600, PH = 340
function Diary() {
  const s = useGame((g) => g.s), [n, setN] = useState(0), [sel, setSel] = useState(-1), svg = useRef<SVGSVGElement>(null), run = useRef<{ i: number; dx: number; dy: number; far: number; sx: number; sy: number } | null>(null), page = s.diary[n] ?? []
  useEffect(() => { say('스티커를 끌어다 붙여 봐!', 'Stick the stickers!') }, [])
  const set = (list: Placed[]) => edit((g) => { g.diary = g.diary.map((p, i) => (i === n ? list : p)) })
  const stick = (k: string, c: string | undefined, e?: { clientX: number; clientY: number }) => {
    const q = e && svg.current ? svgPoint(svg.current, e) : new DOMPoint(PW * (0.16 + 0.68 * ((page.length * 0.618 + 0.5) % 1)), PH * (0.22 + 0.56 * ((page.length * 0.382 + 0.5) % 1))) /* 톡 눌러 붙일 때: 한가운데에 겹쳐 쌓이지 않게 종이 여기저기에 고루 */
    if (q.x < -20 || q.y < -20 || q.x > PW + 20 || q.y > PH + 20) return
    set([...page, { k, c, x: q.x, y: q.y, s: 1, r: ((page.length * 17) % 24) - 12 }]); setSel(page.length); sfx.put(); sfx.twinkle()
  }
  const down = (e: RPE, i: number) => { e.stopPropagation(); svg.current!.setPointerCapture(e.pointerId); const q = svgPoint(svg.current!, e); run.current = { i, dx: page[i].x - q.x, dy: page[i].y - q.y, far: 0, sx: q.x, sy: q.y }; setSel(i); sfx.pop() }
  const move = (e: RPE) => { const r = run.current; if (!r) return; const q = svgPoint(svg.current!, e), x = Math.max(0, Math.min(PW, q.x + r.dx)), y = Math.max(0, Math.min(PH, q.y + r.dy)); if (Math.hypot(q.x - r.sx, q.y - r.sy) > 6) set(page.map((p, i) => (i === r.i ? { ...p, x, y } : p))) }
  const mine = Object.keys(STICKERS).filter((k) => s.stickers[k]), p = page[sel]
  return <div className="diary"><div className="sheetpaper"><svg ref={svg} viewBox={`0 0 ${PW} ${PH}`} onPointerDown={() => setSel(-1)} onPointerMove={move} onPointerUp={() => { run.current = null }} onPointerCancel={() => { run.current = null }}>
      <rect width={PW} height={PH} rx="34" fill={PAPERS[n % 6]} />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={36 + i * 48} cy="20" r="7" fill="#ffffff" />)}{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M40 ${80 + i * 56}H${PW - 40}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 18" />)}
      {page.map((t, i) => <g key={i} transform={`translate(${t.x} ${t.y}) rotate(${t.r ?? 0}) scale(${(t.s ?? 1) * 3.4})`} onPointerDown={(e) => down(e, i)} style={{ cursor: 'grab' }}>{i === sel && <circle r="17" fill="#ff9db5" opacity=".35" />}{STICKERS[t.k] ? <><circle r="14" fill="#fff" /><circle r="12" fill={STICKERS[t.k].bg} /><g transform="scale(.83)"><Deco k={STICKERS[t.k].k} c={STICKERS[t.k].c} /></g></> : <><circle r="13" fill="#fff" opacity="0" /><Deco k={t.k} c={t.c} /></>}</g>)}
    </svg></div>
    <div className="side left low">{p && <><Btn label="돌리기" onTap={() => set(page.map((q, i) => (i === sel ? { ...q, r: (q.r ?? 0) + 30 } : q)))}><TurnIcon /></Btn><Btn label="크게 작게" onTap={() => set(page.map((q, i) => (i === sel ? { ...q, s: (q.s ?? 1) >= 1.9 ? 0.7 : (q.s ?? 1) + 0.4 } : q)))}><PlusIcon /></Btn><Btn label="떼기" onTap={() => { set(page.filter((_, i) => i !== sel)); setSel(-1) }}><TrashIcon /></Btn></>}</div>
    <div className="side low">{n > 0 && <Btn label="앞 장" className="go" onTap={() => { setN(n - 1); setSel(-1) }}><span style={{ display: 'block', transform: 'scaleX(-1)' }}><NextIcon /></span></Btn>}<Btn label={n < s.diary.length - 1 ? '다음 장' : '새 장'} className={n < s.diary.length - 1 ? 'go' : page.length ? '' : 'off'} onTap={() => { if (n === s.diary.length - 1) edit((g) => { g.diary = [...g.diary, []] }); setN(n + 1); setSel(-1); sfx.wear() }}>{n < s.diary.length - 1 ? <NextIcon /> : <PlusIcon />}</Btn></div>
    <div className="tray mini"><div className="cards">{mine.map((k) => <DragCard key={k} label={STICKERS[k].say} art={<StickerArt id={k} />} onTap={() => stick(k, undefined)} onDrop={(e) => stick(k, undefined, e)} />)}{Object.keys(DECO).map((k, i) => <DragCard key={k} label={DECO_NAMES[k][0]} art={<DecoIcon k={k} c={COL[i % 6]} />} onTap={() => stick(k, COL[i % 6])} onDrop={(e) => stick(k, COL[i % 6], e)} />)}</div></div>
  </div>
}
