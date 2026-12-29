// 정원 '작은 정원 관찰 도감'(v2 D06)을 진짜 터치로: node tools/test-garden-field.mjs <폴더> [폭 높이]
// 돋보기 끌어 나비에 머물기 → 크게 보기·특징 → 사진으로 도감에 → 무당벌레(톡) → 같은 점 → 나뭇잎 → 다른 점 → 또 넣기
// → 저녁(달팽이 나옴, 나비 숨음) → 도감 열기·다시 듣기 → 새로 열어도 도감이 남아 있는지(저장 21판)
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = async (n, v) => { console.log(v ? '✓' : '✗', n); if (!v) console.log('   지금:', await p.js("JSON.stringify({f:window.field, caps:(window.caps??[]).slice(-3)})")) }
const shot = (n) => p.shot(`field${W}_${n}`)
const heard = (t, ms = 6000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const mid = (sel) => p.js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`)
const inView = (sel) => p.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&Math.min(r.width,r.height)>=56})`)
const saved = () => p.js('JSON.stringify(game.getState().s.field??[])')
const caps = "window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})"
/** 돋보기를 그 물건 위로 끌고 가서 머문다. 돋보기 그림의 둥근 유리(왼쪽 위)가 물건에 오도록 잡은 자리를 맞춘다 */
const lensTo = async (id) => {
  const a = await mid('.flens'), b = await mid(`.fthing[aria-label^="${id}"]`), q = Array.from({ length: 16 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 15, a[1] + (b[1] - a[1]) * i / 15])
  for (let i = 0; i < 45; i++) q.push(b); await p.path(q, 20)
}
await p.until('!!window.game && game.getState().ready', 60000)
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.field=[]})"); await p.js(caps)
await p.js("game.setState({room:'garden',arg:undefined,entry:'field'})")
await ok('정원이 entry field 를 받으면 관찰 도감부터', await p.until('!!window.field', 9000))
await ok('처음 안내: 돋보기를 끌어서 살펴보자', await heard('돋보기를 끌어서', 5000))
await ok('돋보기·낮저녁·도감 단추가 화면 안, 56px 이상', await inView('.flens, .fside .btn, .bar .btn')); await p.sleep(400); await shot('start')
await ok('낮의 물건이 모두 화면 안 (아래 줄 단추에 안 가림)', await inView('.fthing:not(.gone)'))
// 1. 나비: 돋보기를 끌어 머문다
await lensTo('나비')
await ok('돋보기를 대고 머물면 크게 보여 주고 진짜 특징을 말한다', await p.until("window.field.show==='butterfly'", 3000) && await heard('날개가 네 장', 3000)); await shot('zoom')
await p.tap('[aria-label="사진 찍어 도감에 넣기"]')
await ok('사진기를 누르면 도감에 들어가고 저장된다', await heard('나비를 도감에 넣었어', 3000) && await p.until("(game.getState().s.field??[]).includes('butterfly')", 2000))
await p.tap('.fcard [aria-label="닫기"]'); await p.sleep(300)
// 2. 무당벌레: 톡 눌러도 돋보기가 날아가 살펴본다
await p.tap('.fthing[aria-label="무당벌레 살펴보기"]')
await ok('톡 누르면 돋보기가 가서 살펴본다', await p.until("window.field.show==='ladybug'", 3000) && await heard('까만 점', 3000))
await p.tap('[aria-label="사진 찍어 도감에 넣기"]')
await ok('같은 무리면 같은 점: 나비와 무당벌레, 둘 다 다리가 여섯 개인 곤충', await heard('나비와 무당벌레, 둘 다 다리가 여섯 개인 곤충이야', 3000))
await p.tap('.fcard [aria-label="닫기"]'); await p.sleep(300)
// 3. 나뭇잎: 다른 점
await lensTo('나뭇잎')
await ok('나뭇잎: 잎맥', await p.until("window.field.show==='leaf'", 3000) && await heard('잎맥', 3000))
await p.tap('[aria-label="사진 찍어 도감에 넣기"]')
await ok('다른 무리면 다른 점: 무당벌레는 곤충이고, 나뭇잎은 식물', await heard('무당벌레는 다리가 여섯 개인 곤충이고, 나뭇잎은 햇빛을 받아 자라는 식물이야', 3000))
await p.sleep(400); await p.tap('[aria-label="사진 찍어 도감에 넣기"]')
await ok('또 찍으면 "벌써 도감에 있어" (두 번 들어가지 않음)', await heard('벌써 도감에 있어', 3000) && (await saved()) === '["butterfly","ladybug","leaf"]')
await p.tap('.fcard [aria-label="닫기"]'); await p.sleep(300)
// 4. 저녁
await p.tap('[aria-label="저녁으로 바꾸기"]'); await p.sleep(900)
await ok('저녁: 달팽이·토끼가 나오고 나비는 쉬러 간다', await p.js("!document.querySelector('.fthing[aria-label=\"달팽이 살펴보기\"]').classList.contains('gone') && document.querySelector('.fthing[aria-label=\"나비 살펴보기\"]').classList.contains('gone')") && await heard('오늘 저녁 이 정원에는', 3000))
await ok('저녁의 물건도 화면 안', await inView('.fthing:not(.gone)')); await shot('eve')
await lensTo('달팽이')
await ok('달팽이: 더듬이 끝에 눈', await p.until("window.field.show==='snail'", 3000) && await heard('더듬이', 4000))
await p.tap('.fcard [aria-label="닫기"]'); await p.sleep(300)
// 5. 도감
await p.tap('[aria-label="관찰 도감"]')
await ok('도감: 넣은 셋이 그림으로', (await p.js("document.querySelectorAll('.fslot.has').length")) === 3 && await heard('도감에 3가지', 3000))
await p.sleep(600)
await ok('도감 칸이 화면 안, 56px 이상', await inView('.fslot, .fbook .btn')); await shot('book')
await p.tap('.fslot[aria-label="무당벌레"]')
await ok('도감의 그림을 누르면 다시 들려준다', await heard('진딧물', 3000))
await p.tap('.fbook [aria-label="닫기"]')
await ok('나무라는 말이 한 번도 없다', !(await p.js("caps.some(c=>/틀렸|안 돼|잘못|잡았/.test(c))")))
// 6. 새로 열어도 남아 있다
await p.sleep(1200); await p.js('location.reload()'); await p.sleep(1500)
await p.until('!!window.game && game.getState().ready', 60000)
await ok('다시 열어도 도감이 그대로 (21판에서 생긴 칸)', (await saved()) === '["butterfly","ladybug","leaf"]' && (await p.js('game.getState().s.v')) >= 21)
await p.js("game.setState({room:'garden',arg:undefined,entry:'field'})"); await p.until('!!window.field', 9000); await p.sleep(500)
await ok('도감 단추의 수가 3', (await p.js("document.querySelector('.fbookb i').textContent")) === '3')
await p.tap('.bar [aria-label="뒤로"]')
await ok('뒤로 가면 정원 방', await p.until("!document.querySelector('.field')", 4000) && (await p.js('game.getState().room')) === 'garden')
await p.close()
