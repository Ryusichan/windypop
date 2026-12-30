// 오프라인용. 빌드할 때 vite.config.ts 가 판 이름과 파일 목록을 채워 dist/sw.js 로 쓴다.
const V = '__VERSION__', FILES = __FILES__
// 서버가 Vary 를 붙이면 미리 담아 둔 것을 못 찾는다. 파일 이름에 판이 들어 있으니 무시해도 안전하다
const ANY = { ignoreVary: true }
// 녹음을 다시 만들면 이 이름의 숫자를 올린다 (옛 녹음 묶음은 지워진다)
const VOICE = 'wp-voice-11' // 녹음을 더하거나 빼면 숫자를 올린다: 예전 녹음 목록(index.json)을 붙들고 있지 않게 (2026-12-25 목소리가 달라 새 녹음 885개를 뺌)
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (k.startsWith('lwh-') && k !== V) || (k.startsWith('wp-voice-') && k !== VOICE)).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  // 화면은 새 것 먼저(없으면 담아 둔 것), 나머지는 담아 둔 것 먼저 (파일 이름에 판 번호가 들어 있다)
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./index.html', ANY)))
  // 영어 녹음은 많아서 미리 담지 않고, 한 번 들은 것만 따로 담아 둔다 (판이 바뀌어도 남는다)
  else if (u.pathname.includes('/voice/')) e.respondWith(caches.open(VOICE).then((k) => k.match(e.request, ANY).then((r) => r || fetch(e.request).then((n) => { if (n.ok) e.waitUntil(k.put(e.request, n.clone())); return n }))))
  else e.respondWith(caches.match(e.request, ANY).then((r) => r || fetch(e.request).then((n) => { if (n.ok && u.pathname.includes('/assets/')) { const c = n.clone(); e.waitUntil(caches.open(V).then((k) => k.put(e.request, c))) } return n })))
})
