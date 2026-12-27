// 요리방의 '간식 나누기'·'무지개 스무디'·'마을 작은 카페'를 진짜 터치로 해 본다: node tools/test-cook2.mjs <폴더> [폭 높이] [share,smoothie,cafe]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820, only = 'share,smoothie,cafe'] = process.argv.slice(2)
const want = only.split(',')
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const center = (sel) => p.js(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
const drag = async (from, to) => { const a = await center(from), b = await center(to); await p.path([a, [a[0] - 40, a[1]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0], b[1] + 24]], 500); await p.sleep(450) }
await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
await p.js("game.getState().go('cook')"); await p.until('!!document.querySelector(".menu")', 20000); await p.sleep(900)
await p.shot(w + '_menu')

if (want.includes('share')) {
  await p.tap('[aria-label="간식 나누기"]'); await p.until('!!window.share', 8000); await p.sleep(800)
  const s = () => p.js('window.share')
  await p.tap('.stray .card'); await p.sleep(300); await p.tap('.stray .card'); await p.sleep(300)
  ok((await s()).a === 1 && (await s()).b === 1, '나누기: 톡 누르면 두 접시에 번갈아 놓인다')
  await drag('.stray .card', '.sside.s1 .splate'); await p.sleep(200)
  await drag('.stray .card', '.sside.s1 .splate'); await p.sleep(1500)
  ok((await s()).a === 1 && (await s()).b === 3 && (await s()).phase === 'share', '나누기: 끌어서 한쪽에 몰아 놓아도 되고, 다르면 부탁만 하고 기다린다')
  await p.shot(w + '_share1')
  await p.tap('.sside.s1 .gfruit'); await p.sleep(400)
  ok((await s()).a === 2 && (await s()).phase === 'eat', '나누기: 접시의 쿠키를 누르면 다른 친구에게 가고, 똑같아지면 먹는다')
  await p.until('window.share.phase==="done"', 12000); await p.shot(w + '_share2')
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  for (let i = 0; i < 4; i++) { await p.tap('.stray .card'); await p.sleep(250) }
  await drag('.stray .card', '.sside.s0 .splate'); await drag('.stray .card', '.sside.s0 .splate'); await p.sleep(1200)
  ok((await s()).a === 4 && (await s()).b === 2, '나누기 2: 넷과 둘로 나눴다')
  await p.tap('[aria-label="종"]'); await p.sleep(300)
  ok((await s()).phase === 'eat', '나누기 2: 다르게 나눠도 종을 치면 고맙게 먹는다')
  await p.until('window.share.phase==="done"', 12000)
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  for (let i = 0; i < 5; i++) { await p.tap('.stray .card'); await p.sleep(250) }
  await p.sleep(800)
  ok((await s()).a === 3 && (await s()).b === 2 && await p.js('!!document.querySelector(\'[aria-label="반으로 나누기"]\')'), '나누기 3: 다섯이면 하나 차이, 칼 단추가 나온다')
  await p.tap('[aria-label="반으로 나누기"]'); await p.sleep(400)
  ok((await s()).a === 2.5 && (await s()).b === 2.5, '나누기 3: 반으로 잘라 반쪽씩 똑같이')
  await p.shot(w + '_share3')
  await p.until('window.share.phase==="done"', 12000)
  await p.tap('[aria-label="뒤로"]'); await p.sleep(800)
}

if (want.includes('smoothie')) {
  await p.tap('[aria-label="무지개 스무디"]'); await p.until('!!window.smoothie', 8000); await p.sleep(800)
  const s = () => p.js('window.smoothie')
  await p.tap('.mtray [aria-label="딸기"]'); await p.sleep(300)
  await drag('.mtray [aria-label="바나나"]', '.mblender')
  ok((await s()).jar.length === 2, '스무디: 톡·끌기로 딸기와 바나나를 넣었다')
  await p.sleep(600); await p.shot(w + '_sm1')
  await p.tap('.mchip'); await p.sleep(300)
  const c = await center('.mblender'), r = 70, pts = []
  for (let k = 0; k <= 64; k++) { const t = k / 8 * Math.PI; pts.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]) }
  await p.path(pts, 2600); await p.sleep(600)
  if ((await s()).phase !== 'cup') { await p.path(pts, 2600); await p.sleep(600) }
  ok((await s()).phase === 'cup', `스무디: 믹서를 빙글빙글 문지르면 갈린다 (${(await s()).name})`)
  await p.tap('[aria-label="빨대"]'); await p.sleep(200); await p.tap('[aria-label="크림"]'); await p.sleep(200); await p.tap('[aria-label="딸기 얹기"]'); await p.sleep(400)
  ok((await s()).tops.length === 3, '스무디: 빨대·크림·딸기를 얹었다')
  await p.shot(w + '_sm2')
}
if (want.includes('cafe')) {
  if (await p.js('!document.querySelector(".menu")')) { await p.tap('[aria-label="뒤로"]'); await p.sleep(800) }
  await p.tap('[aria-label="마을 작은 카페"]'); await p.until('!!window.cafe', 8000); await p.sleep(800)
  const c = () => p.js('window.cafe')
  await p.tap('.ctray [aria-label="레몬 컵케이크"]'); await p.sleep(200); await p.tap('[aria-label="종"]'); await p.sleep(600)
  ok(!(await c()).served, '카페 1: 다르게 담으면 손님이 필요한 것을 다시 말한다')
  await p.tap('[aria-label="레몬 컵케이크 빼기"]'); await p.sleep(200)
  await drag('.ctray [aria-label="딸기 컵케이크"]', '.cplate'); await p.sleep(200); await p.tap('[aria-label="종"]'); await p.sleep(600)
  ok((await c()).served, '카페 1: 접시의 것을 눌러 빼고, 딸기 컵케이크를 끌어 담아 내주었다')
  await p.tap('[aria-label="꽃병 놓기"]'); await p.sleep(200); await p.tap('[aria-label="초 놓기"]'); await p.sleep(300)
  ok((await c()).deco.length === 2, '카페 1: 탁자를 꽃병·초로 꾸몄다')
  await p.shot(w + '_cafe1')
  await p.tap('[aria-label="다음 손님"]'); await p.sleep(600)
  await p.tap('.ctray [aria-label="오렌지 주스"]'); await p.sleep(200); await p.tap('[aria-label="종"]'); await p.sleep(400); await p.tap('[aria-label="종"]'); await p.sleep(400)
  ok(await p.js('!!document.querySelector(".ctray .card.call")') && !(await c()).served, '카페 2: 두 번 모자라면 필요한 것이 반짝인다')
  await p.tap('.ctray [aria-label="쿠키"]'); await p.sleep(200); await p.tap('[aria-label="종"]'); await p.sleep(500)
  ok((await c()).served, '카페 2: 주스와 쿠키 하나씩')
  await p.tap('[aria-label="다음 손님"]'); await p.sleep(600)
  for (let i = 0; i < 2; i++) { await p.tap('.ctray [aria-label="레몬 컵케이크"]'); await p.sleep(200) }
  await p.tap('[aria-label="종"]'); await p.sleep(500)
  await p.tap('[aria-label="다음 손님"]'); await p.sleep(600)
  await p.tap('.ctray [aria-label="딸기 컵케이크"]'); await p.sleep(200)
  for (let i = 0; i < 2; i++) { await p.tap('.ctray [aria-label="블루베리 주스"]'); await p.sleep(200) }
  await p.tap('[aria-label="종"]'); await p.sleep(500)
  ok((await c()).served && (await c()).g === 3, '카페 3·4: 컵케이크 둘, 컵케이크 하나와 주스 둘')
  await p.shot(w + '_cafe2')
  await p.tap('[aria-label="다음 손님"]'); await p.sleep(600)
  await p.tap('.ctray [aria-label="쿠키"]'); await p.sleep(200); await p.tap('[aria-label="종"]'); await p.sleep(500)
  ok((await c()).served, '카페 5: 자유 주문은 무엇을 담아도 고마워한다')
}
await p.close()
