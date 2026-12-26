// 영어 모험 '말하는 마법 붓'을 진짜 터치로: node tools/test-english-brush.mjs <폴더> [폭 높이]
// 지도에서 들어가기 → 다른 물감을 두 번 고르면 맞는 물감이 반짝 → 문질러 칠하기 → 톡톡 눌러 칠하기 → 물감 통을 끌어다 칠하기 → 마음대로 칠하기·되돌리기 → 나가기
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`brush${W}_${n}`)
const has = (sel) => p.js(`!!document.querySelector(${JSON.stringify(sel)})`)
const heard = (t, ms = 8000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const fresh = () => p.js('window.caps=[]'), B = (k) => p.js(`window.brushPlay.${k}`)
const mid = (sel) => p.js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`)
await p.until('!!window.game && game.getState().ready')
// 초록을 만난 것으로 둔다 (물감이 넷)
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false};s.english={...s.english,at:undefined,words:{...s.english.words,green:{n:1,solo:0,help:0,at:1}}}})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
await p.js("game.getState().go('english')"); await p.until(`!!document.querySelector('[aria-label="영어 놀이터"]')`, 20000); await p.sleep(500)
await p.tap('[aria-label="영어 놀이터"]'); await p.until(`!!document.querySelector('[aria-label="말하는 마법 붓"]')`, 5000); await p.sleep(400)
await p.tap('[aria-label="말하는 마법 붓"]')
ok('들어가면 안내한다', await heard('마법 붓 놀이야'))
await p.until('window.brushPlay && !window.brushPlay.busy', 15000)
ok('물감은 처음 셋에 만난 초록이 더해져 넷', (await B('pots.length')) === 4)
ok('"Paint it …" 하고 들려준다', await heard('Paint it '))
let c = await B('color'), s = await B('shape')
ok('칠할 그림이 반짝인다', await has(`[data-id="${s}"].call`)); await shot('one')
const other = (await B('pots')).find((x) => x !== c)
await fresh(); await p.tap(`[data-id="${other}"]`); await p.sleep(1800); await p.tap(`[data-id="${other}"]`); await p.sleep(600)
ok('다른 물감을 두 번 고르면 맞는 물감이 반짝인다', await has(`[data-id="${c}"].want`))
await p.tap(`[data-id="${c}"]`); await p.sleep(300)
ok('맞는 물감을 붓에 묻힌다', (await B('brush')) === c)
const at = await mid(`[data-id="${s}"]`)
for (let i = 0; i < 5 && !(await p.js(`window.brushPlay.on[${JSON.stringify(s)}]`)); i++) await p.rub(at, 30, 20, 8, 12)
ok('문지르면 그 색으로 칠해진다', (await p.js(`window.brushPlay.on[${JSON.stringify(s)}]`)) === c)
ok('"A … …!" 하고 칠한 것을 말한다', await heard(`A `)); await shot('painted')
// 둘째: 톡톡 눌러 칠하기
await p.until('window.brushPlay.round===1 && !window.brushPlay.busy', 15000)
c = await B('color'); s = await B('shape')
await p.tap(`[data-id="${c}"]`); await p.sleep(300)
for (let i = 0; i < 7 && !(await p.js(`window.brushPlay.on[${JSON.stringify(s)}]`)); i++) { await p.tap(`[data-id="${s}"]`); await p.sleep(200) }
ok('톡톡 눌러도 칠해진다', (await p.js(`window.brushPlay.on[${JSON.stringify(s)}]`)) === c)
// 셋째·넷째: 물감 통을 그림에 끌어다 놓기
for (const r of [2, 3]) {
  await p.until(`window.brushPlay.round===${r} && !window.brushPlay.busy`, 15000)
  c = await B('color'); s = await B('shape')
  await p.drag(`[data-id="${c}"]`, await mid(`[data-id="${s}"]`), 12, 40); await p.sleep(500)
  ok(`${r + 1}째: 물감 통을 끌어다 놓아도 칠해진다`, (await p.js(`window.brushPlay.on[${JSON.stringify(s)}]`)) === c)
}
await p.until('window.brushPlay.round===4', 15000)
ok('다 칠하면 마음대로 칠하라고 한다', await heard('마음대로 칠해 봐'))
const pot0 = (await B('pots'))[0]
await p.tap(`[data-id="${pot0}"]`); await p.sleep(300)
for (let i = 0; i < 7 && !(await p.js("window.brushPlay.on.balloon")); i++) { await p.tap('[data-id="balloon"]'); await p.sleep(200) }
ok('마음대로: 풍선을 칠한다', (await p.js('window.brushPlay.on.balloon')) === pot0); await shot('free')
await p.tap('[aria-label="되돌리기"]'); await p.sleep(400)
ok('되돌리기', !(await p.js('window.brushPlay.on.balloon')))
await p.tap('[aria-label="다 놀았어요"]'); await p.sleep(800)
ok('다 놀면 영어 놀이터로 돌아간다', await has('[aria-label="말하는 마법 붓"]'))
await p.close()
