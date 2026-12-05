'use strict';
const scope = new URL(self.registration.scope);
const prefix = 'portfolio-pages-trial:' + scope.pathname + ':';
const cacheName = prefix + '095-1';
const local = path => new URL(path, scope).href;
const index = local('./index.html');
const assets = new Set(['./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'].map(local));
self.addEventListener('install', event => event.waitUntil((async()=>{
  const cache = await caches.open(cacheName);
  await cache.addAll([index,...assets]);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  const keys = await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const r = event.request, u = new URL(r.url);
  if(r.method!=='GET'||u.origin!==scope.origin)return;
  if(r.mode==='navigate' && (u.pathname===scope.pathname||u.pathname===new URL(index).pathname)){
    event.respondWith((async()=>{
      try {return await fetch(r)} catch (e) {
        return (await (await caches.open(cacheName)).match(index)) ?? Response.error();
      }
    })());
  }else if(assets.has(u.href)){
    event.respondWith((async()=> (await (await caches.open(cacheName)).match(r)) ?? fetch(r))());
  }
});
