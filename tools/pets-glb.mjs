// 동물 친구 모델을 놀이용으로 담는다: node tools/pets-glb.mjs <원본.glb> <담을 곳.glb> [뺄 움직임,…|-] [삼각형 남길 비율]
// 뺄 움직임을 안 주면 Smooth Pets 의 것(die,hit,…)을 뺀다. '-' 를 주면 하나도 빼지 않는다.
// 그다음 gltf-transform 으로 가볍게 한다: 움직임 키 줄이기, 같은 것 합치기, (비율을 주면) 삼각형 줄이기, 속 그림 1024px webp, meshopt 압축.
// meshopt 압축 풀기는 drei useGLTF 안에 들어 있어 인터넷 없이 열린다.
// 놀이 규칙(실패 없음, 아프거나 죽지 않음)에 맞지 않는 움직임을 빼고, 쓰지 않게 된 데이터를 버린다.
import { readFileSync, writeFileSync, mkdirSync, statSync, mkdtempSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'

const [src, out = 'public/pets/smooth.glb', drop = 'die,hit,attack,kick,throw,block,cry', simplify] = process.argv.slice(2)
const DROP = new Set(drop === '-' ? [] : drop.split(','))

const b = readFileSync(src), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl).toString('utf8'))
const bin = b.subarray(20 + jl + 8, 20 + jl + 8 + b.readUInt32LE(20 + jl))
const before = j.animations.map((a) => a.name)
j.animations = j.animations.filter((a) => !DROP.has(a.name) && !DROP.has(a.name.split('|').pop()))

// 아직 쓰는 accessor, bufferView 를 모은다
const acc = new Set(), views = new Set()
for (const m of j.meshes) for (const p of m.primitives) { Object.values(p.attributes).forEach((i) => acc.add(i)); if (p.indices != null) acc.add(p.indices); (p.targets ?? []).forEach((t) => Object.values(t).forEach((i) => acc.add(i))) }
for (const s of j.skins ?? []) if (s.inverseBindMatrices != null) acc.add(s.inverseBindMatrices)
for (const a of j.animations) for (const s of a.samplers) { acc.add(s.input); acc.add(s.output) }
for (const i of acc) if (j.accessors[i].bufferView != null) views.add(j.accessors[i].bufferView)
for (const im of j.images ?? []) if (im.bufferView != null) views.add(im.bufferView)

// 새 번호로 다시 쌓는다 (4바이트 맞춤)
const vMap = new Map(), parts = []; let at = 0
const newViews = [...views].sort((x, y) => x - y).map((i, k) => {
  vMap.set(i, k); const v = j.bufferViews[i], data = bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)
  const pad = (4 - (at % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); at += pad }
  const nv = { ...v, buffer: 0, byteOffset: at }; parts.push(data); at += data.length; return nv
})
const aMap = new Map()
const newAcc = [...acc].sort((x, y) => x - y).map((i, k) => { aMap.set(i, k); const a = { ...j.accessors[i] }; if (a.bufferView != null) a.bufferView = vMap.get(a.bufferView); return a })
for (const m of j.meshes) for (const p of m.primitives) { for (const k in p.attributes) p.attributes[k] = aMap.get(p.attributes[k]); if (p.indices != null) p.indices = aMap.get(p.indices); (p.targets ?? []).forEach((t) => { for (const k in t) t[k] = aMap.get(t[k]) }) }
for (const s of j.skins ?? []) if (s.inverseBindMatrices != null) s.inverseBindMatrices = aMap.get(s.inverseBindMatrices)
for (const a of j.animations) for (const s of a.samplers) { s.input = aMap.get(s.input); s.output = aMap.get(s.output) }
for (const im of j.images ?? []) if (im.bufferView != null) im.bufferView = vMap.get(im.bufferView)
j.accessors = newAcc; j.bufferViews = newViews
const pad = (4 - (at % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); at += pad }
const body = Buffer.concat(parts); j.buffers = [{ byteLength: body.length }]
j.asset.extras = { ...j.asset.extras, note: 'windypop: removed clips ' + [...DROP].join(',') }

let json = Buffer.from(JSON.stringify(j)); const jp = (4 - (json.length % 4)) % 4; if (jp) json = Buffer.concat([json, Buffer.alloc(jp, 0x20)])
const head = Buffer.alloc(12); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + json.length + 8 + body.length, 8)
const ch = (len, type) => { const c = Buffer.alloc(8); c.writeUInt32LE(len, 0); c.write(type, 4); return c }
mkdirSync(dirname(out), { recursive: true })
const tmp = mkdtempSync(join(tmpdir(), 'pets-')), step = (i) => join(tmp, i + '.glb')
writeFileSync(step(0), Buffer.concat([head, ch(json.length, 'JSON'), json, ch(body.length, 'BIN\0'), body]))
// gltf-transform 단계들 (판을 고정해 둔다)
const cmds = [['resample'], ['prune'], ['dedup'], ['weld'], ...(simplify ? [['simplify', '--ratio', simplify, '--error', '0.002']] : []), ['resize', '--width', '1024', '--height', '1024'], ['webp'], ['meshopt', '--level', 'medium']]
cmds.forEach((c, i) => execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['-y', '@gltf-transform/cli@4.5.1', c[0], step(i), step(i + 1), ...c.slice(1)], { stdio: 'ignore', shell: process.platform === 'win32' }))
writeFileSync(out, readFileSync(step(cmds.length))); rmSync(tmp, { recursive: true, force: true })
console.log(`${before.length} → ${j.animations.length} 움직임 (${before.filter((n) => DROP.has(n) || DROP.has(n.split('|').pop())).join(', ') || '뺀 것 없음'})`, (b.length / 1e6).toFixed(2), '→', (statSync(out).size / 1e6).toFixed(2), 'MB')
console.log('남은 움직임:', j.animations.map((a) => a.name).join(', '))
