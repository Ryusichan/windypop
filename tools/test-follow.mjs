// 따라 짓기를 처음부터 끝까지 놓아 보고, 집 안까지 걸어 들어간다: node tools/test-follow.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
await p.until('!!window.game && game.getState().ready')
for (const name of ['작은 집', '연못과 다리', '놀이공원', '얼음 궁전', '공주 성', '신나는 놀이터', '눈사람 마을', '과자 궁전']) {
  await p.js("game.getState().go('home')"); await p.sleep(300); await p.js("game.getState().go('blocks')"); await p.until(`!!document.querySelector('[aria-label="따라 짓기"]')`); await p.sleep(400)
  // 본보기는 '따라 짓기'나 '이어 짓기' 묶음 안에 있다
  for (const t of ['따라 짓기', '이어 짓기']) { if (await p.js(`!!document.querySelector('[aria-label="${name}"]')`)) break; await p.tap(`[aria-label="${t}"]`); await p.sleep(500) }
  await p.until(`!!document.querySelector('[aria-label="${name}"]')`); await p.sleep(400); await p.tap(`[aria-label="${name}"]`); await p.until("!!document.querySelector('.card.want')", 30000); await p.sleep(1800)
  let n = 0, stuck = 0; const last = () => p.js("(()=>{const b=game.getState().s.builds,m=b.reduce((m,x)=>x.at>(m?.at??0)?x:m,null);return m?m.blocks.length:0})()")
  const plan = await p.js(`(async()=>{const {PLANS}=await import('/src/blocks/plans.ts');const {centre}=await import('/src/blocks/grid.ts');const q=Object.values(PLANS).find(x=>x.name[0]==='${name}');return q.blocks.map(b=>[b.k,b.y,...centre(b)])})()`), left = [...plan], base = await last() && 0
  while (left.length && stuck < 6) { // 반짝이는 모양을 고르고, 안내 자리를 하나씩 누른다
    if (await p.js("!!document.querySelector('.card.want')")) await p.tap('.card.want')
    const k = left[0][0], y = left[0][1], i = left.findIndex((b) => b[0] === k && b[1] === y), b = left[i], before = n
    await p.tap(await p.where(b[2], b[3] + 0.5, b[4])); for (let t = 0; t < 25 && (n = await last()) <= before; t++) await p.sleep(160) /* 느린 컴퓨터: 놓일 때까지 4초쯤 기다린다 */; if (n > before) { left.splice(i, 1); stuck = 0 } else stuck++
  }
  const done = await p.js(`(async()=>{const {PLANS}=await import('/src/blocks/plans.ts');const q=Object.values(PLANS).find(x=>x.name[0]==='${name}').blocks,m=game.getState().s.builds.reduce((m,x)=>x.at>(m?.at??0)?x:m,null).blocks;return [q.filter(a=>!m.some(b=>a.k===b.k&&a.x===b.x&&a.z===b.z&&Math.abs(a.y-b.y)<.01)).length,m.length,q.length]})()`)
  console.log(done[0] === 0 ? '✓' : '✗', name, `남은 자리 ${done[0]}, 놓은 것 ${done[1]}/${done[2]}`); await p.sleep(600); await p.shot(`follow_${name.replace(/ /g, '')}`)
}
// 작은 집 안으로
await p.js("(()=>{const g=game.getState();const b=g.s.builds.find(x=>x.plan==='house');g.go('home');setTimeout(()=>g.go('blocks','play:'+b.id),300)})()"); await p.until("!!document.querySelector('[aria-label=\"사진 찍기\"]')"); await p.sleep(3500)
await p.tap(await p.where(-0.5, 0.2, 0.5)); await p.sleep(1500); await p.shot('inside0'); await p.sleep(7000); await p.shot('inside')
// 놀이터에서 타 보기
await p.js("(()=>{const g=game.getState();const b=g.s.builds.find(x=>x.plan==='yard');g.go('home');setTimeout(()=>g.go('blocks','play:'+b.id),300)})()"); await p.sleep(1000); await p.until("!!document.querySelector('[aria-label=\"사진 찍기\"]')"); await p.sleep(4000)
for (const [k, x, y, z, ms] of [['swing', -4, 0.6, -2.5, 5000], ['slide', 0.5, 1.2, -2, 4200], ['slide2', 0.5, 1.2, -2, 1500], ['tramp', 4, 0.4, -2, 5500]]) { await p.tap(await p.where(x, y, z)); await p.sleep(k === 'slide2' ? 5200 : ms); await p.shot('ride_' + k) }
await p.close()
