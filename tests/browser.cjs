const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const data=require('../scripts/locales.json');
const site='https://ziontechgroup.com';
const base=site+'/knowledge-base-copilot/';
const url=l=>base+(l.route?'index-'+l.route+'.html':'');
const html=Object.fromEntries(Object.values(data).map(l=>[url(l),fs.readFileSync(path.join(__dirname,'..',l.route?'index-'+l.route+'.html':'index.html'),'utf8')]));
const hubTargets={
 en:site+'/apps/',
 'pt-BR':site+'/zion-app-network/home-pt.html',
 es:site+'/zion-app-network/home-es.html',
 fr:site+'/zion-app-network/home-fr.html',
 de:site+'/zion-app-network/home-de.html'
};
const gapTargets={en:site+'/knowledge-gap-finder/','pt-BR':site+'/knowledge-gap-finder/pt/',es:site+'/knowledge-gap-finder/es/',fr:site+'/knowledge-gap-finder/fr/',de:site+'/knowledge-gap-finder/de/'};
const readme=fs.readFileSync(path.join(__dirname,'..','README.md'),'utf8');
assert(!/Zero-hallucination guardrails|Grounded answers with source citations|Slack\/Teams-ready deployment/.test(readme));
for(const target of Object.values(gapTargets))assert(readme.includes(target));
const long='receiving '+'x'.repeat(320)+' tail';
const scenarios=[
 ['', '',-1,'',''],
 ['RECEIVING requires a label.','receiving',1,'70','RECEIVING requires a label.'],
 ['Cooling is separate.\n\nRouter queue evidence.','router queue',2,'80','Router queue evidence.'],
 ['Primary uses spare.\n\nAlternate uses spare.','spare',1,'70','Primary uses spare.'],
 ['The sensor is fictional.','sensor sensor sensor sensor',1,'95','The sensor is fictional.'],
 ['A serialnumber is an identifier.','serial',1,'70','A serialnumber is an identifier.'],
 ['Use a fan.','fan',-1,'',''],
 ['Notice: entrée.','entree',-1,'',''],
 [long,'receiving',1,'70',long.slice(0,300)],
 ['<case-note>Maintained service</case-note>','maintained',1,'70','<case-note>Maintained service</case-note>'],
 ['Test queue note.\n\n\nAnother note.','another',2,'70','Another note.'],
 ['A fictional planet.\n\nA fictional plant.','plan',1,'70','A fictional planet.'],
 ['A fictional planet.\n\nA fictional plant.','plan plan plan plan',1,'95','A fictional planet.'],
 ['x'.repeat(310)+' fictional planet.','plan',1,'70','x'.repeat(300)]
];
async function run(){
 const browser=await chromium.launch();
 try{
  for(const width of [390,1366])for(const [lang,l] of Object.entries(data)){
   const page=await browser.newPage({viewport:{width,height:768}});
   const directory=site+'/zion-app-network/directory-'+l.directory+'.html';
   const hubTarget=hubTargets[lang],gapTarget=gapTargets[lang];
   const network=[];
   await page.route('**/*',r=>{
    const u=r.request().url();network.push(u);
    if(html[u])return r.fulfill({contentType:'text/html; charset=utf-8',body:html[u]});
    if(u===directory)return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><h1>Directory fixture</h1></html>'});
    if(u===gapTarget){
     assert.equal(r.request().method(),'GET');assert.equal(r.request().postData(),null);
     return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><h1>Gap checklist fixture</h1></html>'});
    }
    if(u===hubTarget)return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><h1>Network home fixture</h1></html>'});
    return r.abort();
   });
   assert.equal((await page.goto(url(l)+'#snippet-check')).status(),200);
   await page.waitForFunction(()=>document.activeElement?.id==='snippet-check',undefined,{timeout:5000});
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),url(l));
   assert.equal(await page.locator('header nav [aria-current=page]').getAttribute('hreflang'),lang);
   assert.equal(await page.locator('form,iframe,script[src]').count(),0);
   assert.equal(await page.locator('label[for=kb]').innerText(),l.copy[3]);
   assert.equal(await page.locator('label[for=q]').innerText(),l.copy[5]);
   assert.equal(await page.locator('#out').innerText(),'');
   const method=page.locator('#match-method');
   assert.equal(await method.count(),1);
   assert.equal(await method.innerText(),l.methodNote);
   assert.equal(await page.locator('#q').getAttribute('aria-describedby'),'match-method');
   assert.equal(await page.locator('#ask').getAttribute('aria-describedby'),'match-method');
   assert.equal(await page.locator('a').count(),14);
   assert.equal(await page.locator('#kb').inputValue(),'');
   assert.equal(await page.locator('#q').inputValue(),'');
   for(const id of ['kb','q','ask']){
    await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('id'),id);
   }
   const before=network.length;
   for(const [j,[kb,q,article,score,excerpt]] of scenarios.entries()){
    await page.locator('#kb').fill(kb);await page.locator('#q').fill(q);
    await page.locator('#ask').press(j%2?'Space':'Enter');
    const out=page.locator('#out');
    assert.equal(await out.getAttribute('data-article'),article===-1?'':String(article));
    assert.equal(await out.getAttribute('data-score'),score);
    assert.equal(await out.textContent(),article===-1?l.copy[10]+'\n\n'+l.copy[11]+': commercial@ziontechgroup.com':l.copy[8]+' '+article+':\n'+excerpt+'...\n\n'+l.copy[9]+': '+score+'%');
    assert.equal(await out.locator('case-note').count(),0);
    assert.equal(await page.locator(':focus').getAttribute('id'),'ask');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
   }
   assert.equal(network.length,before);
   await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('href'),directory);
   await Promise.all([page.waitForURL(directory),page.keyboard.press('Enter')]);assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();
   for(const [k,v] of Object.entries(data)){
    assert.equal(await page.locator('header nav a[hreflang="'+k+'"]').evaluate(e=>e.href),url(v));
    assert.equal(await page.locator('link[rel=alternate][hreflang="'+k+'"]').getAttribute('href'),url(v));
   }
   // Keyboard continues from the existing directory return to the new in-exercise links.
   const exercise=page.getByRole('navigation',{name:l.exerciseLanguage,exact:true});
   const label=page.locator('#exercise-language-label');
   assert.equal(await label.isVisible(),true);
   assert.equal(await label.getAttribute('aria-hidden'),'true');
   assert.equal(await label.innerText(),l.exerciseLanguage);
   assert.equal(await exercise.count(),1);
   const accessibility=await page.locator('main').ariaSnapshot();
   assert.equal(accessibility.split(l.exerciseLanguage).length-1,1);
   const targets=Object.entries(data).filter(([k])=>k!==lang);
   assert.equal(await exercise.locator('a').count(),targets.length);
   for(const [k,v] of targets)
    assert.equal(await exercise.locator('a[hreflang="'+k+'"]').evaluate(e=>e.href),url(v)+'#snippet-check');
   // A fresh public entry is independent of history focus in the intercepted directory fixture.
   // Observe the browser's fragment focus first, then traverse the prior controls with Tab.
   await page.goto('about:blank');
   assert.equal((await page.goto(url(l)+'#snippet-check')).status(),200);
   await page.waitForFunction(()=>document.activeElement?.id==='snippet-check',undefined,{timeout:5000});
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'kb');
   await page.locator('#kb').fill('Receiving requires a label.');
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'q');
   await page.locator('#q').fill('receiving');
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'ask');
   await page.keyboard.press('Enter');
   assert.equal(await page.locator('#out').getAttribute('data-article'),'1');
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'directory-return');
   const localeKeys=Object.keys(data);
   const target=localeKeys[(localeKeys.indexOf(lang)+1)%localeKeys.length];
   const destination=url(data[target])+'#snippet-check';
   for(const [k] of targets){
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('hreflang'),k);
    if(k===target)break;
   }
   await Promise.all([page.waitForURL(destination),page.keyboard.press('Enter')]);
   // Native fragment navigation focuses the heading; no focus script is used.
   await page.waitForFunction(()=>document.activeElement?.id==='snippet-check',undefined,{timeout:5000});
   assert.equal(await page.locator('html').getAttribute('lang'),target);
   assert.equal(await page.locator('#kb').inputValue(),'');
   assert.equal(await page.locator('#q').inputValue(),'');
   assert.equal(await page.locator('#out').innerText(),'');
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'kb');
   // Keep the original top-of-page selector separate and its target fragment-free.
   const nav=page.locator('header nav a[hreflang="'+lang+'"]');
   await Promise.all([page.waitForURL(url(l)),nav.press('Enter')]);
   assert.equal(new URL(page.url()).hash,'');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   // From the real exercise entry, all existing links precede the hub in native order.
   await page.goto('about:blank');
   assert.equal((await page.goto(url(l)+'#snippet-check')).status(),200);
   await page.waitForFunction(()=>document.activeElement?.id==='snippet-check',undefined,{timeout:5000});
   for(const id of ['kb','q','ask','directory-return']){
    await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('id'),id);
   }
   for(const [k] of targets){
    await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('hreflang'),k);
   }
   await page.keyboard.press('Tab');
   const footer=page.locator('footer a');
   assert.equal(await page.locator(':focus').getAttribute('href'),hubTarget);
   assert.equal(await footer.first().getAttribute('hreflang'),lang==='en'?null:lang);
   assert.deepEqual(await footer.evaluateAll(as=>as.map(a=>a.href)),[hubTarget,'https://github.com/Zion-support/knowledge-base-copilot',site+'/rag-forge/',gapTarget]);
   await Promise.all([page.waitForURL(hubTarget),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   // Use a fresh exercise entry; the new handoff comes after every original focusable link.
   await page.goto('about:blank');
   assert.equal((await page.goto(url(l)+'#snippet-check')).status(),200);
   await page.waitForFunction(()=>document.activeElement?.id==='snippet-check',undefined,{timeout:5000});
   for(const id of ['kb','q','ask','directory-return']){
    await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('id'),id);
   }
   for(const [k] of targets){
    await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('hreflang'),k);
   }
   for(const href of [hubTarget,'https://github.com/Zion-support/knowledge-base-copilot',site+'/rag-forge/',gapTarget]){
    await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('href'),href);
   }
   const gapLink=page.locator('#gap-planning-link');
   assert.equal(await page.locator(':focus').getAttribute('id'),'gap-planning-link');
   assert.equal(await gapLink.getAttribute('lang'),lang);
   assert.equal(await gapLink.getAttribute('hreflang'),lang);
   assert.equal(await gapLink.innerText(),l.gapHandoff.label);
   assert.equal(await page.locator('#gap-handoff').innerText(),l.gapHandoff.label+'. '+l.gapHandoff.description);
   assert.equal(await page.locator('#kb').inputValue(),'');
   assert.equal(await page.locator('#q').inputValue(),'');
   assert.equal(await page.locator('#out').innerText(),'');
   await Promise.all([page.waitForURL(gapTarget),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();
   assert.equal(page.url(),url(l)+'#snippet-check');
   assert.equal(await page.locator('#kb').inputValue(),'');
   assert.equal(await page.locator('#q').inputValue(),'');
   assert.equal(await page.locator('#out').innerText(),'');
   assert(network.every(x=>Object.hasOwn(html,x)||x===directory||x===hubTarget||x===gapTarget));
   console.log(lang+' '+width+'px: native gap checklist GET-only keyboard roundtrip, no transfer, empty source unchanged');
   console.log(lang+' '+width+'px: 14 matching cases, no network, native exercise '+lang+' → '+target+' focus/empty fields; one accessible exercise label; original header locale and same-language footer preserved');
   await page.close();
  }
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
