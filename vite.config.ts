import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** 스토어에 내는 빌드(--mode store)에서 싣지 않는 것: 남의 캐릭터 색칠 도안, 비영리 전용(CC BY-NC) 토끼 모델 셋. 출처는 docs/소스와라이선스.md */
const STORE_OUT = ['dist/home/color', 'dist/pets/rabbit.glb', 'dist/pets/lop.glb', 'dist/pets/baby.glb']
const storeOnly = (on: boolean): Plugin => ({
  name: 'store-only', apply: 'build',
  closeBundle() {
    if (!on) return
    for (const f of STORE_OUT) rmSync(f, { recursive: true, force: true })
    // 빠졌는지 한 번 더 본다. 남아 있으면 빌드를 멈춘다 (스토어에 올라가면 안 되는 것)
    const left = STORE_OUT.filter((f) => existsSync(f))
    if (left.length) throw new Error('스토어 빌드에 남으면 안 되는 파일: ' + left.join(', '))
    console.log('\n스토어 빌드: 색칠 도안과 비영리 토끼 모델을 뺐다')
  },
})

/** 빌드가 끝나면 파일 목록을 넣은 오프라인 일꾼(sw.js)을 쓴다 */
const offline = (): Plugin => ({
  name: 'offline', apply: 'build',
  closeBundle() {
    // 글꼴 조각은 많아서 쓰일 때 담는다 (글자는 보호자 방에서만 나온다)
    const files = ['./', './index.html', './manifest.webmanifest', ...readdirSync('dist/assets').filter((f) => /\.(js|css)$/.test(f)).map((f) => './assets/' + f), ...readdirSync('dist/icons').map((f) => './icons/' + f), ...readdirSync('dist/salon').map((f) => './salon/' + f), ...readdirSync('dist/pets').map((f) => './pets/' + f), ...(existsSync('dist/home/color') ? readdirSync('dist/home/color').map((f) => './home/color/' + f) : [])]
    const version = 'lwh-' + createHash('sha1').update(files.join() + readFileSync('dist/index.html')).digest('hex').slice(0, 10)
    writeFileSync('dist/sw.js', readFileSync('tools/sw.js', 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files)))
  },
})

/** 개발 때만: 머리 맞추기 화면(tools/hair.html)이 맞춘 값(src/salon/hairfix.json)과 머리 손보기 그림(public/salon/xNN·kNN.png)을 쓴다 */
const hairfix = (): Plugin => ({
  name: 'hairfix', apply: 'serve',
  configureServer(server) {
    // 옷·장신구 맞추기 화면(tools/wear.html)도 같은 방식: src/salon/wearfix.json
    for (const [url, file] of [['/__hairfix', 'src/salon/hairfix.json'], ['/__wearfix', 'src/salon/wearfix.json']]) server.middlewares.use(url, (req, res) => {
      if (req.method === 'POST') {
        let body = ''
        req.on('data', (c) => { body += c })
        req.on('end', () => {
          try { const j = JSON.parse(body); writeFileSync(file, JSON.stringify(j, null, 1) + '\n'); res.end('ok') } catch { res.statusCode = 400; res.end('bad') }
        })
        return
      }
      res.setHeader('content-type', 'application/json'); res.end(readFileSync(file, 'utf8'))
    })
    // 머리 손보기 그림: POST /__haircut?h=05&p=x (더 지움) 또는 p=k (되살림) + PNG data URL → public/salon/x05.png
    server.middlewares.use('/__haircut', (req, res) => {
      const q = new URL(req.url ?? '', 'http://x').searchParams, n = q.get('h') ?? '', part = q.get('p') ?? ''
      if (req.method !== 'POST' || !/^\d\d$/.test(n) || !/^[xk]$/.test(part)) { res.statusCode = 400; res.end('bad'); return }
      let body = ''
      req.on('data', (c) => { body += c })
      req.on('end', () => {
        const m = /^data:image\/png;base64,(.+)$/.exec(body)
        if (!m) { res.statusCode = 400; res.end('bad'); return }
        writeFileSync(`public/salon/${part}${n}.png`, Buffer.from(m[1], 'base64')); res.end('ok')
      })
    })
    // 신발 구멍 가리개(신발 위로 발이 보일 곳): POST /__shoecut?k=f05L + PNG data URL → public/salon/uf05L.webp (python PIL 로 webp 로 바꾼다)
    server.middlewares.use('/__shoecut', (req, res) => {
      const k = new URL(req.url ?? '', 'http://x').searchParams.get('k') ?? ''
      if (req.method !== 'POST' || !/^f\d\d[LR]$/.test(k)) { res.statusCode = 400; res.end('bad'); return }
      let body = ''
      req.on('data', (c) => { body += c })
      req.on('end', () => {
        const m = /^data:image\/png;base64,(.+)$/.exec(body)
        if (!m) { res.statusCode = 400; res.end('bad'); return }
        try {
          execFileSync('python', ['-c', "import sys,io;from PIL import Image;Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGBA').save(sys.argv[1],'WEBP',lossless=True)", `public/salon/u${k}.webp`], { input: Buffer.from(m[1], 'base64') })
          res.end('ok')
        } catch { res.statusCode = 500; res.end('fail') }
      })
    })
  },
})

export default defineConfig(({ mode }) => ({
  plugins: [react(), storeOnly(mode === 'store'), offline(), hairfix()],
  base: './',
  // 앱 폴더(android·ios)는 지켜보지 않는다: 앱을 쌀 때마다 그 안의 웹 파일이 바뀌어 dev 화면이 다시 열렸다
  server: { watch: { ignored: ['**/android/**', '**/ios/**'] } },
  build: { rollupOptions: { output: { manualChunks: { three: ['three', '@react-three/fiber'] } } } },
}))
