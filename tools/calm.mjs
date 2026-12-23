// PC 가 느려지지 않게: 무거운 일(화면 시험·빌드·타입 검사)이 쓸 수 있는 CPU 에 한도를 둔다.
//  - 코어 한도: 이 일과 이 일이 띄운 프로그램(Edge·vite·tsc)은 코어 CORES 개(기본 4개) 안에서만 돈다. 12코어 PC 라면 아무리 바빠도 전체의 1/3 이다.
//  - 차례: '보통보다 낮게' 돌아서, 다른 프로그램이 CPU 를 쓰려 하면 양보한다.
// 화면 시험(tools/cdp.mjs)은 저절로 이 한도를 쓴다. 빌드와 타입 검사는 앞에 붙여 돌린다:
//   node tools/calm.mjs npm run build        node tools/calm.mjs npx tsc --noEmit
// 한도를 바꾸려면 CORES=6 처럼 준다. 윈도우가 아닌 곳(배포 서버)에서는 아무 일도 하지 않는다.
import { execFileSync, spawnSync } from 'node:child_process'
import { cpus, setPriority, constants } from 'node:os'
import { fileURLToPath } from 'node:url'

let done = false
/** 지금 이 프로세스에 한도를 건다. 뒤에 띄우는 프로그램은 한도를 물려받는다 */
export function calm() {
  if (done || process.platform !== 'win32') return
  done = true
  try { setPriority(constants.priority.PRIORITY_BELOW_NORMAL) } catch { /* 못 낮춰도 일은 된다 */ }
  const all = cpus().length, n = Math.max(1, Math.min(all, +process.env.CORES || 4))
  if (n >= all) return
  // 뒤쪽 코어 n 개만 쓴다 (앞쪽 코어는 다른 프로그램이 많이 쓴다)
  const mask = ((1n << BigInt(n)) - 1n) << BigInt(all - n)
  try { execFileSync('powershell', ['-NoProfile', '-Command', `(Get-Process -Id ${process.pid}).ProcessorAffinity = [IntPtr]${mask}`], { stdio: 'ignore' }) } catch { /* 한도를 못 걸어도 일은 된다 */ }
}

// 명령으로 부르면: 한도를 걸고 뒤의 명령을 돌린다
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv.length > 2) {
  calm()
  const r = spawnSync(process.argv.slice(2).join(' '), { stdio: 'inherit', shell: true })
  process.exit(r.status ?? 1)
}
