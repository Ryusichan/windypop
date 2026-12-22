import { open } from './cdp.mjs'
// 영어 모험 2·4~11·13일째 장면 놀이를 진짜 터치로: node tools/test-english-days.mjs <사진 폴더> [폭 높이] [날 번호들: 2,6,13]
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, only = (process.argv[5] || '').split(',').filter(Boolean).map(Number), ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const E = () => p.js("JSON.stringify(game.getState().s.english)").then(JSON.parse)
const phase = (n, ms) => p.until(`document.querySelector('.sbox')?.dataset.phase==='${n}'`, ms), has = (s) => p.js(`!!document.querySelector(${JSON.stringify(s)})`), T = (id) => `.sthing[data-id="${id}"]`, C = (w) => `.schips [data-w="${w}"]`
const rub = async (id) => { const c = await p.at(T(id)), w = await p.js(`document.querySelector('${T(id)}').getBoundingClientRect().width`); await p.rub(c, w * 0.35, w * 0.3, 6, 12) }
const day = async (n, cls) => { const id = 'L01D' + String(n).padStart(2, '0'); await p.tap(`.enode[data-day="${id}"]`); ok(`${n}일째가 장면 놀이로 열린다`, await p.until(`!!document.querySelector('.sbox.${cls}')`)); await p.sleep(1000); await p.shot(`d${W}_${n}_0`); return id }
const end = async (n, id) => { await p.sleep(900); const e = await E(); ok(`${n}일째: 해 본 날로 저장`, !!e.done[id] && !e.at); await p.shot(`d${W}_${n}_free`); await p.tap('[aria-label="다 놀았어요"]'); await p.sleep(700); await p.tap('[aria-label="다 했어요"]'); await p.sleep(700) }
const go = (n) => !only.length || only.includes(n)
await p.until('!!window.game && game.getState().ready'); await p.until("!!document.querySelector('[aria-label=\"영어 모험\"]')"); await p.sleep(800)
await p.tap('[aria-label="영어 모험"]'); await p.until("document.querySelectorAll('.enode').length===14"); await p.sleep(600)
let e

if (go(2)) { // 숲속 동물 찾기
  const id = await day(2, 'picnic')
  for (const c of ['hut', 'bush', 'tree']) { await p.tap(T(c)); await p.sleep(600) }
  ok('2일째: 숨은 곳을 누르면 동물 셋이 나온다', await has(T('dog')) && await has(T('rabbit')) && await has(T('bird'))); await phase(1); await p.sleep(1600); await p.shot(`d${W}_2_ask`)
  await p.tap(T('dog')); await p.sleep(700); await p.tap(T('dog')); await p.sleep(700); ok('2일째: "Find the rabbit." 에 다른 친구를 두 번 누르면 토끼가 반짝인다', await has(T('rabbit') + '.want'))
  await p.tap(T('rabbit')); await phase(2); await p.sleep(1300); await p.tap(T('bird')); await phase(3); await p.sleep(1300); await p.tap(T('dog')); await phase(4); await p.sleep(1600)
  e = await E(); ok('2일째: 함께 찾은 것과 혼자 찾은 것이 따로 적힌다', e.words.rabbit.help === 1 && e.words.bird.use === 1 && e.words.dog.use === 1)
  await p.tap(T('dog')); await p.sleep(600); ok('2일째: "I see a dog." 빈자리가 찬다', await has('.sslot.has')); await p.shot(`d${W}_2_sent`); await phase(5); await p.sleep(3500)
  // 마음대로 칸: 숨는 곳에 끌어다 놓으면 숨고, 그곳을 누르면 다시 나온다 (한 번에 한 친구만)
  await p.drag(T('dog'), T('hut')); await p.sleep(600); ok('2일째: 강아지를 집에 끌어다 놓으면 숨는다', !(await has(T('dog'))) && await has(T('hut') + '.sway')); await p.shot(`d${W}_2_hide`)
  await p.drag(T('rabbit'), T('bush')); await p.sleep(600); ok('2일째: 토끼를 숨기면 강아지는 돌아온다', !(await has(T('rabbit'))) && await has(T('dog')))
  await p.tap(T('bush')); await p.sleep(700); ok('2일째: 풀숲을 누르면 토끼가 다시 나온다', await has(T('rabbit'))); await end(2, id)
}
if (go(4)) { // 복습: 소풍 준비
  const e0 = await E(), id = await day(4, 'picnic'); await p.sleep(600); e = await E(); const made = e.made?.[id] ?? [], asks = made.map((w) => w.replace('*', ''))
  ok('4일째: 물어볼 낱말 다섯을 정해 적어 둔다 ' + made.join(), asks.length === 5)
  ok('4일째: 만난 적 있는 낱말을 먼저 묻고, 안 만난 낱말(*)은 시범으로 돌린다', made.every((w) => w.endsWith('*') === !(e0.words[w.replace('*', '')]?.n > 0)))
  ok('4일째: 묻는 다섯 가지만 장면에 나와 있다', await p.js("document.querySelectorAll('.sthing').length===5"))
  for (let k = 0; k < 5; k++) { await phase(k); await p.sleep(k ? 1300 : 1800); if (made[k].endsWith('*')) ok(`4일째: 안 만난 낱말 ${asks[k]} 은 처음부터 반짝인다`, await has(T(asks[k]) + '.want')); await p.tap(T(asks[k])); await p.sleep(300) }
  await phase(5, 9000); e = await E(); ok('4일째: 만난 낱말은 혼자 찾은 것으로, 시범은 들은 것으로만 적힌다', made.every((w) => (w.endsWith('*') ? e.words[w.replace('*', '')].n >= 1 && !e.words[w.replace('*', '')].use : e.words[w].use >= 1))); await end(4, id)
}
if (go(5)) { // 파티 옷 칠하기
  const id = await day(5, 'dye'), col = (x) => p.js(`document.querySelector('${T(x)} svg').dataset.c`)
  for (const c of ['green', 'pink', 'white']) { await p.tap(T(c)); await p.sleep(500) }
  await phase(1); await p.sleep(1500); await p.tap(T('pink')); await p.sleep(400); await rub('dress'); await p.sleep(400); ok('5일째: 분홍 물감으로 문질러 드레스를 칠한다', await col('dress') === 'pink')
  await phase(2); await p.sleep(1300); await p.tap(T('white')); await p.sleep(400); await rub('bow'); await phase(3); await p.sleep(1300); await p.tap(T('green')); await p.sleep(400); await rub('flower'); await p.sleep(400)
  ok('5일째: 리본은 하양, 꽃은 초록', await col('bow') === 'white' && await col('flower') === 'green'); await p.shot(`d${W}_5_paint`)
  await phase(4); await p.sleep(1600); await p.tap(T('dress')); await p.sleep(600); ok('5일째: "It\'s pink." 분홍 드레스를 누르면 빈자리가 찬다', await has('.sslot.has')); await phase(5); await p.sleep(3200)
  ok('5일째: 친구가 내가 칠한 분홍 드레스를 입고 나온다', await has('.sdoll[data-c="pink"] .swear')); await p.tap(T('green')); await p.sleep(400); await rub('dress'); await p.sleep(700); ok('5일째: 드레스를 초록으로 다시 칠하면 친구 옷도 초록이 된다', await has('.sdoll[data-c="green"] .swear')); await p.shot(`d${W}_5_doll`); await end(5, id)
}
const count = async (n, cls, chips, orders, sentence) => {
  const id = await day(n, cls)
  if (chips) { for (const w of chips) { await p.tap(C(w)); await p.sleep(600) } }
  const m = chips ? 1 : 0
  for (let k = 0; k < orders.length; k++) {
    await phase(m + k); await p.sleep(k ? 1500 : 2000)
    if (n === 6 && k === 1) { // 하나 더 담고 종을 친다 → 꾸중 없이 자리를 알려 준다
      await p.tap(T('i0')); await p.sleep(450); await p.tap(T('i1')); await p.sleep(450); await p.tap(T('bell')); await p.sleep(700)
      ok('6일째: 하나 더 담고 종을 치면 넘어가지 않고 담을 자리를 알려 준다', await p.js("document.querySelector('.sbox').dataset.phase==='2' && document.querySelectorAll('.sghost').length===1")); await p.shot(`d${W}_6_ghost`)
      await p.tap(T('i1')); await p.sleep(450); await p.tap(T('bell')); await p.sleep(400); continue
    }
    for (const i of orders[k]) { await p.tap(T('i' + i)); await p.sleep(450) }
    if (k === 0) { ok(`${n}일째: 누른 것이 접시에 올라간다`, await p.js(`document.querySelectorAll('.sthing.on').length===${orders[k].length}`)); ok(`${n}일째: 딱 맞게 담으면 종이 반짝인다`, await has(T('bell') + '.call')); if (n === 6) ok('6일째: 손님이 와 있다', await has(T('guest'))); await p.shot(`d${W}_${n}_plate`) }
    await p.tap(T('bell')); await p.sleep(400)
  }
  if (sentence) { await phase(m + orders.length); await p.sleep(1800); await p.tap(C(sentence)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리에 수가 들어간다`, await has('.sslot.has')); await p.shot(`d${W}_${n}_sent`) }
  await phase(m + orders.length + (sentence ? 1 : 0)); return id
}
if (go(6)) { const id = await count(6, 'count', ['one', 'two', 'three'], [[0, 1], [0], [0, 1, 2]], 'three'); e = await E(); ok('6일째: 혼자 센 수와 함께 센 수가 따로 적힌다', e.words.two.use === 1 && e.words.one.help === 1 && e.words.three.solo >= 1); await end(6, id) }
if (go(7)) { const id = await count(7, 'count', ['four', 'five', 'six'], [[0, 1, 2, 3, 4], [0, 1, 2, 3], [0, 1, 2, 3, 4, 5]], 'four'); e = await E(); ok('7일째: 넷·다섯·여섯을 혼자 세었다', e.words.five.use === 1 && e.words.four.use >= 1 && e.words.six.use === 1); await end(7, id) }
if (go(8)) { const e0 = await E(), knew = ['green', 'pink', 'white', 'two', 'three', 'four'].every((w) => e0.words[w]?.n > 0), id = await count(8, 'count', null, [[0, 1], [4, 5, 6, 7], [8, 9, 10]], null); e = await E()
  ok(knew ? '8일째: 색과 수가 함께 적힌다 (혼자)' : '8일째: 안 만난 색·수는 시범이라 들은 것으로만 적힌다', ['green', 'pink', 'white'].every((w) => (knew ? e.words[w].use >= 1 : e.words[w].n >= 1 && !e.words[w].use)))
  ok('8일째: 다 만든 장식 아홉 개가 걸려 있다', await p.js("document.querySelectorAll('.sthing.hung').length===9")); await end(8, id) }
const find3 = async (n, cls, things, asks, sent) => {
  const id = await day(n, cls)
  for (const t of things) { await p.tap(T(t)); await p.sleep(600) }
  for (let k = 0; k < asks.length; k++) { await phase(1 + k); await p.sleep(k ? 1400 : 1900); await p.tap(T(asks[k])); await p.sleep(300) }
  await phase(1 + asks.length); await p.sleep(1900); await p.shot(`d${W}_${n}_sent0`); await p.tap(T(sent)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리가 찬다`, await has('.sslot.has')); await phase(2 + asks.length); return id
}
if (go(9)) { const id = await find3(9, 'room', ['book', 'cup', 'bag'], ['book', 'cup', 'bag'], 'book'); e = await E(); ok('9일째: 책·컵·가방을 혼자 찾았다', e.words.book.use >= 1 && e.words.cup.use === 1 && e.words.bag.use === 1); await end(9, id) }
if (go(10)) { const id = await find3(10, 'room', ['hat', 'dress', 'shoe'], ['dress', 'hat', 'shoe'], 'dress'); e = await E(); ok('10일째: 모자·신발·드레스를 혼자 찾았다', e.words.hat.use === 1 && e.words.shoe.use === 1 && e.words.dress.use >= 1); await end(10, id) }
if (go(11)) {
  const id = await day(11, 'room'); await p.sleep(600); e = await E(); const asks = (e.made?.[id] ?? []).map((w) => w.replace('*', ''))
  for (let k = 0; k < 5; k++) { await phase(k); await p.sleep(k ? 1400 : 1900); await p.tap(T(asks[k])); await p.sleep(300) }
  await phase(5, 9000); ok('11일째: 다섯 낱말 복습 ' + asks.join(), asks.length === 5); await end(11, id)
}
if (go(13)) {
  const id = await day(13, 'gate')
  for (const w of ['hello', 'thank_you', 'bye']) { await p.tap(C(w)); await p.sleep(600) }
  await phase(1); await p.sleep(2200); await p.tap(C('bye')); await p.sleep(700); ok('13일째: "Hello!" 에 다른 말을 눌러도 그대로 (꾸중 없음)', await p.js("document.querySelector('.sbox').dataset.phase==='1'"))
  await p.tap(C('hello')); await phase(2); await p.sleep(1900); await p.shot(`d${W}_13_gift`); ok('13일째: 친구가 선물을 들고 있다', await has(T('gift')))
  await p.tap(T('friend')); await p.sleep(900); ok('13일째: 친구를 누르면 선물을 받아 의자에 놓는다', await p.js(`!document.querySelector('${T('gift')}').classList.contains('hid')`)); await p.shot(`d${W}_13_given`)
  await p.tap(C('thank_you')); await phase(3, 9000); await p.sleep(1900); await p.tap(C('bye')); await phase(4)
  e = await E(); ok('13일째: 인사 셋이 적힌다 (한 번 다르게 골라도 반짝임 없이 찾았으면 혼자)', e.words.hello.use === 1 && e.words.thank_you.use === 1 && e.words.bye.use === 1); await end(13, id)
}
if (!only.length) ok('열네 날 가운데 열 날이 채워졌다', await p.js("document.querySelectorAll('.enode.done').length===10"))
console.log(JSON.stringify(p.errors ?? [])); await p.close(); process.exit(0)
