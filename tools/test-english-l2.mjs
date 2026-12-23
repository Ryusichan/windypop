import { open } from './cdp.mjs'
// 영어 모험 2단계(우리 집과 일상) 14일을 진짜 터치로: node tools/test-english-l2.mjs <사진 폴더> [폭 높이] [날 번호들: 2,7,9]
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, only = (process.argv[5] || '').split(',').filter(Boolean).map(Number), ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const E = () => p.js("JSON.stringify(game.getState().s.english)").then(JSON.parse)
const phase = (n, ms) => p.until(`document.querySelector('.sbox')?.dataset.phase==='${n}'`, ms), has = (s) => p.js(`!!document.querySelector(${JSON.stringify(s)})`), T = (id) => `.sthing[data-id="${id}"]`, C = (w) => `.schips [data-w="${w}"]`
const ID = (n) => 'L02D' + String(n).padStart(2, '0')
const day = async (n, cls = 'room') => { const id = ID(n); await p.tap(`.enode[data-day="${id}"]`); ok(`${n}일째가 장면 놀이로 열린다`, await p.until(`!!document.querySelector('.sbox.${cls}')`)); await p.sleep(1000); await p.shot(`l2_${W}_${n}_0`); return id }
const end = async (n, id) => { await p.sleep(900); const e = await E(); ok(`${n}일째: 해 본 날로 저장`, !!e.done[id] && !e.at); await p.shot(`l2_${W}_${n}_free`); await p.tap('[aria-label="다 놀았어요"]'); await p.sleep(700); await p.tap('[aria-label="다 했어요"]'); await p.sleep(700) }
const go = (n) => !only.length || only.includes(n)
const chips = async (ws) => { for (const w of ws) { await p.tap(C(w)); await p.sleep(600) } }
/** 찾기 날: 셋을 눌러 만나고, 차례대로 찾고, 문장의 빈자리를 채운다 */
const find = async (n, meet, asks, sent) => {
  const id = await day(n); for (const w of meet) { await p.tap(T(w)); await p.sleep(600) }
  for (let k = 0; k < asks.length; k++) { await phase(1 + k); await p.sleep(k ? 1300 : 1800); await p.tap(T(asks[k])); await p.sleep(300) }
  if (n === 12) { await p.sleep(900); ok('12일째: 집 안으로 들어온 사람은 손을 흔드는 그림으로 바뀐다', await p.js(`['friend','teacher','family'].every(w=>/wave/.test(document.querySelector('.sthing[data-id="'+w+'"] img')?.src||''))`)) }
  await phase(1 + asks.length); await p.sleep(1700); await p.shot(`l2_${W}_${n}_sent`); await p.tap(T(sent)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리가 찬다`, await has('.sslot.has'))
  await phase(2 + asks.length); const e = await E(); ok(`${n}일째: 혼자 찾은 낱말로 적힌다`, asks.every((w) => e.words[w]?.use >= 1)); await end(n, id)
}
/** 복습 날: 정해 둔 다섯을 차례대로. 안 만난 낱말(*)은 처음부터 반짝인다 */
const review = async (n, sel) => {
  const id = await day(n); await p.sleep(600); let e = await E(); const made = e.made?.[id] ?? [], asks = made.map((w) => w.replace('*', ''))
  ok(`${n}일째: 물어볼 낱말 다섯을 정해 적어 둔다 ${made.join()}`, asks.length === 5)
  for (let k = 0; k < 5; k++) { await phase(k); await p.sleep(k ? 1300 : 1800); if (made[k].endsWith('*')) ok(`${n}일째: 안 만난 낱말 ${asks[k]} 은 처음부터 반짝인다`, await has(sel(asks[k]) + '.want')); await p.tap(sel(asks[k])); await p.sleep(300) }
  await phase(5, 9000); e = await E(); ok(`${n}일째: 다섯을 모두 들었다`, asks.every((w) => e.words[w]?.n >= 1)); await end(n, id)
}
await p.until('!!window.game && game.getState().ready'); await p.until("!!document.querySelector('[aria-label=\"영어 모험\"]')"); await p.sleep(800)
await p.tap('[aria-label="영어 모험"]'); await p.until("document.querySelectorAll('.enode').length===14"); await p.sleep(600)
ok('처음에는 1단계 길이 보이고, 앞 단계 화살표는 없다', await has('.emap[data-level="L01"]') && !(await has('[aria-label="앞 단계"]')))
await p.tap('[aria-label="다음 단계"]'); await p.sleep(600); ok('다음 단계 화살표를 누르면 2단계 길 14개가 보인다 (잠겨 있지 않다)', await has('.emap[data-level="L02"]') && await p.js("document.querySelectorAll('.enode').length===14")); await p.shot(`l2_${W}_map`)
await p.tap('[aria-label="앞 단계"]'); await p.sleep(500); ok('앞 단계 화살표로 1단계로 돌아온다', await has('.emap[data-level="L01"]')); await p.tap('[aria-label="다음 단계"]'); await p.sleep(500)
let e

if (go(1)) { // 아홉까지 세어 담기
  const id = await day(1, 'count'); await chips(['seven', 'eight', 'nine'])
  for (const [k, n] of [[0, 8], [1, 7], [2, 9]]) { await phase(1 + k); await p.sleep(k ? 1500 : 2000); for (let i = 0; i < n; i++) { await p.tap(T('i' + i)); await p.sleep(420) } if (!k) { ok('1일째: 여덟 개가 접시에 올라가고 종이 반짝인다', await p.js("document.querySelectorAll('.sthing.on').length===8") && await has(T('bell') + '.call')); await p.shot(`l2_${W}_1_plate`) } await p.tap(T('bell')); await p.sleep(400) }
  await phase(4); await p.sleep(1800); await p.tap(C('seven')); await p.sleep(600); ok('1일째: "Seven balls." 빈자리에 수가 들어간다', await has('.sslot.has')); await phase(5)
  e = await E(); ok('1일째: 일곱·여덟·아홉을 혼자 센 것으로 적힌다', ['seven', 'eight', 'nine'].every((w) => e.words[w]?.use >= 1)); await end(1, id)
}
if (go(2)) { // 큰 공·작은 공, 열까지
  const id = await day(2); await chips(['ten', 'big', 'small']); await phase(1); await p.sleep(1900)
  await p.tap(T('small')); await p.sleep(700); await p.tap(T('small')); await p.sleep(700); ok('2일째: "A big ball." 에 작은 공을 두 번 누르면 큰 공이 반짝인다', await has(T('big') + '.want'))
  await p.tap(T('big')); await phase(2); await p.sleep(1300); await p.tap(T('small')); await phase(3); await p.sleep(1500)
  for (let k = 0; k < 10; k++) { await p.tap(T('c' + k)); await p.sleep(380) } ok('2일째: 공 열 개를 다 누르면 흐린 공이 없다', !(await has('.sthing.sdim'))); await p.shot(`l2_${W}_2_ten`)
  await phase(4); await p.sleep(1800); await p.tap(T('big')); await p.sleep(600); ok('2일째: "A big ball." 빈자리가 찬다', await has('.sslot.has')); await phase(5)
  e = await E(); ok('2일째: 큰 공은 함께, 작은 공은 혼자 찾은 것으로 적힌다', e.words.big.help === 1 && e.words.small.use === 1 && e.words.ten.n >= 1); await end(2, id)
}
if (go(3)) await find(3, ['door', 'window', 'bed'], ['window', 'bed', 'door'], 'door')
if (go(4)) await review(4, T)
if (go(5)) { await find(5, ['table', 'chair', 'lamp'], ['chair', 'table', 'lamp'], 'chair') }
if (go(6)) { // 그림 그리기
  const id = await day(6), rub = async () => { const c = await p.at(T('paper')), w = await p.js(`document.querySelector('${T('paper')}').getBoundingClientRect().width`); await p.rub(c, w * 0.35, w * 0.3, 6, 12) }
  for (const w of ['paper', 'pencil', 'crayon']) { await p.tap(T(w)); await p.sleep(600) }
  await phase(1); await p.sleep(1800); await p.tap(T('paper')); await phase(2); await p.sleep(3500); await p.tap(T('pencil')); await p.sleep(500); ok('6일째: 연필을 고르면 종이가 반짝인다', await has(T('paper') + '.ready')); await rub()
  await phase(3); await p.sleep(1300); await p.tap(T('crayon')); await p.sleep(500); await rub(); await phase(4); await p.sleep(900)
  e = await E(); ok('6일째: 연필과 크레용으로 그린 선이 남는다', e.made[id].some((s) => s.startsWith('pencil:')) && e.made[id].some((s) => s.startsWith('crayon:')) && await p.js("document.querySelectorAll('.sink polyline').length>=2")); await p.shot(`l2_${W}_6_draw`)
  await p.sleep(900); await p.tap(T('crayon')); await p.sleep(600); ok('6일째: "A pink crayon." 빈자리가 찬다', await has('.sslot.has')); await phase(5); await p.sleep(3200)
  const n0 = await p.js("document.querySelectorAll('.sink polyline').length"); await p.tap(T('pencil')); await p.sleep(400); await rub(); await p.sleep(300); ok('6일째: 마음대로 칸에서 더 그리고, 되돌리기로 한 줄을 지운다', await p.js("document.querySelectorAll('.sink polyline').length") === n0 + 1 && await has('[aria-label="되돌리기"]')); await p.tap('[aria-label="되돌리기"]'); await p.sleep(400); ok('6일째: 되돌리면 그 줄만 없어진다', await p.js("document.querySelectorAll('.sink polyline').length") === n0); await end(6, id)
}
if (go(7)) { // 열고 닫기
  const id = await day(7), slide = async (o, dx) => { const [x, y] = await p.at(T(o)); await p.path(Array.from({ length: 11 }, (_, k) => [x + dx * k / 10, y])) }, wide = W * 0.12
  await chips(['open', 'close', 'look']); await phase(1); await p.sleep(1900)
  await p.tap(T('window')); await p.sleep(700); ok('7일째: 다른 것을 열어도 그냥 열리고, 넘어가지 않는다', await has(T('window') + '.sopen') && await p.js("document.querySelector('.sbox').dataset.phase==='1'"))
  await slide('door', wide); await p.sleep(500); ok('7일째: 문을 오른쪽으로 밀면 열리고 안에 친구가 있다', await has(T('door') + '.sopen') && await has(T('in-door'))); await p.shot(`l2_${W}_7_open`)
  await phase(2); await p.sleep(1700); await p.tap(T('in-door')); await phase(3); await p.sleep(1700); await slide('door', -wide); await p.sleep(500); ok('7일째: 왼쪽으로 밀면 닫힌다', !(await has(T('door') + '.sopen')))
  await phase(4); await p.sleep(1800); await p.tap(C('open')); await p.sleep(600); ok('7일째: "Open the door." 빈자리가 찬다', await has('.sslot.has')); await phase(5); await p.sleep(3200)
  e = await E(); ok('7일째: open·look·close 를 듣고 해 본 것으로 적힌다 (다른 것을 한 번 열어도 꾸중이나 감점이 없다)', e.words.open.use >= 1 && e.words.look.use === 1 && e.words.close.use === 1)
  await p.tap(T('box')); await p.sleep(500); ok('7일째: 마음대로 칸에서 상자도 열린다', await has(T('box') + '.sopen')); await end(7, id)
}
if (go(8)) await review(8, T)
/** 자리에 놓기 날 */
const place = async (n, ws, asks, sent) => {
  const id = await day(n); await chips(ws)
  for (let k = 0; k < asks.length; k++) {
    await phase(1 + k); await p.sleep(k ? 1300 : 1900)
    if (k === 1) { const no = asks.find((w) => w !== asks[1] && w !== asks[0]); await p.tap(T('at-' + no)); await p.sleep(2600); await p.tap(T('at-' + asks[0])); await p.sleep(900); ok(`${n}일째: 다른 자리에 두 번 놓으면 들린 자리가 반짝인다`, await has(T('at-' + asks[1]) + '.want')) }
    await p.drag(T('mover'), T('at-' + asks[k])); await p.sleep(400); if (!k) { ok(`${n}일째: 끌어다 놓으면 그 자리에 달라붙는다`, await has(T('at-' + asks[0]) + '.on')); await p.shot(`l2_${W}_${n}_put`) }
    if (n === 9 && asks[k] === 'in') { await p.sleep(700); ok('9일째: 상자에 넣은 공은 상자 앞면 뒤로 들어간다', await p.js(`(()=>{const f=[...document.querySelectorAll('.sdeco')].find(d=>/box-front/.test(d.querySelector('img')?.src||''));return !!f&&+getComputedStyle(f).zIndex>+getComputedStyle(document.querySelector('.sthing[data-id="mover"]')).zIndex})()`)); await p.shot(`l2_${W}_9_in`) }
  }
  await phase(1 + asks.length); await p.sleep(1800); await p.tap(C(sent)); await p.sleep(600); ok(`${n}일째: 문장의 빈자리가 찬다`, await has('.sslot.has')); await phase(2 + asks.length)
  e = await E(); ok(`${n}일째: 첫 자리는 혼자, 둘째 자리는 함께 한 것으로 적힌다`, e.words[asks[0]].use >= 1 && e.words[asks[1]].help >= 1); await end(n, id)
}
if (go(9)) await place(9, ['in', 'on', 'under'], ['on', 'in', 'under'], 'under')
if (go(10)) await place(10, ['up', 'down', 'here'], ['up', 'down', 'here'], 'here')
if (go(11)) await review(11, (w) => T('at-' + w))
if (go(12)) await find(12, ['family', 'friend', 'teacher'], ['friend', 'teacher', 'family'], 'friend')
if (go(13)) await find(13, ['happy', 'sad', 'sleepy'], ['happy', 'sleepy', 'sad'], 'happy')
if (go(14)) { // 내 인형의 집
  const id = await day(14); await p.sleep(1500); for (const w of ['door', 'bed', 'table']) { await p.tap(C(w)); await p.sleep(700) }
  ok('14일째: 가구 단추를 누르면 방에 놓인다', await has(T('door')) && await has(T('bed')) && await has(T('table'))); await phase(1); await p.sleep(800)
  const [bx, by] = await p.at(T('bed')); await p.drag(T('bed'), [bx - W * 0.2, by - H * 0.1]); await p.sleep(500); e = await E()
  ok('14일째: 끌어서 옮긴 자리가 저장된다 ' + e.made[id].join(' '), e.made[id].length === 3 && e.made[id].some((s) => s.startsWith('bed:')) && Math.abs((await p.at(T('bed')))[0] - (bx - W * 0.2)) < 30); await p.shot(`l2_${W}_14_home`)
  await p.tap(C("chair")); await p.sleep(600); const [lx] = await p.at(T("chair")); await p.drag(T("chair"), [lx, H - 20]); await p.sleep(500); ok('14일째: 아래로 끌어내리면 치워진다 (다시 놓을 수 있다)', !(await has(T("chair"))))
  // 내 집 사진: 사진첩에 남고, 비어 있지 않다
  const n0 = await p.js('game.getState().s.photos.length'); await p.tap('[aria-label="사진 찍기"]'); ok('14일째: 사진을 찍으면 찍은 사진을 보여 준다', await p.until("!!document.querySelector('.shot img')", 6000)); await p.sleep(900); await p.shot(`l2_${W}_14_photo`)
  const px = await p.js(`(async()=>{const el=document.querySelector('.shot img');if(!el.complete)await new Promise(r=>el.onload=r);const c=document.createElement('canvas');c.width=60;c.height=45;const g=c.getContext('2d');g.drawImage(el,0,0,60,45);const d=g.getImageData(0,0,60,45).data;let sum=0;const set=new Set();for(let i=0;i<d.length;i+=4){sum+=d[i]+d[i+1]+d[i+2];set.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4))}return [Math.round(sum/(d.length/4*3)),set.size,el.naturalWidth]})()`)
  ok(`14일째: 사진이 비어 있지 않다 (밝기 ${px[0]}, 색 ${px[1]}가지, 너비 ${px[2]})`, px[0] > 60 && px[1] > 12 && px[2] >= 600)
  ok('14일째: 사진이 사진첩에 한 장 남는다', await p.js(`game.getState().s.photos.length===${n0}+1 && game.getState().s.photos[0].kind==='doll'`)); await p.tap('[aria-label="좋아요"]'); await p.sleep(500)
  await p.sleep(600); e = await E(); ok('14일째: 해 본 날로 저장', !!e.done[id] && !e.at); await p.tap('[aria-label="다 놀았어요"]'); await p.sleep(800); ok('14일째: 마무리에 내가 놓은 가구 카드 셋이 나온다', await p.js("document.querySelectorAll('.erow.end .eword').length===3")); await p.shot(`l2_${W}_14_end`); await p.tap('[aria-label="다 했어요"]'); await p.sleep(700)
}
if (!only.length) { e = await E(); ok('2단계 14일을 모두 해 본 날로 적었다', Array.from({ length: 14 }, (_, k) => ID(k + 1)).every((d) => e.done[d])); ok('1단계 날은 건드리지 않았다', !Object.keys(e.done).some((d) => d.startsWith('L01'))); await p.shot(`l2_${W}_map_done`) }
await p.close(); process.exit(0)
