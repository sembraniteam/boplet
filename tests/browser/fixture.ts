import {test as base, expect} from '@playwright/test';
import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';

export {expect};

export const test = base.extend({
 page: async ({page,browserName},use)=>{
  const directory=process.env.BOPLET_BROWSER_COVERAGE_DIR;
  if (!directory) {
   await use(page);
   return;
  }
  if (browserName!=='chromium') throw new Error('Browser coverage requires Chromium.');
  await page.coverage.startJSCoverage({resetOnNavigation:false});
  try {
   await use(page);
  } finally {
   const entries=await page.coverage.stopJSCoverage();
   await mkdir(directory,{recursive:true});
   await writeFile(join(directory,randomUUID()+'.json'),JSON.stringify(entries));
  }
 },
});
