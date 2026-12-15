import {execFileSync} from 'node:child_process';
import {stripTypeScriptTypes} from 'node:module';
import {mkdir,readdir,readFile,rm} from 'node:fs/promises';
import {resolve,relative,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {CoverageReport} from 'monocart-coverage-reports';

const root=resolve(import.meta.dirname,'..');
process.chdir(root);
const output=resolve(root,'coverage');
const nodeData=resolve(output,'node-v8');
const browserData=resolve(output,'browser-v8');
const reportDir=resolve(output,'report');
const threshold=80;
const sourceDirs=['src','worker','sdk','scripts'];
const scope=/^(?:(?:src|worker|sdk|scripts)\/|(?:site|vite)\.config\.ts$)/;
const isSource=(name: string)=>scope.test(name)
 && name.endsWith('.ts')
 && !name.endsWith('.d.ts')
 && name!=='scripts/test-coverage.ts';

await rm(output,{recursive:true,force:true});
await mkdir(nodeData,{recursive:true});
await mkdir(browserData,{recursive:true});
const register=import.meta.resolve('monocart-coverage-reports/register');
const env={...process.env,BOPLET_COVERAGE:'1',NODE_V8_COVERAGE:nodeData,
 NODE_OPTIONS:[process.env.NODE_OPTIONS,'--enable-source-maps','--import='+register].filter(Boolean).join(' '),
};
execFileSync('yarn',['test'],{env,stdio:'inherit'});
execFileSync('yarn',['test:browser'],{
 env:{...env,BOPLET_BROWSER:'chromium',BOPLET_BROWSER_COVERAGE_DIR:browserData},
 stdio:'inherit',
});

const report=new CoverageReport({
 name:'Boplet code coverage',
 baseDir:root,
 outputDir:reportDir,
 reports:['v8','console-details','lcovonly','json-summary'],
 entryFilter:({url})=>{
  if (url.startsWith('http://127.0.0.1:4174/assets/')) return true;
  if (!url.startsWith('file:')) return false;
  // Keep the Worker bundle for its inline source map. Ignore dependencies and test helpers.
  const file=relative(root,fileURLToPath(url)).replaceAll('\\','/');
  return isSource(file)||file==='dist/server/index.js';
 },
 sourcePath(name){
  if(name.startsWith('node_modules/')||name.includes('/node_modules/'))return name;
  const match=name.match(/(?:^|\/)((?:src|worker|sdk|scripts)\/.*\.ts|(?:site|vite)\.config\.ts)$/);
  return match?.[1]??name;
 },
 sourceFilter:isSource,
 outputFilter:({sourcePath})=>isSource(sourcePath),
 all:{
  dir:'.',
  filter(file){
   const name=(file.startsWith(root)?relative(root,file):file).replaceAll('\\','/').replace(/^\.\//,'');
   // Listing "." also enumerates other directories; only count project-owned source.
   return isSource(name);
  },
  transformer:async entry=>{entry.source=stripTypeScriptTypes(entry.source);},
 },
});
await report.addFromDir(nodeData);
const files=await readdir(browserData);
if(!files.length)throw new Error('The browser suite did not produce coverage.');
for(const file of files){
 const entries: Parameters<typeof report.add>[0]=JSON.parse(await readFile(join(browserData,file),'utf8'));
 if (Array.isArray(entries)&&entries.length) await report.add(entries);
}
const results=await report.generate();
if(!results)throw new Error('No coverage results generated.');

const metrics=['lines','statements','functions','branches'] as const;
let failed=false;
for(const key of metrics){
 const {total,covered}=results.summary[key];
 if (!total) throw new Error('No '+key+' in coverage results.');
 const percentage=100*covered/total;
 console.log(`${key}: ${percentage.toFixed(2)}% (${covered}/${total}), minimum ${threshold}%`);
 if(percentage<threshold)failed=true;
}
// Type-only modules have no executable statements. Every other file must hit
// the statement floor independently so a large, well-tested module can't hide it.
const expectedFiles=['site.config.ts','vite.config.ts'];
for(const dir of sourceDirs){
 for(const file of await readdir(dir,{recursive:true})){
  const name=dir+'/'+file.replaceAll('\\','/');
  if(isSource(name))expectedFiles.push(name);
 }
}
const bySource=new Map(results.files.map(file=>[file.sourcePath,file.summary.statements]));
let executableFiles=0;
for(const name of expectedFiles){
 const stats=bySource.get(name);
 if(!stats)throw new Error('Missing source from coverage report: '+name);
 if(!stats.total)continue;
 executableFiles++;
 const percent=100*stats.covered/stats.total;
 if(percent<threshold){
  console.error(`${name}: ${percent.toFixed(2)}% statements, minimum ${threshold}%`);
  failed=true;
 }
}
console.log(`Checked the ${threshold}% statement floor for ${executableFiles} executable source files.`);
if(failed)process.exitCode=1;
