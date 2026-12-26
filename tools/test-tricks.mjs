// 동물 재주 부리기를 진짜 터치로: node tools/test-tricks.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out, safe: W > H ? { left: 0, right: 0, top: 24, bottom: 20 } : { left: 0, right: 0, top: 24, bottom: 20 } })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), P = (k) => p.js(`game.getState().s.pets.find(p=>p.id===game.getState().s.pet).${k}`), shot = (n) => p.shot(`t${W}_${process.env.PET ?? ""}${n}`)
const where = async () => p.where(...(await p.js('[brain.m.p[0],brain.m.p[1]+.55,brain.m.p[2]]')))
const calm = () => p.until('!brain.trick&&!brain.m.moving', 30000)
const line = (a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n])
await p.until('!!window.game && game.getState().ready')
await p.js(`game.getState().edit(s=>{s.pet=${JSON.stringify(process.env.PET ?? 'choco')};s.pets=s.pets.map(p=>({...p,love:0}))})`) // PET=moka 처럼 주면 그 친구로 논다
await p.js("game.getState().go('pets')"); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000); await p.sleep(500)
await p.tap('[aria-label="놀아 주기"]'); await p.sleep(400); await p.tap('[aria-label="재주 부리기"]'); await calm(); await p.sleep(600); await shot('0')
ok('친해지기 전에는 재주 그림이 셋', (await p.js("document.querySelectorAll('.pets .tray .btn:not(.showbtn)').length")) === 3)
// 엎드려: 위에서 아래로
const l0 = await P('love'); let c = await where()
await p.path(line([W * 0.3, H * 0.25], [W * 0.3, H * 0.6]), 16); await p.sleep(900); await shot('down')
ok('아래로 쓸면 엎드린다', (await p.js('brain.last')) === 'down'); await calm(); ok('재주를 부리면 더 친해진다', (await P('love')) > l0)
ok('첫 재주 스티커', await p.js("!!game.getState().s.stickers.trick"))
// 빙글: 동그라미
await p.circle([W * 0.3, H * 0.45], 70, 1, 12); await p.sleep(700); await shot('spin'); ok('동그라미를 그리면 돈다', (await p.js('brain.last')) === 'spin'); await calm()
// 손: 친구를 톡
c = await where(); await p.tap(c); await p.sleep(700); await shot('paw'); ok('친구를 누르면 손을 내민다', (await p.js('brain.last')) === 'paw'); await calm()
// 아직 안 생긴 재주(폴짝)나 모르는 모양은 갸웃 + 손 그림
await p.path(line([W * 0.3, H * 0.6], [W * 0.3, H * 0.25]), 16); await p.sleep(500)
const was = await p.js('brain.last'), hint = await p.js("!!document.querySelector('.trickdemo')"); await shot('tilt')
ok('아직 안 생긴 재주는 하지 않는다 (' + was + ')', was === 'paw'); ok('모르는 모양이면 손이 길을 보여 준다', hint)
// 그림을 누르면 손이 길을 보여 준다
await p.sleep(3800); await p.tap('[aria-label="손가락으로 동그라미를 그려 봐."]'); await p.sleep(500); ok('재주 그림을 누르면 손이 보여 준다', await p.js("!!document.querySelector('.trickdemo .hand.circle')")); await shot('demo')
// 친해지면 폴짝·데굴데굴이 생긴다
await p.js("game.getState().edit(s=>{s.pets=s.pets.map(p=>({...p,love:30}))})"); await p.sleep(400)
ok('친해지면 재주 그림이 다섯', (await p.js("document.querySelectorAll('.pets .tray .btn:not(.showbtn)').length")) === 5)
await p.path(line([W * 0.3, H * 0.6], [W * 0.3, H * 0.25]), 16); await p.sleep(700); await shot('jump'); ok('위로 쓸면 폴짝 뛴다', (await p.js('brain.last')) === 'jump'); await calm()
await p.path(line([W * 0.15, H * 0.4], [W * 0.5, H * 0.42]), 16); await p.sleep(900); await shot('roll'); ok('옆으로 밀면 데굴데굴 구른다', (await p.js('brain.last')) === 'roll'); await calm()
// 고양이도
await p.tap('[aria-label="뒤로"]'); await p.sleep(500); await p.tap('[aria-label="친구 바꾸기"]'); await p.sleep(400); await p.tap('[aria-label="나비"]'); await p.until("brain.kind==='nabi'&&brain.step===1&&!brain.m.moving", 60000)
await p.tap('[aria-label="놀아 주기"]'); await p.sleep(400); await p.tap('[aria-label="재주 부리기"]'); await calm(); await p.sleep(300)
await p.path(line([W * 0.15, H * 0.4], [W * 0.5, H * 0.42]), 16); await p.sleep(900); await shot('catroll'); ok('고양이도 구른다', (await p.js('brain.last')) === 'roll'); await calm()
ok('화면 오류 없음 ' + p.errors.join(' | '), p.errors.length === 0)
await p.close()
