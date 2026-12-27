// 블록 '이어 짓기'의 마을 길 잇기를 진짜 터치로: node tools/test-blocks-town.mjs <폴더> [폭 높이]
// 길 없이 걸어 보면 집 앞에서 기다리고 → 길 돌을 반만 놓으면 끝에서 멈추고 → 꽃밭까지 이으면 꽃밭에 닿고 → 다음은 분수, 한 장 더 놓으면 분수까지
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`town${W}_${n}`)
const heard = (t, ms = 8000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const fresh = () => p.js('window.caps=[]')
const roads = () => p.js("game.getState().s.builds.find(b=>b.plan==='town')?.blocks.filter(b=>b.k==='road').length??0")
/** 길 돌(2×2)을 칸 (i,j)~(i+1,j+1)에 놓는다: 그 가운데 세상 자리를 누른다 */
const put = async (i, j) => { const n = await roads(); await p.tap(await p.where(i - 7, 0.05, j - 7)); await p.until(`(game.getState().s.builds.find(b=>b.plan==='town')?.blocks.filter(b=>b.k==='road').length??0)>${n}`, 3000); await p.sleep(250) }
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.builds=s.builds.filter(b=>b.plan!=='town')})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
await p.js("game.getState().go('blocks')"); await p.until(`!!document.querySelector('[aria-label="이어 짓기"]')`, 20000); await p.sleep(400)
await p.tap('[aria-label="이어 짓기"]'); await p.until(`!!document.querySelector('[aria-label="마을 길 잇기"]')`, 10000); await p.sleep(400)
await p.tap('[aria-label="마을 길 잇기"]'); await p.until("!!document.querySelector('.touch canvas')"); await p.sleep(3000)
ok('꽃밭까지 길을 이어 달라고 한다', await heard('길을 이어 줘'))
ok('걸어 보기 단추가 반짝이고, 길 돌이 첫 카드', await p.js(`!!document.querySelector('[aria-label="걸어 보기"].call') && document.querySelector('.cards .card')?.getAttribute('aria-label')==='길 돌'`)); await shot('start')
await fresh(); await p.tap('[aria-label="걸어 보기"]')
ok('길이 없으면 집 옆에 놓아 보자고 한다 (꾸중 없음)', await heard('집 옆에 길 돌을', 15000))
await p.tap('.cards [aria-label="길 돌"]'); await p.sleep(300)
for (const [i, j] of [[4, 11], [4, 9], [4, 7]]) await put(i, j)
await fresh(); await p.tap('[aria-label="걸어 보기"]')
ok('길이 끊기면 끝에서 멈추고 더 이어 달라고 한다', await heard('길이 여기서 끝났네', 20000) && (await p.js('window.cross.ok')) === false); await shot('half')
for (const [i, j] of [[6, 8], [8, 8], [10, 8], [10, 6], [10, 4]]) await put(i, j)
await fresh(); await p.tap('[aria-label="걸어 보기"]')
ok('꽃밭까지 이으면 꽃밭에 닿는다', await heard('꽃밭에 왔다', 30000)); await shot('flowers')
ok('다음은 분수까지 이어 보자고 한다', await heard('분수까지'))
ok('걸은 길이 길 돌 위로만 (연못에 안 들어간다)', await p.js("window.cross.path.slice(1).every(([x,y,z])=>y>0.05)"))
await put(2, 6)
await fresh(); await p.tap('[aria-label="걸어 보기"]')
ok('분수까지 이으면 분수에 닿는다', await heard('분수에 왔다', 30000)); await shot('fountain')
await p.close()
