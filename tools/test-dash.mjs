// 아이가 방을 정신없이 드나들어도 멀쩡한지: node tools/test-dash.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
await p.until('!!window.game && game.getState().ready')
const rooms = ['home', 'pets', 'blocks', 'village', 'garden', 'party', 'fashion', 'art', 'cook', 'album']
for (const ms of [400, 30, 80, 150, 250]) for (const r of rooms) { await p.js(`game.getState().go('${r}')`); await p.sleep(ms) }
for (const r of ['pets', 'home']) {
  await p.js(`game.getState().go('${r}')`); await p.sleep(4000)
  console.log(await p.js("game.getState().room+!!document.querySelector('canvas')") === r + 'true' ? '✓' : '✗', '마지막에', r)
}
await p.tap(await p.where(...(+w > +h ? [0, 1.2, 1.2] : [1.8, 3.9, 1.2]))); await p.sleep(2500)
console.log((await p.js('game.getState().room')) !== 'home' ? '✓' : '✗', '집에서 방 누르기가 듣는다'); await p.shot(`${w}_dash`)
await p.close() // 오류가 있었으면 여기서 찍힌다
