const CACHE='daftari-v2';
const SHELL=['./','index.html','supabase.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(_){d={title:'دفتري',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'دفتري — تذكير',{
    body:d.body||'',tag:d.tag||undefined,renotify:true,requireInteraction:true,dir:'rtl',lang:'ar',
    icon:'icon-192.png',badge:'icon-192.png',vibrate:[400,200,400,200,400],data:{kind:d.kind||'note'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const tab=e.notification.data?.kind==='task'?'tasks':'notes';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){c.postMessage({type:'open-tab',tab});if('focus' in c)return c.focus()}
    return self.clients.openWindow('./');
  }));
});
