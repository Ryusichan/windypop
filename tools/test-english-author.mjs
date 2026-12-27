// 영어 놀이터 '그림책 작가'를 진짜 터치로: node tools/test-english-author.mjs <폴더> [폭 높이]
// 주인공 고르기 → 처음·가운데·끝 세 장이 저절로 생기고 저장 → 가운데 장: 배경·물건·말(눈/두 손) 바꾸기 → 끝 장 '잘 자요'(밤) → 한 장 더하기
// → 장 끌어 차례 바꾸기 → 읽기(한 장씩 문장) → 책꽂이 → 다시 열기 → 길게 눌러 치우기
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`author${W}_${n}`)
const heard = (t, ms = 6000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const fresh = () => p.js('window.caps=[]'), A = (k) => p.js(`window.author.${k}`)
const inView = (sel) => p.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&Math.min(r.width,r.height)>=56})`)
const mid = (sel) => p.js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`)
const story = () => p.js("JSON.stringify(game.getState().s.ebooks.find(b=>b.id===window.author.id)?.story)").then((s) => s && JSON.parse(s))
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.ebooks=s.ebooks.filter(b=>!b.story)})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
await p.js("game.getState().go('english')"); await p.until(`!!document.querySelector('[aria-label="영어 놀이터"]')`, 20000); await p.sleep(500)
await p.tap('[aria-label="영어 놀이터"]'); await p.until(`!!document.querySelector('[aria-label="그림책 작가"]')`, 5000); await p.sleep(400)
ok('영어 놀이터 단추 여섯이 화면 안에', (await p.js("document.querySelectorAll('.eyardk').length")) === 6 && await inView('.eyardk')); await shot('yard')
await p.tap('[aria-label="그림책 작가"]')
ok('주인공을 골라 달라고 한다', await heard('주인공을 골라', 5000))
ok('주인공 넷이 화면 안에', (await p.js("document.querySelectorAll('.aheropick').length")) === 4 && await inView('.aheropick')); await shot('hero')
await p.tap('[aria-label="주인공 cat"]')
ok('세 장이 생기고 바로 책꽂이에 저장된다', await p.until("window.author.view==='edit' && window.author.n===3", 3000) && (await story())?.hero === 'cat')
await p.sleep(800); await shot('edit')
ok('큰 장·장 띠·배경·말 단추가 화면 안에', await inView('.abig, .astripk, .aplace, .alinek'))
// 가운데 장 고치기
await fresh(); await p.tap('[aria-label="배경 무대"]')
ok('배경을 바꾸면 저장되고 새 문장을 들려준다', await p.until(`window.author.story.pages[1].bg==='stage'`, 2000) && await heard('The cat', 3000))
await fresh(); await p.tap('[aria-label="cake"]')
ok('물건을 바꾸면 "The cat sees a cake."', await heard('sees a cake', 3000))
await fresh(); await p.tap('[aria-label="말 고르기: 가졌어요"]')
ok('두 손 그림을 고르면 "The cat has a cake."', await heard('has a cake', 3000) && (await story()).pages[1].s === 1)
// 끝 장: 잘 자요면 밤
await p.tap('[aria-label="3번째 장"]'); await p.sleep(400)
ok('끝 장은 처음부터 "Good night" (밤 그림)', await heard('Good night, little cat', 3000) && await p.js("!!document.querySelector('.abig .apage.night')"))
await fresh(); await p.tap('[aria-label="말 고르기: 행복해요"]')
ok('해 그림을 고르면 "The cat is happy!"', await heard('is happy', 3000)); await shot('end')
// 한 장 더하기
await p.tap('[aria-label="한 장 더하기"]')
ok('한 장 더하면 넷 (끝 장은 그대로 마지막)', await p.until('window.author.n===4', 2000) && (await story()).pages[3].s === 0 && !!(await story()).pages[2].w)
// 끌어 차례 바꾸기: 첫 장을 둘째 장 위로
const s0 = await story()
await p.drag(await mid('[aria-label="1번째 장"]'), await mid('[aria-label="2번째 장"]'), 12, 30)
ok('장을 끌어 다른 장 위에 놓으면 차례가 바뀐다', await p.until(`window.author.story.pages[0].bg===${JSON.stringify(s0.pages[1].bg)} && window.author.story.pages[1].bg===${JSON.stringify(s0.pages[0].bg)}`, 3000))
await p.sleep(500); await shot('swap')
// 읽기
await fresh(); await p.tap('[aria-label="책 읽기"]')
ok('읽기: 첫 장(차례를 바꿔 처음 말이 된 장) 문장을 통째로 들려주고 글도 보인다', await p.until("window.author.view==='read'", 2000) && await heard('a cat.', 3000) && await p.js("!!document.querySelector('.aline')"))
await p.sleep(500); await shot('read')
for (let i = 0; i < 3; i++) { await p.tap('[aria-label="다음 장"]'); await p.sleep(600) }
ok('넷째 장(끝)까지 넘긴다', (await A('read')) === 3 && await heard('is happy', 3000))
ok('읽은 문장이 내 말 카드로 남는다', await p.js("(game.getState().s.english.cards??[]).some(c=>c.s==='The cat is happy!')"))
await p.tap('[aria-label="다 읽었어요"]')
ok('다 읽으면 책꽂이로', await p.until("window.author.view==='shelf'", 3000) && (await p.js("document.querySelectorAll('.abook').length")) === 1); await shot('shelf')
await p.tap('.abook'); await p.sleep(600)
ok('책꽂이의 책을 누르면 다시 읽는다', (await A('view')) === 'read' && (await A('read')) === 0)
await p.tap('[aria-label="뒤로"]'); await p.until("window.author.view==='shelf'", 3000)
// 14일째 그림책 책꽂이에는 이야기책이 섞이지 않는다 (따로 둔다): 저장에서 확인
ok('이야기책은 story 칸으로 따로 저장 (판 20)', (await p.js("game.getState().s.v")) === 20 && (await p.js("game.getState().s.ebooks.filter(b=>b.story).length")) === 1)
// 길게 눌러 치우기
await p.tap('.ashelf [aria-label^="이야기책 치우기"]', 1700)
ok('길게 누르면 휴지통으로 (되살릴 수 있다)', await p.until("game.getState().s.ebooks.filter(b=>b.story).length===0 && game.getState().s.trash.some(t=>t.kind==='ebook'&&t.item.story)", 3000))
await p.close()
