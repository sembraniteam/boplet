import {defineConfig} from '@playwright/test';

export default defineConfig({
 testDir:'./tests/browser',
 use:{
  baseURL:'http://127.0.0.1:4174',
  browserName: process.env.BOPLET_BROWSER==='webkit'?'webkit':'chromium',
  headless:true,
  launchOptions:process.env.BOPLET_BROWSER!=='webkit'&&process.env.BOPLET_CHROME ? {executablePath:process.env.BOPLET_CHROME} : undefined,
 },
 webServer:{
  command:'yarn preview --host 127.0.0.1 --port 4174',
  url:'http://127.0.0.1:4174',
  timeout:90000,
 },
});
