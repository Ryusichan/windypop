// 드레스 살롱 화장을 진짜 터치로 해 본다: node tools/test-makeup.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out, safe: { left: 0, right: 0, top: 24, bottom: 20 } })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const mk = () => p.js('game.getState().s.salon.looks.ball?.mk ?? {}')
// 카드를 손가락으로 끌어서 그 물건 자리(목걸이는 목…)에 놓는다. to 를 주면 그 화면 점에 놓는다
const drag = async (n, id, to) => {
  const a = await p.js(`(()=>{const c=document.querySelector('.cards .card:nth-child(${n})');c.scrollIntoView({block:'nearest',inline:'nearest'});const r=c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
  const b = to ?? await p.js(`salonZone('${id}')`), y = (v) => v + 24 // 놓는 점은 손끝보다 24 위
  await p.path([a, [a[0], a[1] - 60], [(a[0] + b[0]) / 2, (a[1] + y(b[1])) / 2], [b[0], y(b[1])]], 500); await p.sleep(700)
}
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().go('fashion')"); await p.until("!!document.querySelector('[aria-label=\"드레스 살롱\"]')"); await p.sleep(800)
await p.tap('[aria-label="드레스 살롱"]'); await p.sleep(2500)
await p.tap('[aria-label="왕궁 무도회"]'); await p.sleep(2500)
await drag(2, 'd02')
await p.tap('[aria-label="화장"]'); await p.sleep(1200)
ok(await p.js("document.querySelectorAll('.cards .card').length") === 25, '화장 칸 25개 (입술 6, 볼 5, 눈 6, 스티커 8)')
for (const [n, id] of [[1, 'l1'], [8, 'b2'], [13, 'y2'], [18, 's1']]) await drag(n, id)
const m = await mk()
ok(m.l === 'l1' && m.b === 'b2' && m.y === 'y2' && m.s === 's1', '입술·볼·눈·스티커를 고른다 ' + JSON.stringify(m))
ok(await p.js("!!document.querySelector('svg.guest .makeup')"), '얼굴에 화장이 보인다')
await p.sleep(800); await p.shot(w + '_mk1')
await p.tap('.cards .card:nth-child(1)'); await p.sleep(700)
ok(!(await mk()).l, '같은 입술을 다시 누르면 지운다')
for (const [n, id] of [[4, 'l4'], [12, 'y1'], [17, 'y6'], [22, 's5']]) await drag(n, id)
await p.sleep(300); await p.shot(w + '_mk2')
await p.tap('[aria-label="다 했어요"]'); await p.sleep(3000)
await p.tap('[aria-label="사진 찍기"]'); await p.sleep(4000)
const ph = await p.js("game.getState().s.photos.filter(x=>x.kind==='salon').length")
ok(ph > 0, '화장한 채로 사진을 찍는다')
await p.shot(w + '_mk3')
await p.close()
