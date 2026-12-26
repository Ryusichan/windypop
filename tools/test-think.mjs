// 생각 놀이터 '반짝이 길'을 진짜 터치로 해 본다: node tools/test-think.mjs <폴더> [폭 높이]
// 집 위쪽 단추로 들어가기 → 빈칸에 조각 놓기(톡·끌기) → 수레 출발. 규칙과 다르면 수레가 멈추고 조각이 돌아온다. 마지막은 내 마음대로 길
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const t = () => p.js('window.think')
const pick = (name) => `.ttray [aria-label="${name}"]`
await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
await p.tap('[aria-label="생각 놀이터"]'); await p.until('!!document.querySelector(".tmenu")', 20000); await p.sleep(800)
await p.shot(w + '_t0')
await p.tap('[aria-label="반짝이 길"]'); await p.until('!!window.think', 20000); await p.sleep(1200)
ok((await p.js('game.getState().room')) === 'think' && (await t()).lv === 0, '집 위쪽 단추로 생각 놀이터에 들어가 반짝이 길을 고른다')
await p.shot(w + '_t1')
// 1: 별 꽃 별 꽃 별 [ ] — 꽃이 맞다. 먼저 별을 놓아 본다
await p.tap(pick('별')); await p.sleep(400)
ok((await t()).put[5] === 'star', '조각을 톡 누르면 빈칸에 놓인다')
await p.tap('[aria-label="수레 출발"]'); await p.sleep(1500)
await p.shot(w + '_t2')
await p.until('window.think.put[5]===null && !window.think.busy', 15000)
ok((await t()).put[5] === null && !(await t()).done, '규칙과 다르면 수레가 멈추고 조각이 돌아온다 (꾸중 없이)')
const a = await p.js(`(()=>{const r=document.querySelector('${pick('꽃')}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
const b = await p.js("(()=>{const r=document.querySelector('.tslot.hole').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
await p.path([a, [a[0], a[1] - 50], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0], b[1] + 24]], 500); await p.sleep(500)
ok((await t()).put[5] === 'flower', '끌어서 빈칸에 놓아도 된다')
await p.tap('[aria-label="수레 출발"]'); await p.until('window.think.done', 12000)
ok((await t()).done, '맞으면 수레가 끝까지 간다')
await p.shot(w + '_t3')
// 2~4: 가운데 빈칸, AAB, ABC
for (const [lv, name] of [[1, '달'], [2, '꽃'], [3, '달']]) {
  await p.tap('[aria-label="다음 길"]'); await p.sleep(1200)
  await p.tap(pick(name)); await p.sleep(300); await p.tap('[aria-label="수레 출발"]')
  await p.until('window.think.done', 12000); ok((await t()).lv === lv && (await t()).done, `${lv + 1}번째 길이 이어진다 (${name})`)
}
await p.tap('[aria-label="다음 길"]'); await p.sleep(1200)
ok((await t()).free, '마지막은 내 마음대로 길')
await p.tap(pick('하트')); await p.sleep(250); await p.tap(pick('하트')); await p.sleep(250); await p.tap(pick('달')); await p.sleep(250)
await p.tap('[aria-label="수레 출발"]'); await p.until('window.think.done', 12000)
ok((await t()).done, '내 마음대로 길은 무엇을 놓아도 수레가 끝까지 간다')
await p.shot(w + '_t4')
await p.close()
