import { assess, asciiOnly, fixtures, type Width } from './contract.ts';

const strings = {
 fa: {
  kicker:'آزمایشگاه کوچک فرانت‌اند',headline:'کدها فقط عدد نیستند.',intro:'نمونه‌های ساختگی را از دید یک فرم راست‌چین، اعتبارسنجی ASCII و قرارداد نهایی API مقایسه کنید.',
  notice:'فقط کدهای آزمایشی؛ هرگز از کد واقعی پیامک، رمز یا کد ورود استفاده نکنید. داده‌ها فقط در همین تب‌اند.',
  length:'طول مورد انتظار', reset:'پاک کردن',entry:'ورودی آزمایشی',codeLabel:'پیش‌نویس ساختگی',
  hint:'اعداد فارسی، عربی و لاتین؛ فاصله و خط تیره پذیرفته می‌شود. هیچ ارسال خودکاری انجام نمی‌شود.',
  compare:'مقایسه قراردادها',ascii:'ورودی محدود به ASCII',normalized:'قرارداد ورودی بومی',
  contractHint:'کد کامل به‌صورت رشته تولید می‌شود، نه Number؛ صفر ابتدایی حفظ می‌شود. پیش‌نویس ناقص یا نامعتبر هیچ مقدار نهایی ندارد.',
  noNative:'این ابزار آزمایش احراز هویت نیست؛ ارسال پیامک، API، WebOTP و تکمیل خودکار دستگاه عمداً ندارد.',
  suite:'ماتریس آزمون',suiteDesc:'روی نام هر نمونه کلیک کنید تا در فرم بالا مشاهده شود.',test:'آزمایش',sample:'نمونه',contract:'قرارداد',result:'نتیجه',
  download:'دانلود گزارش نمونه‌ها (JSON)',footer:'بدون سرور، بدون ذخیره‌سازی محلی، بدون جمع‌آوری اطلاعات.',
  plain:'لاتین',persian:'فارسی',arabic:'عربی',mixed:'ترکیبی',grouped:'خط تیره',spaces:'فاصله',short:'ناقص',long:'طول اضافی',letter:'حرف لاتین',bidi:'علامت تغییر جهت',fullwidth:'اعداد تمام‌عرض',
  empty:'آماده ورود نمونه',composing:'در حال ورود',partial:'پیش‌نویس ناقص','ready':'کامل؛ بدون ارسال','invalid-character':'نویسه خارج از قرارداد',overlength:'تعداد رقم بیش از حد',
  pass:'قبول',fail:'رد',notAvailable:'—',examples:'نمونه‌های ساختگی',language:'English'
 },
 en: {
  kicker:'A small frontend QA lab',headline:'Codes are not numbers.',intro:'Compare synthetic verification-code drafts across an RTL form, an ASCII-only validator, and a canonical string contract.',
  notice:'Use synthetic test codes only. Never enter a real SMS code, password, or login code. Drafts remain in this tab.',
  length:'Expected length',reset:'Clear draft',entry:'Fixture editor',codeLabel:'Synthetic code draft',
  hint:'Accepts Persian, Arabic-Indic and ASCII digits, ASCII spaces and hyphens. Nothing submits automatically.',
  compare:'Compare contracts',ascii:'ASCII-only validator',normalized:'Localized input contract',
  contractHint:'The complete code is a string, not a Number; leading zeroes survive. Incomplete or invalid drafts have no payload.',
  noNative:'Not an authentication tool. No SMS, API, WebOTP, or device autofill integrations are implemented.',
  suite:'Test matrix',suiteDesc:'Select a fixture name to inspect its draft above.',test:'Check',sample:'Sample',contract:'Contract',result:'Result',
  download:'Download fixture report (JSON)',footer:'No server dependency, persistent storage, or analytics.',
  plain:'ASCII',persian:'Persian',arabic:'Arabic-Indic',mixed:'Mixed digits',grouped:'Hyphen',spaces:'Spaces',short:'Too short',long:'Too long',letter:'Letter',bidi:'Bidi override',fullwidth:'Fullwidth',
  empty:'Ready for a sample',composing:'Editing in progress',partial:'Incomplete draft',ready:'Complete; not submitted','invalid-character':'Unsupported character',overlength:'Too many digits',
  pass:'Pass',fail:'Fail',notAvailable:'—',examples:'Synthetic fixtures',language:'فارسی'
 }
} as const;
type Lang = keyof typeof strings;
type Key = keyof typeof strings.en;
let locale: Lang = 'fa';
function element<T extends HTMLElement>(id: string): T {
 const target = document.getElementById(id);
 if (!target) throw new Error('Missing element ' + id);
 return target as T;
}
const code = element<HTMLInputElement>('mock-code');
const size = element<HTMLSelectElement>('width');
let composing = false;
function text(key: Key) { return strings[locale][key]; }
function width(): Width { return Number(size.value) as Width; }
function make<K extends keyof HTMLElementTagNameMap>(tag: K, value?: string): HTMLElementTagNameMap[K] {
 const node = document.createElement(tag); if (value !== undefined) node.textContent = value; return node;
}
function visibleSample(input: string) { return input.replace(/\u202e/g, '[U+202E]').replace(/ /g, '␣'); }
function updateDraft() {
 if (composing) return;
 const result = assess(code.value, width());
 const invalid = result.status === 'invalid-character' || result.status === 'overlength';
 code.setAttribute('aria-invalid', String(invalid));
 const state = element('state'); state.textContent = text(result.status);
 state.className = 'status ' + (invalid ? 'error' : result.status === 'ready' ? 'ready' : '');
 element('ascii').textContent = asciiOnly(code.value, width()) ?? text('notAvailable');
 element('canonical').textContent = result.canonical ?? text('notAvailable');
 element('canonical').dataset.status = result.status;
 const slots = element('slots'); slots.replaceChildren();
 for (let i=0; i<width(); i++) {
   const slot = make('span', result.canonical?.[i] ?? '·');
   slot.className = 'slot'; slots.append(slot);
 }
}
function selectFixture(input: string) { code.value = input; updateDraft(); code.focus(); }
function fixtureReport() {
 return fixtures(width()).map(fixture => {
   const actual = assess(fixture.input, width());
   const ascii = asciiOnly(fixture.input, width());
   return { id: fixture.id, fixture: fixture.input, expected: fixture.expected, expectedStatus: fixture.status,
     canonical: actual.canonical, status: actual.status, asciiOnly: ascii,
     passed: actual.canonical === fixture.expected && actual.status === fixture.status };
 });
}
function renderMatrix() {
 const records = fixtureReport();
 const table = element('matrix'); table.replaceChildren();
 const examples = element('examples'); examples.replaceChildren(); examples.setAttribute('aria-label', text('examples'));
 for (const row of records) {
   const fixtureName = text(row.id as Key);
   const button = make('button', fixtureName); button.type = 'button'; button.className = 'fixture-btn';
   button.addEventListener('click', () => selectFixture(row.fixture));
   const tr = make('tr'); const nameCell = make('th'); nameCell.scope = 'row'; nameCell.append(button); tr.append(nameCell);
   for (const value of [visibleSample(row.fixture), row.asciiOnly ?? '—', row.canonical ?? '—']) {
     const td = make('td'); const valueNode=make('code', value); valueNode.dir='ltr'; td.append(valueNode); tr.append(td);
   }
   const verdict=make('td',text(row.passed?'pass':'fail')); verdict.className=row.passed?'ready':'error';
   tr.append(verdict); table.append(tr);
   if (['plain','persian','mixed','long'].includes(row.id)) {
     const example=make('button',fixtureName); example.type='button'; example.addEventListener('click',()=>selectFixture(row.fixture)); examples.append(example);
   }
 }
 element('score').textContent=records.filter(row=>row.passed).length+'/'+records.length;
}
function translate() {
 document.documentElement.lang=locale; document.documentElement.dir=locale==='fa'?'rtl':'ltr';
 for(const item of document.querySelectorAll<HTMLElement>('[data-i18n]')) item.textContent=text(item.dataset.i18n as Key);
 const language=element('language'); language.textContent=text('language'); language.lang=locale==='fa'?'en':'fa';
 code.placeholder=fixtures(width())[1].input;
 updateDraft(); renderMatrix();
}
code.addEventListener('input',updateDraft);
code.addEventListener('compositionstart',()=>{
 composing=true;
 code.setAttribute('aria-invalid','false');
 const state=element('state'); state.textContent=text('composing'); state.className='status';
 for(const id of ['ascii','canonical']) element(id).textContent=text('notAvailable');
 element('canonical').dataset.status='composing';
 for(const slot of element('slots').children) slot.textContent='·';
});
code.addEventListener('compositionend',()=>{ composing=false; updateDraft(); });
size.addEventListener('change',()=> { translate(); });
element('reset').addEventListener('click',()=>selectFixture(''));
element('language').addEventListener('click',()=>{ locale=locale==='fa'?'en':'fa'; translate(); });
element('download').addEventListener('click',()=>{
 // This report intentionally contains only bundled synthetic fixtures, never the user's draft.
 const blob=new Blob([JSON.stringify({ version:1, synthetic:true, width:width(), results:fixtureReport() },null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob); const a=make('a'); a.href=url; a.download='rtl-code-fixtures.json'; a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
});
translate();
