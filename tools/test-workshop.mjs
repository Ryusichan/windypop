// 드레스 살롱 '옷 공방 놀이'를 진짜 터치로 해 본다: node tools/test-workshop.mjs <폴더> [폭 높이] [loom,bag,rain]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820, only = 'loom,bag,rain'] = process.argv.slice(2)
const want = only.split(',')
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const center = (sel) => p.js(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
const drag = async (from, to) => { const a = await center(from), b = await center(to); await p.path([a, [a[0], a[1] - 50], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0], b[1] + 24]], 500); await p.sleep(450) }
await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
await p.js("game.getState().go('salon')"); await p.until('!!document.querySelector(".invites")', 20000); await p.sleep(900)
await p.tap('[aria-label="옷 공방 놀이"]'); await p.until('!!document.querySelector(".wmenu")', 8000); await p.sleep(700)
ok(true, '초대장 화면 위쪽 단추로 옷 공방 놀이에 들어간다')
await p.shot(w + '_w0')
const enter = async (name) => { for (let i = 0; i < 3 && await p.js('!document.querySelector(".wmenu .wcard:not(.wplace)")'); i++) { await p.tap('[aria-label="뒤로"]'); await p.sleep(600) } await p.tap(`[aria-label="${name}"]`); await p.sleep(900) }

if (want.includes('loom')) {
  await enter('무늬 직조기')
  const l = () => p.js('window.loom')
  await p.tap('[aria-label="분홍 리본"]'); await p.sleep(400)
  ok((await l()).busy, '직조기: 규칙과 다른 리본이면 위에서부터 같이 본다')
  await p.until('!window.loom.busy', 9000)
  ok((await l()).rows[5] === null, '직조기: 그 리본은 돌아온다 (꾸중 없이)')
  await drag('[aria-label="파랑 리본"]', '.lrow.hole')
  ok((await l()).done, '직조기: 끌어서 빈 줄을 채우면 스카프가 된다')
  await p.shot(w + '_w1')
  for (const [n, c] of [[1, '연두'], [2, '연두']]) { await p.tap('[aria-label="다음"]'); await p.sleep(800); await p.tap(`[aria-label="${c} 리본"]`); await p.sleep(400); ok((await l()).done && (await l()).lv === n, `직조기 ${n + 1}: ${c}로 무늬 완성`) }
  await p.tap('[aria-label="다음"]'); await p.sleep(800)
  for (const c of ['보라', '노랑', '보라', '노랑', '파랑', '파랑']) { await p.tap(`[aria-label="${c} 리본"]`); await p.sleep(250) }
  ok((await l()).free && (await l()).done, '직조기: 내 마음대로 무늬도 스카프가 된다')
  await p.shot(w + '_w2')
}

if (want.includes('bag')) {
  await enter('가방 속 작은 모험')
  const b = () => p.js('window.bag')
  await p.tap('[aria-label="소풍"]'); await p.sleep(700)
  await p.tap('[aria-label="돗자리"]'); await p.sleep(250)
  await drag('[aria-label="사과"]', '.wbag'); await p.tap('[aria-label="공"]'); await p.sleep(300)
  ok((await b()).bag.length === 3, '가방: 톡·끌기로 셋을 담았다')
  await p.tap('[aria-label="크레용"]'); await p.sleep(300)
  ok((await b()).bag.length === 3, '가방: 넷째는 들어가지 않는다 ("꽉 찼어")')
  await p.tap('[aria-label="공 빼기"]'); await p.sleep(300); await p.tap('[aria-label="공"]'); await p.sleep(300)
  ok((await b()).bag.includes('ball'), '가방: 가방의 것을 톡 눌러 빼고 다시 넣는다')
  await p.shot(w + '_w3')
  await p.tap('[aria-label="출발"]'); await p.sleep(1000)
  ok((await b()).phase === 'there', '가방: 출발하면 소풍에 도착한다')
  await p.sleep(9000); await p.shot(w + '_w4')
  ok((await b()).used >= 3, '가방: 담은 것을 쓰고, 없는 물은 친구가 빌려 준다')
}

if (want.includes('rain')) {
  await enter('비 오는 날의 축제')
  const r = () => p.js('window.rain')
  await p.tap('[aria-label="우산"]'); await p.sleep(250); await drag('[aria-label="장화"]', '.wkid')
  ok((await r()).on.length === 2, '비 오는 날: 우산과 장화를 골랐다')
  await p.shot(w + '_w5')
  await p.tap('[aria-label="나가기"]'); await p.sleep(2600); await p.shot(w + '_w6')
  ok((await r()).out, '비 오는 날: 나가면 빗속에서 고른 것이 반응한다')
  await p.until('window.rain.sky==="sun" && !window.rain.out', 15000)
  ok((await r()).sky === 'sun', '비 오는 날: 비가 그치고 해가 나면 다시 고른다')
  await p.tap('[aria-label="모자"]'); await p.sleep(250); await p.tap('[aria-label="나가기"]'); await p.sleep(1500)
  ok((await r()).out, '비 오는 날: 해 뜬 날에도 나간다')
  await p.shot(w + '_w7')
}
await p.close()
