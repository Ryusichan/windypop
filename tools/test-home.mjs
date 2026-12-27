// 첫 화면: 방을 눌러 들어갔다 나온다: node tools/test-home.mjs <폴더> [폭 높이]
// 놀이 공간으로 묶인 방(꾸미기·블록·부엌·동물·잔치)은 방 대신 그 공간의 놀이 그림이 뜬다 (자세한 것은 test-home-spaces.mjs)
import { open } from './cdp.mjs'
const [out, w = 844, h = 390] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out, safe: W > H ? { left: 47, right: 47, top: 0, bottom: 21 } : { left: 0, right: 0, top: 47, bottom: 34 } })
await p.until('!!window.eye', 60000); await p.sleep(6000); await p.shot(`h${W}`)
const SPACE = ['fashion', 'blocks', 'cook', 'pets', 'party']
const R = W > H ? { fashion: [-3.5, 3.9], album: [0, 3.9], blocks: [3.5, 3.9], cook: [-3.5, 1.2], party: [0, 1.2], pets: [3.5, 1.2], village: [6.9, 0.3], garden: [-6.6, 0.1], art: [0, 6.2] } : { album: [-1.8, 6.5], blocks: [1.8, 6.5], fashion: [-1.8, 3.9], cook: [1.8, 3.9], party: [-1.8, 1.2], pets: [1.8, 1.2], village: [2.3, -0.75], garden: [-1.2, -1.8], art: [0, 9] }
for (const [k, [x, y]] of Object.entries(R)) {
  await p.tap(await p.where(x, y, 1.2)); await p.sleep(1600)
  const r = await p.js('game.getState().room')
  if (SPACE.includes(k)) { const n = await p.js("document.querySelectorAll('.spcard').length"); console.log(r === 'home' && n >= 3 ? '✓' : '✗', k, '놀이 그림', n); await p.tap('[aria-label="집으로"]'); await p.sleep(1800) }
  else { console.log(r === k ? '✓' : '✗', k, r); await p.js("game.getState().go('home')"); await p.sleep(3500) }
}
await p.close()
