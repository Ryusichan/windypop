// 블록 '공 굴리기 코스'(v2 B06)를 진짜 터치로: node tools/test-blocks-run.mjs <폴더> [폭 높이]
// 집 → 블록 공작소 카드 '공 굴리기' → 빈 길에서 굴리면 방석 앞에서 멈춤 → 조각 끌어 놓기·골라 놓기 → 오르막은 힘이 모자라면 도로 내려옴
// → 직선만 이으면 천천히 멈춤 → 내리막을 놓으면 빠르게 도착 → 새 코스(길이 넷) → 뒤로 가면 블록 방
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = async (n, v) => { console.log(v ? '✓' : '✗', n); if (!v) console.log('   지금:', await p.js("JSON.stringify({run:window.run, caps:(window.caps??[]).slice(-3)})")) }, shot = (n) => p.shot(`run${W}_${n}`)
const heard = (t, ms = 6000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const R = (k) => p.js(`window.run.${k}`)
const mid = (sel) => p.js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`)
const slot = (i) => `.rslot[aria-label^="길 자리 ${i + 1}"]`
/** 조각을 길 자리까지 끌어 놓는다 */
const bring = async (part, i) => { const a = await mid(`[aria-label="${part}"]`), b = await mid(slot(i)); const q = Array.from({ length: 15 }, (_, k) => [a[0] + (b[0] - a[0]) * k / 14, a[1] + (b[1] - a[1]) * k / 14]); q.push(b, b); await p.path(q, 20); await p.sleep(700) }
/** 골라서 자리를 눌러 놓는다 */
const pick = async (part, i) => { await p.tap(`[aria-label="${part}"]`); await p.tap(slot(i)); await p.tap(`[aria-label="${part}"]`); await p.sleep(700) }
const roll = async () => { await p.tap('[aria-label="공 굴리기"]'); await p.until("window.run.phase==='roll'", 2000); await p.until("window.run.phase!=='roll'", 15000); await p.sleep(300) }
await p.until('!!window.game && game.getState().ready && !!window.eye', 60000)
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false}})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
await p.sleep(5000)
await p.tap(await p.where(3.5, 3.9, 1.2))
await ok('블록 공작소 카드는 일곱 장, 모두 화면 안에 56px 이상', await p.until("document.querySelectorAll('.spcard').length===7", 6000) && await p.js("[...document.querySelectorAll('.spcard')].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&Math.min(r.width,r.height)>=56})"))
await p.sleep(700); await shot('cards')
await p.tap('.spcard[aria-label="공 굴리기"]')
await ok('카드를 누르면 공 굴리기 코스가 열린다 (빈 자리 셋)', await p.until('!!window.run', 8000) && (await R('slots.length')) === 3)
await ok('처음 안내: 길 조각을 빈 자리에 끌어 놓으라고', await heard('길 조각을 빈 자리에', 5000))
await ok('조각·공 단추·길 자리·뒤로가 화면 안에, 56px 이상', await p.js("[...document.querySelectorAll('.rpart, .rgo, .rslot, .bar .btn')].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&Math.min(r.width,r.height)>=56})")); await shot('start')
await roll()
await ok('길이 없이 굴리면 방석 앞에서 얌전히 멈춘다 (꾸중 없이)', (await R('why')) === 'gap' && await heard('방석 앞에서 멈췄어', 3000))
await bring('오르막', 0)
await ok('오르막을 끌어 놓으면 첫 자리에 놓인다', (await R('slots[0]')) === 'up' && (await R('phase')) === 'idle')
await bring('직선 길', 1); await pick('직선 길', 2)
await ok('끌어 놓기와 골라 누르기 둘 다 된다 (직선 둘)', (await R('slots[1]')) === 'flat' && (await R('slots[2]')) === 'flat')
await roll()
await ok('힘이 모자라면 오르막에서 도로 내려와 멈춘다', (await R('why')) === 'up' && await heard('살살 내려와서 멈췄어', 3000)); await shot('up')
await bring('직선 길', 0); await roll()
await ok('직선만 이으면 굴러가다 천천히 멈춘다', (await R('why')) === 'flat' && await heard('천천히 멈췄어', 3000)); await shot('flat')
await bring('내리막', 0); await p.sleep(400)
await ok('내리막을 놓으면 "Down" 맥락 안내', await heard('내려가면서 빨라져', 3000))
await roll()
await ok('내리막 하나면 직선 둘을 지나 천천히 도착한다', (await R('why')) === 'goal' && !(await R('fast')) && await heard('천천히 도착했어', 3000))
await ok('도착하면 "새 코스" 단추가 나온다 (계속 고쳐 굴려도 된다)', await p.js("!!document.querySelector('[aria-label=\"새 코스\"]')"))
await bring('내리막', 1); await bring('굽은 길', 2); await roll()
await ok('내리막 둘과 굽은 길이면 빠르게 도착한다 (고른 것이 움직임으로 보인다)', (await R('why')) === 'goal' && (await R('fast')) && await heard('빠르게 도착했어', 3000)); await p.sleep(600); await shot('goal')
await p.tap('[aria-label="새 코스"]'); await p.sleep(800)
await ok('새 코스: 빈 자리 넷', (await R('round')) === 1 && (await R('slots.length')) === 4 && (await R('slots')).every((x) => !x))
await bring('내리막', 0); await bring('오르막', 1); await bring('직선 길', 2); await bring('오르막', 3)
await ok('네 자리 모두 화면 안에 56px 이상 (길이 높아져도 맞춰 들어온다)', await p.js("[...document.querySelectorAll('.rslot')].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&Math.min(r.width,r.height)>=56})"))
await roll()
await ok('내리막 다음 오르막은 넘고, 힘이 다한 둘째 오르막에서는 멈춘다', (await R('why')) === 'up'); await shot('course2')
await bring('직선 길', 3); await roll()
await ok('고치면 도착한다', (await R('why')) === 'goal')
await ok('나무라는 말이 한 번도 없다', !(await p.js("caps.some(c=>/틀렸|안 돼|잘못|실패|졌/.test(c))")))
await p.tap('.bar [aria-label="뒤로"]')
await ok('뒤로 가면 블록 방', await p.until("!document.querySelector('.run')", 4000) && (await p.js("game.getState().room")) === 'blocks')
await p.close()
