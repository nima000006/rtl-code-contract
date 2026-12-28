import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const { JSDOM }=require(process.env.JSDOM_MODULE||'jsdom');
const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
// Execute exactly the generated inline script after parsing the built document.
// JSDOM does not run type=module scripts itself.
function withDom(fn){
 const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://test.invalid/'});
 const {window}=dom;const d=window.document;
 try{return fn(window,d,d.querySelector('script[type="module"]').textContent);}
 finally{dom.window.close();}
}
function edit(w,d,value){const input=d.getElementById('mock-code');input.value=value;input.dispatchEvent(new w.Event('input',{bubbles:true}));return input;}
test('generated markup and inline script render the localized matrix',()=>withDom((w,d,code)=>{
 w.eval(code);
 assert.equal(d.documentElement.dir,'rtl');assert.equal(d.documentElement.lang,'fa');
 assert.equal(d.querySelectorAll('#matrix tr').length,11);assert.equal(d.getElementById('score').textContent,'11/11');
 assert.equal(d.getElementById('mock-code').dir,'ltr');assert.equal(d.getElementById('slots').getAttribute('aria-hidden'),'true');
 edit(w,d,'۰١۲۳٤۵');
 assert.equal(d.getElementById('canonical').textContent,'012345');assert.equal(d.getElementById('ascii').textContent,'—');
 assert.deepEqual([...d.querySelectorAll('#slots .slot')].map(x=>x.textContent),['0','1','2','3','4','5']);
}));
test('overlength and invisible characters do not create an effective payload',()=>withDom((w,d,code)=>{
 w.eval(code);
 for(const [draft,status] of [['۰۱۲۳','partial'],['۰۱۲۳۴۵۶','overlength'],['۰۱۲۳۴۵\u202e','invalid-character']]){
  const control=edit(w,d,draft); assert.equal(control.value,draft);assert.equal(d.getElementById('canonical').dataset.status,status);
  assert.equal(d.getElementById('canonical').textContent,'—');
 }
 assert.equal(d.getElementById('mock-code').getAttribute('aria-invalid'),'true');
}));
test('language, code-width changes, synthetic fixture buttons and clear',()=>withDom((w,d,code)=>{
 w.eval(code); d.getElementById('examples').children[1].click();
 assert.equal(d.getElementById('canonical').textContent,'012345');
 d.getElementById('language').click();assert.equal(d.documentElement.lang,'en');assert.equal(d.documentElement.dir,'ltr');
 assert.equal(d.querySelector('label[for="mock-code"]').textContent,'Synthetic code draft');
 d.getElementById('width').value='4';d.getElementById('width').dispatchEvent(new w.Event('change'));
 assert.equal(d.getElementById('canonical').dataset.status,'overlength');assert.equal(d.getElementById('score').textContent,'11/11');
 d.getElementById('examples').children[1].click();assert.equal(d.getElementById('canonical').textContent,'0123');
 d.getElementById('reset').click();assert.equal(d.getElementById('mock-code').value,'');
 assert.equal(d.getElementById('canonical').dataset.status,'empty');
}));
test('composition holds no complete payload until end',()=>withDom((w,d,code)=>{
 w.eval(code);const input=edit(w,d,'012345');input.dispatchEvent(new w.Event('compositionstart'));
 edit(w,d,'۰۱۲۳');assert.equal(d.getElementById('canonical').dataset.status,'composing');assert.equal(d.getElementById('canonical').textContent,'—');
 input.dispatchEvent(new w.Event('compositionend'));assert.equal(d.getElementById('canonical').dataset.status,'partial');
}));
test('the export captures only synthetic fixture data, not the current edit',()=>withDom((w,d,code)=>{
 let exported;
 // Intercept the in-memory download in DOM simulation; no browser/file transfer is performed.
 w.Blob=class {constructor(parts){exported=parts.join('');}};
 w.URL.createObjectURL=()=> 'blob:fixture-test';w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 w.eval(code);edit(w,d,'987654');d.getElementById('download').click();
 assert.equal(exported.includes('987654'),false);const report=JSON.parse(exported);
 assert.equal(report.synthetic,true);assert.equal(report.results.length,11);assert.ok(report.results.every(row=>row.passed));
}));
