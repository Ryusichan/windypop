import { open } from './cdp.mjs'
// 영어 모험의 장면 놀이(1일 피크닉 · 3일 마법 붓 · 12일 동물 공연)를 진짜 터치로: node tools/test-english-scene.mjs <사진 폴더> [폭 높이]
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const E = () => p.js("JSON.stringify(game.getState().s.english)").then(JSON.parse)
const phase = (n, ms) => p.until(`document.querySelector('.sbox')?.dataset.phase==='${n}'`, ms), has = (s) => p.js(`!!document.querySelector(${JSON.stringify(s)})`), T = (id) => `.sthing[data-id="${id}"]`
await p.until('!!window.game && game.getState().ready'); await p.until("!!document.querySelector('[aria-label=\"영어 모험\"]')"); await p.sleep(800)
await p.tap('[aria-label="영어 모험"]'); await p.until("document.querySelectorAll('.enode').length===14"); await p.sleep(600)

// ── 1일째: 고양이의 피크닉
await p.tap('.enode[data-day="L01D01"]'); ok('첫날은 장면 놀이로 열린다', await p.until("!!document.querySelector('.sbox.picnic')")); await p.sleep(900); await p.shot(`sc${W}_picnic0`)
ok('구름 카드·듣고 누르기 카드가 없다', !(await has('.eword.hid')) && !(await has('.pick')))
await p.tap(T('tree')); await p.sleep(500); ok('나무를 누르면 사과가 나온다', await has(T('apple0'))); await phase(1); await p.sleep(700)
await p.drag(T('apple0'), T('basket'), 12, 30); await p.sleep(500); ok('사과를 끌어 바구니에 담는다', await has(T('apple0') + '.in')); await p.shot(`sc${W}_picnic1`); await phase(2); await p.sleep(500)
await p.tap(T('bush')); await p.sleep(500); ok('풀숲을 누르면 고양이가 나온다', await has(T('cat'))); await phase(3); await p.sleep(1200); await p.shot(`sc${W}_picnic3`)
await p.tap(T('cat')); await p.sleep(700); await p.tap(T('cat')); await p.sleep(700)
ok('"Find the ball." 에 다른 것을 두 번 누르면 공이 반짝인다', await has(T('ball') + '.want')); await p.shot(`sc${W}_picnic_hint`)
await p.tap(T('ball')); await p.sleep(400); let e = await E(); ok('함께 찾은 것으로 적힌다 (혼자 찾은 것으로 세지 않는다)', e.words.ball.help === 1 && !e.words.ball.use)
await phase(4); await p.sleep(900); const cat0 = await p.at(T('cat'))
await p.drag(T('ball'), [W * 0.28, H * 0.5 + (Math.min(W, H * 5 / 3) * 0.6) * 0.36], 12, 30); await p.sleep(1400); const cat1 = await p.at(T('cat'))
ok('공을 굴리면 고양이가 따라간다 ' + Math.round(cat0[0]) + '→' + Math.round(cat1[0]), cat1[0] < cat0[0] - 60); await p.shot(`sc${W}_picnic4`)
await phase(5); await p.sleep(600)
// 하다 나가도 그 칸부터, 장면도 그대로
await p.tap('[aria-label="뒤로"]'); await p.sleep(600); e = await E(); ok('나가면 하다 만 칸이 적힌다 ' + JSON.stringify(e.at), e.at?.day === 'L01D01' && e.at.step === 5 && e.at.m === 1)
await p.tap('.enode[data-day="L01D01"]'); await phase(5); await p.sleep(700); ok('다시 들어가면 그 칸부터 (고양이·바구니 속 사과가 그대로)', await has(T('cat')) && await has(T('apple0') + '.in') && await has('.ssay'))
await p.sleep(1500); await p.shot(`sc${W}_picnic5`); await p.tap(T('cat')); await p.sleep(600); ok('고양이를 누르면 문장의 빈자리가 찬다', await has('.sslot.has')); await p.shot(`sc${W}_picnic5b`)
e = await E(); ok('혼자 찾아 쓴 것으로 적힌다', e.words.cat.solo === 1 && e.words.cat.use === 1)
await phase(6); await p.sleep(700); e = await E(); ok('해 본 날로 저장 · 하다 만 곳 비움 · 스티커', !!e.done.L01D01 && !e.at && await p.js("!!game.getState().s.stickers.english"))
await p.tap(T('tree')); await p.sleep(600); ok('마음대로 놀기: 나무에서 사과가 또 나온다', await has(T('apple1')))
const n0 = (await E()).words.apple.n; await p.tap(T('cat')); await p.sleep(400); await p.tap(T('ball')); await p.sleep(1300); ok('마음대로 놀 때는 기록을 부풀리지 않는다', (await E()).words.apple.n === n0 && (await E()).words.cat.solo === 1); await p.shot(`sc${W}_picnic6`)
await p.tap('[aria-label="다 놀았어요"]'); await p.sleep(700); ok('초록 단추로 마무리 화면', await has('.erow.end')); await p.tap('[aria-label="다 했어요"]'); await p.sleep(600)
ok('지도에서 첫날이 채워진다', await p.js("document.querySelector('.enode[data-day=L01D01]').classList.contains('done')"))

// ── 3일째: 마법 붓
await p.tap('.enode[data-day="L01D03"]'); ok('3일째는 마법 붓 장면', await p.until("!!document.querySelector('.sbox.paint')")); await p.sleep(900); await p.shot(`sc${W}_paint0`)
for (const c of ['red', 'blue', 'yellow']) { await p.tap(T(c)); await p.sleep(500) }
await phase(1); await p.sleep(1200)
await p.tap(T('red')); await p.sleep(700); await p.tap(T('red')); await p.sleep(700); ok('"Yellow!" 에 다른 물감을 두 번 누르면 노랑이 반짝인다', await has(T('yellow') + '.want'))
await p.tap(T('yellow')); await p.sleep(400); ok('맞는 물감이 붓에 묻는다', await has(T('yellow') + '.pick')); await p.shot(`sc${W}_paint1`)
const col = (id) => p.js(`document.querySelector('${T(id)} svg').dataset.c`)
const rub = async (id) => { const c = await p.at(T(id)), w = await p.js(`document.querySelector('${T(id)}').getBoundingClientRect().width`); await p.rub(c, w * 0.35, w * 0.3, 6, 12) }
await p.tap(T('balloon')); await p.sleep(400); ok('톡 한 번으로는 다 칠해지지 않고 색이 번지기 시작한다', await col('balloon') === '' && await has(T('balloon') + ' .swet')); await p.shot(`sc${W}_paint_wet`)
await rub('balloon'); await p.sleep(500); ok('문지르면 노랗게 칠해진다', await col('balloon') === 'yellow'); await phase(2); await p.sleep(1500)
await p.drag(T('red'), T('flower'), 12, 30); await p.sleep(500); ok('물감을 끌어다 놓아도 칠해진다 (꽃이 빨강)', await col('flower') === 'red'); await phase(3); await p.sleep(1500)
await p.tap(T('blue')); await p.sleep(400); await rub('star'); await p.sleep(500); ok('별이 파랑', await col('star') === 'blue'); await p.shot(`sc${W}_paint3`)
await phase(4); await p.sleep(1500); await p.shot(`sc${W}_paint4`); await p.tap(T('flower')); await p.sleep(600); ok('"It\'s red." 빨간 꽃을 누르면 빈자리가 찬다', await has('.sslot.has'))
await phase(5); await p.sleep(700); await p.tap(T('blue')); await p.sleep(400); await rub('flower'); await p.sleep(500); await p.tap(T('yellow')); await p.sleep(400); await rub('heart'); await p.sleep(500)
e = await E(); ok('마음대로 칠한 것이 저장된다 ' + JSON.stringify(e.made?.L01D03), await col('flower') === 'blue' && e.made.L01D03.includes('flower:blue') && e.made.L01D03.includes('heart:yellow') && !!e.done.L01D03); await p.shot(`sc${W}_paint5`)
await p.tap('[aria-label="되돌리기"]'); await p.sleep(500); e = await E(); ok('되돌리기: 방금 칠한 하트가 빈 그림으로 돌아간다', await col('heart') === '' && !e.made.L01D03.some((m) => m.startsWith('heart')) && await col('flower') === 'blue')
await p.tap('[aria-label="다 놀았어요"]'); await p.sleep(600); await p.tap('[aria-label="다 했어요"]'); await p.sleep(600)

// ── 12일째: 동물 공연
await p.tap('.enode[data-day="L01D12"]'); ok('12일째는 동물 공연 장면', await p.until("!!document.querySelector('.sbox.show canvas')")); await p.until('!!window.show'); await p.sleep(2500); await p.shot(`sc${W}_show0`)
const C = (w) => `.schips [data-w="${w}"]`, doing = () => p.js('show.current.a')
for (const w of ['sit', 'stand', 'jump']) { await p.tap(C(w)); await p.sleep(900); if (w === 'sit') { ok('그림을 누르면 친구들이 앉는다', await doing() === 'sit'); await p.shot(`sc${W}_show_sit`) } }
await phase(1); await p.sleep(1500); await p.tap(C('sit')); await p.sleep(600); ok('"Jump!" 에 다른 그림을 누르면 친구들은 그대로 (꾸중 없음)', await doing() === 'jump' && !(await has('.schips .no.red')))
await p.tap(C('jump')); await p.sleep(350); await p.shot(`sc${W}_show_jump`); await phase(2); await p.sleep(1300); await p.tap(C('sit')); await phase(3); await p.sleep(1300); await p.tap(C('stand')); await phase(4); await p.sleep(900)
e = await E(); ok('한 번 다르게 골랐어도 반짝임 없이 찾았으면 혼자 찾은 것으로 적힌다', e.words.jump.solo === 1 && !e.words.jump.help && e.words.sit.solo === 1 && e.words.stand.solo === 1)
await p.tap(C('jump')); await p.sleep(900); await p.tap(C('sit')); await p.sleep(900); await p.tap(C('jump')); await p.sleep(900); await p.shot(`sc${W}_show4`)
e = await E(); ok('내 공연 차례가 저장된다 ' + JSON.stringify(e.made?.L01D12), e.made.L01D12.join() === 'jump,sit,jump')
await p.tap('[aria-label="공연 시작"]'); ok('공연이 차례대로 나온다 (둘째: 앉기)', await p.until("show.current.a==='sit'", 6000)); ok('공연이 끝나면 친구들이 기뻐한다', await p.until("show.current.a==='happy'", 9000)); await p.sleep(600); await p.shot(`sc${W}_show5`)
// 기념사진: 묻지 않고 사진첩에 남는다
const ph0 = await p.js('game.getState().s.photos.length'); await p.tap('[aria-label="사진 찍기"]'); ok('사진을 찍으면 찍은 사진을 보여 준다', await p.until("!!document.querySelector('.shot img')", 6000)); await p.sleep(700); await p.shot(`sc${W}_show_photo`)
ok('사진첩에 동물 사진으로 한 장 남는다', await p.js(`game.getState().s.photos.length===${ph0}+1 && game.getState().s.photos[0].kind==='pet'`)); await p.tap('[aria-label="좋아요"]'); await p.sleep(500); ok('사진을 닫으면 공연으로 돌아온다', await p.js("!document.querySelector('.shot') && !!document.querySelector('.sstrip')"))
// 친구 하나를 누르면 그 친구만 앞에 나와 공연한다. 다시 누르면 다 함께
const solo = () => p.js("document.querySelector('.sstage').dataset.solo")
await p.tap(await p.where(-1.5, 0.1, 0)); await p.sleep(900); ok('친구를 누르면 그 친구 혼자 앞에 나온다', await solo() === '0'); await p.tap(C('jump')); await p.sleep(500); await p.shot(`sc${W}_show_solo`)
await p.tap(await p.where(-1.5 * 0.82, 0.1, 0.75)); await p.sleep(900); ok('다시 누르면 다 함께 한다', await solo() === '-1')
console.log(JSON.stringify(p.errors ?? [])); await p.close(); process.exit(0)
