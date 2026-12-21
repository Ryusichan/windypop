// 동물 친구 방을 진짜 터치로: node tools/test-pets.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out, safe: W > H ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), P = (k) => p.js(`game.getState().s.pets.find(p=>p.id===game.getState().s.pet).${k}`), shot = (n) => p.shot(`p${W}_${process.env.PET ?? ''}${n}`)
/** 동물이 화면 어디에 있나 */
const where = async () => p.where(...(await p.js('[brain.m.p[0],brain.m.p[1]+.55,brain.m.p[2]]')))
await p.until('!!window.game && game.getState().ready')
// PET=moka 처럼 주면 그 친구로 논다
if (process.env.PET) await p.js(`game.getState().edit(s=>{s.pet=${JSON.stringify(process.env.PET)}})`)
await p.js("game.getState().go('pets')"); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000); await p.sleep(500); await shot('hello')
const love0 = await P('love'); let c = await where(); await p.rub(c, 30, 14, 16, 30); ok('쓰다듬기', (await P('love')) > love0); await p.path([c, [c[0] + 30, c[1]], [c[0], c[1]], [c[0] + 20, c[1]]], 60)
await p.tap('[aria-label="밥 주기"]'); await p.sleep(1200); await shot('feed0'); const f0 = await P('food'); await p.drag('[aria-label="생선"]', [W * 0.75, H * 0.5]); await p.sleep(900); ok('바닥에 놓으면 먹지 않는다 (다시 해 보기)', (await p.js('brain.step')) === 0); await p.drag('[aria-label="생선"]', await p.js('bowlXY()')); await p.until('brain.step===2', 40000); await p.sleep(400); await shot('feed'); await p.until(`game.getState().s.pets.find(p=>p.id===game.getState().s.pet).food>${f0}`, 60000); ok('밥 먹기', (await P('food')) > f0)
await p.tap('[aria-label="뒤로"]'); await p.sleep(600); await p.tap('[aria-label="목욕하기"]'); await p.until('!brain.m.moving', 30000); await p.sleep(2500); c = await where()
for (let i = 0; i < 8 && (await p.js("document.querySelector('.washbar .now')?.parentElement.children[0].className")) === 'now'; i++) { await p.rub(c, 60, 45, 8, 12); if (i === 1) { await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c[0], y: c[1] }] }); await p.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: c[0] + 20, y: c[1] - 10 }] }); await shot('foam'); await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) } }
ok('거품', (await p.js("document.querySelectorAll('.washbar .ok').length")) === 1)
for (let i = 0; i < 9 && (await p.js("brain.step")) !== 9 && (await p.js("document.querySelectorAll('.washbar .ok').length")) < 2; i++) await p.rub(c, 60, 45, 8, 12)
await shot('shake'); await p.until("document.querySelectorAll('.washbar .ok').length===2", 30000); for (let i = 0; i < 9 && (await P('clean')) < 100; i++) await p.rub(c, 60, 45, 8, 12)
ok('목욕', (await P('clean')) === 100); await p.until("!!document.querySelector('[aria-label=\"놀아 주기\"]')", 30000)
const play = async (n) => { if (!(await p.js(`!!document.querySelector('[aria-label="${n}"]')`))) await p.tap('[aria-label="놀아 주기"]'); await p.sleep(300); await p.tap(`[aria-label="${n}"]`) }
await play('공놀이'); await p.until('!brain.m.moving', 30000); await p.sleep(800); const j0 = await P('love'); await p.tap([W * 0.7, H * 0.72]); await p.sleep(1200); await shot('ball'); await p.until('brain.step===0', 60000); ok('공 물어 오기', (await P('love')) > j0)
await p.tap('[aria-label="뒤로"]'); await p.sleep(500); await play('숨바꼭질'); await p.sleep(400); await shot('eyes'); await p.until("brain.step===1&&!document.querySelector('.eyes')", 60000); await p.sleep(1500); await shot('hide')
for (const x of [[-2.7, -0.9], [0, -1.5], [2.7, -0.9]]) { if ((await p.js('brain.step')) !== 1) break; const q = await p.where(x[0], 0.55, x[1]); await p.tap(q); await p.sleep(300) } ok('찾기', (await p.js('brain.step')) !== 1); await shot('found')
await p.tap('[aria-label="뒤로"]'); await p.sleep(500); await play('깃털을 살랑살랑 움직여 봐.'); await p.sleep(800); await p.path(Array.from({ length: 50 }, (_, i) => [W / 2 + Math.sin(i / 8) * W * 0.25, H * 0.7]), 60); ok('깃털', true)
await p.js("game.getState().edit(s=>{s.pets=s.pets.map(p=>({...p,love:25}))})"); await p.tap('[aria-label="뒤로"]'); await p.sleep(500); await p.tap('[aria-label="놀아 주기"]'); await p.sleep(300); await shot('toys'); await p.tap('[aria-label="비눗방울이야"]'); await p.sleep(900); for (let i = 0; i < 4; i++) await p.tap([W * (0.35 + i * 0.1), H * 0.6]); await shot('bubble'); const n = await p.js('brain.bubbles.length'); ok('비눗방울', n > 0)
await p.tap('[aria-label="뒤로"]'); await p.sleep(500); await p.tap('[aria-label="꾸미기"]'); await p.sleep(1500); for (const k of ['왕관', '스웨터', '방울 목걸이']) { await p.tap(`[aria-label="${k}"]`); await p.sleep(200) } await p.tap('[aria-label="민트"]'); await p.sleep(1500); await shot('dress'); ok('꾸미기', await P('wear.hat.id') === 'crown' && await P('wear.neck.c') === 'mint')
await p.tap('[aria-label="뒤로"]'); await p.sleep(500); await p.tap('[aria-label="재우기"]'); await p.until("!!document.querySelector('[aria-label=\"이불\"]')", 60000); await shot('sleep0'); await p.tap('[aria-label="이불"]'); await p.until('brain.step===4', 40000); await p.sleep(1500); await shot('sleep'); await p.tap(await where()); await p.sleep(600); ok('깨우기', (await p.js('brain.mode')) === 'idle')
await p.tap('[aria-label="친구 바꾸기"]'); await p.sleep(400); await p.tap('[aria-label="호두"]'); await p.until("brain.kind==='hodu'&&brain.step===1&&!brain.m.moving", 60000); await p.sleep(400); await shot('cat'); await p.close()
