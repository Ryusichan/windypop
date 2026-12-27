// 블록 '바람 불기'를 진짜 터치로: node tools/test-blocks-wind.mjs <폴더> [폭 높이]
// 높고 가는 탑은 많이 흔들리고(넘어지지 않는다), 두 번째는 센 바람, 낮고 넓은 것은 끄떡없고, 바람개비가 빨리 도는지
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`wind${W}_${n}`)
const heard = (t, ms = 6000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const fresh = () => p.js('window.caps=[]')
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false}})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
// 높고 가는 탑 (네모 블록 다섯 + 바람개비) 과 낮고 넓은 집
const tower = "[0,1,2,3,4].map(y=>({k:'cube',x:7,y,z:7,r:0,c:'pink'})).concat([{k:'pinwheel',x:7,y:5,z:7,r:0,c:'white'}])"
const low = "[{k:'floor',x:5,y:0,z:5,r:0,c:'peach'},{k:'floor',x:9,y:0,z:5,r:0,c:'peach'},{k:'cube',x:7,y:0.5,z:6,r:0,c:'sky'}]"
const open1 = async (id, blocks) => { await p.js(`game.getState().edit(s=>{s.builds=[...s.builds.filter(b=>b.id!=='${id}'),{id:'${id}',name:'',theme:'rainbow',blocks:${blocks},at:Date.now()}]})`); await p.js("game.getState().go('home')"); await p.sleep(600); await p.js(`game.getState().go('blocks','${id}')`); await p.until(`!!document.querySelector('[aria-label="바람 불기"]')`, 20000); await p.sleep(2500) }
await p.js("game.getState().go('home')"); await p.sleep(800)
await open1('wind1', tower)
const wind = (k) => p.js(`window.windy.${k}`)
await fresh(); await p.tap('[aria-label="바람 불기"]'); await p.sleep(1500)
ok('높고 가는 탑: 흔들린다고 말한다', await heard('흔들흔들'))
ok('높고 가는 탑: 바람에 크게 흔들린다', (await wind('amp')) > 0.025 && (await wind('k')) > 0.5); await shot('tower')
const a1 = await wind('amp'); await fresh(); await p.tap('[aria-label="바람 불기"]'); await p.sleep(800)
ok('바람 불 때 또 누르면 센 바람', await heard('센 바람') && (await wind('amp')) > a1)
await p.sleep(5500)
ok('바람은 잠깐 불고 멎는다', (await wind('k')) < 0.3)
ok('블록은 그대로 (넘어지지 않는다)', (await p.js("game.getState().s.builds.find(b=>b.id==='wind1').blocks.length")) === 6)
await p.tap('[aria-label="뒤로"]'); await p.sleep(800)
await open1('wind2', low)
await fresh(); await p.tap('[aria-label="바람 불기"]'); await p.sleep(1200)
ok('낮고 넓은 것: 끄떡없다고 말한다', await heard('끄떡없어'))
ok('낮고 넓은 것: 바람개비를 달아 보자고 한다', await heard('바람개비를 달아'))
ok('낮고 넓은 것: 조금만 흔들린다', (await wind('amp')) < 0.01)
ok('바람개비 블록이 블록 상자에 있다', await p.js("(async()=>!!(await import('/src/blocks/shapes.ts')).SHAPES.pinwheel)()"))
await p.close()
