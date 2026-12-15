import{chromium}from'playwright';import assert from'node:assert/strict';import fs from'node:fs';
const b=await chromium.launch({headless:true,args:['--no-sandbox']});const results=[];
try{for(const width of [1493,1214,390]){const p=await b.newPage({viewport:{width,height:1000}}),errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});await p.goto('file:///home/user/Validation-Projet-Complet-Dr-Chaibi.html');await p.waitForFunction(()=>window.VALIDATION);await p.evaluate(()=>FlowBG.pause());
 const paths=await p.evaluate(()=>Object.keys(VALIDATION.pages));assert.equal(paths.length,38);
 for(const path of paths){await p.evaluate(path=>VALIDATION.route(path,{historyMode:null}),path);assert.equal(await p.locator('#site-view h1').count(),1,path);assert.equal(await p.locator('#site-view a[href*="/admin"]').count(),0);assert.equal(await p.locator('#site-view form, #site-view input[name=reason],#site-view textarea').count(),0);assert.ok(!(await p.locator('#site-view').textContent()).includes('الشعيبي'));assert.ok(!(await p.locator('#site-view').textContent()).includes('MAILLAGE FUTUR'));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+path+' '+width);
  if(width>=1200){const v=await p.locator('#site-view .floating-header').evaluate(h=>{const r=h.getBoundingClientRect();return{center:r.x+r.width/2,h:r.height,rows:new Set([...h.querySelectorAll('.navigation-pill>a')].map(a=>Math.round(a.getBoundingClientRect().y))).size};});assert.ok(Math.abs(v.center-width/2)<2,'not centered '+path);assert.equal(v.h,64);assert.equal(v.rows,1);}
  const tabs=p.locator('#site-view [data-tab]');for(const t of await tabs.all()){await t.click();assert.equal(await p.locator('#site-view [data-panel]:visible').count(),1);}
  const card=p.locator('#site-view [data-chapter-open]').first();if(await card.count()){await card.click();assert.equal(await p.locator('#site-view dialog:modal').count(),1);await p.locator('#site-view dialog:modal [data-popup-close]').first().click();assert.equal(await p.locator('#site-view dialog:modal').count(),0);}
  results.push({width,path,result:'PASS'});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 if(width===1493){await p.evaluate(()=>VALIDATION.route('/'));await p.screenshot({path:'/home/user/Validation-Projet-Complet-apercu.png',animations:'disabled'});}
 await p.close();}
 fs.writeFileSync('docs/VALIDATION-HTML-v073.json',JSON.stringify({result:'PASS',scenarios:results.length,checks:results},null,2));console.log('PASS',results.length,'offline public-page viewport scenarios; no network requests');
}finally{await b.close();}
