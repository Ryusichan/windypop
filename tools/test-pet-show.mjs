// 동물 방 재주 부리기의 '작은 공연'을 진짜 터치로: node tools/test-pet-show.mjs <폴더> [폭 높이]
// 재주 카드를 눌러 세 칸을 채우고 → 한 칸 빼고 다시 채우기 → 공연 시작 → 그 차례대로 하는지 → 짠 공연이 남는지
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`show${W}_${n}`)
const heard = (t, ms = 8000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const filled = () => p.js("document.querySelectorAll('.showrow .slot.full').length")
await p.until('!!window.game && game.getState().ready')
// 친한 친구로 둔다 (재주 다섯 가지가 다 있다). 지난 공연은 지운다
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.pet='choco';s.pets=s.pets.map(p=>p.id==='choco'?{...p,love:40,food:90,clean:90,joy:90,show:undefined}:p)})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
await p.js("game.getState().go('pets')"); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000); await p.sleep(500)
await p.tap('[aria-label="놀아 주기"]'); await p.sleep(400); await p.tap('[aria-label="재주 부리기"]'); await p.until('!brain.trick&&!brain.m.moving', 30000); await p.sleep(600)
await p.tap('[aria-label="작은 공연"]'); await p.sleep(500)
ok('작은 공연을 열면 안내한다', await heard('작은 공연을 해 보자'))
ok('빈 칸 셋이 있다', (await p.js("document.querySelectorAll('.showrow .slot').length")) === 3 && (await filled()) === 0)
for (const k of ['빙글빙글', '폴짝', '엎드려']) { await p.tap(`.showtray [aria-label="${k}"]`); await p.sleep(400) }
ok('재주를 누르면 칸이 차례로 찬다', (await filled()) === 3)
await p.tap(`.showtray [aria-label="손"]`); await p.sleep(400)
ok('넷째는 다 찼다고 말한다', await heard('세 칸이 다 찼어'))
await p.tap('[aria-label="2번째 재주 빼기"]'); await p.sleep(400)
ok('칸을 누르면 뺀다', (await filled()) === 2)
await p.tap(`.showtray [aria-label="데굴데굴"]`); await p.sleep(400); await shot('slots')
// 이제 차례: 빙글빙글 → 엎드려 → 데굴데굴
await p.js("window.did=[];window._t=setInterval(()=>{if(brain.trick&&window.did[window.did.length-1]!==brain.trick)window.did.push(brain.trick)},50)")
await p.tap('[aria-label="공연 시작"]')
ok('공연 시작이라고 말한다', await heard('공연 시작'))
ok('공연이 끝나면 차례를 말해 준다', await heard('멋진 공연이었어', 40000)); await shot('done')
ok('친구가 짠 차례대로 했다', (await p.js('JSON.stringify(window.did)')) === JSON.stringify(['spin', 'down', 'roll']))
ok('짠 공연이 저장된다', (await p.js("JSON.stringify(game.getState().s.pets.find(p=>p.id==='choco').show)")) === JSON.stringify(['spin', 'down', 'roll']))
await p.tap('[aria-label="공연 그만"]'); await p.sleep(400); await p.tap('[aria-label="작은 공연"]'); await p.sleep(500)
ok('다시 열면 지난 공연이 그대로', (await filled()) === 3 && await heard('지난번에 짠 공연'))
await p.close()
