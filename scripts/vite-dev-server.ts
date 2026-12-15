import type {Plugin} from 'vite';
import type {ServerResponse} from 'node:http';
import {readFile} from 'node:fs/promises';
import {isIndexedPage, isNotFoundPage, isPageRequest, notFoundFile, pageAsset, pageRedirect} from '../worker/page-routes.ts';

const notFoundUrl = new URL('../'+notFoundFile, import.meta.url);

export function bopletDevServer(): Plugin {
 return {
  name: 'boplet-dev-server',
  configureServer(server) {
   const notFound = async (res: ServerResponse, method: string|undefined) => {
    const html = await readFile(notFoundUrl,'utf8');
    const page = await server.transformIndexHtml('/'+notFoundFile,html);
    res.writeHead(404, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    res.end(method==='HEAD'?undefined:page);
   };

   server.middlewares.use(async (req,res,next) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const readable = req.method==='GET'||req.method==='HEAD';
    try {
     if(readable){
      const redirect = pageRedirect(url);
      if(redirect){res.writeHead(308,{Location:redirect});res.end();return;}
      if(isNotFoundPage(url.pathname)){await notFound(res,req.method);return;}
      if(url.pathname!=='/'&&isIndexedPage(url.pathname)){
       req.url='/'+pageAsset(url.pathname)+url.search;
       next();
       return;
      }
     }
     if(!url.pathname.startsWith('/api/')){next();return;}
     const {avatarApi} = await server.ssrLoadModule('/worker/api.ts');
     const response: Response = await avatarApi(new Request(url,{method:req.method}),url);
     res.writeHead(response.status,Object.fromEntries(response.headers));
     res.end(Buffer.from(await response.arrayBuffer()));
    } catch(error) { next(error); }
   });

   return () => {
    server.middlewares.use(async (req,res,next) => {
     const url = new URL(req.url ?? '/', 'http://localhost');
     if((req.method!=='GET'&&req.method!=='HEAD')||!isPageRequest(url.pathname,req.headers.accept??null)||isIndexedPage(url.pathname)){
      next();
      return;
     }
     try { await notFound(res,req.method); } catch(error) { next(error); }
    });
   };
  },
 };
}
