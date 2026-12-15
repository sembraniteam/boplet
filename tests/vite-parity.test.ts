import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import worker from './built-worker.ts';

const origin = 'https://boplet.test';

test('production HTML references actual Vite JS and CSS served by the Worker', async () => {
  for (const path of ['/', '/studio.html', '/api.html']) {
    const response = worker.fetch(new Request(origin + path));
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const matches = Array.from(html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g));
    assert(matches.some(([,name]) => name?.endsWith('.js')), path);
    assert(matches.some(([,name]) => name?.endsWith('.css')), path);
    for (const [,uri] of matches) {
      assert(uri);
      const asset = worker.fetch(new Request(origin + uri));
      assert.equal(asset.status, 200, uri);
      assert.match(asset.headers.get('content-type') ?? '', /^(text\/javascript|text\/css)/);
    }
  }
});

test('Boplet HTTP responses match the baseline from before the old route was retired', async () => {
  const samples = JSON.parse(await readFile(new URL('./fixtures/v1-http-responses.json', import.meta.url),'utf8')) as Record<string,string>;
  for (const [route, hash] of Object.entries(samples)) {
    const response = worker.fetch(new Request(origin + '/api/v1/boplet/' + route));
    assert.equal(response.status, 200, route);
    const bytes=Buffer.from(await response.arrayBuffer());
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, route);
  }
});

test('Home, Studio and the API demo share the compiled Tailwind design and local fonts',async()=>{
 const styles=new Set<string>();
 for(const uri of ['/','/studio.html','/api.html','/404.html']){
  const html=await worker.fetch(new Request(origin+uri)).text();
  const link=html.match(/href="(\/assets\/[^"]+\.css)"/)?.[1];
  assert.ok(link,uri);
  styles.add(link);
 }
 assert.equal(styles.size,1);
 const [style]=styles;
 const css=await worker.fetch(new Request(origin+style)).text();
 for(const token of ['Bricolage Grotesque','DM Sans','--page-gutter','--section-space','--layout-gap','--panel-pad'])assert.ok(css.includes(token),token);
 for(const font of ['/fonts/bricolage-grotesque.woff2','/fonts/dm-sans.woff2']){
  assert.equal(worker.fetch(new Request(origin+font)).headers.get('content-type'),'font/woff2');
 }
});


test('clean production routes serve the same pages as legacy .html links',async()=>{
 for(const path of ['/studio','/api']){
  const page=worker.fetch(new Request(origin+path));
  const legacy=worker.fetch(new Request(origin+path+'.html'));
  assert.equal(page.status,200,path);
  assert.equal(await page.text(),await legacy.text(),path);
 }
 for(const path of ['/studio','/api']){
  const redirect=worker.fetch(new Request(origin+path+'/?seed=Miles'));
  assert.equal(redirect.status,308);
  assert.equal(redirect.headers.get('location'),path+'?seed=Miles');
 }
});

test('the Vite dev server resolves the same page, avatar and missing routes as the Worker',async()=>{
 const {createServer}=await import('vite');
 const server=await createServer({
  configFile:fileURLToPath(new URL('../vite.config.ts',import.meta.url)),
  configLoader:process.env.BOPLET_COVERAGE==='1'?'native':undefined,
  logLevel:'silent',server:{host:'127.0.0.1',port:0,strictPort:true},
 });
 try {
  await server.listen();
  const addr=server.httpServer?.address();
  assert(addr&&typeof addr!=='string');
  const local='http://127.0.0.1:'+addr.port;
  for(const path of ['/','/studio','/studio.html','/api','/api.html','/studio/?seed=Miles','/missing','/assets/missing.js','/api/v1/boplet/svg?seed=Miles&frame=circle','/api/v1/boplet/dotlottie?seed=Miles','/api/v1/boplet/svg?size=1','/api/v1/unknown-style/svg']){
   const dev=await fetch(local+path,{redirect:'manual'});
   const built=worker.fetch(new Request(origin+path));
   assert.equal(dev.status,built.status,path);
   assert.equal(dev.headers.get('location'),built.headers.get('location'),path);
   if(path.startsWith('/api/'))assert.deepEqual(new Uint8Array(await dev.arrayBuffer()),new Uint8Array(await built.arrayBuffer()),path);
   else if(path==='/missing')assert.match(await dev.text(),/<title>Boplet · Page not found/);
  }
 } finally {await server.close();}
});
