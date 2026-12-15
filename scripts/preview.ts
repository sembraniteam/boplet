import {existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createServer} from 'node:http';

const workerEntry = new URL('../dist/server/index.js', import.meta.url);
if(!process.argv.includes('--no-build')){
  execFileSync('yarn',['build'],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:'inherit'});
}else if(!existsSync(workerEntry)) {
  throw new Error('Run yarn build before preview --no-build');
}
const workerUrl = workerEntry.href;
const {default:app} = await import(workerUrl) as {default: {fetch(request: Request): Response | Promise<Response>}};
const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(name, 2);
  return (i < 0 ? undefined : process.argv[i+1]) ?? fallback;
};
const port = Number(arg('--port', process.env.PORT || '4173'));
const host = arg('--host', '127.0.0.1');

const server = createServer(async (req,res) => {
  try {
    const headers = new Headers();
    for (const [name,value] of Object.entries(req.headers)) {
      if (typeof value === 'string') headers.set(name,value);
      else if (value) value.forEach(item => headers.append(name,item));
    }
    const response = await app.fetch(new Request(new URL(req.url ?? '/', 'http://localhost:'+(req.socket.localPort??port)), {method:req.method,headers}));
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error);
    res.writeHead(500);
    res.end('Preview error');
  }
});
server.listen(port,host,()=>{
  const address=server.address();
  if(address&&typeof address!=='string')console.log('Boplet preview on '+address.port);
});
// A requested stop closes idle connections and lets the process flush coverage.
for(const signal of ['SIGINT','SIGTERM'] as const){
  process.once(signal,()=>server.close());
}
