import {chromium} from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const rows=[];
try{for(const width of [1440,768,390])for(const url of ['/','/conseils/','/conseils/chute-de-cheveux/','/ar/conseils/','/ar/conseils/chute-de-cheveux/','/lasers-medicaux-tanger/','/mentions-legales.html']){
 console.log('Checking',width,url);const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8118'+url,{waitUntil:'networkidle'});
 await page.locator('.floating-header').waitFor();assert.equal(await page.locator('h1').count(),1);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);assert.equal(overflow,false,url+' width '+width+' horizontal overflow');
 assert.equal(await page.locator('.navigation-pill a').count(),9);
 assert.equal(await page.locator('footer .legal-links').count(),1);
 for(const img of await page.locator('.guide-image-link img,.article-hero img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());assert.ok(await img.evaluate(i=>i.complete&&i.naturalWidth>0),'Image not loaded');}await page.evaluate(()=>scrollTo(0,0));
 if(width===390){await page.getByRole('button',{name:/Ouvrir le menu|فتح القائمة/}).click();assert.ok(await page.locator('.navigation-pill').isVisible());}
 await page.getByRole('button',{name:/Choisir la langue|اختيار اللغة/}).click();assert.ok(await page.locator('.language-popover').isVisible());
 if(url==='/conseils/chute-de-cheveux/')assert.equal(await page.locator('.language-popover a[lang="ar"]').getAttribute('href'),'/ar/conseils/chute-de-cheveux/');
 await page.keyboard.press('Escape');
 await page.getByRole('button',{name:/Rechercher dans le site|البحث في الموقع/}).click();assert.ok(await page.locator('.site-search').isVisible());await page.keyboard.press('Escape');assert.equal(await page.locator('.site-search').count(),0);
 assert.deepEqual(errors,[],url+' browser errors');
 if(width===1440&&['/conseils/','/conseils/chute-de-cheveux/'].includes(url)){await fs.mkdir('docs/previews-v068',{recursive:true});await page.screenshot({path:'docs/previews-v068/'+(url==='/conseils/'?'conseils-desktop':'cheveux-desktop')+'.png',fullPage:true});}
 if(width===390&&url==='/conseils/')await page.screenshot({path:'docs/previews-v068/conseils-mobile.png',fullPage:true});
 rows.push({url,width,horizontalOverflow:overflow,menuLinks:9,browserErrors:errors,result:'PASS'});await page.close();
}await fs.writeFile('docs/BROWSER-v068.json',JSON.stringify({result:'PASS',engine:'Chromium',checks:rows},null,2));console.log('PASS browser: '+rows.length+' page/viewport cases, images, 9-link menu, search, language, no horizontal overflow or page errors.');}finally{await browser.close();}
