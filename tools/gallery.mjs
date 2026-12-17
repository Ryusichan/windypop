// 그림 모음 사진 찍기: node tools/gallery.mjs <담을 폴더> [이름…]
import { open } from './cdp.mjs'
const [out, ...names] = process.argv.slice(2)
for (const n of names.length ? names : ['hair', 'dress', 'sep', 'acc', 'icon']) {
  const p = await open('http://localhost:5190/#gallery' + (n === 'hair' ? '' : '-' + n), { w: 1220, h: n === 'hair' || n === 'sep' ? 640 : 980, out })
  await p.sleep(n === "pets" ? 9000 : 2500); await p.shot('g_' + n); await p.close()
}
