import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {scriptHashPolicy,securityHeaders,enforcedCSP} from '../shared/security-headers.js';
import {onRequest as pages} from '../functions/_middleware.js';
test('exact inline script hashes apply to report-only, not enforced CSP',async()=>{
 const body='console.log("test")';const hash=createHash('sha256').update(body).digest('base64');
 const policy=await scriptHashPolicy(`<script>${body}</script><script src="/assets/test.js"></script>`);
 assert.ok(policy.includes(`'sha256-${hash}'`));assert.ok(policy.split(';').map(x=>x.trim().split(/\s+/)).find(x=>x[0]==='script-src').slice(1).some(token=>token==='https://challenges.cloudflare.com'));assert.ok(!enforcedCSP.includes('script-src'));
 assert.notEqual(await scriptHashPolicy(`<script>${body} </script>`),policy);
});
test('Pages response hashes match served HTML and does not create cookies',async()=>{
 const body='<script type="application/ld+json">{"name":"Public cabinet"}</script>';
 const r=await pages({request:new Request('https://example.org/'),env:{},next:async()=>new Response(body,{headers:{'Content-Type':'text/html; charset=utf-8'}})});
 assert.equal(await r.text(),body);assert.match(r.headers.get('Content-Security-Policy-Report-Only'),/'sha256-/);assert.equal(r.headers.get('Set-Cookie'),null);
});
test('wildcard and reflective CORS inherited from assets are removed',()=>{
 for(const origin of ['*','https://other.example']){
 const h=securityHeaders(new Response('x',{headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true'}}),new Request('https://example.org/api/config'));
 assert.equal(h.get('Access-Control-Allow-Origin'),null);assert.equal(h.get('Access-Control-Allow-Credentials'),null);assert.equal(h.get('Referrer-Policy'),'no-referrer');assert.equal(h.get('Cache-Control'),'no-store');
 }
});
test('all explicit noreferrer links also explicitly use noopener',()=>{
 for(const file of fs.readdirSync('src').filter(x=>x.endsWith('.jsx'))){const s=fs.readFileSync('src/'+file,'utf8');assert.ok(!s.includes('rel="noreferrer"'),file);assert.ok(!s.includes("rel={preview?'noreferrer'"),file);}
});
test('security contact is real existing cabinet phone and is not expired',()=>{
 const s=fs.readFileSync('public/.well-known/security.txt','utf8');assert.match(s,/Contact: tel:\+212539320407/);const expiry=s.match(/Expires: (.+)/)[1];assert.ok(Date.parse(expiry)>Date.parse('2026-12-02'));assert.ok(Date.parse(expiry)<=Date.parse('2027-12-02'));
});
test('patient search is sent in POST body and bilingual public cookie pages allow indexing',()=>{
 const s=fs.readFileSync('src/ClinicalWorkspace.jsx','utf8');assert.ok(s.includes("call('patients/search','POST',{q})"));assert.ok(!s.includes('patients?q='));
 for(const prefix of ['','ar/']){const h=fs.readFileSync('public/'+prefix+'cookies.html','utf8');assert.ok(h.includes('id="parametres"'));assert.ok(h.includes('content="index, follow, max-image-preview:large"'));assert.ok(h.includes('name="color-scheme"'));}
});
