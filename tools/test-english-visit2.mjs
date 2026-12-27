// 영어 모험 '놀러 가기' 둘째 묶음: 정원(2일 덤불 숨바꼭질)·집(9일 가방에 넣기)·살롱(5일 화장 색)·요리(6일 셋까지 세기): node tools/test-english-visit2.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`v2${W}_${n}`)
const heard = (t, ms = 30000) => p.until(`(document.querySelector('.caption')?.textContent??'').includes(${JSON.stringify(t)})`, ms) // until 은 못 기다리면 false 를 준다 (던지지 않는다)
const mid = (sel) => p.js(`(()=>{const b=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2,b.width,b.height]})()`)
const inView = (sel) => p.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].every(e=>{const b=e.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight&&Math.min(b.width,b.height)>=56})`)
await p.until('!!window.game && game.getState().ready')
// 안내는 한국어 자막으로 본다 (배울 영어는 sayEn 이라 언제나 영어)
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false}})")

// 정원: 2일(dog·rabbit·bird)에서 오면 덤불 셋. 문지르면 친구가 나와 I see a …!
await p.js("game.getState().go('home')"); await p.sleep(600); await p.js("game.getState().go('garden','en:L01D02')")
await p.until("document.querySelectorAll('[data-peek]').length===3", 30000); await p.sleep(1500)
ok('정원: 덤불 셋이 화면 안에 56px 넘게 보인다', await inView('[data-peek]'))
ok('정원: 덤불을 문질러 보자고 말한다', await heard('덤불을 문질러 봐', 8000))
const got = []
for (let i = 0; i < 3; i++) {
  const [x, y, bw] = await mid(`[data-peek="${i}"]`)
  await p.path(Array.from({ length: 14 }, (_, k) => [x + (k % 2 ? 1 : -1) * bw * 0.3, y + (k % 3 - 1) * 6]), 24); await p.sleep(400)
  got.push(await p.js(`peek.out.includes(${i})`))
  if (i < 2) got.push(await heard(['I see a rabbit!', 'I see a bird!'][i], 3000))
}
ok(`정원: 덤불을 문지르면 친구가 나와 영어로 말한다 (${got.map((x) => (x ? 'o' : 'x')).join('')})`, got.every(Boolean))
ok('정원: 셋 다 찾으면 이어서 말한다', await heard('and a dog!', 4000)); await shot('garden')

// 집: 9일(book·cup·bag)에서 오면 앞마당 탁자에 책·컵, 땅에 가방. 끌어서 넣는다
await p.js("game.getState().go('home','en:L01D09')"); await p.until("document.querySelectorAll('[data-tidy]').length===3", 30000); await p.sleep(2000)
ok('집: 책·컵·가방이 화면 안에 56px 넘게 보인다', await inView('[data-tidy]'))
ok('집: 가방에 넣어 달라고 말한다', await heard('가방에 넣어 줘', 8000))
const bag = await mid('[data-tidy="bag"]'), book = await mid('[data-tidy="book"]')
await p.drag('[data-tidy="book"]', [book[0], book[1] - 90], 10, 30); await p.sleep(500)
ok('집: 가방 밖에 놓으면 탁자로 돌아가고 이름을 말한다', !(await p.js('tidy.inBag.length')) && await heard('A book!', 3000))
await p.drag('[data-tidy="book"]', [bag[0], bag[1]], 12, 30)
ok('집: 책을 가방에 넣으면 In the bag!', await heard('In the bag!', 3000) && (await p.js('tidy.inBag.length')) === 1)
await p.sleep(1500); await p.drag('[data-tidy="cup"]', [bag[0], bag[1]], 12, 30)
ok('집: 컵도 넣으면 셋을 이어 말한다', await heard('All in the bag!', 3000)); await shot('home')
ok('집: 조금 뒤 다시 꺼내 놓는다', await p.until('tidy.inBag.length===0', 9000))
await p.tap('[data-tidy="bag"]'); ok('집: 가방을 누르면 A bag!', await heard('A bag!', 3000))

// 살롱: 5일(green·pink·white)에서 오면 바로 꾸미기, 화장 단추가 반짝이고 그 색 도구·색이 반짝인다
await p.js("game.getState().go('home')"); await p.sleep(600); await p.js("game.getState().go('salon','en:L01D05')")
await p.until(`!!document.querySelector('[aria-label="화장"]')`, 30000); await p.sleep(1500)
ok('살롱: 화장 단추가 반짝인다', await p.js(`document.querySelector('[aria-label="화장"]').className.includes('call')`))
await p.tap('[aria-label="화장"]'); await p.sleep(1200)
const lit = () => p.js("[...document.querySelectorAll('.mktool.call')].map(d=>d.getAttribute('aria-label')).sort().join()")
ok('살롱: 눈 화장·반짝이 도구가 반짝인다', (await lit()) === ['눈 화장', '반짝이'].sort().join())
await p.tap('[aria-label="눈 화장"]'); ok('살롱: 눈 화장을 누르면 그날 색부터 들고 영어로 말한다', await heard('Pink!', 3000)); await p.sleep(400)
const dot = () => p.js("document.querySelector('.dot.call')?.getAttribute('aria-label')??''")
const g = await dot(); if (g) await p.tap(`.dot.call`)
ok('살롱: 반짝이는 초록을 누르면 Green!', !!g && await heard('Green!', 3000))
await p.tap('[aria-label="반짝이"]'); ok('살롱: 반짝이는 하양부터 들고 셋을 이어 말한다', await heard('Beautiful!', 3000)); await shot('salon')
ok('살롱: 다 쓰면 반짝임이 꺼진다', (await lit()) === '' && !(await dot()))

// 요리: 6일(one·two·three)에서 오면 '내 마음대로 요리'가 반짝이고, 올릴 때마다 셋까지 영어로 센다. 먹을 때도 세 입까지 센다
await p.js("game.getState().go('home')"); await p.sleep(600); await p.js("game.getState().go('cook','en:L01D06')")
await p.until(`!!document.querySelector('[aria-label="내 마음대로 요리"]')`, 30000); await p.sleep(800)
ok('요리: 영어로 세어 보자고 말한다', await heard('영어로 세어 보자', 5000))
ok('요리: 내 마음대로 요리가 반짝인다', await p.js(`document.querySelector('[aria-label="내 마음대로 요리"]').className.includes('call')`))
await p.tap('[aria-label="내 마음대로 요리"]'); await p.until("!!document.querySelector('.cookstage svg')", 20000); await p.sleep(1500)
const cnt = []
for (let k = 0; k < 4; k++) { const b = await mid('.cookstage svg'); await p.tap([b[0] + (k - 1.5) * b[2] * 0.12, b[1]]); cnt.push(k < 3 ? await heard(['One!', 'Two!', 'One, two, three!'][k], 2500) : !(await heard('Four', 1500))); await p.sleep(500) }
ok(`요리: 올릴 때마다 셋까지 영어로 센다, 넷째는 세지 않는다 (${cnt.map((x) => (x ? 'o' : 'x')).join('')})`, cnt.every(Boolean)); await shot('cook')
await p.tap('[aria-label="다 했어요"]'); await p.until("!!document.querySelector('.serve')", 10000); await p.sleep(2500)
const bites = []
for (let k = 0; k < 3; k++) { await p.tap([W * 0.5, H * 0.72]); bites.push(await heard(['One!', 'Two!', 'Three! Yummy!'][k], 2500)); await p.sleep(1100) }
ok(`요리: 먹을 때 세 입까지 영어로 센다 (${bites.map((x) => (x ? 'o' : 'x')).join('')})`, bites.every(Boolean))
await p.close()
