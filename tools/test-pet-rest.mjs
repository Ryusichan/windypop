// 동물 방 '내 펫의 휴식집' 둘러보기를 진짜 터치로: node tools/test-pet-rest.mjs <폴더> [폭 높이]
// 방 꾸미기에 물건(방석·장난감 바구니·천막·고양이 나무)을 놓고 '둘러보기' → 친구가 물건마다 찾아가 써 보고 마지막엔 침대에서 쉰다.
// 둘러보는 중에 방을 고치면 그만두고 앞으로 나온다. 물건이 없으면 침대로만 간다.
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`rest${W}_${n}`)
const heard = (t, ms = 15000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const B = (k) => p.js(`brain.${k}`)
await p.until('!!window.game && game.getState().ready')
await p.js(`game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.pet='choco';s.pets=s.pets.map(p=>p.id==='choco'?{...p,clean:90,food:90,joy:90}:p);s.petHome={...s.petHome,items:[{id:'pillow',c:'lavender'},{id:'basket',c:'peach'},{id:'tent',c:'mint'},null,null,{id:'tree',c:'lavender'}]}})`)
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
await p.js("game.getState().go('pets')"); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000); await p.sleep(500)
await p.tap('[aria-label="방 꾸미기"]'); await p.until(`!!document.querySelector('[aria-label="둘러보기"]')`, 5000); await p.sleep(1500)
ok('꾸미기에 둘러보기 단추가 56px 넘게 화면 안에', await p.js(`(()=>{const r=document.querySelector('[aria-label="둘러보기"]').getBoundingClientRect();return r.width>=56&&r.height>=56&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.top>=0})()`)); await shot('deco')
await p.js('window.caps=[]'); await p.tap('[aria-label="둘러보기"]')
ok('둘러본다고 말한다', await heard('방을 둘러볼 거야', 5000))
ok('들를 곳이 물건 넷', (await B('stops.length')) === 4)
ok('방석에 가서 눕는다 (폭신폭신)', await heard('폭신폭신') && (await B("act.pose")) === 'lie'); await shot('pillow')
ok('장난감 바구니에 간다', await heard('장난감이 가득'))
ok('천막에 쏙 들어간다', await heard('천막이다')); await p.sleep(800); await shot('tent')
ok('고양이 나무에서 폴짝', await heard('올라가고 싶은가'))
ok('마지막엔 침대에서 쉬고 방이 마음에 든다고 한다', await heard('마음에 쏙 든대', 25000)); await p.sleep(1500)
ok('침대 위에서 잔다', ['sleep', 'lie'].includes(await B('act.pose')) && Math.abs((await B('m.p[0]')) - 2.5) < 0.4); await shot('bed')
// 다시 둘러보다가 방을 고치면 그만둔다
await p.tap('[aria-label="둘러보기"]'); await p.sleep(1500)
await p.tap('[aria-label="벽지"]'); await p.sleep(400)
await p.tap('.decotray .card:not(.on)'); await p.sleep(600)
ok('둘러보다 방을 고치면 그만둔다', (await B('at')) === -1)
// 물건이 없으면 침대로만
await p.js("game.getState().edit(s=>{s.petHome={...s.petHome,items:[null,null,null,null,null,null]}})"); await p.sleep(1500)
await p.js('window.caps=[]'); await p.tap('[aria-label="둘러보기"]')
ok('물건이 없으면 침대로 가 보자고 한다', await heard('물건을 놓아 주면', 5000))
ok('그래도 침대에서 쉰다', await heard('마음에 쏙 든대', 20000))
await p.close()
