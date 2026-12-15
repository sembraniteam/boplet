export function dotLottie(data: unknown,generator='Orbit Pals'){
 const enc=new TextEncoder(), chunks: Uint8Array<ArrayBuffer>[]=[], central: Uint8Array<ArrayBuffer>[]=[];
 let off=0, cd=0;
 const block=(n: number,f: (view: DataView) => void)=>{const b=new Uint8Array(n);f(new DataView(b.buffer));return b};
 const entries=[
  ['manifest.json',JSON.stringify({version:'2',generator,animations:[{id:'avatar'}]})],
  ['a/avatar.json',JSON.stringify(data)]
 ];
 for(const [name,s] of entries){
  const n=enc.encode(name),b=enc.encode(s);let crc=-1;
  for(const byte of b){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^(0xEDB88320&-(crc&1))}
  crc=~crc;
  const l=block(30,v=>{v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true)});
  const d=block(46,v=>{v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(14,33,true);v.setUint32(16,crc,true);v.setUint32(20,b.length,true);v.setUint32(24,b.length,true);v.setUint16(28,n.length,true);v.setUint32(42,off,true)});
  chunks.push(l,n,b);central.push(d,n);off+=30+n.length+b.length;cd+=46+n.length;
 }
 const end=block(22,v=>{v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,cd,true);v.setUint32(16,off,true)});
 return new Blob([...chunks,...central,end],{type:'application/zip'});
}
