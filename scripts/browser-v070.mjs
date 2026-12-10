import {chromium} from 'playwright';import fs from 'node:fs';import assert from 'node:assert/strict';
import {serviceChapters} from '../shared/service-chapters.js';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const results=[];fs.mkdirSync('docs/previews-v070',{recursive:true});
try{
 for(const width of [1440,1366,768,390])for(const lang of ['fr','ar'])for(const slug of Object.keys(serviceChapters)){
  const context=await browser.newContext({viewport:{width,height:1000}}),page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const base=(lang==='ar'?'/ar':'')+'/'+slug+'/';await page.goto('http://127.0.0.1:8118'+base);await page.waitForFunction(()=>document.querySelector('[data-service-hub]')?.dataset.enhanced==='true');
  assert.equal(await page.locator('.chapter-card').count(),6);assert.equal(await page.locator('dialog:modal').count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  if(width>=1366)assert.ok(await page.locator('header .navigation-pill').evaluate(el=>new Set([...el.children].map(n=>Math.round(n.getBoundingClientRect().top))).size===1),'header wrapped');
  if(width===1440&&lang==='fr'&&slug==='dermatologie-pediatrique-tanger')await page.screenshot({path:'docs/previews-v070/grille-pediatrie.png',fullPage:true});
  const card=page.locator('.chapter-card').first();await card.click();await page.waitForFunction(()=>document.querySelector('dialog:modal'));assert.ok(page.url().endsWith('/'+serviceChapters[slug][0].id+'/'));
  assert.equal(await page.locator('dialog:modal .service-popup-title').evaluate(el=>el===document.activeElement),true);
  const modal=page.locator('dialog:modal');assert.ok(await modal.evaluate(el=>getComputedStyle(el).overflowY==='auto'&&el.getBoundingClientRect().height<=innerHeight),'reader must support internal scroll');
  if(width===1440&&lang==='fr'&&slug==='dermatologie-pediatrique-tanger')await page.screenshot({path:'docs/previews-v070/popup-nourrisson.png'});
  if(width===390&&lang==='ar'&&slug==='lasers-medicaux-tanger')await page.screenshot({path:'docs/previews-v070/popup-laser-mobile-ar.png'});
  // Language control points at the actual shared topic, not the former hub.
  const opposite=(lang==='fr'?'/ar':'')+'/'+slug+'/'+serviceChapters[slug][0].id+'/';await page.waitForFunction(expected=>[...document.querySelectorAll('header .language-popover a')].some(a=>a.getAttribute('href')===expected),opposite);
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('dialog:modal'));assert.ok(page.url().endsWith(base));assert.equal(await card.evaluate(el=>el===document.activeElement),true);
  await page.goForward();await page.waitForFunction(()=>document.querySelector('dialog:modal'));await page.reload();await page.waitForFunction(()=>document.querySelector('dialog:modal'));await page.locator('dialog:modal .service-popup-close').click();await page.waitForFunction(()=>!document.querySelector('dialog:modal'));assert.ok(page.url().endsWith(base));
  // Keyboard opening and back/forward restoration.
  await card.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('dialog:modal'));await page.goBack();await page.waitForFunction(()=>!document.querySelector('dialog:modal'));
  assert.deepEqual(errors,[]);results.push({width,lang,slug,result:'PASS'});await context.close();
 }
 // Every topic opens, including all secondary cards and direct reading routes.
 for(const lang of ['fr','ar'])for(const [slug,chapters] of Object.entries(serviceChapters)){
  const page=await browser.newPage();for(const c of chapters){const path=(lang==='ar'?'/ar':'')+'/'+slug+'/'+c.id+'/';await page.goto('http://127.0.0.1:8118'+path);await page.waitForFunction(()=>document.querySelector('dialog:modal'));assert.equal(await page.locator('dialog:modal').getAttribute('data-chapter'),c.id);results.push({path,result:'PASS'});}await page.close();
 }
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('http://127.0.0.1:8118/dermatologie-pediatrique-tanger/');await page.locator('.chapter-card').first().click();assert.ok(page.url().endsWith('/nourrisson-eczema/'));assert.equal(await page.locator('dialog[open]').count(),1);await page.locator('dialog[open] .service-popup-close').click();assert.ok(page.url().endsWith('/dermatologie-pediatrique-tanger/'));results.push({javascript:false,result:'PASS'});await context.close();
 fs.writeFileSync('docs/BROWSER-v070.json',JSON.stringify({result:'PASS',cases:results.length,checks:results},null,2)+'\n');console.log('PASS',results.length,'browser scenarios');
}finally{await browser.close();}
