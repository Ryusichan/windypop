// 생각 놀이터의 나머지 다섯 놀이를 진짜 터치로 해 본다: node tools/test-think2.mjs <폴더> [폭 높이] [놀이: basket,shape,spot,post,clue,size]
// 바구니 하나씩(하나씩·남는 것·모자란 것·색 나누기·쓰임 나누기) · 모양 바람 친구 · 무엇이 달라졌을까 · 우체부의 지도
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820, only = 'basket,shape,spot,post,clue,size'] = process.argv.slice(2)
const want = only.split(',')
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const center = (sel) => p.js(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
const drag = async (from, to) => { const a = await center(from), b = Array.isArray(to) ? to : await center(to); await p.path([a, [a[0], a[1] - 50], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 20], [b[0], b[1] + 24]], 500); await p.sleep(450) }
await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
await p.js("game.getState().go('think')"); await p.until('!!document.querySelector(".tmenu")', 20000); await p.sleep(800)
const enter = async (name) => { if (await p.js('!document.querySelector(".tmenu")')) { await p.tap('[aria-label="뒤로"]'); await p.sleep(600) } await p.tap(`[aria-label="${name}"]`); await p.sleep(1000) }

if (want.includes('basket')) {
  await enter('바구니 하나씩')
  const b = () => p.js('window.basket')
  await p.shot(w + '_b0')
  ok((await p.js(`document.querySelectorAll('.btray .card').length`)) === 3, '바구니: 사과 셋이 조리대 위에 낱개로 놓여 있다')
  await p.tap('.btray .card'); await p.sleep(300)
  ok((await b()).inB[0].length === 1, '바구니: 사과를 톡 누르면 빈 바구니에 들어간다')
  await drag('.btray .card', '.bk:nth-child(1)')
  ok((await b()).inB[0].length === 1 && (await b()).left.length === 2, '바구니: 벌써 하나 있는 바구니에는 더 안 들어간다 (쟁반에 그대로)')
  await drag('.btray .card', '.bk:nth-child(3)')
  ok((await b()).inB[2].length === 1, '바구니: 끌어서 다른 바구니에 넣는다')
  await p.tap('.btray .card'); await p.until('window.basket.done', 8000)
  ok((await b()).done, '바구니: 다 넣으면 끝 (함께 센다)')
  await p.sleep(3500); await p.shot(w + '_b1')
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  for (let i = 0; i < 4; i++) { await p.tap('.btray .card'); await p.sleep(250) }
  await p.until('window.basket.done', 8000)
  ok((await b()).done && (await b()).left.length === 1, '바구니 2: 바구니가 다 차고 딸기 하나가 남는다')
  await p.sleep(4500); await p.shot(w + '_b2')
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  for (let i = 0; i < 4; i++) { await p.tap('.btray .card'); await p.sleep(250) }
  await p.until('window.basket.done', 8000)
  ok((await b()).done && (await b()).inB.filter((x) => !x.length).length === 1, '바구니 3: 당근이 모자라 바구니 하나가 빈다')
  await p.sleep(4500)
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  await p.shot(w + '_b3'); console.log(JSON.stringify(await b()))
  // 색 나누기: 사과를 노란 바구니에 → 안 들어감, 빨간 바구니에 → 들어감
  await drag('.btray [aria-label="사과"]', '.bk:nth-child(2)')
  ok((await b()).inB[1].length === 0 && (await b()).left.includes('apple'), '색 나누기: 사과를 노란 바구니에 놓으면 쟁반에 그대로 (바구니가 알려 준다)')
  await p.tap('.btray [aria-label="바나나"]'); await p.sleep(300)
  ok((await b()).left.includes('banana'), '색 나누기: 톡 누르면 이름만 듣고 끌어서 넣는다')
  for (const [n, k] of [['사과', 1], ['바나나', 2], ['딸기', 1], ['옥수수', 2], ['토마토', 1], ['치즈', 2]]) await drag(`.btray [aria-label="${n}"]`, `.bk:nth-child(${k})`)
  await p.until('window.basket.done', 6000)
  ok((await b()).done && (await b()).inB[0].length === 3, '색 나누기: 빨간 것 셋·노란 것 셋으로 다 나눴다')
  await p.shot(w + '_b4')
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  for (const [n, k] of [['모자', 2], ['사과', 1], ['신발', 2], ['바나나', 1], ['양말', 2], ['쿠키', 1]]) await drag(`.btray [aria-label="${n}"]`, `.bk:nth-child(${k})`)
  await p.until('window.basket.done', 6000)
  ok((await b()).done, '쓰임 나누기: 먹는 것·입고 신는 것으로 다 나눴다')
  await p.shot(w + '_b5')
  // 기준 바꾸기(v2 E04): 먹는 것·입는 것으로 나눈 뒤, 같은 여덟 개를 다시 쏟아서 색으로 나눈다
  await p.tap('[aria-label="다음"]'); await p.sleep(900); await p.shot(w + '_b6a')
  const eat = ['아이스크림', '케이크', '쿠키', '오렌지'], wear = ['바지', '모자', '외투', '치마']
  for (const n of eat) await drag(`.btray [aria-label="${n}"]`, '.bk:nth-child(1)')
  for (const n of wear) await drag(`.btray [aria-label="${n}"]`, '.bk:nth-child(2)')
  ok((await b()).inB[0].length === 4 && (await b()).inB[1].length === 4, '기준 바꾸기: 먹는 것 넷·입는 것 넷 (바구니에 넷씩 들어간다)')
  await p.until('window.basket.ph === 1 && window.basket.left.length === 8', 8000)
  const r = await b()
  ok(r.ph === 1 && !r.done && r.inB.every((x) => !x.length), '기준 바꾸기: 다 나누면 같은 물건이 쟁반으로 돌아오고 바구니 표시가 색으로 바뀐다')
  ok(await p.js('!!document.querySelector(".bk .btag.pink") && !!document.querySelector(".bk .btag.other")'), '기준 바꾸기: 분홍 바구니·다른 색 바구니 표시')
  await p.shot(w + '_b6b')
  await drag('.btray [aria-label="쿠키"]', '.bk:nth-child(1)')
  ok((await b()).inB[0].length === 0, '기준 바꾸기: 쿠키를 분홍 바구니에 놓으면 쟁반에 그대로')
  for (const [n, k] of [['아이스크림', 1], ['쿠키', 2], ['케이크', 1], ['모자', 1], ['바지', 2], ['치마', 1], ['외투', 2], ['오렌지', 2]]) await drag(`.btray [aria-label="${n}"]`, `.bk:nth-child(${k})`)
  await p.until('window.basket.done', 6000)
  ok((await b()).done && (await b()).inB[0].length === 4, '기준 바꾸기: 색으로도 다 나눴다 (끝)')
  await p.sleep(800); await p.shot(w + '_b6c')
}

if (want.includes('shape')) {
  await enter('모양 바람 친구')
  const s = () => p.js('window.shape')
  await p.shot(w + '_s0')
  await drag('.ttray [aria-label="세모"]', '.sslot[data-i="4"]')
  ok((await s()).fill[4] === null, '바람개비: 세모를 동그라미 자리에 놓으면 들어가지 않는다')
  await p.tap('.ttray [aria-label="세모"]'); await p.sleep(300)
  ok(!!(await s()).fill[0], '바람개비: 세모를 톡 누르면 세모 자리로 간다')
  for (let i = 0; i < 3; i++) { await p.tap('.ttray [aria-label="세모"]'); await p.sleep(250) }
  await drag('.ttray [aria-label="동그라미"]', '.sslot[data-i="4"]')
  ok((await s()).full, '바람개비: 끌어서 동그라미를 가운데에 놓아 다 채웠다')
  await p.sleep(1200); await p.tap('[aria-label="바람 불기"]'); await p.sleep(900)
  ok((await s()).wind === 1, '바람개비: 바람 단추로 돌린다')
  await p.shot(w + '_s1')
  for (let lv = 1; lv < 4; lv++) {
    await p.tap('[aria-label="다음"]'); await p.sleep(900)
    for (let i = 0; i < 6 && !(await s()).full; i++) { const k = await p.js(`[...document.querySelectorAll('.ttray .card')].map(e=>e.getAttribute('aria-label'))`); for (const n of k) { await p.tap(`.ttray [aria-label="${n}"]`); await p.sleep(200) } }
    ok((await s()).full && (await s()).lv === lv, `${['', '연', '돛단배', '새'][lv]}: 조각을 다 채웠다`)
    await p.sleep(900); await p.tap('[aria-label="바람 불기"]'); await p.sleep(1200)
    if (lv === 3) await p.shot(w + '_s4')
  }
}

if (want.includes('spot')) {
  await enter('무엇이 달라졌을까')
  const s = () => p.js('window.spot')
  await p.shot(w + '_p0')
  await p.tap('[aria-label="준비"]'); await p.sleep(300)
  ok((await s()).phase === 'hide', '달라진 것: 준비를 누르면 커튼이 내려간다')
  await p.shot(w + '_p1'); await p.until('window.spot.phase==="find"', 4000)
  await p.tap('.thing:nth-child(1)'); await p.sleep(400)
  ok((await s()).phase === 'find', '달라진 것: 그대로인 공을 누르면 "아까도 있었어"만 하고 계속 찾는다')
  await p.tap('[aria-label="다시 보기"]'); await p.sleep(400)
  ok((await s()).phase === 'peek', '달라진 것: 다시 보기로 처음 모습을 본다')
  await p.until('window.spot.phase==="find"', 4000)
  await p.tap('.thing:nth-child(3)'); await p.sleep(500)
  ok((await s()).phase === 'done', '달라진 것: 바뀐 모자를 찾았다')
  await p.shot(w + '_p2')
  for (const [lv, taps] of [[1, [2]], [2, [2, 4]], [3, [2, 5]]]) {
    await p.tap('[aria-label="다음"]'); await p.sleep(900); await p.tap('[aria-label="준비"]'); await p.until('window.spot.phase==="find"', 4000)
    for (const t of taps) { await p.tap(`.thing:nth-child(${t})`); await p.sleep(400) }
    ok((await s()).phase === 'done' && (await s()).lv === lv, `달라진 것 ${lv + 1}: 다 찾았다`)
  }
  // 다시 만들기 (공·컵·책): 커튼이 걷히면 선반이 비고 물건은 쟁반에
  await p.tap('[aria-label="다음"]'); await p.sleep(900); await p.tap('[aria-label="준비"]'); await p.until('window.spot.phase==="find"', 4000)
  ok((await s()).build && (await p.js('document.querySelectorAll(".sshelf .thing.empty").length')) === 3 && (await p.js('document.querySelectorAll(".stray .card").length')) === 3, '다시 만들기: 선반이 비고 쟁반에 셋')
  await p.sleep(900); await p.shot(w + '_p3')
  await drag('.stray [aria-label="컵"]', '.sshelf .thing:nth-child(1)')
  ok((await s()).placed[0] === 'cup', '다시 만들기: 끌어서 빈자리에 놓는다')
  await p.tap('.stray [aria-label="공"]'); await p.sleep(300); await p.tap('.stray [aria-label="책"]'); await p.sleep(600)
  await p.until('window.spot.phase==="peek"', 3000)
  ok((await s()).phase === 'peek', '다시 만들기: 다르게 놓으면 처음 모습을 다시 보여 준다')
  await p.until('window.spot.phase==="find"', 5000); await p.sleep(300)
  const r = await s()
  ok(r.placed[2] === 'book' && r.placed[0] === null && r.placed[1] === null, '다시 만들기: 맞은 책은 그대로, 다른 자리의 컵·공만 쟁반으로')
  await drag('.stray [aria-label="공"]', '.sshelf .thing:nth-child(1)')
  await drag('.stray [aria-label="컵"]', '.sshelf .thing:nth-child(2)')
  await p.until('window.spot.phase==="done"', 3000)
  ok((await s()).phase === 'done', '다시 만들기: 아까처럼 다 놓았다')
  await p.sleep(500); await p.shot(w + '_p4')
}

if (want.includes('post')) {
  await enter('우체부의 지도')
  const s = () => p.js('window.post')
  await p.shot(w + '_m0')
  const road = (i) => `.pgrid > :nth-child(${i + 1})`
  await p.tap(road(4)); await p.until('window.post.done', 8000)
  ok((await s()).done, '지도 1: 가운데 길을 한 번 돌리니 집까지 이어지고 편지가 간다')
  await p.shot(w + '_m1')
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  for (const [i, n] of [[0, 2], [3, 1], [6, 2], [7, 1]]) for (let k = 0; k < n; k++) { await p.tap(road(i)); await p.sleep(300) }
  await p.until('window.post.done', 8000)
  ok((await s()).done, '지도 2: 굽은 길을 이어 아래 집까지 간다')
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  await p.tap(road(4)); await p.sleep(300)
  ok((await s()).seen >= 1 && !(await s()).done, '지도 3: 이어진 만큼 반짝인다')
  for (const [i, n] of [[5, 1], [9, 2], [11, 1]]) for (let k = 0; k < n; k++) { await p.tap(road(i)); await p.sleep(300) }
  await p.until('window.post.done', 8000)
  ok((await s()).done, '지도 3: 나무를 비켜 집까지 갔다')
  await p.shot(w + '_m3')
}
if (want.includes('clue')) {
  // 앞 놀이가 열려 있으면 뒤로 가서 놀이 고르기 카드를 센다
  if (await p.js('!document.querySelector(".tmenu")')) { await p.tap('[aria-label="뒤로"]'); await p.until('!!document.querySelector(".tmenu")', 5000) }
  await p.shot(w + '_menu6')
  ok(await p.js('document.querySelectorAll(".tmenu .tcard").length') === 7, '생각 놀이터: 카드 일곱 (네 칸 두 줄)')
  await enter('별이 사라진 방'); await p.sleep(400)
  const c = () => p.js('window.clue')
  await p.tap('[aria-label="상자"]'); await p.sleep(400)
  ok(!(await c()).got, '단서 1(둥글어): 상자는 네모나다고만 말한다')
  await p.tap('[aria-label="단추"]'); await p.sleep(500)
  ok((await c()).got === 'button', '단서 1: 둥근 단추도 정답 (공·구슬·접시도 된다)')
  await p.tap('[aria-label="다음"]'); await p.sleep(400); await p.tap('[aria-label="작은 블록"]'); await p.sleep(500)
  ok((await c()).got === 'block', '단서 2(빨개): 작은 블록')
  await p.tap('[aria-label="다음"]'); await p.sleep(400)
  await p.tap('[aria-label="공"]'); await p.sleep(400); await p.tap('[aria-label="큰 접시"]'); await p.sleep(400)
  ok((await c()).help === 'size' && !(await c()).got, '단서 3(작고 둥글어): 두 번 다르면 작은 것들을 반짝여 돕는다')
  await p.shot(w + '_clue')
  await p.tap('[aria-label="구슬"]'); await p.sleep(500)
  await p.tap('[aria-label="다음"]'); await p.sleep(400); await p.tap('[aria-label="상자"]'); await p.sleep(500)
  await p.tap('[aria-label="다음"]'); await p.sleep(400); await p.tap('[aria-label="작은 세모"]'); await p.sleep(500)
  ok((await c()).got === 'cone', '단서 5(작고 파래): 작은 세모')
  await p.tap('[aria-label="다음"]'); await p.sleep(800)
  ok((await c()).done && (await c()).book.length === 5, '별님이 돌아오고 탐정 수첩에 다섯이 모였다')
  await p.shot(w + '_clue2')
}
if (want.includes('size')) {
  await enter('키 순서 계단')
  const z = () => p.js('window.size')
  const slot = (i) => `.zslot[data-i="${i}"]`
  await p.shot(w + '_z0')
  await p.tap('.ztray [aria-label="세 칸 탑"]'); await p.sleep(400)
  ok(JSON.stringify((await z()).put) === '[null,null,3]', '계단 1: 세 칸 탑을 누르면 그림자가 맞는 자리로 간다')
  await drag('.ztray [aria-label="한 칸 탑"]', slot(1))
  ok(JSON.stringify((await z()).put) === '[null,null,3]', '계단 1: 키가 다른 그림자 자리에는 안 들어간다 (쟁반에 그대로)')
  await drag('.ztray [aria-label="한 칸 탑"]', slot(0))
  ok((await z()).put[0] === 1, '계단 1: 끌어서 맞는 자리에 놓는다')
  await p.tap('.ztray [aria-label="두 칸 탑"]')
  await p.until('window.size.done', 8000)
  ok((await z()).done && (await z()).hop === 2, '계단 1: 다 세우면 토끼가 꼭대기까지 올라간다')
  await p.sleep(600); await p.shot(w + '_z1')
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  for (const n of ['한', '두', '세', '네']) { await p.tap(`.ztray [aria-label="${n} 칸 탑"]`); await p.sleep(300) }
  await p.until('window.size.done', 8000)
  ok((await z()).done, '계단 2: 넷도 다 세웠다')
  await p.tap('[aria-label="다음"]'); await p.sleep(900)
  ok(!(await z()).ghost && (await p.js('document.querySelectorAll(".zslot rect[stroke-dasharray]").length')) === 0, '계단 3: 그림자가 없다')
  for (const n of ['네', '한', '세', '두']) { await p.tap(`.ztray [aria-label="${n} 칸 탑"]`); await p.sleep(300) }
  await p.until('window.size.busy', 3000); await p.sleep(1200); await p.shot(w + '_z2')
  await p.until('!window.size.busy', 6000)
  ok(!(await z()).done && JSON.stringify((await z()).put) === '[4,1,3,2]', '계단 3: 내려가는 곳이 있으면 토끼가 멈추고 탑은 그대로')
  for (let i = 0; i < 4; i++) { await p.tap(slot(i)); await p.sleep(250) }
  ok((await z()).put.every((x) => x === null), '계단 3: 놓은 탑을 누르면 쟁반으로 돌아간다')
  for (const n of ['한', '두', '세', '네']) { await p.tap(`.ztray [aria-label="${n} 칸 탑"]`); await p.sleep(300) }
  await p.until('window.size.done', 8000)
  ok((await z()).done, '계단 3: 작은 것부터 다시 세우니 꼭대기까지')
  await p.sleep(600); await p.shot(w + '_z3')
}
await p.close()
