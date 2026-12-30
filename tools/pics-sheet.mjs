// 낱말 그림을 한 장에 늘어놓고 사진을 찍는다 (dev 서버를 켠 채): node tools/pics-sheet.mjs <사진 폴더> <낱말,낱말…>
import { open } from './cdp.mjs'
const [out, list] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: 1180, h: 820, out })
await p.until('!!window.game && game.getState().ready'); await p.sleep(800)
await p.js(`(async()=>{const m=await import('/src/english/pics.tsx');const rd=await import('/@id/react-dom/client');const createRoot=rd.createRoot||rd.default.createRoot;const rr=await import('/@id/react');const React=rr.createElement?rr:rr.default;
const d=document.createElement('div');d.id='sheet';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#f6ead9;display:grid;grid-template-columns:repeat(8,1fr);gap:10px;padding:14px;overflow:auto';document.body.appendChild(d);
createRoot(d).render(${JSON.stringify(list.split(','))}.map(w=>React.createElement('div',{key:w,style:{background:'linear-gradient(#fff8ec,#f3dfc3)',borderRadius:18,padding:8,textAlign:'center',font:'700 13px system-ui',color:'#6b5246'}},React.createElement('div',{style:{width:'100%',aspectRatio:'1'},className:'sheetpic'},m.PICS[w]),w)));
const st=document.createElement('style');st.textContent='.sheetpic>*{width:100%;height:100%;display:block;object-fit:contain}';document.head.appendChild(st)})()`)
await p.sleep(1500); await p.shot('sheet'); await p.close?.(); process.exit(0)
