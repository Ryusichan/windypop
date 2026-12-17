// 방마다 한 장면을 그리는 무게: node tools/weight.mjs   (부르기 400, 삼각형 40만 아래가 목표)
import { open } from './cdp.mjs'
const p = await open('http://localhost:5190/', { w: 844, h: 390 }); await p.until('!!window.game&&game.getState().ready')
await p.js("(async()=>{const {PLANS}=await import('/src/blocks/plans.ts');game.getState().edit(s=>{s.builds=Object.entries(PLANS).map(([k,p],i)=>({id:k,name:'',theme:p.theme,blocks:p.blocks,at:i+1}))})})()")
for (const r of ['home', 'village', 'party', 'pets', 'blocks:play:castle']) { const [a, ...b] = r.split(':'); await p.js(`game.getState().go('${a}'${b.length ? `,'${b.join(':')}'` : ''})`); await p.sleep(6000); console.log(r, await p.js('JSON.stringify({부르기:gl.info.render.calls,삼각형:gl.info.render.triangles,모양:gl.info.memory.geometries,그림:gl.info.memory.textures})')) }
await p.close()
