// 영어 모험 '놀러 가기'로 동물 방에 왔을 때 그날 낱말 놀이를 이끄는지: node tools/test-english-visit.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`v${W}_${n}`)
const cap = () => p.js("document.querySelector('.caption')?.textContent??''")
const glow = (l) => p.js(`document.querySelector('[aria-label="${l}"]')?.className.includes('call')??false`)
const heard = (t, ms = 30000) => p.until(`(document.querySelector('.caption')?.textContent??'').includes(${JSON.stringify(t)})`, ms) // until 은 못 기다리면 false 를 준다 (던지지 않는다)
const enter = async (arg) => { await p.js("game.getState().go('home')"); await p.sleep(800); await p.js(`game.getState().go('pets'${arg ? `,${JSON.stringify(arg)}` : ''})`); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000); await p.sleep(600) }
await p.until('!!window.game && game.getState().ready')
// 안내는 한국어 자막으로 본다 (배울 영어는 sayEn 이라 언제나 영어)
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false}})")
// 기분이 좋아서 '놀아 주기'가 저절로 반짝이지 않게 해 둔다
await p.js("game.getState().edit(s=>{s.pets=s.pets.map(p=>({...p,joy:100,food:100,clean:100,love:25}))})")

await enter('en:L01D01'); await shot('ball0')
ok('공 날: 들어오면 공놀이 하자고 말한다', await heard('공놀이 하자', 5000))
ok('공 날: 놀아 주기가 반짝인다', await glow('놀아 주기'))
await p.tap('[aria-label="놀아 주기"]'); await p.sleep(400)
ok('공 날: 공놀이 단추가 반짝인다', await glow('공놀이'))
await p.tap('[aria-label="공놀이"]'); await p.until('!brain.m.moving', 30000); await p.sleep(800); await p.tap([W * 0.7, H * 0.72])
ok('공 날: 물어 오면 영어로 칭찬한다', await heard('공을 물어 왔어', 60000)); await shot('ball1')
await p.until('brain.step===0', 30000); await p.tap('[aria-label="뒤로"]'); await p.sleep(500)
ok('공 날: 한 번 하면 반짝임이 꺼진다', !(await glow('놀아 주기')))

await enter('en:L01D12')
ok('재주 날: 들어오면 재주 부리자고 말한다', await heard('재주 부리기를 해 보자', 5000))
await p.tap('[aria-label="놀아 주기"]'); await p.sleep(400)
ok('재주 날: 재주 부리기 단추가 반짝인다', await glow('재주 부리기'))
await p.tap('[aria-label="재주 부리기"]'); await p.sleep(3200)
ok('재주 날: 폴짝 손 그림을 보여 준다', await p.js("!!document.querySelector('.trickdemo .hand.up')")); await shot('trick0')
await p.until('!brain.trick&&!brain.m.moving', 30000); await p.sleep(400)
const line = (a, b) => Array.from({ length: 12 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / 11, a[1] + ((b[1] - a[1]) * i) / 11])
await p.path(line([W * 0.3, H * 0.6], [W * 0.3, H * 0.25]), 16)
ok('재주 날: 폴짝 뛰면 영어로 칭찬한다', await heard('몸을 움직였어', 8000)); await shot('trick1')

await enter(null)
ok('그냥 오면 놀이를 이끌지 않는다', !(await glow('놀아 주기')) && !(await cap()).includes('영어 모험'))

// 다른 방: 영어 모험 끝 화면의 '놀러 가기'를 진짜로 눌러 정원에 간다 → 그날 낱말 그림이 잠깐 뜬다
await p.js("game.getState().go('home')"); await p.sleep(600)
await p.js("game.getState().edit(s=>{s.english={...s.english,at:{day:'L01D02',step:99,m:1}}})")
await p.js("game.getState().go('english')"); await p.until(`!!document.querySelector('[data-day="L01D02"]')`, 20000); await p.sleep(600)
await p.tap('[data-day="L01D02"]'); await p.until(`!!document.querySelector('[aria-label="다 놀았어요"]')`, 20000); await p.sleep(500)
await p.tap('[aria-label="다 놀았어요"]'); await p.until(`!!document.querySelector('[aria-label="놀러 가기"]')`, 10000); await p.sleep(400)
await p.tap('[aria-label="놀러 가기"]'); await p.sleep(800)
ok('놀러 가기를 누르면 정원에 날 이름을 들고 간다', (await p.js('game.getState().room')) === 'garden' && (await p.js('game.getState().arg')) === 'en:L01D02')
ok('정원: 그날 놀이(덤불)가 있어서 낱말 그림은 띄우지 않는다', await p.until("document.querySelectorAll('[data-peek]').length===3", 20000) && !(await p.until("!!document.querySelector('.evisit')", 7000)))
// 그날 놀이가 없는 방에 오면 낱말 그림이 잠깐 뜬다 (1일 낱말을 들고 정원에)
await p.js("game.getState().go('home')"); await p.sleep(600); await p.js("game.getState().go('garden','en:L01D01')")
const seen = await p.until("!!document.querySelector('.evisit')", 12000)
await p.sleep(1500); await shot('garden')
ok('정원에 그날 낱말 그림이 잠깐 뜬다', seen && (await p.js("document.querySelectorAll('.evisit .evisitw').length")) === 3)
ok('낱말 그림은 손가락을 막지 않는다', await p.js("getComputedStyle(document.querySelector('.evisit')).pointerEvents==='none'"))
ok('낱말을 영어로 들려준다', await heard('Apple! Ball! Cat!', 3000))
ok('조금 뒤 사라진다', await p.until("!document.querySelector('.evisit')", 12000))

// 그림방: 3일(red·blue·yellow)에서 오면 바로 빈 종이, 세 색이 반짝이고 영어로 말한다
await p.js("game.getState().go('home')"); await p.sleep(600); await p.js("game.getState().go('art','en:L01D03')")
await p.until("!!document.querySelector('.easel canvas')", 20000); await p.sleep(1500)
ok('그림방: 바로 빈 종이가 열린다', true)
const lit = () => p.js("[...document.querySelectorAll('.dot.call')].map(d=>d.getAttribute('aria-label')).join()")
ok('그림방: 빨강·노랑·파랑이 반짝인다', (await lit()).split(',').sort().join() === ['빨강', '노랑', '파랑'].sort().join())
const at = (x, y) => p.js(`(()=>{const b=document.querySelector('.easel canvas').getBoundingClientRect();return [b.left+b.width*${x},b.top+b.height*${y}]})()`)
for (const [k, en, y] of [['빨강', 'Red!', 0.3], ['파랑', 'Blue!', 0.5], ['노랑', 'Yellow!', 0.7]]) {
  await p.tap(`[aria-label="${k}"]`); await p.sleep(300)
  ok(`그림방: ${k}을 누르면 ${en}`, await heard(en, 3000))
  await p.path([await at(0.2, y), await at(0.45, y), await at(0.7, y)], 30); await p.sleep(400)
}
await shot('art')
ok('그림방: 세 색으로 그리면 영어로 칭찬한다', await heard('Beautiful', 6000))
ok('그림방: 그린 색은 반짝임이 꺼진다', (await lit()) === '')

// 살롱: 10일(hat·shoe·dress)에서 오면 바로 꾸미기, 드레스·신발 단추가 반짝이고 영어로 말한다
await p.js("game.getState().go('home')"); await p.sleep(600); await p.js("game.getState().go('salon','en:L01D10')")
await p.until(`!!document.querySelector('[aria-label="드레스"]')`, 30000); await p.sleep(1500)
ok('살롱: 초대장을 건너뛰고 바로 꾸미기', true)
ok('살롱: 드레스·신발 단추가 반짝인다', await glow('드레스') && await glow('신발') && !(await glow('머리')))
await p.tap('[aria-label="드레스"]'); ok('살롱: 드레스를 누르면 A dress!', await heard('A dress!', 3000))
await p.tap('[aria-label="신발"]'); ok('살롱: 신발을 누르면 Shoes!', await heard('Shoes!', 3000)); await p.sleep(500); await shot('salon')
ok('살롱: 누른 단추는 반짝임이 꺼진다', !(await glow('드레스')) && !(await glow('신발')))

// 마을: 13일(hello·bye·thank you)에서 오면 친구를 누를 때마다 Hello! → Thank you! → Bye!
await p.js("game.getState().go('home')"); await p.sleep(600); await p.js("game.getState().go('village','en:L01D13')")
await p.until('!!window.who&&!!window.eye', 30000)
ok('마을: 영어로 인사해 보자고 말한다', await heard('영어로 인사해 봐', 8000))
await p.sleep(2500)
const said = []
for (const want of ['Hello!', 'Thank you!', 'Bye!']) {
  let got = false
  for (let t = 0; t < 6 && !got; t++) { const q = await p.js('[who[0].m.p[0],who[0].m.p[2]]'); await p.tap(await p.where(q[0], 0.6, q[1])); got = await heard(want, 1500) }
  said.push(got); await p.sleep(1200)
}
await shot('village')
ok('마을: 같은 친구를 누를 때마다 Hello! → Thank you! → Bye!', said.every(Boolean))

// 블록 왕국: 7일(four·five·six)에서 오면 블록을 놓을 때마다 영어로 센다
await p.js("game.getState().go('home')"); await p.sleep(600); await p.js("game.getState().go('blocks','en:L01D07')")
await p.until("document.querySelectorAll('.menu .card img').length>=6", 30000); await p.sleep(400)
await p.tap('[aria-label="공주 나라"]'); await p.until("!!document.querySelector('.touch canvas')", 20000); await p.sleep(3200)
ok('블록: 영어로 세어 보자고 말한다', await heard('영어로 세어 보자', 5000))
const st = await p.js("(()=>{const r=document.querySelector('.touch').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]})()")
const counts = []
for (let k = 0; k < 6; k++) { await p.drag('.cards .card:nth-child(1)', [st[0] + (k % 3 - 1) * st[2] * 0.12, st[1] + (k < 3 ? 0.06 : 0.16) * st[3]], 12, 30); counts.push(await heard(['One!', 'Two!', 'Three!', 'Four!', 'Five!', 'Six blocks!'][k], 2500)); await p.sleep(300) }
await shot('blocks')
ok(`블록: 놓을 때마다 One! … Six blocks! (${counts.map((x) => (x ? 'o' : 'x')).join('')})`, counts.every(Boolean))
await p.close()
