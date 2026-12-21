// 목소리 이름표를 가짜 마이크(삑 소리)로: node tools/test-name.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2), W = +w, H = +h
const ok = (n, v) => console.log(v ? '✓' : '✗', n)
const go = (args) => open('http://localhost:5190/', { w: W, h: H, out, args, safe: W > H ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
let p = await go(['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
const size = (id) => p.js(`new Promise(r=>{const q=indexedDB.open('lwh');q.onsuccess=()=>{const g=q.result.transaction('photo').objectStore('photo').get('v:${id}');g.onsuccess=()=>r(g.result?g.result.size+' '+g.result.type:'')}})`)
// 새로 시작하는 기기는 녹음이 꺼져 있다. 보호자가 켠 것으로 하고 시작한다
await p.until('!!window.game && game.getState().ready'); ok('처음에는 녹음이 꺼져 있다', (await p.js('game.getState().s.set.mic')) === false); await p.js("game.getState().edit(s=>{s.set={...s.set,mic:true}});game.getState().go('album','dolls')"); await p.until("!!document.querySelector('.nametag')", 30000); await p.sleep(800); await p.shot(`n${W}_album`)
await p.tap('.nametag'); await p.sleep(600); await p.shot(`n${W}_board`); await p.tap('[aria-label="이름 말하기"]'); await p.sleep(1300); await p.shot(`n${W}_rec`); ok('녹음 중', await p.js("!!document.querySelector('.bigmic.on')"))
await p.tap('[aria-label="다 말했어요"]'); await p.sleep(1200); ok('이름표 저장', !!(await p.js('game.getState().s.dolls[0].rec'))); console.log('  크기', await size('d1')); await p.shot(`n${W}_has`)
// 말이 끝나지 않아도 저절로 멈춘다
await p.tap('[aria-label="이름 말하기"]'); await p.sleep(5200); ok('저절로 멈춤', !(await p.js("!!document.querySelector('.bigmic.on')"))); console.log('  크기', await size('d1'))
await p.tap('[aria-label="들어 보기"]'); await p.sleep(500); await p.tap('[aria-label="다 했어요"]'); await p.sleep(400)
const f = await p.js("(async m=>{const q=await (await m.exportFile()).text();const b=await m.exportFile(true);const t=await b.text();await m.importFile(new File([t],'a.json'));return !q.includes('data:audio/wav')&&t.includes('data:audio/wav')})(files)"); ok('내보내기: 목소리는 켰을 때만 담긴다, 가져오기', f && !!(await size('d1')))
// 새로 열어도 이름이 남아 있고 (앞에서 모듈을 따로 불러 저장 창구가 둘이 되었으니 다시 여는 것이 맞다), 지울 수 있다
await p.js('location.reload()'); await p.sleep(1500); await p.until('!!window.game && game.getState().ready'); ok('다시 열어도 남음', !!(await p.js('game.getState().s.dolls[0].rec'))); await p.js("game.getState().go('album','dolls')"); await p.until("!!document.querySelector('.nametag')", 30000); await p.sleep(500)
await p.tap('.nametag'); await p.sleep(400); await p.js("window.__b=document.querySelector('[aria-label^=\"이름 지우기\"]').getBoundingClientRect().toJSON()"); const r = await p.js('[__b.x+__b.width/2,__b.y+__b.height/2]')
await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0], y: r[1] }] }); await p.sleep(1600); await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.sleep(300); ok('이름 지우기', !(await p.js('game.getState().s.dolls[0].rec')) && !(await size('d1')))
await p.tap('[aria-label="다 했어요"]'); await p.js("game.getState().go('fashion')"); await p.sleep(2500); await p.tap('.tabs .btn'); await p.sleep(600); await p.shot(`n${W}_studio`); ok('꾸미기 방에도 있음', await p.js("!!document.querySelector('.cards .nametag')")); await p.close()
// 보호자가 끄면 보이지 않는다
p = await go([]); await p.until('!!window.game && game.getState().ready'); await p.js("game.getState().go('album','dolls')"); await p.sleep(1500); ok('꺼져 있으면 안 보임 (처음 그대로)', !(await p.js("!!document.querySelector('.nametag')"))); await p.close()
