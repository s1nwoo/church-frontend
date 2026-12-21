// 홈 화면 추가(PWA 설치) 조건을 채우기 위한 최소 서비스 워커.
// 화면 파일(js·css·이미지)과 API는 캐시하지 않는다. 배포하면 바로 새 화면이 보여야 하고,
// 예배 중 쓰는 화면이 옛 버전에 묶이면 안 되기 때문이다. 인터넷이 끊겼을 때 안내 페이지만 보여 준다.
const OFFLINE_CACHE = 'bhbc-offline-v1';
const OFFLINE_URL = '/offline.html';
const OFFLINE_FILES = [OFFLINE_URL, '/logo192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(OFFLINE_CACHE)
      .then((cache) => cache.addAll(OFFLINE_FILES.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== OFFLINE_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(OFFLINE_URL))
  );
});
