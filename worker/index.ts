import assets from 'virtual:assets';
import {avatarApi,respond} from './api.ts';
import {isNotFoundPage,isPageRequest,notFoundFile,pageAsset,pageRedirect} from './page-routes.ts';

const pagePolicy = [
  "default-src 'none'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

function serveAsset(req: Request, name: string, status=200): Response {
  const asset=assets[name];
  if(!asset)return respond(req,'Not found',404,{'Content-Type':'text/plain; charset=utf-8'});
  const [mime,contents,encoded]=asset;
  const body=encoded&&req.method!=='HEAD'?Uint8Array.from(atob(contents),c=>c.charCodeAt(0)):contents;
  const headers: Record<string,string> = {'Content-Type':mime};
  if(mime.startsWith('text/html')){
    // Only Studio loads the local WASM module for the browser's dotLottie export.
    const scripts=name==='studio.html' ? "'self' 'wasm-unsafe-eval'" : "'self'";
    const connect=name==='studio.html' ? "'self'" : "'none'";
    headers['Content-Security-Policy']=`${pagePolicy}; script-src ${scripts}; connect-src ${connect}`;
  }
  return respond(req,body,status,headers);
}

export default {
 fetch(req: Request): Response {
  const url=new URL(req.url);
  const redirect=pageRedirect(url);
  if(redirect&&(req.method==='GET'||req.method==='HEAD'))return respond(req,null,308,{Location:redirect});
  if(url.pathname.startsWith('/api/'))return avatarApi(req,url);
  if(req.method!=='GET'&&req.method!=='HEAD')return respond(req,'Method not allowed',405,{Allow:'GET, HEAD'});
  const name=pageAsset(url.pathname);
  if(!isNotFoundPage(url.pathname)&&Object.hasOwn(assets,name))return serveAsset(req,name);
  if(isPageRequest(url.pathname,req.headers.get('accept')))return serveAsset(req,notFoundFile,404);
  return respond(req,'Not found',404,{'Content-Type':'text/plain; charset=utf-8'});
 }
};
