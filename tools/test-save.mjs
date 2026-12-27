// 예전 판 저장이 그대로 열리는지, 빌드한 것이 서버 없이도 열리는지: npm run build 뒤에 node tools/test-save.mjs
import { open, sleep } from './cdp.mjs'
import { spawn, execFileSync } from 'node:child_process'
const ok = (n, v) => console.log(v ? '✓' : '✗', n), PORT = 5197
const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' }); await sleep(2500)
const url = `http://localhost:${PORT}/`
const p = await open(url, { w: 844, h: 390, out: '.' }); await p.until("!!document.querySelector('canvas')", 60000); await sleep(1500)
// 첫 판(1) 꼴: 정원·바구니·구슬·동물 방이 없다
await p.js(`new Promise((ok,no)=>{const q=indexedDB.open('lwh');q.onsuccess=()=>{const st=q.result.transaction('save','readwrite').objectStore('save'),g=st.get('now');g.onsuccess=()=>{const s=g.result||{};const o={v:1,dolls:[{id:'old1',name:'옛친구',skin:'#ffe1cc',eyes:0,eyeColor:'#7a4a33',hair:{id:'twin',c:'brown'},wear:{dress:{id:'sun',c:'mint'}},makeup:[],stickers:[],nails:[{},{},{},{},{}],pose:'stand',at:1}],dishes:[],builds:[{id:'b1',name:'',theme:'meadow',blocks:[{k:'cube',x:8,y:0,z:8,r:0,c:'pink'}],at:1}],pets:[{id:'choco',name:'초코',food:50,clean:50,joy:50,love:30,wear:{},seen:Date.now()}],photos:[],stickers:{photo:1},diary:[[]],trash:[],doll:'old1',pet:'choco',set:{voice:true,sound:true,music:true,english:false}};const w=st.put(o,'now');w.onsuccess=()=>ok(1);w.onerror=no}}})`)
await p.send('Page.navigate', { url: 'about:blank' }); await sleep(500); await p.send('Page.navigate', { url }); await sleep(1000); await p.until("!!document.querySelector('canvas')", 60000); await sleep(3000)
const read = () => p.js(`new Promise(ok=>{const q=indexedDB.open('lwh');q.onsuccess=()=>{const g=q.result.transaction('save').objectStore('save').get('now');g.onsuccess=()=>ok(g.result)}})`)
// 방을 누르면(동물 방) 저장이 새로 쓰인다
// 집의 방은 누르면 놀이 그림 카드가 뜬다 (v2). '동물 친구' 카드를 누른다
const petCard = async () => { await p.tap([610, 285]); await p.until("!!document.querySelector('.spcard[aria-label=\"동물 친구\"]')", 8000); await sleep(600); await p.tap('.spcard[aria-label="동물 친구"]') }
await petCard(); await sleep(5000); const s = await read()
ok('옛 작품이 남아 있다', s.dolls[0].name === '옛친구' && s.builds.length === 1 && s.pets[0].love >= 30 && !!s.stickers.photo); ok(`새 칸이 채워졌다 (판 ${s.v}), 영어로 말하기가 켜졌다`, s.v >= 7 && s.set.english === true && s.garden?.length === 8 && s.petHome?.items.length === 6 && Array.isArray(s.beads) && Array.isArray(s.salon?.stars))
// 서버를 끄고 다시
await p.js('navigator.serviceWorker.ready.then(()=>1)'); await sleep(4000); execFileSync('taskkill', ['/PID', String(srv.pid), '/T', '/F'], { stdio: 'ignore' }); await sleep(500)
await p.send('Page.navigate', { url }); await sleep(1500); await p.until("!!document.querySelector('canvas')", 30000); await sleep(2500); ok('인터넷 없이 열린다', await p.js("!!document.querySelector('canvas')"))
await p.tap([420, 45]); await p.until("!!document.querySelector('.artmenu')", 20000); ok('인터넷 없이 그림방', await p.js("!!document.querySelector('.artmenu')")); await p.tap('.home'); await p.until("!!document.querySelector('.home canvas')", 20000); await sleep(2500); await petCard(); await p.until("!!document.querySelector('.pets canvas')", 20000); ok('인터넷 없이 동물 방', await p.js("!!document.querySelector('.pets canvas')")); ok('인터넷 없이 드레스 살롱 그림', await p.js("Promise.all(['s01','t03','d02','d30','h11','c03','n05','e03L','f03R'].map(k=>fetch('./salon/'+k+'.webp').then(r=>r.ok&&r.headers.get('content-type')?.includes('webp'),()=>false))).then(a=>a.every(Boolean))"))
await p.close(); process.exit(0)
