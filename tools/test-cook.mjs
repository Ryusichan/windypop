// 요리를 처음부터 끝까지 진짜 터치로 만들어 본다: node tools/test-cook.mjs <폴더> [폭 높이] [요리…]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390, ...only] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out, safe: +w > +h ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
await p.until('!!window.game && game.getState().ready'); await p.js("game.getState().edit(s=>{s.basket={strawberry:30,carrot:30,tomato:30,corn:30}});game.getState().go('cook')"); await p.until("!!document.querySelector('.menu .card')"); await p.sleep(700); await p.shot(`${w}_menu`)
const T = (x, y) => p.js(`(()=>{const q=new DOMPoint(${x},${y}).matrixTransform(document.querySelector('.table').getScreenCTM());return [q.x,q.y]})()`)
const D = (x, y) => p.js(`(()=>{const q=new DOMPoint(${x},${y}).matrixTransform(document.querySelector('.cookstage > svg').getScreenCTM());return [q.x,q.y]})()`)
const st = () => p.js("(()=>{const r=document.querySelector('[data-step]');return r?r.dataset.step+r.dataset.i:'end'})()")
const seen = new Set()
const ACT = {
  async gather() { for (let i = 0; i < 5; i++) for (const x of [155, 270, 385, 500, 615, 730, 845]) { const a = await T(x, 145), b = await T(500, 360); await p.path([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], 20); if ((await p.js("!document.querySelector('.table > g')")) ) break; if (!(await st()).startsWith('gather')) return } },
  async wash() { for (const x of [270, 385, 500, 615, 730]) { const a = await T(x, 410), r = (await T(x + 60, 410))[0] - a[0]; await p.rub(a, r, r * 0.8, 6); await p.rub(a, r, r * 0.8, 6) } },
  async cut() { for (let i = 0; i < 6; i++) for (let x = 340; x <= 670; x += 40) { if (!(await st()).startsWith('cut')) return; await p.path([await T(x, 200), await T(x, 300), await T(x, 400), await T(x, 500)], 12) } },
  async crack() { for (let i = 0; i < 12; i++) { if (!(await st()).startsWith('crack')) return; await p.tap(await T(500, 180)); await p.sleep(i % 3 === 2 ? 900 : 60) } },
  async stir() { const a = await T(500, 335), r = (await T(620, 335))[0] - a[0]; await p.circle(a, r, 14, 7) },
  async roll() { const a = await T(500, 340), r = (await T(500, 460))[1] - a[1]; await p.rub(a, r * 0.4, r, 26, 6) },
  async stamp() { for (const i of [0, 1, 2, 3, 4]) { await p.tap(await T(240 + i * 130, 560)); await p.tap(await T(440, 290)) } },
  async pour() { await p.tap(await T(350, 250), 3600) },
  async heat() { // 오븐 끌어넣기, 프라이팬 휙, 냄비 젓기, 믹서 꾹
    const kind = await p.js("document.querySelector('.table').innerHTML.includes('class=\"buzz')||document.querySelector('.table circle[r=\"46\"]')?'blender':document.querySelector('.bub')?'pot':document.querySelector('.steam')&&document.querySelector('.flame')?'pan':'oven'")
    if (kind === 'oven') { await p.drag(await T(220, 370), await T(690, 350)); await p.sleep(2000); return 'mid' }
    if (kind === 'pan') for (let i = 0; i < 4; i++) { await p.path([await T(470, 400), await T(470, 340), await T(470, 250)]); await p.sleep(800) }
    if (kind === 'pot') { await p.tap(await T(905, 285)); await p.circle(await T(500, 300), (await T(580, 300))[0] - (await T(500, 300))[0], 11, 7) }
    if (kind === 'blender') { await p.tap(await T(860, 174)); await p.tap(await T(500, 480), 3600) }
  },
  async spread() { const on = await p.js("!!document.querySelector('.table rect[fill=\"#3f6653\"]')"); const c = await T(500, on ? 310 : 265), r = (await T(680, 300))[0] - (await T(500, 300))[0]; await p.rub(c, r, r * (on ? 0.75 : 0.62), 9, 8) },
  async lay() { for (const i of [1, 2, 3, 4]) await p.tap(`.tray .card:nth-child(${i})`); await p.drag('.tray .card:nth-child(5)', await D(200, 200)); await p.sleep(200); return 'tap' },
  async wrap() { for (let i = 0; i < 6; i++) await p.path([await T(500, 560), await T(500, 400), await T(500, 200)], 16) },
  async pat() { for (let i = 0; i < 7; i++) { await p.tap(await T(500, 340)) } },
  async top() {
    const n0 = await p.js("document.querySelectorAll('.tray .card').length")
    for (const [i, x, y] of [[3, 150, 170], [4, 250, 170], [6, 200, 210]]) { await p.tap(`.tray .card:nth-child(${Math.min(i, n0)})`); await p.tap(await D(x, y)) }
    await p.drag('.tray .card:nth-child(5)', await D(200, 150))
    if (await p.js("!!document.querySelector('[aria-label=\"소스로 그리기\"]')")) { await p.tap('[aria-label="소스로 그리기"]'); await p.rub(await D(200, 250), 40, 10, 3) }
    await p.sleep(200); return 'tap'
  },
}
const all = await p.js("[...document.querySelectorAll('.menu .card:not(.guestcard)')].map(b=>b.ariaLabel)") // 손님 과일 접시는 요리 단계가 없어서 test-guest.mjs 에서 본다
for (const name of only.length ? only : all) {
  const t0 = Date.now(); let last = '', log = []
  await p.until("!!document.querySelector('.menu .card')"); await p.tap(`.menu [aria-label="${name}"]`); await p.sleep(400)
  for (let g = 0; g < 14; g++) {
    const s = await st(); if (s === 'end') break
    if (s === last) { log.push('멈춤:' + s); await p.shot(`${w}_stuck_${s}`); break }
    last = s; const k = s.replace(/\d+$/, ''); log.push(k); await p.sleep(250)
    const r = await ACT[k]()
    if (!seen.has(k) || k === 'heat') { seen.add(k); await p.shot(`${w}_${k}${k === 'heat' ? g : ''}`) }
    if (r === 'tap') await p.tap('[aria-label="다 했어요"]')
    await p.until(`(()=>{const r=document.querySelector('[data-step]');return !r||r.dataset.step+r.dataset.i!=='${s}'})()`, 9000)
  }
  const end = await st(); console.log(end === 'end' ? '✓' : '✗', name, ((Date.now() - t0) / 1000).toFixed(0) + '초', log.join('>'))
  if (end === 'end') { await p.sleep(500); const i = all.indexOf(name); if (i < 2) { for (let j = 0; j < 3; j++) await p.tap([+w / 2, +h * 0.74]); await p.shot(`${w}_serve${i}`) } await p.tap('[aria-label="또 만들기"]') } else await p.js("game.getState().go('home')").then(() => p.sleep(300)).then(() => p.js("game.getState().go('cook')"))
  await p.sleep(300)
}
const left = await p.js('game.getState().s.basket'); console.log(Object.values(left).some((n) => n < 30) ? '✓' : '✗', '정원 재료 쓰기', JSON.stringify(left))
console.log('요리책', await p.js('game.getState().s.dishes.length')); await p.close()
