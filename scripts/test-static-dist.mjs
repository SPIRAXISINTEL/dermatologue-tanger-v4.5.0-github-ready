// Real HTTP test of built disk files only. No Vite, Worker, Pages or SPA fallback.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const root=path.resolve('dist');const sha=b=>createHash('sha256').update(b).digest('hex');
const cases=[
 ['/', 'Dermatologue à Tanger | Cabinet du Dr Yassir Chaibi','fr-MA'],
 ['/ar/','طبيب جلد طنجة | الدكتور ياسر الشعيبي','ar-MA'],
 ['/dermatologie-medicale-tanger/','Dermatologie médicale à Tanger | Dr Yassir Chaibi','fr-MA'],
 ['/chirurgie-dermatologique-tanger/','Chirurgie dermatologique à Tanger | Dr Yassir Chaibi','fr-MA'],
 ['/medecine-esthetique-tanger/','Médecine esthétique à Tanger | Dr Yassir Chaibi','fr-MA'],
 ['/ar/dermatologie-medicale-tanger/','طب الأمراض الجلدية بطنجة | الدكتور ياسر الشعيبي','ar-MA'],
 ['/ar/chirurgie-dermatologique-tanger/','الجراحة الجلدية بطنجة | الدكتور ياسر الشعيبي','ar-MA'],
 ['/ar/medecine-esthetique-tanger/','الطب التجميلي للبشرة بطنجة | الدكتور ياسر الشعيبي','ar-MA'],
 ['/ar/conseils/','نصائح للعناية بالبشرة | عيادة الدكتور ياسر الشعيبي','ar-MA']
];
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');let filename=path.resolve(root,'.'+decodeURIComponent(url.pathname));
 if(!filename.startsWith(root+path.sep)&&filename!==root){res.writeHead(403).end();return;}
 if(url.pathname.endsWith('/'))filename=path.join(filename,'index.html');
 if(!fs.existsSync(filename)||!fs.statSync(filename).isFile()){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}).end(fs.readFileSync(path.join(root,'404.html')));return;}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(fs.readFileSync(filename));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;const results=[];
try{
 for(const [url,title,lang] of cases){
  const r=await fetch(origin+url,{redirect:'manual'});assert.equal(r.status,200,url);const bytes=Buffer.from(await r.arrayBuffer());const html=bytes.toString('utf8');
  assert.equal(html.match(/<title>(.*?)<\/title>/s)?.[1],title,url+' wrong title');assert.ok(html.includes('lang="'+lang+'"'),url+' wrong language');
  if(lang==='ar-MA')assert.ok(html.includes('dir="rtl"'),url+' not RTL');
  const disk=fs.readFileSync(path.join(root,url,'index.html'));assert.equal(sha(bytes),sha(disk),url+' served different file');
  const h1s=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];assert.equal(h1s.length,1,url+' H1 count');
  results.push({url,status:r.status,title,lang,h1:h1s[0][1].replace(/<[^>]+>/g,''),sha256:sha(bytes)});
 }
 assert.equal(new Set(results.map(r=>r.sha256)).size,cases.length,'Duplicated response bodies');
 for(const url of ['/inexistant-test-v066/','/ar/inexistant-test-v066/'])assert.equal((await fetch(origin+url,{redirect:'manual'})).status,404,'Missing URL must not become homepage');
 fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/STATIC-HTTP-v066.json',JSON.stringify({result:'PASS',method:'HTTP server reads dist files only; byte equality with disk; no application router',missing_urls_status:404,pages:results},null,2)+'\n');
 console.log('PASS static dist HTTP: 9 distinct pages, exact titles/languages/RTL, served bytes match disk; unknown FR/AR paths =404.');
}finally{await new Promise(resolve=>server.close(resolve));}
