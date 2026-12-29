// 영어 없는 안내 말 찾기 (기획 v3 P0-05): node tools/audit-en.mjs [폴더 이름: pets blocks ...]
// 코드에서 say('…') 를 모두 뽑아, 영어를 함께 주지 않은 말이 사전(core/en.json)·문장 틀로 영어가 되는지 dev 화면에 물어본다.
// 영어가 안 되는 말은 영어로 안내할 때 자막도 목소리도 나오지 않는다. 그런 말을 방(폴더)별로 찍는다.
// 못 보는 것: 변수에 담아 넘기는 말(say(x), say(...줄)), 조건으로 고르는 말. 그런 곳은 화면 시험 끝의 '영어 없음' 목록으로 본다.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { open } from './cdp.mjs'

const only = process.argv.slice(2), files = []
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f)) files.push(p) } }
walk('src')
const lines = [] // { file, ko, dyn }
for (const f of files) {
  const dir = f.replace(/\\/g, '/').split('/')[1]
  if (only.length && !only.includes(dir.replace(/\.tsx?$/, ''))) continue
  const s = readFileSync(f, 'utf8')
  for (const m of s.matchAll(/(?<![\w.])say\(\s*(['"`])/g)) {
    const q = m[1]; let i = m.index + m[0].length, t = ''
    while (i < s.length && s[i] !== q) { if (s[i] === '\\') { t += s[i + 1]; i += 2 } else t += s[i++] }
    let j = i + 1; while (/\s/.test(s[j])) j++
    if (s[j] !== ')') continue // 영어를 함께 줬다 (또는 이어 붙인 말)
    const dyn = q === '`' && t.includes('${')
    lines.push({ file: f.replace(/\\/g, '/').slice(4), ko: dyn ? t.replace(/\$\{[^}]*\}/g, '초코') : t, dyn })
  }
}
const p = await open('http://localhost:5190/', { w: 1180, h: 820, out: process.env.TEMP ?? '.' })
await p.until('typeof window.toEnglish === "function"', 60000)
const bad = await p.js(`(${JSON.stringify(lines.map((l) => l.ko))}).map((k) => window.toEnglish(k) === null)`)
await p.close()
const miss = lines.filter((_, i) => bad[i]), by = {}
for (const l of miss) (by[l.file] ??= new Set()).add((l.dyn ? '(이름 넣는 말) ' : '') + l.ko)
console.log(`\n영어를 함께 주지 않은 말 ${lines.length}개 가운데 영어가 안 되는 말 ${miss.length}개 (파일 ${Object.keys(by).length}개)`)
for (const [f, set] of Object.entries(by).sort()) { console.log(`\n== ${f} (${set.size})`); for (const k of set) console.log('  ' + k) }
process.exit(0)
