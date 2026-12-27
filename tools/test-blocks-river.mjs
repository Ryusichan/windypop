// 블록 '이어 짓기'의 개울 건너기를 진짜 터치로: node tools/test-blocks-river.mjs <폴더> [폭 높이]
// 다리 없이 건너 보면 물가에서 멈추고(물에 안 들어간다) → 짧은 판(1칸)은 모자라서 "더 긴 판" 이야기 → 알맞은 판(3칸)으로 건넌다 → 다리 블록을 개울에 놓고 → 건너 보면 건너편 꽃까지 간다
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`river${W}_${n}`)
const heard = (t, ms = 8000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const fresh = () => p.js('window.caps=[]')
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.builds=s.builds.filter(b=>b.plan!=='river')})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
await p.js("game.getState().go('blocks')"); await p.until(`!!document.querySelector('[aria-label="이어 짓기"]')`, 20000); await p.sleep(400)
await p.tap('[aria-label="이어 짓기"]'); await p.until(`!!document.querySelector('[aria-label="개울 건너기"]')`, 10000); await p.sleep(400)
await p.tap('[aria-label="개울 건너기"]'); await p.until("!!document.querySelector('.touch canvas')"); await p.sleep(3000)
ok('다리를 놓아 달라고 한다', await heard('다리를 놓아 줘'))
ok('건너 보기 단추가 반짝인다', await p.js(`!!document.querySelector('[aria-label="건너 보기"].call')`)); await shot('start')
// 다리 없이 건너 보기
await fresh(); await p.tap('[aria-label="건너 보기"]')
ok('다리가 없으면 물가에서 멈췄다고 말한다', await heard('물 앞에서 멈췄어', 20000))
ok('물에 들어가지 않았다 (걸은 길에 물 칸이 없다)', await p.js("window.cross.ok===false && window.cross.path.every(([x,y,z])=>!(z>-2&&z<0&&y<0.3))"))
await shot('stuck')
// 짧은 판: 두 칸 개울에 한 칸만 걸쳐져서 모자란다
const has = (k) => p.js(`game.getState().s.builds.find(b=>b.plan==='river')?.blocks.some(b=>b.k==='${k}')`)
ok('널빤지 셋(짧은·알맞은·긴 판)이 블록 상자 맨 앞에 있다', await p.js(`['짧은 판','알맞은 판','긴 판'].every((n,i)=>document.querySelectorAll('.cards button')[i]?.getAttribute('aria-label')===n)`))
await p.tap('.cards [aria-label="짧은 판"]'); await p.sleep(300)
await p.tap(await p.where(0.5, 0.1, -1)); await p.sleep(800)
ok('짧은 판을 놓았다', await has('plank1'))
await fresh(); await p.tap('[aria-label="건너 보기"]')
ok('짧은 판이면 물이 남았다며 더 긴 판을 권한다 (꾸중 없이)', await heard('더 긴 판', 20000) && !(await heard('틀렸', 10)))
ok('짧은 판으로는 물에 들어가지 않았다', await p.js("window.cross.ok===false && window.cross.path.every(([x,y,z])=>!(z>-2&&z<0&&y<0.3))")); await shot('short')
// 알맞은 판: 옆 줄에 놓으면 건너간다
await p.tap('.cards [aria-label="알맞은 판"]'); await p.sleep(300)
await p.tap(await p.where(1.5, 0.1, -1)); await p.sleep(800)
ok('알맞은 판을 놓았다', await has('plank3'))
await fresh(); await p.tap('[aria-label="건너 보기"]')
ok('알맞은 판이면 건너가 꽃을 만난다', await heard('꽃을 만났어', 25000)); await shot('plank')
// 다리 블록을 골라 개울 가운데(오른쪽 반은 걸어온 자리)에 놓는다
await p.tap('.cards [aria-label="다리"]'); await p.sleep(300)
await p.tap(await p.where(0.5, 0.1, -1)); await p.sleep(800)
ok('다리를 놓았다', await p.js("game.getState().s.builds.find(b=>b.plan==='river')?.blocks.some(b=>b.k==='bridge')"))
await fresh(); await p.tap('[aria-label="건너 보기"]')
ok('다리가 있으면 건너가 꽃을 만난다', await heard('꽃을 만났어', 25000)); await shot('cross')
ok('건너편(꽃 앞)까지 갔다', await p.js("window.cross.ok===true && window.cross.path[window.cross.path.length-1][2] < -3"))
await p.close()
