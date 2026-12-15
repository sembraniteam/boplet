import type {Plugin} from 'vite';
import {siteOrigin} from '../site.config.ts';

import {indexedPages} from '../worker/page-routes.ts';

export function seo(): Plugin {
 const origin = siteOrigin();
 return {
  name: 'boplet-seo',
  transformIndexHtml(html) {
   return html.replaceAll('%BOPLET_SITE_ORIGIN%', origin);
  },
  generateBundle() {
   const entries = indexedPages.map(({path}) => `  <url><loc>${origin}${path}</loc></url>`).join('\n');
   this.emitFile({
    type: 'asset',
    fileName: 'sitemap.xml',
    source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
   });
   this.emitFile({
    type: 'asset',
    fileName: 'robots.txt',
    source: `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
   });
  },
 };
}
