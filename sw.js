'use strict';
const CACHE='smartboard-repair-pwa-community-v2.1';
const PREFIX='smartboard-repair-pwa-';
const ROOT=new URL('./',self.location.href);
const APP=new URL('index.html',ROOT).href;
const ASSETS=['./index.html','./manifest.webmanifest','./sb-icon-192.png','./sb-icon-512.png'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)))});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==ROOT.origin)return;
 const isApp=url.pathname===ROOT.pathname||url.pathname===new URL(APP).pathname;
 if(req.mode==='navigate'&&isApp){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(req);if(response.ok){await cache.put(APP,response.clone());return response}}catch{}return (await cache.match(APP))||new Response('SmartBoard: open the app online once before going offline.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})})());
 }else if(ASSETS.includes(url.href)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(req);if(hit)return hit;return fetch(req)})());
 }
});
