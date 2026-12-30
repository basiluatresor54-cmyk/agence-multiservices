/* Basilua gestion d'une agence multiservices — service worker */
const C='agence-ms-v17';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./supabase.js','./icon-192.png','./manifest.webmanifest']).catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('agence-ms-')&&x!==C).map(x=>caches.delete(x))))])));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin)return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))))});
self.addEventListener('notificationclick',e=>{e.notification.close();const view=(e.notification.data&&e.notification.data.view)||'jour',base=self.registration.scope,url=base+'#v='+view;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if(c.url.startsWith(base)){c.postMessage({nav:view});return c.focus()}}return self.clients.openWindow(url)}))});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{
    if(L.some(c=>c.visibilityState==='visible'&&c.focused!==false))return; /* l'application est ouverte à l'écran : elle affiche déjà l'info */
    return self.registration.showNotification(d.title||'Agence',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag,renotify:!!d.tag,data:{view:d.view||'jour'},requireInteraction:!!d.urgent,vibrate:d.urgent?[200,100,200]:[100]})}))});
