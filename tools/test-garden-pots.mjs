// 정원 '물 한 방울과 두 화분'(v2 D03)을 진짜 터치로: node tools/test-garden-pots.mjs <폴더> [폭 높이]
// 집 → 펫과 정원 카드 '두 화분' → 씨앗 봉투 끌어 심기 → 물뿌리개를 화분 위에 대고 졸졸 → 구름을 한 화분에 → 예상 고르기 → 시계
// → 햇빛 쪽이 더 자람 → 물 없는 화분은 그대로 기다림(시들지 않음) → 물 많이 → 받침 물 → 둘 다 꽃 → 새로 심기 → 뒤로 가면 정원
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = async (n, v) => { console.log(v ? '✓' : '✗', n); if (!v) console.log('   지금:', await p.js("JSON.stringify({pots:window.pots, caps:(window.caps??[]).slice(-3)})")) }, shot = (n) => p.shot(`pots${W}_${n}`)
const heard = (t, ms = 6000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
const P = (k) => p.js(`window.pots.${k}`)
const mid = (sel) => p.js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`)
const inView = (sel) => p.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&Math.min(r.width,r.height)>=56})`)
/** 도구를 화분까지 끌어 놓는다. hold 만큼 화분 위에 머문다 */
const bring = async (tool, pot, hold = 0) => { const a = await mid(`[aria-label="${tool}"]`), b = await mid(`.ppot.p${pot}`); const q = Array.from({ length: 15 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 14, a[1] + (b[1] - a[1]) * i / 14]); for (let i = 0; i < hold / 20; i++) q.push(b); await p.path(q, 20) }
const clock = async () => { await p.tap('.ptime'); await p.until('!document.querySelector(".pnight") || true'); await p.sleep(1900) }
await p.until('!!window.game && game.getState().ready && !!window.eye', 60000)
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false}})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
// 집에서 펫과 정원 → 두 화분
await p.sleep(5000)
await p.tap(await p.where(3.5, 1.2, 1.2))
await p.until("!!document.querySelector('.spcard[aria-label=\"두 화분\"]')", 6000); await p.sleep(600)
await p.tap('.spcard[aria-label="두 화분"]')
await ok('카드를 누르면 두 화분 놀이가 열린다', await p.until('!!window.pots', 8000))
await ok('처음 안내: 씨앗 봉투를 화분으로 끌어 보라고', await heard('씨앗 봉투를 화분으로', 5000))
await ok('도구·화분·뒤로가 화면 안에, 56px 이상', await inView('.ptool, .ppot .ptap, .bar .btn')); await shot('start')
await bring('씨앗 봉투', 0)
await ok('씨앗을 끌어 놓으면 분홍 화분에 심어진다', await p.until('window.pots.pots[0].seed', 3000))
await p.sleep(300); await p.tap('[aria-label="씨앗 봉투"]'); await p.tap('.ppot.p1 .ptap')
await ok('톡 골라서 화분을 눌러도 심어진다 → 다 심으면 시계 단추', await p.until('window.pots.pots[1].seed', 3000) && await p.until("!!document.querySelector('.ptime')", 2000))
await ok('다 심으면 빨리 감기는 진짜 시간이 아니라고 말한다', await heard('빨리 보여 줄게', 4000))
await ok('첫 판은 구름을 한 화분에 올려 보자고 권한다', await heard('구름을 화분 하나에만', 12000))
// 물뿌리개: 분홍 화분 위에 대고 졸졸
await bring('물뿌리개', 0, 1300)
const w0 = await P('pots[0].w')
await ok('물뿌리개를 화분 위에 대고 있으면 물이 계속 들어간다 (2 이상)', w0 >= 2)
await p.tap('[aria-label="물뿌리개"]'); await p.tap('.ppot.p1 .ptap'); await p.tap('.ppot.p1 .ptap')
await ok('파란 화분에도 물 둘', (await P('pots[1].w')) === 2)
await p.tap('[aria-label="물뿌리개"]') // 고른 것 풀기
await bring('구름 그늘', 1)
await ok('구름을 끌어 놓으면 파란 화분이 그늘', await p.until('window.pots.pots[1].shade', 2000))
await p.tap('.ppot.p0 .ptap')
await ok('도구 없이 화분을 누르면 "더 잘 자랄 것 같아" 고르기 (별)', (await P('pred')) === 0 && await p.js("!!document.querySelector('.ppot.p0 .pstar')")); await shot('ready')
await clock()
await ok('시계: 햇빛 쪽(분홍)이 더 많이 자랐다고 비교해 준다', await heard('분홍 화분이 더 많이 자랐어', 4000))
await ok('그늘 화분은 햇빛을 찾아 키만 컸다고 (꾸중 없이)', await heard('햇빛을 찾아', 10))
await ok('고른 예상과 같아서 "생각한 대로야"', await heard('생각한 대로', 4000))
await ok('자란 만큼: 분홍 1, 파랑 0.5', (await P('pots[0].g')) === 1 && (await P('pots[1].g')) === 0.5)
await shot('grew')
// 물을 안 주고 계속 → 물이 마르면 그대로 기다린다
await clock(); await clock()
await ok('물이 다 마르면 시들지 않고 물을 기다린다', await heard('물을 기다리고', 4000) && (await P('pots[0].g')) >= 1)
// 물을 많이: 받침에 물이 고인다
await p.tap('[aria-label="물뿌리개"]'); for (let i = 0; i < 3; i++) await p.tap('.ppot.p0 .ptap')
await ok('물을 세 번 주면 받침에 물이 고였다고 (숨 쉬기)', await heard('받침에 물이 고였어', 3000) && await p.js("!!document.querySelector('.ppot.p0 .ppuddle')"))
for (let i = 0; i < 3; i++) await p.tap('.ppot.p1 .ptap')
await p.tap('[aria-label="물뿌리개"]')
await shot('wet')
// 끝까지: 둘 다 꽃이 필 때까지 물 주며 시계
for (let k = 0; k < 14 && !(await P('done')); k++) {
  for (const i of [0, 1]) if ((await P(`pots[${i}].w`)) === 0) { await p.tap('[aria-label="물뿌리개"]'); await p.tap(`.ppot.p${i} .ptap`); await p.tap('[aria-label="물뿌리개"]') }
  await clock()
}
await ok('언젠가는 두 화분 모두 꽃이 핀다 (그늘이어도)', await P('done'))
await ok('다 피면 칭찬과 "새로 심기" 단추', await heard('두 화분 모두 꽃이 피었어', 4000) && await p.js("!!document.querySelector('[aria-label=\"새로 심기\"]')"))
await p.sleep(800); await shot('bloom')
await p.tap('[aria-label="새로 심기"]')
await ok('새로 심기: 빈 화분 둘, 둘째 판 (씨앗 봉투가 다시 나옴)', (await P('round')) === 1 && !(await P('pots[0].seed')) && await p.until("!!document.querySelector('[aria-label=\"씨앗 봉투\"]')", 2000))
await ok('나무라는 말이 한 번도 없다', !(await p.js("caps.some(c=>/틀렸|안 돼|잘못|죽었|시들/.test(c))")))
await p.tap('.bar [aria-label="뒤로"]')
await ok('뒤로 가면 정원 방', await p.until("!window.pots || !document.querySelector('.pots')", 4000) && (await p.js("game.getState().room")) === 'garden')
await p.close()
