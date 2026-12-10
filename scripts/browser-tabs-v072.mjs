import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const b=await chromium.launch({headless:true,args:['--no-sandbox']}),results=[];fs.mkdirSync('docs/previews-v072',{recursive:true});
try{
 for(const width of [1440,1214,768,390])for(const lang of ['fr','ar'])for(const slug of ['contact','faq-preparer-consultation']){
  const context=await b.newContext({viewport:{width,height:1000}}),page=await context.newPage(),errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));const path=(lang==='ar'?'/ar/':'/')+slug+'/';
  await page.goto('http://127.0.0.1:8120'+path);await page.waitForFunction(()=>document.querySelector('[data-tabs-ready]'));await page.evaluate(()=>window.FlowBG.pause());
  const tabs=page.getByRole('tab'),count=slug==='contact'?5:4;assert.equal(await tabs.count(),count);assert.equal(await page.getByRole('tabpanel').count(),1);
  if(width>=1200){assert.equal(await page.locator('.floating-header').evaluate(el=>Math.round(el.getBoundingClientRect().height)),71);assert.equal(await page.locator('.navigation-pill').evaluate(el=>new Set([...el.children].map(e=>Math.round(e.getBoundingClientRect().y))).size),1);}
  for(let i=0;i<count;i++){
   const tab=tabs.nth(i),id=await tab.getAttribute('data-tab');await tab.click();assert.equal(await tab.getAttribute('aria-selected'),'true');assert.ok(page.url().endsWith('#'+id));assert.equal(await page.getByRole('tabpanel').count(),1);assert.equal(await page.getByRole('tabpanel').getAttribute('id'),id);assert.equal(await page.locator('[role=tab][tabindex="0"]').count(),1);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'document overflow '+path+' '+width+' '+id);
   const details=page.getByRole('tabpanel').locator('details').first();if(await details.count()){await details.locator('summary').click();assert.equal(await details.getAttribute('open'),'');await details.locator('summary').click();}
  }
  await page.reload();await page.waitForFunction(()=>document.querySelector('[data-tabs-ready]'));assert.equal(await page.getByRole('tabpanel').getAttribute('id'),await tabs.last().getAttribute('data-tab'));
  await tabs.first().click();await tabs.nth(1).click();await page.goBack();assert.equal(await page.getByRole('tabpanel').getAttribute('id'),await tabs.first().getAttribute('data-tab'));await page.goForward();assert.equal(await page.getByRole('tabpanel').getAttribute('id'),await tabs.nth(1).getAttribute('data-tab'));
  await tabs.first().focus();await page.keyboard.press(lang==='ar'?'ArrowLeft':'ArrowRight');assert.equal(await tabs.nth(1).evaluate(t=>t===document.activeElement),true);await page.keyboard.press('End');assert.equal(await tabs.last().getAttribute('aria-selected'),'true');await page.keyboard.press('Home');assert.equal(await tabs.first().getAttribute('aria-selected'),'true');await page.keyboard.press('Tab');assert.equal(await page.getByRole('tabpanel').evaluate(p=>p===document.activeElement),true);
  // Language links keep the active fragment on this page.
  await tabs.nth(1).click();await page.locator('.country-button').click();const languageLink=page.locator('.language-popover a[lang="'+(lang==='ar'?'fr':'ar')+'"]');await languageLink.click();await page.waitForFunction(()=>document.querySelector('[data-tabs-ready]'));assert.equal(await page.getByRole('tabpanel').getAttribute('id'),slug==='contact'?'rendez-vous':'selon-motif');
  await page.goto('http://127.0.0.1:8120'+path);await page.waitForFunction(()=>document.querySelector('[data-tabs-ready]'));await page.evaluate(()=>window.FlowBG.pause());
  if(width===1440&&lang==='fr'){await page.screenshot({path:'docs/previews-v072/'+slug+'.png',fullPage:true,animations:'disabled'});if(slug==='contact'){await page.getByRole('tab').nth(2).click();await page.screenshot({path:'docs/previews-v072/contact-whatsapp.png',fullPage:true,animations:'disabled'});}}
  if(width===390&&lang==='ar'){await page.screenshot({path:'docs/previews-v072/'+slug+'-mobile-ar.png',fullPage:true,animations:'disabled'});}
  assert.deepEqual(errors,[]);assert.ok(!requests.some(u=>/challenge-platform|cloudflareinsights/.test(u)));results.push({width,lang,slug,tabs:count,result:'PASS'});await context.close();
 }
 for(const lang of ['fr','ar'])for(const slug of ['contact','faq-preparer-consultation']){
  const c=await b.newContext({javaScriptEnabled:false}),p=await c.newPage();await p.goto('http://127.0.0.1:8120'+(lang==='ar'?'/ar/':'/')+slug+'/');const count=slug==='contact'?5:4;assert.equal(await p.locator('.practical-panel:visible').count(),count);assert.equal(await p.locator('[role=tab]').count(),0);await p.locator('[data-tab]').last().click();assert.ok(p.url().includes('#'));assert.equal(await p.locator('.practical-panel:visible').count(),count);results.push({javascript:false,slug,lang,result:'PASS'});await c.close();
 }
 fs.writeFileSync('docs/TABS-BROWSER-v072.json',JSON.stringify({result:'PASS',scenarios:results.length,checks:results},null,2)+'\n');console.log('PASS',results.length,'tabs browser scenarios');
}finally{await b.close();}
