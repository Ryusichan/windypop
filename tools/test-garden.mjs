// 정원을 진짜 터치로: node tools/test-garden.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out, safe: W > H ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`g${W}_${n}`), bed = (i) => p.js(`game.getState().s.garden[${i}]`)
const at = (i, y = 0.3) => W > H ? p.where((i % 4 - 1.5) * 1.95, y, (i < 4 ? -0.5 : 0.5) * 1.95) : p.where((i % 2 - 0.5) * 1.95, y, (Math.floor(i / 2) - 1.5) * 1.95)
await p.until('!!window.game && game.getState().ready'); await p.js("game.getState().go('garden')"); await p.until('!!window.wet', 60000); await p.sleep(3500); await shot('empty')
await p.drag('[aria-label="튤립 씨앗"]', await at(0)); ok('끌어다 심기', (await bed(0))?.k === 'tulip')
for (const [i, n] of [[1, '딸기'], [2, '해바라기'], [3, '당근'], [4, '토마토'], [5, '장미'], [6, '호박'], [7, '옥수수']]) { await p.tap(`[aria-label="${n} 씨앗"]`); if (n === '장미') await p.tap('[aria-label="연보라"]'); await p.tap(await at(i)); await p.sleep(150) }
const g = await p.js('game.getState().s.garden'); ok('눌러서 심기', g.every(Boolean)); ok('꽃 색 고르기', g[5]?.c === 'lavender'); await p.sleep(1200); await shot('seed')
ok('물뿌리개 저절로 들기', await p.js("document.querySelector('[aria-label=\"물뿌리개\"]').getAttribute('aria-pressed')==='true'"))
const T = (type, q) => p.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] })
for (let round = 0; round < 9; round++) {
  const todo = (await p.js('game.getState().s.garden.map((b,i)=>b&&b.g<3?i:-1).filter(i=>i>=0)')); if (!todo.length) break
  for (const i of todo) { const q = await at(i), g0 = (await bed(i)).g; await T('touchStart', q); for (let k = 0; k < 60 && (await bed(i)).g === g0; k++) { await T('touchMove', [q[0] + (k % 2) * 8, q[1]]); await p.sleep(90) } if (round === 1 && i === 2) await shot('water'); await T('touchEnd') }
  if (round < 2) { await p.sleep(900); await shot('grow' + round) }
}
ok('다 자람', (await p.js('game.getState().s.garden.every(b=>b.g===3)'))); await p.sleep(5000); await shot('full')
await p.tap('[aria-label="물뿌리개"]'); const before = await p.js('Object.keys(game.getState().s.basket).length')
// 앞줄부터 딴다 (키 큰 것이 뒤를 가린다)
await p.tap(await at(7, 1)); await p.sleep(700); await shot('pick'); ok('옥수수 따기', (await p.js('game.getState().s.basket.corn')) === 3 && !(await bed(7)))
await p.tap(await at(3, 0.4)); await p.sleep(700); ok('당근 뽑기', (await p.js('game.getState().s.basket.carrot')) === 3 && !(await bed(3)))
await p.tap(await at(5, 0.8)); await p.sleep(2500); ok('꽃 따기 (다시 핀다)', (await p.js("game.getState().s.basket['rose:lavender']")) === 3 && (await bed(5))?.g === 2)
await p.tap('[aria-label="바구니"]'); await p.sleep(900); await shot('basket'); await p.tap('[aria-label="장미 3개"]'); await p.sleep(1500); ok('꽃다발 주기', (await p.js("game.getState().s.dolls[0].wear.hand?.c")) === 'lavender'); await shot('bouquet')
const f0 = await p.js('game.getState().s.pets[0].food'); await p.tap('[aria-label="바구니"]'); await p.sleep(500); await p.tap('[aria-label="당근 3개"]'); await p.sleep(2600); await shot('treat'); await p.until(`game.getState().s.pets[0].food>${f0}`, 30000); ok('당근 먹이기', (await p.js('game.getState().s.pets[0].food')) > f0)
const n0 = await p.js('game.getState().s.garden.filter(Boolean).length'), q = await at(4, 0.5); await T('touchStart', q); await p.sleep(900); await T('touchEnd'); ok('길게 눌러 뽑기', (await p.js('game.getState().s.garden.filter(Boolean).length')) === n0 - 1)
await p.tap('[aria-label="되돌리기"]'); await p.sleep(600); ok('뽑은 것 되돌리기', (await p.js('game.getState().s.garden.filter(Boolean).length')) === n0); await shot('undo')
await p.tap('[aria-label="사진 찍기"]'); await p.sleep(900); await shot('photo'); ok('사진', (await p.js("game.getState().s.photos[0]?.kind")) === 'garden')
await p.close()
