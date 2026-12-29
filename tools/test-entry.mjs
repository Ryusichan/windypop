// 집의 놀이 묶음에서 고른 놀이(entry)로 방이 그 놀이부터 여는지 본다 (살롱·요리·생각·놀이 마을): node tools/test-entry.mjs <사진 폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2)
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
const enter = async (room, entry) => { await p.js("game.getState().go('home')"); await p.sleep(700); await p.js(`game.setState({ room: '${room}', arg: undefined, entry: ${JSON.stringify(entry)} })`); await p.sleep(2200) }
const has = (sel) => p.js(`!!document.querySelector('${sel}')`)
const CASES = [
  ['salon', 'stage', '.stg-bar .stg-slot', '살롱 stage: 나만의 무대가 바로 (동작 칸이 보인다)'],
  ['salon', 'loom', '.loom', '살롱 loom: 무늬 직조기부터'],
  ['salon', 'dress', '.salon .stage .guest, .salon .tray, .salon .slots', '살롱 dress: 마음대로 꾸미기부터'],
  ['salon', 'zzz', '.invites', '살롱 모르는 값: 초대장부터'],
  ['cook', 'cafe', '.room.cafe', '요리 cafe: 카페부터'],
  ['cook', 'pizza', '.room:not(:has(.menu))', '요리 pizza: 피자 만들기부터'],
  ['cook', 'zzz', '.menu', '요리 모르는 값: 차림표부터'],
  ['think', 'clue', '.think:not(:has(.tmenu))', '생각 clue: 별이 사라진 방부터'],
  ['think', 'zzz', '.tmenu', '생각 모르는 값: 카드부터'],
  ['lab', 'letter', '.lab:not(:has(.lcard))', '놀이 마을 letter: 편지 우체국부터'],
]
for (const [room, entry, sel, msg] of CASES) {
  await enter(room, entry); await p.until(`!!document.querySelector('${sel}')`, 15000); await p.sleep(300) // 방을 처음 열 때는 오래 걸린다. 뜰 때까지 기다린다
  const extra = room === 'think' ? await p.js('window.thinkGame') : room === 'lab' ? JSON.stringify(await p.js('window.lab')) : ''
  ok(await has(sel) && !(await p.js('game.getState().entry')), msg + (extra ? ' ' + extra : ''))
  await p.shot(`${w}_${room}_${entry}`)
}
// 놀이에서 뒤로 가면 그 방의 차림표가 나온다 (entry 를 한 번만 읽었는지)
await enter('think', 'path'); await p.tap('[aria-label="뒤로"]'); await p.sleep(900)
ok(await has('.tmenu'), '생각: 바로 연 놀이에서 뒤로 가면 카드 차림표')
await p.close()
