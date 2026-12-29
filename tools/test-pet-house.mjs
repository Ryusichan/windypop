// '내가 지어 준 집'(v3.1 S2)을 진짜 터치로: node tools/test-pet-house.mjs <폴더> [폭 높이]
// 블록 방에서 동물 친구에게 선물한 집이 동물 방에 단추로 나오고, 누르면 그 집에 들어가 친구가 지붕 밑에 있는지.
// 문이 없는 집을 선물하면 친구가 벽을 뚫지 않고 집 앞에서 기다리며 문을 놓자고 하는지 (꾸중 없음).
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = async (n, v) => { console.log(v ? '✓' : '✗', n); if (!v) console.log('   지금:', await p.js("JSON.stringify({room:game.getState().room,ex:window.explore&&{shut:explore.shut,roofed:explore.roofed,pose:explore.pose()},caps:(window.caps??[]).slice(-3)})")) }, shot = (n) => p.shot(`phouse${W}_${n}`)
const heard = (t, ms = 8000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
await p.until('!!window.game && game.getState().ready')
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
// 집 둘: 문 있는 집(친구에게 선물한 것)과 문 자리를 벽으로 막은 집(아직 선물 안 함)
await p.js(`(async()=>{const {PLANS}=await import('/src/blocks/plans.ts');const g=game.getState(),s=g.s,f=s.pets.find(p=>p.id===s.pet)??s.pets[0];const bl=PLANS.pet.blocks.map(b=>({...b}));const shut=bl.flatMap(b=>b.k==='door'?[{...b,k:'cube'},{...b,k:'cube',y:b.y+1}]:[b]);g.edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.builds=[{id:'hopen',name:'',theme:'rainbow',blocks:bl,at:Date.now(),pet:f.id},{id:'hshut',name:'',theme:'rainbow',blocks:shut,at:Date.now()-5000}]})})()`)
await p.js("game.getState().go('pets')"); await p.until(`!!document.querySelector('[aria-label="내가 지어 준 집"]')`, 30000); await p.sleep(2500)
await ok('선물한 집이 있으면 동물 방에 "내가 지어 준 집" 단추가 있다 (56px 이상, 그림 있음)', await p.js(`(()=>{const b=document.querySelector('[aria-label="내가 지어 준 집"]'),r=b.getBoundingClientRect();return Math.min(r.width,r.height)>=56&&r.left>=0&&r.bottom<=innerHeight&&!!b.querySelector('img')})()`)); await shot('button')
await p.tap('[aria-label="내가 지어 준 집"]')
await ok('누르면 블록 방의 그 집 안으로 들어간다', await p.until("game.getState().room==='blocks' && !!window.explore", 30000)); await p.sleep(3000)
await ok('친구가 지붕 밑 자리에 있다 (문으로 닿는 집)', await p.js('!explore.shut && explore.roofed')); await shot('inside')
// 문이 없는 집을 선물한다
await p.js("game.getState().go('home')"); await p.sleep(800)
await p.js("window.explore=undefined;game.getState().go('blocks','hshut')"); await p.until("!!document.querySelector('.touch canvas')", 30000); await p.sleep(3000)
await p.tap('[aria-label="동물에게 선물하기"]'); await p.until("!!document.querySelector('.sheet .faces .card')", 6000); await p.sleep(400)
await p.tap('.sheet .faces .card'); await p.until('!!window.explore', 10000)
await ok('문이 없는 집: 친구의 자리는 지붕 밑이 아니라 집 앞이다 (벽을 뚫지 않는다)', await p.js('explore.shut && !explore.roofed'))
await ok('집 앞에서 멈추고 문을 놓자고 한다', await heard('문을 놓아 줄까', 15000) && (await p.js('explore.pose()')) === 'sit'); await p.sleep(6000); await shot('shut')
await ok('나무라는 말이 없다', !(await p.js("caps.some(c=>/틀렸|안 돼|잘못|실패/.test(c))")))
await p.close()
