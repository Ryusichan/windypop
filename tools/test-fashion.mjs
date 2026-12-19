// 예쁜이 방을 진짜 터치로 놀아 본다: node tools/test-fashion.mjs <담을 폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2), tag = `${w}_`
const p = await open('http://localhost:5190/', { w: +w, h: +h, out, safe: w > h ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
const ok = (n, v) => console.log(v ? '✓' : '✗', n, v === true ? '' : JSON.stringify(v))
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().go('fashion')"); await p.until("!!document.querySelector('.tray .card')"); await p.sleep(900)
const d = 'game.getState().s.dolls.find(x=>x.id===game.getState().s.doll)'
/** 얼굴 좌표 → 화면 좌표 */
const face = (x, y) => p.js(`(()=>{const s=document.querySelectorAll('.stage > svg')[1],m=s.getScreenCTM(),q=new DOMPoint(200+(${x}-200)*1.27,246+(${y}-246)*1.27).matrixTransform(m);return [q.x,q.y]})()`)
const tab = async (l) => { await p.tap(`.tabs [aria-label^="${l}"]`); await p.sleep(1300) }
await p.shot(tag + '1clothes')
await p.drag('.card[aria-label="공주 드레스"]', [w * 0.25, h * 0.4]); ok('끌어서 드레스 입히기', await p.js(`${d}.wear.dress?.id`))
await p.tap('.dot[aria-label="보라"]'); ok('색 바꾸기', await p.js(`${d}.wear.dress?.c`))
await tab('반짝반짝'); await p.tap('.card[aria-label="왕관"]'); ok('왕관', await p.js(`${d}.wear.hat?.id`))
await p.tap('.chip[aria-label^="나비 날개"]'); await p.tap('.card[aria-label="나비 날개"]'); await p.sleep(500); await p.shot(tag + '2acc')
await tab('머리를'); let c = await face(200, 90), r = (await face(270, 90))[0] - c[0]
await p.rub(c, r, r * 0.5, 9); await p.shot(tag + '3foam')
await p.sleep(300); ok('샤워로 넘어감', await p.js(`document.querySelector('.card.tool.on').ariaLabel`))
for (let i = 0; i < 4; i++) await p.rub([c[0], c[1] - 14], r * 1.1, r * 0.8, 9)
ok('드라이기로 넘어감', await p.js(`document.querySelector('.card.tool.on').ariaLabel`))
for (let i = 0; i < 2; i++) await p.rub(c, r, r * 0.5, 7)
ok('빗으로 넘어감', await p.js(`document.querySelector('.card.tool.on').ariaLabel`)); await p.shot(tag + '4messy')
await p.rub(c, r, r * 0.5, 9); await p.tap('.card[aria-label="양갈래 머리"]'); await p.tap('.dot[aria-label="분홍 머리"]'); await p.shot(tag + '5hair')
await tab('손가락으로')
c = await face(200, 226); r = (await face(222, 226))[0] - c[0]; await p.rub(c, r, r * 0.4, 4)
ok('입술 칠하기', await p.js(`${d}.makeup.filter(m=>m.t==='lip').length`))
await p.tap('.card[aria-label^="볼터치"]'); for (const x of [142, 258]) await p.rub(await face(x, 212), r * 0.6, r * 0.3, 3)
await p.tap('.card[aria-label^="눈을 감았어"]'); await p.tap('.dot[aria-label="색 7"]'); for (const x of [162, 238]) await p.rub(await face(x, 168), r, r * 0.4, 4)
await p.shot(tag + '6lid')
await p.tap('.card[aria-label^="얼굴에 그림"]'); await p.tap('.dot[aria-label="색 6"]'); await p.rub(await face(258, 226), r * 0.4, 1, 2)
await p.tap('.card[aria-label^="반짝이"]'); await p.rub(await face(150, 232), r * 0.6, r * 0.3, 3)
await p.tap('.card[aria-label^="스티커"]'); await p.tap('.card[aria-label="별"]'); await p.tap(await face(138, 208))
ok('스티커', await p.js(`${d}.stickers.length`)); await p.sleep(300); await p.shot(tag + '7makeup')
const n0 = await p.js(`${d}.makeup.length`); await p.tap('.card[aria-label^="스펀지"]'); await p.rub(await face(258, 220), r * 0.6, r * 0.4, 4)
ok('스펀지로 지우기', [n0, await p.js(`${d}.makeup.map(m=>m.t)`)])
await tab('손톱을')
const nail = (x, y) => p.js(`(()=>{const s=document.querySelectorAll('.stage > svg')[1],q=new DOMPoint(${x},${y}).matrixTransform(s.getScreenCTM());return [q.x,q.y]})()`)
for (const [x, y] of [[78, 214], [138, 92], [206, 62], [272, 88], [330, 150]]) { const q = await nail(x, y), k = (await nail(x + 14, y))[0] - q[0]; await p.rub(q, k, k, 8) }
ok('손톱 칠하기', await p.js(`${d}.nails.map(n=>n.c)`))
await p.tap('.card[aria-label="하트"]'); await p.tap(await nail(206, 62)); ok('손톱 스티커', await p.js(`${d}.nails[2].k`)); await p.shot(tag + '8nail')
// 손톱 스티커를 끌어서 손톱 위에 놓는다 (놓는 점은 손끝보다 24 위), 손톱 밖에 놓으면 붙지 않는다
const nailDrag = async (label, to) => { const c = await p.js(`(()=>{const c=document.querySelector('.card[aria-label="${label}"]');c.scrollIntoView({block:'nearest',inline:'nearest'});const r=c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); await p.sleep(200); await p.path([c, [c[0], c[1] - 60], [(c[0] + to[0]) / 2, (c[1] + to[1] + 24) / 2], [to[0], to[1] + 24]], 500); await p.sleep(600) }
await nailDrag('달', await nail(272, 88)); ok('손톱 스티커를 끌어서 붙인다', (await p.js(`${d}.nails[3].k`)) === 'moon' || null)
await nailDrag('별', await nail(200, 330)); ok('손톱 밖에 놓으면 붙지 않는다', !(await p.js(`${d}.nails.some(n=>n.k==='star')`)) || null)
await p.tap('.cam .btn'); await p.tap('.card[aria-label="궁전 무도회"]'); await p.tap('[aria-label="사진 찍기"]'); await p.until("!!document.querySelector('.shot img')"); await p.sleep(900); await p.shot(tag + '9photo')
ok('사진 저장', await p.js('game.getState().s.photos.length')); await p.tap('.shot .btn')
await tab('누구를'); await p.shot(tag + 'a_doll')
await p.sleep(900); await p.js('location.reload()'); await p.sleep(500); await p.until('!!window.game && game.getState().ready')
ok('다시 켜도 그대로', await p.js(`[${d}.wear.dress?.id, ${d}.makeup.length, game.getState().s.photos.length]`))
await p.close()
