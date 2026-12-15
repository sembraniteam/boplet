import {readFile} from 'node:fs/promises';
import {expect, test} from './fixture.ts';
import {createAvatar} from '../../sdk/index.ts';

test('Still disables both animated downloads and a motion restores them',async({page})=>{
 await page.goto('/api.html');
 const motion=page.getByLabel('Movement');
 await motion.selectOption('still');
 await expect(page.locator('#api-svg')).toHaveAttribute('href',/animation=false/);
 for(const id of ['api-lottie','api-dot']) {
  const download=page.locator('#'+id);
  await expect(download).toHaveAttribute('aria-disabled','true');
  expect(await download.getAttribute('href')).toBeNull();
 }
 await expect(page.getByText('Lottie formats require a movement.')).toBeVisible();
 await motion.selectOption('surprise');
 await expect(page.locator('#api-lottie')).toHaveAttribute('href',/motion=surprise/);
 await expect(page.locator('#api-dot')).toHaveAttribute('href',/motion=surprise/);
});

test('Apply, Random and preset all clear a hair override and keep the canvas',async({page})=>{
 await page.goto('/studio.html?seed=Rory&mode=color&bg=FFD483&frame=circle');
 const tab=(name:string)=>page.getByRole('tab',{name,exact:true});
 const btn=(name:string)=>page.getByRole('button',{name,exact:true});
 for(const action of ['Apply','Random name','Inez']){
  await tab('Colours').click();
  await btn('Hair #AB583D').click();
  await expect(btn('Reset hair colour')).toBeEnabled();
  await tab('Character').click();
  if(action==='Apply')await page.getByRole('textbox',{name:'Name',exact:true}).fill('Jordan Blake');
  await btn(action).click();
  await tab('Colours').click();
  await expect(btn('Reset hair colour')).toBeDisabled();
  await tab('Canvas').click();
  await expect(page.locator('#field-frame')).toHaveValue('circle');
  await expect(page.locator('#background-hex')).toHaveValue('#FFD483');
 }
});

test('PNG download keeps the original name when the portrait changes mid-export',async({page})=>{
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.toBlob;
  const controls=window as Window & {finishBopletPng?:()=>void};
  HTMLCanvasElement.prototype.toBlob=function(cb,type,quality) {
   controls.finishBopletPng=()=>{original.call(this,cb,type,quality);delete controls.finishBopletPng;};
  };
 });
 await page.goto('/studio.html?seed=Rory');
 await page.getByRole('button',{name:'PNG',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>!!(window as Window & {finishBopletPng?:()=>void}).finishBopletPng)).toBe(true);
 await page.getByRole('button',{name:'Inez',exact:true}).click();
 const pending=page.waitForEvent('download');
 await page.evaluate(()=>(window as Window & {finishBopletPng?:()=>void}).finishBopletPng?.());
 const file=await pending;
 expect(file.suggestedFilename()).toBe('boplet-rory.png');
});

test('two inline SVGs reference their own clip paths',async({page})=>{
 const a=createAvatar({seed:'Rory',frame:'circle',idPrefix:'portrait-a'});
 const b=createAvatar({seed:'Inez',frame:'rounded',idPrefix:'portrait-b'});
 await page.setContent(a+b);
 const masks=page.locator('clipPath');
 await expect(masks).toHaveCount(2);
 await expect(masks.nth(0)).toHaveAttribute('id','boplet-portrait-a-mask');
 await expect(masks.nth(1)).toHaveAttribute('id','boplet-portrait-b-mask');
 await expect(page.locator('svg').nth(0).locator('[clip-path]')).toHaveAttribute('clip-path','url(#boplet-portrait-a-mask)');
 await expect(page.locator('svg').nth(1).locator('[clip-path]')).toHaveAttribute('clip-path','url(#boplet-portrait-b-mask)');
});

test('homepage switches a single live preview and all gallery faces together',async({page})=>{
 await page.goto('/');
 const live=page.getByRole('group',{name:'Live portrait colour mode'});
 const gallery=page.getByRole('group',{name:'Gallery colour mode'});
 const portrait=page.locator('#portrait svg');
 const tiles=page.locator('#cast .tile-art svg');
 await expect(portrait).toHaveCount(1);
 await expect(tiles).toHaveCount(8);
 await expect(live.getByRole('button',{name:'Colour'})).toHaveAttribute('aria-pressed','true');
 await expect(gallery).toHaveCount(0);
 const before=await page.locator('#cast .tile-art').evaluateAll(items=>items.map(item=>item.innerHTML));
 await live.getByRole('button',{name:'Ink'}).click();
 await expect(live.getByRole('button',{name:'Ink'})).toHaveAttribute('aria-pressed','true');
 const after=await page.locator('#cast .tile-art').evaluateAll(items=>items.map(item=>item.innerHTML));
 expect(after.every((markup,i)=>markup!==before[i])).toBe(true);
 await page.getByRole('button',{name:'Ellis',exact:true}).click();
 await expect(page.locator('#name')).toHaveText('Ellis');
 await page.getByRole('button',{name:'Open Studio',exact:true}).click();
 await expect(page).toHaveURL(/studio\.html\?.*seed=Ellis&mode=ink/);
});

test('homepage remains usable at a phone width',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await expect(page.locator('#portrait svg')).toBeVisible();
 await expect(page.getByRole('group',{name:'Live portrait colour mode'})).toBeVisible();
 const fits=await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth);
 expect(fits).toBe(true);
});


test('production links restore a named preset and API-style transparency',async({page})=>{
 await page.goto('/?preset=Miles&transparent=true');
 await expect(page.locator('#subject')).toHaveText('Miles');
 await page.getByRole('tab',{name:'Canvas',exact:true}).click();
 await expect(page.getByRole('checkbox',{name:'Transparent background'})).toBeChecked();
 await page.goto('/studio?seed=Rory');
 await expect(page.getByRole('heading',{name:'Portrait Studio'})).toBeVisible();
});

test('animated SVG downloads from the production editor with the selected hat',async({page})=>{
 await page.goto('/studio?seed=Rory');
 await page.getByRole('combobox',{name:'Headwear'}).selectOption({label:'Santa hat'});
 const pending=page.waitForEvent('download');
 await page.getByRole('button',{name:'Animated SVG',exact:true}).click();
 const download=await pending;
 expect(download.suggestedFilename()).toBe('boplet-rory.svg');
 const content=await readFile(await download.path(),'utf8');
 expect(content).toContain('<animateTransform');
 expect(content).toContain('fill="#FFFFFF"');
 expect(content).toContain('M73 77 C79 62 85 39 103 29');
});


test('Copy API URL confirms success above the preview',async({page,browserName,context})=>{
 if(browserName==='chromium')await context.grantPermissions(['clipboard-read','clipboard-write']);
 else await page.addInitScript(()=>{
  let text='';
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async(value:string)=>{text=value;},readText:async()=>text}});
 });
 await page.goto('/studio?seed=Miles&frame=circle');
 await page.getByRole('button',{name:'Copy API URL'}).click();
 await expect(page.locator('#copy-feedback')).toBeVisible();
 await expect(page.locator('#copy-feedback')).toHaveText('API URL copied.');
 const copied=new URL(await page.evaluate(()=>navigator.clipboard.readText()));
 expect(copied.pathname).toBe('/api/v1/boplet/svg');
 expect(copied.searchParams.get('seed')).toBe('Miles');
 expect(copied.searchParams.get('frame')).toBe('circle');
});

test('blocked clipboard leaves an accessible selected URL beside the action',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('Blocked'))}});
 });
 await page.goto('/studio?seed=Miles');
 await page.getByRole('button',{name:'Copy API URL'}).click();
 await expect(page.locator('#copy-feedback')).toContainText('Could not copy automatically.');
 const manual=page.getByRole('textbox',{name:'API URL to copy manually'});
 await expect(manual).toBeFocused();
 await expect(manual).toHaveValue(/seed=Miles/);
 await manual.press('Escape');
 await expect(page.locator('#copy-feedback')).toBeHidden();
});


test('missing and removed page URLs show a styled 404 without redirecting',async({page})=>{
 for(const route of ['/classic-studio.html','/missing/portrait']){
  const response=await page.goto(route);
  expect(response?.status()).toBe(404);
  expect(new URL(page.url()).pathname).toBe(route);
  await expect(page.getByRole('heading',{name:'Page not found.'})).toBeVisible();
  const home=page.getByRole('link',{name:'Back to Home'});
  await expect(home).toHaveCSS('background-color','rgb(233, 241, 111)');
 }
 await page.getByRole('link',{name:'Open Studio',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Portrait Studio'})).toBeVisible();
});

test('disabled Studio fields, dropdowns and buttons change appearance and recover', async ({page}) => {
 await page.goto('/studio?seed=Rory&mode=ink');
 await page.getByRole('tab', {name:'Colours', exact:true}).click();
 const controls = [
  page.locator('#field-palette'),
  page.getByRole('textbox', {name:'Hair hex colour', exact:true}),
  page.getByRole('button', {name:'Reset hair colour', exact:true}),
 ] as const;
 const disabledFill='rgb(229, 230, 221)';
 for(const control of controls){
  await expect(control).toBeDisabled();
  await expect(control).toHaveCSS('background-color',disabledFill);
  await expect(control).toHaveCSS('opacity','1');
 }
 await page.getByRole('button', {name:'Colour', exact:true}).click();
 for(const control of controls.slice(0,2)){
  await expect(control).toBeEnabled();
  await expect(control).not.toHaveCSS('background-color',disabledFill);
 }
 await controls[1].fill('#AB583D');
 await controls[1].press('Tab');
 await expect(controls[2]).toBeEnabled();
 await expect(controls[2]).not.toHaveCSS('background-color',disabledFill);
});

test('a draft name survives trait changes until Apply', async ({page}) => {
 await page.goto('/studio?seed=Rory');
 const name=page.getByRole('textbox',{name:'Name',exact:true});
 await name.fill('Jordan Lee');
 await page.getByRole('combobox',{name:'Hair',exact:true}).selectOption({label:'Afro'});
 await expect(name).toHaveValue('Jordan Lee');
 await expect(page.locator('#subject')).toHaveText('Rory');
 await page.getByRole('button',{name:'Apply',exact:true}).click();
 await expect(page.locator('#subject')).toHaveText('Jordan Lee');
});

test('invalid hex is reported at the field and clears after correction', async ({page}) => {
 await page.goto('/studio?seed=Rory&mode=color');
 await page.getByRole('tab',{name:'Canvas',exact:true}).click();
 await checkHex('Background hex','#background-hex-error','#background-picker');
 await page.getByRole('tab',{name:'Colours',exact:true}).click();
 await checkHex('Hair hex colour','#hairHex-error','[aria-label="Hair colour picker"]');
 async function checkHex(label:string,errorId:string,pickerId:string){
  const hex=page.getByRole('textbox',{name:label,exact:true});
  const alert=page.locator(errorId);
  const picker=page.locator(pickerId);
  const old=await picker.inputValue();
  await hex.fill('#ABC');
  await hex.press('Tab');
  await expect(alert).toHaveText('Enter a six-digit hex colour.');
  await expect(alert).toBeVisible();
  await expect(hex).toHaveAttribute('aria-invalid','true');
  await expect(picker).toHaveValue(old);
  await hex.fill('#AABBCC');
  await hex.press('Tab');
  await expect(picker).toHaveValue('#aabbcc');
  await expect(alert).toBeHidden();
  await expect(hex).not.toHaveAttribute('aria-invalid','true');
 }
});

test('CSP allows local Studio assets and every portrait download without violations',async({page})=>{
 const violations: string[]=[];
 await page.exposeFunction('recordCspViolation',(directive:string)=>violations.push(directive));
 await page.addInitScript(()=>{
  const report=window as Window & {recordCspViolation?:(directive:string)=>void};
  document.addEventListener('securitypolicyviolation',event=>report.recordCspViolation?.(event.effectiveDirective));
 });
 const response=await page.goto('/studio?seed=Rory&mode=color&frame=circle');
 expect(response?.headers()['content-security-policy']).toContain("'wasm-unsafe-eval'");
 await expect(page.locator('svg [clip-path]').first()).toBeVisible();
 await page.getByRole('tab',{name:'Colours',exact:true}).click();
 const hair=page.getByRole('button',{name:'Hair #AB583D'});
 await expect(hair).toHaveCSS('--swatch','#AB583D');
 await hair.click();
 for(const [name,ext] of [['PNG','png'],['Animated SVG','svg'],['Lottie JSON','json'],['dotLottie','lottie']]){
  const pending=page.waitForEvent('download',{timeout:10000});
  await page.getByRole('button',{name,exact:true}).click();
  const file=await pending;
  expect(file.suggestedFilename()).toBe('boplet-rory.'+ext);
  const data=await readFile(await file.path());
  if(ext==='png') expect(data.subarray(1,4).toString()).toBe('PNG');
  if(ext==='svg') expect(data.toString()).toContain('<animateTransform');
  if(ext==='json') expect(JSON.parse(data.toString()).op).toBe(120);
  if(ext==='lottie') expect(data.readUInt32LE(0)).toBe(0x04034b50);
 }
 expect(violations).toEqual([]);
});

test('older clipboard feedback cannot overwrite the latest Copy API URL result',async({page})=>{
 type Write={value:string;resolve:()=>void;reject:(reason:Error)=>void};
 await page.addInitScript(()=>{
  const writes: Write[]=[];
  Object.assign(window,{bopletClipboardWrites:writes});
  Object.defineProperty(navigator,'clipboard',{value:{writeText:(value:string)=>new Promise<void>((resolve,reject)=>writes.push({value,resolve,reject}))}});
 });
 await page.goto('/studio?seed=Rory');
 const copy=page.getByRole('button',{name:'Copy API URL'});
 await copy.click();
 await page.getByRole('combobox',{name:'Hair',exact:true}).selectOption({label:'Afro'});
 await copy.click();
 const writes=await page.evaluate(()=>{
  const {bopletClipboardWrites} = window as Window & {bopletClipboardWrites?: Write[]};
  return bopletClipboardWrites?.map(({value})=>new URL(value).searchParams.get('hair'));
 });
 expect(writes).toEqual(['4','11']);
 await page.evaluate(()=>{
  const {bopletClipboardWrites} = window as Window & {bopletClipboardWrites?: Write[]};
  bopletClipboardWrites?.[1]?.resolve();
 });
 await expect(page.locator('#copy-feedback-text')).toHaveText('API URL copied.');
 await page.evaluate(async ()=>{
  const {bopletClipboardWrites} = window as Window & {bopletClipboardWrites?: Write[]};
  bopletClipboardWrites?.[0]?.reject(new Error('Earlier request denied'));
  await Promise.resolve();
 });
 await expect(page.locator('#copy-feedback-text')).toHaveText('API URL copied.');
 await expect(page.getByRole('textbox',{name:'API URL to copy manually'})).toBeHidden();
});

test('an invalid colour draft survives an unrelated palette change and Escape restores the applied colour',async({page})=>{
 await page.goto('/studio?seed=Rory&mode=color');
 await page.getByRole('tab',{name:'Colours'}).click();
 const hair=page.getByRole('textbox',{name:'Hair hex colour'});
 await hair.fill('#ABC');
 await hair.press('Tab');
 const error=page.locator('#hairHex-error');
 await expect(error).toBeVisible();
 await page.getByRole('combobox',{name:'Character palette'}).selectOption({index:2});
 await expect(hair).toHaveValue('#ABC');
 await expect(error).toBeVisible();
 await expect(hair).toHaveAttribute('aria-invalid','true');
 await hair.press('Escape');
 const applied=await page.getByLabel('Hair colour picker').inputValue();
 await expect(hair).toHaveValue(applied.toUpperCase());
 await expect(error).toBeHidden();
});

test('a paused Studio has no pending playback animation callback',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  const request=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window);
  const pending=new Set<number>();
  Object.assign(window,{bopletPendingFrames:()=>pending.size});
  window.requestAnimationFrame=callback=>{
   const id=request(time=>{pending.delete(id);callback(time);});
   if(new Error().stack?.includes('/assets/studio-'))pending.add(id);
   return id;
  };
  window.cancelAnimationFrame=id=>{pending.delete(id);cancel(id);};
 });
 await page.goto('/studio?seed=Rory');
 const count=()=>page.evaluate(()=>(window as Window & {bopletPendingFrames?:()=>number}).bopletPendingFrames?.());
 const toggle=page.locator('#play');
 await expect(toggle).toHaveText('Play');
 expect(await count()).toBe(0);
 await toggle.click();
 await expect.poll(count).toBe(1);
 await toggle.click();
 await expect(toggle).toHaveText('Play');
 expect(await count()).toBe(0);
});

test('typing and shuffling on Home update the preview and preserve the chosen name',async({page})=>{
 await page.goto('/');
 const input=page.getByLabel('Name your portrait');
 await input.fill('Jordan Avery');
 await expect(page.locator('#name')).toHaveText('Jordan Avery');
 await page.getByRole('button',{name:'Random name'}).click();
 await expect(input).not.toHaveValue('Jordan Avery');
 const name=await input.inputValue();
 await expect(page.locator('#name')).toHaveText(name);
 const mode=page.getByRole('group',{name:'Live portrait colour mode'});
 await mode.getByRole('button',{name:'Ink',exact:true}).click();
 await expect(mode.getByRole('button',{name:'Ink',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Miles',exact:true}).click();
 await expect(page.locator('#name')).toHaveText('Miles');
 await expect(input).toHaveValue('Miles');
 await expect(page.locator('#portrait svg')).toBeVisible();
});

test('API demo copies an updated URL and offers manual selection if blocked',async({page})=>{
 await page.addInitScript(()=>{
  let calls=0;
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{
   if (calls++>0)throw new Error('Clipboard denied');
  }}});
 });
 await page.goto('/api');
 await page.getByLabel('Name',{exact:true}).fill('Jordan Avery');
 const copy=page.getByRole('button',{name:'Copy URL',exact:true});
 await copy.click();
 await expect(page.locator('#api-status')).toHaveText('API URL copied.');
 await copy.click();
 const url=page.getByLabel('SVG endpoint',{exact:true});
 await expect(url).toBeFocused();
 expect(new URL(await url.inputValue()).searchParams.get('seed')).toBe('Jordan Avery');
 await expect(page.locator('#api-status')).toHaveText('Select and copy the URL above.');
});

test('Studio shows a recoverable error if the browser cannot encode PNG',async({page})=>{
 await page.addInitScript(()=>{
  HTMLCanvasElement.prototype.toBlob=function(callback){callback(null);};
 });
 await page.goto('/studio');
 await page.getByRole('button',{name:'PNG',exact:true}).click();
 await expect(page.locator('#status')).toHaveText('Could not download this portrait. Try again.');
});

test('keyboard tabs expose Motion and the Surprise choice reaches the preview',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/studio');
 const first=page.getByRole('tab',{name:'Character'});
 const motion=page.getByRole('tab',{name:'Motion'});
 await first.focus();
 await first.press('End');
 await expect(motion).toBeFocused();
 await expect(motion).toHaveAttribute('aria-selected','true');
 await page.getByRole('button',{name:/Surprised/}).click();
 await expect(page.locator('#play')).toHaveText('Pause');
 await expect(page.locator('#portrait animateTransform').first()).toHaveCount(1);
 await motion.focus();
 await motion.press('Home');
 await expect(first).toBeFocused();
});

test('Studio retries dotLottie after the first WASM request fails',async({page})=>{
 let requests=0;
 await page.route('**/*.wasm',async route=>{
  if(++requests===1)await route.abort();
  else await route.continue();
 });
 await page.goto('/studio?seed=Miles');
 const button=page.getByRole('button',{name:'dotLottie',exact:true});
 await button.click();
 await expect(page.locator('#status')).toHaveText('Could not download this portrait. Try again.');
 const pending=page.waitForEvent('download');
 await button.click();
 const file=await pending;
 expect(file.suggestedFilename()).toBe('boplet-miles.lottie');
 expect((await readFile(await file.path())).readUInt32LE(0)).toBe(0x04034b50);
 expect(requests).toBe(2);
});
