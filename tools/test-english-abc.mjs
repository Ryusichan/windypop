// 영어 모험의 글자 놀이(글자 칠하기·낱말 만들기·문장 만들기)를 진짜 터치로: node tools/test-english-abc.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`abc${W}_${n}`)
const mid = (sel) => p.js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`)
const has = (sel) => p.js(`!!document.querySelector(${JSON.stringify(sel)})`)
await p.until('!!window.game && game.getState().ready')
// 1단계 1·3일을 해 본 것으로 둔다 (문장 만들기가 그 문장을 먼저 쓴다)
await p.js("game.getState().edit(s=>{s.english={...s.english,at:undefined,done:{...s.english.done,L01D01:2,L01D03:1}}})")
await p.js("game.getState().go('english')"); await p.until(`!!document.querySelector('[aria-label="글자 놀이"]')`, 20000); await p.sleep(500)
await p.tap('[aria-label="글자 놀이"]'); await p.sleep(600); await shot('menu')
ok('글자 놀이에 놀이 셋이 있다', await has('[aria-label="글자 칠하기"]') && await has('[aria-label="낱말 만들기"]') && await has('[aria-label="문장 만들기"]'))

// 글자 칠하기
await p.tap('[aria-label="글자 칠하기"]'); await p.sleep(1200)
ok('처음에는 그림이 흐리다', await has('[data-id="pic"].off'))
const c = await mid('[data-id="letter"]'), lw = await p.js(`document.querySelector('[data-id="letter"]').getBoundingClientRect().width`)
for (let i = 0; i < 4 && (await has('[data-id="pic"].off')); i++) await p.rub(c, lw * 0.3, lw * 0.2, 6, 12)
await p.sleep(600); await shot('trace')
ok('문질러 칠하면 그림이 나온다', !(await has('[data-id="pic"].off')))
ok('칠한 글자는 아래 줄에서도 색이 든다', await p.js(`document.querySelector('[aria-label="S 글자"] rect:nth-of-type(2)').getAttribute('fill')!=='#fff'`))
await p.tap('[aria-label="T 글자"]'); await p.sleep(500)
ok('다른 글자를 고르면 새로 칠한다', await has('[aria-label="T 글자"].on') && await has('[data-id="pic"].off'))

// 낱말 만들기
await p.tap('[aria-label="뒤로"]'); await p.sleep(600); await p.tap('[aria-label="낱말 만들기"]'); await p.sleep(1200); await shot('spell0')
const word = await p.js(`document.querySelector('[data-id="pic"]').getAttribute('aria-label')`)
/** 빈칸 s 에 넣을 조각: 그 글자이고 아직 탁자 위에 있는 것 */
const tileFor = (s, ch, kind, pre) => p.js(`(()=>{const y=document.querySelector('[data-id="slot-${s}"]').getBoundingClientRect().bottom;return [...document.querySelectorAll('[data-id^="${pre}"]')].filter(e=>/^${pre}\\d/.test(e.dataset.id)).find(e=>e.getAttribute('aria-label')===${JSON.stringify('')}+${JSON.stringify(ch)}+' ${kind}'&&e.getBoundingClientRect().top>y)?.dataset.id})()`)
const ch0 = word[0].toUpperCase(), other = word.split('').map((x) => x.toUpperCase()).find((x) => x !== ch0)
const wrong = await tileFor(0, other, '글자 조각', 't')
await p.drag(`[data-id="${wrong}"]`, await mid('[data-id="slot-0"]')); await p.sleep(900)
ok(`다른 글자를 놓으면 탁자로 돌아간다 (${word})`, await p.js(`document.querySelector('[data-id="${wrong}"]').getBoundingClientRect().top>document.querySelector('[data-id="slot-0"]').getBoundingClientRect().bottom`))
for (let s = 0; s < word.length; s++) { const id = await tileFor(s, word[s].toUpperCase(), '글자 조각', 't'); await p.drag(`[data-id="${id}"]`, await mid(`[data-id="slot-${s}"]`)); await p.sleep(700) }
await p.sleep(500); await shot('spell')
ok('글자를 다 놓으면 다음 그림 단추가 나온다', await has('[aria-label="다음 그림"]'))
await p.tap('[aria-label="다음 그림"]'); await p.sleep(900)
ok('다음 그림은 다른 낱말이다', (await p.js(`document.querySelector('[data-id="pic"]').getAttribute('aria-label')`)) !== word)

// 문장 만들기
await p.tap('[aria-label="뒤로"]'); await p.sleep(600); await p.tap('[aria-label="문장 만들기"]'); await p.sleep(1200)
const sent = await p.js(`document.querySelector('[data-id="pic"]').getAttribute('aria-label')`), cards = sent.split(' ')
ok(`해 본 날의 문장이 먼저 나온다 (${sent})`, sent === "It's a cat." || sent === "It's red.")
for (let s = 0; s < cards.length; s++) { const id = await tileFor(s, cards[s], '낱말 카드', 'c'); await p.drag(`[data-id="${id}"]`, await mid(`[data-id="slot-${s}"]`)); await p.sleep(700) }
await p.sleep(800); await shot('line')
ok('카드를 차례대로 다 놓으면 다음 문장 단추가 나온다', await has('[aria-label="다음 문장"]'))
await p.close()
