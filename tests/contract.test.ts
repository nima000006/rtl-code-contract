import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { assess, asciiOnly, asAsciiDigit, fixtures, type Width } from '../src/contract.ts';
for (const width of [4,6,8] as const) {
 for (const fixture of fixtures(width)) {
  test(`${width} slots: ${fixture.id}`,()=>{
   const result=assess(fixture.input,width);
   assert.equal(result.canonical,fixture.expected); assert.equal(result.status,fixture.status);
  });
 }
}
test('all supported scripts and leading zero remain string',()=>{
 for (const zero of [0x30,0x660,0x6f0]) for(let i=0;i<10;i++) assert.equal(asAsciiDigit(String.fromCodePoint(zero+i)),String(i));
 assert.equal(assess('۰۰۰۰۰۱',6).canonical,'000001');
});
test('empty/separators only do not create a code',()=>{
 for(const draft of ['', ' ', '-', ' -- ']) assert.deepEqual(assess(draft,4),{status:'empty',canonical:null,digitCount:0});
});
test('reject other digits, punctuation, invisible and non-ASCII whitespace',()=>{
 for(const bad of ['１２３４','𝟬','−','\t','\n','\u200e','\u2066','\u00a0','۰۱۲۳.۴۵','۰۱۲۳،۴۵','۱/۲','۰۱۲۳😀']) assert.equal(assess(bad,6).status,'invalid-character');
});
test('does not silently strip extra digits',()=>assert.deepEqual(assess('۰۱۲۳۴۵۶',6),{status:'overlength',canonical:null,digitCount:7}));
test('baseline is deliberately ASCII-only and exact-length',()=>{
 assert.equal(asciiOnly('012345',6),'012345');
 for(const draft of ['۰۱۲۳۴۵','٠١٢٣٤٥','01234','0123456','012-345'])assert.equal(asciiOnly(draft,6),null);
});
