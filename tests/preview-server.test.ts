import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn, type ChildProcessWithoutNullStreams} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';

function readyPort(child: ChildProcessWithoutNullStreams): Promise<number> {
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(new Error('Preview did not start')),15_000);
  let output='';
  const cleanup=()=>{
   clearTimeout(timeout);
   child.stdout.off('data',onData);
   child.off('exit',onExit);
   child.off('error',onError);
  };
  const onError=(error: Error)=>{cleanup();reject(error);};
  const onExit=(code: number|null)=>onError(new Error('Preview exited before listening: '+code+' '+output));
  const onData=(chunk: Buffer)=>{
   output+=chunk.toString('utf8');
   const port=output.match(/Boplet preview on (\d+)/)?.[1];
   if(port){cleanup();resolve(Number(port));}
  };
  child.stdout.on('data',onData);
  child.once('exit',onExit);
  child.once('error',onError);
 });
}

test('the built Worker preview binds an ephemeral port, serves GET and HEAD, and closes cleanly',async()=>{
 const preview=fileURLToPath(new URL('../scripts/preview.ts',import.meta.url));
 const child=spawn(process.execPath,[preview,'--no-build','--port','0']);
 child.stdout.resume();
 child.stderr.resume();
 const streamClosed=once(child,'close');
 try {
  const port=await readyPort(child);
  assert(port>0);
  const url='http://127.0.0.1:'+port+'/api/v1/boplet/svg?seed=Miles';
  const get=await fetch(url);
  assert.equal(get.status,200);
  assert.match(await get.text(),/^<svg /);
  const head=await fetch(url,{method:'HEAD'});
  assert.equal(head.status,200);
  assert.equal(await head.text(),'');
 } finally {
  child.kill('SIGTERM');
  const [code,signal]=await streamClosed;
  assert.equal(code,0);
  assert.equal(signal,null);
 }
});
