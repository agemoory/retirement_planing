// josung.kr 앱 설치용 최소 서비스워커. 캐시하지 않고 항상 최신 페이지를 받는다.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
