// 그림 방: 나비를 칠하고 '다 그렸어요'를 누르면 칠한 색 그대로 날갯짓하는지 본다 (v2 A02). 물고기는 헤엄치고 꽃밭의 꽃은 흔들린다: node tools/test-art-alive.mjs <사진 폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const at = (fx, fy) => p.js(`(()=>{const r=document.querySelector('.easel canvas').getBoundingClientRect();return [r.x+r.width*${fx},r.y+r.height*${fy}]})()`)
await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
await p.js("game.getState().go('art')"); await p.until("!!document.querySelector('.artmenu')", 20000); await p.sleep(900)
await p.js("document.querySelector('[aria-label=\"나비 색칠하기\"]').scrollIntoView({block:'center'})"); await p.sleep(300)
await p.tap('[aria-label="나비 색칠하기"]'); await p.until("!!document.querySelector('.deskhand')", 10000); await p.sleep(600)
// 날개 위쪽(밑그림 800×600 의 x 200·600, y 150)과 아래쪽(x 270·530, y 420)을 칠한다
await p.tap('[aria-label="분홍"]').catch(() => {}); await p.tap(await at(0.25, 0.25)); await p.sleep(250); await p.tap(await at(0.75, 0.25)); await p.sleep(250)
await p.tap('[aria-label="하늘색"]'); await p.tap(await at(0.33, 0.68)); await p.sleep(250); await p.tap(await at(0.67, 0.68)); await p.sleep(600)
await p.shot(w + '_painted')
await p.tap('[aria-label="다 그렸어요"]'); await p.sleep(700)
ok(await p.js("!!document.querySelector('.alive .wl') && !!document.querySelector('.alive .wr')"), '나비를 다 칠하면 날개가 따로 움직이는 끝 장면이 나온다')
const turn = await p.js("getComputedStyle(document.querySelector('.alive .wl')).animationName")
ok(turn === 'aflapl', '왼쪽 날개가 파닥이는 움직임을 탄다 ' + turn)
await p.sleep(150); await p.shot(w + '_flap1'); await p.sleep(210); await p.shot(w + '_flap2')
await p.until("!!document.querySelector('.artmenu')", 12000); await p.sleep(800)
ok(await p.js("game.getState().s.photos.some(x=>x.of==='butterfly')"), '칠한 나비가 내 그림에 저장된다')
// 물고기·꽃밭: 몇 군데 칠하고 다 그렸어요
for (const [name, label, anim, spots] of [['물고기', '헤엄치는 물고기', 'atail', [[0.4, 0.5], [0.85, 0.5]]], ['꽃밭', '바람에 흔들리는 꽃', 'asway', [[0.5, 0.35], [0.22, 0.45]]]]) {
  await p.js(`document.querySelector('[aria-label="${name} 색칠하기"]').scrollIntoView({block:'center'})`); await p.sleep(300)
  await p.tap(`[aria-label="${name} 색칠하기"]`); await p.until("!!document.querySelector('.deskhand')", 10000); await p.sleep(600)
  await p.tap('[aria-label="하늘색"]').catch(() => {})
  for (const [x, y] of spots) { await p.tap(await at(x, y)); await p.sleep(300) }
  await p.tap('[aria-label="다 그렸어요"]'); await p.sleep(900)
  const lab = await p.js("document.querySelector('.alive')?.getAttribute('aria-label')")
  const an = await p.js(`(()=>{const e=document.querySelector('.alive .${anim}');return e?getComputedStyle(e).animationName:''})()`)
  ok(lab === label && an === anim, `${name}: 다 칠하면 움직이는 끝 장면 (${lab}, ${an})`)
  await p.sleep(300); await p.shot(w + '_' + anim + '1'); await p.sleep(450); await p.shot(w + '_' + anim + '2')
  await p.until("!!document.querySelector('.artmenu')", 12000); await p.sleep(800)
}
await p.close()
