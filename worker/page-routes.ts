export const indexedPages = [
 {path:'/',file:'index.html'},
 {path:'/studio',file:'studio.html'},
 {path:'/api',file:'api.html'},
] as const;

export const notFoundFile = '404.html';
export const htmlEntries = [...indexedPages.map(page=>page.file),notFoundFile];
const aliases = new Map<string,string>(indexedPages.map(page=>[page.path,page.file]));
const pageFiles = new Set<string>(indexedPages.map(page=>page.file));

export function pageAsset(path: string): string {
 return aliases.get(path)??path.slice(1);
}

export function isIndexedPage(path: string): boolean {
 return pageFiles.has(pageAsset(path));
}

export function pageRedirect(url: URL): string|undefined {
 if(url.pathname==='/'||!url.pathname.endsWith('/'))return;
 const canonical=url.pathname.slice(0,-1);
 return aliases.has(canonical) ? canonical+url.search : undefined;
}

export function isNotFoundPage(path: string): boolean {
 return path==='/404'||path==='/'+notFoundFile||path==='/404/';
}

export function isPageRequest(path: string, accepts: string|null): boolean {
 if(/^\/(?:assets|fonts|downloads|vendor)(?:\/|$)/.test(path))return false;
 const name=path.replace(/\/+$/,'').split('/').at(-1)??'';
 return /\.html?$/i.test(name)||!name.includes('.')||!!accepts?.includes('text/html');
}
