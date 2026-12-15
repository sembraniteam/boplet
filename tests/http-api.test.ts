import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './built-worker.ts';
import {fromSearch,shareQuery,svg} from '../src/avatar/boplet-state.ts';
import {siteOrigin} from '../site.config.ts';
const endpoint='/api/v1/boplet/';
const fetch=(path: string,method='GET')=>worker.fetch(new Request('https://example.test'+path,{method}));
test('preserves Home, Studio, styles and binary fonts',async()=>{
 for(const [path,token] of [['/','Faces with'],['/studio.html','Portrait Studio'],['/api.html','Try the API']] as const){
  const r=fetch(path);assert.equal(r.status,200);assert.match(r.headers.get('content-type')??'',/^text\/html/);assert((await r.text()).includes(token));
 }
 const font=fetch('/fonts/dm-sans.woff2');assert.equal(font.headers.get('content-type'),'font/woff2');assert.equal((await font.text()).slice(0,4),'wOF2');
 assert.equal(fetch('/missing.html').status,404);
});
test('SVG uses exact shared artwork and supports still and animated cases',async()=>{
 const quote='seed=Inez&mode=color&hair=9&bg=ABBAFF&motion=delight&beard=5&transparent=false';
 const r=fetch(endpoint+'svg?'+quote+'&size=512&animation=true');
 assert.equal(r.status,200);assert.match(r.headers.get('content-type')??'',/^image\/svg/);
 assert.equal(r.headers.get('cache-control'),'private, no-store');
 const art=await r.text();assert(art.includes('animateTransform'));assert.equal(art,svg(fromSearch(new URLSearchParams(quote)),true,512));
 const cfg=shareQuery(fromSearch(new URLSearchParams(quote)));cfg.set('size','512');cfg.set('animation','true');
 assert.equal(await fetch(endpoint+'svg?'+cfg).text(),art);
 const named=await fetch(endpoint+'svg?'+quote.replace('hair=9','hair=mohawk').replace('beard=5','beard=shave-shadow')+'&size=512&animation=true').text();
 assert.equal(named,art);
 assert(!(await fetch(endpoint+'svg?seed=Inez').text()).includes('animateTransform'));
 assert.equal(await fetch(endpoint+'svg?seed=Inez','HEAD').text(),'');
});
test('Lottie and dotLottie are animated and correctly typed',async()=>{
 const file=fetch(endpoint+'lottie?seed=Rory&motion=surprise');
 assert.match(file.headers.get('content-type')??'',/^application\/json/);const data=await file.json();assert.equal(data.op,120);assert.equal(data.fr,30);
 const zipped=fetch(endpoint+'dotlottie?seed=Rory&motion=surprise');assert.equal(zipped.headers.get('content-type'),'application/zip');
 assert.match(zipped.headers.get('content-disposition')??'',/rory\.lottie/);
 const zip=await zipped.arrayBuffer();assert.equal(new DataView(zip).getUint32(0,true),0x04034b50);
});
test('API exports available options and rejects malformed requests',async()=>{
 const opts=await fetch(endpoint+'options').json();assert.equal(opts.options.beard['shave-shadow'],5);
 assert.equal(fetch(endpoint+'png').status,404);
 assert.equal(fetch(endpoint+'svg','POST').status,405);
 for(const query of ['size=9000','size=40.5','bg=lol','mode=printed','hair=super-long','seed=x&seed=y','animation=maybe','motion=running','mode=ink&tracking=test'])assert.equal(fetch(endpoint+'svg?'+query).status,400,query);
 assert.equal(fetch(endpoint+'svg?seed='+'x'.repeat(2100)).status,414);
});

test('API demo offers all three frames and the endpoint renders them distinctly',async()=>{
 const html=await fetch('/api.html').text();
 assert.match(html,/<select id="api-frame"><\/select>/);
 const frames=await Promise.all(['square','rounded','circle'].map(frame=>fetch(endpoint+'svg?seed=Rory&frame='+frame).text()));
 assert.equal(new Set(frames).size,3);
 assert.equal(await fetch(endpoint+'svg?seed=Rory').text(),frames[1]);
});

test('all web surfaces use Boplet and only the selected portrait-link button is removed',async()=>{
 for(const path of ['/','/studio.html','/api.html','/404']){
  const page=await fetch(path).text();
  assert.match(page,/<title>Boplet/);
  assert.match(page, /<link rel="icon" href="\.?\/boplet-mark\.svg"/);
 }
 const studio=await fetch('/studio.html').text();
 assert.doesNotMatch(studio,/Copy portrait link|id="copy"/);
 assert.match(studio,/id="copy-portrait-api"/);
 assert.match(studio,/id="shuffle"[^>]*>Random name<\/button>/);
});

test('an unrecognised API namespace returns JSON 404 without redirecting',async()=>{
 for(const suffix of ['', '/', '/options', '/svg?seed=Rory', '/lottie?seed=Rory','/dotlottie?seed=Rory']){
  for(const method of ['GET','HEAD','POST']){
   const response=fetch('/api/v1/unknown-style'+suffix,method);
   assert.equal(response.status,404,suffix+' '+method);
   assert.equal(response.headers.has('location'),false);
   assert.match(response.headers.get('content-type')??'',/^application\/json/);
   if(method==='HEAD')assert.equal(await response.text(),'');
   else assert.equal((await response.json()).error,'Endpoint not found');
  }
 }
 assert.equal((await fetch(endpoint+'options').json()).style,'boplet');
 assert.match(fetch(endpoint+'dotlottie?seed=Rory').headers.get('content-disposition')??'',/boplet-rory\.lottie/);
 assert.equal((await fetch(endpoint+'lottie?seed=Rory').json()).nm,'Boplet');
});

test('homepage has one live portrait and one shared mode switch, starting on Colour',async()=>{
 const html=await fetch('/').text();
 assert.equal((html.match(/id="portrait"/g)??[]).length,1);
 assert.doesNotMatch(html,/portrait-companions|side-art/);
 assert.match(html,/aria-label="Live portrait colour mode"/);
 assert.equal((html.match(/class="modes"/g)??[]).length,1);
 assert.doesNotMatch(html,/aria-label="Gallery colour mode"/);
 assert.equal((html.match(/data-mode="color" aria-pressed="true"/g)??[]).length,1);
});


test('removed Classic Studio and missing pages keep their URL and return a branded HTTP 404',async()=>{
 for(const path of ['/404','/404.html','/classic-studio','/classic-studio.html','/not-a-page','/nested/missing.html','/some/missing/page/']){
  const response=fetch(path);
  assert.equal(response.status,404,path);
  assert.equal(response.headers.has('location'),false,path);
  assert.match(response.headers.get('content-type')??'',/^text\/html/);
  const body=await response.text();
  assert.match(body,/<title>Boplet · Page not found<\/title>/);
  assert.match(body,/href="\/studio"/);
 }
 const head=fetch('/nested/missing.html','HEAD');
 assert.equal(head.status,404);
 assert.equal(await head.text(),'');
 const asset=fetch('/assets/missing.js');
 assert.equal(asset.status,404);
 assert.match(asset.headers.get('content-type')??'',/^text\/plain/);
 const route=fetch('/api/v1/boplet/unknown');
 assert.equal(route.status,404);
 assert.match(route.headers.get('content-type')??'',/^application\/json/);
 assert.equal((await route.json()).error,'Endpoint not found');
});

test('HTML and SVG enforce content security policies on GET and HEAD',()=>{
 for(const method of ['GET','HEAD']){
  for(const path of ['/','/studio','/studio.html','/api','/api.html','/missing.html']){
   const response=fetch(path,method);
   assert.equal(response.status,path==='/missing.html'?404:200);
   const csp=response.headers.get('content-security-policy')??'';
   assert.match(csp,/default-src 'none'/);
   assert.match(csp,/object-src 'none'/);
   assert.match(csp,/base-uri 'none'/);
   const studio=path.startsWith('/studio');
   assert.equal(csp.includes("'wasm-unsafe-eval'"),studio);
   assert.match(csp,studio?/connect-src 'self'/:/connect-src 'none'/);
   assert.doesNotMatch(csp,/'unsafe-inline'|'unsafe-eval'/);
   assert.equal(response.headers.get('x-content-type-options'),'nosniff');
  }
  for(const path of ['/boplet-mark.svg',endpoint+'svg?frame=circle&animation=true']){
   const response=fetch(path,method);
   assert.equal(response.status,200);
   assert.equal(response.headers.get('content-security-policy'),"default-src 'none'; base-uri 'none'; form-action 'none'");
  }
 }
});

test('public pages have distinct canonical URLs and a reachable social cover',async()=>{
 const origin=siteOrigin();
 const cover=origin+'/boplet-cover.png';
 const titles=new Set<string>();
 for(const route of ['/','/studio','/api']){
  const html=await fetch(route).text();
  titles.add(html.match(/<title>(.*?)<\/title>/)?.[1]??'');
  assert(html.includes('<link rel="canonical" href="'+origin+route+'">'));
  assert(html.includes('<meta property="og:url" content="'+origin+route+'">'));
  assert(html.includes('<meta property="og:image" content="'+cover+'">'));
  assert(html.includes('<meta name="twitter:image" content="'+cover+'">'));
  assert.equal((html.match(/<meta name="description"/g)??[]).length,1);
 }
 assert.equal(titles.size,3);
 assert(!titles.has(''));
 assert.match(await fetch('/missing.html').text(),/<meta name="robots" content="noindex">/);
 const png=fetch('/boplet-cover.png');
 assert.equal(png.status,200);
 assert.equal(png.headers.get('content-type'),'image/png');
 const bytes=Buffer.from(await png.arrayBuffer());
 assert.equal(bytes.subarray(1,4).toString(),'PNG');
 assert.equal(bytes.readUInt32BE(16),1440);
 assert.equal(bytes.readUInt32BE(20),560);
 assert((await fetch('/robots.txt').text()).includes('Sitemap: '+origin+'/sitemap.xml'));
 const sitemap=fetch('/sitemap.xml');
 assert.equal(sitemap.status,200);
 assert.match(sitemap.headers.get('content-type')??'',/^application\/xml/);
 assert.deepEqual(Array.from((await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]),
  ['/', '/studio', '/api'].map(route=>origin+route));
});

test('SEO accepts a custom HTTPS origin but rejects URLs with a path or credentials',()=>{
 assert.equal(siteOrigin('https://new.example.com/'),'https://new.example.com');
 for(const invalid of ['http://new.example.com','https://new.example.com/studio','https://new.example.com/?test=1','https://user:pass@new.example.com','']){
  assert.throws(()=>siteOrigin(invalid),/must be an HTTPS origin/);
 }
});

test('HEAD returns the same response headers, but no body, for all API formats',async()=>{
 for(const route of [
  'svg?seed=Inez&size=1024&animation=1&download=1',
  'lottie?seed=Inez&download=1',
  'dotlottie?seed=Inez',
  'options',
  'svg?size=1',
 ]){
  const get=fetch(endpoint+route),head=fetch(endpoint+route,'HEAD');
  assert.equal(head.status,get.status,route);
  assert.deepEqual([...head.headers],[...get.headers],route);
  assert.equal(head.body,null,route);
 }
});
