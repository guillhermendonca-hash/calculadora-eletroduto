const CACHE = 'eletroduto-v2';
const FILES = [
  './','./index.html','./styles.css','./app.js','./manifest.json',
  './icon.svg','./icon-180.png','./icon-192.png','./icon-512.png'
];

self.addEventListener('install', event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event=>{
  event.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  );
  self.clients.claim();
});

// Navegação: rede primeiro, cache como reserva. Sem isso o app instalado
// nunca receberia uma versão nova depois do primeiro acesso.
async function networkFirst(request){
  try{
    const response = await fetch(request);
    const cache = await caches.open(CACHE);
    cache.put(request, response.clone());
    return response;
  }catch(err){
    const cached = await caches.match(request) || await caches.match('./index.html');
    if(cached) return cached;
    throw err;
  }
}

// Demais arquivos: entrega do cache na hora e revalida em segundo plano.
async function staleWhileRevalidate(request){
  const cached = await caches.match(request);
  const network = fetch(request).then(response=>{
    if(response && response.ok){
      caches.open(CACHE).then(cache=>cache.put(request, response.clone()));
    }
    return response;
  }).catch(()=>cached);
  return cached || network;
}

self.addEventListener('fetch', event=>{
  const request = event.request;
  if(request.method !== 'GET') return;

  if(request.mode === 'navigate'){
    event.respondWith(networkFirst(request));
  }else{
    event.respondWith(staleWhileRevalidate(request));
  }
});
