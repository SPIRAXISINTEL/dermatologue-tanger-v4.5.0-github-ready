import {cabinetMetadata} from '../content/cabinet-release.mjs';
// Checks final built artefacts, not just templates. No network or remote writes.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const slugs=['dermatologie-medicale-tanger','chirurgie-dermatologique-tanger','medecine-esthetique-tanger'];
const targets=[...slugs.map(s=>'/'+s+'/'),...slugs.map(s=>'/ar/'+s+'/'),'/ar/conseils/'];
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const expected=['Dermatologie médicale à Tanger','Chirurgie dermatologique à Tanger','Médecine esthétique à Tanger','طب الأمراض الجلدية في طنجة','الجراحة الجلدية في طنجة','الطب التجميلي للبشرة في طنجة','نصائح للعناية بالبشرة'];
const rows=[],hashes=new Set(),titles=new Set();
for(const [i,url] of targets.entries()){
 const file=path.join('dist',url,'index.html');assert.ok(fs.existsSync(file),'Missing '+file);
 const html=fs.readFileSync(file,'utf8');
 const h1=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];assert.equal(h1.length,1,file+' needs one H1');assert.equal(clean(h1[0][1]),i<6?cabinetMetadata[slugs[i%3]][i<3?'fr':'ar'].title:expected[i],file+' wrong page');
 const title=html.match(/<title>([\s\S]*?)<\/title>/i)?.[1];assert.ok(title);assert.ok(!titles.has(title),'Duplicate title');titles.add(title);
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];assert.ok(main);const words=clean(main).split(/\s+/).length;if(i===6){assert.match(main,/<p class="lead">/);assert.equal((main.match(/<li class="guide">/g)||[]).length,6,file+' needs six advice cards');assert.ok(words<400,file+' advice hub must remain concise');}else if(/data-service-hub/.test(main))assert.equal((main.match(/data-chapter-open=/g)||[]).length,6);else assert.ok(words>=700,file+' too short');
 const canonical=html.match(/rel="canonical" href="([^"]+)"/)?.[1];assert.ok(canonical?.endsWith(url),'Wrong canonical '+file);
 if(i===6)assert.ok(!/طنجة/.test(title+clean(h1[0][1])),'Local keyword in informational hub title');
 const jsons=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];assert.equal(jsons.length,1);JSON.parse(jsons[0][1]);
 for(const a of html.match(/<a\b[^>]*>/g)||[]){
  if(a.includes('target="_blank"'))assert.ok(/rel="[^"]*noopener/.test(a),'Missing noopener');
  const href=a.match(/href="([^"]+)"/)?.[1];if(!href)continue;
  assert.ok(!/(?:mentions-legales|confidentialite|cookies)\.html(?:[?#]|$)/.test(href),'Old legal link');
  if(href.startsWith('/')&&!href.startsWith('//')){
   const p=href.split(/[?#]/)[0];if(/^\/(?:admin|api)(?:\/|$)/.test(p))continue;
   const f=path.join('dist',p);assert.ok([f,path.join(f,'index.html'),f+'.html'].some(x=>fs.existsSync(x)&&fs.statSync(x).isFile()),'Missing internal target '+href);
  }
 }
 const hash=createHash('sha256').update(html).digest('hex');assert.ok(!hashes.has(hash),'Duplicate HTML');hashes.add(hash);
 rows.push({url,file,title,h1:clean(h1[0][1]),main_words:words,sha256:hash,canonical});
}
for(const f of ['public/_redirects','dist/_redirects'])if(fs.existsSync(f))assert.ok(!/\/\*\s+\/(?:ar\/)?(?:index\.html|dermatologie-medicale-tanger)/.test(fs.readFileSync(f,'utf8')),'Catch-all fallback');
assert.ok(fs.existsSync('dist/404.html'),'Missing 404 protection');
fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/VERIFICATION-ARCHIVE-v073.json',JSON.stringify({result:'PASS',scope:'Local final build; not remote deployment',pages:rows},null,2)+'\n');
console.log('PASS: seven distinct final HTML artefacts, correct H1/title/canonical/JSON-LD, substantive service pages, concise six-card advice hub and existing internal link targets.');
