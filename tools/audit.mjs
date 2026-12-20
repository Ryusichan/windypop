// 모든 방을 열어 사진을 찍고 누르는 곳을 잰다: node tools/audit.mjs <폴더> [폭 높이]
// 재는 것: 짧은 쪽이 56px 보다 작은 곳, 이름표(aria-label) 없는 곳, 그림 없이 글자만 있는 곳
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
await p.until('!!window.game && game.getState().ready')
const ROOMS = ['home', 'fashion', 'salon', 'cook', 'blocks', 'pets', 'album', 'art', 'party', 'garden', 'village', 'parent']
const measure = `(() => { const r = []; for (const e of document.querySelectorAll('button,[role=button],a,input')) { const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.pointerEvents === 'none') continue
  const pic = !!e.querySelector('svg,img,canvas'), txt = (e.textContent || '').trim()
  r.push({ l: e.getAttribute('aria-label') || '', w: Math.round(b.width), h: Math.round(b.height), pic, txt: txt.slice(0, 20), c: e.className && e.className.baseVal === undefined ? String(e.className).slice(0, 30) : '' }) } return r })()`
for (const room of ROOMS) {
  await p.js(`game.getState().go('${room}')`); await p.sleep(room === 'home' ? 9000 : 7000)
  await p.shot(`a${W}_${room}`)
  const bs = await p.js(measure)
  const small = bs.filter((b) => Math.min(b.w, b.h) < 56), noLabel = bs.filter((b) => !b.l), textOnly = bs.filter((b) => !b.pic && b.txt)
  console.log(`== ${room}: 누르는 곳 ${bs.length}`)
  if (small.length) console.log('  작다:', small.map((b) => `${b.l || b.txt || b.c}(${b.w}x${b.h})`).join(', '))
  if (noLabel.length) console.log('  이름표 없음:', noLabel.map((b) => `${b.txt || b.c}(${b.w}x${b.h})`).join(', '))
  if (textOnly.length) console.log('  글자만:', textOnly.map((b) => b.txt).join(', '))
  console.log('  이름:', bs.map((b) => b.l).filter(Boolean).join(' | '))
}
console.log('오류:', p.errors.join('\n'))
await p.close()
