import { test, after, before } from 'node:test';
import { strict as assert } from 'node:assert';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = new URL('../dist/index.html',import.meta.url).href;
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']}); console.log('Browser:', browser.version());});
after(async()=>{await browser?.close();});
async function withPage(width, fn) {
 const context = await browser.newContext({viewport:{width,height:800},offline:true, acceptDownloads:true});
 const page=await context.newPage();
 const errors=[];const network=[];
 page.on('pageerror',err=>errors.push(err.message));
 page.on('request',req=>{if(/^https?:/.test(req.url())) network.push(req.url());});
 try {await page.goto(url);await fn(page);assert.deepEqual(errors,[]);assert.deepEqual(network,[]);}
 finally {await context.close();}
}
test('real standalone file offline: bilingual directions and exact synthetic canonical payload',()=>withPage(1440,async page=>{
 const input=page.locator('#mock-code');
 assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
 assert.equal(await input.getAttribute('dir'),'ltr');
 await input.fill('۰١۲۳٤۵');
 assert.equal(await page.locator('#canonical').innerText(),'012345');
 assert.equal(await page.locator('#ascii').innerText(),'—');
 assert.equal(await page.locator('#score').innerText(),'11/11');
 assert.deepEqual(await page.locator('#slots .slot').allTextContents(), ['0','1','2','3','4','5']);
 await page.getByRole('button',{name:'English'}).click();
 assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
 assert.equal(await page.locator('html').getAttribute('lang'),'en');
 assert.equal(await page.locator('#canonical').innerText(),'012345');
 assert.equal(await page.getByRole('textbox',{name:'Synthetic code draft'}).count(),1);
 assert.equal(await page.locator('#slots').getAttribute('aria-hidden'),'true');
}));
test('overlength, partial, unsupported and exact values are never silently truncated',()=>withPage(390,async page=>{
 const input=page.locator('#mock-code');const canonical=page.locator('#canonical');
 for(const [value,status] of [['۰۱۲۳','partial'],['۰۱۲۳۴۵۶','overlength'],['۰۱۲۳۴۵\u202e','invalid-character']]){
  await input.fill(value);assert.equal(await input.inputValue(),value);
  assert.equal(await canonical.getAttribute('data-status'),status); assert.equal(await canonical.innerText(),'—');
 }
 assert.equal(await input.getAttribute('aria-invalid'),'true');
 await input.fill('012345');assert.equal(await canonical.innerText(),'012345');assert.equal(await input.getAttribute('aria-invalid'),'false');
}));
test('keyboard editing, input composition boundary, length change and clear draft',()=>withPage(390,async page=>{
 const input=page.locator('#mock-code');const canonical=page.locator('#canonical');
 await input.fill('012345');
 await input.press('End');await input.press('Backspace');assert.equal(await canonical.getAttribute('data-status'),'partial');
 await input.press('5');assert.equal(await canonical.innerText(),'012345');
 await input.dispatchEvent('compositionstart');
 await input.fill('۰۱۲۳');
 assert.equal(await canonical.innerText(),'—');
 assert.equal(await canonical.getAttribute('data-status'),'composing');
 await input.dispatchEvent('compositionend');
 assert.equal(await canonical.getAttribute('data-status'),'partial');
 await page.locator('#width').selectOption('4');
 assert.equal(await canonical.innerText(),'0123');
 await page.locator('#reset').click();assert.equal(await input.inputValue(),'');
 assert.equal(await canonical.getAttribute('data-status'),'empty');
 assert.equal(await input.evaluate(node=>document.activeElement===node),true);
}));
test('fixture report is synthetic-only; real draft is not exported',()=>withPage(1440,async page=>{
 await page.locator('#mock-code').fill('987654');
 const downloaded=page.waitForEvent('download');
 await page.locator('#download').click();
 const artifact=await downloaded;
 assert.equal(artifact.suggestedFilename(),'rtl-code-fixtures.json');
 const bytes=await readFile(await artifact.path(),'utf8');
 assert.equal(bytes.includes('987654'),false);
 const json=JSON.parse(bytes);assert.equal(json.synthetic,true);assert.equal(json.width,6);
 assert.equal(json.results.length,11);assert.ok(json.results.every(row=>row.passed));
}));
for(const viewport of [320,390,1440]) test(`responsive ${viewport}px: no page horizontal overflow; table scrolls locally`,()=>withPage(viewport,async page=>{
 await page.locator('#width').selectOption('8');
 for(const dir of ['rtl','ltr']){
  assert.equal(await page.locator('html').getAttribute('dir'),dir);
  const dimensions=await page.evaluate(()=>({window:innerWidth,document:document.documentElement.scrollWidth,table:document.querySelector('.table-wrap').clientWidth,content:document.querySelector('.table-wrap').scrollWidth}));
  assert.ok(dimensions.document<=dimensions.window,JSON.stringify(dimensions));
  if(viewport<520){assert.ok(dimensions.content>dimensions.table);assert.equal(await page.locator('.table-wrap').getAttribute('tabindex'),'0');}
  await page.locator('#language').click();
 }
}));
