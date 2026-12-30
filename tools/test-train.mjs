// 생각 놀이터 '꼬마 기차역'을 진짜 터치로 해 본다: node tools/test-train.mjs <사진 폴더> [폭 높이]
//  표와 같은 칸에 태우기(끌기 · 톡톡), 다른 칸이면 그대로 기다림, 모두 타면 기차가 떠나고 다음 판, 다섯 판을 끝까지
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const g = () => p.js('window.train')
const mid = (sel) => p.js(`(()=>{const e=document.querySelector('${sel}');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
const drag = async (from, to) => { const a = await mid(from), b = await mid(to); await p.path([a, [a[0], a[1] - 40], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], 500); await p.sleep(450) }
const rider = (n) => `.trtray [aria-label="${n} 손님"]`
const car = (i) => `[data-car="${i}"]`
// 판마다: [손님, 탈 칸] (Train.tsx 의 LEVELS 와 같다)
const PLAN = [
  [['고양이', 0], ['곰', 1], ['토끼', 0]],
  [['병아리', 1], ['개구리', 2], ['고양이', 0], ['곰', 1]],
  [['토끼', 2], ['고양이', 0], ['개구리', 1], ['병아리', 0]],
  [['곰', 1], ['토끼', 2], ['고양이', 0], ['병아리', 2], ['개구리', 1]],
  [['고양이', 2], ['개구리', 0], ['곰', 1], ['토끼', 0], ['병아리', 2]],
]
await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
await p.js("game.getState().go('think')"); await p.until('!!document.querySelector(".tmenu")', 20000); await p.sleep(800)
ok(await p.js('document.querySelectorAll(".tmenu .tcard").length') === 8, '생각 놀이터: 카드 여덟')
const fit = await p.js('(()=>{const c=[...document.querySelectorAll(".tmenu .tcard")].map(x=>x.getBoundingClientRect());return c.every(r=>r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight)&&Math.min(...c.map(r=>Math.min(r.width,r.height)))})()')
ok(fit >= 56, `카드 여덟이 화면 안에 있고 손가락보다 크다 (${Math.round(fit)})`)
await p.shot(w + '_thinkmenu8')
await p.tap('[aria-label="꼬마 기차역"]'); await p.until('!!window.train', 8000); await p.sleep(1600)
ok((await g()).lv === 0 && await p.js('document.querySelectorAll(".trtray .card").length') === 3 && await p.js('document.querySelectorAll("[data-car]").length') === 2, '첫 판: 칸 둘, 손님 셋')
await p.shot(w + '_train0')
// 다른 칸에 끌어 놓으면 타지 않고 그대로 기다린다
await drag(rider('고양이'), car(1)); await p.sleep(500)
ok((await g()).left.length === 3, '표와 다른 칸에 놓으면 타지 않고 기다린다')
await drag(rider('고양이'), car(0)); await p.sleep(500)
ok((await g()).seat[0].length === 1, '표와 같은 칸에 끌어 놓으면 탄다')
// 톡톡: 손님을 누르고 칸을 누른다
await p.tap(rider('곰')); await p.sleep(300)
ok((await g()).sel === 1, '손님을 톡 누르면 골라진다')
await p.tap(car(0)); await p.sleep(500)
ok((await g()).left.length === 2, '골라 두고 다른 칸을 누르면 타지 않는다')
await p.tap(car(1)); await p.sleep(500)
ok((await g()).seat[1].length === 1, '골라 두고 같은 칸을 누르면 탄다')
const inWin = await p.js(`(()=>{const s=document.querySelector('.trsit')?.getBoundingClientRect(),c=document.querySelector('[data-car="0"]').getBoundingClientRect();return !!s&&s.left>=c.left&&s.right<=c.right&&s.top>=c.top&&s.bottom<=c.bottom-(c.height*.12)})()`)
ok(inWin, '탄 손님이 그 칸의 창문 안에 보인다')
await p.shot(w + '_train1')
await p.tap(rider('토끼')); await p.sleep(250); await p.tap(car(0))
await p.until('window.train.gone', 9000); await p.sleep(900)
ok((await g()).done, '모두 타면 기차가 떠난다')
ok(await p.js('!!document.querySelector(".tgo")'), '떠난 뒤에 다음 단추가 나온다')
for (let lv = 1; lv < 5; lv++) {
  await p.tap('.tgo'); await p.until(`window.train.lv===${lv} && !window.train.done`, 6000); await p.sleep(1500)
  if (lv === 2 || lv === 4) await p.shot(w + '_train_lv' + (lv + 1))
  const tray = await p.js('(()=>{const r=document.querySelector(".trtray").getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()')
  if (!tray) ok(false, `${lv + 1}판: 손님 줄이 화면 밖으로 나간다`)
  for (const [n, c] of PLAN[lv]) { if (lv % 2) await drag(rider(n), car(c)); else { await p.tap(rider(n)); await p.sleep(250); await p.tap(car(c)) } await p.sleep(350) }
  await p.until('window.train.gone', 9000); await p.sleep(700)
  ok((await g()).done && (await g()).left.length === 0, `${lv + 1}판: ${PLAN[lv].length}명을 모두 태웠다`)
}
await p.tap('.tgo'); await p.until('window.train.lv===0', 6000)
ok(true, '다섯 판 뒤에는 첫 판으로 돌아온다 (끝이 없다)')
ok(await p.js('document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight'), '화면 밖으로 넘치지 않는다')
ok(!(await p.js('window.__errs?.length')), '오류 없음')
await p.close()
