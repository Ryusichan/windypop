// 놀이 마을 자연 탐험 '저울 놀이'를 진짜 터치로 해 본다: node tools/test-scale.mjs <사진 폴더> [폭 높이]
//  올리기(톡·끌기) → 무거운 쪽이 내려간다 → 물건이 늘어난다 → 같으면 나란해진다 → 접시 위의 것을 톡 누르면 내려놓는다
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const g = () => p.js('window.scale')
const mid = (sel) => p.js(`(()=>{const e=document.querySelector('${sel}');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
const drag = async (from, to) => { const a = await mid(from), b = await mid(to); await p.path([a, [a[0] - 40, a[1]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], 500); await p.sleep(450) }
const card = (n) => `.lthings [aria-label="${n}"]`
await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
await p.js("game.getState().go('lab')"); await p.until('!!document.querySelector(".lmenu")', 20000); await p.sleep(800)
await p.tap('[aria-label="자연 탐험"]'); await p.sleep(600)
ok(await p.js('document.querySelectorAll(".lmenu.games .lcard").length') === 9, '자연 탐험: 놀이 카드 아홉')
const fit = await p.js('(()=>{const c=[...document.querySelectorAll(".lmenu.games .lcard")].map(x=>x.getBoundingClientRect());return c.every(r=>r.left>=0&&r.right<=innerWidth&&r.top>=0)&&Math.min(...c.map(r=>Math.min(r.width,r.height)))})()')
ok(fit >= 56, `놀이 카드 아홉이 화면 안에 있고 손가락보다 크다 (${Math.round(fit)})`)
await p.shot(w + '_naturemenu9')
await p.tap('[aria-label="저울 놀이"]'); await p.until('!!window.scale', 8000); await p.sleep(900)
ok((await g()).phase === 'try' && await p.js('document.querySelectorAll(".lthings .card").length') === 2, '첫 차례: 물건 둘만 나온다')
ok((await g()).tilt === 0, '빈 저울은 나란하다')
await p.shot(w + '_scale0')
await p.tap(card('돌멩이')); await p.sleep(1100)
let s = await g()
ok(s.L.includes('rock') && s.tilt < 0, '돌멩이를 톡 누르면 왼쪽 접시에 올라가고 왼쪽이 내려간다')
const yl = (await mid('[data-pan="L"]'))[1], yr = (await mid('[data-pan="R"]'))[1]
ok(yl > yr + 20, '화면에서도 왼쪽 접시가 오른쪽보다 아래에 있다')
await drag(card('나뭇잎'), '[data-pan="R"]'); await p.sleep(900)
s = await g()
ok(s.R.includes('leaf') && s.tilt < 0, '나뭇잎을 끌어 오른쪽 접시에 놓아도 돌멩이 쪽이 내려가 있다')
await p.shot(w + '_scale1')
await p.until('window.scale.phase==="more"', 9000); await p.sleep(700)
ok(await p.js('document.querySelectorAll(".lthings .card").length') === 3, '둘째 차례: 새 물건 셋이 나온다 (올려 둔 것은 그대로)')
// 접시 위의 것을 톡: 내려놓는다
await p.tap('[aria-label="접시 위의 돌멩이"]'); await p.sleep(700)
await p.tap('[aria-label="접시 위의 나뭇잎"]'); await p.sleep(900)
s = await g()
ok(!s.L.length && !s.R.length && s.tilt === 0, '접시 위의 것을 톡 누르면 내려놓고, 비면 다시 나란하다')
ok(await p.js('document.querySelectorAll(".lthings .card").length') === 4, '내려놓은 것은 바구니로 돌아온다 (한 번에 넷까지)')
// 사과 = 공: 나란해진다
await drag(card('사과'), '[data-pan="L"]'); await p.sleep(600)
await drag(card('공'), '[data-pan="R"]'); await p.sleep(1200)
s = await g()
ok(s.L.includes('apple') && s.R.includes('ball') && s.tilt === 0, '사과와 공을 양쪽에 올리면 나란하다')
ok(Math.abs((await mid('[data-pan="L"]'))[1] - (await mid('[data-pan="R"]'))[1]) < 3, '화면에서도 두 접시 높이가 같다')
await p.shot(w + '_scale2')
await p.tap(card('오리 장난감')); await p.sleep(600)
await p.tap(card('돌멩이')); await p.sleep(600); await p.tap(card('나뭇잎'))
await p.until('window.scale.phase==="free"', 9000); await p.sleep(700)
ok(true, '다섯을 다 올려 보면 마음대로 차례가 된다')
// 꽉 찬 쪽에 놓으면 다른 쪽으로
s = await g()
for (const id of [...s.L, ...s.R]) { await p.js(`document.querySelector('[data-on] ')`); }
while ((await p.js('document.querySelectorAll("[data-on]").length')) > 0) { await p.js("document.querySelector('[data-on]').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); await p.sleep(120) }
await p.sleep(500)
for (const n of ['돌멩이', '나뭇잎', '사과', '공']) { await drag(card(n), '[data-pan="L"]'); await p.sleep(250) }
s = await g(); ok(s.L.length === 4 && !s.R.length, '한 접시에 넷까지 올라간다')
await drag(card('수박'), '[data-pan="L"]'); await p.sleep(900)
s = await g(); ok(s.L.length === 4 && s.R.includes('melon'), '꽉 찬 접시에 놓으면 다른 접시로 간다')
await p.shot(w + '_scale3')
const big = await p.js(`(()=>{const r=document.querySelector('[data-on] rect').getBoundingClientRect();return Math.min(r.width,r.height)})()`)
ok(big >= 44, `접시 위 물건의 누르는 자리가 손가락 크기 (${Math.round(big)})`)
ok(await p.js('document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight'), '화면 밖으로 넘치지 않는다')
ok(!(await p.js('window.__errs?.length')), '오류 없음')
await p.close()
