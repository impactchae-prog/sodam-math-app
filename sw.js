/* The packager injects a release with same-origin paths and SHA-256 digests. */
const RELEASE={"schema":1,"product":"sodam-math-studio","build":"5318975bf12c071d8369fbbbacdd0dcc49e21f6207187ae4c16b5f8d9484a97c","id":"61139c57-6651-4ae9-8808-03ed3d8bba46","title":"[대표유형 총괄지시 채팅방] 전 과목 원문별 그림 검수·치수와 각 지시선·벡터 출력 보완","location":"학원","publishedAt":"2026-12-04T11:43:12.025Z","version":"1.3.1","revision":"4384d6de33f8b1479b278ab852eda40c8cacac14","builtAt":"2026-12-04T13:50:42.069Z","files":[{"path":"assets/app-code-e6d089dedd93b0a655a5ea16d9f69431c52865662db641b8d07f6e66838909ea.txt","bytes":30072258,"sha256":"e6d089dedd93b0a655a5ea16d9f69431c52865662db641b8d07f6e66838909ea"},{"path":"assets/runtime-assets-97b932254e036b68f45f17c293bcba980a468a8e48ae7d47185e40be2b842f63.txt","bytes":7720959,"sha256":"97b932254e036b68f45f17c293bcba980a468a8e48ae7d47185e40be2b842f63"},{"path":"assets/concept-diagram-data-d9ca9fb1d5544c13064eda9927ab2abc5da480c8fdbb69b8d8da3cd0d7baa2ab.txt","bytes":46565784,"sha256":"d9ca9fb1d5544c13064eda9927ab2abc5da480c8fdbb69b8d8da3cd0d7baa2ab"},{"path":"assets/concept-diagram-worker-e7fe0b0e8f17cc83c4f81b37a0adf7d3b28211766004e5c99eb92992d185ebf9.txt","bytes":91142,"sha256":"e7fe0b0e8f17cc83c4f81b37a0adf7d3b28211766004e5c99eb92992d185ebf9"},{"path":"assets/third-party-notices-d346dc4d6111e1b1f8a35e21f2903df5a343821fb55fda6ded5ae50039c995c0.txt","bytes":67087,"sha256":"d346dc4d6111e1b1f8a35e21f2903df5a343821fb55fda6ded5ae50039c995c0"},{"path":"assets/styles-936f05351777dbe1ad310ff5842dfde8bb749fbdbb4a99f954b24a80fc0c4efe.txt","bytes":2927546,"sha256":"936f05351777dbe1ad310ff5842dfde8bb749fbdbb4a99f954b24a80fc0c4efe"},{"path":"manifest.webmanifest","bytes":443,"sha256":"a05ca8c5159a9723c797849387635a4edbe294a63a7192f0404564f348fe7ad2"},{"path":"icon-180.png","bytes":746,"sha256":"16bd5c1a1f108103ea1b03ac5702cea3d21533b49d1beb34e9a7bf66c3ef4990"},{"path":"icon-192.png","bytes":774,"sha256":"d37db536d11f5f8f8d52f4d6edb87debfc831a99bf7c9e1df8a80675db9dee08"},{"path":"icon-512.png","bytes":3141,"sha256":"1449959ecc32f1380fc91321d73f6e7634dbdbcdd0c5af952e58a2cfa349cc5a"},{"path":"index.html","bytes":374917,"sha256":"1506a0f47de53f4391b29525d1408788e343267e321e83c1344622567ab7c530"}]};
const PREFIX='sodam-web:'+self.registration.scope+':';
const CACHE=PREFIX+RELEASE.build;
const absolute=path=>new URL(path,self.registration.scope).href;
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const oldNames=(await caches.keys()).filter(name=>name.startsWith(PREFIX)&&name!==CACHE);
 for(const name of oldNames){const meta=await (await caches.open(name)).match(absolute('__release'));if(meta&&Date.parse((await meta.json()).builtAt)>Date.parse(RELEASE.builtAt))throw Error('Older release rejected');}
 const cache=await caches.open(CACHE);
 try{
  for(const file of RELEASE.files){
   let response;
   // Content-addressed assets are safe to reuse; index.html is release-specific.
   if(file.path.startsWith('assets/'))for(const name of oldNames){response=await (await caches.open(name)).match(absolute(file.path));if(response)break;}
   response??=await fetch(absolute(file.path),{cache:'no-store',credentials:'same-origin'});
   if(!response.ok||response.type==='opaque')throw Error('Download failed: '+file.path);
   const bytes=await response.clone().arrayBuffer();
   if(bytes.byteLength!==file.bytes||hex(await crypto.subtle.digest('SHA-256',bytes))!==file.sha256)throw Error('Integrity failed: '+file.path);
   await cache.put(absolute(file.path),response);
  }
  await cache.put(absolute('__release'),new Response(JSON.stringify(RELEASE)));
 }catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Only program caches belong here. Never touch localStorage or IndexedDB.
 const old=(await caches.keys()).filter(name=>name.startsWith(PREFIX)&&name!==CACHE);
 for(const name of old.slice(0,-1))await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type!=='APPLY'||!event.source||!event.ports[0])return;
 event.waitUntil((async()=>{
  const others=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(client=>client.id!==event.source.id&&client.url.startsWith(self.registration.scope));
  if(others.length){event.ports[0].postMessage({ok:false,message:'다른 소담 연산실 창을 닫은 뒤 다시 적용해 주세요. 열려 있는 작업은 자동으로 닫지 않습니다.'});return;}
  event.ports[0].postMessage({ok:true});await self.skipWaiting();
 })());
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url),scope=new URL(self.registration.scope);
 if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const path=url.pathname.slice(scope.pathname.length);
 if(path==='version.json'||path==='sw.js')return;
 if(event.request.mode==='navigate'&&(path===''||path==='index.html')){event.respondWith((async()=>await (await caches.open(CACHE)).match(absolute('index.html'))||fetch(event.request))());return;}
 if(RELEASE.files.some(file=>absolute(file.path)===url.origin+url.pathname))event.respondWith((async()=>await (await caches.open(CACHE)).match(url.origin+url.pathname)||fetch(event.request))());
});
