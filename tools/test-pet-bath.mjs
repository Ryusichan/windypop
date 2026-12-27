// 동물 방 목욕을 진짜 터치로: node tools/test-pet-bath.mjs <폴더> [폭 높이]
// 흙 자국이 보이고, 그 자리를 문지르면 옅어지고, 문지르지 않고 톡톡 누르기만 해도 거품 → 헹구기 → 수건까지 끝나는지
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`bath${W}_${n}`)
const heard = (t, ms = 8000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const where = async () => p.where(...(await p.js('[brain.m.p[0],brain.m.p[1]+.55,brain.m.p[2]]')))
const oks = () => p.js("document.querySelectorAll('.washbar .ok').length")
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.pet='choco';s.pets=s.pets.map(p=>p.id==='choco'?{...p,clean:30,food:90,joy:90}:p)})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
await p.js("game.getState().go('pets')"); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000); await p.sleep(500)
await p.tap('[aria-label="목욕하기"]')
ok('흙이 묻었다고 말한다', await heard('흙이 묻었네'))
await p.until('!brain.m.moving', 30000); await p.sleep(1200)
ok('몸에 흙 자국 셋이 보인다', (await p.js("document.querySelectorAll('.mudspot').length")) === 3); await shot('mud')
// 첫째 자국 자리를 문지른다
const m0 = await p.js('[window.mud.at[0].x, window.mud.at[0].y]')
await p.rub(m0, 14, 10, 6, 10); await p.sleep(400)
ok('흙 자국을 문지르면 옅어진다', (await p.js('window.mud.mud[0]')) < 1)
for (let i = 0; i < 4 && (await p.js('window.mud.mud[0]')) > 0; i++) await p.rub(m0, 14, 10, 6, 10)
ok('다 문지르면 그 자국이 사라진다', (await p.js('window.mud.mud[0]')) === 0); await shot('wiped')
// 이제 톡톡 누르기만 한다
const c = await where()
for (let i = 0; i < 14 && (await oks()) < 1; i++) { await p.tap(c); await p.sleep(160) }
ok('톡톡 눌러도 거품이 다 찬다', (await oks()) === 1)
ok('거품이 차면 남은 흙 자국도 사라진다', (await p.js("document.querySelectorAll('.mudspot').length")) === 0)
for (let i = 0; i < 16 && (await p.js('brain.step')) !== 9 && (await oks()) < 2; i++) { await p.tap(c); await p.sleep(160) }
ok('톡톡 눌러 헹구면 몸을 턴다', await heard('물을 털었어', 6000))
await p.until("document.querySelectorAll('.washbar .ok').length===2", 30000)
const c2 = await where()
for (let i = 0; i < 16 && (await p.js("game.getState().s.pets.find(p=>p.id==='choco').clean")) < 100; i++) { await p.tap(c2); await p.sleep(160) }
ok('톡톡 눌러 수건으로 닦으면 깨끗해진다', (await p.js("game.getState().s.pets.find(p=>p.id==='choco').clean")) === 100)
await p.close()
