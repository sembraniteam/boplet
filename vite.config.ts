import {defineConfig} from 'vite';
import {resolve} from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import {bopletDevServer} from './scripts/vite-dev-server.ts';
import {seo} from './scripts/seo.ts';

import {htmlEntries} from './worker/page-routes.ts';

export default defineConfig({
 appType: 'mpa',
 server: {port: 4173, strictPort: true},
 plugins: [tailwindcss(), bopletDevServer(), seo()],
 build: {
  target: 'es2022',
  outDir: 'dist/client',
  sourcemap: process.env.BOPLET_COVERAGE==='1'?'inline':false,
  rolldownOptions: {
   input: htmlEntries.map(page=>resolve(import.meta.dirname,page)),
  },
 },
});
