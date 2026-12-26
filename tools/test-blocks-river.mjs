// 블록 '이어 짓기'의 개울 건너기를 진짜 터치로: node tools/test-blocks-river.mjs <폴더> [폭 높이]
// 다리 없이 건너 보면 물가에서 멈추고(물에 안 들어간다) → 다리 블록을 개울에 놓고 → 건너 보면 건너편 꽃까지 간다
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`river${W}_${n}`)
const heard = (t, ms = 8000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const fresh = () => p.js('window.caps=[]')
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false};s.builds=s.builds.filter(b=>b.plan!=='river')})")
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
// 다리 블록을 골라 개울 가운데(오른쪽 반은 걸어온 자리)에 놓는다
await p.tap('.cards [aria-label="다리"]'); await p.sleep(300)
await p.tap(await p.where(0.5, 0.1, -1)); await p.sleep(800)
ok('다리를 놓았다', await p.js("game.getState().s.builds.find(b=>b.plan==='river')?.blocks.some(b=>b.k==='bridge')"))
await fresh(); await p.tap('[aria-label="건너 보기"]')
ok('다리가 있으면 건너가 꽃을 만난다', await heard('꽃을 만났어', 25000)); await shot('cross')
ok('건너편(꽃 앞)까지 갔다', await p.js("window.cross.ok===true && window.cross.path[window.cross.path.length-1][2] < -3"))
await p.close()
