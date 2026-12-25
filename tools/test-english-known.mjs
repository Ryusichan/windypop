import { open } from './cdp.mjs'
// 영어 모험 복습 날(1단계 4일째)이 아는 낱말 수에 따라 어떻게 묻는지: node tools/test-english-known.mjs <사진 폴더> [폭 높이]
// 아는 낱말이 0개·1개·5개일 때, 그리고 다시 만날 때가 된 낱말이 섞였을 때를 차례로 만든다. 만난 낱말은 묻고, 안 만난 낱말은 처음부터 반짝여 보여 주기만 한다 (틀림이 없다).
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const E = () => p.js("JSON.stringify(game.getState().s.english)").then(JSON.parse)
const phase = (n, ms) => p.until(`document.querySelector('.sbox')?.dataset.phase==='${n}'`, ms), has = (s) => p.js(`!!document.querySelector(${JSON.stringify(s)})`), T = (id) => `.sthing[data-id="${id}"]`
const ID = 'L01D04'
await p.until('!!window.game && game.getState().ready'); await p.until("!!document.querySelector('[aria-label=\"영어 모험\"]')"); await p.sleep(800)
await p.tap('[aria-label="영어 모험"]'); await p.until("document.querySelectorAll('.enode').length===14"); await p.sleep(600)
/** known: 아는 낱말과 혼자 찾은 횟수. [횟수, 며칠 전]으로 주면 그때 마지막으로 만난 것으로 한다 (주지 않으면 아주 오래전) */
const round = async (label, known, order) => {
  const solo = (w) => Array.isArray(known[w]) ? known[w][0] : known[w]
  await p.js(`game.getState().edit((s)=>{ s.english = { ...s.english, words: ${JSON.stringify(Object.fromEntries(Object.entries(known).map(([w, v], k) => { const [solo, ago] = Array.isArray(v) ? v : [v, null]; return [w, { n: 2, solo, help: 0, at: ago === null ? 1000 + k : Date.now() - ago * 864e5, use: solo }] })))}, made: {}, done: {}, at: undefined } })`); await p.sleep(400)
  await p.tap(`.enode[data-day="${ID}"]`); ok(`${label}: 4일째가 열린다`, await p.until("!!document.querySelector('.sbox.picnic')")); await p.sleep(1200)
  let e = await E(); const made = e.made?.[ID] ?? [], asks = made.map((w) => w.replace('*', '')), n = Object.keys(known).length, stars = made.filter((w) => w.endsWith('*')).length
  ok(`${label}: 다섯을 정한다 ${made.join()}`, made.length === 5 && new Set(asks).size === 5)
  ok(`${label}: 아는 낱말 ${Math.min(n, 5)}개는 묻고, 나머지 ${5 - Math.min(n, 5)}개는 시범(*)이다`, stars === 5 - Math.min(n, 5) && made.every((w) => w.endsWith('*') === !(w.replace('*', '') in known)))
  if (order) ok(`${label}: 다시 만날 때가 된 낱말부터 묻는다 (1·3·7·14·30일 간격) ${order.join()}`, asks.join() === order.join())
  ok(`${label}: 아는 낱말을 먼저 묻는다`, made.findIndex((w) => w.endsWith('*')) === -1 || made.slice(made.findIndex((w) => w.endsWith('*'))).every((w) => w.endsWith('*')))
  if (n >= 5 && !order) ok(`${label}: 혼자 찾은 적이 적은 낱말부터 묻는다`, asks.every((w, k) => !k || solo(asks[k - 1]) <= solo(w)))
  for (let k = 0; k < 5; k++) {
    await phase(k); await p.sleep(k ? 1300 : 1800)
    ok(`${label}: ${asks[k]} ${made[k].endsWith('*') ? '은 처음부터 반짝인다' : '은 처음에는 반짝이지 않는다 (스스로 찾아볼 때를 준다)'}`, (await has(T(asks[k]) + '.want')) === made[k].endsWith('*'))
    await p.tap(T(asks[k])); await p.sleep(300)
  }
  await phase(5, 9000); await p.sleep(600); e = await E()
  ok(`${label}: 물어본 낱말은 혼자 찾은 것으로, 시범은 들은 것으로만 적힌다`, made.every((w) => { const r = e.words[w.replace('*', '')]; return w.endsWith('*') ? r.n >= 1 && !r.use : r.use >= (solo(w) ?? 0) + 1 }))
  ok(`${label}: 해 본 날로 저장된다`, !!e.done[ID] && !e.at); await p.shot(`known${W}_${n}`)
  await p.tap('[aria-label="다 놀았어요"]'); await p.until("!!document.querySelector('[aria-label=\"다 했어요\"]')", 6000); await p.sleep(500); await p.tap('[aria-label="다 했어요"]'); await p.sleep(800)
}
await round('아는 낱말 0개', {})
await round('아는 낱말 1개', { bird: 1 })
await round('아는 낱말 5개', { red: 3, blue: 0, bird: 2, yellow: 1, apple: 4 })
// blue 는 4번 찾아 30일 간격인데 40일이 지났고, yellow 는 2번 찾아 7일 간격인데 8일이 지났다. 나머지는 오늘 만났다
await round('다시 만날 때', { red: [0, 0], blue: [4, 40], bird: [1, 0], yellow: [2, 8], apple: [3, 0] }, ['blue', 'yellow', 'red', 'bird', 'apple'])
await p.close(); process.exit(0)
