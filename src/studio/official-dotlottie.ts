import {init} from '@lottiefiles/dotlottie-io/web';
import wasmUrl from '@lottiefiles/dotlottie-io/dotlottie-io.wasm?url';

// This module and its same-origin WASM load only when a browser exports .lottie.
let engine: ReturnType<typeof init> | undefined;
export async function packageDotLottie(data: object): Promise<Blob> {
  const {DotLottieBuilder}=await (engine??=init(new URL(wasmUrl,document.baseURI)).catch(error=>{
    engine=undefined;
    throw error;
  }));
  const builder=new DotLottieBuilder();
  try{
    builder.generator('Boplet');
    builder.version('2');
    builder.addAnimation('avatar',JSON.stringify(data),undefined);
    builder.initialAnimation('avatar');
    const archive=builder.build();
    try {return new Blob([new Uint8Array(archive.toBytes())],{type:'application/zip'});}
    finally{archive.free();}
  }finally{builder.free();}
}
