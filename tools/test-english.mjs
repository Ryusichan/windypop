import { open } from './cdp.mjs'
// 영어 모험의 낱말 놀이(장면이 아직 없는 날)·그림책을 진짜 터치로. 장면 놀이는 test-english-scene.mjs.
// 영어 모험을 진짜 터치로: node tools/test-english.mjs <사진 폴더> [폭 높이]
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const E = () => p.js("JSON.stringify(game.getState().s.english)").then(JSON.parse)
await p.until('!!window.game && game.getState().ready'); await p.until("!!document.querySelector('[aria-label=\"영어 모험\"]')"); await p.sleep(800)
await p.tap('[aria-label="영어 모험"]'); await p.until("document.querySelectorAll('.enode').length===14"); await p.sleep(600); ok('집의 단추로 들어가면 꽃길 14개', true); await p.shot(`en${W}_map`)
ok('첫날이 반짝인다', await p.js("document.querySelector('.enode.now')?.dataset.day==='L01D01'"))
await p.tap('.enode[data-day="L01D02"]'); await p.until("document.querySelectorAll('.eword.hid').length===3"); await p.sleep(500); await p.shot(`en${W}_meet0`)
for (let i = 0; i < 3; i++) { await p.tap('.eword.hid'); await p.sleep(500) }
ok('구름 셋을 열었다', await p.js("document.querySelectorAll('.eword.open').length===3")); await p.shot(`en${W}_meet`)
await p.tap('[aria-label="다음"]'); await p.sleep(900)
// 듣고 누르기 세 번: 첫 번은 일부러 다른 그림을 두 번 누른다 (맞는 그림이 반짝여야 한다)
const cap = () => p.js("document.querySelector('.caption')?.textContent??''")
const target = async () => { for (let i = 0; i < 40; i++) { const c = (await cap()).toLowerCase().replace(/[^a-z ]/g, '').trim(); if (['dog', 'rabbit', 'bird'].includes(c)) return c; await p.sleep(250) } return null }
let t = await target(); ok('낱말을 들려준다 (자막) ' + t, !!t); await p.shot(`en${W}_tap`)
const wrong = ['dog', 'rabbit', 'bird'].find((x) => x !== t)
await p.tap(`.pick[data-w="${wrong}"]`); await p.sleep(700); await p.tap(`.pick[data-w="${wrong}"]`); await p.sleep(700)
ok('두 번 다르게 고르면 맞는 그림이 반짝인다', await p.js(`document.querySelector('.pick[data-w="${t}"]').classList.contains('want')`)); await p.shot(`en${W}_hint`)
await p.tap(`.pick[data-w="${t}"]`); await p.sleep(1800)
ok('도움 받아 고른 것으로 적힌다', (await E()).words[t].help === 1)
for (let i = 0; i < 2; i++) { t = await target(); await p.sleep(300); await p.tap(`.pick[data-w="${t}"]`); await p.sleep(1900) }
ok('바구니 놀이가 나온다', await p.js("!!document.querySelector('.ebasket')")); await p.sleep(600)
const zone = () => p.js("(()=>{const r=document.querySelector('.ezone').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
for (let i = 0; i < 3; i++) {
  let c = null; for (let k = 0; k < 40 && !c; k++) { const x = (await cap()).toLowerCase().replace(/[^a-z ]/g, '').trim(); if (['dog', 'rabbit', 'bird'].includes(x) && await p.js(`!document.querySelector('.pick[data-w="${x}"]').classList.contains('gone')`)) c = x; else await p.sleep(250) }
  if (i === 0) { const w2 = ['dog', 'rabbit', 'bird'].find((x) => x !== c); await p.drag(`.pick[data-w="${w2}"]`, await zone(), 10, 30); await p.sleep(700); ok('다른 그림을 넣으면 제자리로 돌아온다', await p.js(`!document.querySelector('.pick[data-w="${w2}"]').classList.contains('gone')`)); await p.sleep(900) }
  await p.drag(`.pick[data-w="${c}"]`, await zone(), 10, 30); await p.sleep(i === 0 ? 400 : 1700); if (i === 0) { await p.shot(`en${W}_basket`); await p.sleep(1300) }
}
ok('문장 놀이가 나온다', await p.js("!!document.querySelector('.eslot')")); await p.sleep(700); await p.shot(`en${W}_phrase`)
await p.drag('.pick[data-w="dog"]', await zone(), 10, 30); await p.sleep(900); ok('빈자리에 그림이 들어갔다', await p.js("document.querySelector('.eslot').classList.contains('has')")); await p.shot(`en${W}_phrase2`); await p.sleep(2600)
ok('마무리 화면', await p.js("!!document.querySelector('.erow.end')")); await p.sleep(800); await p.shot(`en${W}_end`)
let e = await E(); ok('둘째 날을 해 본 것으로 저장, 하다 만 곳은 비움', !!e.done.L01D02 && !e.at)
ok('스티커', await p.js("!!game.getState().s.stickers.english"))
await p.tap('[aria-label="다 했어요"]'); await p.sleep(700); ok('지도에서 둘째 날이 채워지고, 안 해 본 첫날이 여전히 반짝인다 (잠긴 날이 없다)', await p.js("document.querySelector('.enode.now')?.dataset.day==='L01D01' && document.querySelector('.enode[data-day=L01D02]').classList.contains('done')")); await p.shot(`en${W}_map2`)
// 하다 나가도 이어진다
await p.tap('.enode[data-day="L01D05"]'); await p.sleep(1500); const first = await p.js("document.querySelector('.edots i.on') ? [...document.querySelectorAll('.edots i')].findIndex(x=>x.classList.contains('on')) : -1")
await p.tap(`.pick[data-w="${(await cap()).toLowerCase().replace(/[^a-z ]/g, '').trim()}"]`).catch(() => {}); await p.sleep(1900)
await p.tap('[aria-label="뒤로"]'); await p.sleep(600); e = await E(); ok('나가면 하다 만 곳이 적힌다 ' + JSON.stringify(e.at), e.at?.day === 'L01D05')
await p.tap('.enode[data-day="L01D05"]'); await p.sleep(900); ok('다시 들어가면 그 자리부터', await p.js("[...document.querySelectorAll('.edots i')].findIndex(x=>x.classList.contains('on'))") === e.at.step && first === 0)
await p.tap('[aria-label="뒤로"]'); await p.sleep(500)
// 그림책 (14일째)
await p.tap('.enode[data-day="L01D14"]'); await p.until("document.querySelectorAll('.eshelf .eword').length===30"); await p.sleep(500)
for (const w of ['cat', 'pink', 'three', 'jump']) { await p.js(`document.querySelector('.eshelf [data-w="${w}"]').scrollIntoView({block:'center'})`); await p.sleep(250); await p.tap(`.eshelf [data-w="${w}"]`); await p.sleep(350) }
await p.shot(`en${W}_book`); ok('그림책에 네 장', (await E()).book.join() === 'cat,pink,three,jump')
await p.tap('[aria-label="책 읽기"]'); await p.sleep(900); ok('첫 장을 읽어 준다 ' + (await cap()), (await cap()) === "It's a cat."); await p.shot(`en${W}_read`)
for (let i = 0; i < 4; i++) { await p.tap('.efoot .btn'); await p.sleep(700) }
ok('다 읽으면 마무리', await p.js("!!document.querySelector('.erow.end')"))
await p.tap('[aria-label="다 했어요"]'); await p.sleep(500); await p.tap('[aria-label="내 낱말 카드"]'); await p.sleep(700); ok('내 낱말 카드에 만난 낱말이 있다', await p.js("document.querySelectorAll('.edex .eword').length>=6")); await p.shot(`en${W}_dex`)
console.log(JSON.stringify(p.errors ?? [])); await p.close(); process.exit(0)
