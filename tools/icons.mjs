// 앱 아이콘 만들기 (그림은 아래 SVG): node tools/icons.mjs   — 개발 서버가 켜져 있어야 한다
import { mkdirSync, writeFileSync } from 'node:fs'
import { open } from './cdp.mjs'
const art = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${100 + pad * 2} ${100 + pad * 2}"><rect x="-60" y="-60" width="220" height="220" fill="#bfe6fa"/><ellipse cx="50" cy="112" rx="95" ry="38" fill="#c4e8a9"/><rect x="20" y="44" width="60" height="42" rx="6" fill="#fffaf3"/><path d="M12 48 50 14 88 48Z" fill="#ff9db5" stroke="#ff9db5" stroke-width="8" stroke-linejoin="round"/><path d="M40 86V68C40 55 60 55 60 68V86Z" fill="#ffc98f"/><circle cx="55.500" cy="73" r="2" fill="#fff"/><path d="M50 45C34 34 42 22 50 30 58 22 66 34 50 45Z" fill="#fff"/><rect x="26" y="56" width="10" height="11" rx="3" fill="#9fd6f7"/><rect x="64" y="56" width="10" height="11" rx="3" fill="#9fd6f7"/><circle cx="16" cy="84" r="5" fill="#ffdf7e"/><circle cx="84" cy="85" r="5" fill="#c9b3f2"/></svg>`
mkdirSync('public/icons', { recursive: true })
const p = await open('http://localhost:5190/#gallery-none', { w: 400, h: 300, out: '.' })
for (const [name, size, pad] of [['icon-64', 64, 0], ['icon-180', 180, 4], ['icon-192', 192, 0], ['icon-512', 512, 0], ['mask-512', 512, 16]]) {
  const u = await p.js(`(async()=>{const i=new Image(${size},${size});i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(${JSON.stringify(art(pad))});await i.decode();const c=document.createElement('canvas');c.width=c.height=${size};c.getContext('2d').drawImage(i,0,0,${size},${size});return c.toDataURL('image/png')})()`)
  writeFileSync(`public/icons/${name}.png`, Buffer.from(u.split(',')[1], 'base64'))
}
await p.close()
