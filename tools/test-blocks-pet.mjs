// 블록 '따라 짓기'의 동물 친구 집을 진짜 터치로: node tools/test-blocks-pet.mjs <폴더> [폭 높이]
// 바닥 → 벽 → 문 → 창문 → 침대 → 지붕 차례로 반짝이는 블록을 놓고, 다 지으면 동물 친구가 문으로 들어가 쉬는지 본다
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`bpet${W}_${n}`)
const heard = (t, ms = 8000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))`, ms)
await p.until('!!window.game && game.getState().ready')
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false};s.builds=s.builds.filter(b=>b.plan!=='pet')})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")
const friend = await p.js("(()=>{const s=game.getState().s;const f=s.pets.find(p=>p.id===s.pet)??s.pets[0];return f&&{id:f.id,name:f.name}})()")
await p.js("game.getState().go('blocks')"); await p.until(`!!document.querySelector('[aria-label="따라 짓기"]')`, 20000); await p.sleep(400)
await p.tap('[aria-label="따라 짓기"]'); await p.until(`!!document.querySelector('[aria-label="동물 친구 집"]')`, 10000); await p.sleep(400)
ok('따라 짓기에 동물 친구 집이 있다', true); await shot('menu')
await p.tap('[aria-label="동물 친구 집"]'); await p.until("!!document.querySelector('.touch canvas')"); await p.sleep(3000)
ok('먼저 바닥을 놓자고 한다', await heard('먼저 넓은 바닥'))
// 다음에 놓을 블록과 그 자리 (본보기에서 아직 안 놓은 첫 것)
const next = () => p.js(`(async()=>{const {PLANS}=await import('/src/blocks/plans.ts'),{centre}=await import('/src/blocks/grid.ts');const b=game.getState().s.builds.find(b=>b.plan==='pet');const have=b?.blocks??[];const t=PLANS.pet.blocks.find(q=>!have.some(o=>o.k===q.k&&o.x===q.x&&o.z===q.z&&Math.abs(o.y-q.y)<.01));if(!t)return null;const c=centre(t);return [t.k,c[0],t.y+0.4,c[2]]})()`)
for (let i = 0; i < 24; i++) {
  const t = await next(); if (!t) break
  const [k, x, y, z] = t
  // 반짝이는 블록 카드를 고른다 (이미 고른 블록이면 반짝임이 없다)
  if (await p.until("!!document.querySelector('.card.want')", 4000)) { await p.tap('.card.want'); await p.sleep(250) }
  await p.tap(await p.where(x, y, z)); await p.sleep(700)
  const n = await next(); if (n && n[0] === k && n[1] === x && n[3] === z) { console.log('  놓이지 않음:', k, x, z); await shot('stuck'); break }
}
ok('본보기를 다 놓았다', !(await next()))
ok('문 차례에 문 이야기를 한다', await heard('드나들 문'))
ok('지붕 차례에 지붕 이야기를 한다', await heard('큰 지붕'))
ok('다 지으면 그 친구의 집이 됐다고 말한다', await heard('집이 다 됐어', 6000))
ok('그 친구에게 선물한 것으로 저장된다', friend && await p.js(`game.getState().s.builds.find(b=>b.plan==='pet')?.pet===${JSON.stringify(friend?.id)}`))
ok('저절로 들어가 본다', await p.until(`!!document.querySelector('[aria-label="다른 동물"]')`, 10000)); await p.sleep(1500); await shot('gift')
ok('친구가 문으로 들어가 지붕 밑에서 쉰다', await heard('새 집에서 코 자네', 30000)); await shot('rest')
await p.close()
