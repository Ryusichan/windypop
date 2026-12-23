import { open } from './cdp.mjs'
// 영어 모험의 지도·이어 하기·그림책·낱말 카드를 진짜 터치로. 장면 놀이는 test-english-scene.mjs(1·3·12일)와 test-english-days.mjs(나머지 날).
// 영어 모험을 진짜 터치로: node tools/test-english.mjs <사진 폴더> [폭 높이]
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const E = () => p.js("JSON.stringify(game.getState().s.english)").then(JSON.parse)
await p.until('!!window.game && game.getState().ready'); await p.until("!!document.querySelector('[aria-label=\"영어 모험\"]')"); await p.sleep(800)
await p.tap('[aria-label="영어 모험"]'); await p.until("document.querySelectorAll('.enode').length===14"); await p.sleep(600); ok('집의 단추로 들어가면 꽃길 14개', true); await p.shot(`en${W}_map`)
ok('첫날이 반짝인다', await p.js("document.querySelector('.enode.now')?.dataset.day==='L01D01'"))
// 1단계의 날은 모두 장면 놀이다 (그림책 날만 빼고). 하다 나가도 그 칸부터 이어진다
const cap = () => p.js("document.querySelector('.caption')?.textContent??''")
const T = (id) => `.sthing[data-id="${id}"]`, phase = () => p.js("document.querySelector('.sbox')?.dataset.phase")
await p.tap('.enode[data-day="L01D02"]'); ok('둘째 날이 장면 놀이로 열린다', await p.until("!!document.querySelector('.sbox')")); await p.sleep(1200)
for (const c of ['hut', 'bush', 'tree']) { await p.tap(T(c)); await p.sleep(600) }
await p.until("document.querySelector('.sbox')?.dataset.phase==='1'"); await p.sleep(1600); await p.tap(T('rabbit')); await p.until("document.querySelector('.sbox')?.dataset.phase==='2'"); await p.sleep(600)
await p.tap('[aria-label="뒤로"]'); await p.sleep(700); let e = await E(); ok('나가면 하다 만 곳이 적힌다 ' + JSON.stringify(e.at), e.at?.day === 'L01D02' && e.at.step === 2 && e.at.m === 1)
ok('안 끝낸 날은 채워지지 않고, 하다 만 날이 반짝인다', await p.js("document.querySelector('.enode.now')?.dataset.day==='L01D02' && !document.querySelector('.enode[data-day=L01D02]').classList.contains('done')"))
await p.tap('.enode[data-day="L01D02"]'); await p.until("!!document.querySelector('.sbox')"); await p.sleep(900); ok('다시 들어가면 그 칸부터 (찾아낸 친구들도 그대로)', await phase() === '2' && await p.js(`!!document.querySelector('${T('dog')}')`)); await p.shot(`en${W}_resume`)
await p.tap('[aria-label="뒤로"]'); await p.sleep(500)
// 그림책 (14일째)
await p.tap('.enode[data-day="L01D14"]'); await p.until("document.querySelectorAll('.eshelf .eword').length===30"); await p.sleep(500)
for (const w of ['cat', 'pink', 'three', 'jump']) { await p.js(`document.querySelector('.eshelf [data-w="${w}"]').scrollIntoView({block:'center'})`); await p.sleep(250); await p.tap(`.eshelf [data-w="${w}"]`); await p.sleep(350) }
await p.shot(`en${W}_book`); ok('그림책에 네 장', (await E()).book.join() === 'cat,pink,three,jump')
// 여섯 장까지 담긴다. 일곱째는 담기지 않고(꾸중 없이 알려 준다), 책 속 그림을 누르면 빠진다
for (const w of ['dog', 'red', 'ball']) { await p.js(`document.querySelector('.eshelf [data-w="${w}"]').scrollIntoView({block:'center'})`); await p.sleep(250); await p.tap(`.eshelf [data-w="${w}"]`); await p.sleep(350) }
ok('여섯 장까지 담기고 일곱째는 담기지 않는다 ' + (await E()).book.join(), (await E()).book.join() === 'cat,pink,three,jump,dog,red'); ok('여섯 장이 한 줄에 다 보인다', await p.js("(()=>{const r=[...document.querySelectorAll('.ebook .page')].map(e=>e.getBoundingClientRect());return r.length===6&&r.every(b=>b.left>=0&&b.right<=innerWidth&&b.width>=56)&&new Set(r.map(b=>Math.round(b.top))).size===1})()")); await p.shot(`en${W}_book6`)
await p.js("scrollTo(0,0)"); for (const k of [5, 4]) { await p.tap(`.ebook .page[data-k="${k}"]`); await p.sleep(400) }
ok('책 속 그림을 누르면 빠진다', (await E()).book.join() === 'cat,pink,three,jump')
// 책 속 그림을 끌어 다른 장 위에 놓으면 차례가 바뀐다 (다시 끌어 제자리로)
await p.drag('.ebook .page[data-k="0"]', '.ebook .page[data-k="2"]'); await p.sleep(500); ok('첫 장을 셋째 장 위로 끌면 둘의 차례가 바뀐다 ' + (await E()).book.join(), (await E()).book.join() === 'three,pink,cat,jump')
await p.drag('.ebook .page[data-k="2"]', '.ebook .page[data-k="0"]'); await p.sleep(500); ok('다시 끌어 제자리로', (await E()).book.join() === 'cat,pink,three,jump')
const B = () => p.js("JSON.stringify(game.getState().s.ebooks)").then(JSON.parse)
await p.tap('[aria-label="표지 고르기"]'); await p.sleep(700); await p.tap('.edot[data-w="blue"]'); await p.sleep(900); ok('표지 색을 고르면 영어로 말해 준다 ' + (await cap()), (await cap()) === 'Blue!'); await p.shot(`en${W}_cover`)
await p.tap('[aria-label="표지 그림 바꾸기"]'); await p.sleep(500); const mk = await p.js(`document.querySelector('.ebk.huge img, .ebk.huge svg')?.outerHTML.slice(0, 300)`)
await p.tap('[aria-label="책 읽기"]'); await p.sleep(900); let bs = await B(); ok('표지를 누르면 표지 그림이 둘째 장 그림으로 바뀌고 책에 남는다 (' + bs[0]?.mark + ')', bs[0]?.mark === bs[0]?.pages[1] && !!mk); ok('읽기 시작하면 책꽂이에 꽂힌다 (파란 표지, 네 장)', bs.length === 1 && bs[0].cover === 'blue' && bs[0].pages.join() === 'cat,pink,three,jump'); ok('표지부터 읽어 준다 ' + (await cap()), (await cap()) === 'My book!')
await p.tap('.efoot .btn'); await p.sleep(900); ok('첫 장을 읽어 준다 ' + (await cap()), (await cap()) === "It's a cat."); await p.shot(`en${W}_read`)
for (let i = 0; i < 4; i++) { await p.tap('.efoot .btn'); await p.sleep(700) }
ok('다 읽으면 마무리', await p.js("!!document.querySelector('.erow.end')"))
// 다시 들어가면 책꽂이: 다시 읽기, 길게 눌러 치우기, 되돌리기
await p.tap('[aria-label="다 했어요"]'); await p.sleep(600); await p.tap('.enode[data-day="L01D14"]'); ok('다시 들어가면 책꽂이에 내 책이 있다', await p.until("document.querySelectorAll('.ebooks .ebk').length===1")); await p.sleep(600); await p.shot(`en${W}_shelf`)
await p.tap('.ebooks .ebk'); await p.sleep(900); ok('책을 누르면 다시 읽어 준다 ' + (await cap()), (await cap()) === 'My book!')
for (let i = 0; i < 5; i++) { await p.tap('.efoot .btn'); await p.sleep(700) }
ok('다 읽으면 책꽂이로 돌아온다', await p.js("document.querySelectorAll('.ebooks .ebk').length===1"))
await p.tap('.ebooks .bin', 300); await p.sleep(400); ok('짧게 누르면 치워지지 않는다', (await B()).length === 1)
await p.tap('.ebooks .bin', 1600); await p.sleep(600); ok('길게 누르면 휴지통으로 간다', (await B()).length === 0 && await p.js("game.getState().s.trash.some(t=>t.kind==='ebook')"))
await p.tap('.undo .btn'); await p.sleep(600); ok('되돌리기를 누르면 책이 돌아온다', (await B()).length === 1)
await p.tap('[aria-label="새 책 만들기"]'); await p.sleep(600); ok('새 책은 빈 장에서 시작한다', await p.js("document.querySelectorAll('.ebook .page.empty').length===6")); await p.tap('[aria-label="뒤로"]'); await p.sleep(600)
await p.tap('.enode[data-day="L01D14"]'); await p.until("!!document.querySelector('.ebooks')"); await p.sleep(500); await p.tap('[aria-label="다 했어요"]'); await p.sleep(600)
await p.tap('[aria-label="다 했어요"]'); await p.sleep(500); await p.tap('[aria-label="내 낱말 카드"]'); await p.sleep(700); ok('내 낱말 카드에 만난 낱말이 있다', await p.js("document.querySelectorAll('.edex .eword').length>=3")); await p.shot(`en${W}_dex`)
console.log(JSON.stringify(p.errors ?? [])); await p.close(); process.exit(0)
