import { open } from './cdp.mjs'
// 영어 모험 9단계(영어로 떠나는 모험) 14일을 진짜 터치로: node tools/test-english-l9.mjs <사진 폴더> [폭 높이] [날 번호들: 2,9,14]
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, only = (process.argv[5] || '').split(',').filter(Boolean).map(Number), ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const E = () => p.js("JSON.stringify(game.getState().s.english)").then(JSON.parse)
const phase = (n, ms) => p.until(`document.querySelector('.sbox')?.dataset.phase==='${n}'`, ms), has = (s) => p.js(`!!document.querySelector(${JSON.stringify(s)})`), T = (id) => `.sthing[data-id="${id}"]`, C = (w) => `.schips [data-w="${w}"]`
const ID = (n) => 'L09D' + String(n).padStart(2, '0')
const day = async (n) => { const id = ID(n); await p.tap(`.enode[data-day="${id}"]`); ok(`${n}일째가 장면 놀이로 열린다`, await p.until("!!document.querySelector('.sbox.room')")); await p.sleep(1000); await p.shot(`l9_${W}_${n}_0`); return id }
const end = async (n, id) => { await p.sleep(900); const e = await E(); ok(`${n}일째: 해 본 날로 저장`, !!e.done[id] && !e.at); await p.shot(`l9_${W}_${n}_free`); await p.tap('[aria-label="다 놀았어요"]'); ok(`${n}일째: 마무리 화면이 나온다`, await p.until("!!document.querySelector('[aria-label=\"다 했어요\"]')", 6000)); await p.sleep(500); await p.tap('[aria-label="다 했어요"]'); await p.sleep(700) }
const go = (n) => !only.length || only.includes(n)
const chips = async (ws) => { for (const w of ws) { await p.tap(C(w)); await p.sleep(600) } }
/** 찾기 날: 셋을 눌러 만나고(가려진 것은 가리개를 누른다), 차례대로 찾고, 문장의 빈자리를 채운다 */
const find = async (n, meet, asks, sent) => {
  const id = await day(n); for (const w of meet) { await p.tap(T(w)); await p.sleep(600) }
  for (let k = 0; k < asks.length; k++) { await phase(1 + k); await p.sleep(k ? 1300 : 1800); await p.tap(T(asks[k])); await p.sleep(300) }
  await phase(1 + asks.length); await p.sleep(1700); await p.shot(`l9_${W}_${n}_sent`); await p.tap(T(sent)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리가 찬다`, await has('.sslot.has'))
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
for (let k = 0; k < 8; k++) { await p.tap('[aria-label="다음 단계"]'); await p.sleep(600) }
ok('다음 단계 화살표를 8번 누르면 9단계 길 14개가 보인다 (잠겨 있지 않다)', await has('.emap[data-level="L09"]') && await p.js("document.querySelectorAll('.enode').length===14")); await p.shot(`l9_${W}_map`)
let e
/** 자리에 놓는 날: 낱말 셋을 만나고, 들리는 자리로 끌어다 놓고, 문장을 채운다 */
const place = async (n, words, asks, sent) => {
  const id = await day(n); await chips(words)
  for (let k = 0; k < 3; k++) { await phase(1 + k); await p.sleep(k ? 1300 : 1900); await p.drag(T('mover'), T('at-' + asks[k])); await p.sleep(400); if (!k) { ok(`${n}일째: 끌어다 놓으면 그 자리에 달라붙는다`, await has(T('at-' + asks[0]) + '.on')); await p.shot(`l9_${W}_${n}_put`) } }
  await phase(4); await p.sleep(1800); await p.shot(`l9_${W}_${n}_sent`); await p.tap(C(sent)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리가 찬다`, await has('.sslot.has')); await phase(5)
  e = await E(); ok(`${n}일째: 낱말 셋을 듣고 해 본 것으로 적힌다`, words.every((w) => e.words[w]?.use >= 1)); await end(n, id)
}
/** 순서 맞추기 날: 다른 카드를 칸에 놓아 보고(돌아온다), 차례대로 끌어다 놓고, 문장을 채우고, 마음대로 칸에서 자리를 바꿔 본다 */
const near = async (a, b) => { const [x, y] = await p.at(a), [u, v] = await p.at(b); return Math.hypot(x - u, y - v) < W * 0.03 }
const orderDay = async (n, words, sent) => {
  const id = await day(n); await chips(words); await phase(1); await p.sleep(1900)
  await p.drag(T(words[1]), await p.at(T('slot-0'))); await p.sleep(2600)
  ok(`${n}일째: 다른 카드를 놓으면 넘어가지 않고 탁자로 돌아간다`, await p.js("document.querySelector('.sbox').dataset.phase==='1'") && !(await near(T(words[1]), T('slot-0'))))
  for (let k = 0; k < 3; k++) { await p.drag(T(words[k]), await p.at(T('slot-' + k))); await phase(2 + k); await p.sleep(700); ok(`${n}일째: ${words[k]} 카드가 ${k + 1}번째 칸에 들어간다`, await near(T(words[k]), T('slot-' + k))); if (!k) await p.shot(`l9_${W}_${n}_order`); await p.sleep(1200) }
  await p.shot(`l9_${W}_${n}_sent`); await p.tap(C(sent)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리가 찬다`, await has('.sslot.has')); await phase(5); await p.sleep(1500)
  await p.drag(T(words[2]), await p.at(T('slot-0'))); await p.sleep(900)
  ok(`${n}일째: 마음대로 칸에서는 카드 자리를 서로 바꿀 수 있다`, await near(T(words[2]), T('slot-0')) && await near(T(words[0]), T('slot-2')))
  e = await E(); ok(`${n}일째: 낱말 셋을 듣고 해 본 것으로 적힌다`, words.every((w) => e.words[w]?.use + e.words[w]?.help >= 1)); await end(n, id)
}
/** 역할놀이 날: 다른 말을 골라 보고, 차례대로 말하고, 물건을 건넬 곳(to: 바구니, 없으면 친구)에 끌어다 놓는다 */
const talkDay = async (n, words, turns, sent, to = 'friend') => {
  const id = await day(n); await chips(words); await phase(1)
  for (let k = 0; k < turns.length; k++) {
    const t = turns[k]; await phase(1 + k); await p.sleep(2400)
    if (t.pre === 'friend') await p.tap(T('friend')); else if (t.pre) await p.drag(T(t.pre), await p.at(T(to)))
    await p.sleep(1600)
    if (!k) { const other = words.find((w) => w !== t.w); await p.tap(C(other)); await p.sleep(2400); ok(`${n}일째: 다른 말을 골라도 넘어가지 않는다 (꾸중 없이 다시 묻는다)`, await p.js("document.querySelector('.sbox').dataset.phase==='1'")) }
    await p.tap(C(t.w)); await p.sleep(1900); ok(`${n}일째: ${t.w} 를 고르면 친구가 대답한다`, await has('.stalk')); if (!k) await p.shot(`l9_${W}_${n}_talk`)
    if (t.post) { await p.sleep(1200); ok(`${n}일째: 이제 ${t.post} 를 담을 차례다 (반짝인다)`, await has(T(t.post) + '.call')); await p.drag(T(t.post), await p.at(T(to))); await p.sleep(900); ok(`${n}일째: ${t.post} 가 ${to} 에 들어간다`, await (async () => { const [x, y] = await p.at(T(t.post)), [u, v] = await p.at(T(to)); return Math.hypot(x - u, y - v) < W * (to === 'to' ? 0.07 : 0.15) })()) }
    await phase(2 + k, 9000); await p.sleep(400)
  }
  await p.sleep(1500); await p.shot(`l9_${W}_${n}_sent`); await p.tap(C(sent)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리가 찬다`, await has('.sslot.has')); await phase(2 + turns.length)
  await p.sleep(1500); await p.tap(C(turns[1].w)); await p.sleep(2200); ok(`${n}일째: 마음대로 칸에서 말하면 친구가 대답한다`, await has('.stalk'))
  e = await E(); ok(`${n}일째: 낱말 셋을 해 본 것으로 적힌다`, words.every((w) => e.words[w]?.use + e.words[w]?.help >= 1)); await end(n, id)
}
if (go(1)) await place(1, ['river', 'mountain', 'forest'], ['river', 'mountain', 'forest'], 'forest')
if (go(2)) await place(2, ['sea', 'beach', 'island'], ['sea', 'beach', 'island'], 'island')
if (go(3)) await place(3, ['train', 'boat', 'bus'], ['train', 'boat', 'bus'], 'bus')
if (go(4)) await review(4)
if (go(5)) await place(5, ['map', 'road', 'town'], ['map', 'road', 'town'], 'map')
if (go(6)) await place(6, ['find', 'follow', 'stop'], ['follow', 'stop', 'find'], 'follow')
if (go(7)) await place(7, ['go', 'come', 'bring'], ['come', 'bring', 'go'], 'come')
if (go(8)) await review(8)
if (go(9)) await place(9, ['first', 'next', 'last'], ['last', 'first', 'next'], 'first')
if (go(10)) await find(10, ['lost', 'safe', 'ready'], ['safe', 'lost', 'ready'], 'ready')
if (go(11)) await review(11)
if (go(12)) await talkDay(12, ['before', 'after', 'then'], [{ w: 'before', post: 'soap' }, { w: 'after' }, { w: 'then', post: 'ball' }], 'then')
if (go(13)) await orderDay(13, ['write', 'read', 'tell'], 'read')
if (go(14)) { // 내 모험 지도
  const id = await day(14); await p.sleep(1500); for (const w of ['mountain', 'town', 'bus']) { await p.tap(C(w)); await p.sleep(700) }
  ok('14일째: 그림 단추를 누르면 그림 안에 놓인다', await has(T('mountain')) && await has(T('town')) && await has(T('bus'))); await phase(1); await p.sleep(800)
  const [bx, by] = await p.at(T('mountain')); await p.drag(T('mountain'), [bx + W * 0.1, by + H * 0.05]); await p.sleep(500); e = await E()
  ok('14일째: 끌어서 옮긴 자리가 저장된다 ' + e.made[id].join(' '), e.made[id].length === 3 && Math.abs((await p.at(T('mountain')))[0] - (bx + W * 0.1)) < 30)
  const n0 = await p.js('game.getState().s.photos.length'); await p.tap('[aria-label="사진 찍기"]'); ok('14일째: 사진을 찍으면 찍은 사진을 보여 준다', await p.until("!!document.querySelector('.shot img')", 6000)); await p.sleep(900); await p.shot(`l9_${W}_14_photo`)
  ok('14일째: 사진이 사진첩에 한 장 남는다', await p.js(`game.getState().s.photos.length===${n0}+1`)); await p.tap('[aria-label="좋아요"]'); await p.sleep(500)
  await p.sleep(600); e = await E(); ok('14일째: 해 본 날로 저장', !!e.done[id] && !e.at); await p.shot(`l9_${W}_14_map`); await p.tap('[aria-label="다 놀았어요"]'); await p.sleep(800); ok('14일째: 마무리에 내가 놓은 것 카드 셋이 나온다', await p.js("document.querySelectorAll('.erow.end .eword').length===3")); await p.tap('[aria-label="다 했어요"]'); await p.sleep(700)
}
if (!only.length) { e = await E(); ok('9단계 14일을 모두 해 본 날로 적었다', Array.from({ length: 14 }, (_, k) => ID(k + 1)).every((d) => e.done[d])); ok('앞 단계 날은 건드리지 않았다', !Object.keys(e.done).some((d) => !d.startsWith('L09'))) }
await p.close(); process.exit(0)
