// 블록 왕국을 진짜 터치로: node tools/test-blocks.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out, safe: +w > +h ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), n = () => p.js("game.getState().s.builds.reduce((m,b)=>b.at>(m?.at??0)?b:m,null)?.blocks.length??0")
await p.until('!!window.game && game.getState().ready'); await p.js("game.getState().go('blocks')"); await p.until("document.querySelectorAll('.menu .card img').length>=6"); await p.sleep(400); await p.shot(`b${w}_menu`)
const stage = () => p.js("(()=>{const r=document.querySelector('.touch').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]})()")
await p.tap('[aria-label="공주 나라"]'); await p.until("!!document.querySelector('.touch canvas')"); await p.sleep(3000)
const [cx, cy, sw, sh] = await stage()
await p.drag('.cards .card:nth-child(1)', [cx, cy + 10], 12, 40); await p.sleep(600); ok('끌어다 놓기', (await n()) === 1)
await p.tap('.cards .card:nth-child(2)'); await p.sleep(300); await p.tap([cx, cy - sh * 0.02]); await p.sleep(600); ok('눌러서 쌓기', (await n()) === 2)
ok('탑 위에 지붕', await p.js("game.getState().s.builds[0].blocks[1].y===3"))
await p.tap('.tabs .btn:nth-child(3)'); await p.sleep(400); await p.drag('[aria-label="벽"]', [cx + sw * 0.17, cy + sh * 0.1], 12, 40); await p.sleep(500); await p.shot(`b${w}_edit`)
await p.tap('[aria-label="블록 고르기"]'); await p.tap([cx + sw * 0.17, cy + sh * 0.04]); await p.sleep(500); const has = await p.js("!!document.querySelector('[aria-label=\"돌리기\"]')"); ok('블록 고르기', has)
if (has) { await p.tap('[aria-label="돌리기"]'); await p.sleep(700); ok('돌리기', await p.js("game.getState().s.builds[0].blocks.some(b=>b.r===1)")); await p.tap('[aria-label="하늘색"]'); await p.sleep(700); ok('색 바꾸기', await p.js("game.getState().s.builds[0].blocks.some(b=>b.c==='sky')")); const a = await n(); await p.tap('[aria-label="하나 더"]'); await p.sleep(700); ok('복사', (await n()) === a + 1); await p.shot(`b${w}_sel`); await p.tap('[aria-label="치우기"]'); await p.sleep(700); ok('치우기', (await n()) === a); await p.tap('[aria-label="되돌리기"]'); await p.sleep(700); ok('되돌리기', (await n()) === a + 1); await p.tap('[aria-label="다시 하기"]'); await p.sleep(700); ok('다시 하기', (await n()) === a); await p.tap('[aria-label="되돌리기"]'); await p.sleep(700) }
// 놓인 블록을 바로 끌어서 옮기고, 아래 통에 넣어서 뺀다
{ const pos = () => p.js("JSON.stringify(game.getState().s.builds[0].blocks.map(b=>[b.x,b.y,b.z]))"), a = await n(), was = await pos()
  await p.tap('[aria-label="다 했어요"]').catch(() => {}); await p.sleep(300)
  await p.drag([cx + sw * 0.17, cy + sh * 0.04], [cx - sw * 0.22, cy + sh * 0.12], 14, 40); await p.sleep(700); ok('끌어서 옮기기 (수는 그대로, 자리는 바뀜)', (await n()) === a && (await pos()) !== was)
  const st = await p.js("(()=>{const r=document.querySelector('.stage').getBoundingClientRect();return [r.left+r.width/2,r.bottom-66]})()")
  // 옮긴 블록은 손가락보다 20px 위 자리에 놓인다 (Blocks.tsx 의 onDrag). 그 자리를 잡는다
  await p.drag([cx - sw * 0.22, cy + sh * 0.12 - 24], st, 14, 40); await p.sleep(700); ok('통에 넣어서 빼기', (await n()) === a - 1); await p.shot(`b${w}_bin`)
  await p.tap('[aria-label="되돌리기"]'); await p.sleep(600); ok('뺀 블록 되돌리기', (await n()) === a); await p.tap('[aria-label="다 했어요"]').catch(() => {}); await p.sleep(300) }
await p.drag([cx - sw * 0.3, cy], [cx + sw * 0.1, cy + 20]); await p.pinch([cx, cy], 40, 90); await p.sleep(900); await p.shot(`b${w}_orbit`)
// 따라 짓기
await p.tap('[aria-label="뒤로"]'); await p.until("!!document.querySelector('[aria-label=\"따라 짓기\"]')"); await p.sleep(400); await p.tap('[aria-label="따라 짓기"]'); await p.until("!!document.querySelector('[aria-label=\"연못과 다리\"]')"); await p.tap('[aria-label="연못과 다리"]'); await p.until("!!document.querySelector('.card.want')"); await p.sleep(2500); await p.shot(`b${w}_follow`)
await p.drag('.card.want', [cx, cy], 12, 40); await p.sleep(700); ok('안내 자리에 붙기', await p.js("game.getState().s.builds.some(b=>b.plan==='bridge'&&b.blocks[0]?.y===0&&b.blocks[0]?.z===6)")); await p.shot(`b${w}_follow2`)
// 들어가서 놀기 (본보기 집을 다 지은 것으로)
const visit = async (k, name) => { await p.js(`(async()=>{const {PLANS}=await import('/src/blocks/plans.ts');const g=game.getState();g.edit(s=>{s.builds=[...s.builds,{id:'t${k}',name:'',theme:PLANS.${k}.theme,blocks:PLANS.${k}.blocks,at:Date.now()}];s.dishes=[{id:'x',recipe:'cake',colors:{cream:'pink'},layers:[],toppings:[],lines:[],at:1}]});g.go('home')})()`); await p.sleep(400); await p.js(`game.getState().go('blocks','play:t${k}')`); await p.until("!!document.querySelector('[aria-label=\"사진 찍기\"]')"); await p.sleep(4500); await p.shot(`b${w}_${name}0`) }
await visit('house', 'in'); for (let i = 0; i < 3; i++) { await p.tap([+w / 2 - 10, +h / 2 - +h * 0.17]); await p.sleep(2600) } await p.shot(`b${w}_in1`)
await p.tap('[aria-label="사진 찍기"]'); await p.sleep(900); ok('사진', (await p.js("game.getState().s.photos.length")) === 1); await p.shot(`b${w}_photo`); await p.tap('[aria-label="좋아요"]')
await p.tap('[aria-label="뒤로"]'); await p.sleep(1500); await p.tap('[aria-label="동물에게 선물하기"]'); await p.sleep(400); await p.shot(`b${w}_ask`); await p.tap('[aria-label="구름에게 선물"]'); await p.sleep(9000); ok('집 선물', await p.js("game.getState().s.builds.some(b=>b.pet==='gureum')")); await p.shot(`b${w}_gift`)
await visit('castle', 'castle'); for (let i = 0; i < 2; i++) { await p.tap([+w / 2, +h / 2 - +h * 0.2]); await p.sleep(3000) } await p.shot(`b${w}_castle1`)
await p.close()
