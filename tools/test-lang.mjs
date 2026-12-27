// 안내하는 말이 기기 언어를 따르는지 (저장 22판): node tools/test-lang.mjs <폴더> [폭 높이]
// 영어 기기 → 영어 자막, 한국어 기기 → 한국어 자막. 보호자 방에서 말을 직접 고르면 다시 열어도 그대로, '기기 언어'를 고르면 다시 기기를 따른다
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const ok = (n, v) => console.log(v ? '✓' : '✗', n)
const S = (p, k) => p.js(`game.getState().${k}`)
const ready = async (p) => { await p.until('!!window.game && game.getState().ready', 60000); await p.sleep(2500) }
const cap = (p) => p.js("document.querySelector('.caption')?.textContent || ''")
const gate = async (p) => {
  await p.js("game.getState().go('parent')"); await p.until("!!document.querySelector('.gate')")
  const n = await p.js("(()=>{const [a,b]=document.querySelector('.gate p').textContent.match(/\\d+/g).map(Number);return [...document.querySelectorAll('.answers button')].findIndex(x=>+x.textContent===a*b)+1})()")
  await p.tap(`.answers button:nth-child(${n})`); await p.until("!!document.querySelector('.parentbox')", 4000)
}
// ---- 영어 기기
let p = await open('http://localhost:5190/', { w: W, h: H, out })
await ready(p)
ok('영어 기기: 기기 언어가 영어로 잡힌다', (await p.js('navigator.language')).startsWith('en'))
ok('처음 열면 "기기 언어"가 켜져 있고 영어로 말한다', (await S(p, 's.set.auto')) === true && (await S(p, 's.set.english')) === true)
ok('집의 첫 자막이 영어', /Where do we play/.test(await cap(p)))
await gate(p)
ok('보호자 방: 안내하는 말 칸이 넷, "기기 언어"가 골라져 있다', (await p.js("document.querySelectorAll('.langs .pill').length")) === 4 && await p.js("!document.querySelector('[data-lang=auto]').classList.contains('light') && [...document.querySelectorAll('.langs .pill.light')].length===3")); await p.shot(`lang${W}_parent`)
await p.tap('[data-lang=ko]'); await p.sleep(300)
ok('"한국어"를 고르면 기기 언어 따르기가 꺼지고 한국어로', (await S(p, 's.set.auto')) === false && (await S(p, 's.set.english')) === false && await p.js("!document.querySelector('[data-lang=ko]').classList.contains('light') && document.querySelector('[data-lang=auto]').classList.contains('light')"))
await p.sleep(1200); await p.js('location.reload()'); await ready(p)
ok('다시 열어도 고른 한국어 그대로 (영어 기기인데도)', (await S(p, 's.set.english')) === false && (await S(p, 's.set.auto')) === false && /어서 와/.test(await cap(p)))
await gate(p); await p.tap('[data-lang=auto]'); await p.sleep(300)
ok('"기기 언어"를 다시 고르면 기기(영어)를 따른다', (await S(p, 's.set.auto')) === true && (await S(p, 's.set.english')) === true)
// 예전 저장(판 21, 영어·섞어서 꺼짐)은 기기 언어로 옮겨진다
await p.sleep(1200)
await p.js(`new Promise((ok)=>{const q=indexedDB.open('lwh');q.onsuccess=()=>{const st=q.result.transaction('save','readwrite').objectStore('save'),g=st.get('now');g.onsuccess=()=>{const s=g.result;s.v=21;delete s.set.auto;s.set.english=false;s.set.mix=true;st.put(s,'now').onsuccess=()=>ok(1)}}})`)
await p.js('location.reload()'); await ready(p)
ok('판 21 저장을 열면 "기기 언어"로 옮겨진다 (영어 기기 → 영어, 섞어서 꺼짐). 만든 것은 그대로', (await S(p, 's.set.auto')) === true && (await S(p, 's.set.english')) === true && (await S(p, 's.set.mix')) === false && (await S(p, 's.v')) === 22)
await p.close()
// ---- 한국어 기기
p = await open('http://localhost:5190/', { w: W, h: H, out, args: ['--lang=ko-KR'] })
await ready(p)
ok('한국어 기기: 기기 언어가 한국어로 잡힌다', (await p.js('navigator.language')).startsWith('ko'))
ok('처음 열면 한국어로 말한다', (await S(p, 's.set.auto')) === true && (await S(p, 's.set.english')) === false && /어서 와/.test(await cap(p))); await p.shot(`lang${W}_ko`)
await p.close()
