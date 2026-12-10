import {chromium} from 'playwright';import fs from 'node:fs';import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});fs.mkdirSync('docs/previews-v072',{recursive:true});const results=[];
try{
 for(const width of [1440,1366,1214,1024,768,390])for(const lang of ['fr','ar'])for(const route of ['','dermatologie-pediatrique-tanger/','mentions-legales.html']){
  const path=(lang==='ar'?'/ar/':'/')+route,context=await browser.newContext({viewport:{width,height:950}}),page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  await page.goto('http://127.0.0.1:8120'+path);await page.waitForFunction(()=>window.FlowBG);await page.waitForFunction(()=>window.FlowBG.time>0.05);
  assert.equal(await page.locator('#cabinet-flow').count(),1);assert.equal(await page.locator('#cabinet-flow').getAttribute('aria-hidden'),'true');
  assert.equal(await page.locator('#cabinet-flow').evaluate(c=>getComputedStyle(c).pointerEvents),'none');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.ok(!requests.some(u=>u.includes('cloudflareinsights')));
  if(width>=1200){
   const boxes=await page.locator('.floating-header').evaluate(h=>({h:h.getBoundingClientRect().toJSON(),nav:h.querySelector('nav').getBoundingClientRect().toJSON(),identity:h.querySelector('.identity-pill').getBoundingClientRect().toJSON(),utilities:h.querySelector('.utilities-pill').getBoundingClientRect().toJSON(),ys:[...h.querySelectorAll('nav a')].map(a=>Math.round(a.getBoundingClientRect().y))}));
   assert.equal(new Set(boxes.ys).size,1);assert.equal(boxes.h.height,71);
   if(lang==='fr'){assert.ok(boxes.identity.right<=boxes.nav.left+1);assert.ok(boxes.nav.right<=boxes.utilities.left+1);}
   else{assert.ok(boxes.utilities.right<=boxes.nav.left+1);assert.ok(boxes.nav.right<=boxes.identity.left+1);}
  }
  await page.locator('.flow-pause').click();const t=await page.evaluate(()=>window.FlowBG.time);await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>window.FlowBG.time),t);assert.equal(await page.locator('.flow-pause').getAttribute('aria-pressed'),'true');
  await page.locator('.flow-pause').click();await page.waitForFunction(t=>window.FlowBG.time>t,t);
  if(width===1214&&lang==='fr'&&!route){await page.evaluate(()=>window.FlowBG.pause());await page.locator('.floating-header').screenshot({path:'docs/previews-v072/menu-reference-1214.png'});await page.screenshot({path:'docs/previews-v072/accueil-flow-1214.png'});}
  if(width===390&&lang==='ar'&&!route)await page.screenshot({path:'docs/previews-v072/accueil-flow-mobile-ar.png'});
  assert.deepEqual(errors,[]);results.push({width,lang,path,result:'PASS'});await context.close();
 }
 const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();await page.goto('http://127.0.0.1:8120/');await page.waitForFunction(()=>window.FlowBG);assert.equal(await page.evaluate(()=>window.FlowBG.running),false);assert.equal(await page.evaluate(()=>window.FlowBG.time),0);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>window.FlowBG.time),0);await page.locator('.flow-pause').click();await page.waitForFunction(()=>window.FlowBG.running&&window.FlowBG.time>0);await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(100);await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!window.FlowBG.running);results.push({reducedMotion:'static until explicitly started; stops when preference changes',result:'PASS'});await context.close();
 fs.writeFileSync('docs/FLOW-BROWSER-v072.json',JSON.stringify({result:'PASS',cases:results.length,checks:results},null,2)+'\n');console.log('PASS',results.length,'flow/header browser scenarios');
}finally{await browser.close();}
