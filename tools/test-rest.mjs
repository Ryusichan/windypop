// 잔치·마을·추억 방·보호자 방을 진짜 터치로: node tools/test-rest.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out, safe: W > H ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`r${W}_${n}`), S = (e) => p.js(`(()=>{const s=game.getState().s;return ${e}})()`)
await p.until('!!window.game && game.getState().ready')
await p.js(`(async()=>{const {PLANS}=await import('/src/blocks/plans.ts');const g=game.getState();g.edit(s=>{s.builds=Object.entries(PLANS).map(([k,p],i)=>({id:k,name:'',theme:p.theme,blocks:p.blocks,at:i+1}));s.stickers={cake:1,ball:1,castle:1};s.dishes=[{id:'x',recipe:'cake',colors:{cream:'lavender'},layers:[],toppings:[],lines:[],at:1}]})})()`)
// 잔치
await p.js("game.getState().go('party')"); await p.until("!!document.querySelector('.mini .card')"); await p.sleep(3000); await p.tap('.mini .card:nth-child(1)'); await p.sleep(3500)
const cake = await p.where(0, 1.7, 0.3); for (let i = 0; i < 6; i++) { await p.tap(cake); await p.sleep(150) } await p.sleep(500); await shot('candle')
await p.tap('[aria-label="촛불 켜기"]'); await p.sleep(4500); await shot('sing')
for (let k = 0; k < 4 && !(await p.js("!!document.querySelector('[aria-label=\"또 잔치하기\"]')")); k++) { const a = await p.where(-0.8, 2.3, 0.3), b = await p.where(0.8, 2.3, 0.3); await p.path(Array.from({ length: 15 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 14, a[1]]), 40); await p.sleep(1200) }
ok('촛불 끄기', await p.js("!!document.querySelector('[aria-label=\"또 잔치하기\"]')")); await p.sleep(5000); ok('잔치 스티커', await S('!!s.stickers.party')); await shot('fun')
await p.tap('[aria-label="사진 찍기"]'); await p.sleep(900); ok('잔치 사진', (await S('s.photos.length')) === 1); await p.tap('[aria-label="좋아요"]')
// 마을에서 집에 놀러 가기
await p.js("game.getState().go('village')"); await p.sleep(5000); await p.tap(await p.where(W > H ? 0 : -3.1, 0.3, W > H ? -3.1 : -6.2)); await p.sleep(800); ok('마을에서 놀러 가기', String(await p.js('game.getState().arg')).startsWith('play:'))
// 추억 방
await p.js("game.getState().go('album')"); await p.until("!!document.querySelector('.snapcard img')"); await p.sleep(800); await shot('photos')
for (const [n, k] of [['내 인형들', 'dolls'], ['내가 지은 것', 'builds'], ['요리책', 'dishes'], ['동물 수첩', 'pets']]) { await p.tap(`[aria-label="${n}"]`); await p.sleep(1200); await shot(k) }
await p.tap('[aria-label="내가 지은 것"]'); await p.sleep(400); const b0 = await S('s.builds.length'); await p.tap('.bin', 300); ok('짧게 누르면 안 지워짐', (await S('s.builds.length')) === b0); await p.tap('.bin', 1500); await p.sleep(300); ok('길게 누르면 휴지통', (await S('s.builds.length')) === b0 - 1 && (await S('s.trash.length')) === 1)
// 치운 바로 뒤에는 되돌리기 단추가 뜬다. 누르면 돌아오고, 다시 치워서 아래 보호자 방 되살리기로 이어 간다
await p.sleep(500); await p.tap('[aria-label="되돌리기"]'); await p.sleep(400); ok('바로 되돌리기', (await S('s.builds.length')) === b0 && (await S('s.trash.length')) === 0 && !(await p.js(`!!document.querySelector('.undo')`)))
await p.tap('.bin', 1500); await p.sleep(300)
await p.tap('[aria-label="스티커 일기장"]'); await p.sleep(700); const pg = await p.js("(()=>{const r=document.querySelector('.sheetpaper svg').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width]})()")
await p.drag('.mini .card:nth-child(1)', [pg[0] - 50, pg[1]]); await p.drag('.mini .card:nth-child(3)', [pg[0] + 60, pg[1] + 10]); await p.tap('.mini .card:nth-child(4)'); await p.sleep(300); ok('스티커 붙이기', (await S('s.diary[0].length')) === 3)
const x0 = await S('s.diary[0][0].x'); await p.drag([pg[0] - 50, pg[1] - 24], [pg[0] - 90, pg[1] + 20]); ok('스티커 옮기기', (await S('s.diary[0][0].x')) !== x0); await p.tap('[aria-label="크게 작게"]'); await shot('diary'); await p.tap('[aria-label="새 장"]'); await p.sleep(300); ok('새 장', (await S('s.diary.length')) === 2)
// 보호자 방
await p.js("game.getState().go('parent')"); await p.until("!!document.querySelector('.gate')"); await shot('gate')
const right = await p.js("(()=>{const [a,b]=document.querySelector('.gate p').textContent.match(/\\d+/g).map(Number);return [...document.querySelectorAll('.answers button')].findIndex(x=>+x.textContent===a*b)+1})()")
await p.tap(`.answers button:nth-child(${right === 1 ? 2 : 1})`); ok('틀리면 안 열림', await p.js("!!document.querySelector('.gate')"))
const again = await p.js("(()=>{const [a,b]=document.querySelector('.gate p').textContent.match(/\\d+/g).map(Number);return [...document.querySelectorAll('.answers button')].findIndex(x=>+x.textContent===a*b)+1})()")
await p.tap(`.answers button:nth-child(${again})`); await p.sleep(500); ok('어른 확인', await p.js("!!document.querySelector('.parentbox')")); await shot('parent')
await p.tap('[data-lang=mix]'); ok('섞어 말하기 고르기 (처음에는 영어로 말한다)', !(await S('s.set.english')) && (await S('s.set.mix')) === true); await p.tap('[data-lang=ko]'); ok('한국어 고르기', !(await S('s.set.english')) && !(await S('s.set.mix'))); await p.tap('.back', 1100); await p.sleep(500); ok('되살리기', (await S('s.builds.length')) === b0 && (await S('s.trash.length')) === 0)
const same = await p.js(`(async()=>{const m=files;const a=JSON.stringify(game.getState().s.builds),b=await m.exportFile();game.getState().edit(s=>{s.builds=[]});await m.importFile(new File([b],'a.json'));const k=JSON.stringify(game.getState().s.builds)===a;let bad=false;try{await m.importFile(new File(['{}'],'b.json'))}catch{bad=true}const kept=(await new Promise(r=>{const q=indexedDB.open('lwh');q.onsuccess=()=>{const g=q.result.transaction('save').objectStore('save').get('before-import');g.onsuccess=()=>r(g.result)}}))?.builds.length===0;return k&&bad&&kept&&game.getState().s.photos.length===1})()`); ok('내보내고 가져오기', same)
await p.close()
