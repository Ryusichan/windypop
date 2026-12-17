// 동물 방 꾸미기를 진짜 터치로: node tools/test-deco.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out, safe: W > H ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), home = () => p.js('game.getState().s.petHome'), shot = (n) => p.shot(`d${W}_${n}`)
await p.until('!!window.game && game.getState().ready'); await p.js("game.getState().go('pets')"); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000); await p.sleep(400); await shot('before')
await p.tap('[aria-label="방 꾸미기"]'); await p.sleep(4000); await shot('open')
await p.tap('[aria-label="별 벽지"]'); await p.tap('[aria-label="하늘색"]'); let v = await home(); ok('벽지', v.wall.id === 'star' && v.wall.c === 'sky')
await p.tap('[aria-label="바닥"]'); await p.tap('[aria-label="네모 바닥"]'); await p.tap('[aria-label="노랑"]'); v = await home(); ok('바닥', v.floor.id === 'tile' && v.floor.c === 'butter')
await p.tap('[aria-label="깔개"]'); await p.tap('[aria-label="하트 깔개"]'); v = await home(); ok('깔개', v.rug.id === 'heart')
await p.tap('[aria-label="침대"]'); await p.tap('[aria-label="공주님 침대"]'); v = await home(); ok('침대', v.bed.id === 'canopy'); await p.sleep(1200); await shot('room1')
await p.tap('[aria-label="물건 놓기"]'); await p.sleep(400); await shot('item0'); await p.tap('[aria-label="뾰족 천막"]'); v = await home(); ok('눌러서 놓기 (빈자리로)', v.items[1]?.id === 'tent')
await p.drag('[aria-label="별 등"]', await p.where(-0.8, 0.3, -2)); v = await home(); ok('끌어다 놓기', v.items[2]?.id === 'lamp'); await p.tap('.pets .dots [aria-label="분홍"]'); v = await home(); ok('물건 색', v.items[2]?.c === 'pink')
await p.tap(await p.where(-3.9, 0.4, -1.6)); await p.sleep(300); await p.tap('[aria-label="치우기"]'); v = await home(); ok('눌러서 골라 치우기', v.items[0] === null && v.items[2]?.id === 'lamp'); await p.sleep(900); await shot('room2')
await p.tap('[aria-label="뒤로"]'); await p.sleep(4500); await p.tap(await p.where(-0.8, 1.2, -2)); await p.sleep(250); ok('물건을 누르면 동물이 간다', await p.js('brain.fast||brain.m.moving')); await p.sleep(3500); await shot('visit')
// 나머지 모양도 한 번씩
for (const [n, e] of Object.entries({ a: "wall:{id:'flower',c:'pink'},floor:{id:'grass',c:'lavender'},rug:{id:'flower',c:'butter'},bed:{id:'cloud',c:'sky'},items:['plant','tank','bear','pit','tunnel','pillow']", b: "wall:{id:'cloud',c:'lavender'},floor:{id:'soft',c:'mint'},rug:{id:'star',c:'butter'},bed:{id:'basket',c:'pink'},items:['drum','cake','basket','tree','tent','bear']", c: "wall:{id:'heart',c:'mint'},floor:{id:'wood',c:'pink'},rug:{id:'cloud',c:'sky'},bed:{id:'round',c:'peach'},items:['lamp','plant','drum','cake','pit','tank']" })) { await p.js(`game.getState().edit(s=>{const C={plant:'pink',tank:'sky',bear:'brown',pit:'sky',tunnel:'butter',pillow:'lavender',drum:'red',cake:'pink',basket:'peach',tree:'lavender',tent:'mint',lamp:'butter'},h={${e}};s.petHome={...h,items:h.items.map(id=>({id,c:C[id]}))}})`); await p.sleep(1800); await shot('look_' + n) }
await p.tap('[aria-label="재우기"]'); await p.until("!!document.querySelector('[aria-label=\"이불\"]')", 60000); await p.tap('[aria-label="이불"]'); await p.until('brain.step===4', 40000); await p.sleep(1200); await shot('night')
await p.js("game.getState().go('home')"); await p.sleep(4500); await shot('home'); await p.close()
