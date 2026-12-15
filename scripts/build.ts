import {execFileSync} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {build, type Plugin} from 'vite';
import type {SiteAsset} from '../worker/assets.ts';

const root = path.resolve(import.meta.dirname, '..');
const output = path.join(root, 'dist');
const client = path.join(output, 'client');
const contentTypes: Record<string, string> = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml; charset=utf-8',
  '.png':'image/png', '.xml':'application/xml; charset=utf-8',
  '.woff2':'font/woff2', '.wasm':'application/wasm', '.tgz':'application/gzip', '.txt':'text/plain; charset=utf-8', '.md':'text/plain; charset=utf-8',
};

await build({configFile: path.join(root, 'vite.config.ts'), configLoader: process.env.BOPLET_COVERAGE==='1'?'native':undefined});
const sdk = path.join(output, 'sdk');
const sdkDownloads = path.join(client, 'downloads');
await build({
  configFile:false, root, publicDir:false,
  build:{
    target:'es2022', outDir:sdk, emptyOutDir:true,
    lib:{entry:path.join(root,'sdk/index.ts'), formats:['es'], fileName:()=> 'index.js'},
  },
});
execFileSync(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.sdk.json'], {cwd:root, stdio:'inherit'});
await Promise.all(['README.md','package.json'].map(file=>fs.copyFile(path.join(root,'sdk',file),path.join(sdk,file))));
await fs.mkdir(sdkDownloads,{recursive:true});
const packageName=JSON.parse(await fs.readFile(path.join(sdk,'package.json'),'utf8')) as {name:string;version:string};
const packFile=packageName.name+'-'+packageName.version+'.tgz';
const packDir=await fs.mkdtemp(path.join(output,'sdk-pack-'));
try {
  execFileSync('npm', ['pack','--ignore-scripts','--pack-destination',packDir,'--cache',path.join(output,'npm-cache'),'--loglevel=error'], {cwd:sdk, stdio:'inherit'});
  const candidate=await fs.readFile(path.join(packDir,packFile));
  const frozen=await fs.readFile(path.join(root,'public/downloads',packFile)).catch((error: unknown)=>{
    if((error as NodeJS.ErrnoException).code==='ENOENT')return undefined;
    throw error;
  });
  if(frozen&&!candidate.equals(frozen))throw new Error('SDK release '+packFile+' is frozen. Bump the SDK version instead of overwriting it.');
  if(!frozen)await fs.writeFile(path.join(sdkDownloads,packFile),candidate);
} finally {
  await fs.rm(packDir,{recursive:true,force:true});
}

const files: Record<string, SiteAsset> = Object.create(null);
async function walk(directory = '') {
  const entries = await fs.readdir(path.join(client, directory), {withFileTypes: true});
  for (const entry of entries.sort((a,b) => a.name.localeCompare(b.name,'en'))) {
    const name = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) { await walk(name); continue; }
    if (!entry.isFile()) continue;
    const type = contentTypes[path.extname(name)];
    if (!type) throw new Error('Missing MIME type for ' + name);
    const binary = type === 'image/png' || type === 'font/woff2' || type === 'application/gzip' || type === 'application/wasm';
    files[name] = [type, await fs.readFile(path.join(client, name), binary ? 'base64' : 'utf8'), binary];
  }
}

await walk();
const assets: Plugin = {
  name: 'boplet-worker-assets',
  resolveId: id => id === 'virtual:assets' ? '\0virtual:assets' : null,
  load: id => id === '\0virtual:assets' ? 'export default ' + JSON.stringify(files) : null,
};
await build({
  configFile: false, root, publicDir: false, plugins: [assets],
  build: {
    target: 'es2022', outDir: path.join(output, 'server'), emptyOutDir: true,
    sourcemap: process.env.BOPLET_COVERAGE==='1'?'inline':false,
    lib: {entry: path.join(root, 'worker/index.ts'), formats: ['es'], fileName: () => 'index.js'},
  },
});
await fs.mkdir(path.join(output, '.openai'), {recursive: true});
await fs.copyFile(path.join(root, '.openai/hosting.json'), path.join(output, '.openai/hosting.json'));
