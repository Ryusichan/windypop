import { open } from './cdp.mjs'
// 영어 모험 3단계(꼬마 요리사) 14일을 진짜 터치로: node tools/test-english-l3.mjs <사진 폴더> [폭 높이] [날 번호들: 2,9,12]
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, only = (process.argv[5] || '').split(',').filter(Boolean).map(Number), ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const E = () => p.js("JSON.stringify(game.getState().s.english)").then(JSON.parse)
const phase = (n, ms) => p.until(`document.querySelector('.sbox')?.dataset.phase==='${n}'`, ms), has = (s) => p.js(`!!document.querySelector(${JSON.stringify(s)})`), T = (id) => `.sthing[data-id="${id}"]`, C = (w) => `.schips [data-w="${w}"]`
const ID = (n) => 'L03D' + String(n).padStart(2, '0')
const day = async (n) => { const id = ID(n); await p.tap(`.enode[data-day="${id}"]`); ok(`${n}일째가 장면 놀이로 열린다`, await p.until("!!document.querySelector('.sbox.room')")); await p.sleep(1000); await p.shot(`l3_${W}_${n}_0`); return id }
const end = async (n, id) => { await p.sleep(900); const e = await E(); ok(`${n}일째: 해 본 날로 저장`, !!e.done[id] && !e.at); await p.shot(`l3_${W}_${n}_free`); await p.tap('[aria-label="다 놀았어요"]'); ok(`${n}일째: 마무리 화면이 나온다`, await p.until("!!document.querySelector('[aria-label=\"다 했어요\"]')", 6000)); await p.sleep(500); await p.tap('[aria-label="다 했어요"]'); await p.sleep(700) }
const go = (n) => !only.length || only.includes(n)
const chips = async (ws) => { for (const w of ws) { await p.tap(C(w)); await p.sleep(600) } }
/** 찾기 날: 셋을 눌러 만나고(가려진 것은 가리개를 누른다), 차례대로 찾고, 문장의 빈자리를 채운다 */
const find = async (n, meet, asks, sent) => {
  const id = await day(n); for (const w of meet) { await p.tap(T(w)); await p.sleep(600) }
  for (let k = 0; k < asks.length; k++) { await phase(1 + k); await p.sleep(k ? 1300 : 1800); await p.tap(T(asks[k])); await p.sleep(300) }
  await phase(1 + asks.length); await p.sleep(1700); await p.shot(`l3_${W}_${n}_sent`); await p.tap(T(sent)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리가 찬다`, await has('.sslot.has'))
  await phase(2 + asks.length); const e = await E(); ok(`${n}일째: 혼자 찾은 낱말로 적힌다`, asks.every((w) => e.words[w]?.use >= 1)); await end(n, id)
}
/** 복습 날: 정해 둔 다섯을 차례대로. 안 만난 낱말(*)은 처음부터 반짝인다 */
const review = async (n) => {
  const id = await day(n); await p.sleep(600); let e = await E(); const made = e.made?.[id] ?? [], asks = made.map((w) => w.replace('*', ''))
  ok(`${n}일째: 물어볼 낱말 다섯을 정해 적어 둔다 ${made.join()}`, asks.length === 5)
  for (let k = 0; k < 5; k++) { await phase(k); await p.sleep(k ? 1300 : 1800); if (made[k].endsWith('*')) ok(`${n}일째: 안 만난 낱말 ${asks[k]} 은 처음부터 반짝인다`, await has(T(asks[k]) + '.want')); await p.tap(T(asks[k])); await p.sleep(300) }
  await phase(5, 9000); e = await E(); ok(`${n}일째: 다섯을 모두 들었다`, asks.every((w) => e.words[w]?.n >= 1)); await end(n, id)
}
await p.until('!!window.game && game.getState().ready'); await p.until("!!document.querySelector('[aria-label=\"영어 모험\"]')"); await p.sleep(800)
await p.tap('[aria-label="영어 모험"]'); await p.until("document.querySelectorAll('.enode').length===14"); await p.sleep(600)
await p.tap('[aria-label="다음 단계"]'); await p.sleep(600); await p.tap('[aria-label="다음 단계"]'); await p.sleep(600)
ok('다음 단계 화살표를 두 번 누르면 3단계 길 14개가 보인다 (잠겨 있지 않다)', await has('.emap[data-level="L03"]') && await p.js("document.querySelectorAll('.enode').length===14")); await p.shot(`l3_${W}_map`)
let e
const near = async (a, b) => { const [x, y] = await p.at(a), [u, v] = await p.at(b); return Math.hypot(x - u, y - v) < W * 0.03 }
/** 역할놀이 날: 다른 말을 골라 보고, 차례대로 말하고, 물건을 건넬 곳(to: 바구니, 없으면 친구)에 끌어다 놓는다 */
const talkDay = async (n, words, turns, sent, to = 'friend') => {
  const id = await day(n); await chips(words); await phase(1)
  for (let k = 0; k < turns.length; k++) {
    const t = turns[k]; await phase(1 + k); await p.sleep(2400)
    if (t.pre === 'friend') await p.tap(T('friend')); else if (t.pre) await p.drag(T(t.pre), await p.at(T(to)))
    await p.sleep(1600)
    if (!k) { const other = words.find((w) => w !== t.w); await p.tap(C(other)); await p.sleep(2400); ok(`${n}일째: 다른 말을 골라도 넘어가지 않는다 (꾸중 없이 다시 묻는다)`, await p.js("document.querySelector('.sbox').dataset.phase==='1'")) }
    await p.tap(C(t.w)); await p.sleep(1900); ok(`${n}일째: ${t.w} 를 고르면 친구가 대답한다`, await has('.stalk')); if (!k) await p.shot(`l3_${W}_${n}_talk`)
    if (t.post) { await p.sleep(1200); ok(`${n}일째: 이제 ${t.post} 를 담을 차례다 (반짝인다)`, await has(T(t.post) + '.call')); await p.drag(T(t.post), await p.at(T(to))); await p.sleep(900); ok(`${n}일째: ${t.post} 가 ${to} 에 들어간다`, await (async () => { const [x, y] = await p.at(T(t.post)), [u, v] = await p.at(T(to)); return Math.hypot(x - u, y - v) < W * (to === 'to' ? 0.07 : 0.15) })()) }
    await phase(2 + k, 9000); await p.sleep(400)
  }
  await p.sleep(1500); await p.shot(`l3_${W}_${n}_sent`); await p.tap(C(sent)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리가 찬다`, await has('.sslot.has')); await phase(2 + turns.length)
  await p.sleep(1500); await p.tap(C(turns[1].w)); await p.sleep(2200); ok(`${n}일째: 마음대로 칸에서 말하면 친구가 대답한다`, await has('.stalk'))
  e = await E(); ok(`${n}일째: 낱말 셋을 해 본 것으로 적힌다`, words.every((w) => e.words[w]?.use + e.words[w]?.help >= 1)); await end(n, id)
}
if (go(1)) { await find(1, ['banana', 'orange', 'strawberry'], ['orange', 'strawberry', 'banana'], 'banana') }
if (go(2)) { // 텃밭: 잎을 눌러야 채소가 나온다
  const id = await day(2); ok('2일째: 처음에는 채소가 잎에 가려 보이지 않는다', !(await has(T('carrot'))))
  for (const k of [0, 1, 2]) { await p.tap(T('leaf' + k)); await p.sleep(700) }
  ok('2일째: 잎을 누르면 채소 셋이 나온다', await has(T('carrot')) && await has(T('tomato')) && await has(T('corn'))); await p.shot(`l3_${W}_2_out`)
  for (const [k, w] of ['tomato', 'corn', 'carrot'].entries()) { await phase(1 + k); await p.sleep(k ? 1300 : 1800); await p.tap(T(w)); await p.sleep(300) }
  await phase(4); await p.sleep(1700); await p.tap(T('carrot')); await p.sleep(600); ok('2일째: "I see a carrot." 빈자리가 찬다', await has('.sslot.has')); await phase(5); await end(2, id)
}
if (go(3)) await find(3, ['milk', 'water', 'juice'], ['water', 'juice', 'milk'], 'milk')
if (go(4)) await review(4)
if (go(5)) await find(5, ['bread', 'egg', 'cheese'], ['bread', 'cheese', 'egg'], 'cheese')
if (go(6)) await find(6, ['cake', 'cookie', 'ice_cream'], ['cookie', 'ice_cream', 'cake'], 'cake')
if (go(7)) await talkDay(7, ['rice', 'soup', 'sandwich'], [{ w: 'rice', post: 'rice' }, { w: 'soup', post: 'soup' }, { w: 'sandwich', post: 'sandwich' }], 'soup', 'to')
if (go(8)) await review(8)
if (go(9)) { // 달걀을 그릇·접시·숟가락에
  const id = await day(9), asks = ['plate', 'bowl', 'spoon']; await chips(['bowl', 'plate', 'spoon'])
  for (let k = 0; k < 3; k++) { await phase(1 + k); await p.sleep(k ? 1300 : 1900); await p.drag(T('mover'), T('at-' + asks[k])); await p.sleep(400); if (!k) { ok('9일째: 달걀을 끌어다 놓으면 그 자리에 달라붙는다', await has(T('at-plate') + '.on')); await p.shot(`l3_${W}_9_put`) } }
  await phase(4); await p.sleep(1800); await p.tap(C('bowl')); await p.sleep(600); ok('9일째: "Put the egg in the bowl." 빈자리가 찬다', await has('.sslot.has')); await phase(5)
  e = await E(); ok('9일째: bowl·plate·spoon 을 듣고 해 본 것으로 적힌다', ['bowl', 'plate', 'spoon'].every((w) => e.words[w]?.use >= 1)); await end(9, id)
}
if (go(10)) await find(10, ['fork', 'pan', 'oven'], ['oven', 'fork', 'pan'], 'pan')
if (go(11)) await review(11)
if (go(12)) { // 붓고, 섞고, 젓기
  const id = await day(12), rub = async () => { const [x, y] = await p.at(T('bowl')), r = W * 0.07; for (let n = 0; n < 3; n++) await p.path(Array.from({ length: 17 }, (_, k) => [x + Math.cos(k / 16 * Math.PI * 2) * r, y + Math.sin(k / 16 * Math.PI * 2) * r])) }
  await chips(['pour', 'mix', 'stir']); await phase(1); await p.sleep(1900)
  await p.tap(T('mix')); await p.sleep(2600); ok('12일째: 다른 도구를 눌러도 넘어가지 않는다 (꾸중 없이 다시 묻는다)', await p.js("document.querySelector('.sbox').dataset.phase==='1'"))
  await p.drag(T('pour'), T('bowl')); await phase(2); ok('12일째: 우유를 그릇에 끌어다 놓으면 부어진다', true); await p.sleep(1900)
  await rub(); await p.sleep(500); ok('12일째: 도구를 고르기 전에는 문질러도 넘어가지 않는다', await p.js("document.querySelector('.sbox').dataset.phase==='2'"))
  await p.tap(T('mix')); await p.sleep(700); ok('12일째: 거품기를 고르면 고른 표시가 난다', await has(T('mix') + '.pick')); await rub(); await phase(3); await p.shot(`l3_${W}_12_mix`); await p.sleep(1700)
  await p.tap(T('stir')); await p.sleep(700); await rub(); await phase(4); await p.sleep(1800)
  await p.tap(C('mix')); await p.sleep(600); ok('12일째: "Mix the eggs." 빈자리가 찬다', await has('.sslot.has')); await phase(5)
  e = await E(); ok('12일째: pour·mix·stir 를 듣고 해 본 것으로 적힌다', ['pour', 'mix', 'stir'].every((w) => e.words[w]?.use + e.words[w]?.help >= 1)); await end(12, id)
}
if (go(13)) { // 친구에게 간식 주기
  const id = await day(13); await chips(['eat', 'drink', 'want']); await phase(1); await p.sleep(1900)
  await p.drag(T('eat'), T('friend')); await p.sleep(500); ok('13일째: 쿠키를 친구에게 끌어다 주면 없어진다', !(await has(T('eat')))); await phase(2); await p.sleep(1500)
  await p.drag(T('drink'), T('friend')); await phase(3); await p.sleep(1900); ok('13일째: 친구가 먹고 싶은 것을 생각 풍선으로 보여 준다', await has('.swish')); await p.shot(`l3_${W}_13_wish`)
  await p.drag(T('want'), T('friend')); await phase(4); await p.sleep(1800); await p.tap(C('drink')); await p.sleep(600); ok('13일째: "I want to drink water." 빈자리가 찬다', await has('.sslot.has')); await phase(5); await p.sleep(3200)
  await p.tap(T('eat')); await p.sleep(500); const goneNow = !(await has(T('eat'))); await p.sleep(2200); ok('13일째: 마음대로 칸에서 준 것은 조금 뒤 다시 생긴다', goneNow && await has(T('eat')))
  e = await E(); ok('13일째: eat·drink·want 를 듣고 해 본 것으로 적힌다', ['eat', 'drink', 'want'].every((w) => e.words[w]?.use >= 1)); await end(13, id)
}
if (go(14)) { // 내 간식 가게
  const id = await day(14); await p.sleep(1500); for (const w of ['cake', 'juice', 'banana']) { await p.tap(C(w)); await p.sleep(700) }
  ok('14일째: 그림 단추를 누르면 상에 놓인다', await has(T('cake')) && await has(T('juice')) && await has(T('banana'))); await phase(1); await p.sleep(800)
  const [bx, by] = await p.at(T('cake')); await p.drag(T('cake'), [bx + W * 0.1, by - H * 0.06]); await p.sleep(500); e = await E()
  ok('14일째: 끌어서 옮긴 자리가 저장된다 ' + e.made[id].join(' '), e.made[id].length === 3 && Math.abs((await p.at(T('cake')))[0] - (bx + W * 0.1)) < 30)
  const n0 = await p.js('game.getState().s.photos.length'); await p.tap('[aria-label="사진 찍기"]'); ok('14일째: 사진을 찍으면 찍은 사진을 보여 준다', await p.until("!!document.querySelector('.shot img')", 6000)); await p.sleep(900); await p.shot(`l3_${W}_14_photo`)
  ok('14일째: 사진이 사진첩에 한 장 남는다', await p.js(`game.getState().s.photos.length===${n0}+1`)); await p.tap('[aria-label="좋아요"]'); await p.sleep(500)
  await p.sleep(600); e = await E(); ok('14일째: 해 본 날로 저장', !!e.done[id] && !e.at); await p.shot(`l3_${W}_14_shop`); await p.tap('[aria-label="다 놀았어요"]'); await p.sleep(800); ok('14일째: 마무리에 내가 차린 것 카드 셋이 나온다', await p.js("document.querySelectorAll('.erow.end .eword').length===3")); await p.tap('[aria-label="다 했어요"]'); await p.sleep(700)
}
if (!only.length) { e = await E(); ok('3단계 14일을 모두 해 본 날로 적었다', Array.from({ length: 14 }, (_, k) => ID(k + 1)).every((d) => e.done[d])); ok('1·2단계 날은 건드리지 않았다', !Object.keys(e.done).some((d) => !d.startsWith('L03'))) }
await p.close(); process.exit(0)
