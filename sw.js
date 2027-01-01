// Keeps a whole copy of the game on the device, so it plays with no internet.
// The next line is written by `npm run offline`; test.js fails if it is out of date.
const VERSION = '458d497e97', FILES = ["./","manifest.json","src/apes.js","src/beasts.js","src/cab.js","src/cruise.js","src/entrance.js","src/honey.js","src/honeyride.js","src/jungle.js","src/main.js","src/mainstreet.js","src/map.js","src/nature.js","src/park.js","src/plaza.js","src/resortstation.js","src/resorttrain.js","src/rides.js","src/river.js","src/scenes.js","src/smallworld.js","src/station.js","src/train.js","src/trip.js","src/world.js","data/buildings.bin","data/disney.json","data/mtr.json","data/ocean.json","data/terrain.bin","data/terrain.json","vendor/THREE-LICENSE","vendor/three.core.js","vendor/three.module.js","icons/180.png","icons/192.png","icons/512.png"]
const CACHE = 'hk-train-' + VERSION
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())))
// other games can share this web address: only ever remove our own old copies
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('hk-train-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))) })
