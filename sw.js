// カワラボカードステージ：オフラインでも遊べるようにするための仕組み（ネット優先、つながらないときは保存しておいた版）
const C='klg-202612101705',IMGC='klg-img-v1';  // IMGC：オフライン用に保存したカード画像（アプリを更新しても消さない）
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon.png','./icon.png?v=cs2'])).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==IMGC).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // 外部のカード画像：保存してあればそれを返す（オフラインでも表示できる）。なければ今まで通りネットから
 if(u.origin!==location.origin&&r.destination==='image'){e.respondWith(caches.open(IMGC).then(c=>c.match(r.url)).catch(()=>null).then(m=>m||fetch(r)));return}
 if(u.origin===location.origin){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));return}
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res})));
});
