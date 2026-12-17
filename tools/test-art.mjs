// 다락 그림방을 진짜 터치로: node tools/test-art.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out, safe: W > H ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
let bad = 0
const ok = (n, v) => { if (!v) bad++; console.log(v ? '✓' : '✗', n) }, shot = (n) => p.shot(`a${W}_${n}`)
// 종이 위의 자리(0~1)를 화면 자리로, 종이의 색을 읽기
const at = (x, y) => p.js(`(()=>{const b=document.querySelector('.easel canvas').getBoundingClientRect();return [b.left+b.width*${x},b.top+b.height*${y}]})()`)
const px = (x, y) => p.js(`[...document.querySelector('.easel canvas').getContext('2d').getImageData(${Math.round(x * 1000)},${Math.round(y * 750)},1,1).data].slice(0,3).join()`)
const T = (type, list) => p.send('Input.dispatchTouchEvent', { type, touchPoints: list.map(([x, y], id) => ({ x, y, id })) })
const stroke = async (pts) => { const q = []; for (const a of pts) q.push(await at(...a)); await T('touchStart', [q[0]]); for (let i = 1; i < q.length; i++) for (let k = 1; k <= 8; k++) await T('touchMove', [[q[i - 1][0] + ((q[i][0] - q[i - 1][0]) * k) / 8, q[i - 1][1] + ((q[i][1] - q[i - 1][1]) * k) / 8]]); await T('touchEnd', []); await p.sleep(150) }
const photos = () => p.js("game.getState().s.photos.filter(x=>x.kind==='art')")
await p.until('!!window.game && game.getState().ready'); await p.js("game.getState().go('art')"); await p.until("!!document.querySelector('.artmenu .card')", 60000); await p.sleep(1200); await shot('menu')
// 빈 종이
await p.tap('[aria-label="하얀 종이"]'); await p.until("!!document.querySelector('.deskhand')"); await p.sleep(500); await shot('blank')
await stroke([[0.1, 0.2], [0.3, 0.5], [0.5, 0.2]]); ok('크레용', (await px(0.3, 0.49)) !== '255,255,255')
await p.tap('[data-tool="brush"]'); await p.tap('[aria-label="하늘색"]'); await stroke([[0.1, 0.7], [0.5, 0.6]]); ok('붓 색', (await px(0.3, 0.65)) !== '255,255,255')
await p.tap('[data-tool="rainbow"]'); await stroke([[0.1, 0.85], [0.4, 0.95], [0.9, 0.85]]); ok('무지개', new Set([await px(0.2, 0.883), await px(0.5, 0.93), await px(0.8, 0.87)]).size === 3); await p.tap('[data-tool="glitter"]'); await stroke([[0.6, 0.15], [0.9, 0.3]])
await p.tap('[data-tool="stamp"]'); await p.sleep(400); await p.tap(await at(0.7, 0.6)); await p.sleep(300); ok('도장', (await px(0.7, 0.6)) !== '255,255,255'); await shot('draw')
// 두 손가락으로 같이
await p.tap('[data-tool="brush"]'); { const a = await at(0.55, 0.4), b = await at(0.9, 0.5); await T('touchStart', [a, b]); for (let k = 1; k < 8; k++) await T('touchMove', [[a[0] + k * 3, a[1]], [b[0] - k * 3, b[1]]]); await T('touchEnd', []); await p.sleep(200) } ok('두 손가락', (await px(0.55, 0.4)) !== '255,255,255' && (await px(0.9, 0.5)) !== '255,255,255')
await p.tap('[data-tool="eraser"]'); await stroke([[0.28, 0.65], [0.32, 0.65]]); ok('지우개', (await px(0.3, 0.65)) === '255,255,255')
await p.tap('[aria-label="되돌리기"]'); await p.sleep(200); ok('되돌리기', (await px(0.3, 0.65)) !== '255,255,255')
await p.tap('[data-tool="bucket"]'); await p.tap('[aria-label="노랑"]'); await p.tap(await at(0.5, 0.5)); await p.sleep(300); ok('빈 종이 채우기', (await px(0.02, 0.5)) !== '255,255,255'); await p.sleep(3000)
ok('저절로 저장', (await photos()).length === 1)
await p.tap('[aria-label="다 그렸어요"]'); await p.sleep(900); await shot('done'); await p.until("!!document.querySelector('.artmenu')", 9000); await p.sleep(3200); ok('내 그림이 보임', await p.js("!!document.querySelector('.mine img')")); ok('스티커', !!(await p.js('game.getState().s.stickers.paint')))
// 색칠 공부: 칸만 칠해진다
if (await p.js("!!document.querySelector('.gift')")) { await p.tap('.gift'); await p.sleep(400) }
await p.js("document.querySelector('[aria-label=\"고양이 색칠하기\"]').scrollIntoView({block:'center'})"); await p.sleep(300); await p.tap('[aria-label="고양이 색칠하기"]'); await p.until("!!document.querySelector('.deskhand')"); await p.sleep(500)
await p.tap(await at(0.5, 0.42)); await p.sleep(300); const white = await px(0.01, 0.01); ok('칸 채우기', (await px(0.5, 0.42)) !== '255,255,255' && white === '255,255,255'); await p.tap('[aria-label="하늘색"]'); await p.tap(await at(0.02, 0.1)); await p.sleep(300); await shot('page'); await p.tap('[aria-label="뒤로"]'); await p.sleep(1500)
let l = await photos(); ok('나가도 저장', l.length === 2 && l[0].of === 'cat')
// 이어서 그리기
await p.js("document.querySelector('.mine').scrollIntoView({block:'center'})"); await p.sleep(400); await p.tap('.mine'); await p.until("!!document.querySelector('.easel')"); await p.sleep(1200); ok('이어 그리기: 색이 남아 있다', (await px(0.5, 0.42)) !== '255,255,255'); await p.tap('[data-tool="crayon"]'); await stroke([[0.2, 0.2], [0.4, 0.8]]); await p.sleep(3000); l = await photos(); ok('같은 그림에 저장', l.length === 2); await p.tap('[aria-label="뒤로"]'); await p.sleep(600)
// 구슬 꿰기
await p.js("document.querySelector('.artmenu .menu').scrollTop=0"); await p.sleep(200); await p.tap('[aria-label="구슬 꿰기"]'); await p.sleep(1200); await shot('beads0')
for (const n of ['동그란 구슬', '별 구슬', '하트 구슬', '꽃 구슬', '줄무늬 구슬']) await p.tap(`[aria-label="${n}"]`)
await p.tap('.beads [aria-label="하늘색"]'); await p.tap('[aria-label="동그란 구슬"]'); await p.drag('[aria-label="하트 구슬"]', [W > H ? W * 0.3 : W / 2, H * 0.35]); await p.sleep(900); await shot('beads1')
const list = await p.js('game.getState().s.beads[0]?.list'); ok('구슬 꿰기 ' + list, list?.length === 7 && list[5] === 'round:sky' && list[6] === 'heart:sky')
await p.tap('[aria-label="구슬 2"]'); ok('구슬 빼기', (await p.js('game.getState().s.beads[0].list.length')) === 6); await p.tap('[aria-label="되돌리기"]'); ok('되돌리기', (await p.js('game.getState().s.beads[0].list.length')) === 7)
await p.tap('[aria-label="새 목걸이"]'); ok('새 목걸이를 꿰어도 앞의 것이 남는다', (await p.js('game.getState().s.beads.length')) === 1); await p.tap('[aria-label="별 구슬"]'); ok('둘째 목걸이', (await p.js('game.getState().s.beads.length')) === 2)
await p.tap('[aria-label="걸어 주기"]'); await p.sleep(1200); await shot('worn'); ok('인형이 건다', (await p.js('game.getState().s.dolls.find(d=>d.id===game.getState().s.doll).wear.neck?.id')) === 'beads')
await p.sleep(2500); await p.js("game.getState().go('fashion')"); await p.sleep(4000); await shot('room')
await p.js("game.getState().go('album')"); await p.sleep(2500); await p.tap('.snapcard'); await p.sleep(700); await shot('album'); ok('사진첩에서 이어 그리기', await p.js("!!document.querySelector('[aria-label=\"이어서 그리기\"]')"))
console.log(bad ? `${bad}개 고칠 것` : '모두 통과'); await p.close()
