// 집 앞마당의 글자 블록을 눌러 영어 모험에 들어가는지: node tools/test-english-home.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n)
await p.until('!!window.eye', 60000); await p.sleep(5000); await p.shot(`eh${W}`)
const at = W > H ? [2.7, 3.5] : [-1.7, 4.4], c = await p.where(at[0], 0.4, at[1])
ok('글자 블록이 화면 안에 있다', c[0] > 60 && c[0] < W - 60 && c[1] > 60 && c[1] < H - 40)
await p.tap(c); await p.sleep(1800)
ok('글자 블록을 누르면 영어 모험이 열린다', (await p.js('game.getState().room')) === 'english')
await p.js("game.getState().go('home')"); await p.until('!!window.eye', 30000); await p.sleep(3500)
// 바로 뒤의 1층 방(동물 방)은 여전히 눌린다
await p.tap(await p.where(W > H ? 3.5 : 1.8, 1.4, 1.2)); await p.sleep(1600)
ok('뒤의 동물 방도 그대로 눌린다', (await p.js('game.getState().room')) === 'pets')
await p.close()
