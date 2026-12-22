// 영어 모험 낱말 그림 받기: node tools/english-pics.mjs
// 직접 그리기 어려운 낱말은 누구나 쓸 수 있게 공개된 그림 묶음(Twemoji, 그림은 CC-BY 4.0)에서 받아 src/english/emoji/<낱말>.svg 로 둔다.
// 인터넷에서 찾은 아무 그림이나 베끼지 않는다 (남의 그림이다). 라이선스가 분명한 묶음에서만 받고, 거기 없으면 pics.tsx 에 직접 그린다.
// 새 낱말은 아래 표에 "낱말: 그림 번호(유니코드)" 를 더하고 다시 돌린다. 이미 받은 것은 건너뛴다. 출처는 docs/소스와라이선스.md.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
const SRC = 'https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/'
const MAP = {
  // 1단계
  apple: '1f34e', ball: '26bd', cat: '1f431', dog: '1f436', rabbit: '1f430', bird: '1f426',
  book: '1f4d6', cup: '2615', bag: '1f392', hat: '1f452', shoe: '1f45f', dress: '1f457', hello: '1f44b',
}
// 장면 놀이(Mission.tsx)의 배경에 놓는 그림. 낱말 그림과 섞이지 않게 scene/ 에 따로 둔다
const SCENE = { catbody: '1f408', tree: '1f333', basket: '1f9fa', tulip: '1f337', blossom: '1f33c', dogbody: '1f415', rabbitbody: '1f407', house: '1f3e0', gift: '1f381', bell: '1f514' }
let made = 0
for (const [w, code, out] of [...Object.entries(MAP).map((x) => [...x, 'src/english/emoji']), ...Object.entries(SCENE).map((x) => [...x, 'src/english/scene'])]) {
  mkdirSync(out, { recursive: true })
  const to = `${out}/${w}.svg`; if (existsSync(to) && !process.argv.includes('--again')) continue
  const r = await fetch(SRC + code + '.svg'); if (!r.ok) { console.error('✗', w, code, r.status); continue }
  const t = await r.text(); if (!t.startsWith('<svg')) { console.error('✗', w, '그림이 아니다'); continue }
  writeFileSync(to, t); made++; console.log('✓', w, code, t.length + 'B')
}
console.log(`받은 그림 ${made}개 (표에 ${Object.keys(MAP).length + Object.keys(SCENE).length}개)`)
