// 프롬프터 앱 설치용 최소 서비스워커: 그대로 네트워크에서 가져옴
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
