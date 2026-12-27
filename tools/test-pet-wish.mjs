// 동물 방 '하루의 펫 친구'(바라는 것을 몸짓으로 보이고 아이가 골라 보기)를 진짜 터치로: node tools/test-pet-wish.mjs <사진 폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`wish${W}_${n}`)
const heard = (t, ms = 15000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))||(document.querySelector('.caption')?.textContent??'').includes(${JSON.stringify(t)})`, ms) // until 은 못 기다리면 false 를 준다
const fresh = () => p.js('window.caps=[]'), glow = (n) => p.js(`!!document.querySelector('[aria-label="${n}"]')?.className.includes('call')`)
const W8 = () => p.js('JSON.stringify({w:window.wish.wish,g:window.wish.glow})').then(JSON.parse)
const where = async () => p.where(...(await p.js('[brain.m.p[0],brain.m.p[1]+.55,brain.m.p[2]]')))
await p.until('!!window.game && game.getState().ready')
// 안내는 한국어 자막으로 본다. 배는 부르게 두어 처음 바라는 것이 '목마름'이 되게 한다
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.pets=s.pets.map(x=>({...x,food:90,clean:90,joy:90}))})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
await p.js("game.getState().go('pets')"); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000)

// 1) 한참 아무것도 안 하면 친구가 바라는 것을 보인다 (말풍선, 그릇 앞으로 감)
ok('가만히 있으면 친구가 바라는 것을 보인다 (목마름)', await p.until('window.wish.wish==="thirsty"', 30000))
ok('안내는 답을 말하지 않고 상황만 말한다', await heard('물그릇을 보고 있네', 5000))
await p.until('!brain.m.moving', 15000); await p.sleep(800)
ok('친구 머리 위에 물 그림 말풍선이 뜬다', await p.js("document.querySelector('.wishbub')?.dataset.wish==='thirsty'"))
ok('친구가 그릇 앞에 간다', await p.js('Math.hypot(brain.m.p[0]-(-1.5),brain.m.p[2]-0.95)<0.6'))
await shot('thirsty')

// 2) 다른 것(밥)을 주면 먹고, 한 번만 "물도 줄까?" 하고 단추·물 카드가 반짝인다
await p.tap('[aria-label="밥 주기"]'); await p.sleep(1200); await fresh()
await p.drag('[aria-label="밥"]', await p.js('bowlXY()')); await p.until('brain.step===3', 40000)
ok('다른 것을 하면 한 번 살짝 다시 알려 준다', await heard('물도 줄까', 8000))
ok('물 카드가 반짝인다', await glow('물'))
await p.until('brain.step===0', 30000); await p.sleep(600); await fresh()
// 3) 물을 주면 마시고 기뻐한다
await p.drag('[aria-label="물"]', await p.js('bowlXY()')); await p.until('brain.step===3', 40000)
ok('물을 주면 "꿀꺽꿀꺽 마셨네"', await heard('꿀꺽꿀꺽 마셨네', 8000))
ok('다 하면 바라는 것과 말풍선이 사라진다', !(await W8()).w && !(await p.js("!!document.querySelector('.wishbub')")))
await shot('drank')

// 4) 졸림: 침대 앞에서 하품 → 재우기 → 이불 → 잠들면 "새근새근"
await p.until('brain.step===0', 30000); await p.tap('[aria-label="뒤로"]'); await p.sleep(800); await p.until('!brain.m.moving', 20000)
await fresh(); await p.js("window.wish.start('sleepy')"); await p.until('!brain.m.moving', 20000); await p.sleep(1200)
ok('졸림: 하품을 한다고 말하고 침대 앞으로 간다', (await heard('하품을 하네', 5000)) && await p.js('brain.m.p[0]>1.5'))
ok('졸림: 달 그림 말풍선', await p.js("document.querySelector('.wishbub')?.dataset.wish==='sleepy'")); await shot('sleepy')
await p.tap('[aria-label="재우기"]'); await p.until("!!document.querySelector('[aria-label=\"이불\"]')", 60000); await fresh(); await p.tap('[aria-label="이불"]'); await p.until('brain.step===4', 40000)
ok('졸림: 잠들면 "새근새근"', await heard('새근새근', 8000))
await p.sleep(1500); await p.tap(await where()); await p.sleep(1500)

// 5) 놀이: 조르며 꼬리 흔들기 → 놀아 주기 → 공놀이 → 물어 오면 "신나게 놀았네"
await p.until('!brain.m.moving', 20000); await fresh(); await p.js("window.wish.start('play')"); await p.sleep(1500)
ok('놀이: 꼬리를 흔들며 조른다고 말한다', await heard('꼬리를 흔들며 조르고', 5000)); await shot('play')
await fresh(); await p.tap('[aria-label="놀아 주기"]'); await p.sleep(400); await p.tap('[aria-label="공놀이"]'); await p.until('!brain.m.moving', 30000); await p.sleep(800)
await p.tap([W * 0.7, H * 0.72]); await p.until('brain.step===0', 60000)
ok('놀이: 공놀이를 하면 "신나게 놀았네"', await heard('신나게 놀았네', 15000)); ok('놀이: 바라는 것이 사라진다', await p.js('window.wish.wish===null'))

// 6) 바라는 것이 있는데 한참 그대로면 맞는 단추만 살짝 반짝인다 (말은 하지 않는다)
await p.tap('[aria-label="뒤로"]'); await p.sleep(800); await p.until('!brain.m.moving', 20000)
await p.js("window.wish.start('hungry')"); await p.sleep(1000)
ok('배고픔: 처음에는 밥 주기가 반짝이지 않는다 (배부름 90)', !(await glow('밥 주기')))
ok('배고픔: 한참 기다리면 밥 주기가 반짝인다', await p.until('window.wish.glow', 25000) && await glow('밥 주기'))
await shot('hint')
await p.close()
