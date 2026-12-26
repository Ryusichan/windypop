// 오늘의 그림책 작가 (영어 놀이터, 기획 E06 · 14일째 그림책을 넓힌 것): 주인공을 고르면 처음·가운데·끝 세 장이 먼저 만들어져 있다.
// 장을 눌러 고친다: 배경 자리, (가운데 장은) 나오는 물건, 그리고 미리 정해 둔 영어 문장 둘 가운데 하나 (그림 단추: 눈 "sees" / 두 손 "has" 처럼).
// 장을 끌어 다른 장 위에 놓으면 차례가 바뀐다 (차례가 처음·가운데·끝을 정하니 문장도 그 자리에 맞게 바뀐다). 넷째 장을 더하거나 뺄 수 있다.
// '읽기'를 누르면 한 장씩 넘기며 문장을 통째로 들려준다. 맞고 틀린 이야기가 없다. 만든 책은 처음 고를 때부터 저절로 책꽂이(ebooks)에 남고, 다시 열어 고칠 수 있다.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { discard, edit, uid, useGame } from '../core/store'
import type { EBook, StoryPage } from '../core/types'
import { Btn, CheckIcon, HoldBtn, NextIcon, PlusIcon, RoomBar, TrashIcon } from '../core/ui'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { WORDS } from './data'
import { BookIcon, PICS } from './pics'
import { keepCard, note } from './note'
import { art, blink } from './kit'
import { EYE, HANDS } from './Theater'

/** 주인공 (눈 깜박이는 그림이 있는 넷) */
const HEROES = ['dog', 'cat', 'rabbit', 'bird']
/** 배경 자리 */
const PLACES: Record<string, { bg: string; ko: string }> = { home: { bg: 'l2-home-bg', ko: '집' }, park: { bg: 'picnic-bg', ko: '공원' }, garden: { bg: 'l3-garden-bg', ko: '정원' }, stage: { bg: 'l4-stage-bg', ko: '무대' } }
/** 가운데 장에 나올 수 있는 물건 (그림이 있는 것만) */
const THINGS = ['ball', 'cake', 'flower', 'star', 'balloon', 'gift', 'apple', 'book', 'hat'].filter((w) => WORDS[w] && PICS[w])
const an = (w: string) => { const t = WORDS[w]?.text ?? w; return `${/^[aeiou]/.test(t) ? 'an' : 'a'} ${t}` }
const T = (w: string) => WORDS[w]?.text ?? w
type Role = 'start' | 'mid' | 'end'
const roleOf = (i: number, n: number): Role => (i === 0 ? 'start' : i === n - 1 ? 'end' : 'mid')
const OPEN = <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 26c14-6 28-6 42 4v52c-14-10-28-10-42-4zM92 26c-14-6-28-6-42 4v52c14-10 28-10 42-4z" fill="#fff" stroke="#f4a6bd" strokeWidth="5" strokeLinejoin="round" /><path d="M50 30v52" stroke="#f4a6bd" strokeWidth="4" /><path d="M70 14l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd25e" /></svg>
const WAVE = <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M40 88c-10-6-16-18-16-30V40c0-4 6-5 7 0l2 12V26c0-5 7-5 7 0v22V20c0-5 8-5 8 0v28V24c0-5 8-5 8 0v26-14c0-5 7-5 7 0v26c0 14-6 22-14 28z" fill="#ffd9bf" stroke="#f0b892" strokeWidth="3" strokeLinejoin="round" /><path d="M14 30c-4 6-4 14 0 20M84 30c4 6 4 14 0 20" stroke="#8fc6ea" strokeWidth="5" fill="none" strokeLinecap="round" /></svg>
const SUN = <svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#ffc94d" strokeWidth="6" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M50 8v12" transform={`rotate(${a} 50 50)`} />)}</g><circle cx="50" cy="50" r="24" fill="#ffd95e" /><circle cx="42" cy="46" r="3" fill="#7a4a3a" /><circle cx="58" cy="46" r="3" fill="#7a4a3a" /><path d="M41 56c5 6 13 6 18 0" stroke="#7a4a3a" strokeWidth="3.5" fill="none" strokeLinecap="round" /></svg>
const MOON = <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M62 12a38 38 0 1 0 26 58A32 32 0 0 1 62 12z" fill="#ffe08a" /><circle cx="24" cy="24" r="3" fill="#ffe08a" /><circle cx="84" cy="30" r="2.5" fill="#ffe08a" /><circle cx="78" cy="14" r="2" fill="#ffe08a" /></svg>
/** 자리마다 고를 수 있는 문장 둘과 그 그림 단추 */
const LINES: Record<Role, { pic: ReactNode; ko: string; s: (h: string, w?: string) => string }[]> = {
  start: [{ pic: OPEN, ko: '옛날 옛날에', s: (h) => `Once upon a time, there was a ${T(h)}.` }, { pic: WAVE, ko: '안녕 인사', s: (h) => `Hello! I am a ${T(h)}.` }],
  mid: [{ pic: EYE, ko: '보았어요', s: (h, w) => `The ${T(h)} sees ${an(w ?? THINGS[0])}.` }, { pic: HANDS, ko: '가졌어요', s: (h, w) => `The ${T(h)} has ${an(w ?? THINGS[0])}.` }],
  end: [{ pic: SUN, ko: '행복해요', s: (h) => `The ${T(h)} is happy!` }, { pic: MOON, ko: '잘 자요', s: (h) => `Good night, little ${T(h)}!` }],
}
const lineOf = (hero: string, p: StoryPage, i: number, n: number) => LINES[roleOf(i, n)][p.s].s(hero, p.w)
/** 처음 세 장 (주인공을 고르면 바로 채워진다. 물건은 아이가 만난 것 가운데 첫째) */
const firstPages = (thing: string): StoryPage[] => [{ bg: 'home', s: 0 }, { bg: 'park', w: thing, s: 0 }, { bg: 'home', s: 1 }]

/** 한 장 그림: 배경, 주인공(왼쪽 바닥), 물건(오른쪽), 잘 자요면 밤 */
function Scene({ hero, p, i, n }: { hero: string; p: StoryPage; i: number; n: number }) {
  const night = roleOf(i, n) === 'end' && p.s === 1
  return <span className={`apage ${night ? 'night' : ''}`}>{art(PLACES[p.bg]?.bg ?? 'l2-home-bg', 'abg')}{night && <i className="anight" />}
    <span className="ahero">{blink(hero)}</span>{roleOf(i, n) === 'mid' && <span className="athing">{PICS[p.w ?? THINGS[0]]}</span>}{night && <span className="amoon">{MOON}</span>}</span>
}

export default function Author({ back }: { back: () => void }) {
  const books = useGame((g) => g.s.ebooks).filter((b) => b.story), met = useGame((g) => g.s.english.words)
  const [view, setView] = useState<'shelf' | 'hero' | 'edit' | 'read'>(books.length ? 'shelf' : 'hero'), [id, setId] = useState(''), [sel, setSel] = useState(1), [read, setRead] = useState(0)
  const book = books.find((b) => b.id === id), st = book?.story, n = st?.pages.length ?? 0
  useEffect(() => {
    if (view === 'shelf') say('내가 쓴 이야기책이야! 읽고 싶은 책을 누르거나, 새 책을 써 봐.', 'Your story books!')
    if (view === 'hero') say('그림책 작가가 되어 볼까? 먼저 이야기의 주인공을 골라 줘.', 'Who is in your story?')
    if (view === 'edit') say('처음, 가운데, 끝 세 장이 생겼어! 장을 눌러서 배경이랑 말을 바꿔 봐. 다 되면 책 단추를 눌러 읽어 보자.', 'Change the pages, then read!')
  }, [view])
  /** 책 고치기: 저장에 바로 쓴다 */
  const keep = (f: (s: NonNullable<EBook['story']>) => NonNullable<EBook['story']>) => edit((g) => { g.ebooks = g.ebooks.map((b) => { if (b.id !== id || !b.story) return b; const story = f(b.story), first = story.pages.find((p) => p.w)?.w; return { ...b, story, pages: [story.hero, ...(first ? [first] : [])] } }) })
  const start = (hero: string) => {
    const thing = THINGS.find((w) => met[w]) ?? THINGS[0], nid = uid(), story = { hero, pages: firstPages(thing) }
    edit((g) => { g.ebooks = [{ id: nid, cover: 'pink', pages: [hero, thing], at: Date.now(), story }, ...g.ebooks] })
    setId(nid); setSel(1); sfx.twinkle(); sayEn(`A ${T(hero)}!`); note(hero, 'hear'); setView('edit')
  }
  const hearPage = (i: number) => { if (st) sayEn(lineOf(st.hero, st.pages[i], i, n)) }
  const pick = (i: number) => { sfx.tap(); setSel(i); hearPage(i) }
  const setPage = (f: (p: StoryPage) => StoryPage) => { keep((s) => ({ ...s, pages: s.pages.map((p, j) => (j === sel ? f(p) : p)) })) }
  // 다음 그리기 뒤에 새 문장을 들려준다 (고친 것이 바로 들리게)
  const [say2, setSay2] = useState(0)
  useEffect(() => { if (say2 && view === 'edit') hearPage(sel) }, [say2])
  const place = (k: string) => { sfx.pop(); setPage((p) => ({ ...p, bg: k })); setSay2((x) => x + 1) }
  const thing = (w: string) => { sfx.pop(); note(w, 'hear'); setPage((p) => ({ ...p, w })); setSay2((x) => x + 1) }
  const line = (s: 0 | 1) => { sfx.pop(); setPage((p) => ({ ...p, s, w: p.w ?? (roleOf(sel, n) === 'mid' ? THINGS[0] : undefined) })); setSay2((x) => x + 1) }
  /** 넷째 장: 끝 앞에 가운데 장을 하나 더 / 빼기 */
  const more = () => {
    if (!st) return
    sfx.pop()
    if (n < 4) { keep((s) => ({ ...s, pages: [...s.pages.slice(0, -1), { bg: 'garden', w: THINGS.find((w) => !s.pages.some((p) => p.w === w)) ?? THINGS[1], s: 1 }, s.pages[s.pages.length - 1]] })); setSel(n - 1); say('한 장 더 생겼어!', 'One more page!') }
    else { keep((s) => ({ ...s, pages: [...s.pages.slice(0, 2), s.pages[3]] })); setSel(1); say('한 장 뺐어. 다시 세 장이야.', 'Three pages.') }
  }
  // 장 끌어 옮기기: 다른 장 위에 놓으면 두 장이 자리를 바꾼다. 짧게 누르면 그 장을 고른다
  const strip = useRef<HTMLDivElement>(null), [drag, setDrag] = useState<{ k: number; x: number; y: number; dx: number; dy: number; far: boolean } | null>(null)
  const drop = (k: number, x: number, y: number) => {
    const to = [...(strip.current?.querySelectorAll<HTMLElement>('.astripk') ?? [])].findIndex((el, j) => { if (j === k) return false; const r = el.getBoundingClientRect(); return x > r.left - 10 && x < r.right + 10 && y > r.top - 50 && y < r.bottom + 50 })
    if (to < 0) return void sfx.pop()
    keep((s) => { const p = [...s.pages];[p[k], p[to]] = [p[to], p[k]]; return { ...s, pages: p } }); setSel(to); sfx.twinkle(); say('장 차례를 바꿨어! 이야기가 어떻게 달라졌는지 읽어 볼까?', 'New order!')
  }
  const openRead = (b?: EBook) => { if (b) setId(b.id); setRead(0); setView('read'); sfx.twinkle() }
  useEffect(() => { if (view === 'read' && st) { hearPage(read); keepCard(lineOf(st.hero, st.pages[read], read, n), [st.hero, ...(st.pages[read].w && roleOf(read, n) === 'mid' ? [st.pages[read].w!] : [])]) } }, [view, read, id])
  if (import.meta.env.DEV) (window as unknown as { author: unknown }).author = { view, id, sel, read, n, story: st, books: books.length }

  const bar = (kids: ReactNode) => <RoomBar back={() => (view === 'edit' || view === 'read') && books.length > 0 ? setView('shelf') : back()}>{kids}</RoomBar>
  if (view === 'shelf') return <div className="room full english author">{bar(<Btn label="다 했어요" className="go call" onTap={() => { sfx.pop(); back() }}><CheckIcon /></Btn>)}
    <div className="ashelf">{books.map((b) => <div key={b.id} className="cell"><button type="button" className="abook" aria-label="내 이야기책 읽기" data-id={b.id} onClick={() => openRead(b)}><Scene hero={b.story!.hero} p={b.story!.pages[0]} i={0} n={b.story!.pages.length} /></button>
      <HoldBtn label="이야기책 치우기" className="bin" onDone={() => { discard('ebook', b.id); say('휴지통에 넣었어. 보호자 방에서 되살릴 수 있어.') }}><TrashIcon /></HoldBtn></div>)}
      <Btn label="새 이야기책 쓰기" className="big anew" onTap={() => { sfx.pop(); setView('hero') }}><PlusIcon /></Btn></div></div>
  if (view === 'hero' || !st) return <div className="room full english author">{bar(null)}
    <div className="aheroes">{HEROES.map((h) => <button key={h} type="button" className="card aheropick" aria-label={`주인공 ${T(h)}`} onClick={() => start(h)}>{blink(h)}</button>)}</div></div>
  if (view === 'read') { const last = read + 1 >= n
    return <div className="room full english author">{bar(<>{last && <Btn label="장 고치기" onTap={() => { sfx.pop(); setSel(1); setView('edit') }}>{OPEN}</Btn>}<Btn label={last ? '다 읽었어요' : '다음 장'} className="go call" onTap={() => { sfx.pop(); if (!last) setRead(read + 1); else { say('멋진 이야기책이 됐어! 책꽂이에 꽂아 둘게.', 'What a story!'); setView('shelf') } }}>{last ? <CheckIcon /> : <NextIcon />}</Btn></>)}
      <div className="aread" key={read}><button type="button" className="abig" aria-label="이 장 다시 듣기" onClick={() => hearPage(read)}><Scene hero={st.hero} p={st.pages[read]} i={read} n={n} /></button><b className="aline">{lineOf(st.hero, st.pages[read], read, n)}</b></div></div> }

  const r = roleOf(sel, n), p = st.pages[sel]
  return <div className="room full english author">{bar(<><Btn label={n < 4 ? '한 장 더하기' : '한 장 빼기'} onTap={more}>{n < 4 ? <PlusIcon /> : <svg viewBox="0 0 64 64"><path d="M14 32h36" stroke="#ff9db5" strokeWidth="9" strokeLinecap="round" /></svg>}</Btn><Btn label="책 읽기" className="go call" onTap={() => openRead()}><BookIcon star /></Btn></>)}
    <div className="aedit">
      <div className="aleft">
        <button type="button" className="abig" aria-label="이 장 다시 듣기" onClick={() => hearPage(sel)}><Scene hero={st.hero} p={p} i={sel} n={n} /></button>
        <div className="astrip" ref={strip}>{st.pages.map((q, k) => <button key={k} type="button" className={`astripk ${k === sel ? 'on' : ''} ${drag?.k === k && drag.far ? 'held' : ''}`} aria-label={`${k + 1}번째 장`} data-k={k}
          style={drag?.k === k && drag.far ? ({ transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.06)`, transition: 'none', zIndex: 5 } as CSSProperties) : undefined}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ k, x: e.clientX, y: e.clientY, dx: 0, dy: 0, far: false }) }}
          onPointerMove={(e) => { if (drag?.k === k) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; setDrag({ ...drag, dx, dy, far: drag.far || Math.hypot(dx, dy) > 12 }) } }}
          onPointerUp={(e) => { if (drag?.k === k) { setDrag(null); if (drag.far) drop(k, e.clientX, e.clientY); else pick(k) } }} onPointerCancel={() => setDrag(null)}>
          <Scene hero={st.hero} p={q} i={k} n={n} /><i className={`arole ${roleOf(k, n)}`} /></button>)}</div>
      </div>
      <div className="atray">
        <div className="arow">{Object.entries(PLACES).map(([k, v]) => <button key={k} type="button" className={`aplace ${p.bg === k ? 'on' : ''}`} aria-label={`배경 ${v.ko}`} onClick={() => place(k)}>{art(v.bg)}</button>)}</div>
        {r === 'mid' && <div className="arow things">{THINGS.map((w) => <button key={w} type="button" className={`card athingk ${(p.w ?? THINGS[0]) === w ? 'on' : ''}`} aria-label={T(w)} onClick={() => thing(w)}>{PICS[w]}</button>)}</div>}
        <div className="arow lines">{LINES[r].map((l, k) => <button key={k} type="button" className={`card alinek ${p.s === k ? 'on' : ''}`} aria-label={`말 고르기: ${l.ko}`} onClick={() => line(k as 0 | 1)}>{l.pic}</button>)}</div>
      </div>
    </div></div>
}

/** 영어 놀이터 단추 그림: 펜과 책 */
export const AuthorIcon = () => <svg viewBox="0 0 64 64"><path d="M8 18c8-4 16-4 24 2v34c-8-6-16-6-24-2zM56 18c-8-4-16-4-24 2v34c8-6 16-6 24-2z" fill="#fff" stroke="#f4a6bd" strokeWidth="3" strokeLinejoin="round" /><path d="M44 8l8 8-18 18-10 2 2-10z" fill="#8fc6ea" /><path d="M44 8l8 8" stroke="#5b9bd5" strokeWidth="3" /></svg>
