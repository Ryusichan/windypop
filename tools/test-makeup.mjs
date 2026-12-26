// 드레스 살롱 화장을 진짜 터치로 해 본다: node tools/test-makeup.mjs <폴더> [폭 높이]
// 도구를 고르고 얼굴에 직접: 입술·눈은 칠하기, 볼터치는 톡톡, 반짝이는 꾹, 스티커는 끌어다 붙이고 옮기기, 지우개는 문지르기
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out, safe: { left: 0, right: 0, top: 24, bottom: 20 } })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const marks = async () => (await p.js('game.getState().s.salon.looks.ball?.mk?.p ?? []'))
const count = async (c) => (await marks()).filter((m) => m.c[0] === c).length
// 카드를 손가락으로 끌어서 그 물건 자리에 놓는다
const drag = async (n, id) => {
  const a = await p.js(`(()=>{const c=document.querySelector('.cards .card:nth-child(${n})');c.scrollIntoView({block:'nearest',inline:'nearest'});const r=c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
  const b = await p.js(`salonZone('${id}')`)
  await p.path([a, [a[0], a[1] - 60], [(a[0] + b[0]) / 2, (a[1] + b[1] + 24) / 2], [b[0], b[1] + 24]], 500); await p.sleep(700)
}
// 아래 도구 줄에서 도구를 누르고, 그 위에 생긴 색(또는 스티커) 줄에서 n 번째를 고른다
const card = async (label, n = 1) => {
  await p.tap(`.mktool[aria-label="${label}"]`); await p.sleep(500); if (label === '지우개') return
  if (label === '얼굴 스티커') { await p.js(`document.querySelectorAll('.mkpanel .cards .card')[${n - 1}].scrollIntoView({block:'nearest',inline:'nearest'})`); await p.sleep(300); await p.tap(`.mkpanel .cards .card:nth-child(${n})`) }
  else await p.tap(`.mkpanel .dot:nth-child(${n})`)
  await p.sleep(300)
}
// 손가락으로 칠하면 손끝보다 TIP(18px) 위에 칠해진다 (Salon.tsx 의 TIP). 칠할 자리보다 그만큼 아래를 짚는다
const TIP = 18
const zone = async (id) => { const z = await p.js(`salonZone('${id}')`); return /^[lybgx]/.test(id) ? [z[0], z[1] + TIP, z[2], z[3]] : z }
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().go('salon')"); await p.until("!!document.querySelector('[aria-label=\"왕궁 무도회\"]')"); await p.sleep(800)
await p.tap('[aria-label="왕궁 무도회"]'); await p.sleep(2500)
await drag(2, 'd02')
await p.tap('[aria-label="화장"]'); await p.sleep(1500)
ok(await p.js("document.querySelectorAll('.mktools .mktool').length === 6 && !document.querySelector('.tabs')"), '화장을 누르면 오른쪽 판이 들어가고 아래에 도구 여섯 개가 나온다')
await card('입술', 1); ok(await p.js("document.querySelectorAll('.mkpanel .dot').length") === 6, '입술 도구 하나에 색 여섯 가지'); await p.tap('[aria-label="뒤로"]'); await p.sleep(600); await p.tap('[aria-label="화장"]'); await p.sleep(1200)
const n0 = (await marks()).length
// 도구 없이 얼굴을 만지면 아무 일도 없다
let z = await zone('l1'); await p.tap([z[0], z[1]]); await p.sleep(300)
ok((await marks()).length === n0, '도구를 고르기 전에는 칠해지지 않는다')
// 입술: 손가락으로 왔다 갔다
await card('입술', 1); z = await zone('l1')
await p.path([[z[0] - z[2] * 0.3, z[1]], [z[0] - z[2] * 0.1, z[1] - z[3] * 0.15], [z[0] + z[2] * 0.1, z[1] + z[3] * 0.1], [z[0] + z[2] * 0.3, z[1]]], 600); await p.sleep(400)
ok(await count('l') === 1 && (await marks()).find((m) => m.c === 'l1').p.length >= 8, '입술을 손가락으로 칠한다')
// 엉뚱한 곳(머리 위)에 칠하면 칠해지지 않고 자리를 알려 준다
// 자리 표시는 2.2초만 보인다. 느린 컴퓨터에서 놓치지 않게 손을 대는 동안부터 지켜본다
await p.js("window.__aim = false; window.__aimT = setInterval(() => { if (document.querySelector('.salon .aim')) window.__aim = true }, 30)")
await p.path([[z[0], z[1] - z[3] * 2.2], [z[0] + 30, z[1] - z[3] * 2.2]], 300); await p.sleep(600)
ok(await count('l') === 1 && await p.js("clearInterval(window.__aimT), window.__aim"), '입술 밖에서 칠하면 입술 자리를 알려 준다')
// 눈 화장
await card('눈 화장', 2); z = await zone('y2')
await p.path([[z[0] - z[2] * 0.35, z[1]], [z[0] - z[2] * 0.2, z[1] - 4], [z[0] - z[2] * 0.05, z[1]]], 500)
await p.path([[z[0] + z[2] * 0.05, z[1]], [z[0] + z[2] * 0.2, z[1] - 4], [z[0] + z[2] * 0.35, z[1]]], 500); await p.sleep(400)
ok(await count('y') === 2, '눈 위를 칠한다 (두 번)')
// 붓 크기: 한 번 누르면 큰 붓. 큰 붓으로 칠한 자국에는 크기(w)가 남는다. 되돌리기를 누르면 방금 칠한 것만 없어진다
ok(await p.js("!!document.querySelector('.mksize')"), '색 줄 옆에 붓 크기 단추가 있다')
await p.tap('.mksize'); await p.sleep(400)
await p.path([[z[0] - z[2] * 0.3, z[1]], [z[0] - z[2] * 0.1, z[1] - 4]], 400); await p.sleep(400)
const big = (await marks()).filter((m) => m.c[0] === 'y').at(-1)
ok(await count('y') === 3 && big.w > 1.5, '큰 붓으로 칠하면 굵게 남는다 (w ' + big?.w + ')')
await p.tap('[aria-label="되돌리기"]'); await p.sleep(500)
ok(await count('y') === 2, '되돌리기를 누르면 방금 칠한 것만 없어진다')
await p.tap('.mksize'); await p.sleep(300); await p.tap('.mksize'); await p.sleep(300) // 크게 → 작게 → 보통으로 돌려 둔다
// 볼터치 톡톡
await card('볼터치', 2); z = await zone('b2')
for (const dx of [-0.3, -0.28, 0.3, 0.28]) { await p.tap([z[0] + z[2] * dx, z[1]]); await p.sleep(250) }
ok(await count('b') === 4, '볼을 톡톡 두드리면 볼터치가 묻는다')
// 반짝이: 꾹 누르고 있기
await card('반짝이', 1); z = await zone('g1')
await p.path([[z[0], z[1] - z[3] * 0.2], [z[0] + 1, z[1] - z[3] * 0.2]], 1200); await p.sleep(400)
const gl = (await marks()).find((m) => m.c === 'g1')
ok(!!gl && gl.p.length >= 20, '꾹 누르고 있으면 반짝이가 뿌려진다 ' + (gl?.p.length ?? 0) / 2 + '알')
// 스티커: 카드를 끌어서 얼굴에 놓는다 (손끝보다 24 위에 붙는다), 붙인 것은 끌어서 옮긴다
const stk = async (n, to) => {
  if (!(await p.js("!!document.querySelector('.mkpanel .cards')"))) { await p.tap('.mktool[aria-label="얼굴 스티커"]'); await p.sleep(600) }
  const a = await p.js(`(()=>{const c=[...document.querySelectorAll('.cards .card')].filter(c=>c.getAttribute('aria-label')==='얼굴 스티커')[${n - 1}];c.scrollIntoView({block:'nearest',inline:'nearest'});const r=c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
  await p.sleep(200); await p.path([a, [a[0], a[1] - 60], [(a[0] + to[0]) / 2, (a[1] + to[1] + 24) / 2], [to[0], to[1] + 24]], 500); await p.sleep(700)
}
z = await zone('a01'); const P1 = [z[0] + z[2] * 0.25, z[1] + z[3] * 0.05]
await stk(1, P1); ok(await count('a') === 1, '스티커 카드를 끌어서 얼굴에 붙인다')
await stk(5, [40, 300]); ok(await count('a') === 1, '얼굴 밖에 놓으면 붙지 않는다')
await card('얼굴 스티커', 22); await p.tap([z[0] - z[2] * 0.25, z[1] - z[3] * 0.3]); await p.sleep(500)
ok(await count('a') === 2, '카드를 고르고 톡 눌러도 붙는다')
const was = (await marks()).find((m) => m.c === 'a01').p
await p.path([P1, [P1[0] - 20, P1[1] - 10], [P1[0] - 45, P1[1] - 25]], 500); await p.sleep(500)
const now = (await marks()).find((m) => m.c === 'a01').p
ok(await count('a') === 2 && now[0] < was[0] - 5 && now[1] < was[1] - 3, '붙인 스티커를 끌어서 옮긴다 ' + was + ' → ' + now)
ok(await p.js("!!document.querySelector('svg.guest .makeup')"), '얼굴에 화장이 보인다')
await p.sleep(800); await p.shot(w + '_mk1')
// 지우개로 입술 문지르기
await card('지우개'); z = await zone('l1')
await p.path([[z[0] - z[2] * 0.3, z[1]], [z[0], z[1]], [z[0] + z[2] * 0.3, z[1]]], 500); await p.sleep(500)
ok(await count('l') === 0 && await count('y') === 2, '지우개로 문지르면 입술만 지워진다')
await card('입술', 4); z = await zone('l4')
await p.path([[z[0] - z[2] * 0.3, z[1]], [z[0], z[1] + 2], [z[0] + z[2] * 0.3, z[1]]], 500); await p.sleep(900); await p.shot(w + '_mk2')
// 다른 손님(내 마음대로가 아니라서 손님은 그대로) — 저장된 화장이 다시 그려지는지 화면을 나갔다 와서 본다
await p.tap('[aria-label="뒤로"]'); await p.sleep(800); ok(await p.js("!!document.querySelector('.tabs')"), '뒤로를 누르면 옷 입히기 판이 돌아온다'); await p.tap('[aria-label="뒤로"]'); await p.sleep(1200); await p.tap('[aria-label="왕궁 무도회"]'); await p.sleep(2500)
ok((await marks()).length === n0 + 10, '나갔다 와도 화장이 그대로 ' + (await marks()).length)
await p.tap('[aria-label="다 했어요"]'); await p.sleep(3000)
await p.tap('[aria-label="사진 찍기"]'); await p.sleep(4000)
const ph = await p.js("game.getState().s.photos.filter(x=>x.kind==='salon').length")
ok(ph > 0, '화장한 채로 사진을 찍는다')
await p.shot(w + '_mk3')
await p.close()
