// 离线支持：联网时总是取最新内容，断网时用缓存。
const CACHE = 'maple-study';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request)));
});
// 首次访问后由页面把所有文件预先缓存
self.addEventListener('message', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(e.data))));
