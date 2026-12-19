/* The packager injects a release with same-origin paths and SHA-256 digests. */
const RELEASE={"schema":1,"product":"sodam-math-studio","build":"9a2c6dac18ec9e4389c14dfe79d6bc1b547e79fac6d77137a006102ae2b65e8a","id":"cc9eeba6-7a94-4a9e-9336-9482b57d0167","title":"[🖼️ 연산 UX/UI] 학원 공통 순서 관리와 연산·대표유형 유형명 수식 표기","location":"임팩트수학학원","publishedAt":"2026-12-19T06:05:27.624Z","version":"1.3.1","revision":"3755f2596bde88d037683099c59e0183023e3249","builtAt":"2026-12-19T06:30:42.870Z","files":[{"path":"assets/app-code-ccd67bf1832548d23e021eaf26636cb0f5e9d0f5e96a68d33555095e2b2a65be.txt","bytes":19838109,"sha256":"ccd67bf1832548d23e021eaf26636cb0f5e9d0f5e96a68d33555095e2b2a65be"},{"path":"assets/runtime-assets-97b932254e036b68f45f17c293bcba980a468a8e48ae7d47185e40be2b842f63.txt","bytes":7720959,"sha256":"97b932254e036b68f45f17c293bcba980a468a8e48ae7d47185e40be2b842f63"},{"path":"assets/concept-diagram-data-e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855.txt","bytes":0,"sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},{"path":"assets/concept-diagram-worker-e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855.txt","bytes":0,"sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},{"path":"assets/third-party-notices-b9258e332b14d4cb5ea6c8b0f79d3cb50f5dd0ba8b3c5cd04de43c509a67ee39.txt","bytes":71805,"sha256":"b9258e332b14d4cb5ea6c8b0f79d3cb50f5dd0ba8b3c5cd04de43c509a67ee39"},{"path":"assets/styles-f500d26a35077530ae0079113cb874cc7e911fe218938e0469645a6d930f6868.txt","bytes":2952437,"sha256":"f500d26a35077530ae0079113cb874cc7e911fe218938e0469645a6d930f6868"},{"path":"manifest.webmanifest","bytes":443,"sha256":"a05ca8c5159a9723c797849387635a4edbe294a63a7192f0404564f348fe7ad2"},{"path":"icon-180.png","bytes":746,"sha256":"16bd5c1a1f108103ea1b03ac5702cea3d21533b49d1beb34e9a7bf66c3ef4990"},{"path":"icon-192.png","bytes":774,"sha256":"d37db536d11f5f8f8d52f4d6edb87debfc831a99bf7c9e1df8a80675db9dee08"},{"path":"icon-512.png","bytes":3141,"sha256":"1449959ecc32f1380fc91321d73f6e7634dbdbcdd0c5af952e58a2cfa349cc5a"},{"path":"index.html","bytes":415112,"sha256":"dda8cb3cad8eefb4c4a9415b58bb78f4f1a3f799ea1c0593274805613f1bf9ab"}]};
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
