// Bewaart de app op de telefoon, zodat kaart en gps ook zonder bereik werken.
// Verhoog VERSIE bij elke wijziging, anders blijven telefoons de oude app tonen.
const VERSIE='ginekes-1';
const BESTANDEN=["./", "stijl.css", "app.js", "kaart.json", "kaart.jpg", "plekken.json", "wandelingen.json", "manifest.webmanifest", "icoon-192.png", "gpx/ginekes-biodiv.gpx", "gpx/ginekes-bois.gpx", "gpx/ginekes-bovet.gpx", "gpx/ginekes-dorp.gpx", "gpx/ginekes-forperet.gpx", "gpx/ginekes-montgesin.gpx", "gpx/ginekes-patrimoine.gpx", "gpx/ginekes-revers.gpx", "gpx/ginekes-superga.gpx"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSIE).then(c=>c.addAll(BESTANDEN.map(b=>new Request(b,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ginekes-')&&n!==VERSIE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url),eigen=u.origin===location.origin,letter=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!eigen&&!letter)return;
 e.respondWith(caches.open(VERSIE).then(async c=>{const h=await c.match(e.request,{ignoreSearch:eigen});if(h)return h;const r=await fetch(e.request);if(letter&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}))});
