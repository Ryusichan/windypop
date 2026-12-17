// 오프라인용. 빌드할 때 vite.config.ts 가 판 이름과 파일 목록을 채워 dist/sw.js 로 쓴다.
const V = '__VERSION__', FILES = __FILES__
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('lwh-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  // 화면은 새 것 먼저(없으면 담아 둔 것), 나머지는 담아 둔 것 먼저 (파일 이름에 판 번호가 들어 있다)
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./index.html')))
  else e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok && u.pathname.includes('/assets/')) { const c = n.clone(); e.waitUntil(caches.open(V).then((k) => k.put(e.request, c))) } return n })))
})
