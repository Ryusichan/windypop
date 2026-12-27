// 화면 확인 도구: 창 없는 Edge 를 띄우고 "진짜 터치 입력"으로 논다.
// 쓰는 법: import { open } from './cdp.mjs'; const p = await open('http://localhost:5190/', { w: 844, h: 390 })
import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { calm } from './calm.mjs'

const EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ── PC 가 느려지지 않게 ──
// 1. 시험과 시험이 띄운 Edge 는 코어 4개 안에서만, 보통보다 낮은 차례로 돈다 (tools/calm.mjs. CORES 로 바꾼다).
calm()
// 2. 그림은 그래픽카드로 그린다. 전에는 CPU 로 그려서(swiftshader) 시험 하나가 코어를 거의 다 썼다. 그래픽카드가 없는 곳에서는 SOFT=1 을 준다.
const DRAW = process.env.SOFT ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
// 3. 화면 시험은 PC 전체에서 한 번에 하나만 돈다. 다른 창(다른 Claude)이 돌리는 중이면 끝날 때까지 기다린다.
const LOCK = join(tmpdir(), 'windypop-test.lock')
const holder = () => { try { return +readFileSync(LOCK, 'utf8') || 0 } catch { return 0 } }
const alive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }
async function turn() {
  if (holder() === process.pid) return
  for (let said = false; ;) {
    try { writeFileSync(LOCK, String(process.pid), { flag: 'wx' }); break } catch { /* 누가 잡고 있다 */ }
    const pid = holder()
    if (!pid || !alive(pid)) { try { rmSync(LOCK) } catch { /* 방금 다른 시험이 치웠다 */ } await sleep(200); continue } // 죽은 시험이 남긴 표시는 치운다
    if (!said) { console.log('다른 화면 시험이 도는 중이라 기다린다 (한 번에 하나씩)'); said = true }
    await sleep(3000)
  }
  process.on('exit', () => { try { if (holder() === process.pid) rmSync(LOCK) } catch { /* 이미 없음 */ } })
}

export async function open(url, { w = 1024, h = 700, out = '.', safe, args = [] } = {}) {
  await turn()
  const dir = mkdtempSync(join(tmpdir(), 'lwh-')), port = 9400 + Math.floor(Math.random() * 500)
  mkdirSync(out, { recursive: true })
  const proc = spawn(EDGE, ['--headless=new', ...DRAW, '--mute-audio', '--lang=en-US', /* 기기 언어를 영어로 고정: 안내 말이 기기 언어를 따르므로(저장 22판) PC 언어에 따라 시험이 달라지지 않게 */ '--autoplay-policy=no-user-gesture-required', ...args, `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, 'about:blank'], { stdio: 'ignore' })
  // 도중에 멈춰도 내가 띄운 창은 꼭 닫는다
  process.on('exit', () => { try { execFileSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' }) } catch { /* 이미 끝남 */ } })
  let t
  for (let i = 0; i < 60 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page') } catch { /* 아직 */ } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  let id = 0
  const wait = new Map(), errors = [], noEn = new Set()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id) { wait.get(d.id)?.(d); wait.delete(d.id) }
    else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text)
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 400))
    // 영어 사전에 없는 안내 (voice.ts): 끝날 때 모아서 보여 준다
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'warning' && d.params.args[0]?.value === '[영어 없음]') noEn.add(String(d.params.args[1]?.value))
  }
  const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true })
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  if (safe) await send('Emulation.setSafeAreaInsetsOverride', { insets: safe })
  await send('Page.navigate', { url })
  const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value }
  /** 선택자 또는 [x,y]. 실제로 그 자리에서 맨 위에 있는 것이 그 요소인지도 본다 */
  const at = async (s) => {
    if (Array.isArray(s)) return s
    const r = await js(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return null;e.scrollIntoView({block:'nearest',inline:'nearest'});const b=e.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,h=document.elementFromPoint(x,y);return {x,y,ok:!!h&&(e.contains(h)||h.contains(e)),by:h&&(h.getAttribute('aria-label')||h.className?.baseVal||h.className||h.tagName)}})()`)
    if (!r) throw new Error('없음: ' + s)
    if (!r.ok) console.log('⚠ 가려짐:', s, '위에', r.by)
    return [r.x, r.y]
  }
  const T = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) })
  const p = {
    js, send, errors, sleep, at,
    async tap(s, ms = 40) { const q = await at(s); await T('touchStart', [q]); await sleep(ms); await T('touchEnd', []); await sleep(120) },
    /** 점들을 이어 손가락을 움직인다 */
    async path(pts, ms = 16) { await T('touchStart', [pts[0]]); for (const q of pts.slice(1)) { await T('touchMove', [q]); await sleep(ms) } await T('touchEnd', []); await sleep(120) },
    async drag(a, b, n = 14, ms = 16) { const [x, y] = await at(a), [u, v] = await at(b); await p.path(Array.from({ length: n + 1 }, (_, i) => [x + (u - x) * i / n, y + (v - y) * i / n]), ms) },
    /** 문지르기: 가운데와 폭·높이 안을 지그재그로 */
    async rub([x, y], rw, rh, rows = 5, ms = 10) { const q = []; for (let i = 0; i < rows; i++) for (let k = 0; k <= 8; k++) q.push([x + (i % 2 ? 1 : -1) * rw * (k / 4 - 1), y - rh + (2 * rh * i) / Math.max(1, rows - 1)]); await p.path(q, ms) },
    async circle([x, y], r, turns = 4, ms = 10) { await p.path(Array.from({ length: turns * 16 + 1 }, (_, i) => [x + Math.cos(i * Math.PI / 8) * r, y + Math.sin(i * Math.PI / 8) * r]), ms) },
    async pinch([x, y], a, b) { for (let i = 0; i <= 10; i++) { const d = a + (b - a) * i / 10; await T(i ? 'touchMove' : 'touchStart', [[x - d, y], [x + d, y]]); await sleep(16) } await T('touchEnd', []) },
    /** 3D 자리 → 화면 자리 (개발 화면에서만) */
    async where(x, y, z) { return js(`(()=>{const r=eye.el.getBoundingClientRect(),v=eye.camera.position.clone().set(${x},${y},${z}).project(eye.camera);return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]})()`) },
    async shot(name) { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, name + '.png'), Buffer.from(r.result.data, 'base64')) },
    async until(expr, ms = 20000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await js(expr)) return true; await sleep(200) } console.log('⚠ 기다렸지만 안 됨:', expr, [...new Set(errors)].slice(0, 3).join('\n')); return false },
    async close() { if (noEn.size) console.log('영어 없음 ' + noEn.size + '개\n' + [...noEn].join('\n')); if (errors.length) console.log('오류 ' + errors.length + '개\n' + [...new Set(errors)].slice(0, 6).join('\n---\n')); ws.close(); try { execFileSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' }) } catch { /* 이미 끝남 */ } await sleep(400); try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) } catch { /* 임시 폴더 */ } },
  }
  return p
}
