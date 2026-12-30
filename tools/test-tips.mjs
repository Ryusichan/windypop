// 보호자 방 "함께 놀이": node tools/test-tips.mjs <폴더> [폭 높이]
// 문 뒤에만 보이고, 셋이 나오며, '다른 놀이 보기'를 누르면 다른 셋으로 바뀌고, 서른 가지를 다 돌면 처음으로 돌아온다
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const ok = (n, v) => console.log(v ? '✓' : '✗', n)
const list = (p) => p.js("[...document.querySelectorAll('.tips li')].map(x=>x.textContent)")
const p = await open('http://localhost:5190/', { w: W, h: H, out })
await p.until('!!window.game && game.getState().ready', 60000); await p.sleep(2500)
ok('아이 화면에는 함께 놀이가 없다', !(await p.js("!!document.querySelector('.tips')")))
await p.js("game.getState().go('parent')"); await p.until("!!document.querySelector('.gate')")
const n = await p.js("(()=>{const [a,b]=document.querySelector('.gate p').textContent.match(/\\d+/g).map(Number);return [...document.querySelectorAll('.answers button')].findIndex(x=>+x.textContent===a*b)+1})()")
await p.tap(`.answers button:nth-child(${n})`); await p.until("!!document.querySelector('.parentbox')", 4000)
await p.js("document.querySelector('.tipbox').scrollIntoView({block:'center'})"); await p.sleep(400)
const a = await list(p)
ok('함께 놀이가 셋 나온다', a.length === 3 && a.every((t) => t.length > 8))
await p.shot('tips')
const seen = new Set(a); let changed = false
for (let i = 0; i < 9; i++) { await p.tap('[data-tips=more]'); await p.sleep(150); const b = await list(p); if (i === 0) changed = b.every((t) => !a.includes(t)); b.forEach((t) => seen.add(t)) }
ok('다른 놀이 보기: 다른 셋으로 바뀐다', changed)
ok('아홉 번 더 누르면 서른 가지를 모두 지난다', seen.size === 30)
await p.tap('[data-tips=more]'); await p.sleep(150)
ok('열 번째에 처음 셋으로 돌아온다', JSON.stringify(await list(p)) === JSON.stringify(a))
const r = await p.js("(()=>{const b=document.querySelector('[data-tips=more]').getBoundingClientRect();return [b.width,b.height]})()")
ok('단추가 손가락 크기(높이 44 이상)', r[1] >= 44)
ok('가로로 넘치지 않는다', await p.js('document.documentElement.scrollWidth <= innerWidth'))
await p.close()
