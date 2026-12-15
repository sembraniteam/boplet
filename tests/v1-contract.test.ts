import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, readdir} from 'node:fs/promises';
import worker from './built-worker.ts';
const sdkArtifact = new URL('../dist/sdk/index.js',import.meta.url);
const {catalog, createAvatar, createLottie, createDotLottie}: typeof import('../sdk/index.ts') = await import(sdkArtifact.href);

const origin = 'https://boplet.test';
const prefix = '/api/v1/boplet/';
const fetchApi = (route: string) => worker.fetch(new Request(origin + prefix + route));

test('v1 contract: keep existing output for 270 seed, animation and format combinations', async () => {
  const fixture = JSON.parse(await readFile(new URL('./fixtures/v1-portraits.json', import.meta.url),'utf8')) as Record<string,string>;
  assert.equal(Object.keys(fixture).length,270);
  for (const [route, expected] of Object.entries(fixture)) {
    const response = fetchApi(route);
    assert.equal(response.status, 200, route);
    const actual = createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex');
    assert.equal(actual, expected, route);
  }
});

test('the API and packaged SDK accept each shared trait alias and canonical value', async () => {
  const options = await fetchApi('options').json();
  assert.equal(catalog.apiPath,'/api/v1/boplet');
  assert.deepEqual(options.options, catalog.aliases);
  assert.deepEqual(options.customColours, catalog.colours);
  assert.deepEqual(options.size, catalog.size);
  for (const [field, choices] of Object.entries(catalog.fields)) {
    for (const {alias,value} of choices) {
      const args = {seed:'Jordan',mode:'color' as const,[field]:alias};
      const byAlias = await fetchApi('svg?'+new URLSearchParams(args)).text();
      const byValue = await fetchApi('svg?'+new URLSearchParams({...args,[field]:String(value)})).text();
      assert.equal(byAlias, byValue, field+': '+alias);
      assert.equal(createAvatar(args), byAlias, field+': '+alias);
    }
  }
  assert.throws(() => createAvatar({size:3100}), /Invalid avatar option: size/);
});

test('the local SDK matches HTTP API rendering and exports all three formats', async () => {
  const settings = {seed:'Mira',mode:'color',frame:'circle',motion:'delight'} as const;
  const query = new URLSearchParams(settings);
  assert.equal(createAvatar({...settings,animation:true}), await fetchApi('svg?'+query+'&animation=true').text());
  assert.deepEqual(createLottie(settings), await fetchApi('lottie?'+query).json());
  assert.deepEqual(await createDotLottie(settings).arrayBuffer(), await fetchApi('dotlottie?'+query).arrayBuffer());
});

test('SDK inline IDs isolate frames and default SVG stays byte-compatible', async () => {
 const circle = createAvatar({seed:'Jordan',frame:'circle',idPrefix:'first'});
 const soft = createAvatar({seed:'Jordan',frame:'rounded',idPrefix:'second'});
 assert.match(circle,/id="boplet-first-mask"/);
 assert.match(circle,/url\(#boplet-first-mask\)/);
 assert.match(soft,/id="boplet-second-mask"/);
 assert.match(soft,/url\(#boplet-second-mask\)/);
 assert.notEqual(circle.match(/<clipPath[^>]*><path d="([^"]+)/)?.[1],soft.match(/<clipPath[^>]*><path d="([^"]+)/)?.[1]);
 assert.throws(()=>createAvatar({idPrefix:'42 spaces'}),/Invalid avatar ID prefix/);
 assert.equal(createAvatar({seed:'Jordan',frame:'circle'}),await fetchApi('svg?seed=Jordan&frame=circle').text());
});

test('the build does not ship SDK tarballs and old download URLs return 404', async () => {
 const files = await readdir(new URL('../dist/',import.meta.url), {recursive:true});
 assert.ok(!files.some(name=>name.endsWith('.tgz')));
 for (const version of ['1.0.0','1.1.0','1.2.0','1.2.1','1.2.2','1.2.3','1.2.4']) {
  const response=worker.fetch(new Request(origin+'/downloads/boplet-avatars-'+version+'.tgz'));
  assert.equal(response.status,404,version);
 }
});
