// 요리방의 '반죽부터 피어나는 빵'을 진짜 터치로 해 본다: node tools/test-bread.mjs <폴더> [폭 높이] [1,2]
// 1: 처음 판(넣기·섞기·모양·굽기 → 꾸미기·자르기·나눠 먹기), 2: 둘째 판(레시피 그림 고르기, 앞 단계 알려 주기, 주무르기·쉬게 하기)
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820, only = '1,2'] = process.argv.slice(2)
const want = only.split(',')
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const center = (sel) => p.js(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
const rect = (sel) => p.js(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()`)
const drag = async (from, to) => { const a = await center(from), b = await center(to); await p.path([a, [a[0] - 40, a[1]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0], b[1] + 24]], 500); await p.sleep(450) }
const b = () => p.js('window.bread')
const stir = async () => {
  const c = await center('.bbowl'), r = 60, pts = []
  for (let k = 0; k <= 64; k++) { const t = k / 8 * Math.PI; pts.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r * 0.6]) }
  await p.path(pts, 2600); await p.sleep(500)
  if ((await b()).mix < 100) { await p.path(pts, 2600); await p.sleep(500) }
}
const bakeAll = async () => {
  await drag('.btray .card', '.boven'); await p.sleep(300)
  ok((await b()).inOven, '굽기: 반죽 판을 오븐에 끌어 넣었다')
  await p.tap('[aria-label="오븐 단추 누르기"]'); await p.sleep(1500); await p.shot(w + '_bake')
  await p.until('window.bread.after==="deco"', 9000)
  ok((await b()).bake === 'yes', '굽기: 단추를 누르면 기다렸다가 다 구워진다')
}
const decoCut = async (tag) => {
  const [x, y, ww, hh] = await rect('.bboard svg'), cx = x + ww / 2, cy = y + hh * 0.45
  await p.tap([cx - 30, cy]); await p.sleep(200)
  await p.tap('.btray [aria-label="초코칩"]'); await p.sleep(200); await p.tap([cx + 20, cy - 10]); await p.sleep(200)
  await drag('.btray [aria-label="딸기"]', '.bboard svg'); await p.sleep(300)
  ok((await b()).tops >= 3, `${tag} 꾸미기: 깨·초코칩을 톡, 딸기를 끌어 얹었다 (${(await b()).tops}개)`)
  await p.shot(w + '_deco' + tag)
  await p.tap('[aria-label="꾸미기 다 됐어"]'); await p.sleep(600)
  await p.tap([cx - 40, cy]); await p.sleep(300)
  ok((await b()).cuts === 0, `${tag} 자르기: 한 번 톡은 긋는 법만 알려 준다`)
  await p.path([[cx + 30, cy - hh * 0.3], [cx + 30, cy], [cx + 32, cy + hh * 0.25]], 400); await p.sleep(400)
  ok((await b()).cuts === 1, `${tag} 자르기: 위에서 아래로 그으면 잘린다`)
  await p.tap([cx - 50, cy]); await p.sleep(400)
  ok((await b()).cuts === 2, `${tag} 자르기: 다시 톡 누르면 그 자리를 잘라 준다`)
  await p.shot(w + '_cut' + tag)
  await p.tap('[aria-label="친구들에게 가져가기"]'); await p.sleep(900)
  ok((await b()).after === 'party', `${tag} 나눠 먹기: 친구들에게 가져갔다`)
  await p.shot(w + '_party' + tag)
}

await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
await p.js("game.getState().go('cook')"); await p.until('!!document.querySelector(".menu")', 20000); await p.sleep(900)
await p.tap('[aria-label="반죽부터 피어나는 빵"]'); await p.until('!!window.bread', 8000); await p.sleep(800)

if (want.includes('1')) {
  ok((await b()).cur === 'put', '1판: 처음 단계(재료 넣기)가 바로 시작된다')
  await p.tap('.btray [aria-label="밀가루"]'); await p.sleep(300)
  await drag('.btray [aria-label="우유"]', '.bbowl'); await p.sleep(200)
  await p.tap('.btray [aria-label="밀가루"]'); await p.sleep(300)
  ok((await b()).jar.length === 2, '1판 넣기: 차례 상관없이 톡·끌기로 넣고, 두 번 넣지는 않는다')
  await p.shot(w + '_put')
  await p.tap('.btray [aria-label="달걀"]'); await p.sleep(2400)
  ok((await b()).cur === 'mix', '1판: 다 넣으면 섞기로 넘어간다')
  await stir()
  ok((await b()).done.includes('mix'), '1판 섞기: 그릇을 빙글빙글 문지르면 반죽이 된다')
  await p.sleep(2000); await p.shot(w + '_mix')
  ok((await b()).cur === 'shape', '1판: 모양 만들기로 넘어간다')
  await p.tap('[aria-label="하트 틀"]'); await p.sleep(300); await p.tap('[aria-label="곰돌이 틀"]'); await p.sleep(500)
  ok((await b()).shape === 'bear', '1판 모양: 틀을 바꿔 골라도 된다')
  await p.shot(w + '_shape')
  await p.tap('[aria-label="모양 다 됐어"]'); await p.sleep(2200)
  ok((await b()).view === 'oven', '1판: 오븐 화면으로')
  await bakeAll()
  await decoCut('1판')
  await p.tap('[aria-label="또 만들기"]'); await p.sleep(1000)
}

if (want.includes('2')) {
  if (!want.includes('1')) { await p.js('window.breadRound(1)'); await p.sleep(1500) }
  const lv = (await b()).lv
  if (lv !== 1) console.log('⚠ 2판은 1판을 끝낸 뒤에 열린다 (지금은 1판)')
  ok((await b()).cur === null, '2판: 아이가 레시피 그림을 고를 때까지 기다린다')
  await p.tap('[aria-label="6. 굽기"]'); await p.sleep(400)
  ok((await b()).cur === null && await p.js('!!document.querySelector(".bstep.call")'), '2판: 굽기를 먼저 고르면 앞 단계 그림을 반짝여 알려 준다')
  await p.shot(w + '_hint')
  await p.tap('[aria-label="1. 재료 넣기"]'); await p.sleep(400)
  for (const f of ['버터', '달걀', '우유', '밀가루']) { await p.tap(`.btray [aria-label="${f}"]`); await p.sleep(300) }
  await p.sleep(1500)
  ok((await b()).done.includes('put') && (await b()).cur === null, '2판 넣기: 넷을 다 넣고 다음 고르기를 기다린다')
  await p.tap('[aria-label="2. 섞기"]'); await p.sleep(400); console.log('  지금', JSON.stringify(await b())); await stir(); await p.sleep(1600)
  ok((await b()).done.includes('mix'), '2판 섞기: 반죽이 됐다')
  await p.tap('[aria-label="4. 모양 만들기"]'); await p.sleep(400)
  ok((await b()).cur === null, '2판: 주무르기 전에 모양을 고르면 알려 준다')
  await p.tap('[aria-label="3. 주무르기"]'); await p.sleep(500)
  for (let i = 0; i < 5; i++) { await p.tap('[aria-label="반죽 꾹 누르기"]'); await p.sleep(350) }
  await p.sleep(1200)
  ok((await b()).done.includes('knead'), '2판 주무르기: 반죽을 다섯 번 꾹꾹 눌렀다')
  await p.tap('[aria-label="4. 모양 만들기"]'); await p.sleep(400); await p.tap('[aria-label="별 틀"]'); await p.sleep(300); await p.tap('[aria-label="모양 다 됐어"]'); await p.sleep(1400)
  await p.tap('[aria-label="5. 쉬게 하기"]'); await p.sleep(400)
  await drag('.btray [aria-label="보자기"]', '.bboard svg'); await p.sleep(1200); await p.shot(w + '_rest')
  await p.until('window.bread.done.includes("rest")', 8000)
  ok((await b()).cover === 'up', '2판 쉬게 하기: 보자기를 덮으면 부풀었다가 걷힌다')
  await p.sleep(1400)
  await p.tap('[aria-label="6. 굽기"]'); await p.sleep(500)
  await bakeAll()
  await decoCut('2판')
}
await p.close()
