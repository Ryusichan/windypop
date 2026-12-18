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

export default defineConfig({
  plugins: [react(), offline()],
  base: './',
  build: { rollupOptions: { output: { manualChunks: { three: ['three', '@react-three/fiber'] } } } },
})
