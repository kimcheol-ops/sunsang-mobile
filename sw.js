/* 출조 관제 우주 프로 모바일 서비스 워커: 앱 화면·게임은 오프라인에서도, 예보는 마지막 받은 값으로
 * 앱 파일을 바꿔 올릴 때는 CACHE 이름의 숫자를 올려야 휴대폰에 새 버전이 받아집니다. */
const CACHE = 'sunsang-mobile-v127';
const SHELL = ['./', './index.html', './app.js', './bento.js', './sky.js', './saga.js', './stats.js', './sendloc.js', './mine.js', './yearend.js', './game.js', './games2.js', './games3.js', './games5.js', './games6.js', './games7.js', './games8.js', './games9.js', './phone.js', './angler.js', './story.js', './today.html', './today-data.js', './law-data.js', './newyear.js', './newyear-data.js', './yt-data.js', './places.html', './places-data.js', './places.js', './sea.html', './sea.js', './fishid.js', './sea-data.js', './sea-trails.js', './sea-depth.js', './games10.js', './games11.js', './games12.js', './games13.js', './games14.js', './games15.js', './walk.js', './art.js', './art2.js', './art-lib.js', './comic3d.js', './games16.js', './games17.js', './games18.js', './games19.js', './games20.js', './games21.js', './games22.js', './games23.js', './games24.js', './games25.js', './games26.js', './games27.js', './games28.js', './games29.js', './games30.js', './games31.js', './games32.js', './games33.js', './games34.js', './play.html', './play.js', './trend.js', './trend-data.js', './trend-ages.js', './gear.html', './gear-data.js', './gear.js', './brand-data.js', './templates.js', './studio.js', './globe.html', './globe.js', './globe-data.js', './globe-world.js', './fun.js', './promo.js', './mapstyle.js', './legends.js', './legend.js', './seamap.html', './seamap-plus.js', './rigcast.js', './seamap-photos.js', './coast-photos.js', './public-data.js', './public-parking.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
// 설치: 브라우저 HTTP 캐시를 건너뛰고(cache: 'reload') 서버의 최신 파일로 채움 — 업데이트 뒤 옛 화면이 남지 않게
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: u.startsWith('http') ? 'default' : 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const put = (req, r) => { if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // 예보 API: 네트워크 먼저, 안 되면 마지막 응답
  if (u.hostname.endsWith('open-meteo.com')) { e.respondWith(fetch(e.request).then(r => put(e.request, r)).catch(() => caches.match(e.request))); return; }
  // 화면(html): 인터넷이 되면 항상 최신, 안 되면 저장본
  if (u.origin === location.origin && (e.request.mode === 'navigate' || e.request.destination === 'document' || u.pathname.endsWith('.html'))) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => put(e.request, r)).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('./index.html'))));
    return;
  }
  // 스크립트·라이브러리·아이콘: 저장본 먼저(설치 때 최신으로 채움)
  if (u.origin === location.origin || u.hostname === 'cdnjs.cloudflare.com') {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => put(e.request, r))));
  }
  // 지도 타일 등은 그대로 네트워크
});
