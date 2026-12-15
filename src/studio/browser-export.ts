export const svgBlob = (source: string): Blob => new Blob([source], {type:'image/svg+xml;charset=utf-8'});

export function saveDownload(blob: Blob, filename: string): void {
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download=filename;
  document.body.append(link);
  try { link.click(); }
  finally {
    link.remove();
    // Give the browser time to begin consuming the object URL.
    setTimeout(()=>URL.revokeObjectURL(url), 30_000);
  }
}

export async function svgToPng(source: string, size=1024): Promise<Blob> {
  const url=URL.createObjectURL(svgBlob(source));
  try{
    const image=new Image();
    image.src=url;
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const context=canvas.getContext('2d');
    if(!context) throw new Error('Canvas unavailable');
    context.drawImage(image,0,0,size,size);
    const png=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!png) throw new Error('PNG encoding failed');
    return png;
  }finally{URL.revokeObjectURL(url);}
}
