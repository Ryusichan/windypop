import { open } from './cdp.mjs'
// 영어 모험 12일째 공연 사진이 사진첩에 진짜 그림으로 남는지, 열리고 지워지는지: node tools/test-english-photo.mjs <사진 폴더> [폭 높이]
const out = process.argv[2], W = +process.argv[3] || 1180, H = +process.argv[4] || 820, ok = (n, v) => console.log(v ? '✓' : '✗', n)
const p = await open('http://localhost:5190/', { w: W, h: H, out })
await p.until('!!window.game && game.getState().ready'); await p.until("!!document.querySelector('[aria-label=\"영어 모험\"]')"); await p.sleep(800)
// 공연의 마지막 칸(내 공연)부터 연다
await p.js("game.getState().edit(s=>{s.english={...s.english,at:{day:'L01D12',step:4,m:1}}})"); await p.tap('[aria-label="영어 모험"]'); await p.sleep(900)
await p.tap('.enode[data-day="L01D12"]'); await p.until('!!window.show'); await p.sleep(3500)
// 친구 하나를 앞에 세우고 찍는다
await p.tap(await p.where(-1.5, 0.1, 0)); await p.sleep(900)
const n0 = await p.js('game.getState().s.photos.length'); await p.tap('[aria-label="사진 찍기"]'); ok('사진을 찍으면 찍은 사진을 보여 준다', await p.until("!!document.querySelector('.shot img')", 6000)); await p.sleep(600)
await p.tap('[aria-label="좋아요"]'); await p.sleep(400); await p.tap('[aria-label="사진 찍기"]'); await p.until("!!document.querySelector('.shot img')", 6000); await p.sleep(600); await p.tap('[aria-label="좋아요"]'); await p.sleep(400)
ok('두 번 찍으면 두 장이 남는다', await p.js(`game.getState().s.photos.length===${n0}+2`))
// 사진첩에서 연다
await p.js("game.getState().go('album','photos')"); await p.until("document.querySelectorAll('.snapcard').length>=2"); await p.sleep(1200); await p.shot(`ph${W}_album`)
await p.tap('.snapcard'); ok('사진첩에서 누르면 크게 열린다', await p.until("!!document.querySelector('.bigpic img, .bigpic canvas')", 5000)); await p.sleep(1200); await p.shot(`ph${W}_big`)
// 검은 사진·빈 사진이 아닌지: 가운데 줄의 색을 읽어 밝기와 색 가짓수를 본다
const px = await p.js(`(async()=>{const el=document.querySelector('.bigpic img, .bigpic canvas');if(el.tagName==='IMG'&&!el.complete)await new Promise(r=>el.onload=r);const c=document.createElement('canvas');c.width=60;c.height=40;const g=c.getContext('2d');g.drawImage(el,0,0,60,40);const d=g.getImageData(0,0,60,40).data;let sum=0;const set=new Set();for(let i=0;i<d.length;i+=4){sum+=d[i]+d[i+1]+d[i+2];set.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4))}return [Math.round(sum/(d.length/4*3)),set.size,el.naturalWidth||el.width]})()`)
ok(`사진이 검거나 비어 있지 않다 (밝기 ${px[0]}, 색 ${px[1]}가지, 너비 ${px[2]})`, px[0] > 60 && px[1] > 12 && px[2] >= 600)
const n1 = await p.js('game.getState().s.photos.length')
await p.tap('.shot .btn.hold', 300); await p.sleep(400); ok('짧게 누르면 치워지지 않는다', await p.js(`game.getState().s.photos.length===${n1}`))
await p.tap('.shot .btn.hold', 1600); await p.sleep(700); ok('길게 누르면 사진이 휴지통으로 간다', await p.js(`game.getState().s.photos.length===${n1}-1 && game.getState().s.trash.some(t=>t.kind==='photo')`))
console.log(JSON.stringify(p.errors ?? [])); await p.close(); process.exit(0)
