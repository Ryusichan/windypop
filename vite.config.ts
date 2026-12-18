import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** 빌드가 끝나면 파일 목록을 넣은 오프라인 일꾼(sw.js)을 쓴다 */
const offline = (): Plugin => ({
  name: 'offline', apply: 'build',
  closeBundle() {
    // 글꼴 조각은 많아서 쓰일 때 담는다 (글자는 보호자 방에서만 나온다)
    const files = ['./', './index.html', './manifest.webmanifest', ...readdirSync('dist/assets').filter((f) => /\.(js|css)$/.test(f)).map((f) => './assets/' + f), ...readdirSync('dist/icons').map((f) => './icons/' + f), ...readdirSync('dist/salon').map((f) => './salon/' + f)]
    const version = 'lwh-' + createHash('sha1').update(files.join() + readFileSync('dist/index.html')).digest('hex').slice(0, 10)
    writeFileSync('dist/sw.js', readFileSync('tools/sw.js', 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files)))
  },
})

/** 개발 때만: 머리 맞추기 화면(tools/hair.html)이 맞춘 값(src/salon/hairfix.json)과 지운 자리(public/salon/xNN.png)를 쓴다 */
const hairfix = (): Plugin => ({
  name: 'hairfix', apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__hairfix', (req, res) => {
      const file = 'src/salon/hairfix.json'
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
    // 지운 자리 그림: POST /__haircut?h=05 + PNG data URL → public/salon/x05.png
    server.middlewares.use('/__haircut', (req, res) => {
      const n = new URL(req.url ?? '', 'http://x').searchParams.get('h') ?? ''
      if (req.method !== 'POST' || !/^\d\d$/.test(n)) { res.statusCode = 400; res.end('bad'); return }
      let body = ''
      req.on('data', (c) => { body += c })
      req.on('end', () => {
        const m = /^data:image\/png;base64,(.+)$/.exec(body)
        if (!m) { res.statusCode = 400; res.end('bad'); return }
        writeFileSync(`public/salon/x${n}.png`, Buffer.from(m[1], 'base64')); res.end('ok')
      })
    })
  },
})

export default defineConfig({
  plugins: [react(), offline(), hairfix()],
  base: './',
  build: { rollupOptions: { output: { manualChunks: { three: ['three', '@react-three/fiber'] } } } },
})
