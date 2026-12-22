import { open } from './cdp.mjs'
// 영어 모험: 가만히 있을 때의 도움을 진짜로 기다려 본다 (1분쯤 걸린다): node tools/test-english-help.mjs <사진 폴더> [폭 높이]
// 듣고 고르기는 12초쯤 뒤 다시 들려주고 20초쯤 뒤 맞는 것이 반짝인다. 종은 맞게 담고 7초 뒤 "Ring the bell.", 14초 뒤 함께 쳐 준다.
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const E = () => p.js("JSON.stringify(game.getState().s.english)").then(JSON.parse)
const phase = (n, ms) => p.until(`document.querySelector('.sbox')?.dataset.phase==='${n}'`, ms), has = (s) => p.js(`!!document.querySelector(${JSON.stringify(s)})`), T = (id) => `.sthing[data-id="${id}"]`, C = (w) => `.schips [data-w="${w}"]`
const cap = () => p.js("document.querySelector('.caption')?.textContent??''")
await p.until('!!window.game && game.getState().ready'); await p.until("!!document.querySelector('[aria-label=\"영어 모험\"]')"); await p.sleep(800)
await p.tap('[aria-label="영어 모험"]'); await p.until("document.querySelectorAll('.enode').length===14"); await p.sleep(600)

// 2일째: "Find the rabbit." 을 듣고 가만히 있는다
await p.tap('.enode[data-day="L01D02"]'); await p.until("!!document.querySelector('.sbox')"); await p.sleep(1200)
for (const c of ['hut', 'bush', 'tree']) { await p.tap(T(c)); await p.sleep(600) }
await phase(1); await p.sleep(3000); ok('처음에는 반짝이지 않는다', !(await has('.sthing.want')))
await p.sleep(12000); ok('15초쯤에도 아직 반짝이지 않는다 (다시 들려주기만)', !(await has('.sthing.want')))
ok('20초쯤 가만히 있으면 토끼가 반짝인다', await p.until(`!!document.querySelector('${T('rabbit')}.want')`, 9000)); await p.shot(`help${W}_idle`)
await p.tap(T('rabbit')); await phase(2); await p.sleep(600); let e = await E(); ok('반짝인 뒤 찾은 것은 함께 찾은 것으로 적힌다', e.words.rabbit.help === 1 && !e.words.rabbit.use)
await p.tap('[aria-label="뒤로"]'); await p.sleep(700)

// 6일째: 맞게 담고 종을 치지 않는다
await p.tap('.enode[data-day="L01D06"]'); await p.until("!!document.querySelector('.sbox.count')"); await p.sleep(1000)
for (const w of ['one', 'two', 'three']) { await p.tap(C(w)); await p.sleep(600) }
await phase(1); await p.sleep(2000); await p.tap(T('i0')); await p.sleep(450); await p.tap(T('i1')); await p.sleep(450)
ok('딱 맞게 담으면 종이 반짝인다', await has(T('bell') + '.call'))
ok('7초쯤 뒤 "Ring the bell." 이라고 알려 준다', await p.until("(document.querySelector('.caption')?.textContent??'').startsWith('Ring the bell')", 9000)); console.log('  자막: ' + (await cap()))
ok('14초쯤 뒤에는 함께 종을 쳐 주고 다음으로 넘어간다', await phase(2, 12000))
console.log(JSON.stringify(p.errors ?? [])); await p.close(); process.exit(0)
