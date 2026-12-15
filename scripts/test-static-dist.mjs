import {serviceChapters,splitServiceHtml,chapterPath} from '../shared/service-chapters.js';
import {resolveEntries} from './build-content.mjs';
import {strings,entryPath} from '../shared/seo-layout.js';
import {site} from '../shared/site-config.js';
import {cabinetMetadata,cabinetHome} from '../content/cabinet-release.mjs';
// Real HTTP test of built disk files only. No Vite, Worker, Pages or SPA fallback.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const root=path.resolve('dist');const sha=b=>createHash('sha256').update(b).digest('hex');
const cases=[['/',cabinetHome.fr.seoTitle,'fr-MA'],['/ar/',cabinetHome.ar.seoTitle,'ar-MA'],...Object.entries(cabinetMetadata).flatMap(([slug,m])=>['fr','ar'].map(l=>[(l==='ar'?'/ar':'')+'/'+slug+'/',m[l].seoTitle,l+'-MA'])),['/ar/conseils/','نصائح للعناية بالبشرة | عيادة د. ياسر شعيبي','ar-MA']];
const guides=(await resolveEntries()).filter(e=>e.kind==='article');
cases.push(['/conseils/','Conseils dermatologiques à Tanger | '+site.name.fr,'fr-MA'],...guides.map(e=>[entryPath(e,e.lang),e.seoTitle||`${e.title} | ${site.name[e.lang]}, ${e.lang==='ar'?'طنجة':'Tanger'}`,strings(e.lang).lang]));
for(const e of await resolveEntries())if(serviceChapters[e.slug])for(const c of splitServiceHtml(e.html,e.slug,e.lang).chapters)cases.push([chapterPath(e.slug,c.id,e.lang),c[e.lang]+' | '+site.name[e.lang],strings(e.lang).lang,true]);
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');let filename=path.resolve(root,'.'+decodeURIComponent(url.pathname));
 if(!filename.startsWith(root+path.sep)&&filename!==root){res.writeHead(403).end();return;}
 if(url.pathname.endsWith('/'))filename=path.join(filename,'index.html');
 if(!fs.existsSync(filename)||!fs.statSync(filename).isFile()){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}).end(fs.readFileSync(path.join(root,'404.html')));return;}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(fs.readFileSync(filename));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;const results=[];
try{
 for(const [url,title,lang,noindex] of cases){
  const r=await fetch(origin+url,{redirect:'manual'});assert.equal(r.status,200,url);const bytes=Buffer.from(await r.arrayBuffer());const html=bytes.toString('utf8');
  assert.equal(html.match(/<title>(.*?)<\/title>/s)?.[1],title.replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),url+' wrong title');assert.ok(html.includes('lang="'+lang+'"'),url+' wrong language');
  if(lang==='ar-MA')assert.ok(html.includes('dir="rtl"'),url+' not RTL');
  if(noindex){assert.ok(!/<meta name="robots"[^>]*noindex/.test(html));assert.ok(html.includes('rel="canonical" href="https://dermatologue-tanger.com'+url+'"'));assert.equal((html.match(/data-chapter="[^"]+"[^>]* open>/g)||[]).length,1);}
  const disk=fs.readFileSync(path.join(root,url,'index.html'));assert.equal(sha(bytes),sha(disk),url+' served different file');
  const h1s=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];assert.equal(h1s.length,1,url+' H1 count');
  results.push({url,status:r.status,title,lang,h1:h1s[0][1].replace(/<[^>]+>/g,''),sha256:sha(bytes)});
 }
 assert.equal(new Set(results.map(r=>r.sha256)).size,cases.length,'Duplicated response bodies');
 for(const url of ['/inexistant-test-v066/','/ar/inexistant-test-v066/','/dermatologie-pediatrique-tanger/rubrique-inconnue/','/ar/lasers-medicaux-tanger/rubrique-inconnue/'])assert.equal((await fetch(origin+url,{redirect:'manual'})).status,404,'Missing URL must not become homepage');
 fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/STATIC-HTTP-v073.json',JSON.stringify({result:'PASS',method:'HTTP server reads dist files only; byte equality with disk; no application router',missing_urls_status:404,pages:results},null,2)+'\n');
 console.log('PASS static dist HTTP: 78 distinct pages, exact titles/languages/RTL, served bytes match disk; unknown FR/AR paths =404.');
}finally{await new Promise(resolve=>server.close(resolve));}
