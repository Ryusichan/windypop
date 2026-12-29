// 집의 놀이 묶음 (기획서 v2.0 6개 놀이 공간): node tools/test-home-spaces.mjs <사진 폴더> [폭 높이]
// 방을 누르면 놀이 그림이 뜨는지, 그림이 모두 화면 안·56px 이상인지, '집으로'로 닫히는지,
// 그림을 누르면 그 놀이로 바로 들어가는지 (블록: 동물 친구 집·개울·그림 보고 짓기, 동물: 발자국·마음 읽기), 뒤로 나오면 메뉴부터인지
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n)
const R = { fashion: [-3.5, 3.9], blocks: [3.5, 3.9], cook: [-3.5, 1.2], party: [0, 1.2], pets: [3.5, 1.2] }
const N = { fashion: 6, blocks: 7, cook: 6, party: 5, pets: 6 }
const inView = (sel) => p.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&Math.min(r.width,r.height)>=56})`)
const home = async () => { await p.js("game.getState().go('home')"); await p.until('!!window.eye', 30000); await p.sleep(3500) }
const openSpace = async (k) => { await p.tap(await p.where(R[k][0], R[k][1], 1.2)); return p.until("document.querySelectorAll('.spcard').length>0", 4000) }
await p.until('!!window.game && game.getState().ready && !!window.eye', 60000)
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false}})"); await p.sleep(5000)
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
for (const k of Object.keys(R)) {
  await openSpace(k); await p.sleep(600)
  const n = await p.js("document.querySelectorAll('.spcard').length")
  ok(`${k}: 놀이 그림 ${n}장이 뜨고 방은 아직 안 열림`, n === N[k] && (await p.js('game.getState().room')) === 'home')
  ok(`${k}: 그림·단추가 모두 화면 안, 56px 이상`, await inView('.spcard, .spbar .btn')); await p.shot(`sp${W}_${k}`)
  await p.tap('[aria-label="집으로"]'); await p.sleep(1500)
  ok(`${k}: '집으로'를 누르면 닫힌다`, !(await p.js("!!document.querySelector('.spaces')")))
  await p.sleep(1200)
}
// 그림을 눌러 바로 들어가기
const into = async (k, label, room, test, name) => {
  // 무거운 방에서 막 돌아오면 카드가 늦게 뜬다. 뜰 때까지 기다린다
  // (놀이 마을처럼 무거운 방 뒤에는 집이 준비되기 전에 누른 것이 안 먹을 때가 있다. 그러면 아이처럼 한 번 더 누른다)
  for (let i = 0; i < 3; i++) { await openSpace(k); if (await p.until(`!!document.querySelector('.spcard[aria-label="${label}"]')`, 6000)) break; console.log('   카드가 안 떠서 다시 누름:', label); await p.sleep(2500) }
  await p.sleep(500); await p.tap(`.spcard[aria-label="${label}"]`)
  ok(`${name}: ${room} 이 열린다`, await p.until(`game.getState().room==='${room}'`, 4000))
  if (test) ok(`${name}: 그 놀이가 바로 열린다`, await p.until(test, 15000))
  ok(`${name}: 다 읽은 뒤 entry 가 비었다`, !(await p.js('game.getState().entry')))
  await p.shot(`sp${W}_in_${name}`); await home()
}
await into('blocks', '개울 건너기', 'blocks', "!!document.querySelector('.touch canvas') && (window.caps??[]).some(c=>c.includes('개울 건너편'))", '개울')
await into('blocks', '그림 보고 짓기', 'blocks', "!!document.querySelector('.lookcard')", '그림보고')
await into('blocks', '동물 친구 집', 'blocks', "!!document.querySelector('.touch canvas')", '동물집')
await into('blocks', '따라 짓기', 'blocks', `!!document.querySelector('[aria-label="그림 보고 짓기"]')`, '따라짓기')
await into('pets', '마음 읽기', 'pets', '!!window.mind', '마음')
await into('pets', '발자국 따라가기', 'pets', "!!document.querySelector('.tracksroom')", '발자국')
await into('pets', '정원', 'garden', null, '정원')
await into('party', '놀이 마을', 'lab', null, '놀이마을')
await into('fashion', '그림 그리기', 'art', null, '그림')
// 방이 아직 열리는 중(구름 화면)에 집으로 돌아와도 집이 굳지 않는다 (리액트가 숨겨 둔 예전 집을 다시 쓰는 경우. 2026-12-29 고침)
await openSpace('party'); await p.until("!!document.querySelector('.spcard[aria-label=\"우리 마을\"]')", 8000); await p.sleep(500)
p.js("new Promise(r=>{const t=setInterval(()=>{if(game.getState().room==='village'){clearInterval(t);game.getState().go('home');r(1)}},4)})")
await p.tap('.spcard[aria-label="우리 마을"]'); await p.sleep(5000)
ok('방이 열리기 전에 집으로 돌아오면 카드가 닫혀 있고 집은 처음 모습', (await p.js("game.getState().room")) === 'home' && !(await p.js("!!document.querySelector('.spaces')")))
await openSpace('fashion'); ok('그 뒤에도 방을 누르면 그 방의 카드가 뜬다', await p.until("!!document.querySelector('.spcard[aria-label=\"그림 그리기\"]')", 6000)); await p.tap('[aria-label="집으로"]'); await p.sleep(2500)
// 뒤로 나왔다가 다시 열면 메뉴부터 (entry 를 한 번만 읽는다)
await openSpace('blocks'); await p.until("!!document.querySelector('.spcard[aria-label=\"그림 보고 짓기\"]')", 8000); await p.sleep(600); await p.tap('.spcard[aria-label="그림 보고 짓기"]'); await p.until("!!document.querySelector('.lookcard')", 15000)
await home(); await p.js("game.getState().go('blocks')"); await p.sleep(2500)
ok('같은 방을 다시 열면 놀이 메뉴부터 (바로 들어가기는 한 번만)', !(await p.js("!!document.querySelector('.lookcard')")) && await p.js(`!!document.querySelector('[aria-label="마음대로 짓기"]')`))
await p.close()
